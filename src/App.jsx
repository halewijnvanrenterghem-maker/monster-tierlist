import { useState, useRef, useEffect } from "react";
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  setDoc,
  getDoc,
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
const countersRef = collection(db, "counters");

const TIERS = [
  { label: "A+", min: 9.9, max: 10,  color: "#00ff7f", bg: "linear-gradient(135deg,#003318,#004d22)", border: "#00ff7f", glow: "0 0 20px #00ff7f55" },
  { label: "A",  min: 9,   max: 9.9,  color: "#1db954", bg: "linear-gradient(135deg,#002a14,#003a1c)", border: "#1db954", glow: "0 0 16px #1db95444" },
  { label: "B",  min: 8,   max: 8.9,  color: "#4fc97a", bg: "linear-gradient(135deg,#001e0f,#002d18)", border: "#4fc97a", glow: "0 0 12px #4fc97a33" },
  { label: "C",  min: 7,   max: 7.9,  color: "#f5c518", bg: "linear-gradient(135deg,#1a1400,#261e00)", border: "#f5c518", glow: "0 0 12px #f5c51833" },
  { label: "D",  min: 6,   max: 6.9,  color: "#e07b20", bg: "linear-gradient(135deg,#1a0e00,#261400)", border: "#e07b20", glow: "0 0 12px #e07b2033" },
  { label: "E",  min: 5,   max: 5.9,  color: "#e05050", bg: "linear-gradient(135deg,#1a0000,#280000)", border: "#e05050", glow: "0 0 12px #e0505033" },
  { label: "F",  min: 0,   max: 4.9,  color: "#a00000", bg: "linear-gradient(135deg,#120000,#1c0000)", border: "#a00000", glow: "0 0 8px #a0000033" },
];

const PERSONS = ["Halewijn", "Reinout", "Siben"];

