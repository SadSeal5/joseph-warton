// Asistanın Turu filmini üretir: node tools/build_tur.mjs   (tanımı tools/build.mjs içinde)
process.argv.splice(2, Infinity, 'tur.html');
await import('./build.mjs');
