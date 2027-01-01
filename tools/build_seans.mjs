// Seans: node tools/build_seans.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_seans.py)
process.argv.splice(2, Infinity, 'seans.html');
await import('./build.mjs');
