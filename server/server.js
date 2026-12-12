const express = require('express');
const cors = require('cors');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const app = express();
const DB = path.join(__dirname, 'data.json');
const SECRET = process.env.JWT_SECRET || 'capsule-studio-secret';
app.use(cors());
app.use(express.json());

const b64 = (v) => Buffer.from(JSON.stringify(v)).toString('base64url');
const sign = (p) => { const h = b64({ alg: 'HS256', typ: 'JWT' }), b = b64(p); return `${h}.${b}.${crypto.createHmac('sha256', SECRET).update(`${h}.${b}`).digest('base64url')}`; };
const verify = (t) => { try { const [h, b, s] = (t || '').split('.'); if (!h || !b || !s || crypto.createHmac('sha256', SECRET).update(`${h}.${b}`).digest('base64url') !== s) return null; const p = JSON.parse(Buffer.from(b, 'base64url').toString()); return p.exp > Date.now() ? p : null; } catch { return null; } };
const hashPw = (pw) => { const s = crypto.randomBytes(16).toString('hex'); return `${s}:${crypto.scryptSync(pw, s, 64).toString('hex')}`; };
const checkPw = (pw, u) => { if (u.passwordHash) { const [s, k] = u.passwordHash.split(':'); return !!s && !!k && crypto.timingSafeEqual(crypto.scryptSync(pw, s, 64), Buffer.from(k, 'hex')); } return !!u.password && u.password === pw; };

