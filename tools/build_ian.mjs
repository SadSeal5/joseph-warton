// Kaptan Ian: node tools/build_ian.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_ian.py)
process.argv.splice(2, Infinity, 'ian.html');
await import('./build.mjs');
