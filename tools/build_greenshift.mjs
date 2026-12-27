// Greenshift filmini üretir: node tools/build_greenshift.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_greenshift.py)
process.argv.splice(2, Infinity, 'greenshift.html');
await import('./build.mjs');
