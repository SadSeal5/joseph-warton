"""Ian'ın havlaması: oyunun ses klasöründe köpek için yalnız hırlama vardır, havlama yoktur. Kısa bir gırtlak dürtüsü (inen perde + nefes) üç ağız rezonansından geçirilir. numpy ve ffmpeg ister."""
import base64, subprocess
import numpy as np
SR = 44100
def hav(perde=1.0, sure=.2, seed=3):
    n = int((sure + .12) * SR); t = np.arange(n) / SR; u = np.clip(t / sure, 0, 1); r = np.random.default_rng(seed)
    f0 = perde * (330 + 330 * np.sin(np.pi * np.clip(u * 1.25 + .12, 0, 1)) ** 1.3) * (1 + .025 * np.sin(2 * np.pi * 63 * t)); ph = np.cumsum(f0) / SR
    k = 2 * (ph % 1) - 1; k = np.tanh(2.2 * k) + .55 * r.standard_normal(n) * (.35 + np.exp(-t / .025))
    F = np.fft.rfft(k); q = np.fft.rfftfreq(n, 1 / SR); H = .05 + sum(a / (1 + ((q - c * perde ** .4) / b) ** 2) for c, b, a in ((760, 190, 1.0), (1500, 260, .75), (2900, 520, .3)))
    k = np.fft.irfft(F * H * np.clip((q - 120) / 160, 0, 1), n)
    z = np.clip(t / .012, 0, 1) * np.where(t < sure * .45, 1, np.exp(-(t - sure * .45) / (sure * .2))); o = np.tanh(2.4 * k * z / abs(k).max())
    o[-600:] *= np.linspace(1, 0, 600); o *= .92 / abs(o).max()
    return base64.b64encode(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libvorbis', '-q:a', '4', '-f', 'ogg', '-'], input=o.astype('<f4').tobytes(), check=True, capture_output=True).stdout).decode()
