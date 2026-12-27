// Sorgu (yönlü ışık denemesi): node tools/build_sorgu.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_sorgu.py)
process.argv.splice(2, Infinity, 'sorgu.html');
await import('./build.mjs');
