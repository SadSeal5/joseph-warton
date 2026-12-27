// Küratör filminin kitap çığını gerçek katı cisim fiziğiyle hesaplar ve src/kurator/fizik.js'e yazar.
// 498 kitabın her biri ayrı bir kutudur; yıkıldıktan sonra her biri kendi yerinde, tek başına durur.
// Kullanım: npm i --prefix <geçici klasör> @dimforge/rapier3d-compat && node tools/bake_kitap.mjs <geçici klasör>
import { writeFileSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { createRequire } from 'node:module';
const RAPIER = createRequire(new URL('file://' + process.argv[2] + '/x.js'))('@dimforge/rapier3d-compat');
await RAPIER.init();

const N = 498, BW = 0.30, BH = 0.078, BL = 0.40, CX = 73.0, CZ = 98.68;        // film.js ile aynı ölçüler
const VX = +(process.env.VX || 2.6), SP = +(process.env.SP || 2.3), FR = +(process.env.FR || 0.15);
const FPS = 24, SECS = 7.5, SUB = 5;
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123; return s - Math.floor(s); };

// Kule: kat kat daralan, her katı bir öncekine dik dizilmiş yığın
function tower(shrink) {
  const out = []; let lx = 2.45, lz = 1.75, layer = 0;
  while (out.length < N && layer < 80) {
    const rot = layer % 2, a = (rot ? BL : BW) + 0.012, b = (rot ? BW : BL) + 0.012;
    const nx = Math.max(1, Math.round(lx / a)), nz = Math.max(1, Math.round(lz / b));
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx && out.length < N; i++) {
      const id = out.length, yaw = rot * Math.PI / 2 + (hash(id, 3) - 0.5) * 0.05;
      out.push([CX + (i - (nx - 1) / 2) * a, BH / 2 + layer * (BH + 0.001), CZ + (j - (nz - 1) / 2) * b, 0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)]);
    }
    layer++; lx = Math.max(0.3, lx - shrink); lz = Math.max(0.3, lz - shrink * 0.72);
  }
  return { out, layer, last: lx };
}
let best = null;
for (let s = 0.02; s < 0.12; s += 0.0005) { const t = tower(s); if (t.out.length === N && t.last > 0.42 && (!best || t.layer > best.layer)) best = t; }
const P0 = best.out, TOP = Math.max(...P0.map((p) => p[1])) + BH / 2;
console.log('kat', best.layer, 'yükseklik', TOP.toFixed(2));

// film.js lean() ile aynı eğilme
const lean = (y) => { const q = (y / 3) ** 2; return [0.20 * q, 0.26 * q]; };
const w = new RAPIER.World({ x: 0, y: -7.2, z: 0 }); w.timestep = 1 / (FPS * SUB);
const box = (x, y, z, hx, hy, hz, f = 0.7) => w.createCollider(RAPIER.ColliderDesc.cuboid(hx, hy, hz).setTranslation(x, y, z).setFriction(f));
box(73.5, -0.5, 99, 8, 0.5, 6, 0.75);                                          // zemin
box(73.5, 1.5, 96.9, 8, 2, 0.1); box(69.9, 1.5, 99, 0.1, 2, 4); box(77.0, 1.5, 99, 0.1, 2, 4); box(73.5, 1.5, 101.1, 8, 2, 0.1);
box(76.0, 0.25, 97.5, 1.0, 0.25, 0.5);                                         // bekleme masaları
for (const [x, z] of [[75.1, 99.75], [74.2, 100.5], [70.9, 99.7], [71.75, 100.45], [73.2, 100.55], [70.6, 98.6], [77.0, 98.6]]) box(x, 0.6, z, 0.18, 0.6, 0.05, 0.3); // karakterler
// CMO'nun alttan çektiği cilt (film.js GAP ile aynı seçim) çığda yoktur; kimse ona yaslanmasın
const GAP = P0.findIndex((p) => p[0] > 73.85 && p[2] > 99.2 && p[1] < 0.06);
const bodies = P0.map(([x, y, z, qx, qy, qz, qw], i) => {
  const [lx, lz] = lean(y), k = y / TOP;
  const pull = x > CX + 0.75 && z > CZ + 0.4 && y < 0.25;                       // CMO'nun çektiği köşe boşalır
  const b = w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x + lx, y, z + lz).setRotation({ x: qx, y: qy, z: qz, w: qw })
    // Kule üç dilime ayrılıp açılır: tepe öne ve sağa devrilir, gövde yanlara yayılır
    .setLinvel(VX * k * 0.9 + (pull ? 1.2 : 0) + (x - CX) * (0.5 + k) * SP + (hash(i, 5) - 0.5) * 1.4, 0.2 + hash(i, 4) * 0.5, VX * k * 0.7 + (z - CZ) * (0.5 + k) * SP + (hash(i, 6) - 0.5) * 1.2)
    .setAngvel({ x: (hash(i, 7) - 0.4) * 3 * k, y: (hash(i, 8) - 0.5) * 3 * k, z: -(hash(i, 9) - 0.4) * 3 * k }).setCcdEnabled(true).setLinearDamping(0.05).setAngularDamping(0.25));
  w.createCollider(RAPIER.ColliderDesc.cuboid(BW / 2, BH / 2, BL / 2).setFriction(FR).setRestitution(0.08).setDensity(1), b);
  if (i === GAP) b.setEnabled(false);
  return b;
});
const frames = [P0];
const snap = () => bodies.map((b) => { const t = b.translation(), q = b.rotation(); return [t.x, t.y, t.z, q.x, q.y, q.z, q.w]; });
frames.push(snap());
for (let f = 1; f < FPS * SECS; f++) {
  for (let s = 0; s < SUB; s++) w.step();
  frames.push(snap());
}
// Son yarım saniyedeki kalan hareket ve üst üste binme raporu
const A = frames.at(-1), B = frames.at(-13);
const mv = A.map((p, i) => Math.hypot(p[0] - B[i][0], p[1] - B[i][1], p[2] - B[i][2]));
console.log('hâlâ oynayan', mv.filter((d) => d > 0.004).length, 'en yüksek', Math.max(...A.map((p) => p[1])).toFixed(2), 'en alçak', Math.min(...A.map((p) => p[1])).toFixed(3), 'zeminde', A.filter((p) => p[1] < 0.06).length);
const xs = A.map((p) => p[0]), zs = A.map((p) => p[2]); console.log('x', Math.min(...xs).toFixed(2), Math.max(...xs).toFixed(2), 'z', Math.min(...zs).toFixed(2), Math.max(...zs).toFixed(2));

