'use strict';
(async () => {
  const $ = (id) => document.getElementById(id), stage = $('stage'), cv = $('gl'), ov = $('ov'), bar = $('bar'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eps = $('eps'), here = eps.querySelector('[aria-current]'); if (here) eps.scrollLeft = here.offsetLeft - (eps.clientWidth - here.offsetWidth) / 2;   // dar ekranda açık bölüm görünsün
  let E; try { E = Engine(cv, await loadAssets()); } catch (e) { console.error(e); }
  if (!E) { $('msg').textContent = 'Bu tarayıcı WebGL2 açamadı. Güncel Chrome, Edge veya Firefox ile dene.'; return; }
  const g = ov.getContext('2d'); let t = 3.4, playing = false, started = false, ac = null, vol, src = null, base = 0, clock = 0, muted = false, busy = false;
  const track = makeTrack().catch((e) => { console.error(e); return null; });        // ses arka planda hazırlanır
  function fit() {
    const r = stage.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = Math.max(320, Math.min(1920, Math.round(r.width * d))), h = Math.round(w * 9 / 16);
    E.resize(w, h); if (ov.width !== w || ov.height !== h) { ov.width = w; ov.height = h; }
  }
  function draw() {
    const S = buildScene(E, t, calm); E.render(S); if (started) drawOverlay(g, ov.width, ov.height, t, S); else g.clearRect(0, 0, ov.width, ov.height);
    if (document.activeElement !== bar || playing) bar.value = t; $('time').textContent = `${Math.floor(t)} / ${DUR} sn`;
  }
  const now = () => (ac && src ? ac.currentTime - (ac.outputLatency || 0) : performance.now() / 1000);
  function stopSrc() { if (src) { src.onended = null; try { src.stop(); } catch { /* zaten durmuş */ } src = null; } }
  function setPlay(p) {
    stopSrc(); playing = p; $('play').textContent = p ? 'Duraklat' : 'Oynat'; stage.classList.toggle('paused', !p);
    if (p) { if (ac && ac.buf) { src = ac.createBufferSource(); src.buffer = ac.buf; src.connect(vol); src.start(0, t); clock = ac.currentTime; } else clock = now(); base = t; }
  }
  function frame() {
    if (playing) { t = clamp(base + now() - clock, 0, DUR); draw(); if (t >= DUR - .02) { t = DUR; setPlay(false); $('again').hidden = false; } }
    requestAnimationFrame(frame);
  }
  async function begin(from = 0) {
    if (busy) return; busy = true;
    $('again').hidden = true; $('start').disabled = true; $('start').textContent = $('play').textContent = 'Ses hazırlanıyor';
    try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); vol = ac.createGain(); vol.gain.value = muted ? 0 : 1; vol.connect(ac.destination); ac.buf = await track; } await ac.resume(); } catch (e) { console.error(e); }
    $('intro').hidden = true; started = true; busy = false; t = from; setPlay(true);
  }
  const toggle = () => { if (!ac) return begin(started && t < DUR ? t : 0); if (t >= DUR) return begin(); setPlay(!playing); };
  $('start').onclick = $('again').onclick = () => begin(); $('play').onclick = toggle; ov.onclick = () => started && toggle();
  $('mute').onclick = () => { muted = !muted; if (vol) vol.gain.value = muted ? 0 : 1; $('mute').textContent = muted ? 'Sesi aç' : 'Sesi kapat'; };
  $('full').onclick = () => { const p = document.fullscreenElement ? document.exitFullscreen() : $('wrap').requestFullscreen?.(); p?.catch?.(() => {}); };
  bar.max = DUR; bar.oninput = () => { const p = playing; started = true; $('intro').hidden = true; $('again').hidden = true; t = +bar.value; if (p) setPlay(true); draw(); };
  addEventListener('keydown', (e) => { if (e.code === 'Space' && !/BUTTON|INPUT/.test(e.target.tagName)) { e.preventDefault(); toggle(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) setPlay(false); });
  let idle; const wake = () => { stage.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => stage.classList.add('idle'), 2200); };
  stage.addEventListener('pointermove', wake); stage.addEventListener('pointerdown', wake); wake();
  new ResizeObserver(() => { fit(); draw(); }).observe(stage);
  window.seek = (s) => { started = true; $('intro').hidden = true; setPlay(false); t = s; fit(); draw(); }; window.filmTrack = track;
  $('start').disabled = false; fit(); draw(); requestAnimationFrame(frame);
})();