const SEED = {
  items: [
    { id: '1', name: 'Oversized Charcoal Overcoat', category: 'Outerwear', season: 'AW_26', tone: 'Charcoal', silhouette: 'Voluminous Drop-Shoulder' },
    { id: '2', name: 'Tokyo Raw Edge Minimal Tee', category: 'Tops', season: 'CORE', tone: 'Off-White', silhouette: 'Boxy Cropped Fit' },
    { id: '3', name: 'Wide Architectural Pleated Trousers', category: 'Bottoms', season: 'AW_26', tone: 'Slate Grey', silhouette: 'Wide Fluid Leg' },
    { id: '4', name: 'Square-Toe Leather Mules', category: 'Footwear', season: 'SS_26', tone: 'Charcoal', silhouette: 'Sculpted Low Profile' },
    { id: '5', name: 'Structured Tailored Kimono Blazer', category: 'Outerwear', season: 'AW_26', tone: 'Slate Grey', silhouette: 'Wrap Asymmetric Cut' },
    { id: '6', name: 'Asymmetric Heavy Cotton Knit', category: 'Tops', season: 'AW_26', tone: 'Charcoal', silhouette: 'Drape Shoulder' },
    { id: '7', name: 'Drop-Crotch Tailored Slacks', category: 'Bottoms', season: 'CORE', tone: 'Off-White', silhouette: 'Relaxed Tapered' },
    { id: '8', name: 'Chunky Beveled Lug Derby', category: 'Footwear', season: 'AW_26', tone: 'Charcoal', silhouette: 'Architectural Sole' }
  ],
  users: [], favorites: [], wardrobe: [], outfits: [], wearLogs: [],
  timeline: [
    { id: '1990s', era: '1990s — Antwerp & Tokyo Deconstruction', aesthetic: 'Avant-Garde Minimalism', keyGarment: 'Deconstructed Wool Jacket', silhouette: 'Exaggerated shoulders + raw seams', evolutionNote: 'Replaced tailored suits with architectural volume and monochrome palettes.' },
    { id: '2000s', era: '2000s — Sharp Monochrome Tailoring', aesthetic: 'Neo-Minimalist', keyGarment: 'Collarless Kimono Blazer', silhouette: 'Slim elongated lines, collarless lapels', evolutionNote: 'Streamlined volume into crisp geometric cuts with zero ornament.' },
    { id: '2010s', era: '2010s — Utilitarian Street Proportion', aesthetic: 'Urban Brutalism', keyGarment: 'Technical Cargo Shell', silhouette: 'Cropped boxy top + wide utility pants', evolutionNote: 'Added heavy cotton jersey and exaggerated industrial footwear.' },
    { id: '2026', era: '2026 — Capsule Studio Tokyo Brutalism', aesthetic: 'Tokyo Brutalist', keyGarment: 'Charcoal Overcoat + Pleated Trousers', silhouette: 'Voluminous drop-shoulder + wide leg', evolutionNote: 'Combines 90s volume, 00s clean lines, and 10s heavy textures.' }
  ],
  vlogs: [{ id: 'v1', title: 'AW_26 Tokyo Brutalist Layering Study', season: 'AW_26', videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ' }]
};

const saveStore = (d) => fs.writeFile(DB, JSON.stringify(d, null, 2));
const getStore = async () => { try { return { ...SEED, ...JSON.parse(await fs.readFile(DB, 'utf8')) }; } catch (e) { if (e.code === 'ENOENT') await saveStore(SEED); return structuredClone(SEED); } };
const authUser = async (req) => { const p = verify((req.headers.authorization || '').replace(/^Bearer\s+/i, '')); return p ? (await getStore()).users.find((u) => u.id === p.sub) || null : null; };
const safeUser = (u) => ({ id: u.id, name: u.name, email: u.email, styleDna: u.styleDna, savedLooks: u.savedLooks || [] });

app.get('/api/items', async (_, res) => res.json((await getStore()).items));
app.get('/api/timeline', async (_, res) => res.json((await getStore()).timeline));
app.get('/api/vlogs', async (_, res) => res.json((await getStore()).vlogs));
app.post('/api/vlogs', async (req, res) => { const s = await getStore(), v = { id: `v-${Date.now()}`, title: req.body.title || 'Untitled Vlog', season: req.body.season || 'AW_26', videoUrl: req.body.videoUrl || '' }; s.vlogs.unshift(v); await saveStore(s); res.status(201).json(v); });
app.delete('/api/vlogs/:id', async (req, res) => { const s = await getStore(); s.vlogs = (s.vlogs || []).filter((v) => v.id !== req.params.id); await saveStore(s); res.json({ deleted: true }); });

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body, cleanEmail = (email || '').trim().toLowerCase();
  if (!name || !cleanEmail || (password || '').length < 6) return res.status(400).json({ error: 'Name, email, and 6+ char password required' });
  const s = await getStore();
  if (s.users.some((u) => (u.email || '').trim().toLowerCase() === cleanEmail)) return res.status(409).json({ error: 'Email already exists' });
  const user = { id: `u-${Date.now()}`, name: name.trim(), email: cleanEmail, passwordHash: hashPw(password), styleDna: { aesthetic: 'Tokyo Brutalist', silhouette: 'Oversized + Wide Leg', categories: ['Outerwear', 'Bottoms'], colors: ['#111111', '#4B5563', '#E5E7EB'] }, savedLooks: [] };
  s.users.push(user); await saveStore(s);
  res.status(201).json({ token: sign({ sub: user.id, exp: Date.now() + 604800000 }), user: safeUser(user) });
});
app.post('/api/auth/login', async (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase(), user = (await getStore()).users.find((u) => (u.email || '').trim().toLowerCase() === email);
  if (!user || !checkPw(req.body.password || '', user)) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ token: sign({ sub: user.id, exp: Date.now() + 604800000 }), user: safeUser(user) });
});
app.get('/api/auth/me', async (req, res) => { const u = await authUser(req); u ? res.json({ user: safeUser(u) }) : res.status(401).json({ error: 'Unauthorized' }); });
app.patch('/api/auth/profile', async (req, res) => { const u = await authUser(req); if (!u) return res.status(401).json({ error: 'Unauthorized' }); const s = await getStore(), t = s.users.find((x) => x.id === u.id); if (req.body.styleDna) t.styleDna = { ...t.styleDna, ...req.body.styleDna }; await saveStore(s); res.json({ user: safeUser(t) }); });

app.get('/api/favorites', async (_, res) => res.json({ favorites: (await getStore()).favorites }));
app.post('/api/favorites/toggle', async (req, res) => { const s = await getStore(), i = s.favorites.findIndex((f) => f.garmentId === req.body.garmentId); i >= 0 ? s.favorites.splice(i, 1) : s.favorites.push({ garmentId: req.body.garmentId }); await saveStore(s); res.json({ savedIds: s.favorites.map((f) => f.garmentId) }); });
app.post('/api/users/saved-looks/toggle', async (req, res) => { const u = await authUser(req); if (!u) return res.status(401).json({ error: 'Unauthorized' }); const s = await getStore(), t = s.users.find((x) => x.id === u.id), id = req.body.lookId; t.savedLooks = (t.savedLooks || []).includes(id) ? t.savedLooks.filter((x) => x !== id) : [...(t.savedLooks || []), id]; await saveStore(s); res.json({ savedLooks: t.savedLooks, user: safeUser(t) }); });

