import { useState, useEffect } from "react";
import { db } from "./firebase";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";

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

export default function App() {
  const [ratings, setRatings] = useState([]);

  const [form, setForm] = useState({
    name: "",
    score: 5,
    taste: "",
    photoUrl: "",
  });

  // 🔥 LIVE FIRESTORE SYNC
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "ratings"), (snapshot) => {
      setRatings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsub();
  }, []);

  // 📸 image upload (blijft base64 voor nu)
  const handleImage = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();

    reader.onload = async () => {
      setForm({ ...form, photoUrl: reader.result });
    };

    if (file) reader.readAsDataURL(file);
  };

  // ➕ ADD
  const addRating = async () => {
    await addDoc(collection(db, "ratings"), {
      ...form,
      score: Number(form.score),
      date: new Date().toLocaleDateString(),
    });

    setForm({ name: "", score: 5, taste: "", photoUrl: "" });
  };

  // 🗑 DELETE
  const removeRating = async (id) => {
    await deleteDoc(doc(db, "ratings", id));
  };

  const sorted = [...ratings].sort((a, b) => b.score - a.score);

  return (
    <div style={{ padding: 20, fontFamily: "Arial" }}>
      <h1>Monster Tier List</h1>

      <input
        placeholder="Naam"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />

      <input
        type="range"
        min="0"
        max="10"
        step="0.1"
        value={form.score}
        onChange={(e) => setForm({ ...form, score: e.target.value })}
      />

      <input
        placeholder="Taste"
        value={form.taste}
        onChange={(e) => setForm({ ...form, taste: e.target.value })}
      />

      <input type="file" onChange={handleImage} />

      <button onClick={addRating}>Toevoegen</button>

      <hr />

      {sorted.map((r) => {
        const tier = getTier(r.score);

        return (
          <div key={r.id} style={{ marginBottom: 10 }}>
            <h3>
              {r.name} - {r.score} ({tier.label})
            </h3>

            {r.photoUrl && (
              <img src={r.photoUrl} width={120} />
            )}

            <p>{r.taste}</p>

            <button onClick={() => removeRating(r.id)}>
              Delete
            </button>
          </div>
        );
      })}
    </div>
  );
}