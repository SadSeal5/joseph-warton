#!/usr/bin/env python3
"""WebGL2 SS13 filmleri için ses denetim ve görselleştirme aracı.

Herhangi bir film HTML dosyasındaki (ör. kurator.html, vardiya.html):
1. Gömülü *_ASSETS.snd OGG dosyalarının tamamını Chromium Web Audio ile çözer;
   süre, örnekleme hızı, kanal, tepe (peak), RMS, DC ofset, kırpılma (clip),
   NaN ve sıfır-geçiş frekansını raporlar.
2. 'İzle' butonunu tetikleyip OfflineAudioContext.startRendering çıktısını
   gerçek bir WAV dosyasına kaydeder ve saniye saniye RMS/tepe/clip analizi yapar.
3. Pillow ile görsel rapor PNG'si üretir (dalga formu, saniyelik dB grafiği,
   SFX tepe & süre tablosu) — böylece agentlar ve geliştiriciler sesi görsel
   olarak da doğrulayabilir.

Kullanım:
    python3 tools/audio_audit.py kurator.html [out_prefix]
"""
import base64
import json
import math
import os
import struct
import sys
import wave
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

HTML_ARG = sys.argv[1] if len(sys.argv) > 1 else 'kurator.html'
OUT_PREFIX = sys.argv[2] if len(sys.argv) > 2 else '/tmp/audio_audit'
HTML_PATH = os.path.abspath(HTML_ARG)


def db(val):
    return -96.0 if val <= 1e-5 else 20.0 * math.log10(val)


def write_wav_f32_to_i16(path, sr, ch_arrays):
    n_ch = len(ch_arrays)
    n_frames = len(ch_arrays[0])
    with wave.open(path, 'wb') as wf:
        wf.setnchannels(n_ch)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        frames = bytearray()
        for i in range(n_frames):
            for ch in range(n_ch):
                v = max(-1.0, min(1.0, ch_arrays[ch][i]))
                frames += struct.pack('<h', int(round(v * 32767)))
        wf.writeframes(frames)


