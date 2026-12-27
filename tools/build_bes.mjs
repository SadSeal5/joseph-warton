// Aynı Beş Dakika filmini üretir: node tools/build_bes.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_tur.py)
process.argv.splice(2, Infinity, 'bes.html');
await import('./build.mjs');
