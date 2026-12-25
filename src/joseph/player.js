'use strict';
(async () => {
  const $ = (id) => document.getElementById(id), stage = $('stage'), cv = $('gl'), ov = $('ov'), bar = $('bar'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const UI = {
    tr: {
      play: 'Oynat', pause: 'Duraklat', prep: 'Ses hazırlanıyor', mute: 'Sesi kapat', unmute: 'Sesi aç',
      full: 'Tam ekran', watch: 'İzle', again: 'Baştan izle', next: 'Sonraki bölüm', sec: 'sn',
      ovLabel: 'Animasyon', barLabel: 'Zaman', navLabel: 'Bölümler',
      webglErr: 'Bu tarayıcı WebGL2 açamadı. Güncel Chrome, Edge veya Firefox ile dene.',
      langBtn: 'EN', langLabel: 'Switch to English',
      foot: 'Sprite, uzay arka planı ve sesler: <a href="https://github.com/psychonaut-station/PsychonautStation">PsychonautStation</a> ve tgstation katkıcıları, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>. Birleştirildi, renklendirildi ve canlandırıldı. Müzik bu film için kodla üretildi. Siren sesi: IFartInUrGeneralDirection, <a href="https://freesound.org/s/46092/">CC BY 4.0</a>.',
    },
    en: {
      play: 'Play', pause: 'Pause', prep: 'Preparing audio', mute: 'Mute', unmute: 'Unmute',
      full: 'Fullscreen', watch: 'Watch', again: 'Watch again', next: 'Next episode', sec: 's',
      ovLabel: 'Animation', barLabel: 'Time', navLabel: 'Episodes',
      webglErr: 'This browser could not start WebGL2. Try a current Chrome, Edge, or Firefox.',
      langBtn: 'TR', langLabel: "Türkçe'ye geç",
      foot: 'Sprites, space backdrop, and sounds: <a href="https://github.com/psychonaut-station/PsychonautStation">PsychonautStation</a> and tgstation contributors, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>. Composited, tinted, and animated. Music generated in code for this film. Siren sound: IFartInUrGeneralDirection, <a href="https://freesound.org/s/46092/">CC BY 4.0</a>.',
    },
  };
  let webglFailed = false, playing = false, started = false, muted = false, busy = false;
  const setLinks = () => {
    const q = LANG === 'en' ? '?lang=en' : '';
    for (const a of document.querySelectorAll('#eps a, #next')) { const base = a.getAttribute('href').split('?')[0]; a.setAttribute('href', base + q); }
  };
  function applyUI() {
    const U = UI[LANG], M = typeof PAGE_META !== 'undefined' ? PAGE_META : null;
    document.documentElement.lang = LANG;
    ov.setAttribute('aria-label', U.ovLabel); bar.setAttribute('aria-label', U.barLabel); $('eps').setAttribute('aria-label', U.navLabel);
    $('full').textContent = U.full; $('again').textContent = U.again; $('mute').textContent = muted ? U.unmute : U.mute;
    const nxt = $('next'); if (nxt) nxt.textContent = U.next;
    const b = $('lang'); if (b) { b.textContent = U.langBtn; b.setAttribute('aria-label', U.langLabel); b.title = U.langLabel; }
    if (busy) { $('start').textContent = $('play').textContent = U.prep; }
    else { $('start').textContent = U.watch; $('play').textContent = playing ? U.pause : U.play; }
    if (M) {
      const m = M[LANG];
      document.title = m.title;
      const h1 = document.querySelector('#intro h1'); if (h1) h1.textContent = m.title;
      const ogT = document.querySelector('meta[property="og:title"]'); if (ogT) ogT.content = m.title;
      const ogD = document.querySelector('meta[property="og:description"]'); if (ogD) ogD.content = m.desc;
      if (!webglFailed) $('msg').textContent = m.intro;
      const foot = $('foot'); if (foot) foot.innerHTML = U.foot + (m.credit || '');
      if (M.nav) for (const a of $('eps').querySelectorAll('a')) { const key = a.getAttribute('href').split('?')[0], info = M.nav[key]; if (info) { a.title = info[LANG].title; a.textContent = info[LANG].role; } }
    }
    if (webglFailed) $('msg').textContent = U.webglErr;
    setLinks();
  }
  const eplist = $('eplist'), here = eplist.querySelector('[aria-current]');
  applyUI();
  if (here) eplist.scrollLeft = here.offsetLeft - (eplist.clientWidth - here.offsetWidth) / 2;   // dar ekranda açık bölüm görünsün
  let E; try { E = Engine(cv, await loadAssets()); } catch (e) { console.error(e); }
  if (!E) { webglFailed = true; applyUI(); return; }
  const g = ov.getContext('2d'); let t = 3.4, ac = null, vol, src = null, plan = [], base = 0, clock = 0;
  /* ses: kısa bölümde tek parça; perdeli uzun filmde (PARTS) 15 saniyelik lokmalar, yalnız çalan ve sıradaki ikisi bellekte */
  const uzun = typeof PARTS !== 'undefined', parts = [], bufs = [], yol = [], bozuk = [], tracks = []; let sira = Promise.resolve(), sonYap = null;
  if (uzun) { let o = 0; for (const p of PARTS) { const yap = yapimci(p), n = Math.ceil(p.dur / 15); for (let i = 0; i < n; i++) parts.push({ yap, bas: o + p.dur * i / n, a: p.dur * i / n, b: p.dur * (i + 1) / n }); o += p.dur; } }
  else { parts.push({ bas: 0 }); tracks.push(makeTrack().catch((e) => { console.error(e); return null; }).then((b) => (bufs[0] = b))); }
  const O = parts.map((p) => p.bas), partAt = (s) => Math.max(0, O.findLastIndex((o) => s >= o)), yakin = (i) => { const p = partAt(t); return i >= p && i <= p + 2; }, eksik = (i) => uzun && !bufs[i] && !bozuk[i];
  const getir = (i) => (yol[i] ??= (sira = sira.then(async () => {
    if (yakin(i) && !bufs[i]) try { const p = parts[i]; if (sonYap && sonYap !== p.yap) sonYap.bosalt(); sonYap = p.yap; const b = await p.yap.isle(p.a, p.b); if (yakin(i)) bufs[i] = b; } catch (e) { console.error(e); bozuk[i] = true; } yol[i] = null;
  })));
  const ayikla = () => { if (uzun) for (let i = 0; i < parts.length; i++) if (!yakin(i)) bufs[i] = undefined; else if (eksik(i) && !yol[i]) getir(i); };
  async function hazirla() { if (!uzun) return tracks[0]; while (eksik(partAt(t))) await getir(partAt(t)); }
  function fit() {
    const r = stage.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = Math.max(320, Math.min(1920, Math.round(r.width * d))), h = Math.round(w * 9 / 16);
    E.resize(w, h); if (ov.width !== w || ov.height !== h) { ov.width = w; ov.height = h; }
  }
  function draw() {
    const S = buildScene(E, t, calm); E.render(S); if (started) drawOverlay(g, ov.width, ov.height, t, S); else g.clearRect(0, 0, ov.width, ov.height);
    if (document.activeElement !== bar || playing) bar.value = t; $('time').textContent = `${Math.floor(t)} / ${DUR} ${UI[LANG].sec}`;
  }
  const now = () => (ac && src ? ac.currentTime - (ac.outputLatency || 0) : performance.now() / 1000);
  function stopSrc() { for (const s of plan) if (s) try { s.stop(); } catch { /* zaten durmuş */ } plan = []; src = null; }
  function sched() {                                                          // hazır perdelerin sesini filmin saatine diz
    for (let i = partAt(base); i < parts.length; i++) if (bufs[i] && !plan[i]) { const w = O[i] - base, s = ac.createBufferSource(); s.buffer = bufs[i]; s.connect(vol); if (clock + w >= ac.currentTime) s.start(clock + w); else s.start(0, ac.currentTime - clock - w); plan[i] = s; s.onended = () => { if (plan[i] === s) plan[i] = 'bitti'; }; src = true; }
  }
  function setPlay(p) {
    stopSrc(); playing = p; $('play').textContent = p ? UI[LANG].pause : UI[LANG].play; stage.classList.toggle('paused', !p);
    if (p) { base = t; if (ac && bufs[partAt(t)]) { clock = ac.currentTime; sched(); } else clock = now(); }
  }
  function frame() {
    ayikla(); if (playing && src) sched(); if (playing) { t = clamp(base + now() - clock, 0, DUR); if (ac && eksik(partAt(t))) { const b = O[partAt(t)]; if (t - b < .25) t = b; return bekle(); } draw(); if (t >= DUR - .02) { t = DUR; setPlay(false); $('again').hidden = false; } }
    requestAnimationFrame(frame);
  }
  async function bekle() {                                                    // sıradaki perdenin sesi henüz hazır değil
    setPlay(false); draw(); busy = true; $('play').textContent = UI[LANG].prep; await hazirla(); busy = false; requestAnimationFrame(frame); setPlay(true);
  }
  async function begin(from = 0) {
    if (busy) return; busy = true;
    $('again').hidden = true; $('start').disabled = true; $('start').textContent = $('play').textContent = UI[LANG].prep;
    try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); vol = ac.createGain(); vol.gain.value = muted ? 0 : 1; vol.connect(ac.destination); } t = from; await hazirla(); await ac.resume(); } catch (e) { console.error(e); }
    $('intro').hidden = true; started = true; busy = false; t = from; setPlay(true);
  }
  function setLanguage(l) {
    if (l !== 'tr' && l !== 'en') return;
    LANG = l;
    try { localStorage.setItem('jw_lang', LANG); } catch {}
    try { const u = new URL(location.href); if (LANG === 'en') u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang'); history.replaceState(null, '', u); } catch {}
    clearTextCache(); applyUI(); draw();
  }
  const toggleLang = () => setLanguage(LANG === 'tr' ? 'en' : 'tr');
  const toggle = () => { if (busy) return; if (!ac) return begin(started && t < DUR ? t : 0); if (t >= DUR) return begin(); setPlay(!playing); };
  $('start').onclick = $('again').onclick = () => begin(); $('play').onclick = toggle; ov.onclick = () => started && toggle();
  $('mute').onclick = () => { muted = !muted; if (vol) vol.gain.value = muted ? 0 : 1; $('mute').textContent = muted ? UI[LANG].unmute : UI[LANG].mute; };
  $('full').onclick = () => { const p = document.fullscreenElement ? document.exitFullscreen() : $('wrap').requestFullscreen?.(); p?.catch?.(() => {}); };
  $('lang').onclick = toggleLang;
  bar.max = DUR; bar.oninput = () => { if (busy) return; const p = playing; started = true; $('intro').hidden = true; $('again').hidden = true; t = +bar.value; if (p) setPlay(true); draw(); };
  addEventListener('keydown', (e) => { if (e.code === 'Space' && !/BUTTON|INPUT/.test(e.target.tagName)) { e.preventDefault(); toggle(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) setPlay(false); });
  let idle; const wake = () => { stage.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => stage.classList.add('idle'), 2200); };
  stage.addEventListener('pointermove', wake); stage.addEventListener('pointerdown', wake); wake();
  new ResizeObserver(() => { fit(); draw(); }).observe(stage);
  window.seek = (s) => { started = true; $('intro').hidden = true; setPlay(false); t = s; fit(); draw(); }; window.setLang = setLanguage;
  window.filmTracks = tracks; window.filmTrack = tracks[0]; window.sesDurumu = () => bufs.filter(Boolean).length;
  $('start').disabled = false; fit(); draw(); requestAnimationFrame(frame);
})();
