// Kişisel Değil: node tools/build_kisisel.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_kisisel.py)
process.argv.splice(2, Infinity, 'kisisel.html');
await import('./build.mjs');
