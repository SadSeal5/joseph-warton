'use strict';
/* Filmin tüm sesi (müzik + SS13 efektleri) açılışta tek bir ses dosyasına işlenir.
   Oynatıcı saati bu sesten okur; böylece kesmeler vuruştan hiç kaymaz ve ileri sarınca müzik de doğru yerden sürer. */
const FX = (() => {                                                          // [saniye, ses, yükseklik, hız]
  const L = [], add = (t, k, v = .5, r = 1) => L.push([t, k, v, r]);
  const steps = (a, b, d, v = .3) => { for (let t = a, i = 0; t < b; t += d, i++) add(t, 'step' + (1 + Math.floor(hash(i, a) * 5)), v); };
  add(4.4, 'flicker', .5); add(4.5, 'urk', .3, 1.25); steps(6, 7.5, .3); add(7.45, 'squeak', .8); add(7.65, 'scream1', .55); steps(8.15, 9.2, .13, .4); add(8.7, 'squeak', .7);
  for (let t = 10; t < 14; t += .25) add(t, 'cloth', .1, .5); for (const t of [14.5, 15, 15.5, 16]) { add(t, 'insert', .5, 1.2); add(t, 'ding', .22, 1.5); } add(17, 'doorO', .55); add(17.2, 'urk', .35, 1.15); add(17.3, 'urk2', .3, 1.25); steps(17.2, 17.9, .07, .3); add(19.2, 'doorC', .5);
  steps(20, 21.1, .3); add(22.35, 'cash', .5); add(22.9, 'beep', .5); add(25.35, 'insert', .8); add(25.5, 'sparks', .8); add(25.55, 'error', .8); add(26.1, 'sparks', .5, .8); add(26.8, 'sparks', .6, .7); add(27.1, 'blood', .5);
  add(28, 'boom', .6); add(28, 'doorO', .5); steps(28, 29.8, .5, .7); add(30, 'blood', .5);
  steps(32, 34, .33, .25); add(35.6, 'trap', .5); add(37, 'bite', 1); add(37, 'blood', .9); add(37, 'trap', .6, .7); add(38.75, 'bite', .6, .8); add(39.5, 'cloth', .5); add(39.75, 'fall', .3);
  add(40.1, 'eng', .4); steps(40, 41.6, .33, .25); add(42.95, 'weld', .6); add(43.6, 'ratchet', .7); add(44.3, 'weld', .5); add(44.8, 'ratchet', .7, 1.2); add(47, 'dust', 1); add(47, 'boom', .5, 1.3); add(48.9, 'fall', .3);
  steps(49, 50.5, .16, .35); [51, 52, 53, 55].forEach((t, i) => { add(t, 'bonk', .8 + i * .05, 1 - i * .06); add(t, 'clang', .35 + i * .12, 1 + i * .04); add(t, 'punch', .7); }); add(55, 'boom', .45, 1.4); steps(54.3, 55, .1, .35); add(56.95, 'fall', .8); steps(57.3, 58, .3, .5);
  add(58.7, 'doorO', .5); steps(59, 60.2, .35, .5); add(60, 'doorC', .45); add(61.6, 'rack', .7); for (const t of [62, 62.25, 62.5, 62.75, 63, 63.25, 63.5, 63.75, 64]) add(t, 'shot', .55); add(65.4, 'rack', .5); add(65.5, 'shot', .95, .85); add(65.5, 'blood', .8); add(67.4, 'fall', .8); add(67.9, 'beep', .4);
  for (const t of [68, 68.5, 69, 69.5]) { add(t, 'blood', .5, .8); add(t, 'cloth', .35, .8); }
  for (let t = 71.3; t < 85; t += 2.23) add(t, 'blood', .07, 1.6); add(80, 'knock', .8); add(80.35, 'knock', .8); add(80.1, 'flicker', .4); add(80.45, 'urk', .35, 1.2);
  return L;
})();
const LOOPS = [['siren', .1, 10, 14], ['delam', .4, 40, 45, 47], ['siren', .05, 49, 55], ['siren', .06, 58, 65.5]];   // [ses, yükseklik, başla, (sönmeye başla), bitir]

