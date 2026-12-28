'use strict';
/* 2.5D harita filmlerini (Vardiya, Küratör, Kahraman) Joseph Warton oynatıcısına bağlar.
   Film dosyası FILM() ile { dur, kapak, resize, render, overlay, nota (ya da ses) } verir; src/joseph/player.js bölümlerdeki gibi bunları kullanır.
   Çeviri: filmler Türkçe yazılır; tuvale yazılan her yazı aşağıda src/i18n/film25.json sözlüğünden geçer. Harf harf açılan yazı kesilmeden önce cev() ile çevrilir. */
const LANG_CODES = LANG_LIST.map(([c]) => c), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const SES_ = typeof SES25 === 'function' ? SES25() : null, yapimci = SES_?.yapimci;   // nota (sound.js) veren filmlerin sesini serinin motoru lokma lokma işler
let LANG_EXPLICIT = false, DUR = 0, KAPAK = 0, film25 = null, PARTS;
let LANG = (() => {                                                            // adres → son seçim → tarayıcı dili (src/joseph/stage.js ile aynı sıra)
  const bul = (c) => { const l = String(c || '').toLowerCase().split(/[-_]/)[0]; return LANG_CODES.includes(l) ? l : null; };
  try { const q = bul(new URLSearchParams(location.search).get('lang')) || bul(localStorage.getItem('jw_lang')); if (q) { LANG_EXPLICIT = true; return q; } } catch { /* kayıt kapalı */ }
  for (const d of navigator.languages || [navigator.language]) { const l = bul(d); if (l) return l; }
  return LANG_CODES.includes('en') ? 'en' : 'tr';
})();
/* Sözlükte aynen yoksa sayılar # sayılır: 'KİTAP: 12' → 'KİTAP: #' */
const cev = (s) => { const D = I18N_DATA[LANG]?.str; if (!D || typeof s !== 'string') return s; if (Object.hasOwn(D, s)) return D[s]; if (!/\d/.test(s)) return s; const n = s.match(/\d+/g), k = s.replace(/\d+/g, '#'); let i = 0; return Object.hasOwn(D, k) ? D[k].replace(/#/g, () => n[i++]) : s; };
{ const P = CanvasRenderingContext2D.prototype; for (const ad of ['measureText', 'fillText', 'strokeText']) { const asil = P[ad]; P[ad] = function (s, ...r) { return asil.call(this, cev(s), ...r); }; } }
const clearTextCache = () => {};
const loadAssets = async () => { film25 = await FILM(); if (film25) { DUR = film25.dur; KAPAK = film25.kapak; if (film25.nota) { const N = film25.nota(SES_); SES_.bagla(N.snd); PARTS = [{ dur: DUR, film: [], fx: SES_.cues(N.fx), loops: N.loops, score: N.score, kazanc: N.kazanc }]; } } return film25; };
const Engine = (cv, f) => f && { resize: f.resize, render: f.render };
const buildScene = (E, t) => t, drawOverlay = (g, W, H, t) => film25.overlay(t), makeTrack = () => film25.ses();
