'use strict';
(async () => {
  const $ = (id) => document.getElementById(id), stage = $('stage'), cv = $('gl'), ov = $('ov'), bar = $('bar'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eps = $('eps'), here = eps.querySelector('[aria-current]'); if (here) eps.scrollLeft = here.offsetLeft - (eps.clientWidth - here.offsetWidth) / 2;   // dar ekranda açık bölüm görünsün
  let E; try { E = Engine(cv, await loadAssets()); } catch (e) { console.error(e); }
  if (!E) { $('msg').textContent = 'Bu tarayıcı WebGL2 açamadı. Güncel Chrome, Edge veya Firefox ile dene.'; return; }
  const g = ov.getContext('2d'); let t = 3.4, playing = false, started = false, ac = null, vol, src = null, plan = [], base = 0, clock = 0, muted = false, busy = false;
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
    if (document.activeElement !== bar || playing) bar.value = t; $('time').textContent = `${Math.floor(t)} / ${DUR} sn`;
  }
  const now = () => (ac && src ? ac.currentTime - (ac.outputLatency || 0) : performance.now() / 1000);
  function stopSrc() { for (const s of plan) if (s) try { s.stop(); } catch { /* zaten durmuş */ } plan = []; src = null; }
  function sched() {                                                          // hazır perdelerin sesini filmin saatine diz
    for (let i = partAt(base); i < parts.length; i++) if (bufs[i] && !plan[i]) { const w = O[i] - base, s = ac.createBufferSource(); s.buffer = bufs[i]; s.connect(vol); if (clock + w >= ac.currentTime) s.start(clock + w); else s.start(0, ac.currentTime - clock - w); plan[i] = s; s.onended = () => { if (plan[i] === s) plan[i] = 'bitti'; }; src = true; }
  }
  function setPlay(p) {
    stopSrc(); playing = p; $('play').textContent = p ? 'Duraklat' : 'Oynat'; stage.classList.toggle('paused', !p);
    if (p) { base = t; if (ac && bufs[partAt(t)]) { clock = ac.currentTime; sched(); } else clock = now(); }
  }
  function frame() {
    ayikla(); if (playing && src) sched(); if (playing) { t = clamp(base + now() - clock, 0, DUR); if (ac && eksik(partAt(t))) { const b = O[partAt(t)]; if (t - b < .25) t = b; return bekle(); } draw(); if (t >= DUR - .02) { t = DUR; setPlay(false); $('again').hidden = false; } }
    requestAnimationFrame(frame);
  }
  async function bekle() {                                                    // sıradaki perdenin sesi henüz hazır değil
    setPlay(false); draw(); busy = true; $('play').textContent = 'Ses hazırlanıyor'; await hazirla(); busy = false; requestAnimationFrame(frame); setPlay(true);
  }
  async function begin(from = 0) {
    if (busy) return; busy = true;
    $('again').hidden = true; $('start').disabled = true; $('start').textContent = $('play').textContent = 'Ses hazırlanıyor';
    try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); vol = ac.createGain(); vol.gain.value = muted ? 0 : 1; vol.connect(ac.destination); } t = from; await hazirla(); await ac.resume(); } catch (e) { console.error(e); }
    $('intro').hidden = true; started = true; busy = false; t = from; setPlay(true);
  }
  const toggle = () => { if (busy) return; if (!ac) return begin(started && t < DUR ? t : 0); if (t >= DUR) return begin(); setPlay(!playing); };
  $('start').onclick = $('again').onclick = () => begin(); $('play').onclick = toggle; ov.onclick = () => started && toggle();
  $('mute').onclick = () => { muted = !muted; if (vol) vol.gain.value = muted ? 0 : 1; $('mute').textContent = muted ? 'Sesi aç' : 'Sesi kapat'; };
  $('full').onclick = () => { const p = document.fullscreenElement ? document.exitFullscreen() : $('wrap').requestFullscreen?.(); p?.catch?.(() => {}); };
  bar.max = DUR; bar.oninput = () => { if (busy) return; const p = playing; started = true; $('intro').hidden = true; $('again').hidden = true; t = +bar.value; if (p) setPlay(true); draw(); };
  addEventListener('keydown', (e) => { if (e.code === 'Space' && !/BUTTON|INPUT/.test(e.target.tagName)) { e.preventDefault(); toggle(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) setPlay(false); });
  let idle; const wake = () => { stage.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => stage.classList.add('idle'), 2200); };
  stage.addEventListener('pointermove', wake); stage.addEventListener('pointerdown', wake); wake();
  new ResizeObserver(() => { fit(); draw(); }).observe(stage);
  window.seek = (s) => { started = true; $('intro').hidden = true; setPlay(false); t = s; fit(); draw(); }; window.filmTracks = tracks; window.filmTrack = tracks[0]; window.sesDurumu = () => bufs.filter(Boolean).length;
  $('start').disabled = false; fit(); draw(); requestAnimationFrame(frame);
})();
