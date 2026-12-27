// Tokyo Kargo filmini üretir: node tools/build_tokyo.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_tokyo.py)
process.argv.splice(2, Infinity, 'tokyo.html');
await import('./build.mjs');
