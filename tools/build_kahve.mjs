// Kahve Makinesi filmini üretir: node tools/build_kahve.mjs   (tanımı tools/build.mjs içinde)
process.argv.splice(2, Infinity, 'kahve.html');
await import('./build.mjs');
