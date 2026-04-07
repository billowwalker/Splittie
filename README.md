# Scratch Reveal: The Ultimate Pixel Blind Box ⚪️✨

**Who’s your future soulmate? Where’s your next dream vacation? Or is it just a legendary "Cursed Cat" meme hiding in the pixels?** This isn't just a regular scratch-off; it’s a digital blind box. Use your mouse to shatter the giant orb into a million tiny circles and reveal the secret destiny waiting for you. One circle, infinite possibilities.

---

## 🛠 How it works

1. **First Sight:** A large single circle appears, colored with the average color of the hidden image.
2. **The Split:** When your cursor (or finger) enters the circle, it splits into 4 smaller circles.
3. **Recursive Pop:** Keep going! Each circle halves in size until you reach the finest layer (4px).
4. **The Reveal:** When all circles are shattered, the full random image emerges.
5. **Progress Tracker:** A bar at the bottom tracks how much of the mystery you've uncovered.

---

## 🚀 Quick Start

### 1. Prepare your images
Drop your **1:1 (square)** images into the `/img` folder. The project comes pre-loaded with four exciting themes:

* **🌸 Soulmate Box:** 5 portraits of beautiful girls—scratch to find your "future girlfriend."
* **✈️ Wanderlust:** 5 iconic world landmarks to predict your next destination.
* **🤡 Fate's Jest:** 5 viral cat memes for a dose of daily chaos.
* **🐾 Adorable Pets:** Cute animals to heal your soul.

> **Tip:** Any resolution works! The engine resizes everything to 512×512 automatically.

### 2. Register your images
Open `js/images.js` and add your filenames to the `IMAGES` array:

```javascript
const IMAGES = [
  "img/cat_meme_1.jpg",
  "img/paris.png",
  // ... add more here
];
```
*The demo also includes random placeholders from [picsum.photos](https://picsum.photos).*

### 3. Run locally
Any static file server works. Quick options:
* **Python:** `python3 -m http.server 8080`
* **Node.js:** `npx serve .`
* **VS Code:** Use "Live Server" extension.

---

## 📂 File Structure
```text
scratch-reveal/
├── index.html       # Entry point
├── css/style.css    # Dark-mode aware styles
├── js/images.js     # ← Edit this to add images
├── js/scratch.js    # Core engine (D3.js logic)
└── img/             # Your image collections
```

---

## ⚙️ Customization

| Feature | Location | How-to |
| :--- | :--- | :--- |
| Min Circle Size | `scratch.js` L9 | Change `MIN_SIZE` (Power of 2, e.g., 2, 4, 8) |
| Canvas Size | `scratch.js` L8 | Change `MAX_SIZE` (Must be `MIN_SIZE × 2^n`) |
| UI Colors | `css/style.css` | Edit CSS variables in `:root` |

---

## 💖 Credits
- Powered by [D3.js](https://d3js.org/) v7.

---