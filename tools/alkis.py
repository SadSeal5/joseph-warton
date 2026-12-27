"""Kalabalık alkışı: oyunun clap1..4 kayıtlarından tek tek vuruşlar kesip herkesin kendi temposunda çırptığı, dikişsiz dönen 6 saniyelik kayıt üretir.
Kayıtları olduğu gibi üst üste bindirmek (her birinde 6-8 vuruş var) patlama gibi duyuluyordu. numpy ve ffmpeg ister."""
import os, random, subprocess
import numpy as np
SR = 44100
def oku(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], check=True, capture_output=True).stdout, '<f4')
def alkis(ses_klasoru, kisi=60, sure=6.0, tohum=7):
    rnd = random.Random(tohum); K = [oku(os.path.join(ses_klasoru, 'mobs/humanoids/human/clap', f'clap{i}.ogg')) for i in range(1, 5)]
    VURUS = [(0, .4), (0, .82), (0, 1.28), (1, .33), (1, .57), (1, .84), (2, .31), (2, .81), (2, 1.32), (3, .55), (3, 1.19), (3, 1.76)]
    n = int(sure * SR); L = int(.1 * SR); out = np.zeros((2, n))
    for p in range(kisi):
        k, at = VURUS[p % len(VURUS)]; hiz = .86 + rnd.random() * .3; uzak = rnd.random(); pan = .15 + rnd.random() * .7
        w = np.interp((at - .015) * SR + np.arange(L) * hiz, np.arange(len(K[k])), K[k])
        f = np.fft.rfft(w, 2 * L); fr = np.fft.rfftfreq(2 * L, 1 / SR); f *= 1 / np.sqrt(1 + (fr / (7500 - 5000 * uzak)) ** 4) * (fr / 480) ** 2 / np.sqrt(1 + (fr / 480) ** 4)   # uzaktaki daha boğuk; gümbürtü süzülür
        w = np.fft.irfft(f)[:L] * np.minimum(1, np.arange(L) / 50) * np.linspace(1, 0, L); w *= (1 - .5 * uzak) / np.abs(w).max()
        vurus = max(1, round(sure * (2.8 + rnd.random() * 1.6))); ara = sure / vurus; faz = rnd.random() * ara
        for i in range(vurus):
            j = (int((faz + (i + (rnd.random() - .5) * .28) * ara) * SR) + np.arange(L)) % n; v = .6 + rnd.random() * .4
            out[0, j] += w * v * np.cos(pan * np.pi / 2); out[1, j] += w * v * np.sin(pan * np.pi / 2)
    out = np.tanh(out / np.sqrt((out ** 2).mean()) / 3)
    yanki = np.random.default_rng(3).standard_normal((2, int(.6 * SR))) * np.exp(-np.arange(int(.6 * SR)) / SR * 8)      # kısa salon yankısı, dairesel: dikiş duyulmaz
    islak = np.fft.irfft(np.fft.rfft(out) * np.fft.rfft(yanki, n), n); out = out + islak * (.7 * out.std() / islak.std())
    out = np.tanh(out / out.std() / 3.2) * .8
    return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libvorbis', '-q:a', '4', '-f', 'ogg', '-'], input=out.T.astype('<f4').tobytes(), check=True, capture_output=True).stdout
