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
const exercisesRef = collection(db, "exercises");

const TIERS = [
  { label: "A+", min: 9.9, max: 10,  color: "#00ff7f", bg: "linear-gradient(135deg,#003318,#004d22)", border: "#00ff7f", glow: "0 0 20px #00ff7f55" },
  { label: "A",  min: 9,   max: 9.9,  color: "#1db954", bg: "linear-gradient(135deg,#002a14,#003a1c)", border: "#1db954", glow: "0 0 16px #1db95444" },
  { label: "B",  min: 8,   max: 8.9,  color: "#4fc97a", bg: "linear-gradient(135deg,#001e0f,#002d18)", border: "#4fc97a", glow: "0 0 12px #4fc97a33" },
  { label: "C",  min: 7,   max: 7.9,  color: "#f5c518", bg: "linear-gradient(135deg,#1a1400,#261e00)", border: "#f5c518", glow: "0 0 12px #f5c51833" },
  { label: "D",  min: 6,   max: 6.9,  color: "#e07b20", bg: "linear-gradient(135deg,#1a0e00,#261400)", border: "#e07b20", glow: "0 0 12px #e07b2033" },
  { label: "E",  min: 5,   max: 5.9,  color: "#e05050", bg: "linear-gradient(135deg,#1a0000,#280000)", border: "#e05050", glow: "0 0 12px #e0505033" },
  { label: "F",  min: 0,   max: 4.9,  color: "#a00000", bg: "linear-gradient(135deg,#120000,#1c0000)", border: "#a00000", glow: "0 0 8px #a0000033" },
];

const MUSCLE_GROUPS = [
  { id: "chest",      label: "Chest",      emoji: "💪", color: "#e05050" },
  { id: "rug",        label: "Rug",        emoji: "🔙", color: "#1db954" },
  { id: "tricep",     label: "Tricep",     emoji: "💥", color: "#4fc97a" },
  { id: "bicep",      label: "Bicep",      emoji: "🦾", color: "#00ff7f" },
  { id: "forearms",   label: "Onderarmen", emoji: "🤜", color: "#f5c518" },
  { id: "schouders",  label: "Schouders",  emoji: "🏔️", color: "#e07b20" },
  { id: "benen",      label: "Benen",      emoji: "🦵", color: "#a78bfa" },
];

const PERSONS = [
  { id: "halewijn", label: "Halewijn", emoji: "🦁" },
  { id: "siben",    label: "Siben",    emoji: "🦅" },
  { id: "reinout",  label: "Reinout",  emoji: "🐺" },
];

function getTier(score) {
  return TIERS.find(t => score >= t.min && score <= t.max) || TIERS[TIERS.length - 1];
}

