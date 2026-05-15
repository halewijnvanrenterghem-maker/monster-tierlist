import { useState, useRef, useEffect } from "react";

const TIERS = [
  { label: "A+", min: 10, max: 10,  color: "#00ff7f", bg: "#003318", border: "#00ff7f" },
  { label: "A",  min: 9,  max: 9.9, color: "#1db954", bg: "#002a14", border: "#1db954" },
  { label: "B",  min: 8,  max: 8.9, color: "#4fc97a", bg: "#001e0f", border: "#4fc97a" },
  { label: "C",  min: 7,  max: 7.9, color: "#f5c518", bg: "#1a1400", border: "#f5c518" },
  { label: "D",  min: 6,  max: 6.9, color: "#e07b20", bg: "#1a0e00", border: "#e07b20" },
  { label: "E",  min: 5,  max: 5.9, color: "#e05050", bg: "#1a0000", border: "#e05050" },
  { label: "F",  min: 0,  max: 4.9, color: "#a00000", bg: "#120000", border: "#a00000" },
];

function getTier(score) {
  return TIERS.find(t => score >= t.min && score <= t.max) || TIERS[TIERS.length - 1];
}

const STORAGE_KEY = "monster_ratings_v3";
function loadRatings() {
  try { const r = localStorage.getItem(STORAGE_KEY); return r ? JSON.parse(r) : []; } catch { return []; }
}
function saveRatings(r) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(r)); } catch {}
}