/* Çalgılar kısa parçalar halinde bir kez işlenip yerlerine eklenir; bütün şarkıyı canlı kurmaktan çok daha hızlıdır. */
async function makeTrack() {
  const SR = 44100, N = SR * DUR, hz = (m) => 440 * 2 ** ((m - 69) / 12), notes = [], kinds = {};
  let ac, mus, drive, rev;                                                   // o an işlenen parçanın çıkışları
  const env = (v, len, to, a = .002) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, 0); g.gain.exponentialRampToValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(.0001, len); g.connect(to); return g; };
  const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
  const osc = (type, f, len, to, t = 0) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(t); o.stop(t + len); return o; };
  const rnd = new Float32Array(SR * 3.1); for (let i = 0; i < rnd.length; i++) rnd[i] = hash(i, 3) * 2 - 1;
  const hiss = (t, len, v, type, f, to) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), n = ac.createBuffer(1, rnd.length, SR), g = ac.createGain(); n.copyToChannel(rnd, 0); s.buffer = n; b.type = type; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b); b.connect(g); g.connect(to); s.start(t, .3); s.stop(t + len); return b; };
  const inst = (name, build) => (t, v, len, ...arg) => { const k = [name, len, ...arg].join('|'); kinds[k] ??= { len, run: () => build(len, ...arg) }; notes.push([t, v, k]); };
  const I = {
    kick: inst('kick', (len) => { const o = osc('sine', 150, len, env(1, len, drive)); o.frequency.setValueAtTime(165, 0); o.frequency.exponentialRampToValueAtTime(44, .1); }),
    clap: inst('clap', () => { for (const d of [0, .012, .026]) hiss(d, .16, 1, 'bandpass', 1500, mus); hiss(0, .22, .35, 'highpass', 3000, rev); }),
    hat: inst('hat', (len) => hiss(0, len, 1, 'highpass', 8200, mus)),
    sub: inst('sub', (len, m) => { const o = osc('sine', hz(m), len, env(1, len, drive, .006)); o.frequency.setValueAtTime(hz(m) * 1.5, 0); o.frequency.exponentialRampToValueAtTime(hz(m), .05); }),
    bell: inst('bell', (len, m) => { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = hz(m) * 1.9; b.Q.value = 1.1; b.connect(mus); b.connect(gain(.35, rev)); const e = env(1, len, b); osc('square', hz(m), len, e); osc('square', hz(m) * 1.504, len, e); }),
    box: inst('box', (len, m) => { const e = env(1, len, mus); e.connect(gain(.8, rev)); osc('sine', hz(m), len, e); osc('sine', hz(m) * 4.02, .2, env(.3, .2, mus)); osc('triangle', hz(m) * 2, len * .5, env(.22, len * .5, mus)); }),
    pad: inst('pad', (len, ...ns) => { const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 700; f.connect(mus); f.connect(gain(.5, rev)); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(1, .5); g.gain.setValueAtTime(1, len - .5); g.gain.linearRampToValueAtTime(0, len); g.connect(f); for (const n of ns) for (const d of [-5, 5]) osc('sawtooth', hz(n), len, g).detune.value = d; }),
    pluck: inst('pluck', (len, m) => { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(1800, 0); f.frequency.exponentialRampToValueAtTime(200, len); f.connect(mus); osc('sawtooth', hz(m), len, env(1, len, f)); }),
    heart: inst('heart', () => { for (const [d, k] of [[0, 1], [.19, .7]]) { const g = gain(0, mus), o = osc('sine', 62, .2, g, d); g.gain.setValueAtTime(.0001, d); g.gain.exponentialRampToValueAtTime(k, d + .008); g.gain.exponentialRampToValueAtTime(.0001, d + .2); o.frequency.setValueAtTime(62, d); o.frequency.exponentialRampToValueAtTime(38, d + .16); } }),
    drop: inst('drop', (len) => { const o = osc('sine', 120, len, env(1, len, mus)); o.frequency.setValueAtTime(130, 0); o.frequency.exponentialRampToValueAtTime(27, len * .7); hiss(0, .5, .3, 'lowpass', 900, mus); }),
    riser: inst('riser', (len) => { const g = ac.createGain(), b = hiss(0, len, 1, 'bandpass', 300, g); b.Q.value = 1.4; b.frequency.setValueAtTime(300, 0); b.frequency.exponentialRampToValueAtTime(7000, len); g.gain.setValueAtTime(.05, 0); g.gain.exponentialRampToValueAtTime(4000, len * .93); g.connect(mus); }),
  };
  const kick = (t, v = 1) => I.kick(t, v, .34), clap = (t, v = .5) => I.clap(t, v, .25), hat = (t, v = .14, l = .045) => I.hat(t, v, l), sub = (t, m, len, v = .8) => I.sub(t, v, len, m), bell = (t, m, v = .2, len = .26) => I.bell(t, v, len, m);
  const box = (t, m, v = .16, len = 1.3) => I.box(t, v, len, m), pad = (t, ns, len, v = .035) => I.pad(t, v, len, ...ns), pluck = (t, m, v = .22, len = .22) => I.pluck(t, v, len, m), heart = (t, v = .7) => I.heart(t, v, .42), drop = (t, v = .9, len = 1.3) => I.drop(t, v, len), riser = (t, len) => I.riser(t, .75, len);

  /* 0-14 korku: müzik kutusu + kalp */
  const CH = [[69, 76, 72, 76], [65, 72, 69, 72], [62, 69, 65, 69], [64, 71, 68, 71]], PD = [[45, 52, 57, 60], [41, 48, 57, 60], [38, 50, 57, 62], [40, 47, 56, 59]], ROOT = [33, 29, 26, 28];
  for (let t = 0; t < 6; t += 1) heart(t, .75); for (let t = 6; t < 10; t += .5) heart(t, .4);
  for (let b = 0; b < 10; b++) { const t = b * 2, c = b % 4; if (t < 20) { pad(t, PD[c], 2.3, .02); CH[c].forEach((n, i) => { if (t + i * .5 > .4) box(t + i * .5, n + (b % 8 > 3 && i === 3 ? 3 : 0), t < 14 ? .24 : .19); }); } }
  for (let t = 10; t < 14; t += .25) pluck(t, ROOT[Math.floor(t / 2) % 4] + 12 + (t % 1 === .75 ? 7 : 0), .2); for (let t = 10; t < 14; t += .5) hat(t + .25, .1);
  for (let t = 14; t < 19.9; t += .5) pluck(t, ROOT[Math.floor(t / 2) % 4] + 24 + (t % 1 ? 7 : 0), .16, .16);
  /* 20-28 kara borsa, sonra yükselen gerilim */
  [0, .75, 1.5, 2, 2.75, 3.25, 3.5].forEach((d, i) => pluck(20 + d, [33, 33, 36, 32, 32, 35, 28][i] + 12, .34, .42)); for (let t = 20; t < 24; t += .25) hat(t, t % .5 ? .05 : .12); for (const t of [20.5, 21.5, 22.5, 23.5]) clap(t, .18); pad(20, [33, 45, 48, 51], 4, .03);
  pad(24, [40, 52, 53, 59], 3.4, .05); for (let t = 24; t < 27.4; t += t < 26 ? .5 : t < 27 ? .25 : .125) { clap(t, .1 + (t - 24) * .07); pluck(t, 40 + Math.floor((t - 24) * 3), .2, .12); }
  riser(24.5, 3);
  /* 28-68 korkusuzlar: davul, bozuk bas, çan */
  const RIFF = [[81, 0, 81, 84, 0, 81, 0, 79, 81, 0, 76, 0, 79, 0, 76, 74], [77, 0, 77, 81, 0, 77, 0, 76, 77, 0, 72, 0, 76, 0, 72, 0], [74, 0, 74, 77, 0, 74, 0, 72, 74, 0, 69, 0, 72, 0, 74, 76], [76, 0, 76, 80, 0, 76, 0, 74, 76, 0, 71, 0, 80, 0, 83, 0]];
  drop(28, 1, 1.8);
  for (let b = 0; b < 20; b++) {
    const t = 28 + b * 2, c = b % 4, fill = b % 4 === 3;
    for (const s of [0, 3, 6, 10, ...(fill ? [13] : [])]) { kick(t + s * .125, .95); sub(t + s * .125, ROOT[c], s === 10 ? .7 : .34, .62); }
    clap(t + .5, .5); clap(t + 1.5, .5); if (fill) clap(t + 1.875, .3);
    for (let s = 0; s < 16; s++) hat(t + s * .125, s % 4 === 2 ? .2 : s % 2 ? .06 : .12, s % 4 === 2 ? .1 : .04); if (b % 2) for (let s = 0; s < 4; s++) hat(t + 1.75 + s * .0625, .1);
    if (b > 0) RIFF[c].forEach((n, i) => { if (n) bell(t + i * .125, n - 12, .3); }); pad(t, PD[c].map((n) => n + 12), 2.1, .014);
  }
  for (const t of [68, 68.5, 69, 69.5]) drop(t, .7, .5); drop(70, 1, 2.6);
  /* 70-88 oda: aynı kutu, yarı hızda */
  for (let b = 0; b < 4; b++) { const t = 71 + b * 4, c = b % 4; if (t < 84) pad(t, PD[c], 4.4, .022); CH[c].forEach((n, i) => { const T = t + i; if (T < 80 || (T > 81.5 && T < 85)) box(T, n, .26, 2.4); }); } box(85, 57, .26, 3); box(85, 64, .16, 3); box(85, 69, .16, 3);
  for (let t = 71; t < 80; t += 1) heart(t, .4); for (let t = 80.8; t < 84.5; t += .5) heart(t, .6 * (1 - (t - 80.8) / 5));

  for (const s of FILM) if (s.freeze) drop(s.t[0] + s.freeze[0] - .05, 1.1, 1.5);

  /* parçaları işle, üç hatta (temiz, bozuk, yankı) topla */
  await Promise.all(Object.values(kinds).map((k) => {
    ac = new OfflineAudioContext(3, Math.ceil(k.len * SR), SR); const m = ac.createChannelMerger(3); m.connect(ac.destination);
    [mus, drive, rev] = [0, 1, 2].map((i) => { const g = ac.createGain(); g.channelCount = 1; g.channelCountMode = 'explicit'; g.connect(m, 0, i); return g; });
    k.run(); return ac.startRendering().then((b) => { k.b = [0, 1, 2].map((i) => b.getChannelData(i)); });
  }));
  const bus = [0, 1, 2].map(() => new Float32Array(N));
  for (const [t, v, k] of notes) kinds[k].b.forEach((src, i) => { const out = bus[i], o = Math.round(t * SR), n = Math.min(src.length, N - o); for (let j = 0; j < n; j++) out[o + j] += src[j] * v; });

  /* son miks */
  ac = new OfflineAudioContext(2, N, SR); const buf = {};
  await Promise.all(Object.entries(ASSETS.snd).map(async ([k, b]) => { try { buf[k] = await ac.decodeAudioData(Uint8Array.from(atob(b), (c) => c.charCodeAt(0)).buffer); } catch { /* tarayıcı açamazsa o ses atlanır */ } }));
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .16; comp.connect(ac.destination);
  const mix = gain(.9, comp), low = ac.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 19000; low.Q.value = .8; low.connect(mix); const out3 = gain(.8, low);
  const shape = ac.createWaveShaper(), curve = new Float32Array(1024); for (let i = 0; i < 1024; i++) curve[i] = Math.tanh((i / 512 - 1) * 2.6); shape.curve = curve; shape.connect(gain(.42, out3));
  const ir = ac.createBuffer(2, SR * 2.2, SR); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (hash(i, c + 7) * 2 - 1) * (1 - i / d.length) ** 3.2; }
  const hall = ac.createConvolver(); hall.buffer = ir; hall.connect(gain(.5, out3));
  [out3, shape, hall].forEach((to, i) => { const b = ac.createBuffer(1, N, SR), s = ac.createBufferSource(); b.copyToChannel(bus[i], 0); s.buffer = b; s.connect(to); s.start(); });
  /* ölümler: müzik suyun altına iner, kesmede geri gelir */
  for (const s of FILM) if (s.freeze) { const a = s.t[0] + s.freeze[0] - .05, z = a + s.freeze[1] + .05; low.frequency.setValueAtTime(19000, a); low.frequency.exponentialRampToValueAtTime(260, a + .12); low.frequency.setValueAtTime(260, z - .3); low.frequency.exponentialRampToValueAtTime(19000, z); }
  /* efektler */
  const play = (k, t, v, r = 1, off = 0, dur) => { if (!buf[k]) return; const s = ac.createBufferSource(); s.buffer = buf[k]; s.playbackRate.value = r; s.connect(gain(v, mix)); dur ? s.start(t, off, dur) : s.start(t); };
  for (const [t, k, v, r] of FX) play(k, t, v, r);
  for (const [k, v, a, f, z = f + .15] of LOOPS) if (buf[k]) { const s = ac.createBufferSource(), g = gain(v, mix); s.buffer = buf[k]; s.loop = true; g.gain.setValueAtTime(v, a); g.gain.setValueAtTime(v, f); g.gain.linearRampToValueAtTime(0, z); s.connect(g); s.start(a); s.stop(z); }
  const out = await ac.startRendering(); let pk = 0; for (let c = 0; c < 2; c++) for (const v of out.getChannelData(c)) pk = Math.max(pk, Math.abs(v));
  const n = pk ? .92 / pk : 1; for (let c = 0; c < 2; c++) { const d = out.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= n; }
  out.missing = Object.keys(ASSETS.snd).filter((k) => !buf[k]); return out;
}
