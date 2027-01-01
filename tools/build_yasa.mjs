// Yasa 2: node tools/build_yasa.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_yasa.py)
process.argv.splice(2, Infinity, 'yasa.html');
await import('./build.mjs');