function TierDetail({ tier, items, startIdx = 0, onClose }) {
  const [idx, setIdx] = useState(startIdx);
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const item = items[idx];

  const prev = () => setIdx(i => Math.max(0, i - 1));
  const next = () => setIdx(i => Math.min(items.length - 1, i + 1));

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = Math.abs(e.changedTouches[0].clientY - touchStartY.current);
    if (Math.abs(dx) > 50 && dy < 80) { if (dx < 0) next(); else prev(); }
    touchStartX.current = null;
  };

  if (!item) return null;

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 200, background: "#000", display: "flex", flexDirection: "column" }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Top bar */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 10, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "48px 16px 12px" }}>
        <button onClick={onClose} style={{ background: "rgba(0,0,0,0.65)", border: "1px solid #333", color: "#fff", borderRadius: 20, padding: "7px 14px", fontSize: 14, cursor: "pointer" }}>✕ Sluiten</button>
        <div style={{ background: "rgba(0,0,0,0.65)", borderRadius: 20, padding: "7px 14px", fontSize: 13, color: "#888" }}>{idx + 1} / {items.length}</div>
      </div>

      {/* Score badge */}
      <div style={{ position: "absolute", top: 110, right: 16, zIndex: 10, textAlign: "center" }}>
        <div style={{ background: tier.border, color: "#000", borderRadius: 10, padding: "6px 14px", fontWeight: 900, fontSize: 30, lineHeight: 1 }}>{tier.label}</div>
        <div style={{ color: tier.color, fontWeight: 800, fontSize: 24, marginTop: 5, textShadow: "0 2px 8px #000" }}>{item.score}<span style={{ fontSize: 14 }}>/10</span></div>
      </div>

      {/* Photo */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        {item.photoUrl
          ? <img src={item.photoUrl} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          : <div style={{ fontSize: 100 }}>🥤</div>
        }
      </div>

      {/* Bottom info */}
      <div style={{ background: "linear-gradient(transparent, #000 25%)", padding: "60px 24px 56px" }}>
        <div style={{ fontWeight: 800, fontSize: 22, color: "#fff", marginBottom: 6 }}>{item.name}</div>
        {item.taste && <div style={{ fontSize: 15, color: "#888", fontStyle: "italic", marginBottom: 10 }}>"{item.taste}"</div>}
        <div style={{ fontSize: 12, color: "#333" }}>{item.date}</div>
      </div>

      {/* Arrow buttons */}
      <div style={{ position: "absolute", top: "50%", left: 0, right: 0, transform: "translateY(-50%)", display: "flex", justifyContent: "space-between", padding: "0 6px", pointerEvents: "none" }}>
        <button onClick={prev} disabled={idx === 0} style={{ pointerEvents: "all", background: "rgba(0,0,0,0.55)", border: "none", color: idx === 0 ? "#222" : "#fff", fontSize: 32, borderRadius: 40, width: 46, height: 46, cursor: idx === 0 ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", paddingBottom: 2 }}>‹</button>
        <button onClick={next} disabled={idx === items.length - 1} style={{ pointerEvents: "all", background: "rgba(0,0,0,0.55)", border: "none", color: idx === items.length - 1 ? "#222" : "#fff", fontSize: 32, borderRadius: 40, width: 46, height: 46, cursor: idx === items.length - 1 ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", paddingBottom: 2 }}>›</button>
      </div>

      {/* Dots */}
      {items.length > 1 && (
        <div style={{ position: "absolute", bottom: 18, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 6 }}>
          {items.map((_, i) => (
            <div key={i} onClick={() => setIdx(i)} style={{ width: i === idx ? 20 : 6, height: 6, borderRadius: 3, background: i === idx ? tier.color : "#333", transition: "all 0.2s", cursor: "pointer" }} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("list");
  const [ratings, setRatings] = useState(loadRatings);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: "", score: "5.0", taste: "", photoUrl: "" });
  const [preview, setPreview] = useState(null);
  const [tierDetail, setTierDetail] = useState(null);
  const [showPhotoMenu, setShowPhotoMenu] = useState(false);
  const fileRef = useRef();
  const cameraRef = useRef();

  useEffect(() => { saveRatings(ratings); }, [ratings]);

  const openAdd = () => {
    setEditItem(null);
    setForm({ name: "", score: "5.0", taste: "", photoUrl: "" });
    setPreview(null);
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditItem(item.id);
    setForm({ name: item.name, score: String(item.score), taste: item.taste, photoUrl: item.photoUrl || "" });
    setPreview(item.photoUrl || null);
    setShowForm(true);
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPreview(ev.target.result);
      setForm(f => ({ ...f, photoUrl: ev.target.result }));
    };
    reader.readAsDataURL(file);
    setShowPhotoMenu(false);
  };

  const handleSubmit = () => {
    const score = parseFloat(form.score);
    if (!form.name.trim() || isNaN(score) || score < 0 || score > 10) return;
    if (editItem) {
      setRatings(prev => prev.map(r => r.id === editItem
        ? { ...r, name: form.name.trim(), score, taste: form.taste.trim(), photoUrl: form.photoUrl || r.photoUrl }
        : r));
    } else {
      setRatings(prev => [...prev, {
        id: Date.now(), name: form.name.trim(), score,
        taste: form.taste.trim(), photoUrl: form.photoUrl || "",
        date: new Date().toLocaleDateString("nl-BE"),
      }]);
    }
    setShowForm(false);
  };

  const handleDelete = (id) => {
    if (confirm("Verwijderen?")) setRatings(prev => prev.filter(r => r.id !== id));
  };

  const sorted = [...ratings].sort((a, b) => b.score - a.score);

  const openTierDetail = (tier, startIdx = 0) => {
    const items = sorted.filter(r => r.score >= tier.min && r.score <= tier.max);
    if (items.length === 0) return;
    setTierDetail({ tier, items, startIdx });
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "#050d07", color: "#fff", fontFamily: "'Segoe UI', system-ui, sans-serif", display: "flex", flexDirection: "column", overflow: "hidden" }}>

      {tierDetail && (
        <TierDetail tier={tierDetail.tier} items={tierDetail.items} startIdx={tierDetail.startIdx || 0} onClose={() => setTierDetail(null)} />
      )}

      {/* Header */}
      <div style={{ background: "#07130a", borderBottom: "1.5px solid #1a3a2080", flexShrink: 0, paddingTop: "env(safe-area-inset-top, 44px)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px 10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 24 }}>🐉</span>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 2, color: "#1db954" }}>MONSTER</div>
              <div style={{ fontSize: 9, color: "#1db95460", letterSpacing: 4 }}>TIER LIST</div>
            </div>
          </div>
          <button onClick={openAdd} style={{ background: "#1db954", border: "none", color: "#000", borderRadius: 20, padding: "9px 16px", fontSize: 14, fontWeight: 800, cursor: "pointer" }}>+ Toevoegen</button>
        </div>
        <div style={{ display: "flex", borderTop: "1px solid #0f2014" }}>
          {[["list", "📋 Overzicht"], ["tier", "🏆 Tier List"]].map(([t, label]) => (
            <button key={t} onClick={() => setTab(t)} style={{ flex: 1, padding: "10px 0", background: "none", border: "none", color: tab === t ? "#1db954" : "#2a4a2e", fontSize: 13, fontWeight: 700, cursor: "pointer", borderBottom: tab === t ? "2px solid #1db954" : "2px solid transparent" }}>{label}</button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: "auto", WebkitOverflowScrolling: "touch", padding: "10px 12px" }}>

        {tab === "list" && (
          <>
            {sorted.length === 0 && (
              <div style={{ textAlign: "center", padding: "80px 20px", color: "#1a3a24" }}>
                <div style={{ fontSize: 56, marginBottom: 14 }}>🥤</div>
                <div style={{ fontSize: 17, fontWeight: 700, color: "#2a5a34" }}>Nog geen ratings</div>
                <div style={{ fontSize: 13, marginTop: 6 }}>Voeg je eerste Monster toe!</div>
              </div>
            )}
            {sorted.map(item => {
              const tier = getTier(item.score);
              return (
                <div key={item.id} style={{ background: "#0c1a0f", border: "1px solid #1a3a1f", borderRadius: 14, marginBottom: 10, overflow: "hidden", display: "flex", minHeight: 90 }}>
                  <div style={{ width: 80, minWidth: 80, background: "#050d07", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {item.photoUrl
                      ? <img src={item.photoUrl} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                      : <span style={{ fontSize: 34 }}>🥤</span>}
                  </div>
                  <div style={{ flex: 1, padding: "10px 12px", minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 6 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, color: "#e0ffe8", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 5, flexShrink: 0 }}>
                        <span style={{ background: tier.bg, color: tier.color, border: `1px solid ${tier.border}`, borderRadius: 6, padding: "2px 7px", fontWeight: 900, fontSize: 12 }}>{tier.label}</span>
                        <span style={{ color: "#1db954", fontWeight: 800, fontSize: 16 }}>{item.score}</span>
                      </div>
                    </div>
                    {item.taste && <div style={{ fontSize: 12, color: "#3a6a4a", marginTop: 4, fontStyle: "italic", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>"{item.taste}"</div>}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                      <span style={{ fontSize: 11, color: "#1a3a24" }}>{item.date}</span>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => openEdit(item)} style={{ background: "none", border: "1px solid #1a3a24", color: "#3a7a54", borderRadius: 6, padding: "4px 10px", fontSize: 12, cursor: "pointer" }}>✏️</button>
                        <button onClick={() => handleDelete(item.id)} style={{ background: "none", border: "1px solid #3a1a1a", color: "#7a3a3a", borderRadius: 6, padding: "4px 10px", fontSize: 12, cursor: "pointer" }}>🗑</button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}

        {tab === "tier" && TIERS.map(tier => {
          const items = sorted.filter(r => r.score >= tier.min && r.score <= tier.max);
          return (
            <div key={tier.label} style={{ marginBottom: 8, borderRadius: 12, overflow: "hidden", border: `1px solid ${tier.border}25` }}>
              {/* Tier header — click to open detail */}
              <div
                onClick={() => openTierDetail(tier)}
                style={{ background: tier.bg, display: "flex", alignItems: "center", padding: "10px 14px", gap: 10, borderLeft: `5px solid ${tier.border}`, cursor: items.length > 0 ? "pointer" : "default", opacity: items.length > 0 ? 1 : 0.45 }}
              >
                <span style={{ fontWeight: 900, fontSize: 24, color: tier.color, minWidth: 42 }}>{tier.label}</span>
                <span style={{ fontSize: 12, color: tier.color, opacity: 0.6 }}>{tier.min === tier.max ? `${tier.min}/10` : `${tier.min}–${tier.max}/10`}</span>
                <span style={{ marginLeft: "auto", fontSize: 12, color: tier.color, fontWeight: 700 }}>
                  {items.length} blikje{items.length !== 1 ? "s" : ""}{items.length > 0 ? " ›" : ""}
                </span>
              </div>
              {/* Thumbnail strip */}
              <div style={{ background: "#07130a", display: "flex", overflowX: "auto", gap: 8, padding: items.length > 0 ? "10px 10px" : "0", minHeight: items.length === 0 ? 36 : 0, alignItems: "center", WebkitOverflowScrolling: "touch" }}>
                {items.length === 0
                  ? <span style={{ color: "#152215", fontSize: 12, padding: "8px 12px" }}>Leeg</span>
                  : items.map((item, i) => (
                    <div key={item.id} onClick={() => openTierDetail(tier, i)} style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, cursor: "pointer" }}>
                      <div style={{ width: 54, height: 68, borderRadius: 8, overflow: "hidden", background: "#050d07", border: `1px solid ${tier.border}45` }}>
                        {item.photoUrl
                          ? <img src={item.photoUrl} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                          : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🥤</div>}
                      </div>
                      <div style={{ fontSize: 10, color: tier.color, fontWeight: 700 }}>{item.score}</div>
                    </div>
                  ))
                }
              </div>
            </div>
          );
        })}
      </div>

      {/* Hidden inputs */}
      <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} />
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" onChange={handleFile} style={{ display: "none" }} />

      {/* Photo picker menu */}
      {showPhotoMenu && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 300, display: "flex", alignItems: "flex-end" }} onClick={() => setShowPhotoMenu(false)}>
          <div style={{ background: "#0a1a0e", borderRadius: "20px 20px 0 0", width: "100%", padding: "18px 18px 48px" }} onClick={e => e.stopPropagation()}>
            <div style={{ width: 36, height: 4, background: "#1a3a20", borderRadius: 2, margin: "0 auto 18px" }} />
            <button onClick={() => cameraRef.current.click()} style={{ width: "100%", background: "#050d07", border: "1px solid #1a3a24", color: "#e0ffe8", borderRadius: 12, padding: "14px 16px", fontSize: 16, cursor: "pointer", marginBottom: 10, display: "flex", alignItems: "center", gap: 14, textAlign: "left" }}>
              <span style={{ fontSize: 26 }}>📷</span> Camera
            </button>
            <button onClick={() => fileRef.current.click()} style={{ width: "100%", background: "#050d07", border: "1px solid #1a3a24", color: "#e0ffe8", borderRadius: 12, padding: "14px 16px", fontSize: 16, cursor: "pointer", marginBottom: 10, display: "flex", alignItems: "center", gap: 14, textAlign: "left" }}>
              <span style={{ fontSize: 26 }}>🖼️</span> Fotobibliotheek
            </button>
            <button onClick={() => setShowPhotoMenu(false)} style={{ width: "100%", background: "none", border: "none", color: "#3a6a4a", fontSize: 15, cursor: "pointer", padding: "10px" }}>Annuleren</button>
          </div>
        </div>
      )}

      {/* Add/Edit form */}
      {showForm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)", zIndex: 150, display: "flex", alignItems: "flex-end" }} onClick={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div style={{ background: "#08140a", borderRadius: "22px 22px 0 0", width: "100%", padding: "18px 16px 48px", border: "1px solid #1a3a20", borderBottom: "none", maxHeight: "92vh", overflowY: "auto" }}>
            <div style={{ width: 36, height: 4, background: "#1a3a20", borderRadius: 2, margin: "0 auto 16px" }} />
            <div style={{ fontSize: 16, fontWeight: 700, color: "#1db954", marginBottom: 14 }}>{editItem ? "Rating bewerken" : "Nieuw blikje raten"}</div>

            {/* Photo */}
            <div onClick={() => setShowPhotoMenu(true)} style={{ width: "100%", background: "#050d07", border: "2px dashed #1a3a24", borderRadius: 12, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", marginBottom: 12, overflow: "hidden", minHeight: preview ? 0 : 130 }}>
              {preview
                ? <img src={preview} alt="preview" style={{ width: "100%", objectFit: "contain", display: "block" }} />
                : <><div style={{ fontSize: 36, margin: "24px 0 6px" }}>📷</div><div style={{ fontSize: 13, color: "#3a7a54", marginBottom: 24 }}>Tik voor foto of camera</div></>
              }
            </div>

            <input placeholder="Naam blikje (bijv. Monster Ultra White)" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} style={{ width: "100%", background: "#050d07", border: "1px solid #1a3a24", borderRadius: 10, padding: "12px", color: "#e0ffe8", fontSize: 15, marginBottom: 12, boxSizing: "border-box" }} />

            <div style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 13, color: "#5a8a6a" }}>Score</span>
                <span style={{ fontSize: 22, fontWeight: 800, color: "#1db954" }}>{parseFloat(form.score).toFixed(1)}<span style={{ fontSize: 13, fontWeight: 400, color: "#3a6a4a" }}>/10</span></span>
              </div>
              <input type="range" min="0" max="10" step="0.1" value={form.score} onChange={e => setForm(f => ({ ...f, score: parseFloat(e.target.value).toFixed(1) }))} style={{ width: "100%", accentColor: "#1db954" }} />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#1a3a24", marginTop: 3 }}><span>0</span><span>5</span><span>10</span></div>
            </div>

            {form.score && (() => { const t = getTier(parseFloat(form.score)); return (
              <div style={{ textAlign: "center", marginBottom: 12 }}>
                <span style={{ background: t.bg, color: t.color, border: `1px solid ${t.border}`, borderRadius: 8, padding: "5px 18px", fontWeight: 900, fontSize: 18 }}>Tier {t.label}</span>
              </div>
            ); })()}

            <input placeholder="Smaak (bijv. fruitig, fris, zoet...)" value={form.taste} onChange={e => setForm(f => ({ ...f, taste: e.target.value }))} style={{ width: "100%", background: "#050d07", border: "1px solid #1a3a24", borderRadius: 10, padding: "12px", color: "#e0ffe8", fontSize: 15, marginBottom: 16, boxSizing: "border-box" }} />

            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setShowForm(false)} style={{ flex: 1, background: "none", border: "1px solid #1a3a24", color: "#5a8a6a", borderRadius: 10, padding: "13px 0", fontSize: 15, cursor: "pointer" }}>Annuleren</button>
              <button onClick={handleSubmit} style={{ flex: 2, background: "#1db954", border: "none", color: "#000", borderRadius: 10, padding: "13px 0", fontSize: 15, fontWeight: 800, cursor: "pointer" }}>{editItem ? "Opslaan" : "Toevoegen ✓"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}