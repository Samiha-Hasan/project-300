const express = require('express');
const cors = require('cors');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 5000;
const SECRET = 'capsule_studio_secret_2026';
const FILE = path.join(__dirname, 'data.json');
app.use(cors(), express.json());

const garments = [
  { id: '01', name: 'Oversized Charcoal Overcoat', category: 'Outerwear', tone: 'Charcoal 85%', season: 'AW_26', silhouette: 'Voluminous Drop-Shoulder', image: '/images/index-01.jpg' },
  { id: '02', name: 'Tokyo Raw Edge Minimal Tee', category: 'Tops', tone: 'Off-White #F4', season: 'SS_26', silhouette: 'Relaxed Boxy Fit', image: '/images/index-02.jpg' },
  { id: '03', name: 'Wide Architectural Pleated Trousers', category: 'Bottoms', tone: 'Matte Pitch Black', season: 'CORE', silhouette: 'High-Rise Wide Leg', image: '/images/index-03.jpg' },
  { id: '04', name: 'Chunky Beveled Lug Derby', category: 'Footwear', tone: 'Brushed Noir', season: 'FW_26', silhouette: 'Sculpted Vibram Sole', image: '/images/index-04.jpg' },
  { id: '05', name: 'Structured Tailored Kimono Blazer', category: 'Outerwear', tone: 'Deep Ink Slate', season: 'SS_26', silhouette: 'Clean Collarless Cut', image: '/images/index-05.jpg' },
  { id: '06', name: 'Asymmetric Heavy Cotton Knit', category: 'Tops', tone: 'Bone #E5', season: 'AW_26', silhouette: 'Angular Hemline', image: '/images/index-06.jpg' },
  { id: '07', name: 'Drop-Crotch Tailored Slacks', category: 'Bottoms', tone: 'Charcoal Ash', season: 'SS_26', silhouette: 'Tapered Brutalist Fold', image: '/images/index-07.jpg' },
  { id: '08', name: 'Square-Toe Leather Mules', category: 'Footwear', tone: 'Midnight Noir', season: 'CORE', silhouette: 'Sculptural Block Heel', image: '/images/index-08.jpg' }
];

const eras = [
  { id: '1990s', era: '1990s — Antwerp & Tokyo Deconstruction', season: 'ARCHIVE_90', silhouette: 'Oversized, raw seams, asymmetric draping', aesthetic: 'Avant-Garde Minimalism', keyGarment: 'Deconstructed Wool Coat', evolutionNote: 'Replaced tailored suits with architectural volume and monochrome palettes.' },
  { id: '2000s', era: '2000s — Sharp Monochrome Tailoring', season: 'ARCHIVE_00', silhouette: 'Slim elongated lines, collarless lapels', aesthetic: 'Neo-Minimalist', keyGarment: 'Collarless Kimono Blazer', evolutionNote: 'Streamlined volume into crisp geometric cuts with zero ornament.' },
  { id: '2010s', era: '2010s — Utilitarian Street Proportion', season: 'ARCHIVE_10', silhouette: 'Drop-crotch, boxy tees, chunky soles', aesthetic: 'Urban Brutalism', keyGarment: 'Drop-Crotch Slacks & Lug Derby', evolutionNote: 'Added heavy cotton jersey and exaggerated industrial footwear.' },
  { id: '2026', era: '2026 — Capsule Studio Tokyo Brutalism', season: 'AW_26 / CORE', silhouette: 'Voluminous drop-shoulder + wide leg', aesthetic: 'Tokyo Brutalist', keyGarment: 'Charcoal Overcoat + Pleated Trousers', evolutionNote: 'Combines 90s volume, 00s clean lines, and 10s heavy textures.' }
];

const base = {
  garments, favorites: [], users: [], wardrobe: [], outfits: [], wearLogs: [],
  vlogs: [{ id: 'v1', title: 'AW_26 Tokyo Brutalist Layering Study', season: 'AW_26', author: 'Studio Archive', videoUrl: 'https://www.youtube.com/embed/ScMzIvxBSi4', notes: 'Balancing heavy wool outerwear over wide trousers.' }]
};

let queue = Promise.resolve();
const read = async () => JSON.parse(await fs.readFile(FILE, 'utf8')).catch ? base : null;
async function getStore() {
  try {
    const d = JSON.parse(await fs.readFile(FILE, 'utf8'));
    return { ...base, ...d, garments: d.garments?.length ? d.garments : garments };
  } catch {
    await saveStore(base);
    return structuredClone(base);
  }
}
function saveStore(s) {
  queue = queue.then(() => fs.writeFile(FILE, JSON.stringify(s, null, 2)));
  return queue;
}

const cleanUser = (u) => ({
  id: u.id, name: u.name, email: u.email, savedLooks: u.savedLooks || [],
  styleDna: u.styleDna || { aesthetic: 'Tokyo Brutalist', colors: ['#111111', '#4B5563', '#E5E7EB'], silhouette: 'Voluminous Drop-Shoulder + Wide Leg', categories: ['Outerwear', 'Bottoms'], summary: 'Architectural monochrome dresser.' }
});

async function auth(req, res, next) {
  try {
    const { id } = jwt.verify(req.headers.authorization?.split(' ')[1] || '', SECRET);
    req.store = await getStore();
    req.user = req.store.users.find((u) => u.id === id);
    if (!req.user) throw 0;
    next();
  } catch { res.status(401).json({ error: 'Sign in required' }); }
}

