// Ölüler Kanalı: node tools/build_olu.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_olu.py, internet sesleri: tools/internet_ses.py olu)
process.argv.splice(2, Infinity, 'olu.html');
await import('./build.mjs');
