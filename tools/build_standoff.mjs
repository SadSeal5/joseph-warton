// Kimse Kıpırdamasın: node tools/build_standoff.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_standoff.py)
process.argv.splice(2, Infinity, 'standoff.html');
await import('./build.mjs');
