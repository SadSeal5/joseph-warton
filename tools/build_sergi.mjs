// Açılış Gecesi: node tools/build_sergi.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_sergi.py)
process.argv.splice(2, Infinity, 'sergi.html');
await import('./build.mjs');
