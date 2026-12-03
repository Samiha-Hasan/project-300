const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Enable CORS so the client on port 5173 can fetch data
app.use(cors());
app.use(express.json());

/**
 * DATABASE ARCHITECTURE OVERVIEW (For Viva / MongoDB Integration):
 * 1. Collection: `garments` -> Stores catalog metadata, specs, and monochrome image URLs.
 * 2. Collection: `favorites` -> Stores bookmarked garment IDs (`{ garmentId, savedAt }`).
 */

// Tokyo Brutalist Wardrobe Archive Dataset (Synced with client/public/images/index-01..08.jpg)
const wardrobe = [
  {
    id: "01",
    name: "Oversized Charcoal Overcoat",
    category: "Outerwear",
    tone: "Charcoal 85%",
    season: "AW_26",
    silhouette: "Voluminous Drop-Shoulder",
    image: "/images/index-01.jpg",
    specs: {
      weight: "820 GSM Heavy Wool",
      structure: "Unstructured Shoulder",
      release: "Limited Archive Run"
    }
  },
  {
    id: "02",
    name: "Tokyo Raw Edge Minimal Tee",
    category: "Tops",
    tone: "Off-White #F4",
    season: "SS_26",
    silhouette: "Relaxed Boxy Fit",
    image: "/images/index-02.jpg",
    specs: {
      weight: "340 GSM Compact Jersey",
      structure: "Dropped Seam Architecture",
      release: "Studio Edition"
    }
  },
  {
    id: "03",
    name: "Wide Architectural Pleated Trousers",
    category: "Bottoms",
    tone: "Matte Pitch Black",
    season: "CORE",
    silhouette: "High-Rise Wide Leg",
    image: "/images/index-03.jpg",
    specs: {
      weight: "460 GSM Gabardine Twill",
      structure: "Deep Double Pleat",
      release: "Core Archive"
    }
  },
  {
    id: "04",
    name: "Chunky Beveled Lug Derby",
    category: "Footwear",
    tone: "Brushed Noir",
    season: "FW_26",
    silhouette: "Sculpted Vibram Sole",
    image: "/images/index-04.jpg",
    specs: {
      weight: "1.8 MM Calfskin Leather",
      structure: "Goodyear Welted",
      release: "Limited Archive Run"
    }
  },
  {
    id: "05",
    name: "Structured Tailored Kimono Blazer",
    category: "Outerwear",
    tone: "Deep Ink Slate",
    season: "SS_26",
    silhouette: "Clean Collarless Cut",
    image: "/images/index-05.jpg",
    specs: {
      weight: "510 GSM Worsted Wool",
      structure: "Wrap Lapel Construction",
      release: "Tokyo Runway Sample"
    }
  },
  {
    id: "06",
    name: "Asymmetric Heavy Cotton Knit",
    category: "Tops",
    tone: "Bone #E5",
    season: "AW_26",
    silhouette: "Angular Hemline",
    image: "/images/index-06.jpg",
    specs: {
      weight: "640 GSM Ribbed Knit",
      structure: "Deconstructed Side Slit",
      release: "Studio Edition"
    }
  },
  {
    id: "07",
    name: "Drop-Crotch Tailored Slacks",
    category: "Bottoms",
    tone: "Charcoal Ash",
    season: "SS_26",
    silhouette: "Tapered Brutalist Fold",
    image: "/images/index-07.jpg",
    specs: {
      weight: "420 GSM Virgin Wool",
      structure: "Low-Rise Sculpted Gusset",
      release: "Core Archive"
    }
  },
  {
    id: "08",
    name: "Square-Toe Leather Mules",
    category: "Footwear",
    tone: "Midnight Noir",
    season: "CORE",
    silhouette: "Sculptural Block Heel",
    image: "/images/index-08.jpg",
    specs: {
      weight: "1.5 MM Matte Nappa",
      structure: "Chiseled Architectural Toe",
      release: "Core Archive"
    }
  }
];

// In-memory store for Saved Favorites (mirrors MongoDB `favorites` collection)
let savedFavorites = [];

// Health check endpoint
app.get('/', (req, res) => {
  res.send('Capsule Studio Server is active and operational.');
});

// REST API endpoint for the lookbook archive
app.get('/api/items', (req, res) => {
  res.json(wardrobe);
});

// GET all bookmarked/saved garment IDs
app.get('/api/favorites', (req, res) => {
  res.json({
    count: savedFavorites.length,
    favorites: savedFavorites
  });
});

// POST toggle a garment in/out of Favorites
app.post('/api/favorites/toggle', (req, res) => {
  const { garmentId } = req.body;

  if (!garmentId) {
    return res.status(400).json({ error: 'garmentId is required' });
  }

  const existingIndex = savedFavorites.findIndex(fav => fav.garmentId === garmentId);

  if (existingIndex > -1) {
    savedFavorites.splice(existingIndex, 1);
  } else {
    savedFavorites.push({
      garmentId,
      savedAt: new Date().toISOString()
    });
  }

  res.json({
    savedIds: savedFavorites.map(f => f.garmentId),
    favorites: savedFavorites
  });
});

// Start listening on port 5000
app.listen(PORT, () => {
  console.log(`Capsule Studio Server listening on http://localhost:${PORT}`);
});
