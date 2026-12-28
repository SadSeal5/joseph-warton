"""Tok V8 sesi (oyunda sürüş kaydı yoktur). Her ateşleme ayrı bir egzoz darbesidir: çapraz krank sırası iki egzoz koluna düzensiz dağılır (V8'in 'potato potato' tınısı buradan gelir),
darbeler boyu değişmeyen borunun rezonanslarından geçer. Devir artınca rezonans kaymaz, darbeler sıklaşır; böylece ses 'viuv' diye incelmez. numpy ister."""
import numpy as np
SR = 32000
KOL = [0, 1, 0, 0, 1, 0, 1, 1]                                             # hangi ateşleme hangi egzoz kolunda
GUC = [1, .8, .7, .95, .9, .66, .78, 1.05]
BORU = [((62, .030, .9), (118, .022, 1.0), (205, .014, .8), (390, .008, .55), (760, .0045, .30), (1400, .0025, .12)),
        ((70, .028, .9), (131, .020, 1.0), (232, .013, .8), (440, .0075, .50), (850, .004, .26), (1550, .0022, .10))]
def tepki(b, n):                                                           # bir egzoz kolunun tek darbeye verdiği ses
    t = np.arange(n) / SR; return sum(a * np.exp(-t / d) * np.sin(2 * np.pi * f * t) for f, d, a in BORU[b]) * np.clip(t / .0006, 0, 1)
def v8(devir, sn, gaz=1.0, patlak=0.0, dongu=False, tohum=8):              # devir: dakikadaki dönüş (sabit ya da eğri); gaz: 0..1 (sabit ya da eğri); patlak: gaz kesilince egzozdaki çıtırtı
    r = np.random.default_rng(tohum); n = int(SR * sn); ek = lambda e: np.full(n, float(e)) if np.isscalar(e) else np.interp(np.arange(n) / n, np.linspace(0, 1, len(e)), e)
    ph = np.cumsum(ek(devir) / 15) / SR; ph -= ph[0]; g = ek(gaz); son = int(round(ph[-1])) if dongu else int(ph[-1])
    x = [np.zeros(n), np.zeros(n)]; h = np.zeros(n)                        # iki kolun darbeleri, gaz hışırtısının zarfı
    for i in range(son):
        k = np.searchsorted(ph, i) + r.normal(0, SR * .00035); j = int(k) % n; a = GUC[i % 8] * r.uniform(.86, 1.12) * (.45 + .55 * g[min(j, n - 1)]); u = k - np.floor(k)
        x[KOL[i % 8]][j] += a * (1 - u); x[KOL[i % 8]][(j + 1) % n] += a * u; h[j] += a
        if patlak and g[min(j, n - 1)] < .4 and r.random() < patlak: h[j] += 5; x[KOL[i % 8]][j] += 1.4
    F = lambda s: np.fft.rfft(s, n if dongu else 2 * n); G = lambda X: np.fft.irfft(X, n if dongu else 2 * n)[:n]
    s = sum(G(F(x[b]) * F(tepki(b, n))) for b in (0, 1)); t = np.arange(n) / SR; z = G(F(h) * F(np.exp(-t / .009) * np.clip(t / .001, 0, 1)))
    w = np.fft.rfftfreq(n, 1 / SR); W = np.fft.rfft(r.standard_normal(n)); hs = np.fft.irfft(W * (w > 160) / (1 + (w / 750) ** 4) ** .5, n); s = s / np.abs(s).max(); hs = hs / hs.std() * z / z.max()
    s = np.tanh(2.6 * (s + .10 * hs * (.4 + .6 * g))); X = np.fft.rfft(s); X *= (w / 48) ** 2 / (1 + (w / 48) ** 4) ** .5 / (1 + (w / 1900) ** 4) ** .5; return np.fft.irfft(X, n)
