// Son Sipariş: node tools/build_siparis.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_siparis.py)
process.argv.splice(2, Infinity, 'siparis.html');
await import('./build.mjs');