// İç içe geçme denetimi: her kitap çifti için ayıran eksen testi
const axes = ([, , , x, y, z, w]) => [[1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)], [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)], [2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]];
const H = [BW / 2, BH / 2, BL / 2], AX = A.map(axes), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
let deep = 0, over = 0;
for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
  const D = [0, 1, 2].map((c) => A[j][c] - A[i][c]); if (i === GAP || j === GAP || Math.hypot(...D) > 0.51) continue;
  let pen = 9;
  for (const n of [...AX[i], ...AX[j], ...AX[i].flatMap((a) => AX[j].map((b) => cross(a, b)))]) { const l = Math.hypot(...n); if (l < 0.05) continue; pen = Math.min(pen, ([0, 1, 2].reduce((s, c) => s + H[c] * (Math.abs(dot(AX[i][c], n)) + Math.abs(dot(AX[j][c], n))), 0) - Math.abs(dot(D, n))) / l); }
  deep = Math.max(deep, pen); if (pen > 0.01) over++;
}
console.log('en derin iç içe geçme', deep.toFixed(4), '| 0.01 karodan fazla geçen çift', over);

// Paketle: bileşen → kitap → kare; zamanda fark al, bayt düzlemlerine ayır, sıkıştır
const FN = frames.length, L = N * 7 * FN, hi = new Uint8Array(L), lo = new Uint8Array(L); let o = 0;
for (let c = 0; c < 7; c++) for (let i = 0; i < N; i++) {
  let prev = 0, sg = 1, last = null;
  for (let f = 0; f < FN; f++) {
    const p = frames[f][i];
    if (c > 2) { if (last && last[3] * p[3] + last[4] * p[4] + last[5] * p[5] + last[6] * p[6] < 0) sg = -sg; last = p; }
    const v = Math.round(c === 0 ? (p[0] - 73) * 4000 : c === 1 ? p[1] * 4000 : c === 2 ? (p[2] - 99) * 4000 : p[c] * sg * 16000);
    const d = (v - prev) & 0xffff; prev = v; hi[o] = d >> 8; lo[o++] = d & 255;
  }
}
const z = deflateRawSync(Buffer.concat([hi, lo]), { level: 9 }).toString('base64');
writeFileSync(new URL('../src/kurator/fizik.js', import.meta.url), `const KITAP = {"n":${N},"frames":${FN},"fps":${FPS},"top":${TOP.toFixed(3)},"z":"${z}"};\n`);
console.log('fizik.js', Math.round(z.length / 1024), 'KB');
