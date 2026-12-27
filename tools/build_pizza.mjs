// Son Pizza filmini üretir: node tools/build_pizza.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_pizza.py)
process.argv.splice(2, Infinity, 'pizza.html');
await import('./build.mjs');
