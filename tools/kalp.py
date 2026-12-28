"""Kalp atışı: oyunun effects/singlebeat.ogg kaydı. Kaydın gücünün %95'i 120 Hz'in altındadır; telefon ve dizüstü hoparlörü onu hiç çalamaz.
Baştaki boşluk atılır ve vuruş doyurularak 100-500 Hz'de üst sesler kazandırılır; böylece her hoparlörde "güm-güm" duyulur. numpy ve ffmpeg ister."""
import base64, os, subprocess
import numpy as np
SR = 44100
def kalp(R):
    f = os.path.join(R, 'sound/effects/singlebeat.ogg')
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], check=True, capture_output=True).stdout, '<f4')
    a = a / abs(a).max(); i = np.argmax(abs(a) > .12); a = a[max(0, i - 300):][:int(.62 * SR)]
    w = np.convolve(abs(a), np.ones(1200) / 1200, 'same'); a = a * np.clip((w - .035) / .06, 0, 1)          # vuruşların arasındaki uğultu sussun
    d = np.tanh(7 * a + 1.1) - np.tanh(1.1); F = np.fft.rfft(d); q = np.fft.rfftfreq(len(d), 1 / SR)
    d = np.fft.irfft(F * np.clip((q - 70) / 60, 0, 1) / (1 + (q / 520) ** 4), len(d))
    o = .55 * a / abs(a).max() + .75 * d / abs(d).max(); o[-1500:] *= np.linspace(1, 0, 1500); o *= .9 / abs(o).max()
    return base64.b64encode(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libvorbis', '-q:a', '4', '-f', 'ogg', '-'], input=o.astype('<f4').tobytes(), check=True, capture_output=True).stdout).decode()
