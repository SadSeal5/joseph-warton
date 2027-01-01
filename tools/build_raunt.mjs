// Son Raunt: node tools/build_raunt.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_raunt.py)
process.argv.splice(2, Infinity, 'raunt.html');
await import('./build.mjs');
