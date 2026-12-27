// Fener: node tools/build_fener.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_dava.py)
process.argv.splice(2, Infinity, 'fener.html');
await import('./build.mjs');
