// Perde: node tools/build_perde.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_dava.py)
process.argv.splice(2, Infinity, 'perde.html');
await import('./build.mjs');
