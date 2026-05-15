import { useState, useRef, useEffect } from "react";

/* 🔥 FIREBASE */
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDLGxIiOAsyjXKQRxWrnrChBJWwAhhw",
  authDomain: "monster-tierlist.firebaseapp.com",
  projectId: "monster-tierlist",
  storageBucket: "monster-tierlist.firebasestorage.app",
  messagingSenderId: "298549967896",
  appId: "1:298549967896:web:3d6de11459b89c2443976d",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const ratingsRef = collection(db, "ratings");

/* TIERS */
const TIERS = [
  { label: "A+", min: 9.9, max: 10, color: "#00ff7f", bg: "#003318", border: "#00ff7f" },
  { label: "A", min: 9, max: 9.9, color: "#1db954", bg: "#002a14", border: "#1db954" },
  { label: "B", min: 8, max: 8.9, color: "#4fc97a", bg: "#001e0f", border: "#4fc97a" },
  { label: "C", min: 7, max: 7.9, color: "#f5c518", bg: "#1a1400", border: "#f5c518" },
  { label: "D", min: 6, max: 6.9, color: "#e07b20", bg: "#1a0e00", border: "#e07b20" },
  { label: "E", min: 5, max: 5.9, color: "#e05050", bg: "#1a0000", border: "#e05050" },
  { label: "F", min: 0, max: 5, color: "#a00000", bg: "#120000", border: "#a00000" },
];

function getTier(score) {
  return TIERS.find(t => score >= t.min && score <= t.max) || TIERS[TIERS.length - 1];
}

/* ---------------- APP ---------------- */
export default function App() {
  const [tab, setTab] = useState("list");
  const [ratings, setRatings] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const [form, setForm] = useState({ name: "", score: "5", taste: "", photoUrl: "" });
  const [preview, setPreview] = useState(null);

  const fileRef = useRef();

  /* 🔥 FIRESTORE LIVE */
  useEffect(() => {
    const unsub = onSnapshot(ratingsRef, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setRatings(data);
    });
    return () => unsub();
  }, []);

  const sorted = [...ratings].sort((a, b) => b.score - a.score);

  /* ADD / EDIT */
  const handleSubmit = async () => {
    const score = parseFloat(form.score);
    if (!form.name) return;

    if (editItem) {
      await updateDoc(doc(db, "ratings", editItem), {
        ...form,
        score,
      });
    } else {
      await addDoc(ratingsRef, {
        ...form,
        score,
        date: new Date().toLocaleDateString("nl-BE"),
      });
    }

    setShowForm(false);
    setEditItem(null);
  };

  const handleDelete = async (id) => {
    await deleteDoc(doc(db, "ratings", id));
  };

  const openEdit = (item) => {
    setEditItem(item.id);
    setForm(item);
    setPreview(item.photoUrl);
    setShowForm(true);
  };

  const openAdd = () => {
    setEditItem(null);
    setForm({ name: "", score: "5", taste: "", photoUrl: "" });
    setPreview(null);
    setShowForm(true);
  };

  /* FILE */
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

  return (
    <div style={{
      position: "fixed",
      inset: 0,
      background: "#050d07",
      color: "#fff",
      fontFamily: "'Segoe UI', system-ui",
      display: "flex",
      flexDirection: "column"
    }}>

      {/* HEADER */}
      <div style={{
        background: "#07130a",
        borderBottom: "1px solid #1a3a20",
        padding: 12
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: 22 }}>🐉</span>
            <b style={{ color: "#1db954" }}>MONSTER</b>
          </div>

          <button onClick={openAdd} style={{
            background: "#1db954",
            border: "none",
            padding: "8px 14px",
            borderRadius: 20,
            fontWeight: 700
          }}>
            + Toevoegen
          </button>
        </div>

        {/* TABS */}
        <div style={{ display: "flex", marginTop: 10 }}>
          {["list", "tier"].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                flex: 1,
                padding: 8,
                background: "none",
                border: "none",
                color: tab === t ? "#1db954" : "#2a4a2e",
                borderBottom: tab === t ? "2px solid #1db954" : "none"
              }}
            >
              {t === "list" ? "📋 Overzicht" : "🏆 Tier List"}
            </button>
          ))}
        </div>
      </div>

      {/* CONTENT */}
      <div style={{ flex: 1, overflowY: "auto", padding: 10 }}>

        {/* LIST */}
        {tab === "list" && sorted.map(item => {
          const tier = getTier(item.score);

          return (
            <div key={item.id} style={{
              background: "#0c1a0f",
              borderRadius: 12,
              marginBottom: 10,
              display: "flex"
            }}>
              <div style={{ width: 80 }}>
                {item.photoUrl ? <img src={item.photoUrl} style={{ width: "100%" }} /> : "🥤"}
              </div>

              <div style={{ flex: 1, padding: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <b>{item.name}</b>
                  <span style={{ color: "#1db954" }}>{item.score}</span>
                </div>

                <div style={{ fontSize: 12, color: "#3a6a4a" }}>
                  {item.taste}
                </div>

                <div style={{ marginTop: 8 }}>
                  <button onClick={() => openEdit(item)}>✏️</button>
                  <button onClick={() => handleDelete(item.id)}>🗑</button>
                </div>
              </div>
            </div>
          );
        })}

        {/* TIERS */}
        {tab === "tier" && TIERS.map(tier => {
          const items = sorted.filter(r => r.score >= tier.min && r.score <= tier.max);

          return (
            <div key={tier.label} style={{ marginBottom: 10 }}>
              <div style={{
                background: tier.bg,
                padding: 10,
                borderLeft: `5px solid ${tier.border}`,
                fontWeight: 800
              }}>
                {tier.label} ({items.length})
              </div>

              <div style={{ display: "flex", gap: 8, padding: 8 }}>
                {items.map(item => (
                  <div key={item.id}>
                    {item.photoUrl
                      ? <img src={item.photoUrl} style={{ width: 50 }} />
                      : "🥤"}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* FORM */}
      {showForm && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.9)",
          display: "flex",
          alignItems: "flex-end"
        }}>
          <div style={{
            background: "#08140a",
            width: "100%",
            padding: 20
          }}>
            <input
              placeholder="Naam"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
            />

            <input
              type="range"
              min="0"
              max="10"
              step="0.1"
              value={form.score}
              onChange={e => setForm({ ...form, score: e.target.value })}
            />

            <input
              placeholder="Taste"
              value={form.taste}
              onChange={e => setForm({ ...form, taste: e.target.value })}
            />

            <input type="file" onChange={handleFile} />

            {preview && <img src={preview} style={{ width: 100 }} />}

            <button onClick={handleSubmit}>
              {editItem ? "Opslaan" : "Toevoegen"}
            </button>

            <button onClick={() => setShowForm(false)}>
              Annuleren
            </button>
          </div>
        </div>
      )}

    </div>
  );
}