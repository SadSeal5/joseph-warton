// Yutak: node tools/build_yutak.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_yutak.py)
process.argv.splice(2, Infinity, 'yutak.html');
await import('./build.mjs');
