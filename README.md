# Capsule Studio

A full-stack capsule wardrobe and digital lookbook web application built with **React (Vite)** and **Node.js / Express**. Users can explore a curated Tokyo Brutalist archive, define their personal Style DNA, generate tailored 4-piece seasonal capsules, preview outfits on a digital mannequin, manage personal wardrobe items, log daily wear analytics, compare fashion eras, and filter seasonal styling vlogs.

---

## Features

- **User Authentication & Persistence:** Custom JWT (`HS256`) and `scrypt` password hashing with persistent user profiles stored in `server/data.json`.
- **Curated Archive & Bookmarks:** Browse garments across `Outerwear`, `Tops`, `Bottoms`, and `Footwear`, and save favorite pieces per account or guest session.
- **Style DNA:** Customize aesthetic themes (`Tokyo Brutalist`, `Minimalist`, `Slate & Pink`), silhouettes, focus categories, and color palettes with live preview and profile persistence.
- **Virtual Outfit Preview:** Mix, match, compare, save, edit, and delete garment combinations on an interactive digital mannequin.
- **Capsule Curator:** Generates rotating 4-piece seasonal outfits (`AW_26`, `SS_26`, `CORE`) by prioritizing the user's personal wardrobe items first and filling remaining slots from the archive catalog.
- **Personal Wardrobe & Outfit Builder:** Add/remove personal garments and combine them with catalog pieces to build custom outfits.
- **Wear Calendar & Analytics:** Log daily outfits and automatically track most-worn and least-worn garments.
- **Fashion Timeline & Seasonal Vlogs:** Compare silhouette evolution across eras (`1990s`–`2026`) and post or filter styling vlogs by season (`ALL`, `AW_26`, `SS_26`, `CORE`).

---

## Tech Stack

- **Frontend:** React, Vite, CSS3
- **Backend:** Node.js, Express, CORS, Node `crypto` (JWT & `scrypt`)
- **Database:** File-based JSON document store (`server/data.json`) with automatic seed initialization

---

## Getting Started

### 1. Start the Backend Server
```bash
cd server
npm install
node server.js
