#!/usr/bin/env python3
"""İnternet ses sistemi: bir filmin sesler.json listesindeki kayıtları indirir, keser, ayarlar ve src/<film>/sesler.js içine gömer.

  python3 tools/internet_ses.py nanites            # indirilenler ~/.cache/jw-sesler içinde saklanır, ikinci çalışmada ağ gerekmez
  python3 tools/internet_ses.py nanites --yenile   # baştan indir

sesler.json: { "ad": "NN_NET", "sesler": { "<anahtar>": { ... } } }
  url, sayfa, eser, yazar, lisans      kaynak; lisans LISANS içindekilerden biri olmalı, CC BY olanın künyesi sayfanın altına kendiliğinden yazılır (tools/build.mjs :: kunye)
  bas, sure                            kaynaktan alınan aralık (saniye); yazılmazsa tamamı
  hiz                                  çalma hızı, perdeyle birlikte (0.5 = yarı hız, bir oktav kalın)
  alt, ust                             bu Hz'in üstünü / altını kısar (alt: lowpass, ust: highpass); tiz kayıtlar için alt kullanılır
  gir, cik                             açılma ve kapanma süresi (saniye)
  db                                   tepe (kısa efekt) ya da muzik: true ise ortalama (RMS) düzeyi; varsayılan -2 / -15
  muzik                                true: 96 kbit, ortalamaya göre ayar; yoksa 64 kbit tek kanal

Kendi sesin: sesler/ozel/<film>/<anahtar>.(mp3|ogg|wav|m4a|flac) varsa internetteki kayıt yerine o kullanılır; aynı bas/sure/hiz uygulanmaz, dosya olduğu gibi girer.
Klasör depoya gönderilmez, ama derlenen sayfanın içine girer: telifli bir kaydı koyup sayfayı yayımlamak onu yayımlamaktır."""
import base64, hashlib, json, math, os, subprocess, sys, time, urllib.request
from array import array
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ONBELLEK = os.path.expanduser('~/.cache/jw-sesler')
LISANS = {'CC0', 'CC BY 4.0', 'CC BY 3.0', 'Kamu malı'}                     # NC / ND / lisansı belirsiz kayıt alınmaz


def indir(url, yenile):
    os.makedirs(ONBELLEK, exist_ok=True); yol = os.path.join(ONBELLEK, hashlib.sha1(url.encode()).hexdigest()[:16] + os.path.splitext(url)[1][:5])
    if os.path.exists(yol) and os.path.getsize(yol) and not yenile: return yol
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60) as r: veri = r.read()
            with open(yol, 'wb') as f: f.write(veri)
            time.sleep(0.5); return yol
        except Exception as e:
            if i == 3: sys.exit(f'indirilemedi: {url}\n  {e}')
            time.sleep(3 * 2 ** i)


def ff(*a, giris=None): return subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], input=giris, capture_output=True, check=True).stdout


def isle(yol, s, ozel):
    SR, kes, suz = 44100, [], []
    if not ozel:
        if 'bas' in s: kes += ['-ss', str(s['bas'])]
        if 'sure' in s: kes += ['-t', str(s['sure'])]
        if 'hiz' in s: suz += [f'aresample={SR}', f'asetrate={round(SR * s["hiz"])}', f'aresample={SR}']
        if 'alt' in s: suz += [f'lowpass=f={s["alt"]}'] * 2
        if 'ust' in s: suz.append(f'highpass=f={s["ust"]}')
    x = array('f'); x.frombytes(ff(*kes, '-i', yol, *(['-af', ','.join(suz)] if suz else []), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-')); n = len(x)
    if not n: sys.exit(f'boş ses: {yol}')
    for sn, uc in ((s.get('gir', 0.004), 0), (s.get('cik', 0.02), 1)):
        k = min(n, int(sn * SR))
        for i in range(k): j = n - 1 - i if uc else i; x[j] *= i / k
    tepe = max(map(abs, x)); rms = math.sqrt(sum(v * v for v in x) / n); hedef = 10 ** (s.get('db', -15 if s.get('muzik') else -2) / 20)
    g = hedef / rms if s.get('muzik') else hedef / tepe
    af = f'volume={g:.5f}' + (',alimiter=limit=0.89:level=false:attack=3:release=60' if g * tepe > 0.89 else '')
    return ff('-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', af, '-ac', '1', '-b:a', '96k' if s.get('muzik') else '64k', '-f', 'mp3', '-', giris=x.tobytes()), n / SR


def main():
    film = next((a for a in sys.argv[1:] if not a.startswith('-')), None) or sys.exit(__doc__); d = os.path.join(KOK, 'src', film)
    with open(os.path.join(d, 'sesler.json'), encoding='utf8') as f: L = json.load(f)
    cikti = {}; ozel_d = os.path.join(KOK, 'sesler', 'ozel', film)
    for k, s in L['sesler'].items():
        if s['lisans'] not in LISANS: sys.exit(f'{k}: "{s["lisans"]}" lisansı kabul edilmez ({", ".join(sorted(LISANS))})')
        oz = next((p for u in ('mp3', 'ogg', 'wav', 'm4a', 'flac') if os.path.exists(p := os.path.join(ozel_d, f'{k}.{u}'))), None)
        b, sure = isle(oz or indir(s['url'], '--yenile' in sys.argv), s, bool(oz)); cikti[k] = base64.b64encode(b).decode(); print(f'{k:10} {sure:6.2f} sn {len(b) // 1024:5} KB  {"KENDİ SESİN " + os.path.basename(oz) if oz else s["eser"] + " / " + s["yazar"] + " / " + s["lisans"]}')
    yol = os.path.join(d, 'sesler.js')
    with open(yol, 'w', encoding='utf8') as f: f.write("'use strict';\n// tools/internet_ses.py üretir; kaynaklar ve lisanslar: sesler.json\nconst " + L['ad'] + ' = ' + json.dumps(cikti, separators=(',', ':')) + ';\n')
    print(os.path.relpath(yol, KOK), os.path.getsize(yol) // 1024, 'KB')


if __name__ == '__main__': main()