app.get('/api/wardrobe', async (req, res) => { const u = await authUser(req); u ? res.json((await getStore()).wardrobe.filter((w) => w.userId === u.id)) : res.status(401).json({ error: 'Unauthorized' }); });
app.post('/api/wardrobe', async (req, res) => { const u = await authUser(req); if (!u) return res.status(401).json({ error: 'Unauthorized' }); const s = await getStore(), item = { id: `w-${Date.now()}`, userId: u.id, name: req.body.name, category: req.body.category || 'Tops', season: req.body.season || 'AW_26' }; s.wardrobe.unshift(item); await saveStore(s); res.status(201).json(item); });
app.delete('/api/wardrobe/:id', async (req, res) => { const u = await authUser(req); if (!u) return res.status(401).json({ error: 'Unauthorized' }); const s = await getStore(); s.wardrobe = s.wardrobe.filter((w) => !(w.id === req.params.id && w.userId === u.id)); await saveStore(s); res.json({ deleted: true }); });

app.get('/api/outfits', async (req, res) => { const u = await authUser(req); u ? res.json((await getStore()).outfits.filter((o) => o.userId === u.id)) : res.status(401).json({ error: 'Unauthorized' }); });
app.post('/api/outfits', async (req, res) => { const u = await authUser(req); if (!u) return res.status(401).json({ error: 'Unauthorized' }); const s = await getStore(), o = { id: `o-${Date.now()}`, userId: u.id, title: req.body.title, season: req.body.season || 'AW_26', garmentNames: req.body.garmentNames || [] }; s.outfits.unshift(o); await saveStore(s); res.status(201).json(o); });
app.put('/api/outfits/:id', async (req, res) => { const u = await authUser(req); if (!u) return res.status(401).json({ error: 'Unauthorized' }); const s = await getStore(), o = s.outfits.find((x) => x.id === req.params.id); if (!o) return res.status(404).json({ error: 'Not found' }); o.title = req.body.title || o.title; o.garmentNames = req.body.garmentNames || o.garmentNames; await saveStore(s); res.json(o); });
app.delete('/api/outfits/:id', async (req, res) => { const u = await authUser(req); if (!u) return res.status(401).json({ error: 'Unauthorized' }); const s = await getStore(); s.outfits = s.outfits.filter((x) => x.id !== req.params.id); await saveStore(s); res.json({ deleted: true }); });

app.get('/api/wear-logs', async (req, res) => { const u = await authUser(req); if (!u) return res.status(401).json({ error: 'Unauthorized' }); const s = await getStore(), logs = s.wearLogs.filter((l) => l.userId === u.id), counts = Object.fromEntries(s.items.map((g) => [g.name, 0])); logs.forEach((l) => (l.garmentNames || []).forEach((n) => { counts[n] = (counts[n] || 0) + 1; })); const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]); res.json({ logs, mostWorn: sorted[0] || ['None', 0], leastWorn: sorted.at(-1) || ['None', 0] }); });
app.post('/api/wear-logs', async (req, res) => { const u = await authUser(req); if (!u) return res.status(401).json({ error: 'Unauthorized' }); const s = await getStore(), entry = { id: `wl-${Date.now()}`, userId: u.id, date: req.body.date || new Date().toISOString().slice(0, 10), outfitTitle: req.body.outfitTitle, garmentNames: req.body.garmentNames || [] }; s.wearLogs.unshift(entry); await saveStore(s); res.status(201).json(entry); });

app.post('/api/curator/suggest', async (req, res) => {
  const s = await getStore(), user = req.body.userId ? s.users.find((u) => u.id === req.body.userId) : null, dna = req.body.styleDna || user?.styleDna || {}, season = req.body.season || 'AW_26', aesthetic = dna.aesthetic || req.body.aesthetic || 'Tokyo Brutalist', step = Number(req.body.step || 0);
  const look = ['Outerwear', 'Tops', 'Bottoms', 'Footwear'].map((cat) => {
    const wList = user ? s.wardrobe.filter((x) => x.userId === user.id && x.category === cat).map((x) => ({ ...x, fromWardrobe: true })) : [];
    const pool = [...wList, ...s.items.filter((x) => x.category === cat && x.season === season), ...s.items.filter((x) => x.category === cat && x.season !== season)];
    return pool.length ? pool[step % pool.length] : null;
  }).filter(Boolean);
  res.json({ season, aesthetic, look, note: `${aesthetic} capsule for ${season}${user ? ` tailored for ${user.name}` : ''} (Look #${step + 1}).` });
});

app.listen(5000, () => console.log('Capsule Studio server on http://localhost:5000'));