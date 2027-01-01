// Nanites: node tools/build_nanites.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_nanites.py)
process.argv.splice(2, Infinity, 'nanites.html');
await import('./build.mjs');
