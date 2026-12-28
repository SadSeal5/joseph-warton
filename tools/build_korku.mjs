// Korku: node tools/build_korku.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_korku.py)
process.argv.splice(2, Infinity, 'korku.html');
await import('./build.mjs');
