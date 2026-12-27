// Mekik Çağrıldı filmini üretir: node tools/build_mekik.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_tur.py)
process.argv.splice(2, Infinity, 'mekik.html');
await import('./build.mjs');
