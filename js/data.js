/* Durga Furniture: site data.
   Edit this file to change products and contact details. No build step needed.

   RULES (keep these when editing):
   - No invented prices, testimonials, years in business or awards.
   - status "confirmed" = the owner offers it; "tbc" = to be confirmed with the owner.
   - Every stock photo must have sample: true. Replace with the store's own photos
     (and set sample: false) once the owner provides them.

   Image paths: each product uses <img>-480.webp and <img>-900.webp. */

window.DURGA = {
  business: {
    name: "Durga Furniture",
    phone: "+91 94666 44494",
    phoneHref: "tel:+919466644494",
    whatsapp: "919466644494", // Confirm with owner: is this number on WhatsApp?
    whatsappText: "Hello Durga Furniture, I found your website and would like to enquire about furniture.",
    address: "Nirankari Bhawan Rd, near Oil Depot Phatak, Subhash Nagar, Jai Dev Nagar, Urban Estate II, Hisar, Haryana 125001",
    hours: { open: 8, close: 20, label: "Open every day, 8 AM to 8 PM", timeZone: "Asia/Kolkata" },
    rating: { value: 4.9, count: 577, source: "Google", asOf: "December 2026" }
  },

  // Google reviews shown under the rating. The section stays hidden while this is empty.
  // Paste REAL reviews only, word for word from the store's Google listing, with the name
  // as Google shows it (first name and last initial is fine). Never write, edit or
  // shorten a review's meaning. Pick reviews that are 1 to 4 sentences long.
  // Example shape (do not publish this example):
  //   { name: "Name S.", rating: 5, when: "2 months ago", text: "Exact review text." }
  reviews: [],

  // Gallery filter order. Beds, Dining and Wardrobes are not yet confirmed.
  categories: [
    { id: "sofas", name: "Sofas", status: "confirmed" },
    { id: "beds", name: "Beds", status: "tbc" },
    { id: "dining", name: "Dining", status: "tbc" },
    { id: "wardrobes", name: "Wardrobes", status: "tbc" },
    { id: "curtains", name: "Curtains", status: "confirmed" }
  ],

  products: [
    {
      id: "sofa-leather", category: "sofas", title: "Leather sofa in warm tan",
      img: "assets/img/gallery/sofa-leather", w: 900, h: 900,
      alt: "Tan leather three-seat sofa with patterned cushions on a wooden floor",
      sample: true, credit: { by: "Marko Stojkovic", url: "https://www.pexels.com/photo/couch-in-living-room-17264275/" }
    },
    {
      id: "sofa-green-velvet", category: "sofas", title: "Green velvet sofa",
      img: "assets/img/gallery/sofa-green-velvet", w: 900, h: 600,
      alt: "Deep green velvet sofa with white cushions against a cream wall",
      sample: true, credit: { by: "Rachel Claire", url: "https://www.pexels.com/photo/modern-apartment-with-stylish-couch-and-creative-decorative-elements-4846097/" }
    },
    {
      id: "bed-wooden-quilt", category: "beds", title: "Wooden bed in a warm room",
      img: "assets/img/gallery/bed-wooden-quilt", w: 900, h: 600,
      alt: "Wooden bed with a red patchwork quilt in a wood-panelled room",
      sample: true, credit: { by: "Erik Mclean", url: "https://www.pexels.com/photo/a-shot-of-a-bed-in-wooden-interior-9890650/" }
    },
    {
      id: "dining-wood-warm", category: "dining", title: "Wooden dining table and chairs",
      img: "assets/img/gallery/dining-wood-warm", w: 900, h: 1350,
      alt: "Dark wooden dining table with bentwood chairs beside a window",
      sample: true, credit: { by: "Rachel Claire", url: "https://www.pexels.com/photo/photograph-of-a-brown-wooden-table-with-wooden-chairs-8113036/" }
    },
    {
      id: "curtains-warm-room", category: "curtains", title: "Sheer curtains in a sunlit room",
      img: "assets/img/gallery/curtains-warm-room", w: 900, h: 1600,
      alt: "Living room with sheer curtains, warm sunlight and maroon armchairs",
      sample: true, credit: { by: "ddlogg", url: "https://www.pexels.com/photo/cozy-living-room-with-warm-sunlight-34393499/" }
    },
    {
      id: "sofa-blue-room", category: "sofas", title: "Blue sofa set",
      img: "assets/img/gallery/sofa-blue-room", w: 900, h: 600,
      alt: "Bright living room with a blue sofa, ottoman and large windows",
      sample: true, credit: { by: "Max Vakhtbovych", url: "https://www.pexels.com/photo/modern-living-room-with-sofa-6438748/" }
    },
    {
      id: "wardrobe-shelves", category: "wardrobes", title: "Wardrobe with open shelves",
      img: "assets/img/gallery/wardrobe-shelves", w: 900, h: 600,
      alt: "Walk-in wardrobe with wooden shelves, drawers and soft lighting",
      sample: true, credit: { by: "Max Vakhtbovych", url: "https://www.pexels.com/photo/interior-of-wardrobe-with-many-shelves-6585750/" }
    },
    {
      id: "bed-wooden-room", category: "beds", title: "Whitewashed wooden bed",
      img: "assets/img/gallery/bed-wooden-room", w: 900, h: 600,
      alt: "Bedroom with a whitewashed wooden bed and matching side table",
      sample: true, credit: { by: "Barion McQueen", url: "https://www.pexels.com/photo/wooden-bed-in-the-bedroom-5002329/" }
    },
    {
      id: "dining-pendant", category: "dining", title: "Dining table under pendant lights",
      img: "assets/img/gallery/dining-pendant", w: 900, h: 1349,
      alt: "Wooden dining table and chairs under woven pendant lamps",
      sample: true, credit: { by: "Scenehaus Production", url: "https://www.pexels.com/photo/cozy-dining-room-with-wooden-table-and-chairs-33753408/" }
    },
    {
      id: "curtains-window", category: "curtains", title: "Patterned curtains on a window",
      img: "assets/img/gallery/curtains-window", w: 900, h: 1350,
      alt: "Window with gathered patterned curtains and a small lamp on the sill",
      sample: true, credit: { by: "Thanh Luu", url: "https://www.pexels.com/photo/curtains-on-the-glass-window-14688211/" }
    },
    {
      id: "wardrobe-walkin", category: "wardrobes", title: "Walk-in wardrobe",
      img: "assets/img/gallery/wardrobe-walkin", w: 900, h: 600,
      alt: "Long walk-in wardrobe with wooden shelving and hanging rails",
      sample: true, credit: { by: "Max Vakhtbovych", url: "https://www.pexels.com/photo/interior-of-wardrobe-with-wooden-shelves-6585617/" }
    }
  ]
};
