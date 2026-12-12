import React, { useState, useEffect } from 'react';
import './StudioModules.css';
import OutfitPreview from './OutfitPreview';

const API = 'http://localhost:5000';
const toEmbed = (u) => { const m = (u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([^&?/\s]+)/); return m ? `https://www.youtube.com/embed/${m[1]}` : u; };
const PALETTES = { 'Tokyo Brutalist': ['#111111', '#4B5563', '#E5E7EB'], Minimalist: ['#18181B', '#A1A1AA', '#FAFAFA'], 'Slate & Pink': ['#334155', '#94A3B8', '#FCE7F3'] };
const SWATCHES = ['#111111', '#4B5563', '#E5E7EB', '#18181B', '#A1A1AA', '#FAFAFA', '#334155', '#94A3B8', '#FCE7F3', '#CBD5E1'];
const SILHOUETTES = ['Oversized + Wide Leg', 'Voluminous Drop-Shoulder', 'Clean Collarless Cut'];
const CATEGORIES = ['Outerwear', 'Tops', 'Bottoms', 'Footwear'];

export default function StudioModules({ items, savedIds = [], user, token, onAuthSuccess, onLogout, onSaveLook }) {
  const [tab, setTab] = useState('dna');
  const [auth, setAuth] = useState({ name: '', email: '', password: '', reg: false, msg: '' });
  const [dna, setDna] = useState({ aesthetic: 'Tokyo Brutalist', aesthetics: ['Tokyo Brutalist'], silhouette: 'Oversized + Wide Leg', silhouettes: ['Oversized + Wide Leg'], categories: ['Outerwear', 'Bottoms'], colors: ['#111111', '#4B5563', '#E5E7EB'] });
  const [dnaMsg, setDnaMsg] = useState('');
  const [season, setSeason] = useState('AW_26');
  const [curatorStep, setCuratorStep] = useState(0);
  const [curator, setCurator] = useState(null);
  const [wardrobe, setWardrobe] = useState([]);
  const [wForm, setWForm] = useState({ name: '', category: 'Outerwear', season: 'AW_26' });
  const [outfits, setOutfits] = useState([]);
  const [oTitle, setOTitle] = useState('');
  const [picked, setPicked] = useState([]);
  const [wear, setWear] = useState({ logs: [], mostWorn: ['None', 0], leastWorn: ['None', 0] });
  const [wearForm, setWearForm] = useState({ date: new Date().toISOString().slice(0, 10), outfitTitle: '', garmentNames: [] });
  const [eras, setEras] = useState([]);
  const [cmp, setCmp] = useState(['1990s', '2026']);
  const [vlogs, setVlogs] = useState([]);
  const [vSeason, setVSeason] = useState('ALL');
  const [vlog, setVlog] = useState({ title: '', season: 'AW_26', videoUrl: '' });

  const hdr = token ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` } : { 'Content-Type': 'application/json' };
  const post = (url, body, h = { 'Content-Type': 'application/json' }) => fetch(`${API}${url}`, { method: 'POST', headers: h, body: JSON.stringify(body) });
  const del = (url, h = {}) => fetch(`${API}${url}`, { method: 'DELETE', headers: h });

  useEffect(() => {
    if (user?.styleDna) setDna((p) => ({ ...p, ...user.styleDna, aesthetics: user.styleDna.aesthetics || [user.styleDna.aesthetic || 'Tokyo Brutalist'], silhouettes: user.styleDna.silhouettes || [user.styleDna.silhouette || 'Oversized + Wide Leg'], categories: user.styleDna.categories || ['Outerwear', 'Bottoms'], colors: user.styleDna.colors || PALETTES['Tokyo Brutalist'] }));
  }, [user]);

  useEffect(() => {
    fetch(`${API}/api/timeline`).then((r) => r.json()).then(setEras).catch(() => {});
    fetch(`${API}/api/vlogs`).then((r) => r.json()).then(setVlogs).catch(() => {});
  }, []);

  useEffect(() => { setCuratorStep(0); runCurator(dna, 0); }, [season, user?.id]);

  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/wardrobe`, { headers: hdr }).then((r) => r.ok && r.json()).then((d) => d && setWardrobe(d));
    fetch(`${API}/api/outfits`, { headers: hdr }).then((r) => r.ok && r.json()).then((d) => d && setOutfits(d));
    fetch(`${API}/api/wear-logs`, { headers: hdr }).then((r) => r.ok && r.json()).then((d) => d && setWear(d));
  }, [token]);

  const submitAuth = async (e) => {
    e.preventDefault();
    if (auth.reg && auth.name.trim().length < 2) return setAuth({ ...auth, msg: 'Name must be 2+ chars.' });
    if (auth.password.length < 6) return setAuth({ ...auth, msg: 'Password must be 6+ chars.' });
    try {
      const r = await post(`/api/auth/${auth.reg ? 'register' : 'login'}`, { ...auth, email: auth.email.trim() });
      const d = await r.json();
      if (!r.ok || !d.token) return setAuth({ ...auth, msg: d.error || 'Auth failed' });
      onAuthSuccess(d.token, d.user); setAuth({ name: '', email: '', password: '', reg: false, msg: '' });
    } catch { setAuth({ ...auth, msg: 'Cannot reach server on port 5000.' }); }
  };

  const toggleArr = (key, val) => setDna((p) => {
    setDnaMsg('');
    const next = p[key].includes(val) ? p[key].filter((x) => x !== val) : [...p[key], val];
    const safe = next.length ? next : p[key];
    return { ...p, [key]: safe, ...(key === 'aesthetics' ? { aesthetic: safe[0] } : {}), ...(key === 'silhouettes' ? { silhouette: safe[0] } : {}) };
  });

  const saveDna = async () => {
    if (!token) return setDnaMsg('Sign in to save Style DNA.');
    try {
      const r = await fetch(`${API}/api/auth/profile`, { method: 'PATCH', headers: hdr, body: JSON.stringify({ styleDna: dna }) });
      if (!r.ok) return setDnaMsg('Session expired. Please log in again.');
      const d = await r.json();
      onAuthSuccess(token, d.user); setDnaMsg('Style DNA saved.'); runCurator(dna, curatorStep);
    } catch { setDnaMsg('Cannot reach server on port 5000.'); }
  };

  const runCurator = async (active = dna, step = curatorStep) => {
    try {
      const r = await post('/api/curator/suggest', { season, aesthetic: active.aesthetic, styleDna: active, userId: user?.id, step });
      if (r.ok) setCurator(await r.json());
    } catch { setCurator({ note: 'Cannot reach server on port 5000.', look: [] }); }
  };

  const addWardrobe = async (e) => { e.preventDefault(); if (!token || !wForm.name.trim()) return; const r = await post('/api/wardrobe', wForm, hdr); if (r.ok) { setWardrobe([await r.json(), ...wardrobe]); setWForm({ ...wForm, name: '' }); } };
  const removeWardrobe = async (id) => { if ((await del(`/api/wardrobe/${id}`, hdr)).ok) setWardrobe(wardrobe.filter((w) => w.id !== id)); };

  const createOutfit = async (title, garmentNames) => { if (!token || !title.trim()) return false; const r = await post('/api/outfits', { title: title.trim(), season, garmentNames }, hdr); if (!r.ok) return false; const c = await r.json(); setOutfits((p) => [c, ...p]); return true; };
  const updateOutfit = async (id, title, garmentNames) => { if (!token) return false; const r = await fetch(`${API}/api/outfits/${id}`, { method: 'PUT', headers: hdr, body: JSON.stringify({ title, garmentNames }) }); if (!r.ok) return false; const u = await r.json(); setOutfits((p) => p.map((o) => (o.id === id ? u : o))); return true; };
  const deleteOutfit = async (id) => { if (!token) return false; const r = await del(`/api/outfits/${id}`, hdr); if (!r.ok) return false; setOutfits((p) => p.filter((o) => o.id !== id)); return true; };
  const saveOutfit = async (e) => { e.preventDefault(); if (await createOutfit(oTitle, picked)) { setOTitle(''); setPicked([]); } };

  const addWear = async (e) => {
    e.preventDefault(); if (!token || !wearForm.outfitTitle.trim()) return;
    await post('/api/wear-logs', wearForm, hdr);
    const r = await fetch(`${API}/api/wear-logs`, { headers: hdr }); if (r.ok) setWear(await r.json());
    setWearForm({ date: new Date().toISOString().slice(0, 10), outfitTitle: '', garmentNames: [] });
  };

  const addVlog = async (e) => { e.preventDefault(); const r = await post('/api/vlogs', { ...vlog, videoUrl: toEmbed(vlog.videoUrl) }); if (r.ok) { setVlogs([await r.json(), ...vlogs]); setVlog({ title: '', season: 'AW_26', videoUrl: '' }); } };
  const removeVlog = async (id) => { if ((await del(`/api/vlogs/${id}`)).ok) setVlogs(vlogs.filter((v) => v.id !== id)); };

  const e1 = eras.find((x) => x.id === cmp[0]) || eras[0], e2 = eras.find((x) => x.id === cmp[1]) || eras.at(-1);
  const pool = [...wardrobe.map((w) => w.name), ...items.map((g) => g.name)];
  const shownVlogs = vSeason === 'ALL' ? vlogs : vlogs.filter((v) => v.season === vSeason);
  const savedItems = items.filter((g) => savedIds.includes(g.id));

  return (
    <section className="studio-wrap">
      <div className="studio-card">
        {user ? (
          <div className="studio-row" style={{ justifyContent: 'space-between', marginBottom: 0 }}>
            <span>Signed in: <strong>{user.name}</strong></span>
            <button onClick={onLogout}>Logout</button>
          </div>
        ) : (
          <form onSubmit={submitAuth} className="studio-row" style={{ marginBottom: 0 }}>
            {auth.reg && <input placeholder="Name" value={auth.name} onChange={(e) => setAuth({ ...auth, name: e.target.value })} required />}
            <input type="email" placeholder="Email" value={auth.email} onChange={(e) => setAuth({ ...auth, email: e.target.value })} required />
            <input type="password" placeholder="Password (6+)" value={auth.password} onChange={(e) => setAuth({ ...auth, password: e.target.value })} required />
            <button type="submit" className="active">{auth.reg ? 'Register' : 'Login'}</button>
            <button type="button" onClick={() => setAuth({ ...auth, reg: !auth.reg, msg: '' })}>{auth.reg ? 'Login' : 'Register'}</button>
          </form>
        )}
        {auth.msg && <p style={{ color: '#cbd5e1', margin: '0.5rem 0 0' }}>{auth.msg}</p>}
      </div>

      <div className="studio-tabs">
        {['dna', 'preview', 'curator', 'wardrobe', 'calendar', 'timeline', 'vlogs', 'saved'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={tab === t ? 'active' : ''}>{t === 'saved' ? `SAVED (${savedIds.length})` : t.toUpperCase()}</button>
        ))}
      </div>

      {tab === 'dna' && (
        <div className="studio-grid-2">
          <div className="studio-card">
            <div className="studio-row">
              <select value={dna.aesthetic} onChange={(e) => { setDnaMsg(''); setDna({ ...dna, aesthetic: e.target.value, aesthetics: [e.target.value], colors: PALETTES[e.target.value] || dna.colors }); }}>{Object.keys(PALETTES).map((k) => <option key={k}>{k}</option>)}</select>
              <input value={dna.silhouette} onChange={(e) => { setDnaMsg(''); setDna({ ...dna, silhouette: e.target.value, silhouettes: [e.target.value] }); }} />
            </div>
            <div className="studio-select-grid">
              {[...Object.keys(PALETTES), ...SILHOUETTES, ...CATEGORIES].map((opt) => {
                const key = opt in PALETTES ? 'aesthetics' : SILHOUETTES.includes(opt) ? 'silhouettes' : 'categories';
                return <button key={opt} type="button" className={dna[key].includes(opt) ? 'active' : ''} onClick={() => toggleArr(key, opt)}>{opt}</button>;
              })}
            </div>
            <div className="studio-swatches">
              {SWATCHES.map((c) => <button key={c} type="button" className={`studio-swatch ${dna.colors.includes(c) ? 'active' : ''}`} style={{ background: c }} onClick={() => { setDnaMsg(''); setDna((p) => ({ ...p, colors: p.colors.includes(c) ? p.colors.filter((x) => x !== c) : [...p.colors, c] })); }} />)}
            </div>
            <button type="button" className="active" onClick={saveDna}>Save DNA</button>
            {dnaMsg && <p style={{ color: '#cbd5e1', margin: '0.5rem 0 0' }}>{dnaMsg}</p>}
          </div>
          <div className="studio-card">
            <p style={{ marginTop: 0 }}><strong>{user ? `${user.name}'s Style DNA` : 'Guest DNA'}:</strong> {dna.aesthetics.join(' + ')} — {dna.silhouettes.join(' / ')}</p>
            <div className="studio-swatches">{dna.colors.map((c) => <div key={c} className="studio-swatch" style={{ background: c, cursor: 'default' }} />)}</div>
            <p style={{ color: '#a1a1aa', marginBottom: 0 }}>Focus: {dna.categories.join(', ')}</p>
          </div>
        </div>
      )}

      {tab === 'preview' && <OutfitPreview items={items} wardrobe={wardrobe} outfits={outfits} token={token} onSaveOutfit={(_, title, names) => createOutfit(title, names)} onUpdateOutfit={updateOutfit} onDeleteOutfit={deleteOutfit} />}

      {tab === 'curator' && (
        <div className="studio-card">
          <div className="studio-row">
            <select value={season} onChange={(e) => setSeason(e.target.value)}><option>AW_26</option><option>SS_26</option><option>CORE</option></select>
            <button onClick={() => { const next = curatorStep + 1; setCuratorStep(next); runCurator(dna, next); }} className="active">Generate Capsule</button>
          </div>
          <p>{curator?.note}</p>
          {curator?.look?.map((g, i) => (
            <div key={`${g.id}-${i}`} className="studio-item">
              <span>{g.category}: <strong>{g.name}</strong> {g.fromWardrobe && <small style={{ color: '#cbd5e1' }}>(Wardrobe)</small>}</span>
              {g.id?.length <= 3 && <button className={savedIds.includes(g.id) ? 'active' : ''} onClick={() => onSaveLook(g.id)}>{savedIds.includes(g.id) ? 'Saved ✓' : 'Save'}</button>}
            </div>
          ))}
        </div>
      )}

      {tab === 'wardrobe' && (
        <div className="studio-grid-2">
          <div className="studio-card">
            <form onSubmit={addWardrobe} className="studio-row">
              <input placeholder="Add item" value={wForm.name} onChange={(e) => setWForm({ ...wForm, name: e.target.value })} />
              <select value={wForm.category} onChange={(e) => setWForm({ ...wForm, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
              <button className="active">Add</button>
            </form>
            {wardrobe.map((w) => <div key={w.id} className="studio-item"><span>{w.name} ({w.category})</span><button type="button" onClick={() => removeWardrobe(w.id)}>Remove</button></div>)}
          </div>
          <div className="studio-card">
            <form onSubmit={saveOutfit} className="studio-row">
              <input placeholder="Outfit title" value={oTitle} onChange={(e) => setOTitle(e.target.value)} />
              <button className="active">Save Outfit ({picked.length})</button>
            </form>
            <div className="studio-select-grid">{pool.map((n) => <button key={n} type="button" className={picked.includes(n) ? 'active' : ''} onClick={() => setPicked(picked.includes(n) ? picked.filter((x) => x !== n) : [...picked, n])}>{n}</button>)}</div>
            {outfits.map((o) => <div key={o.id} className="studio-item"><strong>{o.title}</strong><span>{(o.garmentNames || []).join(', ')}</span></div>)}
          </div>
        </div>
      )}

      {tab === 'calendar' && (
        <div className="studio-card">
          <p>Most worn: <strong>{wear.mostWorn[0]}</strong> ({wear.mostWorn[1]}) | Least worn: <strong>{wear.leastWorn[0]}</strong> ({wear.leastWorn[1]})</p>
          <form onSubmit={addWear} className="studio-row">
            <input type="date" value={wearForm.date} onChange={(e) => setWearForm({ ...wearForm, date: e.target.value })} />
            {outfits.length > 0 && <select defaultValue="" onChange={(e) => { const f = outfits.find((o) => o.id === e.target.value); if (f) setWearForm({ ...wearForm, outfitTitle: f.title, garmentNames: f.garmentNames || [] }); }}><option value="" disabled>Saved Outfit</option>{outfits.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}</select>}
            <input placeholder="Today's look" value={wearForm.outfitTitle} onChange={(e) => setWearForm({ ...wearForm, outfitTitle: e.target.value })} />
            <button className="active">Log Wear</button>
          </form>
          {wear.logs.map((l) => <div key={l.id} className="studio-item"><span>{l.date}: <strong>{l.outfitTitle}</strong></span><span>{(l.garmentNames || []).join(', ')}</span></div>)}
        </div>
      )}

      {tab === 'timeline' && e1 && e2 && (
        <div className="studio-card">
          <div className="studio-row">
            <select value={cmp[0]} onChange={(e) => setCmp([e.target.value, cmp[1]])}>{eras.map((x) => <option key={x.id} value={x.id}>{x.id}</option>)}</select>
            <select value={cmp[1]} onChange={(e) => setCmp([cmp[0], e.target.value])}>{eras.map((x) => <option key={x.id} value={x.id}>{x.id}</option>)}</select>
          </div>
          {eras.map((er) => <div key={er.id} className="studio-item"><span><strong>{er.era}</strong> ({er.aesthetic})</span><span>{er.evolutionNote}</span></div>)}
          <div className="studio-item"><span><strong>{e1.era}:</strong> {e1.keyGarment}</span><span>{e1.silhouette}</span></div>
          <div className="studio-item"><span><strong>{e2.era}:</strong> {e2.keyGarment}</span><span>{e2.silhouette}</span></div>
        </div>
      )}

      {tab === 'vlogs' && (
        <div className="studio-card">
          <div className="studio-select-grid">{['ALL', 'AW_26', 'SS_26', 'CORE'].map((s) => <button key={s} type="button" className={vSeason === s ? 'active' : ''} onClick={() => setVSeason(s)}>{s}</button>)}</div>
          <form onSubmit={addVlog} className="studio-row">
            <input placeholder="Vlog title" value={vlog.title} onChange={(e) => setVlog({ ...vlog, title: e.target.value })} required />
            <select value={vlog.season} onChange={(e) => setVlog({ ...vlog, season: e.target.value })}><option>AW_26</option><option>SS_26</option><option>CORE</option></select>
            <input placeholder="YouTube URL or file" value={vlog.videoUrl} onChange={(e) => setVlog({ ...vlog, videoUrl: e.target.value })} required />
            <button type="button" onClick={() => document.getElementById('v-file')?.click()}>Upload</button>
            <input id="v-file" type="file" accept="video/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) setVlog((p) => ({ ...p, videoUrl: URL.createObjectURL(f), title: p.title || f.name.replace(/\.[^/.]+$/, '') })); }} />
            <button className="active">Post Vlog</button>
          </form>
          {shownVlogs.map((v) => (
            <div key={v.id} style={{ marginTop: '1rem', paddingTop: '0.8rem', borderTop: '1px solid #24242b' }}>
              <div className="studio-row" style={{ justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <div><strong>{v.title}</strong> <small style={{ color: '#cbd5e1' }}>[{v.season}]</small></div>
                <button type="button" onClick={() => removeVlog(v.id)}>Remove</button>
              </div>
              {v.videoUrl.startsWith('blob:') ? <video src={v.videoUrl} controls width="320" height="180" /> : <iframe src={toEmbed(v.videoUrl)} title={v.title} width="320" height="180" style={{ border: 0 }} allowFullScreen />}
            </div>
          ))}
        </div>
      )}

      {tab === 'saved' && (
        <div className="studio-card">
          <p style={{ marginTop: 0 }}><strong>{user ? `${user.name}'s Saved Collection` : 'Saved Collection'}</strong> ({savedItems.length})</p>
          {savedItems.length === 0 ? <p style={{ color: '#a1a1aa', marginBottom: 0 }}>No saved items yet.</p> : savedItems.map((g) => (
            <div key={g.id} className="studio-item">
              <span><strong>{g.name}</strong> <small style={{ color: '#a1a1aa' }}>({g.category} • {g.season} • {g.tone})</small></span>
              <button onClick={() => onSaveLook(g.id)}>Remove</button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}