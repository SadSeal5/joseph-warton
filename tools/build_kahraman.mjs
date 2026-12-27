// Bizi Joseph Warton Kurtardı filmini üretir: node tools/build_kahraman.mjs   (tanımı tools/build.mjs içinde)
process.argv.splice(2, Infinity, 'kahraman.html');
await import('./build.mjs');
