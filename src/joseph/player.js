'use strict';
(async () => {
  const $ = (id) => document.getElementById(id), stage = $('stage'), cv = $('gl'), ov = $('ov'), bar = $('bar'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const langSel = $('lang');
  if (typeof LANG_LIST !== 'undefined' && langSel) {
    langSel.innerHTML = LANG_LIST.map(([code, name]) => `<option value="${code}">${name}</option>`).join(''); langSel.hidden = LANG_LIST.length < 2;
  }
  const uiOf = (l) => (typeof I18N_DATA !== 'undefined' && I18N_DATA[l] ? I18N_DATA[l].ui : {
    play: 'Play', pause: 'Pause', prep: 'Preparing audio', mute: 'Mute', unmute: 'Unmute', volLabel: 'Volume',
    full: 'Fullscreen', watch: 'Watch', again: 'Watch again', next: 'Next episode', sec: 's',
    ovLabel: 'Animation', barLabel: 'Time', navLabel: 'Episodes', langLabel: 'Language',
    webglErr: 'This browser could not start WebGL2. Try a current Chrome, Edge, or Firefox.',
    foot: 'Sprites, space backdrop, and sounds: <a href="https://github.com/psychonaut-station/PsychonautStation">PsychonautStation</a> and tgstation contributors, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.',
    sneeze: '',
  });
  let webglFailed = false, playing = false, started = false, muted = false, busy = false;
  /* Ses düzeyi: 0..1, bölümler arasında hatırlanır; kulağa eşit adımlarla gelsin diye karesi uygulanır */
  let duzey = 1; try { const d = parseFloat(localStorage.getItem('jw-ses')); if (d > 0 && d <= 1) duzey = d; } catch { /* kayıt kapalıysa tam ses */ }
  let birakilan = duzey;                                                       // sonuna kadar kısılıp yeniden açılınca dönülecek düzey
  const kazancim = () => (muted ? 0 : duzey * duzey);
  const sesYaz = () => { const U = uiOf(LANG), s = $('vol'), y = muted ? 0 : Math.round(duzey * 100); const m = $('mute'), ad = muted ? U.unmute : U.mute; m.dataset.duzey = y === 0 ? 0 : y < 50 ? 1 : 2; m.setAttribute('aria-label', ad); m.title = `${ad} (M)`; s.value = y; s.style.setProperty('--y', `${y}%`); s.setAttribute('aria-label', U.volLabel); s.setAttribute('aria-valuetext', `${y}%`); s.title = `${U.volLabel}: ${y}% (↑ / ↓)`; };
  const setLinks = () => {
    const q = LANG_EXPLICIT ? `?lang=${LANG}` : '';
    for (const a of document.querySelectorAll('#eps a, #next')) { const base = a.getAttribute('href').split('?')[0]; a.setAttribute('href', base + q); }
  };
  function applyUI() {
    const D = typeof I18N_DATA !== 'undefined' ? I18N_DATA[LANG] : null, U = uiOf(LANG), dir = D?.dir || 'ltr';
    document.documentElement.lang = LANG;
    const intro = $('intro'), foot = $('foot');
    if (intro) intro.dir = dir; if (foot) foot.dir = dir;
    ov.setAttribute('aria-label', U.ovLabel); bar.setAttribute('aria-label', U.barLabel); $('eps').setAttribute('aria-label', U.navLabel);
    $('full').textContent = U.full; $('again').textContent = U.again; sesYaz();
    const nxt = $('next'); if (nxt) nxt.textContent = U.next;
    bar.title = '← / →'; $('full').title = `${U.full} (F)`;
    if (langSel) { langSel.value = LANG; langSel.setAttribute('aria-label', U.langLabel); langSel.title = U.langLabel; }
    if (busy) { $('start').textContent = $('play').textContent = U.prep; }
    else { $('start').textContent = U.watch; $('play').textContent = playing ? U.pause : U.play; $('play').title = `${playing ? U.pause : U.play} (Space)`; }
    if (D?.meta) {
      const m = D.meta;
      document.title = m.title;
      const h1 = document.querySelector('#intro h1'); if (h1) h1.textContent = m.title;
      const ogT = document.querySelector('meta[property="og:title"]'); if (ogT) ogT.content = m.title;
      const ogD = document.querySelector('meta[property="og:description"]'); if (ogD) ogD.content = m.desc;
      if (!webglFailed) $('msg').textContent = m.intro;
      if (foot) foot.innerHTML = U.foot + (HAS_SNEEZE ? ' ' + U.sneeze : '');
      if (D.nav) for (const a of $('eps').querySelectorAll('a')) { const key = a.getAttribute('href').split('?')[0], info = D.nav[key]; if (info) { a.title = info[0]; a.textContent = info[1]; } }
    }
    if (webglFailed) $('msg').textContent = U.webglErr;
    setLinks();
  }
  const eplist = $('eplist'), here = eplist.querySelector('[aria-current]');
  applyUI();
  if (here) eplist.scrollLeft = here.offsetLeft - (eplist.clientWidth - here.offsetWidth) / 2;   // dar ekranda açık bölüm görünsün
  let E; try { E = Engine(cv, await loadAssets()); } catch (e) { console.error(e); }
  if (!E) { webglFailed = true; applyUI(); return; }
  const g = ov.getContext('2d'); let t = typeof KAPAK === 'undefined' ? 3.4 : KAPAK, ac = null, vol, src = null, plan = [], base = 0, clock = 0;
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
    if (document.activeElement !== bar || playing) bar.value = t; $('time').textContent = `${t >= DUR - .02 ? Math.round(DUR) : Math.floor(t)} / ${Math.round(DUR)} ${uiOf(LANG).sec}`;
  }
  const now = () => (ac && src ? ac.currentTime - (ac.outputLatency || 0) : performance.now() / 1000);
  function stopSrc() { for (const s of plan) if (s) try { s.stop(); } catch { /* zaten durmuş */ } plan = []; src = null; }
  function sched() {                                                          // hazır perdelerin sesini filmin saatine diz
    for (let i = partAt(base); i < parts.length; i++) if (bufs[i] && !plan[i]) { const w = O[i] - base, s = ac.createBufferSource(); s.buffer = bufs[i]; s.connect(vol); if (clock + w >= ac.currentTime) s.start(clock + w); else s.start(0, ac.currentTime - clock - w); plan[i] = s; s.onended = () => { if (plan[i] === s) plan[i] = 'bitti'; }; src = true; }
  }
  function setPlay(p) {
    stopSrc(); playing = p; $('play').textContent = p ? uiOf(LANG).pause : uiOf(LANG).play; $('play').title = `${p ? uiOf(LANG).pause : uiOf(LANG).play} (Space)`; stage.classList.toggle('paused', !p);
    if (p) { base = t; if (ac && bufs[partAt(t)]) { clock = ac.currentTime; sched(); } else clock = now(); }
  }
  function frame() {
    ayikla(); if (playing && src) sched(); if (playing) { t = clamp(base + now() - clock, 0, DUR); if (ac && eksik(partAt(t))) { const b = O[partAt(t)]; if (t - b < .25) t = b; return bekle(); } draw(); if (t >= DUR - .02) { t = DUR; setPlay(false); $('again').hidden = false; } }
    requestAnimationFrame(frame);
  }
  async function bekle() {                                                    // sıradaki perdenin sesi henüz hazır değil
    setPlay(false); draw(); busy = true; $('play').textContent = uiOf(LANG).prep; await hazirla(); busy = false; requestAnimationFrame(frame); setPlay(true);
  }
  async function begin(from = 0) {
    if (busy) return; busy = true;
    $('again').hidden = true; $('start').disabled = true; $('start').textContent = $('play').textContent = uiOf(LANG).prep;
    try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); vol = ac.createGain(); vol.gain.value = kazancim(); vol.connect(ac.destination); } t = from; await hazirla(); await ac.resume(); } catch (e) { console.error(e); }
    $('intro').hidden = true; started = true; busy = false; t = from; setPlay(true);
  }
  function setLanguage(l) {
    if (!LANG_CODES.includes(l)) return;
    LANG = l; LANG_EXPLICIT = true;
    try { localStorage.setItem('jw_lang', LANG); } catch {}
    try { const u = new URL(location.href); u.searchParams.set('lang', LANG); history.replaceState(null, '', u); } catch {}
    clearTextCache(); applyUI(); draw();
  }
  const sesUygula = () => { if (vol) vol.gain.setTargetAtTime(kazancim(), ac.currentTime, .015); sesYaz(); };
  const sesAyarla = (v) => { v = clamp(v, 0, 1); muted = v < .005; if (!muted) { duzey = v; try { localStorage.setItem('jw-ses', v.toFixed(2)); } catch { /* kaydedilmez */ } } else duzey = birakilan; sesUygula(); };
  const toggleMute = () => { muted = !muted; sesUygula(); };
  const toggleFull = () => { const p = document.fullscreenElement ? document.exitFullscreen() : $('wrap').requestFullscreen?.(); p?.catch?.(() => {}); };
  const seekTo = (s, syncBar) => { if (busy) return; const p = playing; started = true; $('intro').hidden = true; t = clamp(s, 0, DUR); if (syncBar) bar.value = t; $('again').hidden = t < DUR - .02; if (p && t >= DUR - .02) { t = DUR; setPlay(false); } else if (p) setPlay(true); draw(); };
  const toggle = () => { if (busy) return; if (!ac) return begin(started && t < DUR ? t : 0); if (t >= DUR) return begin(); setPlay(!playing); };
  $('start').onclick = $('again').onclick = () => begin(); $('play').onclick = toggle; ov.onclick = () => started && toggle();
  $('mute').onclick = toggleMute; $('vol').oninput = () => sesAyarla($('vol').value / 100); $('vol').onchange = () => { if (!muted) birakilan = duzey; else try { localStorage.setItem('jw-ses', duzey.toFixed(2)); } catch { /* kaydedilmez */ } }; $('full').onclick = toggleFull;
  if (langSel) langSel.onchange = () => setLanguage(langSel.value);
  bar.max = DUR; bar.oninput = () => seekTo(+bar.value);
  addEventListener('keydown', (e) => {
    const tag = e.target.tagName;
    if (e.ctrlKey || e.metaKey || e.altKey || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target.id === 'vol' && /^(Arrow|Home|End|Page)/.test(e.code))) return;   // ses kaydırıcısı kendi oklarını kullanır
    if (e.code === 'Space') { if (tag === 'BUTTON') return; e.preventDefault(); toggle(); }
    else if (e.code === 'KeyK') { e.preventDefault(); toggle(); }
    else if (e.code === 'ArrowLeft' || e.code === 'KeyJ') { e.preventDefault(); seekTo(t - 5, 1); wake(); }
    else if (e.code === 'ArrowRight' || e.code === 'KeyL') { e.preventDefault(); seekTo(t + 5, 1); wake(); }
    else if (e.code === 'ArrowUp' || e.code === 'ArrowDown') { e.preventDefault(); sesAyarla((muted ? 0 : duzey) + (e.code === 'ArrowUp' ? .05 : -.05)); if (!muted) birakilan = duzey; wake(); }
    else if (e.code === 'KeyM') { e.preventDefault(); toggleMute(); wake(); }
    else if (e.code === 'KeyF') { e.preventDefault(); toggleFull(); wake(); }
    else if (e.code === 'Home') { e.preventDefault(); seekTo(0, 1); wake(); }
    else if (e.code === 'End') { e.preventDefault(); seekTo(DUR, 1); wake(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) setPlay(false); });
  let idle; const wake = () => { stage.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => stage.classList.add('idle'), 2200); };
  stage.addEventListener('pointermove', wake); stage.addEventListener('pointerdown', wake); wake();
  new ResizeObserver(() => { fit(); draw(); }).observe(stage);
  window.seek = (s) => { started = true; $('intro').hidden = true; setPlay(false); t = s; fit(); draw(); }; window.setLang = setLanguage;
  window.filmTracks = tracks; window.filmTrack = tracks[0]; window.sesDurumu = () => bufs.filter(Boolean).length;
  $('start').disabled = false; fit(); draw(); requestAnimationFrame(frame);
})();
