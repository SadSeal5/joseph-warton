// Baba: node tools/build_baba.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_baba.py)
process.argv.splice(2, Infinity, 'baba.html');
await import('./build.mjs');
