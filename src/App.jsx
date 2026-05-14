import { useState, useRef, useEffect, useCallback } from "react";

const TIERS = [
  { label: "A+", min: 10, max: 10, color: "#1a7a3e", bg: "#d4f5e2", border: "#1a7a3e" },
  { label: "A",  min: 9,  max: 9.9, color: "#2d9e55", bg: "#e1f7ec", border: "#2d9e55" },
  { label: "B",  min: 8,  max: 8.9, color: "#3ab56a", bg: "#eafaf2", border: "#3ab56a" },
  { label: "C",  min: 7,  max: 7.9, color: "#f5a623", bg: "#fff8e6", border: "#f5a623" },
  { label: "D",  min: 6,  max: 6.9, color: "#e07b20", bg: "#fff2e0", border: "#e07b20" },
  { label: "E",  min: 5,  max: 5.9, color: "#c0392b", bg: "#fde8e6", border: "#c0392b" },
  { label: "F",  min: 0,  max: 4.9, color: "#7f0000", bg: "#f9d6d5", border: "#7f0000" },
];

function getTier(score) {
  return TIERS.find(t => score >= t.min && score <= t.max) || TIERS[TIERS.length - 1];
}

const STORAGE_KEY = "monster_ratings_v2";

function loadRatings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveRatings(ratings) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(ratings)); } catch {}
}

