/**
 * scratch.js — Core scratch-reveal engine
 * Inspired by KoalasToTheMax (MIT) by Vadim Ogievetsky
 * Adapted: random image selection, configurable image list, progress tracking
 */

(function () {
  /* ── Constants ─────────────────────────────────────────── */
  const MAX_SIZE = 512;   // Canvas / SVG dimension
  const MIN_SIZE = 4;     // Smallest circle diameter (leaf node)
  const DIM      = MAX_SIZE / MIN_SIZE; // 128 grid cells per axis

  /* ── State ──────────────────────────────────────────────── */
  let vis             = null;   // D3 SVG selection
  let currentImageIdx = -1;
  let usedIndices     = [];

  /* ── Helpers ─────────────────────────────────────────────  */
  function array2d(w) {
    const a = [];
    return (x, y, v) => {
      if (arguments.length === 0) throw new TypeError("Bad args");
      if (v !== undefined)  return (a[w * x + y] = v);
      return a[w * x + y];
    };
  }

  // Workaround: array2d closure "arguments" must capture the outer scope
  function makeGrid(w) {
    const a = [];
    return function (x, y, v) {
      if (arguments.length === 3) return (a[w * x + y] = v);
      if (arguments.length === 2) return a[w * x + y];
      throw new TypeError("Bad number of arguments");
    };
  }

  function avgColor(c1, c2, c3, c4) {
    return [
      (c1[0] + c2[0] + c3[0] + c4[0]) / 4,
      (c1[1] + c2[1] + c3[1] + c4[1]) / 4,
      (c1[2] + c2[2] + c3[2] + c4[2]) / 4,
    ];
  }

  /* ── Pick a random image ─────────────────────────────────  */
  function pickRandomImage(avoidLast) {
    if (!IMAGES || IMAGES.length === 0) {
      console.error("No images defined in js/images.js");
      return null;
    }
    if (IMAGES.length === 1) return 0;

    // Avoid repeating the same image until all have been shown
    if (usedIndices.length >= IMAGES.length) usedIndices = [];
    let candidates = IMAGES.map((_, i) => i).filter(
      (i) => !usedIndices.includes(i) && i !== avoidLast
    );
    if (candidates.length === 0) candidates = IMAGES.map((_, i) => i).filter(i => i !== avoidLast);
    if (candidates.length === 0) candidates = IMAGES.map((_, i) => i);
    const idx = candidates[Math.floor(Math.random() * candidates.length)];
    usedIndices.push(idx);
    return idx;
  }

  /* ── Load image pixels via <canvas> ─────────────────────── */
  function loadImagePixels(src, callback) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width  = DIM;
      canvas.height = DIM;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, DIM, DIM);
      const data = ctx.getImageData(0, 0, DIM, DIM).data;
      callback(null, data);
    };
    img.onerror = () => callback(new Error("Failed to load: " + src));
    img.src = src;
  }

  /* ── Circle class ────────────────────────────────────────  */
  function Circle(xi, yi, size, color, children, layer, onSplit) {
    this.x        = size * (xi + 0.5);
    this.y        = size * (yi + 0.5);
    this.size     = size;
    this.color    = color;
    this.rgb      = d3.rgb(color[0], color[1], color[2]);
    this.children = children || null;
    this.layer    = layer;
    this.onSplit  = onSplit;
    this.node     = null;
    this.parent   = null;
  }

  Circle.prototype.isSplitable = function () {
    return this.node !== null && this.children !== null;
  };

  Circle.prototype.split = function () {
    if (!this.isSplitable()) return;
    d3.select(this.node).remove();
    this.node = null;
    addCirclesToVis(this.children, false);
    this.onSplit(this);
  };

  Circle.prototype.checkIntersection = function (startPt, endPt) {
    const edx = this.x - endPt[0],   edy = this.y - endPt[1];
    const sdx = this.x - startPt[0], sdy = this.y - startPt[1];
    const r2  = (this.size / 2) * (this.size / 2);
    return (edx * edx + edy * edy <= r2) &&
           (sdx * sdx + sdy * sdy >  r2);
  };

  /* ── D3 rendering ─────────────────────────────────────────  */
  function addCirclesToVis(circles, init) {
    let sel = vis.selectAll(".nope").data(circles).enter().append("circle");

    if (init) {
      sel = sel
        .attr("cx",   d => d.x)
        .attr("cy",   d => d.y)
        .attr("r",    4)
        .attr("fill", "#ffffff")
        .transition().duration(1000);
    } else {
      sel = sel
        .attr("cx",   d => d.parent.x)
        .attr("cy",   d => d.parent.y)
        .attr("r",    d => d.parent.size / 2)
        .attr("fill", d => String(d.parent.rgb))
        .attr("fill-opacity", 0.68)
        .transition().duration(300);
    }

    sel
      .attr("cx",   d => d.x)
      .attr("cy",   d => d.y)
      .attr("r",    d => d.size / 2)
      .attr("fill", d => String(d.rgb))
      .attr("fill-opacity", 1)
      .on("end",    function (d) { d.node = this; });
  }

  /* ── Build circle tree from pixel data ───────────────────  */
  function buildTree(colorData, onSplit) {
    let dim  = DIM;
    let size = MIN_SIZE;

    // Build leaf layer
    const finestLayer = makeGrid(dim);
    let t = 0;
    for (let yi = 0; yi < dim; yi++) {
      for (let xi = 0; xi < dim; xi++) {
        finestLayer(xi, yi,
          new Circle(xi, yi, size,
            [colorData[t], colorData[t + 1], colorData[t + 2]],
            null, 0, onSplit
          )
        );
        t += 4;
      }
    }

    // Build parent layers
    const splitableByLayer = [];
    let splitableTotal = 0;
    let prevLayer = finestLayer;
    let currentLayer = 0;
    let topLayer;

    while (size < MAX_SIZE) {
      dim  = dim  / 2;
      size = size * 2;
      const layer = makeGrid(dim);
      for (let yi = 0; yi < dim; yi++) {
        for (let xi = 0; xi < dim; xi++) {
          const c1 = prevLayer(2 * xi,     2 * yi    );
          const c2 = prevLayer(2 * xi + 1, 2 * yi    );
          const c3 = prevLayer(2 * xi,     2 * yi + 1);
          const c4 = prevLayer(2 * xi + 1, 2 * yi + 1);
          const color = avgColor(c1.color, c2.color, c3.color, c4.color);
          const parent = new Circle(xi, yi, size, color,
            [c1, c2, c3, c4], currentLayer, onSplit
          );
          c1.parent = c2.parent = c3.parent = c4.parent = layer(xi, yi, parent);
        }
      }
      splitableByLayer.push(dim * dim);
      splitableTotal += dim * dim;
      currentLayer++;
      prevLayer = layer;
      topLayer  = layer;
    }

    return { finestLayer, topLayer: topLayer(0, 0), splitableByLayer, splitableTotal };
  }

  /* ── Interaction helpers ─────────────────────────────────  */
  function breakInterval(start, end, maxLen) {
    const dx     = end[0] - start[0],  dy = end[1] - start[1];
    const length = Math.sqrt(dx * dx + dy * dy);
    const n      = Math.max(Math.ceil(length / maxLen), 1);
    const pts    = [];
    for (let i = 0; i <= n; i++) {
      pts.push([start[0] + dx * i / n, start[1] + dy * i / n]);
    }
    return pts;
  }

  function findAndSplit(finestLayer, startPt, endPt) {
    const breaks = breakInterval(startPt, endPt, MIN_SIZE);
    for (let i = 0; i < breaks.length - 1; i++) {
      const sp = breaks[i], ep = breaks[i + 1];
      const xi = Math.floor(ep[0] / MIN_SIZE);
      const yi = Math.floor(ep[1] / MIN_SIZE);
      let circle = finestLayer(xi, yi);
      if (!circle) continue;
      while (circle && !circle.isSplitable()) circle = circle.parent;
      if (circle && circle.isSplitable() && circle.checkIntersection(sp, ep)) {
        circle.split();
      }
    }
  }

  /* ── Progress UI ─────────────────────────────────────────  */
  function setProgress(pct) {
    document.getElementById("progress-bar").style.setProperty("--pct", pct + "%");
    document.getElementById("progress-label").textContent = pct + "%";
  }

  function showComplete() {
    document.getElementById("complete-overlay").classList.remove("hidden");
  }

  /* ── Main init ───────────────────────────────────────────  */
  function initScratch(imageIdx) {
    const src = IMAGES[imageIdx];
    const container = document.getElementById("canvas-container");
    container.classList.add("loading");

    loadImagePixels(src, (err, colorData) => {
      container.classList.remove("loading");
      if (err) {
        console.error(err);
        alert("Could not load image: " + src);
        return;
      }

      // Clear / create SVG
      if (!vis) {
        vis = d3.select("#canvas-container")
          .append("svg")
          .attr("viewBox", `0 0 ${MAX_SIZE} ${MAX_SIZE}`)
          .attr("xmlns",   "http://www.w3.org/2000/svg");
      } else {
        vis.selectAll("circle").remove();
      }

      setProgress(0);
      document.getElementById("complete-overlay").classList.add("hidden");

      let nextMilestone = 0.05;

      const { finestLayer, topLayer, splitableByLayer, splitableTotal } =
        buildTree(colorData, (circle) => {
          const layer = circle.layer;
          splitableByLayer[layer]--;

          const remaining = splitableByLayer.reduce((a, b) => a + b, 0);
          const pct       = Math.round((1 - remaining / splitableTotal) * 100);
          setProgress(pct);

          const ratio = 1 - remaining / splitableTotal;
          if (ratio >= nextMilestone) {
            nextMilestone += 0.05;
          }
          if (remaining === 0) {
            setTimeout(showComplete, 400);
          }
        });

      // Draw initial single circle
      addCirclesToVis([topLayer], true);

      /* ── Pointer events ─────── */
      let prevMousePos  = null;
      const prevTouchPos = {};

      function getRelativePos(event, node) {
        const rect   = node.getBoundingClientRect();
        const scaleX = MAX_SIZE / rect.width;
        const scaleY = MAX_SIZE / rect.height;
        return [
          (event.clientX - rect.left) * scaleX,
          (event.clientY - rect.top)  * scaleY,
        ];
      }

      vis.on("mousemove.scratch", function (event) {
        const pos = getRelativePos(event, this);
        if (isNaN(pos[0])) { prevMousePos = null; return; }
        if (prevMousePos) findAndSplit(finestLayer, prevMousePos, pos);
        prevMousePos = pos;
        event.preventDefault();
      });

      vis.on("touchmove.scratch", function (event) {
        const rect   = this.getBoundingClientRect();
        const scaleX = MAX_SIZE / rect.width;
        const scaleY = MAX_SIZE / rect.height;
        for (const t of event.changedTouches) {
          const pos  = [(t.clientX - rect.left) * scaleX, (t.clientY - rect.top) * scaleY];
          const prev = prevTouchPos[t.identifier];
          if (prev) findAndSplit(finestLayer, prev, pos);
          prevTouchPos[t.identifier] = pos;
        }
        event.preventDefault();
      }, { passive: false });

      vis.on("touchend.scratch touchcancel.scratch", function (event) {
        for (const t of event.changedTouches) {
          delete prevTouchPos[t.identifier];
        }
      });
    });
  }

  /* ── Button wiring ───────────────────────────────────────  */
  function loadNext() {
    const last = currentImageIdx;
    currentImageIdx = pickRandomImage(last);
    if (currentImageIdx === null) return;
    initScratch(currentImageIdx);
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("theme-select").addEventListener("change", (e) => {
      IMAGES = IMAGE_GROUPS[e.target.value];
      usedIndices = [];
      loadNext();
    });
    document.getElementById("btn-rescratch").addEventListener("click", () => {
      if (currentImageIdx >= 0) initScratch(currentImageIdx);
    });
    document.getElementById("btn-next").addEventListener("click", loadNext);
    document.getElementById("btn-complete-next").addEventListener("click", () => {
      document.getElementById("complete-overlay").classList.add("hidden");
      loadNext();
    });

    // Auto-start
    loadNext();
  });
})();
