'use strict';
/* Kurgu: çekilmiş 2.5D filmi yeniden yazmadan kısaltır. Sahneler kendi (kaynak) saatinde kalır; plan yalnız tutulan aralıkları ve hızlarını verir.
   plan: { sahneId: [[a, b, hız?], ...] } (sahne saati). Atılan aralığın görüntüsü, efekti ve müziği birlikte gider; müzik kalıpları ortadan bölünmez, sonu kısalır. */
const KURGU = (film, SCENES, plan, HIZ = 1.18) => {
  const P = []; let top = 0;
  for (const s of SCENES) for (const [a, b, h = HIZ] of plan[s.id] || [[0, s.dur]]) { P.push({ a: s.t0 + a, b: s.t0 + Math.min(b, s.dur), h, e: top }); top += (Math.min(b, s.dur) - a) / h; }
  const geri = (t) => { const p = P.findLast((q) => t >= q.e) || P[0]; return Math.min(p.b - 1e-4, p.a + (t - p.e) * p.h); };
  const icinde = (t) => { const p = P.find((q) => t >= q.a && t < q.b); return p ? p.e + (t - p.a) / p.h : null; };      // kesilen an: null
  const kis = (t) => { const p = P.find((q) => t < q.b); return p ? p.e + Math.max(0, t - p.a) / p.h : top; };             // kesilen an: sonraki kesime yapışır
  const ses = (S) => {
    let grup = null;
    const bas = (I) => Object.fromEntries(Object.keys(I).map((k) => [k, (...a) => grup.push([k, ...a])]));
    const bosalt = (I, G) => {
      if (!G.length) return; const s = Math.min(...G.map((n) => n[1])), e = Math.max(...G.map((n) => n[1])), A = kis(s), B = kis(e);
      if (icinde(s) === null && !P.some((q) => q.a > s && q.a < e)) return;
      for (const [k, t, ...r] of G) {
        const y = A + t - s; if (y > B + 0.02) continue;
        if (k === 'riser') { r[0] = kis(t + r[0]) - y; if (r[0] < 0.3) continue; }
        if (k === 'pad') r[1] = Math.min(r[1], Math.max(0.6, kis(t + r[1]) - y + 0.4));
        I[k](y, ...r);
      }
    };
    let cik = null;
    const N = film.nota({ ...S, calgi: (I) => { const c = S.calgi(I); return Object.fromEntries(Object.entries(c).map(([k, f]) => [k, typeof f !== 'function' ? f : (...a) => { grup = []; f(...a); const G = grup; grup = null; bosalt(cik, G); }])); } });
    return { ...N,
      fx: (add, steps) => N.fx((t, ...a) => { const y = icinde(t); if (y !== null) add(y, ...a); }, (a, b, ...r) => { for (const q of P) { const x = Math.max(a, q.a), z = Math.min(b, q.b); if (z - x > 0.15) steps(kis(x), q.e + (z - q.a) / q.h, ...r); } }),
      score: (I) => { cik = I; N.score(bas(I)); },
      loops: N.loops.map(([n, v, a, b, z = b + 0.15]) => [n, v, kis(a), kis(b), kis(z)]).filter(([, , a, b]) => b - a > 0.2),
    };
  };
  return { ...film, dur: top, kapak: kis(film.kapak), render: (t) => film.render(geri(t)), overlay: (t) => film.overlay(geri(t)), nota: ses, geri, kis };
};
