'use strict';
/* Perdeleri uç uca dizer: her perdenin saniyeleri kendi başından sayılır, burada filmin saatine çevrilir. */
let bas = 0; const FILM = [], CAPS = [], CARDS = [], FX = [], LOOPS = [], NOTA = [];
for (const p of PERDE) {
  const o = bas; bas += p.dur;
  for (const s of p.film) FILM.push({ ...s, t: s.t.map((v) => v + o) }); for (const c of p.caps) CAPS.push([c[0] + o, c[1] + o, ...c.slice(2)]); for (const c of p.cards) CARDS.push([c[0] + o, ...c.slice(1)]);
  for (const f of cues(p.fx)) FX.push([f[0] + o, ...f.slice(1)]); for (const l of p.loops) LOOPS.push([l[0], l[1], ...l.slice(2).map((v) => v + o)]); NOTA.push([o, p.score]);
}
const DUR = bas, SON = PERDE[PERDE.length - 1], PULSE = SON.pulse, TITLE = [SON.title[0] + DUR - SON.dur, ...SON.title.slice(1)];
const PARTS = PERDE.map((p) => ({ dur: p.dur, film: p.film, fx: cues(p.fx), loops: p.loops, score: p.score, kazanc: p.kazanc }));   // ses lokma lokma işlenir; kazanc: bütün perde işlendiğinde bulunan ses ayarı (.92 / tepe)
function score(I) { for (const [o, f] of NOTA) f(Object.fromEntries(Object.entries(I).map(([k, g]) => [k, (t, ...a) => g(t + o, ...a)]))); }
