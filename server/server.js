const express = require('express');
const cors = require('cors');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'capsule_studio_secret_2026';
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());

const initialGarments = [
  { id: '01', name: 'Oversized Charcoal Overcoat', category: 'Outerwear', tone: 'Charcoal 85%', season: 'AW_26', silhouette: 'Voluminous Drop-Shoulder', image: '/images/index-01.jpg' },
  { id: '02', name: 'Tokyo Raw Edge Minimal Tee', category: 'Tops', tone: 'Off-White #F4', season: 'SS_26', silhouette: 'Relaxed Boxy Fit', image: '/images/index-02.jpg' },
  { id: '03', name: 'Wide Architectural Pleated Trousers', category: 'Bottoms', tone: 'Matte Pitch Black', season: 'CORE', silhouette: 'High-Rise Wide Leg', image: '/images/index-03.jpg' },
  { id: '04', name: 'Chunky Beveled Lug Derby', category: 'Footwear', tone: 'Brushed Noir', season: 'FW_26', silhouette: 'Sculpted Vibram Sole', image: '/images/index-04.jpg' },
  { id: '05', name: 'Structured Tailored Kimono Blazer', category: 'Outerwear', tone: 'Deep Ink Slate', season: 'SS_26', silhouette: 'Clean Collarless Cut', image: '/images/index-05.jpg' },
  { id: '06', name: 'Asymmetric Heavy Cotton Knit', category: 'Tops', tone: 'Bone #E5', season: 'AW_26', silhouette: 'Angular Hemline', image: '/images/index-06.jpg' },
  { id: '07', name: 'Drop-Crotch Tailored Slacks', category: 'Bottoms', tone: 'Charcoal Ash', season: 'SS_26', silhouette: 'Tapered Brutalist Fold', image: '/images/index-07.jpg' },
  { id: '08', name: 'Square-Toe Leather Mules', category: 'Footwear', tone: 'Midnight Noir', season: 'CORE', silhouette: 'Sculptural Block Heel', image: '/images/index-08.jpg' }
];

const emptyStore = { garments: initialGarments, favorites: [], users: [], wardrobe: [], outfits: [] };
let writeQueue = Promise.resolve();

async function readStore() {
  try {
    const data = JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
    return { ...emptyStore, ...data, garments: data.garments?.length ? data.garments : initialGarments };
  } catch (err) {
    if (err.code === 'ENOENT') {
      await writeStore(emptyStore);
      return structuredClone(emptyStore);
    }
    throw err;
  }
}

function writeStore(store) {
  writeQueue = writeQueue.then(() => fs.writeFile(DATA_FILE, JSON.stringify(store, null, 2), 'utf8'));
  return writeQueue;
}

const signToken = (id) => jwt.sign({ id }, JWT_SECRET, { expiresIn: '7d' });

const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  savedLooks: u.savedLooks || [],
  preferences: u.preferences || { aesthetic: 'Tokyo Brutalist', season: 'AW_26', palette: 'Monochrome & Charcoal' }
});

async function auth(req, res, next) {
  try {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
    if (!token) return res.status(401).json({ error: 'Token required' });
    const { id } = jwt.verify(token, JWT_SECRET);
    const store = await readStore();
    const user = store.users.find((u) => u.id === id);
    if (!user) return res.status(401).json({ error: 'User not found' });
    req.store = store;
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

app.get('/', (_, res) => res.send('Capsule Studio Server is active.'));

app.get('/api/items', async (req, res) => {
  const { category, season, search } = req.query;
  const { garments } = await readStore();
  let list = garments;
  if (category && category !== 'All') list = list.filter((i) => i.category === category);
  if (season && season !== 'All') list = list.filter((i) => i.season === season);
  if (search?.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter((i) => [i.name, i.tone, i.silhouette].some((v) => v.toLowerCase().includes(q)));
  }
  res.json(list);
});

app.get('/api/favorites', async (_, res) => {
  const { favorites } = await readStore();
  res.json({ count: favorites.length, favorites });
});

app.post('/api/favorites/toggle', async (req, res) => {
  const { garmentId } = req.body;
  if (!garmentId) return res.status(400).json({ error: 'garmentId is required' });
  const store = await readStore();
  const i = store.favorites.findIndex((f) => f.garmentId === garmentId);
  if (i > -1) store.favorites.splice(i, 1);
  else store.favorites.push({ garmentId, savedAt: new Date().toISOString() });
  await writeStore(store);
  res.json({ savedIds: store.favorites.map((f) => f.garmentId), favorites: store.favorites });
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Name, email, and password required' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  const store = await readStore();
  const cleanEmail = email.toLowerCase().trim();
  if (store.users.some((u) => u.email === cleanEmail)) return res.status(409).json({ error: 'Email already exists' });

  const user = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: cleanEmail,
    passwordHash: await bcrypt.hash(password, 10),
    savedLooks: [],
    preferences: { aesthetic: 'Tokyo Brutalist', season: 'AW_26', palette: 'Monochrome & Charcoal' }
  };
  store.users.push(user);
  await writeStore(store);
  res.status(201).json({ token: signToken(user.id), user: publicUser(user) });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const store = await readStore();
  const user = store.users.find((u) => u.email === email.toLowerCase().trim());
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ token: signToken(user.id), user: publicUser(user) });
});

