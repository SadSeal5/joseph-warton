// Tek Tanık: node tools/build_tanik.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_tanik.py)
process.argv.splice(2, Infinity, 'tanik.html');
await import('./build.mjs');
