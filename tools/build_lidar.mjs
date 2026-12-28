// Lidar: node tools/build_lidar.mjs   (tanımı tools/build.mjs içinde; sprite ve sesler: tools/extract_lidar.py)
process.argv.splice(2, Infinity, 'lidar.html');
await import('./build.mjs');