app.get('/api/auth/me', auth, (req, res) => res.json({ user: publicUser(req.user) }));

app.patch('/api/auth/profile', auth, async (req, res) => {
  const { name, preferences, savedLooks } = req.body;
  if (typeof name === 'string' && name.trim()) req.user.name = name.trim();
  if (preferences && typeof preferences === 'object') req.user.preferences = { ...req.user.preferences, ...preferences };
  if (Array.isArray(savedLooks)) req.user.savedLooks = [...new Set(savedLooks)];
  await writeStore(req.store);
  res.json({ user: publicUser(req.user) });
});

app.post('/api/users/saved-looks/toggle', auth, async (req, res) => {
  const { lookId } = req.body;
  if (!lookId) return res.status(400).json({ error: 'lookId is required' });
  req.user.savedLooks = req.user.savedLooks || [];
  const i = req.user.savedLooks.indexOf(lookId);
  if (i > -1) req.user.savedLooks.splice(i, 1);
  else req.user.savedLooks.push(lookId);
  await writeStore(req.store);
  res.json({ savedLooks: req.user.savedLooks, user: publicUser(req.user) });
});

app.get('/api/wardrobe', auth, (req, res) => {
  res.json(req.store.wardrobe.filter((w) => w.userId === req.user.id));
});

app.post('/api/wardrobe', auth, async (req, res) => {
  const { name, category, tone, season } = req.body;
  if (!name || !category) return res.status(400).json({ error: 'Name and category required' });
  const item = { id: crypto.randomUUID(), userId: req.user.id, name: name.trim(), category: category.trim(), tone: (tone || 'Monochrome').trim(), season: (season || 'CORE').trim() };
  req.store.wardrobe.push(item);
  await writeStore(req.store);
  res.status(201).json(item);
});

app.delete('/api/wardrobe/:id', auth, async (req, res) => {
  const len = req.store.wardrobe.length;
  req.store.wardrobe = req.store.wardrobe.filter((w) => !(w.id === req.params.id && w.userId === req.user.id));
  if (req.store.wardrobe.length === len) return res.status(404).json({ error: 'Not found' });
  await writeStore(req.store);
  res.json({ deleted: true, id: req.params.id });
});

app.get('/api/outfits', auth, (req, res) => {
  res.json(req.store.outfits.filter((o) => o.userId === req.user.id));
});

app.post('/api/outfits', auth, async (req, res) => {
  const { title, season, aesthetic, itemIds } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const outfit = { id: crypto.randomUUID(), userId: req.user.id, title: title.trim(), season: (season || 'CORE').trim(), aesthetic: (aesthetic || 'Tokyo Brutalist').trim(), itemIds: Array.isArray(itemIds) ? itemIds : [] };
  req.store.outfits.push(outfit);
  await writeStore(req.store);
  res.status(201).json(outfit);
});

app.post('/api/curator/suggest', async (req, res) => {
  const { season = 'AW_26', aesthetic = 'Tokyo Brutalist' } = req.body || {};
  const { garments } = await readStore();
  const pick = (cat, idx) => garments.find((g) => g.category === cat) || garments[idx];
  res.json({
    aesthetic,
    season,
    look: [pick('Outerwear', 0), pick('Tops', 1), pick('Bottoms', 2), pick('Footwear', 3)].filter(Boolean),
    note: `${aesthetic} styling suggestion for ${season}.`
  });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));