app.get('/', (_, res) => res.send('Capsule Studio Server active.'));
app.get('/api/items', async (_, res) => res.json((await getStore()).garments));
app.get('/api/timeline', (_, res) => res.json(eras));
app.get('/api/vlogs', async (_, res) => res.json((await getStore()).vlogs));

app.post('/api/vlogs', async (req, res) => {
  const { title, season = 'AW_26', videoUrl, notes = '', author = 'Archive Member' } = req.body;
  if (!title || !videoUrl) return res.status(400).json({ error: 'Title and URL required' });
  const store = await getStore();
  const vlog = { id: crypto.randomUUID(), title, season, author, notes, videoUrl: videoUrl.replace('watch?v=', 'embed/') };
  store.vlogs.unshift(vlog);
  await saveStore(store);
  res.status(201).json(vlog);
});

app.get('/api/favorites', async (_, res) => res.json({ favorites: (await getStore()).favorites }));
app.post('/api/favorites/toggle', async (req, res) => {
  const store = await getStore();
  const i = store.favorites.findIndex((f) => f.garmentId === req.body.garmentId);
  i > -1 ? store.favorites.splice(i, 1) : store.favorites.push({ garmentId: req.body.garmentId });
  await saveStore(store);
  res.json({ savedIds: store.favorites.map((f) => f.garmentId) });
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || (password || '').length < 6) return res.status(400).json({ error: 'Valid name, email & 6+ char password required' });
  const store = await getStore();
  if (store.users.some((u) => u.email === email.toLowerCase().trim())) return res.status(409).json({ error: 'Email exists' });
  const user = { id: crypto.randomUUID(), name: name.trim(), email: email.toLowerCase().trim(), passwordHash: await bcrypt.hash(password, 10), savedLooks: [] };
  store.users.push(user);
  await saveStore(store);
  res.status(201).json({ token: jwt.sign({ id: user.id }, SECRET, { expiresIn: '7d' }), user: cleanUser(user) });
});

app.post('/api/auth/login', async (req, res) => {
  const store = await getStore();
  const user = store.users.find((u) => u.email === req.body.email?.toLowerCase().trim());
  if (!user || !(await bcrypt.compare(req.body.password || '', user.passwordHash))) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ token: jwt.sign({ id: user.id }, SECRET, { expiresIn: '7d' }), user: cleanUser(user) });
});

app.get('/api/auth/me', auth, (req, res) => res.json({ user: cleanUser(req.user) }));
app.patch('/api/auth/profile', auth, async (req, res) => {
  if (req.body.styleDna) req.user.styleDna = { ...req.user.styleDna, ...req.body.styleDna };
  await saveStore(req.store);
  res.json({ user: cleanUser(req.user) });
});

app.post('/api/users/saved-looks/toggle', auth, async (req, res) => {
  const { lookId } = req.body;
  const i = req.user.savedLooks.indexOf(lookId);
  i > -1 ? req.user.savedLooks.splice(i, 1) : req.user.savedLooks.push(lookId);
  await saveStore(req.store);
  res.json({ savedLooks: req.user.savedLooks, user: cleanUser(req.user) });
});

app.get('/api/wardrobe', auth, (req, res) => res.json(req.store.wardrobe.filter((w) => w.userId === req.user.id)));
app.post('/api/wardrobe', auth, async (req, res) => {
  const item = { id: crypto.randomUUID(), userId: req.user.id, ...req.body };
  req.store.wardrobe.push(item);
  await saveStore(req.store);
  res.status(201).json(item);
});
app.delete('/api/wardrobe/:id', auth, async (req, res) => {
  req.store.wardrobe = req.store.wardrobe.filter((w) => !(w.id === req.params.id && w.userId === req.user.id));
  await saveStore(req.store);
  res.json({ deleted: true });
});

app.get('/api/outfits', auth, (req, res) => res.json(req.store.outfits.filter((o) => o.userId === req.user.id)));
app.post('/api/outfits', auth, async (req, res) => {
  const outfit = { id: crypto.randomUUID(), userId: req.user.id, ...req.body };
  req.store.outfits.push(outfit);
  await saveStore(req.store);
  res.status(201).json(outfit);
});

app.get('/api/wear-logs', auth, (req, res) => {
  const logs = req.store.wearLogs.filter((l) => l.userId === req.user.id);
  const counts = Object.fromEntries(req.store.garments.map((g) => [g.name, 0]));
  logs.forEach((l) => (l.garmentNames || []).forEach((n) => { counts[n] = (counts[n] || 0) + 1; }));
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  res.json({ logs, mostWorn: sorted[0] || ['None', 0], leastWorn: sorted.at(-1) || ['None', 0] });
});

app.post('/api/wear-logs', auth, async (req, res) => {
  const entry = { id: crypto.randomUUID(), userId: req.user.id, ...req.body };
  req.store.wearLogs.unshift(entry);
  await saveStore(req.store);
  res.status(201).json(entry);
});

app.post('/api/curator/suggest', async (req, res) => {
  const { season = 'AW_26', aesthetic = 'Tokyo Brutalist' } = req.body || {};
  const list = (await getStore()).garments;
  const pick = (cat, i) => list.find((g) => g.category === cat && g.season === season) || list.find((g) => g.category === cat) || list[i];
  res.json({ aesthetic, season, look: [pick('Outerwear', 0), pick('Tops', 1), pick('Bottoms', 2), pick('Footwear', 3)], note: `${aesthetic} capsule for ${season}.` });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));