export default function App() {
  const [tab, setTab] = useState("list");
  const [ratings, setRatings] = useState(loadRatings);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: "", score: "", taste: "", photo: null, photoUrl: "" });
  const [preview, setPreview] = useState(null);
  const fileRef = useRef();

  useEffect(() => { saveRatings(ratings); }, [ratings]);

  const openAdd = () => {
    setEditItem(null);
    setForm({ name: "", score: "", taste: "", photo: null, photoUrl: "" });
    setPreview(null);
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditItem(item.id);
    setForm({ name: item.name, score: String(item.score), taste: item.taste, photo: null, photoUrl: item.photoUrl || "" });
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
  };

  const handleSubmit = () => {
    const score = parseFloat(form.score);
    if (!form.name.trim() || isNaN(score) || score < 0 || score > 10) return;
    if (editItem) {
      setRatings(prev => prev.map(r => r.id === editItem
        ? { ...r, name: form.name.trim(), score, taste: form.taste.trim(), photoUrl: form.photoUrl || r.photoUrl }
        : r
      ));
    } else {
      setRatings(prev => [...prev, {
        id: Date.now(),
        name: form.name.trim(),
        score,
        taste: form.taste.trim(),
        photoUrl: form.photoUrl || "",
        date: new Date().toLocaleDateString("nl-BE"),
      }]);
    }
    setShowForm(false);
  };

  const handleDelete = (id) => {
    if (confirm("Verwijderen?")) setRatings(prev => prev.filter(r => r.id !== id));
  };

  const sorted = [...ratings].sort((a, b) => b.score - a.score);

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "#fff", fontFamily: "'Segoe UI', system-ui, sans-serif", maxWidth: 480, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #0a2e14 0%, #0f3d1b 100%)", borderBottom: "2px solid #1db954", padding: "16px 16px 0" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ fontSize: 28 }}>🐉</div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: 1, color: "#1db954" }}>MONSTER</div>
              <div style={{ fontSize: 11, color: "#7dcc97", letterSpacing: 3, marginTop: -2 }}>TIER LIST</div>
            </div>
          </div>
          <button onClick={openAdd} style={{ background: "#1db954", border: "none", color: "#fff", borderRadius: 8, padding: "8px 14px", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> Toevoegen
          </button>
        </div>
        <div style={{ display: "flex", gap: 0 }}>
          {["list", "tier"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, padding: "10px 0", background: "none", border: "none", color: tab === t ? "#1db954" : "#5a8a6a",
              fontSize: 13, fontWeight: 600, letterSpacing: 1, cursor: "pointer", textTransform: "uppercase",
              borderBottom: tab === t ? "2px solid #1db954" : "2px solid transparent", transition: "all 0.2s"
            }}>
              {t === "list" ? "🗒 Overzicht" : "🏆 Tier List"}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: 16 }}>
        {tab === "list" && (
          <>
            {sorted.length === 0 && (
              <div style={{ textAlign: "center", padding: "60px 20px", color: "#3a5a44" }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🥤</div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>Nog geen ratings</div>
                <div style={{ fontSize: 13, marginTop: 6 }}>Voeg je eerste Monster toe!</div>
              </div>
            )}
            {sorted.map(item => {
              const tier = getTier(item.score);
              return (
                <div key={item.id} style={{ background: "#111", border: "1px solid #1a2e1f", borderRadius: 12, marginBottom: 10, overflow: "hidden", display: "flex" }}>
                  {item.photoUrl ? (
                    <div style={{ width: 80, minWidth: 80, background: "#0a1a0e", overflow: "hidden" }}>
                      <img src={item.photoUrl} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </div>
                  ) : (
                    <div style={{ width: 80, minWidth: 80, background: "#0a1a0e", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>🥤</div>
                  )}
                  <div style={{ flex: 1, padding: "10px 12px" }}>
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                      <div style={{ fontWeight: 700, fontSize: 15, color: "#e8ffe8" }}>{item.name}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ background: tier.bg, color: tier.color, border: `1px solid ${tier.border}`, borderRadius: 6, padding: "2px 8px", fontWeight: 800, fontSize: 13 }}>{tier.label}</span>
                        <span style={{ color: "#1db954", fontWeight: 700, fontSize: 16 }}>{item.score}</span>
                      </div>
                    </div>
                    {item.taste && <div style={{ fontSize: 12, color: "#5a8a6a", marginTop: 4, fontStyle: "italic" }}>"{item.taste}"</div>}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                      <span style={{ fontSize: 11, color: "#2a4a2e" }}>{item.date}</span>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button onClick={() => openEdit(item)} style={{ background: "none", border: "1px solid #1a3a24", color: "#3a8a54", borderRadius: 6, padding: "3px 10px", fontSize: 12, cursor: "pointer" }}>✏️</button>
                        <button onClick={() => handleDelete(item.id)} style={{ background: "none", border: "1px solid #3a1a1a", color: "#8a3a3a", borderRadius: 6, padding: "3px 10px", fontSize: 12, cursor: "pointer" }}>🗑</button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}

        {tab === "tier" && (
          <>
            {TIERS.map(tier => {
              const items = sorted.filter(r => r.score >= tier.min && r.score <= tier.max);
              return (
                <div key={tier.label} style={{ marginBottom: 8, borderRadius: 10, overflow: "hidden", border: `1px solid ${tier.border}22` }}>
                  <div style={{ background: tier.bg, display: "flex", alignItems: "center", padding: "8px 12px", gap: 10, borderLeft: `4px solid ${tier.border}` }}>
                    <span style={{ fontWeight: 900, fontSize: 22, color: tier.color, minWidth: 36 }}>{tier.label}</span>
                    <span style={{ fontSize: 12, color: tier.color, opacity: 0.7 }}>
                      {tier.min === tier.max ? `${tier.min}/10` : `${tier.min}–${tier.max}/10`}
                    </span>
                    <span style={{ marginLeft: "auto", fontSize: 12, color: tier.color, fontWeight: 600 }}>{items.length} blikje{items.length !== 1 ? "s" : ""}</span>
                  </div>
                  <div style={{ background: "#0e1a10", minHeight: items.length === 0 ? 48 : 0, display: "flex", flexWrap: "wrap", gap: 8, padding: items.length > 0 ? 10 : 0, alignItems: "center" }}>
                    {items.length === 0 ? (
                      <span style={{ color: "#1e3a24", fontSize: 13, padding: "14px 12px" }}>Nog geen blikjes in deze tier</span>
                    ) : items.map(item => (
                      <div key={item.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, width: 72 }}>
                        <div style={{ width: 60, height: 70, borderRadius: 8, overflow: "hidden", background: "#0a1a0e", border: `1px solid ${tier.border}44`, flexShrink: 0 }}>
                          {item.photoUrl
                            ? <img src={item.photoUrl} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>🥤</div>
                          }
                        </div>
                        <div style={{ fontSize: 10, color: "#8acea4", textAlign: "center", lineHeight: 1.2, maxWidth: 72, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: tier.color }}>{item.score}</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* Modal Form */}
      {showForm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "flex-end", zIndex: 100 }}
          onClick={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div style={{ background: "#0e1a10", borderRadius: "20px 20px 0 0", width: "100%", maxWidth: 480, margin: "0 auto", padding: "20px 20px 36px", border: "1px solid #1a3a20", borderBottom: "none" }}>
            <div style={{ width: 40, height: 4, background: "#1a3a20", borderRadius: 2, margin: "0 auto 20px" }} />
            <div style={{ fontSize: 16, fontWeight: 700, color: "#1db954", marginBottom: 16 }}>
              {editItem ? "Rating bewerken" : "Nieuw blikje raten"}
            </div>

            {/* Photo upload */}
            <div onClick={() => fileRef.current.click()} style={{ width: "100%", height: 140, background: "#0a1a0e", border: "2px dashed #1a3a24", borderRadius: 12, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", marginBottom: 14, overflow: "hidden", position: "relative" }}>
              {preview ? (
                <img src={preview} alt="preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <>
                  <div style={{ fontSize: 32, marginBottom: 6 }}>📷</div>
                  <div style={{ fontSize: 13, color: "#3a7a54" }}>Tik om foto te uploaden</div>
                </>
              )}
              <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={handleFile} style={{ display: "none" }} />
            </div>

            <input
              placeholder="Naam van het blikje (bijv. Monster Ultra White)"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              style={{ width: "100%", background: "#0a1a0e", border: "1px solid #1a3a24", borderRadius: 8, padding: "10px 12px", color: "#e8ffe8", fontSize: 14, marginBottom: 10, boxSizing: "border-box" }}
            />

            <div style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <label style={{ fontSize: 13, color: "#5a8a6a" }}>Score</label>
                <span style={{ fontSize: 18, fontWeight: 700, color: "#1db954" }}>{form.score || "–"}/10</span>
              </div>
              <input
                type="range" min="0" max="10" step="0.1"
                value={form.score || 0}
                onChange={e => setForm(f => ({ ...f, score: parseFloat(e.target.value).toFixed(1) }))}
                style={{ width: "100%", accentColor: "#1db954" }}
              />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#2a4a2e", marginTop: 2 }}>
                <span>0</span><span>5</span><span>10</span>
              </div>
            </div>

            <input
              placeholder="Smaaknotities (bijv. fruitig, fris, zoet...)"
              value={form.taste}
              onChange={e => setForm(f => ({ ...f, taste: e.target.value }))}
              style={{ width: "100%", background: "#0a1a0e", border: "1px solid #1a3a24", borderRadius: 8, padding: "10px 12px", color: "#e8ffe8", fontSize: 14, marginBottom: 16, boxSizing: "border-box" }}
            />

            {form.score && (
              <div style={{ marginBottom: 14, textAlign: "center" }}>
                {(() => { const t = getTier(parseFloat(form.score)); return (
                  <span style={{ background: t.bg, color: t.color, border: `1px solid ${t.border}`, borderRadius: 8, padding: "4px 16px", fontWeight: 800, fontSize: 16 }}>
                    Tier {t.label}
                  </span>
                ); })()}
              </div>
            )}

            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setShowForm(false)} style={{ flex: 1, background: "none", border: "1px solid #1a3a24", color: "#5a8a6a", borderRadius: 8, padding: "12px 0", fontSize: 14, cursor: "pointer" }}>Annuleren</button>
              <button onClick={handleSubmit} style={{ flex: 2, background: "#1db954", border: "none", color: "#fff", borderRadius: 8, padding: "12px 0", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
                {editItem ? "Opslaan" : "Toevoegen"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}