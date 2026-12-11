import React, { useState } from 'react';

const CATS = ['Outerwear', 'Tops', 'Bottoms', 'Footwear'];

export default function OutfitPreview({ items, wardrobe = [], outfits = [], token, onSaveOutfit, onUpdateOutfit, onDeleteOutfit }) {
  const [slots, setSlots] = useState({ Outerwear: '1', Tops: '2', Bottoms: '3', Footwear: '4' });
  const [title, setTitle] = useState('');
  const [editId, setEditId] = useState('');
  const [cmp, setCmp] = useState(['', '']);
  const [status, setStatus] = useState('');

  const pool = [...items, ...wardrobe];
  const getPiece = (id) => pool.find((g) => g.id === id) || items.find((g) => g.name === id);
  const look = CATS.map((c) => getPiece(slots[c])).filter(Boolean);

  const editLook = (o) => {
    const next = { Outerwear: '', Tops: '', Bottoms: '', Footwear: '' };
    (o.garmentNames || []).forEach((n) => {
      const f = pool.find((g) => g.name === n);
      if (f && f.category in next) next[f.category] = f.id;
    });
    setSlots(next);
    setTitle(o.title || '');
    setEditId(o.id);
    setStatus(`Editing "${o.title}" — change pieces or title, then click Update.`);
  };

  const cancelEdit = () => {
    setEditId('');
    setTitle('');
    setStatus('');
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!token) return setStatus('Please log in first to save or update outfits.');
    if (!title.trim() || !look.length) return setStatus('Enter a look title and pick at least one piece.');
    const names = look.map((g) => g.name);
    if (editId) {
      const ok = await onUpdateOutfit(editId, title.trim(), names);
      if (ok) {
        setEditId('');
        setTitle('');
        setStatus('Outfit updated.');
      } else {
        setStatus('Could not update outfit. Check login and backend.');
      }
    } else {
      const ok = await onSaveOutfit(e, title.trim(), names);
      if (ok) {
        setTitle('');
        setStatus('Outfit saved.');
      } else {
        setStatus('Could not save outfit. Check login and backend.');
      }
    }
  };

  const removeLook = async (o) => {
    if (!token) return setStatus('Please log in first to remove outfits.');
    const ok = await onDeleteOutfit(o.id);
    if (ok) {
      if (editId === o.id) cancelEdit();
      setCompareIdsSafe(o.id);
      setStatus(`Removed "${o.title}".`);
    } else {
      setStatus('Could not remove outfit. Check login and backend.');
    }
  };

  const setCompareIdsSafe = (removedId) => {
    setCmp((prev) => prev.map((id) => (id === removedId ? '' : id)));
  };

  const a = outfits.find((o) => o.id === cmp[0]);
  const b = outfits.find((o) => o.id === cmp[1]);

  return (
    <div className="studio-grid-2">
      <div className="studio-card">
        {CATS.map((c) => (
          <div key={c} className="studio-row">
            <span style={{ minWidth: '80px', color: '#a1a1aa' }}>{c}</span>
            <select style={{ flex: 1 }} value={slots[c]} onChange={(e) => setSlots({ ...slots, [c]: e.target.value })}>
              <option value="">None</option>
              {pool.filter((g) => g.category === c).map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>
        ))}

        <form onSubmit={submit} className="studio-row">
          <input
            placeholder={token ? 'Look title' : 'Login to save'}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button type="submit" className="active">{editId ? 'Update' : 'Save'}</button>
          {editId && <button type="button" onClick={cancelEdit}>Cancel</button>}
        </form>

        {status && <p style={{ color: '#cbd5e1', fontSize: '0.8rem', margin: '0.2rem 0 0.7rem' }}>{status}</p>}

        {outfits.map((o) => (
          <div key={o.id} className="studio-item">
            <span><strong>{o.title}</strong> ({(o.garmentNames || []).length})</span>
            <div className="studio-row" style={{ marginBottom: 0 }}>
              <button type="button" onClick={() => editLook(o)}>Edit</button>
              <button type="button" onClick={() => removeLook(o)}>Remove</button>
            </div>
          </div>
        ))}

        {outfits.length >= 2 && (
          <div style={{ marginTop: '0.7rem' }}>
            <div className="studio-row">
              <select value={cmp[0]} onChange={(e) => setCmp([e.target.value, cmp[1]])}>
                <option value="">Look A</option>
                {outfits.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
              </select>
              <select value={cmp[1]} onChange={(e) => setCmp([cmp[0], e.target.value])}>
                <option value="">Look B</option>
                {outfits.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
              </select>
            </div>
            {(a || b) && (
              <div className="studio-grid-2">
                <div className="studio-item"><strong>{a?.title || 'A'}:</strong> <small>{(a?.garmentNames || []).join(', ')}</small></div>
                <div className="studio-item"><strong>{b?.title || 'B'}:</strong> <small>{(b?.garmentNames || []).join(', ')}</small></div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="studio-card">
        <p style={{ marginTop: 0 }}><strong>Lookboard</strong> ({look.length}/4)</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.7rem' }}>
          {look.map((g) => (
            <div key={g.id} style={{ border: '1px solid #27272f', background: '#0c0c0f', padding: '0.5rem' }}>
              {g.image && <img src={g.image} alt={g.name} style={{ width: '100%', height: '120px', objectFit: 'cover', filter: 'grayscale(100%)', marginBottom: '0.4rem' }} />}
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{g.category.toUpperCase()}</div>
              <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>{g.name}</div>
              <div style={{ fontSize: '0.72rem', color: '#a1a1aa' }}>{g.silhouette || g.season}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}