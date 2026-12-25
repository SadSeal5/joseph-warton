'use strict';
/* Ortak ses motoru. Bölümler FX (efekt listesi), LOOPS ve score (müzik) tanımlar. */
function cues(build) {                                                       // [saniye, ses, yükseklik, hız] listesi
  const L = [], add = (t, k, v = .5, r = 1) => L.push([t, k, v, r]);
  build(add, (a, b, d, v = .3) => { for (let t = a, i = 0; t < b; t += d, i++) add(t, 'step' + (1 + Math.floor(hash(i, a) * 5)), v); });
  return L;
}

/* Çalgılar kısa parçalar halinde bir kez işlenip yerlerine eklenir; bütün şarkıyı canlı kurmaktan çok daha hızlıdır. */
let sesler;                                                                    // çözülmüş efektler; perdeli filmde her perde aynılarını kullanır
async function makeTrack(P = { dur: DUR, film: FILM, fx: FX, loops: LOOPS, score }) {
  const SR = 44100, N = SR * P.dur, hz = (m) => 440 * 2 ** ((m - 69) / 12), notes = [], kinds = {};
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

  P.score({ kick, clap, hat, sub, bell, box, pad, pluck, heart, drop, riser });
  for (const s of P.film) if (s.freeze) drop(s.t[0] + s.freeze[0] - .05, s.boom ?? 1.1, 1.5);   // boom: ölüm vuruşunun gücü

  /* parçaları işle, üç hatta (temiz, bozuk, yankı) topla */
  await Promise.all(Object.values(kinds).map((k) => {
    ac = new OfflineAudioContext(3, Math.ceil(k.len * SR), SR); const m = ac.createChannelMerger(3); m.connect(ac.destination);
    [mus, drive, rev] = [0, 1, 2].map((i) => { const g = ac.createGain(); g.channelCount = 1; g.channelCountMode = 'explicit'; g.connect(m, 0, i); return g; });
    k.run(); return ac.startRendering().then((b) => { k.b = [0, 1, 2].map((i) => b.getChannelData(i)); });
  }));
  const bus = [0, 1, 2].map(() => new Float32Array(N));
  for (const [t, v, k] of notes) kinds[k].b.forEach((src, i) => { const out = bus[i], o = Math.round(t * SR), n = Math.min(src.length, N - o); for (let j = 0; j < n; j++) out[o + j] += src[j] * v; });

  /* son miks */
  ac = new OfflineAudioContext(2, N, SR); const buf = sesler || {};
  if (!sesler) await Promise.all(Object.entries(ASSETS.snd).map(async ([k, b]) => { try { buf[k] = await ac.decodeAudioData(Uint8Array.from(atob(b), (c) => c.charCodeAt(0)).buffer); } catch { /* tarayıcı açamazsa o ses atlanır */ } }));
  sesler = buf; const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .16; comp.connect(ac.destination);
  const mix = gain(.9, comp), low = ac.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 19000; low.Q.value = .8; low.connect(mix); const out3 = gain(.8, low);
  const shape = ac.createWaveShaper(), curve = new Float32Array(1024); for (let i = 0; i < 1024; i++) curve[i] = Math.tanh((i / 512 - 1) * 2.6); shape.curve = curve; shape.connect(gain(.42, out3));
  const ir = ac.createBuffer(2, SR * 2.2, SR); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (hash(i, c + 7) * 2 - 1) * (1 - i / d.length) ** 3.2; }
  const hall = ac.createConvolver(); hall.buffer = ir; hall.connect(gain(.5, out3));
  [out3, shape, hall].forEach((to, i) => { const b = ac.createBuffer(1, N, SR), s = ac.createBufferSource(); b.copyToChannel(bus[i], 0); s.buffer = b; s.connect(to); s.start(); });
  /* ölümler: müzik suyun altına iner, kesmede geri gelir */
  for (const s of P.film) if (s.freeze) { const a = s.t[0] + s.freeze[0] - .05, z = a + s.freeze[1] + .05; low.frequency.setValueAtTime(19000, a); low.frequency.exponentialRampToValueAtTime(260, a + .12); low.frequency.setValueAtTime(260, z - .3); low.frequency.exponentialRampToValueAtTime(19000, z); }
  /* efektler */
  const play = (k, t, v, r = 1, off = 0, dur) => { if (!buf[k]) return; const s = ac.createBufferSource(); s.buffer = buf[k]; s.playbackRate.value = r; s.connect(gain(v, mix)); dur ? s.start(t, off, dur) : s.start(t); };
  for (const [t, k, v, r] of P.fx) play(k, t, v, r);
  for (const [k, v, a, f, z = f + .15] of P.loops) if (buf[k]) { const s = ac.createBufferSource(), g = gain(v, mix); s.buffer = buf[k]; s.loop = true; g.gain.setValueAtTime(v, a); g.gain.setValueAtTime(v, f); g.gain.linearRampToValueAtTime(0, z); s.connect(g); s.start(a); s.stop(z); }
  const out = await ac.startRendering(); let pk = 0; for (let c = 0; c < 2; c++) for (const v of out.getChannelData(c)) pk = Math.max(pk, Math.abs(v));
  const n = pk ? .92 / pk : 1; for (let c = 0; c < 2; c++) { const d = out.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= n; }
  out.missing = Object.keys(ASSETS.snd).filter((k) => !buf[k]); return out;
}