def draw_report_png(png_path, title, sfx_rows, sec_stats, mix_peak, mix_clips, total_dur):
    W, H = 1400, 920
    im = Image.new('RGB', (W, H), (11, 11, 18))
    d = ImageDraw.Draw(im)

    # Başlık
    d.rectangle([0, 0, W, 56], fill=(22, 18, 30))
    d.rectangle([0, 0, 8, 56], fill=(224, 38, 43))
    d.text((22, 12), f"AUDIO AUDIT: {title}", fill=(255, 255, 255))
    status = "PASS (temiz)" if mix_clips == 0 and mix_peak <= 0.99 else f"SORUNLU (peak={mix_peak:.3f}, clips={mix_clips})"
    scol = (110, 235, 145) if mix_clips == 0 and mix_peak <= 0.99 else (255, 95, 95)
    d.text((22, 32), f"Sure: {total_dur:.1f}s   Mix Peak: {mix_peak:.3f} ({db(mix_peak):.1f} dBFS)   Clips: {mix_clips}   Durum: {status}", fill=scol)

    # 1) Dalga formu & saniyelik tepe/RMS grafiği
    px0, py0, pw, ph = 56, 86, W - 96, 250
    d.rectangle([px0, py0, px0 + pw, py0 + ph], fill=(18, 18, 28), outline=(55, 50, 72))
    d.text((px0, py0 - 18), "MIX Saniyelik Tepe (mavi) / RMS (yesil) / Clipping (kirmizi)  [-48 dB .. +3 dB]", fill=(210, 205, 220))

    def y_db(val_db):
        # +3 dB ust, -48 dB alt
        frac = (val_db - (-48.0)) / (3.0 - (-48.0))
        frac = max(0.0, min(1.0, frac))
        return py0 + ph - int(frac * (ph - 8)) - 4

    for mark in (0, -6, -12, -24, -36):
        yy = y_db(mark)
        col = (210, 55, 55) if mark == 0 else (48, 46, 62)
        d.line([px0, yy, px0 + pw, yy], fill=col, width=1)
        d.text((px0 - 44, yy - 6), f"{mark:3d}dB", fill=(170, 165, 185))

    n_sec = max(1, len(sec_stats))
    bw = max(2, pw / n_sec)
    for i, st in enumerate(sec_stats):
        x1 = int(px0 + i * bw)
        x2 = int(px0 + (i + 1) * bw) - 1
        if x2 < x1:
            x2 = x1
        pk_y = y_db(db(st['peak']))
        rm_y = y_db(db(st['rms']))
        pk_col = (255, 70, 70) if st['clips'] > 0 or st['peak'] >= 0.99 else (95, 165, 255)
        d.rectangle([x1, pk_y, x2, py0 + ph - 2], fill=pk_col)
        d.rectangle([x1, rm_y, x2, py0 + ph - 2], fill=(75, 205, 130))
        if i % 5 == 0:
            d.text((x1, py0 + ph + 4), f"{i}s", fill=(150, 145, 165))

    # 2) Gömülü SFX tablosu & tepe çubukları
    ty0 = 376
    d.text((56, ty0 - 20), f"Gomulu SFX Denetimi ({len(sfx_rows)} dosya)", fill=(210, 205, 220))
    row_h = min(21, max(13, (H - ty0 - 24) // max(1, len(sfx_rows))))
    for idx, r in enumerate(sfx_rows):
        ry = ty0 + idx * row_h
        if ry + row_h > H - 8:
            break
        if idx % 2 == 0:
            d.rectangle([48, ry, W - 40, ry + row_h - 1], fill=(17, 17, 26))
        if not r['ok']:
            d.text((56, ry + 2), f"{r['k']:12s}  HATA: {r['err'][:60]}", fill=(255, 80, 80))
            continue
        flags = []
        if r['clips'] > 0:
            flags.append(f"CLIP:{r['clips']}")
        if r['dur'] > 4.0:
            flags.append("UZUN")
        if r['peak'] < 0.12:
            flags.append("COK_KISIK")
        if r['peak'] >= 0.98:
            flags.append("TEPE")
        if r['nans'] > 0:
            flags.append("NAN")
        flag_str = " ".join(flags)
        tcol = (255, 100, 100) if ('CLIP' in flag_str or 'NAN' in flag_str) else ((255, 205, 95) if flags else (215, 225, 235))
        d.text((56, ry + 1), f"{r['k']:12s}  dur={r['dur']:5.2f}s  ch={r['ch']}  pk={r['peak']:.3f}  rms={r['rms']:.3f}  zc={r['zcHz']:4d}Hz  {flag_str}", fill=tcol)

        # Sağda peak çubuğu (0..1.35)
        bx0, bxw = 780, 520
        d.rectangle([bx0, ry + 3, bx0 + bxw, ry + row_h - 4], fill=(30, 28, 42))
        unity_x = bx0 + int(bxw * (1.0 / 1.35))
        d.line([unity_x, ry + 1, unity_x, ry + row_h - 2], fill=(220, 75, 75), width=1)
        val_w = int(bxw * min(1.35, r['peak']) / 1.35)
        bcol = (255, 72, 72) if r['peak'] >= 0.99 or r['clips'] > 0 else ((255, 200, 90) if r['peak'] < 0.12 or r['dur'] > 4.0 else (90, 210, 140))
        d.rectangle([bx0, ry + 3, bx0 + val_w, ry + row_h - 4], fill=bcol)

    im.save(png_path)


def main():
    url = 'file://' + HTML_PATH
    with sync_playwright() as p:
        browser = p.chromium.launch(args=[
            '--use-gl=angle',
            '--use-angle=swiftshader',
            '--enable-unsafe-swiftshader',
            '--ignore-gpu-blocklist',
            '--autoplay-policy=no-user-gesture-required',
        ])
        page = browser.new_page(viewport={'width': 1280, 'height': 720})
        page.add_init_script("""
        window.__CAPTURED_MIX = null;
        const origStart = OfflineAudioContext.prototype.startRendering;
        OfflineAudioContext.prototype.startRendering = function() {
          const isMain = this.length > this.sampleRate * 5;
          return origStart.call(this).then(buf => {
            if (isMain && !window.__CAPTURED_MIX) {
              const sr = buf.sampleRate;
              const n = buf.length;
              const nCh = buf.numberOfChannels;
              const dur = n / sr;
              const secs = Math.ceil(dur);
              const secStats = [];
              let mixPeak = 0, mixClips = 0, sumSqAll = 0, nAll = 0, mixNans = 0;
              for (let s = 0; s < secs; s++) {
                const i0 = Math.floor(s * sr);
                const i1 = Math.min(n, Math.floor((s + 1) * sr));
                let pk = 0, sumSq = 0, cnt = 0, cl = 0;
                for (let ch = 0; ch < nCh; ch++) {
                  const d = buf.getChannelData(ch);
                  for (let i = i0; i < i1; i++) {
                    const v = d[i];
                    if (!Number.isFinite(v)) { mixNans++; continue; }
                    const av = Math.abs(v);
                    if (av > pk) pk = av;
                    if (av > mixPeak) mixPeak = av;
                    if (av >= 0.999) { cl++; mixClips++; }
                    sumSq += v * v; sumSqAll += v * v; cnt++; nAll++;
                  }
                }
                secStats.push({ s, peak: +pk.toFixed(4), rms: +Math.sqrt(sumSq / Math.max(1, cnt)).toFixed(4), clips: cl });
              }
              // Downsample/pack as 16-bit PCM WAV base64 (or keep raw 22.05kHz to transfer fast)
              const step = 2; // 22050 Hz for fast WAV write
              const outLen = Math.floor(n / step);
              const pcm = new Int16Array(outLen * nCh);
              for (let i = 0; i < outLen; i++) {
                for (let ch = 0; ch < nCh; ch++) {
                  const v = Math.max(-1, Math.min(1, buf.getChannelData(ch)[i * step]));
                  pcm[i * nCh + ch] = Math.round(v * 32767);
                }
              }
              // Base64 encode in chunks
              const bytes = new Uint8Array(pcm.buffer);
              let bin = '';
              for (let i = 0; i < bytes.length; i += 32768) {
                bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
              }
              window.__CAPTURED_MIX = {
                sr: Math.round(sr / step), ch: nCh, dur: +dur.toFixed(3),
                peak: +mixPeak.toFixed(4), rms: +Math.sqrt(sumSqAll / Math.max(1, nAll)).toFixed(4),
                clips: mixClips, nans: mixNans, secStats, pcmB64: btoa(bin),
              };
            }
            return buf;
          });
        };
        """)

        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(url, wait_until='load')
        page.wait_for_function('window.FILM_READY === true', timeout=30000)

        # 1) Tüm gömülü SFX varlıklarını denetle
        sfx_rows = page.evaluate("""async () => {
          const pack = window.KUR_ASSETS || window.VARDIYA_ASSETS || window.FILM_ASSETS ||
                       (typeof KUR_ASSETS !== 'undefined' ? KUR_ASSETS : null) ||
                       (typeof VARDIYA_ASSETS !== 'undefined' ? VARDIYA_ASSETS : null) ||
                       (typeof FILM_ASSETS !== 'undefined' ? FILM_ASSETS : null);
          if (!pack || !pack.snd) return [];
          const ac = new OfflineAudioContext(2, 44100, 44100);
          const out = [];
          for (const [k, b64] of Object.entries(pack.snd)) {
            try {
              const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;
              const buf = await ac.decodeAudioData(bin);
              let peak = 0, sumSq = 0, n = 0, clips = 0, dc = 0, nans = 0;
              for (let ch = 0; ch < buf.numberOfChannels; ch++) {
                const d = buf.getChannelData(ch);
                for (let i = 0; i < d.length; i++) {
                  const v = d[i];
                  if (!Number.isFinite(v)) { nans++; continue; }
                  const av = Math.abs(v);
                  if (av > peak) peak = av;
                  if (av >= 0.999) clips++;
                  sumSq += v * v; dc += v; n++;
                }
              }
              const d0 = buf.getChannelData(0);
              let zc = 0;
              for (let i = 1; i < d0.length; i++) if ((d0[i-1] < 0 && d0[i] >= 0) || (d0[i-1] >= 0 && d0[i] < 0)) zc++;
              out.push({
                k, ok: true, sr: buf.sampleRate, ch: buf.numberOfChannels,
                dur: +buf.duration.toFixed(3), peak: +peak.toFixed(4),
                rms: +Math.sqrt(sumSq / Math.max(1, n)).toFixed(4),
                dc: +(dc / Math.max(1, n)).toFixed(5), clips, nans,
                zcHz: Math.round(zc / (2 * Math.max(0.001, buf.duration))),
              });
            } catch (e) {
              out.push({ k, ok: false, err: String(e) });
            }
          }
          return out;
        }""")

        # 2) Filmin ses motorunu başlatıp OfflineAudioContext mix'ini yakala
        page.click('#start')
        page.wait_for_function('window.__CAPTURED_MIX !== null', timeout=60000)
        mix = page.evaluate('window.__CAPTURED_MIX')
        browser.close()

    # WAV kaydet
    wav_path = OUT_PREFIX + '.wav'
    raw_pcm = base64.b64decode(mix['pcmB64'])
    with wave.open(wav_path, 'wb') as wf:
        wf.setnchannels(mix['ch'])
        wf.setsampwidth(2)
        wf.setframerate(mix['sr'])
        wf.writeframes(raw_pcm)

    png_path = OUT_PREFIX + '.png'
    draw_report_png(png_path, os.path.basename(HTML_PATH), sfx_rows, mix['secStats'], mix['peak'], mix['clips'], mix['dur'])

    # Konsol raporu
    print(f"=== AUDIO AUDIT: {os.path.basename(HTML_PATH)} ===")
    print(f"WAV: {wav_path} ({mix['dur']}s, {mix['sr']}Hz, {mix['ch']}ch)")
    print(f"PNG: {png_path}")
    print(f"MIX peak={mix['peak']:.4f} ({db(mix['peak']):.1f} dBFS)  rms={mix['rms']:.4f} ({db(mix['rms']):.1f} dBFS)  clips={mix['clips']}  nans={mix['nans']}")
    if errors:
        print("PAGE ERRORS:", errors)
    bad_secs = [s for s in mix['secStats'] if s['clips'] > 0 or s['peak'] >= 0.99]
    if bad_secs:
        print("CLIPPING SECONDS:", [(s['s'], s['peak'], s['clips']) for s in bad_secs])
    quiet_secs = [s['s'] for s in mix['secStats'] if s['rms'] < 0.004]
    if quiet_secs:
        print("QUIET SECONDS:", quiet_secs)
    print("\nSFX issues:")
    any_issue = False
    for r in sfx_rows:
        if not r['ok']:
            print(f"  FAIL {r['k']}: {r['err']}"); any_issue = True
        elif r['clips'] > 0 or r['dur'] > 4.0 or r['peak'] < 0.12 or r['peak'] >= 0.98 or r['nans'] > 0:
            print(f"  WARN {r['k']:10s} dur={r['dur']:.3f}s peak={r['peak']:.4f} rms={r['rms']:.4f} clips={r['clips']} zc={r['zcHz']}Hz")
            any_issue = True
    if not any_issue:
        print("  (none)")


if __name__ == '__main__':
    main()