function getMuscleGroup(id) {
  return MUSCLE_GROUPS.find(m => m.id === id) || MUSCLE_GROUPS[0];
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

  /* ===== GYM TAB ===== */
  .gym-page { padding: 4px 0; }

  /* Muscle group grid */
  .muscle-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-bottom: 4px;
  }
  .muscle-card {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 16px 14px 14px;
    cursor: pointer;
    transition: all 0.2s;
    position: relative;
    overflow: hidden;
  }
  .muscle-card::before {
    content: '';
    position: absolute; left: 0; top: 0; bottom: 0; width: 3px;
    background: var(--mg-color, var(--green));
    box-shadow: 0 0 10px var(--mg-color, var(--green));
  }
  .muscle-card:hover {
    border-color: var(--mg-color, var(--green));
    box-shadow: 0 4px 20px rgba(0,0,0,0.4);
    transform: translateY(-2px);
  }
  .muscle-card:active { transform: scale(0.97); }
  .muscle-emoji { font-size: 26px; margin-bottom: 6px; display: block; }
  .muscle-name {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 18px; letter-spacing: 2px;
    color: var(--mg-color, var(--green));
    line-height: 1;
  }
  .muscle-count {
    font-size: 11px; letter-spacing: 1px; color: var(--muted);
    text-transform: uppercase; margin-top: 4px;
  }

  /* Muscle group detail view */
  .gym-back-btn {
    display: flex; align-items: center; gap: 8px;
    background: none; border: none;
    color: var(--muted); font-family: 'Bebas Neue', sans-serif;
    font-size: 15px; letter-spacing: 2px; cursor: pointer;
    padding: 4px 0 14px; transition: color 0.15s;
  }
  .gym-back-btn:hover { color: var(--green-bright); }
  .gym-section-title {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 24px; letter-spacing: 4px;
    margin-bottom: 14px; display: flex; align-items: center; gap: 10px;
  }
  .gym-add-exercise-btn {
    display: flex; align-items: center; gap: 6px;
    background: var(--surface2); border: 1px dashed var(--border);
    border-radius: 12px; padding: 12px 16px; width: 100%;
    color: var(--muted); font-family: 'Bebas Neue', sans-serif;
    font-size: 15px; letter-spacing: 2px; cursor: pointer;
    transition: all 0.2s; margin-bottom: 10px;
  }
  .gym-add-exercise-btn:hover { border-color: var(--green); color: var(--green); background: rgba(29,185,84,0.05); }

  /* Exercise card in list */
  .exercise-card {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 14px; margin-bottom: 10px;
    display: flex; overflow: hidden;
    cursor: pointer; transition: all 0.2s; position: relative;
  }
  .exercise-card::before {
    content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px;
    background: var(--mg-color, var(--green));
    box-shadow: 0 0 8px var(--mg-color, var(--green));
  }
  .exercise-card:hover { border-color: var(--mg-color, var(--green)); transform: translateY(-1px); box-shadow: 0 4px 20px rgba(0,0,0,0.4); }
  .exercise-img { width: 72px; height: 72px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; background: #0a1a0d; font-size: 28px; overflow: hidden; }
  .exercise-img img { width: 100%; height: 100%; object-fit: cover; }
  .exercise-body { flex: 1; padding: 10px 12px; display: flex; flex-direction: column; justify-content: center; }
  .exercise-name { font-family: 'Bebas Neue', sans-serif; font-size: 17px; letter-spacing: 1px; color: var(--text); margin-bottom: 6px; }
  .exercise-weights { display: flex; gap: 8px; flex-wrap: wrap; }
  .weight-pill {
    display: flex; align-items: center; gap: 5px;
    background: rgba(5,13,7,0.7);
    border: 1px solid var(--border);
    border-radius: 20px; padding: 3px 10px;
    font-size: 12px;
  }
  .weight-pill-emoji { font-size: 12px; }
  .weight-pill-name { font-family: 'Bebas Neue', sans-serif; font-size: 12px; letter-spacing: 1px; color: var(--muted); }
  .weight-pill-kg { font-family: 'Bebas Neue', sans-serif; font-size: 14px; letter-spacing: 1px; color: var(--green-bright); }
  .weight-pill-kg.empty { color: #2a4a30; }

  /* Exercise detail modal */
  .exercise-detail-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.92); display: flex; align-items: flex-end; z-index: 200; backdrop-filter: blur(8px); }
  .exercise-detail-sheet { background: var(--surface); width: 100%; border-radius: 24px 24px 0 0; border-top: 1px solid var(--border); border-left: 1px solid var(--border); border-right: 1px solid var(--border); padding: 0 0 36px; animation: sheetUp 0.3s cubic-bezier(.22,1,.36,1); max-height: 92vh; overflow-y: auto; }
  .exercise-detail-img { width: 100%; min-height: 180px; background: #0a1a0d; display: flex; align-items: center; justify-content: center; font-size: 80px; position: relative; overflow: hidden; }
  .exercise-detail-img img { width: 100%; height: auto; object-fit: contain; max-height: 240px; display: block; }
  .exercise-detail-mg-badge { position: absolute; top: 14px; right: 14px; font-family: 'Bebas Neue', sans-serif; font-size: 13px; letter-spacing: 2px; padding: 3px 12px; border-radius: 8px; border: 1px solid; background: rgba(5,13,7,0.8); backdrop-filter: blur(6px); }
  .exercise-detail-body { padding: 18px 20px 0; }
  .exercise-detail-name { font-family: 'Bebas Neue', sans-serif; font-size: 28px; letter-spacing: 3px; line-height: 1; margin-bottom: 14px; }
  .exercise-detail-divider { height: 1px; background: var(--border); margin: 14px 0; }
  .exercise-weights-title { font-size: 10px; letter-spacing: 3px; color: var(--muted); text-transform: uppercase; margin-bottom: 12px; }
  .person-weight-row {
    display: flex; align-items: center; gap: 12px;
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: 12px; padding: 12px 14px; margin-bottom: 8px;
  }
  .person-weight-emoji { font-size: 22px; }
  .person-weight-name { font-family: 'Bebas Neue', sans-serif; font-size: 16px; letter-spacing: 2px; color: var(--text); flex: 1; }
  .weight-input-wrap { display: flex; align-items: center; gap: 6px; }
  .weight-input {
    width: 72px;
    background: var(--bg); border: 1px solid var(--border);
    border-radius: 8px; padding: 7px 10px;
    color: var(--green-bright); font-family: 'Bebas Neue', sans-serif;
    font-size: 20px; letter-spacing: 1px; text-align: center; outline: none;
    transition: border-color 0.2s;
    -moz-appearance: textfield;
  }
  .weight-input::-webkit-outer-spin-button,
  .weight-input::-webkit-inner-spin-button { -webkit-appearance: none; }
  .weight-input:focus { border-color: var(--green); box-shadow: 0 0 0 2px rgba(29,185,84,0.15); }
  .weight-unit { font-family: 'Bebas Neue', sans-serif; font-size: 13px; letter-spacing: 1px; color: var(--muted); }
  .sets-reps-row { display: flex; gap: 8px; margin-top: 6px; }
  .sets-reps-input {
    flex: 1; background: var(--bg); border: 1px solid var(--border);
    border-radius: 8px; padding: 6px 8px;
    color: var(--text); font-family: 'Rajdhani', sans-serif;
    font-size: 13px; outline: none; transition: border-color 0.2s; text-align: center;
  }
  .sets-reps-input:focus { border-color: var(--green); }
  .sets-reps-label { font-size: 10px; letter-spacing: 2px; color: var(--muted); text-transform: uppercase; text-align: center; margin-top: 3px; }
  .exercise-detail-close {
    position: absolute; top: 14px; left: 14px;
    background: rgba(5,13,7,0.8); border: 1px solid var(--border);
    border-radius: 20px; padding: 4px 12px;
    color: var(--muted); font-family: 'Bebas Neue', sans-serif;
    font-size: 13px; letter-spacing: 1px; cursor: pointer;
    backdrop-filter: blur(6px); transition: all 0.15s;
  }
  .exercise-detail-close:hover { color: var(--text); border-color: var(--green); }
  .exercise-detail-actions { display: flex; gap: 8px; margin-top: 14px; padding-bottom: 4px; }

  /* Muscle group select pills */
  .muscle-select-wrap { display: flex; flex-wrap: wrap; gap: 8px; }
  .muscle-pill {
    padding: 6px 14px; border-radius: 20px;
    border: 1px solid var(--border); background: var(--surface2);
    color: var(--muted); font-family: 'Bebas Neue', sans-serif;
    font-size: 13px; letter-spacing: 1px; cursor: pointer; transition: all 0.15s;
  }
  .muscle-pill.selected {
    border-color: var(--mg-color);
    color: var(--mg-color);
    background: color-mix(in srgb, var(--mg-color) 12%, var(--surface2));
    box-shadow: 0 0 10px color-mix(in srgb, var(--mg-color) 30%, transparent);
  }

  /* Empty state */
  .empty-state { text-align: center; padding: 40px 20px; }
  .empty-state-icon { font-size: 48px; margin-bottom: 12px; opacity: 0.4; }
  .empty-state-text { font-family: 'Bebas Neue', sans-serif; font-size: 16px; letter-spacing: 3px; color: var(--muted); }
  .empty-state-sub { font-size: 12px; color: #2a4a30; margin-top: 4px; letter-spacing: 1px; }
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

// ---- Exercise Form ----
function ExerciseForm({ editItem, defaultMuscleGroup, onClose, onSave }) {
  const [form, setForm] = useState({
    name: editItem?.name || "",
    muscleGroup: editItem?.muscleGroup || defaultMuscleGroup || "chest",
    photoUrl: editItem?.photoUrl || "",
  });
  const [preview, setPreview] = useState(editItem?.photoUrl || null);
  const [error, setError] = useState("");
  const fileRef = useRef();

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

  const handleSave = () => {
    if (!form.name.trim()) { setError("Voer een naam in"); return; }
    onSave(form);
  };

  const mg = getMuscleGroup(form.muscleGroup);

  return (
    <div className="form-overlay">
      <div className="form-sheet">
        <div className="sheet-handle" />
        <div className="sheet-title">{editItem ? "✏️ Oefening bewerken" : "🏋️ Nieuwe oefening"}</div>

        <div className="form-group">
          <label className="form-label">Naam</label>
          <input
            className="form-input"
            placeholder="bv. Bench Press"
            value={form.name}
            onChange={e => { setForm({ ...form, name: e.target.value }); setError(""); }}
          />
          {error && <div style={{ color: "#e05050", fontSize: 12, marginTop: 4, letterSpacing: 1 }}>{error}</div>}
        </div>

        <div className="form-group">
          <label className="form-label">Spiergroep</label>
          <div className="muscle-select-wrap">
            {MUSCLE_GROUPS.map(m => (
              <button
                key={m.id}
                className={`muscle-pill${form.muscleGroup === m.id ? " selected" : ""}`}
                style={{ "--mg-color": m.color }}
                onClick={() => setForm({ ...form, muscleGroup: m.id })}
              >
                {m.emoji} {m.label}
              </button>
            ))}
          </div>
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
          <button className="btn-secondary" onClick={onClose}>Annuleren</button>
          <button className="btn-primary" onClick={handleSave}>{editItem ? "Opslaan" : "Toevoegen"}</button>
        </div>
      </div>
    </div>
  );
}

// ---- Exercise Detail ----
function ExerciseDetail({ exercise, onClose, onEdit, onDelete }) {
  const mg = getMuscleGroup(exercise.muscleGroup);
  const [weights, setWeights] = useState(exercise.weights || {});
  const [saving, setSaving] = useState(false);

  const handleWeightChange = (personId, field, value) => {
    setWeights(prev => ({
      ...prev,
      [personId]: { ...(prev[personId] || {}), [field]: value }
    }));
  };

  const handleSaveWeights = async () => {
    setSaving(true);
    try {
      await updateDoc(doc(db, "exercises", exercise.id), { weights });
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  return (
    <div className="exercise-detail-overlay" onClick={onClose}>
      <div className="exercise-detail-sheet" onClick={e => e.stopPropagation()}>
        <div className="exercise-detail-img">
          {exercise.photoUrl
            ? <img src={exercise.photoUrl} alt={exercise.name} />
            : <span>🏋️</span>
          }
          <button className="exercise-detail-close" onClick={onClose}>✕ Sluiten</button>
          <div
            className="exercise-detail-mg-badge"
            style={{ color: mg.color, borderColor: mg.color + "88" }}
          >
            {mg.emoji} {mg.label}
          </div>
        </div>

        <div className="exercise-detail-body">
          <div className="exercise-detail-name">{exercise.name}</div>

          <div className="exercise-detail-divider" />
          <div className="exercise-weights-title">Gewichten per persoon</div>

          {PERSONS.map(person => {
            const pw = weights[person.id] || {};
            return (
              <div key={person.id} className="person-weight-row">
                <span className="person-weight-emoji">{person.emoji}</span>
                <span className="person-weight-name">{person.label}</span>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                  <div className="weight-input-wrap">
                    <input
                      className="weight-input"
                      type="number"
                      min="0"
                      step="2.5"
                      placeholder="—"
                      value={pw.kg || ""}
                      onChange={e => handleWeightChange(person.id, "kg", e.target.value)}
                    />
                    <span className="weight-unit">kg</span>
                  </div>
                  <div className="sets-reps-row">
                    <div>
                      <input
                        className="sets-reps-input"
                        type="number"
                        min="0"
                        placeholder="—"
                        value={pw.sets || ""}
                        onChange={e => handleWeightChange(person.id, "sets", e.target.value)}
                        style={{ width: 46 }}
                      />
                      <div className="sets-reps-label">Sets</div>
                    </div>
                    <div>
                      <input
                        className="sets-reps-input"
                        type="number"
                        min="0"
                        placeholder="—"
                        value={pw.reps || ""}
                        onChange={e => handleWeightChange(person.id, "reps", e.target.value)}
                        style={{ width: 46 }}
                      />
                      <div className="sets-reps-label">Reps</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <div className="exercise-detail-actions">
            <button
              className="btn-primary"
              onClick={handleSaveWeights}
              style={{ opacity: saving ? 0.7 : 1 }}
            >
              {saving ? "Opslaan..." : "💾 Opslaan"}
            </button>
            <button className="icon-btn" onClick={onEdit} style={{ padding: "10px 14px" }}>✏️</button>
            <button className="icon-btn del" onClick={onDelete} style={{ padding: "10px 14px" }}>🗑</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---- Gym Tab ----
function GymTab({ exercises, onAddExercise, onEditExercise, onDeleteExercise }) {
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [detailExercise, setDetailExercise] = useState(null);
  const [editExercise, setEditExercise] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  const groupedExercises = {};
  MUSCLE_GROUPS.forEach(mg => {
    groupedExercises[mg.id] = exercises.filter(e => e.muscleGroup === mg.id);
  });

  const handleDeleteExercise = async (id) => {
    await onDeleteExercise(id);
    setDetailExercise(null);
  };

  const handleEditSave = async (form) => {
    if (editExercise) {
      await onEditExercise(editExercise.id, form);
      setDetailExercise(prev => prev ? { ...prev, ...form } : null);
    }
    setEditExercise(null);
  };

  const handleAddSave = async (form) => {
    await onAddExercise(form);
    setShowAdd(false);
  };

  if (selectedGroup) {
    const mg = getMuscleGroup(selectedGroup);
    const items = groupedExercises[selectedGroup] || [];

    return (
      <div className="gym-page">
        <button className="gym-back-btn" onClick={() => setSelectedGroup(null)}>
          ← Alle spiergroepen
        </button>
        <div className="gym-section-title" style={{ color: mg.color }}>
          <span>{mg.emoji}</span> {mg.label}
        </div>

        <button
          className="gym-add-exercise-btn"
          onClick={() => setShowAdd(true)}
        >
          <span style={{ fontSize: 18 }}>+</span>
          <span>Oefening toevoegen</span>
        </button>

        {items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">{mg.emoji}</div>
            <div className="empty-state-text">Geen oefeningen</div>
            <div className="empty-state-sub">Voeg je eerste {mg.label.toLowerCase()} oefening toe</div>
          </div>
        ) : (
          items.map(ex => {
            const pw = ex.weights || {};
            return (
              <div
                key={ex.id}
                className="exercise-card"
                style={{ "--mg-color": mg.color }}
                onClick={() => setDetailExercise(ex)}
              >
                <div className="exercise-img">
                  {ex.photoUrl ? <img src={ex.photoUrl} alt={ex.name} /> : "🏋️"}
                </div>
                <div className="exercise-body">
                  <div className="exercise-name">{ex.name}</div>
                  <div className="exercise-weights">
                    {PERSONS.map(person => {
                      const kg = pw[person.id]?.kg;
                      return (
                        <div key={person.id} className="weight-pill">
                          <span className="weight-pill-emoji">{person.emoji}</span>
                          <span className={`weight-pill-kg${!kg ? " empty" : ""}`}>
                            {kg ? `${kg}kg` : "—"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })
        )}

        {showAdd && (
          <ExerciseForm
            defaultMuscleGroup={selectedGroup}
            onClose={() => setShowAdd(false)}
            onSave={handleAddSave}
          />
        )}

        {detailExercise && (
          <ExerciseDetail
            exercise={detailExercise}
            onClose={() => setDetailExercise(null)}
            onEdit={() => { setEditExercise(detailExercise); setDetailExercise(null); }}
            onDelete={() => handleDeleteExercise(detailExercise.id)}
          />
        )}

        {editExercise && (
          <ExerciseForm
            editItem={editExercise}
            onClose={() => setEditExercise(null)}
            onSave={handleEditSave}
          />
        )}
      </div>
    );
  }

  // Top-level: muscle group grid
  return (
    <div className="gym-page">
      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 13, letterSpacing: 4, color: "var(--muted)", textTransform: "uppercase", textAlign: "center", marginBottom: 14 }}>
        🏋️ Selecteer spiergroep 🏋️
      </div>
      <div className="muscle-grid">
        {MUSCLE_GROUPS.map(mg => {
          const count = groupedExercises[mg.id]?.length || 0;
          return (
            <div
              key={mg.id}
              className="muscle-card"
              style={{ "--mg-color": mg.color }}
              onClick={() => setSelectedGroup(mg.id)}
            >
              <span className="muscle-emoji">{mg.emoji}</span>
              <div className="muscle-name">{mg.label}</div>
              <div className="muscle-count">
                {count} oefening{count !== 1 ? "en" : ""}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---- Main App ----
export default function App() {
  const [tab, setTab] = useState("list");
  const [ratings, setRatings] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: "", score: "5", taste: "", photoUrl: "" });
  const [preview, setPreview] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [carousel, setCarousel] = useState(null);
  const fileRef = useRef();

  // Firebase: ratings
  useEffect(() => {
    const unsub = onSnapshot(ratingsRef, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setRatings(data);
    });
    return () => unsub();
  }, []);

  // Firebase: exercises
  useEffect(() => {
    const unsub = onSnapshot(exercisesRef, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setExercises(data);
    });
    return () => unsub();
  }, []);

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

  // Gym exercise CRUD
  const handleAddExercise = async (form) => {
    await addDoc(exercisesRef, { ...form, weights: {}, date: new Date().toLocaleDateString("nl-BE") });
  };

  const handleEditExercise = async (id, form) => {
    await updateDoc(doc(db, "exercises", id), form);
  };

  const handleDeleteExercise = async (id) => {
    await deleteDoc(doc(db, "exercises", id));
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
            {tab !== "gym" && (
              <button className="add-btn" onClick={openAdd}>+ Toevoegen</button>
            )}
          </div>
          <div className="tabs">
            {[
              { id: "list", label: "📋 Overzicht" },
              { id: "tier", label: "🏆 Tier List" },
              { id: "gym",  label: "🏋️ Gym" },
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

          {/* GYM VIEW */}
          {tab === "gym" && (
            <GymTab
              exercises={exercises}
              onAddExercise={handleAddExercise}
              onEditExercise={handleEditExercise}
              onDeleteExercise={handleDeleteExercise}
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

        {/* DETAIL MODAL */}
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

        {/* MONSTER FORM */}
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