// Küratör ve Medbay filmini üretir: node tools/build_kurator.mjs   (tanımı tools/build.mjs içinde)
process.argv.splice(2, Infinity, 'kurator.html');
await import('./build.mjs');
