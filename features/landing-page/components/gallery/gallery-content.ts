/** Copy and photos for the UGC Content Gallery, in the same order as the design. */

export const galleryFilters = [
  "All",
  "Lifestyle",
  "Beauty",
  "Fashion",
  "Travel",
  "Food",
  "Fitness",
  "Tech",
  "Gaming",
  "More",
] as const

export const gallerySlides = [
  {
    src: "/marketing/gallery/lake.png",
    alt: "Kayaks on a turquoise mountain lake",
    hasPlay: false,
  },
  {
    src: "/marketing/gallery/beauty.png",
    alt: "Rare Beauty makeup arranged on a table",
    hasPlay: false,
  },
  {
    src: "/marketing/gallery/ridge.png",
    alt: "Hiker on a trail toward a rocky alpine ridge",
    hasPlay: false,
  },
  {
    src: "/marketing/gallery/clothing.png",
    alt: "Beige suit on a mannequin beside a clothing rack",
    hasPlay: false,
  },
  {
    src: "/marketing/gallery/travel.png",
    alt: "Airplane wing above the clouds at sunset",
    hasPlay: false,
  },
  {
    src: "/marketing/gallery/food.png",
    alt: "Bowls of pasta, rice, and grilled salmon",
    hasPlay: false,
  },
  {
    src: "/marketing/gallery/hiker.png",
    alt: "Hiker standing on a summit above snowy peaks",
    hasPlay: false,
  },
  {
    src: "/marketing/gallery/art.png",
    alt: "Hand painting clouds on a canvas",
    hasPlay: false,
  },
  {
    src: "/marketing/gallery/running.png",
    alt: "Runner in black crossing a dry field",
    hasPlay: false,
  },
  {
    src: "/marketing/gallery/camera.png",
    alt: "Cinema camera on a rig",
    hasPlay: false,
  },
  {
    src: "/marketing/gallery/gym.png",
    alt: "Athlete doing a pull-up in a gym",
    hasPlay: false,
  },
  {
    src: "/marketing/gallery/lifestyle.png",
    alt: "Green sports car parked beside a private jet",
    hasPlay: false,
  },
  {
    src: "/marketing/gallery/tech.png",
    alt: "Laptop and monitor with code on a city desk",
    hasPlay: false,
  },
  {
    src: "/marketing/gallery/gaming.png",
    alt: "Gamer with a headset at a glowing PC setup",
    hasPlay: false,
  },
] as const

/** How long each coverflow card stays in the center before the next one moves in. */
export const GALLERY_AUTO_MS = 3500
