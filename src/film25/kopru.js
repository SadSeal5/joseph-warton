'use strict';
/* 2.5D harita filmlerini (Vardiya, Küratör, Kahraman) Joseph Warton oynatıcısına bağlar.
   Film dosyası FILM() ile { dur, kapak, resize, render, overlay, ses } verir; src/joseph/player.js bölümlerdeki gibi bunları kullanır. */
const LANG_CODES = LANG_LIST.map(([c]) => c), LANG_EXPLICIT = false, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
let LANG = 'tr', DUR = 0, KAPAK = 0, film25 = null;                             // bu filmlerin yazıları yalnız Türkçe
const clearTextCache = () => {};
const loadAssets = async () => { film25 = await FILM(); if (film25) { DUR = film25.dur; KAPAK = film25.kapak; } return film25; };
const Engine = (cv, f) => f && { resize: f.resize, render: f.render };
const buildScene = (E, t) => t, drawOverlay = (g, W, H, t) => film25.overlay(t), makeTrack = () => film25.ses();
