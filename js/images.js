/**
 * images.js — Image list configuration
 *
 * Add your 1:1 aspect-ratio images to the /img folder,
 * then list their filenames here.
 *
 * Supported formats: jpg, jpeg, png, gif, webp
 *
 */

// const IMAGES = [
//   // --- Choose or Add your image paths here ---
//   // meme
//   // "img/meme1.jpg",
//   // "img/meme2.jpg",
//   // "img/meme3.jpg",
//   // "img/meme4.jpg",
//   // "img/meme5.jpg",

//   // girl
//   "img/girl1.jpg",
//   "img/girl2.jpg",
//   "img/girl3.jpg",
//   "img/girl4.jpg",
//   "img/girl5.jpg",

//   // place
//   // "img/place1.jpg",
//   // "img/place2.jpg",
//   // "img/place3.jpg",
//   // "img/place4.jpg",
//   // "img/place5.jpg"
  
//   // pet
//   // "img/pet1.jpg",
//   // "img/pet2.jpg",
//   // "img/pet3.jpg",
//   // "img/pet4.jpg",
//   // "img/pet5.jpg" 
  
//   // "https://picsum.photos/seed/koala/512/512",
//   // "https://picsum.photos/seed/forest/512/512",
//   // "https://picsum.photos/seed/city/512/512",
//   // "https://picsum.photos/seed/mountain/512/512",
//   // "https://picsum.photos/seed/ocean/512/512",
// ];
const IMAGE_GROUPS = {
  meme:  ["img/meme1.jpg","img/meme2.jpg","img/meme3.jpg","img/meme4.jpg","img/meme5.jpg"],
  girl:  ["img/girl1.jpg","img/girl2.jpg","img/girl3.jpg","img/girl4.jpg","img/girl5.jpg"],
  place: ["img/place1.jpg","img/place2.jpg","img/place3.jpg","img/place4.jpg","img/place5.jpg"],
  pet:   ["img/pet1.jpg","img/pet2.jpg","img/pet3.jpg","img/pet4.jpg","img/pet5.jpg"],
  own:   ["https://picsum.photos/seed/koala/512/512", "https://picsum.photos/seed/forest/512/512", "https://picsum.photos/seed/city/512/512", "https://picsum.photos/seed/mountain/512/512", "https://picsum.photos/seed/ocean/512/512",]
};
 
let IMAGES = IMAGE_GROUPS.girl; // 默认主题