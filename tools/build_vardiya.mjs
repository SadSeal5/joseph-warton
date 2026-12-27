// 11454. Vardiya filmini üretir: node tools/build_vardiya.mjs   (tanımı tools/build.mjs içinde)
process.argv.splice(2, Infinity, 'vardiya.html');
await import('./build.mjs');
