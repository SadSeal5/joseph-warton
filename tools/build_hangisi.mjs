// Hangisi Kaptan?: node tools/build_hangisi.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_hangisi.py)
process.argv.splice(2, Infinity, 'hangisi.html');
await import('./build.mjs');
