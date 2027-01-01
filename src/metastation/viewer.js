'use strict';
/* MetaStation — birebir harita: tavanlı 3D gezinti (birinci şahıs), 2.5D bakış ve üstten görünüş (joseph-warton sanat tarzı).
   WebGL2: 2.5D duvarlar + otomatik döşeme + cam pencereler + hava kilitleri + masalar +
   raycast gölgeli 979 gerçek istasyon ışıklı lightmap + bloom + uzay parallax. */
(async () => {
  const $ = (id) => document.getElementById(id);
  const cv = $('gl'), ov = $('ov'), g = ov.getContext('2d');
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  if (!gl) { $('loading').hidden = true; $('err').hidden = false; $('err').textContent = 'WebGL2 açılamadı.'; return; }

  const WH = 1.4, YS = 1.2, MW = META.w, MH = META.h;

  // --- yardımcı fonksiyonlar ---
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const hex3 = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];

  // --- sprite atlas & parallax yükle ---
  $('lmsg').textContent = 'Sprite atlası açılıyor…';
  const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
  const [atlasIm, glowIm, par1, par2, par3, parPl] = await Promise.all([
    loadImg(ASSETS.sheet), loadImg(ASSETS.glow),
    loadImg(ASSETS.par.layer1), loadImg(ASSETS.par.layer2),
    loadImg(ASSETS.par.layer3), loadImg(ASSETS.par.planet),
  ]);
  const AW = atlasIm.width, AH = atlasIm.height;
  const POS = ASSETS.pos;

  // --- solid (duvar) ızgarası & 4-bit komşuluk ---
  const wallMap = new Uint8Array(MW * MH);
  const winMap = new Uint8Array(MW * MH);
  const tableMap = new Uint8Array(MW * MH);
  const doorMap = new Uint8Array(MW * MH);
  const doorEW = new Uint8Array(MW * MH);
  const cabMap = new Uint8Array(MW * MH), dolapMap = new Uint8Array(MW * MH);
  for (const w of META.walls) wallMap[w[1] * MW + w[0]] = 1;
  for (const w of META.wins) winMap[w[1] * MW + w[0]] = 1 + w[2];
  for (const t of META.tables) tableMap[t[1] * MW + t[0]] = 1;
  for (const d of META.doors) { doorMap[d[1] * MW + d[0]] = 1; doorEW[d[1] * MW + d[0]] = d[3] ? 1 : 0; }
  for (const pr of META.props) { const bk = pr[11] || 0; if (bk === 7) dolapMap[pr[1] * MW + pr[0]] = 1; if (bk === 1 || bk === 2 || bk === 7) cabMap[pr[1] * MW + pr[0]] = bk; }
  const isWall = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && wallMap[z * MW + x] === 1;
  const isWin = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && winMap[z * MW + x] > 0;
  const isTable = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && tableMap[z * MW + x] === 1;
  const isDoor = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && doorMap[z * MW + x] === 1;
  const isDoorEW = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && doorEW[z * MW + x] === 1;
  const isCab = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && cabMap[z * MW + x] > 0;
  const isDolap = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && dolapMap[z * MW + x] === 1;
  const dolapUst = META.spr[META.walls[0][2]];
  const isSolidOcc = (x, z) => isWall(x, z);

  // --- ışıkları duvar-raycast gölgeli 2x çözünürlüklü lightmap'e fırınla ---
  $('lmsg').textContent = `${META.lights.length} istasyon ışığı hesaplanıyor…`;
  await new Promise((r) => setTimeout(r, 10));
  const LS = 2, LW = MW * LS, LH = MH * LS;
  const lmF = new Float32Array(LW * LH * 3);
  function rayClear(ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az;
    const n = Math.max(1, Math.min(28, Math.ceil(Math.hypot(dx, dz) * 2.5)));
    for (let i = 1; i < n; i++) {
      const fx = Math.floor(ax + dx * i / n), fz = Math.floor(az + dz * i / n);
      if (isSolidOcc(fx, fz)) return false;
    }
    return true;
  }
  for (const [lx, lz, , r, colHex, inten] of META.lights) {
    const [cr, cg, cb] = hex3(colHex);
    const x0 = Math.max(0, Math.floor((lx - r) * LS)), x1 = Math.min(LW - 1, Math.ceil((lx + r) * LS));
    const z0 = Math.max(0, Math.floor((lz - r) * LS)), z1 = Math.min(LH - 1, Math.ceil((lz + r) * LS));
    const r2 = r * r;
    for (let pz = z0; pz <= z1; pz++) {
      const wz = (pz + 0.5) / LS;
      const dz = wz - lz, dz2 = dz * dz;
      for (let px = x0; px <= x1; px++) {
        const wx = (px + 0.5) / LS;
        const dx = wx - lx, d2 = dx * dx + dz2;
        if (d2 >= r2) continue;
        let a = 1 - d2 / r2; a *= a * inten;
        if (a < 0.01) continue;
        if (!rayClear(wx, wz, lx, lz)) continue;
        const o = (pz * LW + px) * 3;
        lmF[o] += cr * a; lmF[o + 1] += cg * a; lmF[o + 2] += cb * a;
      }
    }
  }
  // Tone-map into RGBA8 texture (joseph-warton L/(1+max*0.28) -> pack with scale 0.5 so bright lights bloom!)
  const lmData = new Uint8Array(LW * LH * 4);
  for (let i = 0; i < LW * LH; i++) {
    const r = lmF[i * 3], gr = lmF[i * 3 + 1], b = lmF[i * 3 + 2];
    const m = Math.max(r, gr, b);
    const s = 1 / (1 + m * 0.28);
    lmData[i * 4] = Math.min(255, Math.round(r * s * 128));
    lmData[i * 4 + 1] = Math.min(255, Math.round(gr * s * 128));
    lmData[i * 4 + 2] = Math.min(255, Math.round(b * s * 128));
    lmData[i * 4 + 3] = 255;
  }

  // --- WebGL2 shaderlar (src/engine.js sanat tarzı korunarak) ---
  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = (v, f) => {
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f));
    ['aP', 'aUV', 'aN', 'aC', 'aE', 'aBill'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm); }
    return { p, u };
  };

  // aP: xyz (anchor for billboards), aUV: sprite px uv, aN: normal (bill=0,0,0), aC: rgba tint, aE: emissive boost, aBill: (localX, turnFactor)
  const world = prog(`
    in vec3 aP; in vec2 aUV; in vec3 aN; in vec4 aC; in float aE; in vec2 aBill;
    uniform mat4 uVP;
    uniform vec3 uCamRight;
    uniform float uYaw;
    out vec3 vP; out vec2 vUV; flat out vec3 vN; out vec4 vC; out float vE;
    void main(){
      vec3 pos = aP;
      if (aBill.y > 0.01) {
        // Smooth full 360-degree cylindrical turn around floor/wall-cleared anchor
        pos += uCamRight * aBill.x;
      }
      vP=pos; vUV=aUV; vN=aN; vC=aC; vE=aE; gl_Position=uVP*vec4(pos,1.);
    }`, `
    in vec3 vP; in vec2 vUV; flat in vec3 vN; in vec4 vC; in float vE;
    out vec4 o;
    uniform sampler2D uT, uG, uLM;
    uniform vec3 uAmb;
    uniform vec2 uMapSize;
    uniform int uMode;
    uniform float uLitMix;
    void main(){
      vec2 px = vUV, seam = floor(px + .5), w = max(fwidth(px), 1e-4);
      vec2 uv = (seam + clamp((px - seam) / w, -.5, .5)) / vec2(${AW}., ${AH}.);
      vec4 t = texture(uT, uv); float g = texture(uG, uv).r;
      if (uMode == 0 && t.a < .5) discard;
      if (t.a < .01) discard;
      vec3 alb = (t.rgb / max(t.a, .001)) * vC.rgb;
      vec3 P = (floor(vP * 32.) + .5) / 32.;
      vec2 lmUV = (P.xz + vN.xz * .28) / uMapSize;
      vec3 lm = texture(uLM, clamp(lmUV, 0., 1.)).rgb * 2.0;
      bool bill = dot(vN, vN) < .1;
      float dirShade = bill ? 1.0 : (vN.y > .5 ? 1.04 : (vN.z > .5 ? 0.90 : 0.76));
      vec3 L = mix(vec3(0.95), uAmb + lm * 0.88, uLitMix) * dirShade;
      L = L / (1.0 + max(max(L.r, L.g), L.b) * 0.22);
      vec3 c = alb * (L + vE);
      c = mix(c, alb * 1.18, g);
      if (uMode == 1) { o = vec4(c, t.a * vC.a); return; }
      o = vec4(c, g * .82);
    }`);

  const FSV = 'out vec2 v; void main(){ v=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(v*2.-1.,0.,1.); }';
  const space = prog(FSV, `
    in vec2 v; out vec4 o; uniform vec2 uR, uOff; uniform float uTime;
    uniform sampler2D uS1, uS2, uS3, uPl;
    vec4 lay(sampler2D t, vec2 q){ return texelFetch(t, ivec2(mod(floor(q),480.)), 0); }
    void main(){
      vec2 q=floor(vec2(v.x*300.*uR.x/uR.y,(1.-v.y)*300.)), d=vec2(uOff.x,-uOff.y);
      vec4 a=lay(uS1,q+d*3.+90.), b=lay(uS2,q+d*7.), c=lay(uS3,q+d*12.+200.);
      vec3 col=a.rgb*a.a*1.4+vec3(.012,.012,.03); float st=max(b.a*max(b.r,b.b),c.a*max(c.r,c.b));
      col+=(b.rgb*b.a*1.1+c.rgb*c.a*1.3)*(.8+.2*sin(uTime*2.+q.x*.7+q.y));
      vec2 p=q+floor(d*2.)-vec2(300.*uR.x/uR.y-330.,-120.); float g=min(st,1.)*.35;
      if(p.x>=0.&&p.y>=0.&&p.x<480.&&p.y<480.){ vec4 k=texelFetch(uPl,ivec2(p),0); col=mix(col,k.rgb,k.a); g=mix(g,.25*k.r,k.a); }
      o=vec4(col,g);
    }`);
  const blur = prog(FSV, `in vec2 v; out vec4 o; uniform sampler2D uT; uniform vec2 uD; uniform int uFirst;
    void main(){ if(uFirst==1){ vec4 s=vec4(0.); for(int y=0;y<2;y++)for(int x=0;x<2;x++){ vec4 t=texture(uT,v+(vec2(x,y)-.5)*uD); s.rgb+=t.rgb*t.a+max(t.rgb-.96,0.)*.5; } o=s*.25; return; }
      vec4 c=texture(uT,v)*.227; float w[4]=float[](.194,.121,.054,.016);
      for(int i=1;i<5;i++) c+=(texture(uT,v+uD*float(i))+texture(uT,v-uD*float(i)))*w[i-1]; o=c; }`);
  const comp = prog(FSV, `in vec2 v; out vec4 o; uniform sampler2D uT, uB, uB2;
    void main(){ vec3 c=texture(uT,v).rgb + texture(uB,v).rgb*.78 + texture(uB2,v).rgb*.68;
      vec2 q=v-.5; c*=1.-dot(q,q)*.5; o=vec4(c,1.); }`);

  // --- dokular ---
  const mkTex = (f) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, f); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; };
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const tCol = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, atlasIm);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const tGlow = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, glowIm);
  const tLM = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, LW, LH, 0, gl.RGBA, gl.UNSIGNED_BYTE, lmData);
  const tPar = [par1, par2, par3, parPl].map((im) => { const t = mkTex(gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); return t; });

  // --- geometri inşa (16x16 parçalı statik VBO) ---
  $('lmsg').textContent = '2.5D istasyon geometrisi kuruluyor…';
  await new Promise((r) => setTimeout(r, 10));

  const F = 15, ORD = [0, 1, 2, 0, 2, 3], ONE = [1, 1, 1];
  const CH = 16, CX = Math.ceil(MW / CH), CZ = Math.ceil(MH / CH);
  const chunkBuckets = Array.from({ length: CX * CZ }, () => [[], [], []]); // [opaque, alpha, tavan (yalnız 3D gezinti)]

  const getChunk = (x, z, m) => chunkBuckets[Math.floor(clamp(z, 0, MH - 1) / CH) * CX + Math.floor(clamp(x, 0, MW - 1) / CH)][m];
  const getPos = (sprName) => POS[sprName] || null;

  let kapiArr = null;                                                         // kapılar ayrı tamponda: 3D gezintide yaklaşınca açılır
  const kapiDizi = [[], []], kapiYer = [[], []];                              // [opak, cam]; yer: [x, z, ilk köşe]
  function pushQuad(m, name, p, o = {}) {
    const s = getPos(name); if (!s) return;
    const [sx, sy, sw, sh_] = s;
    const arr = kapiArr ? kapiArr[m] : getChunk(p[0][0], p[0][2], m);
    let [x0, y0, x1, y1] = o.crop || [0, 0, sw, sh_];
    if (o.flip) [x0, x1] = [x1, x0];
    const u = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    const n = o.n || [0, 0, 0], c = o.tint || ONE, a = o.a ?? 1, e = o.e || 0;
    const bill = o.bill || null;
    for (const k of ORD) {
      const P = p[k];
      const bx = bill ? bill[k] : 0, by = bill ? bill[4] : 0;
      arr.push(P[0], P[1], P[2], sx + u[k][0], sy + u[k][1], n[0], n[1], n[2], c[0], c[1], c[2], a, e, bx, by);
    }
  }
  const UP = [0, 1, 0], SOUTH = [0, 0, 1], NORTH = [0, 0, -1], EAST = [1, 0, 0], WEST = [-1, 0, 0];
  const flat = (m, n, x0, z0, x1, z1, y, o = {}) => pushQuad(m, n, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], { n: UP, ...o });
  const faceZ = (m, n, x0, x1, y0, y1, z, o = {}) => pushQuad(m, n, [[x0, y1, z], [x1, y1, z], [x1, y0, z], [x0, y0, z]], { n: SOUTH, ...o });
  const faceX = (m, n, z0, z1, y0, y1, x, norm, o = {}) => pushQuad(m, n, [[x, y1, z0], [x, y1, z1], [x, y0, z1], [x, y0, z0]], { n: norm, ...o });
  const bb = (m, n, x, z, o = {}) => {
    const s = getPos(n); if (!s) return;
    const k = o.s || 1, w = s[2] / 32 * k, h = s[3] / 32 * k * YS, y = o.y || 0;
    const turn = o.turn ?? 1.0;
    pushQuad(m, n, [[x, y + h, z], [x, y + h, z], [x, y, z], [x, y, z]], { ...o, bill: [-w / 2, w / 2, w / 2, -w / 2, turn] });
  };

  const SPRN = META.spr;

  // 1) Zeminler
  for (const [x, z, si] of META.floors) {
    flat(0, SPRN[si], x, z, x + 1, z + 1, 0);
  }
  // 2) Düz katmanlar (katman sırasına göre sıralı, aynı karede üst üste binenler için 0.005 ayrık y -> z-fighting yok!)
  const flatsSorted = [...META.flats].sort((a, b) => a[3] - b[3]);
  const flatStack = new Uint8Array(MW * MH);
  const flatSeen = new Set();
  for (const [x, z, si, , , alp] of flatsSorted) {
    const dk = `${x},${z},${si}`;
    if (flatSeen.has(dk)) continue;
    flatSeen.add(dk);
    const idx = z * MW + x;
    const slot = flatStack[idx]++;
    const y = 0.006 + slot * 0.005;
    flat(1, SPRN[si], x, z, x + 1, z + 1, y, { a: alp / 255 });
  }
  // 3) Duvarlar (joseph-warton 2.5D: üst + açık güney/doğu/batı/kuzey yüzleri)
  for (const [x, z, ti, fi] of META.walls) {
    const topN = SPRN[ti], frN = SPRN[fi];
    flat(0, topN, x, z, x + 1, z + 1, WH, { tint: [1.18, 1.2, 1.26] });
    if (!isWall(x, z + 1)) faceZ(0, frN, x, x + 1, 0, WH, z + 1, { n: SOUTH });
    if (!isWall(x, z - 1)) pushQuad(0, frN, [[x + 1, WH, z], [x, WH, z], [x, 0, z], [x + 1, 0, z]], { n: NORTH });
    if (!isWall(x + 1, z)) faceX(0, frN, z + 1, z, 0, WH, x + 1, EAST);
    if (!isWall(x - 1, z)) faceX(0, frN, z, z + 1, 0, WH, x, WEST);
  }
  // 4) Tam kare cam pencereler (gerçek winFrame + yarı saydam parlak cam)
  const winFrames = ['winFrame', 'winFrameR', 'winFrameP', 'winFrameS', 'winFrameR'];
  const winGlass = ['glass', 'glassR', 'glassP', 'glassS', 'glassT'];
  for (const [x, z, wk] of META.wins) {
    const wf = winFrames[wk] || 'winFrameR', wg = winGlass[wk] || 'glassR';
    // Sleek translucent glass top (no opaque striped roof slab!) + slight offset above WH
    flat(1, wg, x, z, x + 1, z + 1, WH + 0.005, { a: 0.36, e: 0.1 });
    if (!isWall(x, z + 1) && !isWin(x, z + 1)) {
      faceZ(0, wf, x, x + 1, 0, WH, z + 1, { n: SOUTH });
      faceZ(1, wg, x, x + 1, 0, WH, z + 0.975, { n: SOUTH, e: 0.14 });
    }
    if (!isWall(x, z - 1) && !isWin(x, z - 1)) {
      pushQuad(0, wf, [[x + 1, WH, z], [x, WH, z], [x, 0, z], [x + 1, 0, z]], { n: NORTH });
      pushQuad(1, wg, [[x + 1, WH, z + 0.025], [x, WH, z + 0.025], [x, 0, z + 0.025], [x + 1, 0, z + 0.025]], { n: NORTH, e: 0.14 });
    }
    if (!isWall(x + 1, z) && !isWin(x + 1, z)) {
      faceX(0, wf, z + 1, z, 0, WH, x + 1, EAST);
      faceX(1, wg, z + 1, z, 0, WH, x + 0.975, EAST, { e: 0.14 });
    }
    if (!isWall(x - 1, z) && !isWin(x - 1, z)) {
      faceX(0, wf, z, z + 1, 0, WH, x, WEST);
      faceX(1, wg, z, z + 1, 0, WH, x + 0.025, WEST, { e: 0.14 });
    }
  }
  // 5) 3D gezinti: tavan ve üst duvarlar. Duvarlar TAVAN'a kadar çıkar, kapı ve pencerelerin üstü kapanır (src/film25/motor.js `ic` ile aynı ölçüler)
  const TAVAN = 1.95, zemVar = new Uint8Array(MW * MH);
  for (const [x, z] of META.floors) zemVar[z * MW + x] = 1;
  {
    const T = TAVAN, DH = 1.18, ust = { crop: [0, 0, 32, 13], tint: [0.86, 0.88, 0.94] };
    const yan = (n, x, z, y0, y1, ok) => {
      if (ok(x, z + 1)) faceZ(2, n, x, x + 1, y0, y1, z + 1, ust);
      if (ok(x, z - 1)) pushQuad(2, n, [[x + 1, y1, z], [x, y1, z], [x, y0, z], [x + 1, y0, z]], { n: NORTH, ...ust });
      if (ok(x + 1, z)) faceX(2, n, z + 1, z, y0, y1, x + 1, EAST, ust);
      if (ok(x - 1, z)) faceX(2, n, z, z + 1, y0, y1, x, WEST, ust);
    };
    const bos = (x, z) => !isWall(x, z) && !isWin(x, z) && !isDoor(x, z) && !isDolap(x, z);
    for (const pr of META.props) if (pr[11] === 7) yan('wallR_front', pr[0], pr[1], WH, T, bos);
    for (const [x, z, , fi] of META.walls) yan(SPRN[fi], x, z, WH, T, (a, b) => !isWall(a, b));
    for (const [x, z] of META.wins) yan('wallR_front', x, z, WH, T, bos);
    const alt = (n, x0, z0, x1, z1, y, tint) => pushQuad(2, n, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], { n: [0, -1, 0], tint });
    for (const [x, z] of META.doors) { yan('wallR_front', x, z, DH, T, bos); alt('whitepx', x, z, x + 1, z + 1, DH, [0.2, 0.21, 0.24]); }
    for (const [x, z] of META.floors) {
      if (isWall(x, z)) continue;
      const panel = (x + z * 2) % 5 === 0, k = [0.24, 0.26, 0.31], a = T - 0.13;
      alt(panel ? 's827' : 's12', x, z, x + 1, z + 1, T, panel ? [0.42, 0.45, 0.52] : [0.56, 0.59, 0.66]);
      if (z % 3 === 0 && z && zemVar[(z - 1) * MW + x]) { faceZ(2, 'whitepx', x, x + 1, a, T, z + 0.07, { tint: k }); pushQuad(2, 'whitepx', [[x + 1, T, z - 0.07], [x, T, z - 0.07], [x, a, z - 0.07], [x + 1, a, z - 0.07]], { n: NORTH, tint: k }); alt('whitepx', x, z - 0.07, x + 1, z + 0.07, a, k); }
    }
  }
  // Sample sprite dominant color once from atlas for matching 3D locker/vendor cabinet sides
  const _sampleCv = document.createElement('canvas'); _sampleCv.width = AW; _sampleCv.height = AH;
  const _sampleCtx = _sampleCv.getContext('2d'); _sampleCtx.drawImage(atlasIm, 0, 0);
  const _tintCache = new Map();
  function spriteTint(sn, fallback = [0.68, 0.71, 0.76]) {
    if (_tintCache.has(sn)) return _tintCache.get(sn);
    const s = getPos(sn);
    if (!s) return fallback;
    const d = _sampleCtx.getImageData(s[0], s[1], s[2], s[3]).data;
    let r = 0, gr = 0, b = 0, c = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] > 180) { r += d[i]; gr += d[i + 1]; b += d[i + 2]; c++; }
    }
    if (!c) { _tintCache.set(sn, fallback); return fallback; }
    // Blend 55% toward neutral gunmetal steel so blue/cyan smartfridges & lockers never turn into neon flat blue boxes!
    const mr = clamp(r / c / 255, 0.18, 0.92), mg = clamp(gr / c / 255, 0.18, 0.92), mb = clamp(b / c / 255, 0.18, 0.92);
    const res = [
      clamp(0.72 * 0.55 + mr * 0.45, 0.30, 0.92),
      clamp(0.74 * 0.55 + mg * 0.45, 0.30, 0.92),
      clamp(0.78 * 0.55 + mb * 0.45, 0.30, 0.92),
    ];
    _tintCache.set(sn, res);
    return res;
  }
  function solidBox3D(x0, y0, z0, x1, y1, z1, tint, e = 0) {
    flat(0, 'whitepx', x0, z0, x1, z1, y1, { tint, e });
    faceZ(0, 'whitepx', x0, x1, y0, y1, z1, { n: SOUTH, tint, e });
    pushQuad(0, 'whitepx', [[x1, y1, z0], [x0, y1, z0], [x0, y0, z0], [x1, y0, z0]], { n: NORTH, tint, e });
    faceX(0, 'whitepx', z1, z0, y0, y1, x1, EAST, { tint, e });
    faceX(0, 'whitepx', z0, z1, y0, y1, x0, WEST, { tint, e });
  }
  const isWallOrWin = (x, z) => isWall(x, z) || isWin(x, z);
  const CAB_DIRS = [[2, 0, 1], [1, 0, -1], [4, 1, 0], [8, -1, 0]];
  function cabOpenDist(x, z, dx, dz) {
    for (let i = 1; i <= 4; i++) {
      const nx = x + dx * i, nz = z + dz * i;
      if (isWallOrWin(nx, nz) || isCab(nx, nz) || isTable(nx, nz)) return i - 1;
    }
    return 4;
  }
  // Helper: orient a 3D cabinet/locker/vendor box facing into open space, backed by wall/window, aligned with its row!
  function cabinetFace(x, z, boxDir) {
    const nsDoor = (isDoor(x - 1, z) && !isDoorEW(x - 1, z)) || (isDoor(x + 1, z) && !isDoorEW(x + 1, z));
    const ewDoor = (isDoor(x, z - 1) && isDoorEW(x, z - 1)) || (isDoor(x, z + 1) && isDoorEW(x, z + 1));
    let bestD = boxDir || 2, bestS = -1e9;
    for (const [d, fdx, fdz] of CAB_DIRS) {
      const bdx = -fdx, bdz = -fdz;
      const fx = x + fdx, fz = z + fdz, bx = x + bdx, bz = z + bdz;
      const sdx = -fdz, sdz = fdx;
      let s = 0;
      if (isWallOrWin(fx, fz)) s -= 1000;
      else if (isCab(fx, fz)) s -= 500;
      else if (isTable(fx, fz)) s -= 120;
      else if (isDoor(fx, fz)) s -= 15;
      if (isWallOrWin(bx, bz)) s += 100;
      else if (isCab(bx, bz)) s += 25;
      for (const sg of [-1, 1]) {
        const nx = x + sdx * sg, nz = z + sdz * sg;
        if (isCab(nx, nz)) {
          s += 35;
          if (isWallOrWin(nx + bdx, nz + bdz)) s += 80;
        } else if (isWallOrWin(nx, nz) && (isDoor(x - sdx * sg, z - sdz * sg) || isTable(x - sdx * sg, z - sdz * sg))) {
          s += 45;
        }
      }
      if ((d === 1 || d === 2) && nsDoor) s += 20;
      if ((d === 4 || d === 8) && ewDoor) s += 20;
      s += cabOpenDist(x, z, fdx, fdz) * 2;
      if (d === (boxDir || 2)) s += 3;
      if (s > bestS) { bestS = s; bestD = d; }
    }
    return bestD;
  }
  function drawCabinet3D(sn, x, z, maxW, dpRatio, maxH, minH, faceDir, emFront = 0.08) {
    const s = getPos(sn);
    const w = s ? clamp(s[2] / 32 * 0.98, 0.42, maxW) : maxW;
    const h = s ? clamp(s[3] / 32 * 0.82, minH, maxH) : maxH;
    const dp = clamp(w * dpRatio, 0.28, 0.40);
    const tc = spriteTint(sn);
    const topT = [tc[0] * 1.06, tc[1] * 1.06, tc[2] * 1.08];
    const sideSpr = getPos('cabSide') ? 'cabSide' : 'whitepx';
    const topSpr = getPos('cabTop') ? 'cabTop' : 'whitepx';
    const cx = x + 0.5;
    let cz = z + 0.5;
    const adjWallZ = isWallOrWin(x, z - 1) || isWallOrWin(x, z + 1);
    const adjWallX = isWallOrWin(x - 1, z) || isWallOrWin(x + 1, z);
    const adjNSDoor = (isDoor(x - 1, z) && !isDoorEW(x - 1, z)) || (isDoor(x + 1, z) && !isDoorEW(x + 1, z));
    // Align flush with adjacent N/S door plane (z + 0.85) without clipping into tile z + 1
    if (!adjWallZ && adjNSDoor && (faceDir === 1 || faceDir === 2)) {
      cz = Math.min(z + 0.85, z + 0.99 - dp / 2);
    }
    let x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - dp / 2, z1 = cz + dp / 2;
    if (faceDir === 4 || faceDir === 8) { x0 = cx - dp / 2; x1 = cx + dp / 2; z0 = cz - w / 2; z1 = cz + w / 2; }
    // Push back strictly perpendicular to faceDir against wall or window so rows stay laser-straight even at corners
    if (faceDir === 2 && isWallOrWin(x, z - 1)) { const sh = z0 - (z + 0.03); z0 -= sh; z1 -= sh; }
    else if (faceDir === 1 && isWallOrWin(x, z + 1)) { const sh = (z + 0.97) - z1; z0 += sh; z1 += sh; }
    else if (faceDir === 4 && isWallOrWin(x - 1, z)) { const sh = x0 - (x + 0.03); x0 -= sh; x1 -= sh; }
    else if (faceDir === 8 && isWallOrWin(x + 1, z)) { const sh = (x + 0.97) - x1; x0 += sh; x1 += sh; }
    // Keep clear of perpendicular adjacent doors so doors never slice through cabinets
    if (isDoor(x, z + 1) && isDoorEW(x, z + 1)) {
      const ov = z1 - (z + 0.99);
      if (ov > 0) { z0 -= ov; z1 -= ov; }
    } else if (isDoor(x, z - 1) && isDoorEW(x, z - 1)) {
      const ov = (z + 0.01) - z0;
      if (ov > 0) { z0 += ov; z1 += ov; }
    }
    if (isDoor(x + 1, z) && !isDoorEW(x + 1, z) && !adjWallX) {
      const ov = x1 - (x + 0.99);
      if (ov > 0) { x0 -= ov; x1 -= ov; }
    } else if (isDoor(x - 1, z) && !isDoorEW(x - 1, z) && !adjWallX) {
      const ov = (x + 0.01) - x0;
      if (ov > 0) { x0 += ov; x1 += ov; }
    }
    // Subtle dark steel plinth/kickplate at bottom so cabinet looks grounded
    solidBox3D(x0 + 0.015, 0, z0 + 0.015, x1 - 0.015, 0.045, z1 - 0.015, [0.18, 0.20, 0.24]);
    // Textured pixel-art roof
    flat(0, topSpr, x0, z0, x1, z1, h, { tint: topT });
    // Double-sided (arkalı önlü) real front sprite on both opposing faces, steel panels on thin sides
    const emBack = emFront * 0.72;
    if (faceDir === 1 || faceDir === 2) {
      faceZ(0, sn, x0, x1, 0.02, h, z1, { n: SOUTH, e: faceDir === 2 ? emFront : emBack });
      pushQuad(0, sn, [[x1, h, z0], [x0, h, z0], [x0, 0.02, z0], [x1, 0.02, z0]], { n: NORTH, e: faceDir === 1 ? emFront : emBack });
      faceX(0, sideSpr, z1, z0, 0.02, h, x1, EAST, { tint: tc });
      faceX(0, sideSpr, z0, z1, 0.02, h, x0, WEST, { tint: tc });
    } else {
      faceZ(0, sideSpr, x0, x1, 0.02, h, z1, { n: SOUTH, tint: tc });
      pushQuad(0, sideSpr, [[x1, h, z0], [x0, h, z0], [x0, 0.02, z0], [x1, 0.02, z0]], { n: NORTH, tint: tc });
      faceX(0, sn, z1, z0, 0.02, h, x1, EAST, { e: faceDir === 4 ? emFront : emBack });
      faceX(0, sn, z0, z1, 0.02, h, x0, WEST, { e: faceDir === 8 ? emFront : emBack });
    }
  }
  function drawStairs3D(x, z, d) {
    const treadC = [0.56, 0.59, 0.64], riserC = [0.32, 0.35, 0.40], sideC = [0.40, 0.43, 0.48];
    const N = 4, H = 0.56;
    for (let i = 0; i < N; i++) {
      const f0 = i / N, f1 = (i + 1) / N, y1 = (i + 1) / N * H;
      if (d === 1) solidBox3D(x + 0.04, 0, z + 1 - f1, x + 0.96, y1, z + 1 - f0, treadC);
      else if (d === 2) solidBox3D(x + 0.04, 0, z + f0, x + 0.96, y1, z + f1, treadC);
      else if (d === 4) solidBox3D(x + f0, 0, z + 0.04, x + f1, y1, z + 0.96, treadC);
      else solidBox3D(x + 1 - f1, 0, z + 0.04, x + 1 - f0, y1, z + 0.96, treadC);
      // darker trim stripe under top edge
      if (d === 1) solidBox3D(x + 0.03, y1 - 0.03, z + 1 - f1, x + 0.97, y1, z + 1 - f1 + 0.03, riserC);
      else if (d === 2) solidBox3D(x + 0.03, y1 - 0.03, z + f1 - 0.03, x + 0.97, y1, z + f1, riserC);
    }
    // subtle side rails/stringers
    if (d === 1 || d === 2) {
      solidBox3D(x + 0.0, 0, z, x + 0.05, H * 0.72, z + 1, sideC);
      solidBox3D(x + 0.95, 0, z, x + 1.0, H * 0.72, z + 1, sideC);
    } else {
      solidBox3D(x, 0, z + 0.0, x + 1, H * 0.72, z + 0.05, sideC);
      solidBox3D(x, 0, z + 0.95, x + 1, H * 0.72, z + 1.0, sideC);
    }
  }
  function drawRailSeg(x0, z0, x1, z1) {
    const postC = [0.46, 0.50, 0.56], barC = [0.72, 0.76, 0.82];
    const t = 0.032;
    // end posts
    solidBox3D(x0 - t, 0, z0 - t, x0 + t, 0.58, z0 + t, postC);
    solidBox3D(x1 - t, 0, z1 - t, x1 + t, 0.58, z1 + t, postC);
    // top & mid rails
    const ax0 = Math.min(x0, x1) - t * 0.8, ax1 = Math.max(x0, x1) + t * 0.8;
    const az0 = Math.min(z0, z1) - t * 0.8, az1 = Math.max(z0, z1) + t * 0.8;
    solidBox3D(ax0, 0.51, az0, ax1, 0.57, az1, barC);
    solidBox3D(ax0, 0.25, az0, ax1, 0.30, az1, postC);
  }
  function drawRailing3D(x, z, d, isCorner) {
    const e = 0.06;
    if (d === 1) drawRailSeg(x + e, z + e, x + 1 - e, z + e);
    else if (d === 2) drawRailSeg(x + e, z + 1 - e, x + 1 - e, z + 1 - e);
    else if (d === 4) drawRailSeg(x + 1 - e, z + e, x + 1 - e, z + 1 - e);
    else if (d === 8) drawRailSeg(x + e, z + e, x + e, z + 1 - e);
    else drawRailSeg(x + e, z + 1 - e, x + 1 - e, z + 1 - e);
    if (isCorner) {
      if (d === 5 || d === 1) drawRailSeg(x + 1 - e, z + e, x + 1 - e, z + 1 - e);
      else if (d === 6 || d === 4) drawRailSeg(x + e, z + 1 - e, x + 1 - e, z + 1 - e);
      else if (d === 10 || d === 2) drawRailSeg(x + e, z + e, x + e, z + 1 - e);
      else if (d === 9 || d === 8) drawRailSeg(x + e, z + e, x + 1 - e, z + e);
    }
  }

  // 5) Otomatik döşenmiş masalar (kalın üst tabla + 4 köşe 3D bacak -> her açıdan eksiksiz!)
  const skirtColors = META.skirts.map(hex3);
  const tileShadowDone = new Uint8Array(MW * MH);
  for (const [x, z, si, mask, ski] of META.tables) {
    const sn = SPRN[si], sc = skirtColors[ski] || [0.3, 0.32, 0.35];
    const legC = [sc[0] * 0.56, sc[1] * 0.56, sc[2] * 0.60];
    tileShadowDone[z * MW + x] = 1;
    flat(1, 'blob', x - 0.12, z - 0.06, x + 1.12, z + 1.12, 0.036, { a: 0.62 });
    flat(0, sn, x, z, x + 1, z + 1, 0.5, { crop: [0, 3, 32, 22], e: 0.04 });
    // Solid thick apron rim directly beneath tabletop (clean from every angle!)
    solidBox3D(x, 0.435, z, x + 1, 0.495, z + 1, sc);
    // Solid 3D corner legs on every exposed corner of the table!
    const lw = 0.072;
    if (!(mask & 1) && !(mask & 8)) solidBox3D(x + 0.04, 0, z + 0.04, x + 0.04 + lw, 0.44, z + 0.04 + lw, legC);
    if (!(mask & 1) && !(mask & 4)) solidBox3D(x + 0.96 - lw, 0, z + 0.04, x + 0.96, 0.44, z + 0.04 + lw, legC);
    if (!(mask & 2) && !(mask & 8)) solidBox3D(x + 0.04, 0, z + 0.96 - lw, x + 0.04 + lw, 0.44, z + 0.96, legC);
    if (!(mask & 2) && !(mask & 4)) solidBox3D(x + 0.96 - lw, 0, z + 0.96 - lw, x + 0.96, 0.44, z + 0.96, legC);
  }
  // 6) Hava kilitleri / kapılar (iki yönden de düz okunur, E/W aynalama hatası düzeltildi, camlı kapılar şeffaf!)
  for (const [x, z, si, isEW, isGlass] of META.doors) {
    const sn = SPRN[si];
    const bump = isWin(x, z) ? 0.05 : 0;
    const dm = isGlass ? 1 : 0;
    const de = isGlass ? 0.05 : 0.06;
    kapiArr = kapiDizi; kapiYer[dm].push([x + 0.5, z + 0.5, kapiDizi[dm].length / F]);
    if (isEW) {
      faceX(dm, sn, z + 1, z, 0, 1.18, x + 0.505 + bump, EAST, { e: de });
      faceX(dm, sn, z, z + 1, 0, 1.18, x + 0.495 + bump, WEST, { e: de });
    } else {
      faceZ(dm, sn, x, x + 1, 0, 1.18, z + 0.855 + bump, { n: SOUTH, e: de });
      pushQuad(dm, sn, [[x + 1, 1.18, z + 0.845 + bump], [x, 1.18, z + 0.845 + bump], [x, 0, z + 0.845 + bump], [x + 1, 0, z + 0.845 + bump]], { n: NORTH, e: de });
    }
    kapiArr = null;
  }
  // 7) Duvara monteli ekipman, posterler, aynalar, kameralar & ışıklar
  const wmStack = new Map();
  for (const wm of META.wallm) {
    const [x, z, si, d, kind] = wm;
    const onWall = wm[5] || 0;
    const sn = SPRN[si], s = getPos(sn); if (!s) continue;
    const isLamp = kind === 1, isTiny = kind === 2, isCam = kind === 3, isBulb = kind === 4, isMap = kind === 5;
    const baseSc = isMap ? 1.00 : (isLamp ? 0.95 : (isBulb ? 0.88 : (isCam ? 0.56 : (isTiny ? 0.42 : 0.72))));
    const w = isMap ? 1.00 : s[2] / 32 * baseSc, h = isMap ? 0.92 : s[3] / 32 * YS * baseSc;
    const y0 = isMap ? 0.30 : (isCam ? 1.10 : (isLamp ? 1.06 : (isBulb ? 1.02 : (isTiny ? 0.58 : 0.44))));
    const em = isMap ? 0.06 : (isLamp ? 0.85 : (isBulb ? (sn === 'bulbOff' ? 0.02 : 0.72) : (isCam ? 0.14 : 0.08)));
    const wk = `${x},${z},${d},${onWall},${isCam ? 'c' : 'o'}`;
    const k = wmStack.get(wk) || 0;
    wmStack.set(wk, k + 1);
    const shift = k * 0.032;
    // Cameras sit off-center toward the wall corner and angle diagonally outward into the room so they never overlap APCs!
    const camLat = isCam ? (k % 2 === 0 ? -0.30 : 0.30) : (wm[6] || 0);
    const camAng = isCam ? 0.11 : 0;
    if (onWall) {
      if (d === 1 && !isWall(x, z - 1)) {
        const zB = z - 0.045 - shift;
        pushQuad(1, sn, [[x + 0.5 + camLat + w / 2, y0 + h, zB], [x + 0.5 + camLat - w / 2, y0 + h, zB - camAng], [x + 0.5 + camLat - w / 2, y0, zB - camAng], [x + 0.5 + camLat + w / 2, y0, zB]], { n: NORTH, e: em });
      } else if (d === 2 && !isWall(x, z + 1)) {
        const zB = z + 1.045 + shift;
        pushQuad(1, sn, [[x + 0.5 + camLat - w / 2, y0 + h, zB], [x + 0.5 + camLat + w / 2, y0 + h, zB + camAng], [x + 0.5 + camLat + w / 2, y0, zB + camAng], [x + 0.5 + camLat - w / 2, y0, zB]], { n: SOUTH, e: em });
      } else if (d === 4 && !isWall(x + 1, z)) {
        const xB = x + 1.045 + shift;
        pushQuad(1, sn, [[xB, y0 + h, z + 0.5 + camLat + w / 2], [xB + camAng, y0 + h, z + 0.5 + camLat - w / 2], [xB + camAng, y0, z + 0.5 + camLat - w / 2], [xB, y0, z + 0.5 + camLat + w / 2]], { n: EAST, e: em });
      } else if (d === 8 && !isWall(x - 1, z)) {
        const xB = x - 0.045 - shift;
        pushQuad(1, sn, [[xB, y0 + h, z + 0.5 + camLat - w / 2], [xB - camAng, y0 + h, z + 0.5 + camLat + w / 2], [xB - camAng, y0, z + 0.5 + camLat + w / 2], [xB, y0, z + 0.5 + camLat - w / 2]], { n: WEST, e: em });
      }
      continue;
    }
    const yS = (isLamp || isBulb) ? 0.94 : (isCam ? 0.98 : 0.24);
    if (d === 1) {
      const zB = z + 0.04 + shift;
      pushQuad(1, sn, [[x + 0.5 + camLat - w / 2, y0 + h, zB], [x + 0.5 + camLat + w / 2, y0 + h, zB + camAng], [x + 0.5 + camLat + w / 2, y0, zB + camAng], [x + 0.5 + camLat - w / 2, y0, zB]], { n: SOUTH, e: em });
    } else if (d === 2) {
      const zB = z + 0.96 - shift;
      pushQuad(1, sn, [[x + 0.5 + camLat - w / 2, yS + h, zB], [x + 0.5 + camLat + w / 2, yS + h, zB - camAng], [x + 0.5 + camLat + w / 2, yS, zB - camAng], [x + 0.5 + camLat - w / 2, yS, zB]], { n: SOUTH, e: em });
    } else if (d === 4) {
      const xB = x + 0.96 - shift;
      pushQuad(1, sn, [[xB, y0 + h, z + 0.5 + camLat - w / 2], [xB - camAng, y0 + h, z + 0.5 + camLat + w / 2], [xB - camAng, y0, z + 0.5 + camLat + w / 2], [xB, y0, z + 0.5 + camLat - w / 2]], { n: WEST, e: em });
    } else if (d === 8) {
      const xB = x + 0.04 + shift;
      pushQuad(1, sn, [[xB, y0 + h, z + 0.5 + camLat + w / 2], [xB + camAng, y0 + h, z + 0.5 + camLat - w / 2], [xB + camAng, y0, z + 0.5 + camLat - w / 2], [xB, y0, z + 0.5 + camLat + w / 2]], { n: EAST, e: em });
    } else {
      faceZ(1, sn, x + 0.5 - w / 2, x + 0.5 + w / 2, y0, y0 + h, z + 0.05 + shift, { e: em });
    }
  }
  // 8) 3D dolap/vendor/merdiven/railing + dik 2.5D eşya/makine/masa üstü eşyalar
  const winPaneSeen = new Set();
  const upPropStack = new Map();
  const flatItemStack = new Map();
  for (const pr of META.props.concat(META.mobs || [])) {
    const [x, z, si, yOff, sc, , hasSh, winDir] = pr;
    const pxOff = pr[8] || 0, pyOff = pr[9] || 0, isFlatItem = pr[10] || 0;
    const boxKind = pr[11] || 0, boxDir = pr[12] || 0;
    const sn = SPRN[si], s = getPos(sn); if (!s) continue;
    if (winDir) {
      const pk = `${x},${z},${winDir}`;
      if (winPaneSeen.has(pk)) continue;
      winPaneSeen.add(pk);
      if (winDir === 1) faceZ(1, sn, x, x + 1, 0, 1.08, z + 0.06, { n: SOUTH, e: 0.12 });
      else if (winDir === 2) faceZ(1, sn, x, x + 1, 0, 1.08, z + 0.94, { n: SOUTH, e: 0.12 });
      else if (winDir === 4) faceX(1, sn, z + 1, z, 0, 1.08, x + 0.94, EAST, { e: 0.12 });
      else if (winDir === 8) faceX(1, sn, z, z + 1, 0, 1.08, x + 0.06, WEST, { e: 0.12 });
      continue;
    }
    if (boxKind === 3) { drawStairs3D(x, z, boxDir); continue; }
    if (boxKind === 4 || boxKind === 5) { drawRailing3D(x, z, boxDir, boxKind === 5); continue; }
    if (boxKind === 6) {
      if (!tileShadowDone[z * MW + x]) {
        tileShadowDone[z * MW + x] = 1;
        flat(1, 'blob', x + 0.08, z + 0.14, x + 0.92, z + 0.88, 0.036, { a: 0.48 });
      }
      const ry = yOff || 0.36, lc = [0.30, 0.33, 0.38], lw = 0.055;
      flat(0, sn, x + 0.08, z + 0.12, x + 0.92, z + 0.88, ry, { e: 0.04 });
      solidBox3D(x + 0.10, 0, z + 0.14, x + 0.10 + lw, ry, z + 0.14 + lw, lc);
      solidBox3D(x + 0.90 - lw, 0, z + 0.14, x + 0.90, ry, z + 0.14 + lw, lc);
      solidBox3D(x + 0.10, 0, z + 0.86 - lw, x + 0.10 + lw, ry, z + 0.86, lc);
      solidBox3D(x + 0.90 - lw, 0, z + 0.86 - lw, x + 0.90, ry, z + 0.86, lc);
      continue;
    }
    if (boxKind === 7) {                                                       // akıllı dolap: duvar gibi tam kare, üstü duvar
      const ek = (a, b) => (isWallOrWin(a, b) || isDoor(a, b) || isDolap(a, b) ? 2 : isTable(a, b) ? 1 : 0), dk = ek(x, z - 1) + ek(x, z + 1) - ek(x - 1, z) - ek(x + 1, z);   // duvar hattına gömülür, yüzü hatta diktir
      const fd = dk > 0 ? 4 : dk < 0 ? 2 : cabinetFace(x, z, boxDir), tc = spriteTint(sn), FH = 1.18, us = { crop: [0, 0, 32, 32 * (WH - FH) / WH] };
      const acik = (a, b) => !isWall(a, b) && !isDolap(a, b), ns = fd === 1 || fd === 2;
      const yuz = (on, n, o) => (on ? [n, o] : ['cabSide', { tint: tc }]);
      if (acik(x, z + 1)) { const [n, o] = yuz(ns, sn, { e: 0.14 }); faceZ(0, n, x, x + 1, 0, FH, z + 1, { n: SOUTH, ...o }); faceZ(0, 'wallR_front', x, x + 1, FH, WH, z + 1, { n: SOUTH, ...us }); }
      if (acik(x, z - 1)) { const [n, o] = yuz(ns, sn, { e: 0.14 }); for (const [m, a, b, q] of [[n, 0, FH, o], ['wallR_front', FH, WH, us]]) pushQuad(0, m, [[x + 1, b, z], [x, b, z], [x, a, z], [x + 1, a, z]], { n: NORTH, ...q }); }
      if (acik(x + 1, z)) { const [n, o] = yuz(!ns, sn, { e: 0.14 }); faceX(0, n, z + 1, z, 0, FH, x + 1, EAST, o); faceX(0, 'wallR_front', z + 1, z, FH, WH, x + 1, EAST, us); }
      if (acik(x - 1, z)) { const [n, o] = yuz(!ns, sn, { e: 0.14 }); faceX(0, n, z, z + 1, 0, FH, x, WEST, o); faceX(0, 'wallR_front', z, z + 1, FH, WH, x, WEST, us); }
      flat(0, dolapUst, x, z, x + 1, z + 1, WH, { tint: [1.18, 1.2, 1.26] });
      continue;
    }
    if (boxKind === 1 || boxKind === 2) {
      if (!tileShadowDone[z * MW + x]) {
        tileShadowDone[z * MW + x] = 1;
        flat(1, 'blob', x + 0.08, z + 0.12, x + 0.92, z + 0.88, 0.040, { a: 0.58 });
      }
      const fd = cabinetFace(x, z, boxDir);
      if (boxKind === 1) drawCabinet3D(sn, x, z, 0.56, 0.56, 0.88, 0.72, fd, 0.06);
      else drawCabinet3D(sn, x, z, 0.72, 0.56, 0.94, 0.80, fd, 0.14);
      continue;
    }
    const tk = `${x},${z}`;
    let cx = x + 0.5 + pxOff, cz = z + 0.52 + pyOff;
    if (isFlatItem) {
      const fi = flatItemStack.get(tk) || 0;
      flatItemStack.set(tk, fi + 1);
      if (fi > 0 && pxOff === 0 && pyOff === 0) {
        const ang = fi * 2.1;
        cx += Math.cos(ang) * 0.075;
        cz += Math.sin(ang) * 0.065;
      }
      const fy = yOff + fi * 0.008;
      const fw = Math.min(0.65, s[2] / 32 * sc * 1.15), fh = Math.min(0.65, s[3] / 32 * sc * 1.15);
      flat(1, sn, cx - fw / 2, cz - fh / 2, cx + fw / 2, cz + fh / 2, fy, { e: 0.05 });
      continue;
    }
    const ui = upPropStack.get(tk) || 0;
    upPropStack.set(tk, ui + 1);
    if (ui > 0) {
      const dirX = ui % 2 === 1 ? 1 : -1;
      cz += ui * 0.065;
      if (pxOff === 0 && pyOff === 0) cx += dirX * 0.045 * Math.ceil(ui / 2);
    }
    if (yOff < 0.2) {
      if (isWall(x, z - 1)) cz = Math.max(cz, z + 0.54);
      if (isWall(x, z + 1)) cz = Math.min(cz, z + 0.46);
      if (isWall(x - 1, z)) cx = Math.max(cx, x + 0.54);
      if (isWall(x + 1, z)) cx = Math.min(cx, x + 0.46);
    }
    if (hasSh === 1 && !tileShadowDone[z * MW + x]) {
      tileShadowDone[z * MW + x] = 1;
      flat(1, 'blob', x + 0.1, z + 0.16, x + 0.9, z + 0.84, 0.040, { a: 0.62 });
    } else if (hasSh === 2 && ui < 3) {
      flat(1, 'blob', cx - 0.18, cz - 0.12, cx + 0.18, cz + 0.12, 0.503 + ui * 0.003, { a: 0.42 });
    }
    bb(0, sn, cx, cz, { y: yOff, s: sc, e: 0.06, turn: 1.0 });
  }

  // 4-directional camera-quadrant props (consoles & chairs)
  const DIR_PROPS = META.dirProps || [];
  for (const dp of DIR_PROPS) {
    const [x, z, , , , , , yOff, , hasSh, pxOff, pyOff] = dp;
    if (hasSh === 1 && !tileShadowDone[z * MW + x]) {
      tileShadowDone[z * MW + x] = 1;
      flat(1, 'blob', x + 0.1, z + 0.16, x + 0.9, z + 0.84, 0.040, { a: 0.62 });
    }
  }
  const dpVbo = gl.createBuffer(), dpVao = gl.createVertexArray();
  gl.bindVertexArray(dpVao); gl.bindBuffer(gl.ARRAY_BUFFER, dpVbo);
  [[3, 0], [2, 3], [3, 5], [4, 8], [1, 12], [2, 13]].forEach(([sz, o], i) => {
    gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, sz, gl.FLOAT, false, F * 4, o * 4);
  });
  let dpCount = 0, lastCamQuad = -1;
  const PD_IDX = { 2: 0, 1: 1, 4: 2, 8: 3 };
  const QUAD_MAP = [[0, 1, 2, 3], [3, 2, 0, 1], [1, 0, 3, 2], [2, 3, 1, 0]];
  function rebuildDirProps(q) {
    lastCamQuad = q;
    if (!DIR_PROPS.length) { dpCount = 0; return; }
    const arr = [];
    const qm = QUAD_MAP[q];
    for (const dp of DIR_PROPS) {
      const [x, z, sId, nId, eId, wId, pd, yOff, sc, , pxOff, pyOff] = dp;
      const ids = [sId, nId, eId, wId];
      const pi = PD_IDX[pd] ?? 0;
      const sn = SPRN[ids[qm[pi]]];
      const s = getPos(sn); if (!s) continue;
      const [sx, sy, sw, sh_] = s;
      let cx = x + 0.5 + pxOff, cz = z + 0.52 + pyOff;
      if (yOff < 0.2) {
        if (isWall(x, z - 1)) cz = Math.max(cz, z + 0.54);
        if (isWall(x, z + 1)) cz = Math.min(cz, z + 0.46);
        if (isWall(x - 1, z)) cx = Math.max(cx, x + 0.54);
        if (isWall(x + 1, z)) cx = Math.min(cx, x + 0.46);
      }
      const w = sw / 32 * sc, h = sh_ / 32 * sc * YS;
      const p = [[cx, yOff + h, cz], [cx, yOff + h, cz], [cx, yOff, cz], [cx, yOff, cz]];
      const u = [[0, 0], [sw, 0], [sw, sh_], [0, sh_]];
      const bill = [-w / 2, w / 2, w / 2, -w / 2, 1.0];
      for (const k of ORD) {
        const P = p[k];
        arr.push(P[0], P[1], P[2], sx + u[k][0], sy + u[k][1], 0, 0, 0, 1, 1, 1, 1, 0.06, bill[k], bill[4]);
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, dpVbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.DYNAMIC_DRAW);
    dpCount = arr.length / F;
  }
  rebuildDirProps(0);

  // Upload chunk VBOs to GPU
  const chunks = [];
  let totalVerts = 0;
  const yukle = (arr) => {
    if (!arr.length) return null;
    const vbo = gl.createBuffer(), vao = gl.createVertexArray();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
    [[3, 0], [2, 3], [3, 5], [4, 8], [1, 12], [2, 13]].forEach(([sz, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, sz, gl.FLOAT, false, F * 4, o * 4); });
    totalVerts += arr.length / F;
    return { vao, count: arr.length / F };
  };
  const kapilar = kapiDizi.map(yukle);
  const kapiCiz = (m) => {
    if (!kapilar[m]) return; gl.bindVertexArray(kapilar[m].vao);
    if (viewMode !== '3d') { gl.drawArrays(gl.TRIANGLES, 0, kapilar[m].count); return; }
    for (const [x, z, i] of kapiYer[m]) { const d = Math.hypot(x - cam.x, z - cam.z); if (d > 1.7 && d < 45) gl.drawArrays(gl.TRIANGLES, i, 12); }
  };
  for (let cz = 0; cz < CZ; cz++) {
    for (let cx = 0; cx < CX; cx++) {
      const [op, al, tv] = chunkBuckets[cz * CX + cx];
      if (!op.length && !al.length && !tv.length) continue;
      chunks.push({ cx: cx * CH + CH / 2, cz: cz * CH + CH / 2, op: yukle(op), al: yukle(al), tv: yukle(tv) });
    }
  }
  $('stats').textContent = `${MW}×${MH} kare · ${META.walls.length} duvar · ${META.lights.length} ışık · ${Math.round((totalVerts + dpCount) / 3000)}K üçgen`;

  // --- framebuffers (bloom!) ---
  let W = 0, H = 0, T = null;
  const empty = gl.createVertexArray();
  const target = (w, h) => {
    const t = mkTex(gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f, w, h };
  };
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.round(window.innerWidth * dpr));
    const h = Math.max(240, Math.round(window.innerHeight * dpr));
    if (w === W && h === H) return;
    W = cv.width = ov.width = w; H = cv.height = ov.height = h;
    if (T) { for (const k of ['main', 'a', 'b', 'c', 'd']) { gl.deleteTexture(T[k].t); gl.deleteFramebuffer(T[k].f); } gl.deleteRenderbuffer(T.rd); }
    T = { main: target(w, h), a: target(w >> 2, h >> 2), b: target(w >> 2, h >> 2), c: target(w >> 4, h >> 4), d: target(w >> 4, h >> 4), rd: gl.createRenderbuffer() };
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.main.f);
    gl.bindRenderbuffer(gl.RENDERBUFFER, T.rd);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, T.rd);
  }

  // --- kamera & hazır görünümler ---
  const cam = { x: MW / 2, y: 0.4, z: MH / 2, dist: 165, tilt: 82, yaw: 0 };
  const targetCam = { ...cam };
  let litMode = true, showLabels = true, viewMode = '25d';

  const findArea = (prefix) => {
    const hits = Object.entries(META.landmarks).filter(([k]) => k.startsWith(prefix));
    if (!hits.length) return null;
    let sx = 0, sz = 0, n = 0;
    for (const [, v] of hits) { sx += v.cx * v.count; sz += v.cy * v.count; n += v.count; }
    return { x: sx / n, z: sz / n };
  };

  const PRESETS = [
    { id: 'all', label: 'Tam İstasyon', x: MW / 2, z: MH / 2, dist: 215, tilt: 84, yaw: 0, mode: 'top' },
    { id: 'bridge', label: 'Köprü', area: '/area/station/command/bridge', dist: 16, tilt: 38 },
    { id: 'med', label: 'Medbay', area: '/area/station/medical/medbay/central', dist: 18, tilt: 38 },
    { id: 'bar', label: 'Bar', area: '/area/station/service/bar', dist: 14, tilt: 36 },
    { id: 'lounge', label: 'Salon', area: '/area/station/commons/lounge', dist: 16, tilt: 36 },
    { id: 'kitchen', label: 'Mutfak', area: '/area/station/service/kitchen', dist: 15, tilt: 36 },
    { id: 'sm', label: 'Supermatter', area: '/area/station/engineering/supermatter/room', dist: 15, tilt: 35, gez: [135.5, 54.5] },
    { id: 'brig', label: 'Güvenlik', area: '/area/station/security/brig', dist: 20, tilt: 40 },
    { id: 'rd', label: 'Bilim', area: '/area/station/science/research', dist: 18, tilt: 38 },
    { id: 'cargo', label: 'Kargo', area: '/area/station/cargo/storage', dist: 18, tilt: 38 },
    { id: 'arr', label: 'Gelenler', area: '/area/station/hallway/secondary/entry', dist: 20, tilt: 38 },
    { id: 'dep', label: 'Gidenler', area: '/area/station/hallway/secondary/exit', dist: 20, tilt: 38 },
    { id: 'ai', label: 'AI Uydu', area: '/area/station/ai/satellite/chamber', dist: 16, tilt: 38 },
    { id: 'chap', label: 'Şapel', area: '/area/station/service/chapel', dist: 16, tilt: 38 },
    { id: 'hydro', label: 'Hidropani', area: '/area/station/service/hydroponics', dist: 17, tilt: 38 },
    { id: 'lib', label: 'Kütüphane', area: '/area/station/service/library', dist: 18, tilt: 38 },
    { id: 'eng', label: 'Mühendislik', area: '/area/station/engineering/main', dist: 20, tilt: 40 },
    { id: 'atmos', label: 'Atmos', area: '/area/station/engineering/atmos', dist: 22, tilt: 44 },
  ];

  // Etiketlenecek ana bölümler
  const LABELS = [
    ['KÖPRÜ', '/area/station/command/bridge'],
    ['MEDBAY', '/area/station/medical/medbay/central'],
    ['KİMYA', '/area/station/medical/chemistry'],
    ['GÜVENLİK', '/area/station/security/brig'],
    ['BİLİM', '/area/station/science/research'],
    ['XENOBIO', '/area/station/science/xenobiology'],
    ['MÜHENDİSLİK', '/area/station/engineering/main'],
    ['SUPERMATTER', '/area/station/engineering/supermatter/room'],
    ['ATMOS', '/area/station/engineering/atmos'],
    ['KARGO', '/area/station/cargo/storage'],
    ['GELENLER', '/area/station/hallway/secondary/entry'],
    ['GİDENLER', '/area/station/hallway/secondary/exit'],
    ['BAR', '/area/station/service/bar'],
    ['MUTFAK', '/area/station/service/kitchen'],
    ['HİDROPANİ', '/area/station/service/hydroponics'],
    ['KÜTÜPHANE', '/area/station/service/library'],
    ['ŞAPEL', '/area/station/service/chapel'],
    ['AI UYDU', '/area/station/ai/satellite/chamber'],
  ].map(([txt, pre]) => ({ txt, p: findArea(pre) })).filter((l) => l.p);

  // --- 3D gezinti: göz hizasında, tavanlı, duvarlardan geçmeyen birinci şahıs kamera ---
  const GOZ = 1.08, HINT = $('hint').textContent, DOKUN = matchMedia('(pointer: coarse)').matches;
  const dolu = (x, z) => { const a = Math.floor(x), b = Math.floor(z); return a < 0 || b < 0 || a >= MW || b >= MH || !zemVar[b * MW + a] || isWall(a, b) || isWin(a, b) || isTable(a, b) || isCab(a, b); };
  const sigar = (x, z) => !dolu(x - 0.22, z - 0.22) && !dolu(x + 0.22, z - 0.22) && !dolu(x - 0.22, z + 0.22) && !dolu(x + 0.22, z + 0.22);
  const yuru = (dx, dz) => { if (sigar(cam.x + dx, cam.z)) cam.x += dx; if (sigar(cam.x, cam.z + dz)) cam.z += dz; targetCam.x = cam.x; targetCam.z = cam.z; };
  const kipYaz = (m) => {
    viewMode = m; for (const [id, k] of [['m3d', '3d'], ['m25', '25d'], ['mTop', 'top']]) $(id).classList.toggle('active', m === k);
    $('hint').textContent = m === '3d' ? (DOKUN ? 'Sol yarı: yürü · Sağ yarı: etrafa bak' : 'WASD: yürü · Shift: koş · Sürükle: etrafa bak · Q/E: dön') : HINT;
  };
  // Verilen noktaya en yakın boş karoya iner ve en açık yöne bakar
  function gir3D(x, z) {
    let en = null, ed = 1e9;
    for (let b = 0; b < MH; b++) for (let a = 0; a < MW; a++) { const d = Math.hypot(a + 0.5 - x, b + 0.5 - z); if (d < ed && sigar(a + 0.5, b + 0.5) && !isDoor(a, b)) { ed = d; en = [a + 0.5, b + 0.5]; } }
    if (!en) return;
    let yon = 0, uz = -1; for (const y of [0, 90, 180, 270]) { const r = y * Math.PI / 180; let d = 0; while (d < 20 && !dolu(en[0] - Math.sin(r) * d, en[1] - Math.cos(r) * d)) d += 0.5; if (d > uz) { uz = d; yon = y; } }
    Object.assign(targetCam, { x: en[0], z: en[1], dist: 4, tilt: 4, yaw: yon }); Object.assign(cam, targetCam); kipYaz('3d');
  }
  function goPreset(p, instant = false) {
    const pos = p.area ? findArea(p.area) : { x: p.x, z: p.z };
    if (!pos) return;
    targetCam.x = pos.x; targetCam.z = pos.z;
    targetCam.dist = p.dist; targetCam.tilt = p.tilt; targetCam.yaw = p.yaw ?? 0;
    if (viewMode === '3d' && p.id !== 'all') { gir3D(...(p.gez || [pos.x, pos.z])); return; }
    kipYaz(p.mode || '25d');
    if (instant) Object.assign(cam, targetCam);
  }

  const presetWrap = $('presets');
  for (const p of PRESETS) {
    const b = document.createElement('button');
    b.textContent = p.label;
    b.onclick = () => goPreset(p);
    presetWrap.appendChild(b);
  }
  // Start directly on an iconic 2.5D view of the Bridge!
  goPreset(PRESETS[2], true); gir3D(cam.x, cam.z);
  $('m3d').onclick = () => { if (viewMode !== '3d') gir3D(cam.x, cam.z); };

  $('m25').onclick = () => { if (viewMode === '3d') Object.assign(targetCam, { dist: 16, yaw: 0 }); kipYaz('25d'); targetCam.tilt = 38; targetCam.dist = Math.min(targetCam.dist, 34); };
  $('mTop').onclick = () => { kipYaz('top'); targetCam.tilt = 84; targetCam.yaw = 0; targetCam.dist = Math.max(targetCam.dist, 120); };
  $('mLit').onclick = () => { litMode = !litMode; $('mLit').classList.toggle('active', litMode); };
  $('mLbl').onclick = () => { showLabels = !showLabels; $('mLbl').classList.toggle('active', showLabels); };

  function makeVP(c, asp) {
    const ic = viewMode === '3d', dist = ic ? 0 : c.dist * 1.378;
    const t = c.tilt * Math.PI / 180, w = c.yaw * Math.PI / 180;
    const ct = Math.cos(t), st = Math.sin(t), cw = Math.cos(w), sw = Math.sin(w);
    const f = [-sw * ct, -st, -cw * ct], r = [cw, 0, -sw], u = [-sw * st, ct, -cw * st];
    const e = [c.x - f[0] * dist, ic ? GOZ : c.y - f[1] * dist, c.z - f[2] * dist];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const k = 1 / Math.tan((ic ? Math.min(39, 32 / Math.min(1, Math.sqrt(asp))) : 11) * Math.PI / 180), n = ic ? 0.08 : 1, fr = ic ? 140 : 700, A = (fr + n) / (n - fr), B = 2 * fr * n / (n - fr);
    const X = [...r, -dot(r, e)], Y = [...u, -dot(u, e)], Z = [-f[0], -f[1], -f[2], dot(f, e)];
    const m = new Float32Array(16);
    for (let col = 0; col < 4; col++) {
      m[col * 4] = X[col] * k / asp;
      m[col * 4 + 1] = Y[col] * k;
      m[col * 4 + 2] = Z[col] * A + (col === 3 ? B : 0);
      m[col * 4 + 3] = -Z[col];
    }
    return m;
  }

  // --- giriş kontrolleri ---
  let drag = null;
  // Dokunmatik ekran: tek parmak gezdirir, iki parmak yakınlaştırır
  const par = new Map(); let kis = null;
  cv.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') { par.set(e.pointerId, [e.clientX, e.clientY]); if (par.size === 2) { const [p, q] = [...par.values()]; kis = { d: Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, dist: targetCam.dist }; } } drag = { x: e.clientX, y: e.clientY, cx: targetCam.x, cz: targetCam.z, yaw: targetCam.yaw, tilt: targetCam.tilt, btn: e.button }; cv.setPointerCapture(e.pointerId); });
  const adim = new Map();                                                     // 3D: ekrana değen parmaklar { yürü mü, başlangıç, son }
  cv.addEventListener('pointerdown', (e) => { if (viewMode === '3d') adim.set(e.pointerId, { yur: e.pointerType === 'touch' && e.clientX < innerWidth / 2, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }); });
  for (const ad of ['pointerup', 'pointercancel']) cv.addEventListener(ad, (e) => adim.delete(e.pointerId));
  cv.addEventListener('pointermove', (e) => {
    if (viewMode === '3d') {
      const a = adim.get(e.pointerId); if (!a) return;
      if (a.yur) { a.dx = clamp((e.clientX - a.x) / 60, -1, 1); a.dy = clamp((e.clientY - a.y) / 60, -1, 1); return; }
      targetCam.yaw += (e.clientX - a.x) * 0.25; targetCam.tilt = clamp(targetCam.tilt - (e.clientY - a.y) * 0.2, -55, 60); a.x = e.clientX; a.y = e.clientY; return;
    }
    // Update hover tile info
    const r = cv.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = 1 - ((e.clientY - r.top) / r.height) * 2;
    const tRad = cam.tilt * Math.PI / 180, wRad = cam.yaw * Math.PI / 180;
    const dist = cam.dist * 1.378;
    const f = [-Math.sin(wRad) * Math.cos(tRad), -Math.sin(tRad), -Math.cos(wRad) * Math.cos(tRad)];
    const right = [Math.cos(wRad), 0, -Math.sin(wRad)];
    const up = [-Math.sin(wRad) * Math.sin(tRad), Math.cos(tRad), -Math.cos(wRad) * Math.sin(tRad)];
    const eye = [cam.x - f[0] * dist, cam.y - f[1] * dist, cam.z - f[2] * dist];
    const tn = Math.tan(11 * Math.PI / 180), asp = r.width / r.height;
    const rd = [0, 1, 2].map((i) => f[i] + right[i] * nx * tn * asp + up[i] * ny * tn);
    if (rd[1] < -0.01) {
      const s = -eye[1] / rd[1];
      const wx = Math.floor(eye[0] + rd[0] * s), wz = Math.floor(eye[2] + rd[2] * s);
      if (wx >= 0 && wz >= 0 && wx < MW && wz < MH) {
        const a = META.getAreaAt(wx, wz).replace('/area/station/', '').replace('/area/', '').replace(/\//g, ' › ');
        $('area').textContent = a;
        $('coord').textContent = `(${wx + META.ox}, ${wz + META.oy})`;
      }
    }
    if (par.has(e.pointerId)) par.set(e.pointerId, [e.clientX, e.clientY]);
    if (kis && par.size > 1) { const [p, q] = [...par.values()]; targetCam.dist = clamp(kis.dist * kis.d / (Math.hypot(p[0] - q[0], p[1] - q[1]) || 1), 7, 290); return; }
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (drag.btn === 2 || e.shiftKey) {
      targetCam.yaw = drag.yaw - dx * 0.25;
      targetCam.tilt = clamp(drag.tilt + dy * 0.22, 16, 86);
    } else {
      const sp = targetCam.dist * 0.0007;
      const cw = Math.cos(cam.yaw * Math.PI / 180), sw = Math.sin(cam.yaw * Math.PI / 180);
      targetCam.x = clamp(drag.cx - (dx * cw - dy * sw) * sp, 0, MW);
      targetCam.z = clamp(drag.cz - (dy * cw + dx * sw) * sp / Math.max(0.35, Math.sin(cam.tilt * Math.PI / 180)), 0, MH);
    }
  });
  for (const ad of ['pointerup', 'pointercancel']) cv.addEventListener(ad, (e) => { par.delete(e.pointerId); if (par.size < 2) kis = null; drag = null; });
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('wheel', (e) => {
    e.preventDefault(); if (viewMode === '3d') return;
    targetCam.dist = clamp(targetCam.dist * (1 + Math.sign(e.deltaY) * 0.14), 7, 290);
  }, { passive: false });
  const keys = {};
  addEventListener('keydown', (e) => { keys[e.code] = true; });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  let sonAn = 0;

  const bind = (u, t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); };
  const fs = (pr, dst, w, h, set) => { gl.useProgram(pr.p); gl.bindFramebuffer(gl.FRAMEBUFFER, dst); gl.viewport(0, 0, w, h); set(pr.u); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); };

  function renderFrame(rt) {
    resize();
    const dt = 0.016, spd = targetCam.dist * 0.9 * dt;
    const cw = Math.cos(cam.yaw * Math.PI / 180), sw = Math.sin(cam.yaw * Math.PI / 180);
    const gecen = clamp(rt - sonAn, 0, 0.05); sonAn = rt;
    if (viewMode === '3d') {
      const v = (keys.ShiftLeft || keys.ShiftRight ? 6.5 : 3.4) * gecen; let ile = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), yan = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
      for (const a of adim.values()) if (a.yur) { ile -= a.dy; yan += a.dx; }
      const L = Math.max(1, Math.hypot(ile, yan)); if (ile || yan) yuru((-sw * ile + cw * yan) / L * v, (-cw * ile - sw * yan) / L * v);
      if (keys.KeyQ) targetCam.yaw += 110 * gecen; if (keys.KeyE) targetCam.yaw -= 110 * gecen;
      const a = META.getAreaAt(Math.floor(cam.x), Math.floor(cam.z)).replace('/area/station/', '').replace('/area/', '').replace(/\//g, ' › '); if ($('area').textContent !== a) $('area').textContent = a;
      $('coord').textContent = `(${Math.floor(cam.x) + META.ox}, ${Math.floor(cam.z) + META.oy})`;
    } else {
    if (keys.KeyW || keys.ArrowUp) { targetCam.x -= sw * spd; targetCam.z -= cw * spd; }
    if (keys.KeyS || keys.ArrowDown) { targetCam.x += sw * spd; targetCam.z += cw * spd; }
    if (keys.KeyA || keys.ArrowLeft) { targetCam.x -= cw * spd; targetCam.z += sw * spd; }
    if (keys.KeyD || keys.ArrowRight) { targetCam.x += cw * spd; targetCam.z -= sw * spd; }
    if (keys.KeyQ) targetCam.yaw += 60 * dt;
    if (keys.KeyE) targetCam.yaw -= 60 * dt;
    if (keys.KeyR) targetCam.tilt = clamp(targetCam.tilt + 45 * dt, 16, 86);
    if (keys.KeyF) targetCam.tilt = clamp(targetCam.tilt - 45 * dt, 16, 86);
    }
    targetCam.x = clamp(targetCam.x, 0, MW); targetCam.z = clamp(targetCam.z, 0, MH);

    for (const k of ['x', 'z', 'dist', 'tilt', 'yaw']) cam[k] += (targetCam[k] - cam[k]) * (viewMode === '3d' ? 0.4 : 0.18);

    const vp = makeVP(cam, W / H);

    // 1) Space parallax
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    fs(space, T.main.f, W, H, (u) => {
      gl.uniform2f(u.uR, W, H);
      gl.uniform2f(u.uOff, cam.x * 0.35 + cam.yaw * 0.8 + rt * 0.15, -cam.z * 0.35 + cam.tilt * 0.4);
      gl.uniform1f(u.uTime, rt);
      ['uS1', 'uS2', 'uS3', 'uPl'].forEach((n, i) => bind(u[n], tPar[i], i));
    });

    // 2) World chunks (opaque first, then alpha)
    gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.useProgram(world.p); const u = world.u;
    gl.uniformMatrix4fv(u.uVP, false, vp);
    gl.uniform3f(u.uCamRight, cw, 0, -sw);
    gl.uniform1f(u.uYaw, cam.yaw * Math.PI / 180);
    bind(u.uT, tCol, 0); bind(u.uG, tGlow, 1); bind(u.uLM, tLM, 2);
    gl.uniform2f(u.uMapSize, MW, MH);
    if (viewMode === '3d') gl.uniform3f(u.uAmb, 0.36, 0.37, 0.42); else gl.uniform3f(u.uAmb, 0.21, 0.22, 0.27);
    gl.uniform1f(u.uLitMix, litMode ? 1.0 : 0.0);

    const ic = viewMode === '3d', viewR = ic ? 56 : cam.dist * 0.65 + 24;
    const vis = chunks.filter((ch) => Math.abs(ch.cx - cam.x) < viewR && Math.abs(ch.cz - cam.z) < viewR);

    gl.uniform1i(u.uMode, 0);
    for (const ch of vis) if (ch.op) { gl.bindVertexArray(ch.op.vao); gl.drawArrays(gl.TRIANGLES, 0, ch.op.count); }
    if (ic) for (const ch of vis) if (ch.tv) { gl.bindVertexArray(ch.tv.vao); gl.drawArrays(gl.TRIANGLES, 0, ch.tv.count); }
    kapiCiz(0);
    const cq = ((Math.round(cam.yaw / 90) % 4) + 4) % 4;
    if (cq !== lastCamQuad) rebuildDirProps(cq);
    if (dpCount > 0) { gl.bindVertexArray(dpVao); gl.drawArrays(gl.TRIANGLES, 0, dpCount); }

    gl.enable(gl.BLEND); gl.depthMask(false);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    gl.uniform1i(u.uMode, 1);
    for (const ch of vis) if (ch.al) { gl.bindVertexArray(ch.al.vao); gl.drawArrays(gl.TRIANGLES, 0, ch.al.count); }
    kapiCiz(1);

    // 3) Dual-pass bloom & composite (exact joseph-warton look)
    gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    const pass = (s, d, dx, dy, first) => fs(blur, d.f, d.w, d.h, (q) => { bind(q.uT, s.t, 0); gl.uniform2f(q.uD, dx, dy); gl.uniform1i(q.uFirst, first ? 1 : 0); });
    pass(T.main, T.a, 2 / W, 2 / H, true); pass(T.a, T.b, 1 / T.a.w, 0); pass(T.b, T.a, 0, 1 / T.a.h);
    pass(T.a, T.c, 1 / T.a.w, 0); pass(T.c, T.d, 1 / T.c.w, 0); pass(T.d, T.c, 0, 1 / T.c.h);
    fs(comp, null, W, H, (q) => { bind(q.uT, T.main.t, 0); bind(q.uB, T.a.t, 1); bind(q.uB2, T.c.t, 2); });

    // 4) Overlay department labels
    g.clearRect(0, 0, W, H);
    if (showLabels && viewMode !== '3d') {
      const k = Math.max(1, H / 900 * (cam.dist > 90 ? 1.05 : 1.0));
      g.font = `700 ${Math.round(11 * k)}px Verdana,sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const l of LABELS) {
        const P = [l.p.x, 1.8, l.p.z, 1];
        const cx = P[0] * vp[0] + P[1] * vp[4] + P[2] * vp[8] + vp[12];
        const cy = P[0] * vp[1] + P[1] * vp[5] + P[2] * vp[9] + vp[13];
        const cw_ = P[0] * vp[3] + P[1] * vp[7] + P[2] * vp[11] + vp[15];
        if (cw_ <= 0) continue;
        const sx = (cx / cw_ * 0.5 + 0.5) * W, sy = (0.5 - cy / cw_ * 0.5) * H;
        if (sx < 40 || sx > W - 40 || sy < 50 || sy > H - 40) continue;
        const tw = g.measureText(l.txt).width + 12 * k, th = 16 * k;
        g.fillStyle = '#0b0b12cc'; g.fillRect(sx - tw / 2, sy - th / 2, tw, th);
        g.fillStyle = '#e0262b'; g.fillRect(sx - tw / 2, sy - th / 2, 2.5 * k, th);
        g.fillStyle = '#ffffff'; g.fillText(l.txt, sx + k, sy + 0.5);
      }
    }
  }

  // Expose helper API for automation/screenshots & integration
  window.META_VIEW = {
    setCam: (o) => { Object.assign(cam, o); Object.assign(targetCam, o); renderFrame(0); },
    setLit: (v) => { litMode = v; $('mLit').classList.toggle('active', v); renderFrame(0); },
    setLabels: (v) => { showLabels = v; $('mLbl').classList.toggle('active', v); renderFrame(0); },
    go: (id) => { const p = PRESETS.find((x) => x.id === id); if (p) { goPreset(p, true); renderFrame(0); } },
    presets: PRESETS, gir3D, sigar, mod: () => viewMode,
    cam,
  };

  $('loading').hidden = true;
  const loop = (ms) => { renderFrame(ms / 1000); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
})();
