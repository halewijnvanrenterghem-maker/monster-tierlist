import { useState, useRef, useEffect } from "react";

// Firebase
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

/* 🔥 FIREBASE CONFIG (van jouw console) */
const firebaseConfig = {
  apiKey: "AIzaSyDLGxIiOAsyjXKQRxWrnrChBJWwAhhw",
  authDomain: "monster-tierlist.firebaseapp.com",
  projectId: "monster-tierlist",
  storageBucket: "monster-tierlist.firebasestorage.app",
  messagingSenderId: "298549967896",
  appId: "1:298549967896:web:3d6de11459b89c2443976d",
  measurementId: "G-BMXF75TSL7",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const ratingsRef = collection(db, "ratings");

/* TIERS */
const TIERS = [
  { label: "A+", min: 10, max: 10, color: "#00ff7f", bg: "#003318", border: "#00ff7f" },
  { label: "A", min: 9, max: 9.9, color: "#1db954", bg: "#002a14", border: "#1db954" },
  { label: "B", min: 8, max: 8.9, color: "#4fc97a", bg: "#001e0f", border: "#4fc97a" },
  { label: "C", min: 7, max: 7.9, color: "#f5c518", bg: "#1a1400", border: "#f5c518" },
  { label: "D", min: 6, max: 6.9, color: "#e07b20", bg: "#1a0e00", border: "#e07b20" },
  { label: "E", min: 5, max: 5.9, color: "#e05050", bg: "#1a0000", border: "#e05050" },
  { label: "F", min: 0, max: 4.9, color: "#a00000", bg: "#120000", border: "#a00000" },
];

function getTier(score) {
  return TIERS.find(t => score >= t.min && score <= t.max) || TIERS[TIERS.length - 1];
}

/* ---------------- TIER DETAIL ---------------- */
function TierDetail({ tier, items, startIdx = 0, onClose }) {
  const [idx, setIdx] = useState(startIdx);
  const item = items[idx];
  if (!item) return null;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "#000", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: 20, display: "flex", justifyContent: "space-between" }}>
        <button onClick={onClose}>Sluiten</button>
        <div>{idx + 1}/{items.length}</div>
      </div>

      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {item.photoUrl ? (
          <img src={item.photoUrl} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        ) : (
          <div style={{ fontSize: 80 }}>🥤</div>
        )}
      </div>

      <div style={{ padding: 20 }}>
        <h2>{item.name}</h2>
        <p>{item.taste}</p>
        <p>{item.score}/10</p>
      </div>
    </div>
  );
}

/* ---------------- APP ---------------- */
export default function App() {
  const [tab, setTab] = useState("list");
  const [ratings, setRatings] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const [form, setForm] = useState({ name: "", score: "5", taste: "", photoUrl: "" });
  const [preview, setPreview] = useState(null);

  const [tierDetail, setTierDetail] = useState(null);

  const fileRef = useRef();

  /* 🔥 FIRESTORE LIVE DATA */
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
        name: form.name,
        score,
        taste: form.taste,
        photoUrl: form.photoUrl,
      });
    } else {
      await addDoc(ratingsRef, {
        name: form.name,
        score,
        taste: form.taste,
        photoUrl: form.photoUrl,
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
    setShowForm(true);
  };

  /* FILE */
  const handleFile = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPreview(ev.target.result);
      setForm(f => ({ ...f, photoUrl: ev.target.result }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div style={{ background: "#050d07", color: "#fff", minHeight: "100vh" }}>

      {/* HEADER */}
      <div style={{ padding: 15, display: "flex", justifyContent: "space-between" }}>
        <h2>🐉 Monster Tierlist</h2>
        <button onClick={openAdd}>+ Toevoegen</button>
      </div>

      {/* LIST */}
      {tab === "list" && (
        <div>
          {sorted.map(item => {
            const tier = getTier(item.score);

            return (
              <div key={item.id} style={{ display: "flex", margin: 10, background: "#111" }}>
                <div style={{ width: 70 }}>
                  {item.photoUrl ? <img src={item.photoUrl} style={{ width: "100%" }} /> : "🥤"}
                </div>

                <div style={{ flex: 1 }}>
                  <b>{item.name}</b> ({item.score})
                  <br />
                  <button onClick={() => openEdit(item)}>✏️</button>
                  <button onClick={() => handleDelete(item.id)}>🗑</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FORM */}
      {showForm && (
        <div style={{ position: "fixed", inset: 0, background: "#000" }}>
          <input
            placeholder="Naam"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
          />

          <input
            type="number"
            value={form.score}
            onChange={e => setForm({ ...form, score: e.target.value })}
          />

          <input
            placeholder="Taste"
            value={form.taste}
            onChange={e => setForm({ ...form, taste: e.target.value })}
          />

          <input type="file" onChange={handleFile} ref={fileRef} />

          {preview && <img src={preview} style={{ width: 100 }} />}

          <button onClick={handleSubmit}>
            {editItem ? "Opslaan" : "Toevoegen"}
          </button>

          <button onClick={() => setShowForm(false)}>Annuleren</button>
        </div>
      )}
    </div>
  );
}