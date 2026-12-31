// Vurgun (gizli film, yayımlanmaz; vurgun.html yalnız yerelde oluşur): node tools/build_vurgun.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_vurgun.py)
process.argv.splice(2, Infinity, 'vurgun.html');
await import('./build.mjs');
