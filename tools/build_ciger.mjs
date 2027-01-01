// Kaçak Ciğer: node tools/build_ciger.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_ciger.py)
process.argv.splice(2, Infinity, 'ciger.html');
await import('./build.mjs');