function getTier(score) {
  return TIERS.find(t => score >= t.min && score <= t.max) || TIERS[TIERS.length - 1];
}

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Rajdhani:wght@400;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --green: #1db954;
    --green-bright: #00ff7f;
    --bg: #050d07;
    --surface: #0a160c;
    --surface2: #0f1f12;
    --border: #1a3320;
    --text: #e8f5ea;
    --muted: #4a7a54;
  }
  body { background: var(--bg); }
  .app {
    position: fixed; inset: 0;
    background: var(--bg);
    color: var(--text);
    font-family: 'Rajdhani', sans-serif;
    display: flex; flex-direction: column;
    overflow: hidden;
  }
  .app::before {
    content: '';
    position: fixed; inset: 0;
    background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,80,0.015) 2px, rgba(0,255,80,0.015) 4px);
    pointer-events: none; z-index: 1000;
  }
  .header {
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    padding: 12px 14px 0;
    flex-shrink: 0;
  }
  .header-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .logo { display: flex; align-items: center; gap: 10px; }
  .logo-icon { font-size: 28px; filter: drop-shadow(0 0 8px #00ff7f88); }
  .logo-text {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 26px; letter-spacing: 4px;
    color: var(--green-bright);
    text-shadow: 0 0 20px #00ff7f66, 0 0 40px #00ff7f33;
    line-height: 1;
  }
  .logo-sub { font-size: 10px; letter-spacing: 3px; color: var(--muted); text-transform: uppercase; line-height: 1; margin-top: 2px; }
  .add-btn {
    background: linear-gradient(135deg, #1db954, #00ff7f);
    border: none; padding: 9px 18px; border-radius: 24px;
    font-family: 'Bebas Neue', sans-serif; font-size: 16px; letter-spacing: 2px;
    color: #050d07; cursor: pointer; box-shadow: 0 0 20px #1db95455; transition: all 0.2s;
  }
  .add-btn:hover { box-shadow: 0 0 30px #00ff7f88; transform: scale(1.05); }
  .tabs { display: flex; gap: 0; }
  .tab-btn {
    flex: 1; padding: 10px; background: none; border: none;
    color: var(--muted); font-family: 'Bebas Neue', sans-serif;
    font-size: 15px; letter-spacing: 2px; cursor: pointer;
    border-bottom: 2px solid transparent; transition: all 0.2s;
  }
  .tab-btn.active { color: var(--green-bright); border-bottom-color: var(--green-bright); text-shadow: 0 0 10px #00ff7f88; }
  .content { flex: 1; overflow-y: auto; padding: 12px; scrollbar-width: thin; scrollbar-color: #1a3320 transparent; }

  /* COUNTERS TAB */
  .counters-page { padding: 4px 0; }
  .counters-title {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 14px; letter-spacing: 4px;
    color: var(--muted); text-transform: uppercase;
    text-align: center; margin-bottom: 16px;
  }
  .counter-card {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 18px;
    margin-bottom: 14px;
    overflow: hidden;
    position: relative;
  }
  .counter-card::before {
    content: '';
    position: absolute; left: 0; top: 0; bottom: 0; width: 3px;
    background: var(--green-bright);
    box-shadow: 0 0 10px #00ff7f77;
  }
  .counter-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 16px 8px 20px;
  }
  .counter-name {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 22px; letter-spacing: 3px;
    color: var(--text);
  }
  .counter-emoji { font-size: 22px; }
  .counter-body {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 20px;
    padding: 10px 20px 18px;
  }
  .counter-btn {
    width: 52px; height: 52px;
    border-radius: 50%;
    border: 2px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-size: 26px;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.15s;
    line-height: 1;
    font-family: 'Bebas Neue', sans-serif;
  }
  .counter-btn.minus:hover { border-color: #e05050; color: #e05050; background: rgba(224,80,80,0.12); }
  .counter-btn.plus:hover { border-color: var(--green-bright); color: var(--green-bright); background: rgba(0,255,127,0.1); box-shadow: 0 0 16px #00ff7f44; }
  .counter-number {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 64px;
    line-height: 1;
    color: var(--green-bright);
    text-shadow: 0 0 20px #00ff7f77;
    min-width: 90px;
    text-align: center;
  }
  .counter-label {
    font-size: 10px; letter-spacing: 3px;
    color: var(--muted); text-transform: uppercase;
    text-align: center; margin-top: -6px; padding-bottom: 4px;
  }
  .counter-reset {
    display: block;
    width: calc(100% - 40px);
    margin: 0 20px 16px;
    background: none;
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 6px;
    color: var(--muted);
    font-family: 'Bebas Neue', sans-serif;
    font-size: 12px; letter-spacing: 2px;
    cursor: pointer; transition: all 0.15s;
    text-transform: uppercase;
  }
  .counter-reset:hover { border-color: #e05050; color: #e05050; }

  /* LIST CARD */
  .monster-card {
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: 14px; margin-bottom: 10px;
    display: flex; overflow: hidden; transition: all 0.2s; position: relative;
  }
  .monster-card::before {
    content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px;
    background: var(--tier-color, var(--green));
    box-shadow: 0 0 8px var(--tier-color, var(--green));
  }
  .monster-card:hover { border-color: var(--tier-color, var(--green)); box-shadow: 0 4px 20px rgba(0,0,0,0.4); transform: translateY(-1px); }
  .card-img { width: 80px; height: 80px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; background: #0a1a0d; font-size: 32px; overflow: hidden; }
  .card-img img { width: 100%; height: 100%; object-fit: contain; }
  .card-body { flex: 1; padding: 10px 12px; display: flex; flex-direction: column; justify-content: space-between; }
  .card-top { display: flex; justify-content: space-between; align-items: flex-start; }
  .card-name { font-family: 'Bebas Neue', sans-serif; font-size: 18px; letter-spacing: 1px; color: var(--text); }
  .card-score { font-family: 'Bebas Neue', sans-serif; font-size: 22px; color: var(--tier-color, var(--green)); text-shadow: 0 0 10px var(--tier-color, var(--green)); line-height: 1; }
  .card-tier-badge { display: inline-block; padding: 1px 7px; border-radius: 4px; font-family: 'Bebas Neue', sans-serif; font-size: 12px; letter-spacing: 1px; border: 1px solid var(--tier-color, var(--green)); color: var(--tier-color, var(--green)); margin-top: 2px; }
  .card-taste { font-size: 12px; color: var(--muted); margin-top: 4px; font-style: italic; line-height: 1.3; }
  .card-actions { display: flex; gap: 6px; margin-top: 6px; }
  .icon-btn { background: rgba(255,255,255,0.05); border: 1px solid var(--border); border-radius: 8px; padding: 4px 10px; cursor: pointer; font-size: 13px; color: var(--muted); transition: all 0.15s; }
  .icon-btn:hover { background: rgba(29,185,84,0.15); border-color: var(--green); color: var(--green); }
  .icon-btn.del:hover { background: rgba(224,80,80,0.15); border-color: #e05050; color: #e05050; }

  /* TIER LIST */
  .tier-row { margin-bottom: 8px; border-radius: 10px; overflow: hidden; border: 1px solid var(--border); }
  .tier-header { padding: 8px 14px; display: flex; align-items: center; gap: 10px; cursor: pointer; user-select: none; transition: opacity 0.15s; }
  .tier-header:hover { opacity: 0.85; }
  .tier-header:active { opacity: 0.7; }
  .tier-label { font-family: 'Bebas Neue', sans-serif; font-size: 20px; letter-spacing: 2px; min-width: 30px; }
  .tier-range { font-size: 11px; letter-spacing: 1px; opacity: 0.6; text-transform: uppercase; }
  .tier-count { margin-left: auto; font-size: 11px; opacity: 0.5; font-family: 'Bebas Neue'; letter-spacing: 1px; }
  .tier-hint { font-size: 10px; letter-spacing: 1px; opacity: 0.4; text-transform: uppercase; }
  .tier-items { display: flex; flex-wrap: wrap; gap: 8px; padding: 10px; background: rgba(5,13,7,0.6); min-height: 36px; }
  .tier-item { position: relative; cursor: pointer; transition: all 0.2s; border-radius: 8px; overflow: hidden; }
  .tier-item:hover { transform: scale(1.08); z-index: 2; }
  .tier-item img { width: 56px; height: 56px; object-fit: cover; display: block; }
  .tier-item-emoji { width: 56px; height: 56px; display: flex; align-items: center; justify-content: center; font-size: 26px; background: #0a1a0d; }
  .tier-item-score { position: absolute; top: 2px; right: 3px; font-family: 'Bebas Neue', sans-serif; font-size: 11px; text-shadow: 0 1px 3px rgba(0,0,0,0.9); line-height: 1; }
  .tier-empty { font-size: 11px; color: #2a4a2e; letter-spacing: 1px; text-transform: uppercase; align-self: center; }

  /* DETAIL MODAL */
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.88); display: flex; align-items: center; justify-content: center; z-index: 200; padding: 20px; backdrop-filter: blur(8px); }
  .detail-modal { background: var(--surface); border-radius: 20px; width: 100%; max-width: 360px; overflow: hidden; border: 1px solid var(--border); animation: slideUp 0.25s ease; }
  @keyframes slideUp { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  .detail-img-wrap { position: relative; width: 100%; background: #0a1a0d; display: flex; align-items: center; justify-content: center; min-height: 180px; max-height: 70vh; overflow: hidden; }
  .detail-img-wrap img { width: 100%; height: auto; display: block; object-fit: contain; }
  .detail-img-emoji { font-size: 80px; }
  .detail-score-badge { position: absolute; top: 12px; right: 12px; font-family: 'Bebas Neue', sans-serif; font-size: 32px; letter-spacing: 2px; padding: 4px 14px; border-radius: 10px; border: 2px solid; backdrop-filter: blur(10px); background: rgba(5,13,7,0.75); line-height: 1; text-shadow: 0 0 14px currentColor; }
  .detail-body { padding: 16px 20px 20px; }
  .detail-name { font-family: 'Bebas Neue', sans-serif; font-size: 28px; letter-spacing: 3px; line-height: 1; margin-bottom: 4px; }
  .detail-tier-badge { display: inline-block; padding: 2px 10px; border-radius: 6px; font-family: 'Bebas Neue', sans-serif; font-size: 13px; letter-spacing: 2px; border: 1px solid; margin-bottom: 10px; }
  .detail-divider { height: 1px; background: var(--border); margin: 10px 0; }
  .detail-taste-label { font-size: 10px; letter-spacing: 3px; color: var(--muted); text-transform: uppercase; margin-bottom: 4px; }
  .detail-taste { font-size: 15px; color: var(--text); line-height: 1.5; }
  .detail-date { font-size: 11px; color: #2a4a30; margin-top: 8px; letter-spacing: 1px; text-transform: uppercase; }
  .detail-close { position: absolute; top: 12px; left: 12px; background: rgba(5,13,7,0.75); border: 1px solid var(--border); border-radius: 20px; padding: 4px 12px; color: var(--muted); font-family: 'Bebas Neue', sans-serif; font-size: 14px; letter-spacing: 1px; cursor: pointer; backdrop-filter: blur(6px); transition: all 0.15s; }
  .detail-close:hover { color: var(--text); border-color: var(--green); }

  /* CAROUSEL */
  .carousel-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.97); display: flex; flex-direction: column; z-index: 250; }
  .carousel-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; flex-shrink: 0; }
  .carousel-tier-label { font-family: 'Bebas Neue', sans-serif; font-size: 28px; letter-spacing: 4px; text-shadow: 0 0 16px currentColor; }
  .carousel-counter { font-family: 'Bebas Neue', sans-serif; font-size: 16px; letter-spacing: 2px; opacity: 0.6; }
  .carousel-close { background: rgba(255,255,255,0.07); border: 1px solid var(--border); border-radius: 20px; padding: 5px 14px; color: var(--muted); font-family: 'Bebas Neue', sans-serif; font-size: 14px; letter-spacing: 1px; cursor: pointer; transition: all 0.15s; }
  .carousel-close:hover { border-color: var(--green); color: var(--text); }
  .carousel-track-wrap { flex: 1; overflow: hidden; position: relative; }
  .carousel-track { display: flex; height: 100%; transition: transform 0.35s cubic-bezier(.22,1,.36,1); will-change: transform; }
  .carousel-slide { min-width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; overflow-y: auto; }
  .carousel-img-wrap { width: 100%; background: #060e08; display: flex; align-items: center; justify-content: center; position: relative; min-height: 220px; flex-shrink: 0; }
  .carousel-img-wrap img { width: 100%; height: auto; display: block; object-fit: contain; max-height: 55vh; }
  .carousel-img-emoji { font-size: 100px; padding: 40px; }
  .carousel-score-badge { position: absolute; top: 12px; right: 12px; font-family: 'Bebas Neue', sans-serif; font-size: 36px; letter-spacing: 2px; padding: 4px 16px; border-radius: 10px; border: 2px solid; backdrop-filter: blur(10px); background: rgba(5,13,7,0.8); line-height: 1; text-shadow: 0 0 14px currentColor; }
  .carousel-rank-badge { position: absolute; top: 12px; left: 12px; font-family: 'Bebas Neue', sans-serif; font-size: 14px; letter-spacing: 2px; padding: 3px 12px; border-radius: 8px; background: rgba(5,13,7,0.8); border: 1px solid; backdrop-filter: blur(6px); opacity: 0.7; }
  .carousel-info { width: 100%; padding: 14px 20px 24px; }
  .carousel-name { font-family: 'Bebas Neue', sans-serif; font-size: 28px; letter-spacing: 3px; line-height: 1; margin-bottom: 6px; }
  .carousel-taste-label { font-size: 10px; letter-spacing: 3px; color: var(--muted); text-transform: uppercase; margin-bottom: 4px; margin-top: 10px; }
  .carousel-taste { font-size: 16px; color: var(--text); line-height: 1.5; }
  .carousel-date { font-size: 11px; color: #2a4a30; margin-top: 8px; letter-spacing: 1px; text-transform: uppercase; }
  .carousel-dots { display: flex; justify-content: center; gap: 6px; padding: 10px 0 16px; flex-shrink: 0; flex-wrap: wrap; }
  .carousel-dot { width: 6px; height: 6px; border-radius: 3px; background: var(--border); transition: all 0.25s; cursor: pointer; }
  .carousel-dot.active { width: 20px; }
  .carousel-nav { position: absolute; top: 50%; transform: translateY(-50%); background: rgba(5,13,7,0.75); border: 1px solid var(--border); border-radius: 50%; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 20px; color: var(--muted); transition: all 0.15s; z-index: 10; }
  .carousel-nav:hover { color: var(--text); border-color: var(--green); background: rgba(29,185,84,0.15); }
  .carousel-nav.prev { left: 10px; }
  .carousel-nav.next { right: 10px; }
  .carousel-nav:disabled { opacity: 0.2; pointer-events: none; }

  /* SWIPE HINT */
  .swipe-hint { font-size: 10px; letter-spacing: 2px; color: var(--muted); text-align: center; padding: 6px 0 0; text-transform: uppercase; opacity: 0.6; }

  /* FORM */
  .form-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.85); display: flex; align-items: flex-end; z-index: 300; backdrop-filter: blur(6px); }
  .form-sheet { background: var(--surface); width: 100%; border-radius: 24px 24px 0 0; border-top: 1px solid var(--border); border-left: 1px solid var(--border); border-right: 1px solid var(--border); padding: 0 0 32px; animation: sheetUp 0.3s cubic-bezier(.22,1,.36,1); max-height: 90vh; overflow-y: auto; }
  @keyframes sheetUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
  .sheet-handle { width: 40px; height: 4px; background: var(--border); border-radius: 2px; margin: 12px auto 0; }
  .sheet-title { font-family: 'Bebas Neue', sans-serif; font-size: 22px; letter-spacing: 3px; color: var(--green-bright); text-shadow: 0 0 12px #00ff7f55; padding: 16px 20px 0; }
  .form-group { padding: 8px 20px 0; }
  .form-label { font-size: 10px; letter-spacing: 3px; color: var(--muted); text-transform: uppercase; display: block; margin-bottom: 6px; }
  .form-input { width: 100%; background: var(--surface2); border: 1px solid var(--border); border-radius: 10px; padding: 11px 14px; color: var(--text); font-family: 'Rajdhani', sans-serif; font-size: 15px; outline: none; transition: border-color 0.2s; }
  .form-input:focus { border-color: var(--green); box-shadow: 0 0 0 3px rgba(29,185,84,0.12); }
  .form-input::placeholder { color: #2a4a30; }
  .score-display { display: flex; align-items: center; gap: 14px; background: var(--surface2); border: 1px solid var(--border); border-radius: 10px; padding: 10px 14px; }
  .score-value { font-family: 'Bebas Neue', sans-serif; font-size: 30px; line-height: 1; min-width: 48px; text-align: center; }
  .score-tier-pill { font-family: 'Bebas Neue', sans-serif; font-size: 13px; letter-spacing: 1px; padding: 2px 10px; border-radius: 6px; border: 1px solid currentColor; }
  .score-slider { flex: 1; accent-color: var(--green); cursor: pointer; }
  .photo-upload { width: 100%; background: var(--surface2); border: 2px dashed var(--border); border-radius: 10px; padding: 20px; text-align: center; cursor: pointer; transition: all 0.2s; }
  .photo-upload:hover { border-color: var(--green); background: rgba(29,185,84,0.05); }
  .photo-preview { width: 100%; border-radius: 10px; overflow: hidden; position: relative; background: #0a1a0d; }
  .photo-preview img { width: 100%; height: auto; display: block; object-fit: contain; max-height: 300px; }
  .photo-change { position: absolute; bottom: 8px; right: 8px; background: rgba(5,13,7,0.8); border: 1px solid var(--border); border-radius: 8px; padding: 4px 10px; color: var(--muted); font-size: 12px; cursor: pointer; }
  .form-actions { display: flex; gap: 10px; padding: 16px 20px 0; }
  .btn-primary { flex: 1; background: linear-gradient(135deg, #1db954, #00ff7f); border: none; border-radius: 12px; padding: 13px; font-family: 'Bebas Neue', sans-serif; font-size: 18px; letter-spacing: 2px; color: #050d07; cursor: pointer; box-shadow: 0 0 20px #1db95440; transition: all 0.2s; }
  .btn-primary:hover { box-shadow: 0 0 30px #00ff7f77; transform: translateY(-1px); }
  .btn-secondary { background: var(--surface2); border: 1px solid var(--border); border-radius: 12px; padding: 13px 18px; font-family: 'Bebas Neue', sans-serif; font-size: 18px; letter-spacing: 2px; color: var(--muted); cursor: pointer; transition: all 0.2s; }
  .btn-secondary:hover { border-color: var(--muted); color: var(--text); }
`;

// ---- Carousel Component ----
function TierCarousel({ tier, items, onClose }) {
  const [idx, setIdx] = useState(0);
  const trackRef = useRef();
  const startX = useRef(null);

  const go = (n) => setIdx(Math.max(0, Math.min(items.length - 1, n)));

  const handleTouchStart = (e) => { startX.current = e.touches[0].clientX; };
  const handleTouchEnd = (e) => {
    if (startX.current === null) return;
    const dx = startX.current - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 40) go(idx + (dx > 0 ? 1 : -1));
    startX.current = null;
  };

  return (
    <div className="carousel-overlay" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      <div className="carousel-header">
        <div className="carousel-tier-label" style={{ color: tier.color }}>
          TIER {tier.label}
        </div>
        <div className="carousel-counter" style={{ color: tier.color }}>
          {idx + 1} / {items.length}
        </div>
        <button className="carousel-close" onClick={onClose}>✕ Sluiten</button>
      </div>

      <div className="carousel-track-wrap">
        <div
          className="carousel-track"
          ref={trackRef}
          style={{ transform: `translateX(-${idx * 100}%)` }}
        >
          {items.map((item, i) => {
            const t = getTier(item.score);
            return (
              <div key={item.id} className="carousel-slide">
                <div className="carousel-img-wrap">
                  {item.photoUrl
                    ? <img src={item.photoUrl} alt={item.name} />
                    : <div className="carousel-img-emoji">🥤</div>
                  }
                  <div className="carousel-rank-badge" style={{ color: tier.color, borderColor: tier.color + "88" }}>
                    #{i + 1}
                  </div>
                  <div className="carousel-score-badge" style={{ color: t.color, borderColor: t.color }}>
                    {item.score}
                  </div>
                </div>
                <div className="carousel-info">
                  <div className="carousel-name">{item.name}</div>
                  {item.taste && (
                    <>
                      <div className="carousel-taste-label">Smaaknotitie</div>
                      <div className="carousel-taste">"{item.taste}"</div>
                    </>
                  )}
                  {item.date && (
                    <div className="carousel-date">📅 {item.date}</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {idx > 0 && (
          <button className="carousel-nav prev" onClick={() => go(idx - 1)}>‹</button>
        )}
        {idx < items.length - 1 && (
          <button className="carousel-nav next" onClick={() => go(idx + 1)}>›</button>
        )}
      </div>

      {items.length > 1 && (
        <>
          <div className="swipe-hint">← veeg of gebruik pijlen →</div>
          <div className="carousel-dots">
            {items.map((_, i) => (
              <div
                key={i}
                className={`carousel-dot${i === idx ? " active" : ""}`}
                style={{ background: i === idx ? tier.color : undefined }}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ---- Counters Component ----
function CountersTab({ counters, onIncrement, onDecrement, onReset }) {
  const emojis = { Halewijn: "🦁", Reinout: "🐺", Siben: "🦅" };
  return (
    <div className="counters-page">
      <div className="counters-title">⚡ Gedronken blikjes ⚡</div>
      {PERSONS.map(name => (
        <div key={name} className="counter-card">
          <div className="counter-top">
            <div className="counter-name">{name}</div>
            <span className="counter-emoji">{emojis[name]}</span>
          </div>
          <div className="counter-body">
            <button className="counter-btn minus" onClick={() => onDecrement(name)}>−</button>
            <div>
              <div className="counter-number">{counters[name] ?? 0}</div>
              <div className="counter-label">blikjes</div>
            </div>
            <button className="counter-btn plus" onClick={() => onIncrement(name)}>+</button>
          </div>
          <button className="counter-reset" onClick={() => onReset(name)}>↺ Reset</button>
        </div>
      ))}
    </div>
  );
}

// ---- Main App ----
export default function App() {
  const [tab, setTab] = useState("list");
  const [ratings, setRatings] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: "", score: "5", taste: "", photoUrl: "" });
  const [preview, setPreview] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [carousel, setCarousel] = useState(null); // { tier, items }
  const [counters, setCounters] = useState({ Halewijn: 0, Reinout: 0, Siben: 0 });
  const fileRef = useRef();

  // Firebase: ratings
  useEffect(() => {
    const unsub = onSnapshot(ratingsRef, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setRatings(data);
    });
    return () => unsub();
  }, []);

  // Firebase: counters
  useEffect(() => {
    const unsub = onSnapshot(countersRef, (snap) => {
      const data = {};
      snap.docs.forEach(d => { data[d.id] = d.data().count ?? 0; });
      setCounters(prev => ({ ...prev, ...data }));
    });
    return () => unsub();
  }, []);

  const updateCounter = async (name, val) => {
    const ref = doc(db, "counters", name);
    await setDoc(ref, { count: Math.max(0, val) });
  };

  const sorted = [...ratings].sort((a, b) => b.score - a.score);
  const currentScore = parseFloat(form.score) || 0;
  const currentTier = getTier(currentScore);

  const handleSubmit = async () => {
    const score = parseFloat(form.score);
    if (!form.name) return;
    if (editItem) {
      await updateDoc(doc(db, "ratings", editItem), { ...form, score });
    } else {
      await addDoc(ratingsRef, { ...form, score, date: new Date().toLocaleDateString("nl-BE") });
    }
    setShowForm(false);
    setEditItem(null);
  };

  const handleDelete = async (id) => { await deleteDoc(doc(db, "ratings", id)); };

  const openEdit = (item) => {
    setEditItem(item.id);
    setForm({ name: item.name, score: String(item.score), taste: item.taste || "", photoUrl: item.photoUrl || "" });
    setPreview(item.photoUrl || null);
    setShowForm(true);
  };

  const openAdd = () => {
    setEditItem(null);
    setForm({ name: "", score: "5", taste: "", photoUrl: "" });
    setPreview(null);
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

  const openCarousel = (tier, items) => {
    if (items.length === 0) return;
    setCarousel({ tier, items });
  };

  return (
    <>
      <style>{css}</style>
      <div className="app">

        {/* HEADER */}
        <div className="header">
          <div className="header-top">
            <div className="logo">
              <span className="logo-icon">⚡</span>
              <div>
                <div className="logo-text">Monster</div>
                <div className="logo-sub">Tier List</div>
              </div>
            </div>
            <button className="add-btn" onClick={openAdd}>+ Toevoegen</button>
          </div>
          <div className="tabs">
            {[
              { id: "list",     label: "📋 Overzicht" },
              { id: "tier",     label: "🏆 Tier List" },
              { id: "counters", label: "🥤 Tellers" },
            ].map(t => (
              <button
                key={t.id}
                className={`tab-btn${tab === t.id ? " active" : ""}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* CONTENT */}
        <div className="content">

          {/* LIST VIEW */}
          {tab === "list" && sorted.map(item => {
            const tier = getTier(item.score);
            return (
              <div key={item.id} className="monster-card" style={{ "--tier-color": tier.color }}>
                <div className="card-img">
                  {item.photoUrl ? <img src={item.photoUrl} alt={item.name} /> : "🥤"}
                </div>
                <div className="card-body">
                  <div>
                    <div className="card-top">
                      <div>
                        <div className="card-name">{item.name}</div>
                        <span className="card-tier-badge">TIER {tier.label}</span>
                      </div>
                      <div className="card-score">{item.score}</div>
                    </div>
                    {item.taste && <div className="card-taste">"{item.taste}"</div>}
                  </div>
                  <div className="card-actions">
                    <button className="icon-btn" onClick={() => openEdit(item)}>✏️ Bewerken</button>
                    <button className="icon-btn del" onClick={() => handleDelete(item.id)}>🗑 Verwijderen</button>
                  </div>
                </div>
              </div>
            );
          })}

          {/* TIER VIEW */}
          {tab === "tier" && TIERS.map(tier => {
            const items = sorted.filter(r => r.score >= tier.min && r.score <= tier.max);
            return (
              <div key={tier.label} className="tier-row" style={{ borderColor: tier.border + "44" }}>
                <div
                  className="tier-header"
                  style={{ background: tier.bg, borderLeft: `4px solid ${tier.border}`, boxShadow: tier.glow }}
                  onClick={() => openCarousel(tier, items)}
                >
                  <span className="tier-label" style={{ color: tier.color }}>{tier.label}</span>
                  <span className="tier-range" style={{ color: tier.color }}>
                    {tier.min === 9.9 ? "10" : tier.min}–{tier.max === 10 ? "10" : tier.max}
                  </span>
                  {items.length > 0 && (
                    <span className="tier-hint" style={{ color: tier.color }}>↗ bekijk</span>
                  )}
                  <span className="tier-count">{items.length} monster{items.length !== 1 ? "s" : ""}</span>
                </div>
                <div className="tier-items">
                  {items.length === 0
                    ? <span className="tier-empty">Leeg</span>
                    : items.map(item => (
                        <div
                          key={item.id}
                          className="tier-item"
                          style={{ border: `1px solid ${tier.border}66`, boxShadow: `0 0 8px ${tier.border}33` }}
                          onClick={() => setDetailItem(item)}
                          title={item.name}
                        >
                          {item.photoUrl
                            ? <img src={item.photoUrl} alt={item.name} />
                            : <div className="tier-item-emoji">🥤</div>
                          }
                          <div className="tier-item-score" style={{ color: tier.color }}>{item.score}</div>
                        </div>
                      ))
                  }
                </div>
              </div>
            );
          })}

          {/* COUNTERS VIEW */}
          {tab === "counters" && (
            <CountersTab
              counters={counters}
              onIncrement={name => updateCounter(name, (counters[name] ?? 0) + 1)}
              onDecrement={name => updateCounter(name, (counters[name] ?? 0) - 1)}
              onReset={name => updateCounter(name, 0)}
            />
          )}
        </div>

        {/* CAROUSEL */}
        {carousel && (
          <TierCarousel
            tier={carousel.tier}
            items={carousel.items}
            onClose={() => setCarousel(null)}
          />
        )}

        {/* DETAIL MODAL (small tap on icon) */}
        {detailItem && (() => {
          const tier = getTier(detailItem.score);
          return (
            <div className="modal-overlay" onClick={() => setDetailItem(null)}>
              <div className="detail-modal" onClick={e => e.stopPropagation()}>
                <div className="detail-img-wrap">
                  {detailItem.photoUrl
                    ? <img src={detailItem.photoUrl} alt={detailItem.name} />
                    : <div className="detail-img-emoji">🥤</div>
                  }
                  <button className="detail-close" onClick={() => setDetailItem(null)}>✕ Sluiten</button>
                  <div className="detail-score-badge" style={{ color: tier.color, borderColor: tier.color }}>
                    {detailItem.score}
                  </div>
                </div>
                <div className="detail-body">
                  <div className="detail-name">{detailItem.name}</div>
                  <div className="detail-tier-badge" style={{ color: tier.color, borderColor: tier.color }}>
                    Tier {tier.label}
                  </div>
                  {detailItem.taste && (
                    <>
                      <div className="detail-divider" />
                      <div className="detail-taste-label">Smaak</div>
                      <div className="detail-taste">{detailItem.taste}</div>
                    </>
                  )}
                  {detailItem.date && (
                    <div className="detail-date">📅 Toegevoegd op {detailItem.date}</div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {/* FORM */}
        {showForm && (
          <div className="form-overlay">
            <div className="form-sheet">
              <div className="sheet-handle" />
              <div className="sheet-title">{editItem ? "✏️ Bewerken" : "⚡ Nieuw Monster"}</div>
              <div className="form-group">
                <label className="form-label">Naam</label>
                <input className="form-input" placeholder="bv. Monster Ultra White" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Score</label>
                <div className="score-display">
                  <div className="score-value" style={{ color: currentTier.color, textShadow: `0 0 10px ${currentTier.color}88` }}>
                    {parseFloat(form.score).toFixed(1)}
                  </div>
                  <span className="score-tier-pill" style={{ color: currentTier.color }}>{currentTier.label}</span>
                  <input className="score-slider" type="range" min="0" max="10" step="0.1" value={form.score} onChange={e => setForm({ ...form, score: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Smaaknotitie</label>
                <input className="form-input" placeholder="bv. Fris, licht zoet, citrustintje" value={form.taste} onChange={e => setForm({ ...form, taste: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Foto</label>
                {preview ? (
                  <div className="photo-preview">
                    <img src={preview} alt="preview" />
                    <button className="photo-change" onClick={() => fileRef.current.click()}>🔄 Wijzigen</button>
                  </div>
                ) : (
                  <div className="photo-upload" onClick={() => fileRef.current.click()}>
                    <div style={{ fontSize: 28, marginBottom: 6 }}>📷</div>
                    <div style={{ fontSize: 13, color: "var(--muted)", letterSpacing: 1 }}>Tik om foto te uploaden</div>
                  </div>
                )}
                <input type="file" accept="image/*" ref={fileRef} style={{ display: "none" }} onChange={handleFile} />
              </div>
              <div className="form-actions">
                <button className="btn-secondary" onClick={() => setShowForm(false)}>Annuleren</button>
                <button className="btn-primary" onClick={handleSubmit}>{editItem ? "Opslaan" : "Toevoegen"}</button>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}