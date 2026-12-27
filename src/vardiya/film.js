'use strict';
/* 2556, 13 Aralık — 13. Uzay İstasyonu, 11454. Vardiya Günlük Raporu (MetaStation + Lavaland 2.5D)
   AGENTS.md kurallarına tam uyumlu:
   - Set serbestisi & kamera önü engellerde yarı saydam kesit (uMode = 1)
   - Yürüme/zıplama animasyonu YOK (bob = 0, yalnız glide + 4 yön)
   - Oturma yalnız SEAT_Z yükseltileriyle
   - Silah ve elde taşınan eşyalar varsayılan olarak inhand sprite
   - Karakter üstü konuşma yazılarında ASLA arka plan kutusu yok; kişiye özel renk + koyu kontur */
(async () => {
  const $ = (id) => document.getElementById(id);
  const stage = $('stage'), cv = $('gl'), ov = $('ov'), g = ov.getContext('2d');
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  if (!gl) { $('msg').textContent = 'WebGL2 açılamadı. Güncel Chrome, Edge veya Firefox ile dene.'; return; }

  const DUR = 84, BEAT = 0.5, WH = 1.4, YS = 1.2, MW = META.w, MH = META.h;
  // MetaStation çekim bölgesi (Kütüphane, Köprü, AI Upload, Medbay, Bar, Mutfak, Supermatter)
  const RX0 = 44, RX1 = 150, RZ0 = 46, RZ1 = 108;
  const inRgn = (x, z) => x >= RX0 && x <= RX1 && z >= RZ0 && z <= RZ1;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ss = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
  const hit = (t, t0, k = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * k));
  const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123; return s - Math.floor(s); };
  const hex3 = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];

  const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
  $('msg').textContent = 'MetaStation ve PsychonautStationMy sprite atlasları yükleniyor…';
  const [atlasIm, glowIm, vAtlasIm, vGlowIm, par1, par2, par3, parPl] = await Promise.all([
    loadImg(ASSETS.sheet), loadImg(ASSETS.glow),
    loadImg(VARDIYA_ASSETS.sheet), loadImg(VARDIYA_ASSETS.glow),
    loadImg(ASSETS.par.layer1), loadImg(ASSETS.par.layer2),
    loadImg(ASSETS.par.layer3), loadImg(ASSETS.par.planet),
  ]);
  const AW = atlasIm.width, AH = atlasIm.height, POS = ASSETS.pos;
  const VW = vAtlasIm.width, VH = vAtlasIm.height, VPOS = VARDIYA_ASSETS.pos;

  // --- harita ızgarası ---
  const wallMap = new Uint8Array(MW * MH), winMap = new Uint8Array(MW * MH);
  const tableMap = new Uint8Array(MW * MH), doorMap = new Uint8Array(MW * MH), doorEW = new Uint8Array(MW * MH), cabMap = new Uint8Array(MW * MH);
  for (const w of META.walls) wallMap[w[1] * MW + w[0]] = 1;
  for (const w of META.wins) winMap[w[1] * MW + w[0]] = 1 + w[2];
  for (const t of META.tables) tableMap[t[1] * MW + t[0]] = 1;
  for (const d of META.doors) { doorMap[d[1] * MW + d[0]] = 1; doorEW[d[1] * MW + d[0]] = d[3] ? 1 : 0; }
  for (const pr of META.props) { const bk = pr[11] || 0; if (bk === 1 || bk === 2) cabMap[pr[1] * MW + pr[0]] = bk; }
  const isWall = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && wallMap[z * MW + x] === 1;
  const isWin = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && winMap[z * MW + x] > 0;
  const isTable = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && tableMap[z * MW + x] === 1;
  const isDoor = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && doorMap[z * MW + x] === 1;
  const isDoorEW = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && doorEW[z * MW + x] === 1;
  const isCab = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && cabMap[z * MW + x] > 0;
  const isWallOrWin = (x, z) => isWall(x, z) || isWin(x, z);

  // Kamera önü yarı saydam duvar/pencere kesitleri (AGENTS.md Kural 2)
  const isCut = (x, z) => (
    (z === 101 && x >= 70 && x <= 73) || // Medbay Lobby
    (z === 85 && x >= 100 && x <= 114) || // Bar + Mutfak ön duvar
    (z === 88 && x >= 47 && x <= 57) || // Kütüphane ön duvar
    (z >= 75 && z <= 79 && x >= 75 && x <= 83) || // Köprü ön duvar
    (z >= 56 && z <= 58 && x >= 137 && x <= 143) || // Supermatter güney duvar/cam
    (z >= 59 && z <= 61 && x >= 68 && x <= 74) // AI Upload ön duvar
  );
  const isCutMount = (x, z, d) => (
    (z === 100 && d === 2 && x >= 71 && x <= 72) ||
    (z === 84 && d === 2 && x >= 100 && x <= 114) ||
    (z === 87 && d === 2 && x >= 47 && x <= 57) ||
    (z === 74 && d === 2 && x >= 75 && x <= 83) ||
    (z === 55 && d === 2 && x >= 137 && x <= 143) ||
    (z === 58 && d === 2 && x >= 68 && x <= 74)
  );

  // Dinamik açılır/kapanır kapılar
  const DYN_DOOR_SET = new Set(['69,101', '70,101', '77,98', '77,99', '107,81', '58,81', '58,82', '71,60', '71,62']);
  const DYN_DOORS = META.doors.filter(([x, z]) => DYN_DOOR_SET.has(x + ',' + z));

  // --- lightmap ---
  const LS = 2, LW = MW * LS, LH = MH * LS;
  const lmF = new Float32Array(LW * LH * 3);
  function rayClear(ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az;
    const n = Math.max(1, Math.min(26, Math.ceil(Math.hypot(dx, dz) * 2.5)));
    for (let i = 1; i < n; i++) {
      if (isWall(Math.floor(ax + dx * i / n), Math.floor(az + dz * i / n))) return false;
    }
    return true;
  }
  for (const [lx, lz, , r, colHex, inten] of META.lights) {
    if (lx < RX0 - 10 || lx > RX1 + 10 || lz < RZ0 - 10 || lz > RZ1 + 10) continue;
    const [cr, cg, cb] = hex3(colHex);
    const x0 = Math.max(RX0 * LS, Math.floor((lx - r) * LS)), x1 = Math.min(RX1 * LS, Math.ceil((lx + r) * LS));
    const z0 = Math.max(RZ0 * LS, Math.floor((lz - r) * LS)), z1 = Math.min(RZ1 * LS, Math.ceil((lz + r) * LS));
    const r2 = r * r;
    for (let pz = z0; pz <= z1; pz++) {
      const wz = (pz + 0.5) / LS, dz = wz - lz, dz2 = dz * dz;
      for (let px = x0; px <= x1; px++) {
        const wx = (px + 0.5) / LS, dx = wx - lx, d2 = dx * dx + dz2;
        if (d2 >= r2) continue;
        let a = 1 - d2 / r2; a *= a * inten;
        if (a < 0.01) continue;
        if (!rayClear(wx, wz, lx, lz)) continue;
        const o = (pz * LW + px) * 3;
        lmF[o] += cr * a; lmF[o + 1] += cg * a; lmF[o + 2] += cb * a;
      }
    }
  }
  // Sahne dramatik vurgu ışıkları (BOOST)
  const BOOST = [
    [79.2, 72.0, 8.5, '#d8ebff', 0.92],   // Köprü serin komuta ışığı
    [112.0, 82.8, 6.5, '#ffcca0', 0.95],  // Mutfak sıcak kavga ışığı
    [103.5, 82.4, 6.2, '#e2b8ff', 0.85],  // Bar neon havası
    [52.8, 82.4, 7.5, '#ffbe86', 0.96],   // Kütüphane sıcak ışık
    [140.0, 54.0, 9.0, '#ffcb52', 1.15],  // Supermatter altın-turuncu parıltı
    [73.5, 99.0, 8.0, '#d8f4ff', 0.95],   // Medbay Lobby ferah ışık
    [71.0, 56.5, 7.5, '#92c8ff', 0.95],   // AI Upload mavi çekirdek ışığı
  ];
  for (const [lx, lz, r, colHex, inten] of BOOST) {
    const [cr, cg, cb] = hex3(colHex), r2 = r * r;
    const x0 = Math.max(RX0 * LS, Math.floor((lx - r) * LS)), x1 = Math.min(RX1 * LS, Math.ceil((lx + r) * LS));
    const z0 = Math.max(RZ0 * LS, Math.floor((lz - r) * LS)), z1 = Math.min(RZ1 * LS, Math.ceil((lz + r) * LS));
    for (let pz = z0; pz <= z1; pz++) {
      const wz = (pz + 0.5) / LS, dz = wz - lz, dz2 = dz * dz;
      for (let px = x0; px <= x1; px++) {
        const wx = (px + 0.5) / LS, dx = wx - lx, d2 = dx * dx + dz2;
        if (d2 >= r2) continue;
        let a = 1 - d2 / r2; a *= a * inten;
        if (!rayClear(wx, wz, lx, lz)) continue;
        const o = (pz * LW + px) * 3;
        lmF[o] += cr * a; lmF[o + 1] += cg * a; lmF[o + 2] += cb * a;
      }
    }
  }
  const lmData = new Uint8Array(LW * LH * 4);
  for (let i = 0; i < LW * LH; i++) {
    const r = lmF[i * 3], gr = lmF[i * 3 + 1], b = lmF[i * 3 + 2];
    const m = Math.max(r, gr, b), s = 1 / (1 + m * 0.28);
    lmData[i * 4] = Math.min(255, Math.round(r * s * 128));
    lmData[i * 4 + 1] = Math.min(255, Math.round(gr * s * 128));
    lmData[i * 4 + 2] = Math.min(255, Math.round(b * s * 128));
    lmData[i * 4 + 3] = 255;
  }

  // --- WebGL2 shaderlar ---
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = (v, f) => {
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, v));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f));
    ['aP', 'aUV', 'aN', 'aC', 'aE', 'aBill'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm); }
    return { p, u };
  };
  const world = prog(`
    in vec3 aP; in vec2 aUV; in vec3 aN; in vec4 aC; in float aE; in vec2 aBill;
    uniform mat4 uVP;
    uniform vec3 uCamRight;
    out vec3 vP; out vec2 vUV; flat out vec3 vN; out vec4 vC; out float vE;
    void main(){
      vec3 pos = aP;
      if (aBill.y > 0.01) pos += uCamRight * aBill.x;
      vP = pos; vUV = aUV; vN = aN; vC = aC; vE = aE;
      gl_Position = uVP * vec4(pos, 1.);
    }`, `
    in vec3 vP; in vec2 vUV; flat in vec3 vN; in vec4 vC; in float vE;
    out vec4 o;
    uniform sampler2D uT, uG, uLM;
    uniform vec2 uAtlasSize, uMapSize;
    uniform vec3 uAmb, uTint;
    uniform int uMode;
    void main(){
      vec2 px = vUV, seam = floor(px + .5), w = max(fwidth(px), 1e-4);
      vec2 uv = (seam + clamp((px - seam) / w, -.5, .5)) / uAtlasSize;
      vec4 t = texture(uT, uv); float g = texture(uG, uv).r;
      if (uMode == 0 && t.a < .5) discard;
      if (t.a < .01) discard;
      vec3 alb = (t.rgb / max(t.a, .001)) * vC.rgb;
      vec3 P = (floor(vP * 32.) + .5) / 32.;
      vec2 lmUV = (P.xz + vN.xz * .28) / uMapSize;
      vec3 lm = texture(uLM, clamp(lmUV, 0., 1.)).rgb * 2.0;
      bool bill = dot(vN, vN) < .1;
      float dirShade = bill ? 1.06 : (vN.y > .5 ? 1.04 : (vN.z > .5 ? 0.90 : 0.78));
      vec3 L = (uAmb + lm * 0.92) * dirShade;
      L = L / (1.0 + max(max(L.r, L.g), L.b) * 0.22);
      L *= uTint;
      vec3 c = alb * (L + vE);
      c = mix(c, alb * 1.22, g);
      if (uMode == 1) { o = vec4(c, t.a * vC.a); return; }
      o = vec4(c, g * .82);
    }`);
  const FSV = 'out vec2 v; void main(){ v=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(v*2.-1.,0.,1.); }';
  const space = prog(FSV, `
    in vec2 v; out vec4 o; uniform vec2 uR, uOff; uniform float uTime, uLavaBg;
    uniform sampler2D uS1, uS2, uS3, uPl;
    vec4 lay(sampler2D t, vec2 q){ return texelFetch(t, ivec2(mod(floor(q),480.)), 0); }
    void main(){
      if (uLavaBg > 0.5) {
        vec3 bg = mix(vec3(.22, .04, .02), vec3(.07, .02, .02), v.y);
        bg += vec3(.14, .04, .01) * (0.6 + 0.4 * sin(uTime * 2.1 + v.x * 6.0));
        o = vec4(bg, 0.25); return;
      }
      vec2 q=floor(vec2(v.x*300.*uR.x/uR.y,(1.-v.y)*300.)), d=vec2(uOff.x,-uOff.y);
      vec4 a=lay(uS1,q+d*3.+90.), b=lay(uS2,q+d*7.), c=lay(uS3,q+d*12.+200.);
      vec3 col=a.rgb*a.a*1.4+vec3(.012,.012,.03);
      col+=(b.rgb*b.a*1.1+c.rgb*c.a*1.3)*(.8+.2*sin(uTime*2.+q.x*.7+q.y));
      vec2 p=q+floor(d*2.)-vec2(300.*uR.x/uR.y-330.,-120.); float g=.2;
      if(p.x>=0.&&p.y>=0.&&p.x<480.&&p.y<480.){ vec4 k=texelFetch(uPl,ivec2(p),0); col=mix(col,k.rgb,k.a); }
      o=vec4(col,g);
    }`);
  const blur = prog(FSV, `in vec2 v; out vec4 o; uniform sampler2D uT; uniform vec2 uD; uniform int uFirst;
    void main(){ if(uFirst==1){ vec4 s=vec4(0.); for(int y=0;y<2;y++)for(int x=0;x<2;x++){ vec4 t=texture(uT,v+(vec2(x,y)-.5)*uD); s.rgb+=t.rgb*t.a+max(t.rgb-.96,0.)*.5; } o=s*.25; return; }
      vec4 c=texture(uT,v)*.227; float w[4]=float[](.194,.121,.054,.016);
      for(int i=1;i<5;i++) c+=(texture(uT,v+uD*float(i))+texture(uT,v-uD*float(i)))*w[i-1]; o=c; }`);
  const comp = prog(FSV, `in vec2 v; out vec4 o; uniform sampler2D uT, uB, uB2; uniform float uFade, uFlash, uRedAlarm;
    void main(){ vec3 c=texture(uT,v).rgb + texture(uB,v).rgb*.72 + texture(uB2,v).rgb*.58;
      vec2 q=v-.5; float vig = 1.-dot(q,q)*(.44 + uRedAlarm*.25);
      c *= vig; c += vec3(uFlash*.36); c = mix(c, c + vec3(.32,.02,.03), uRedAlarm*.65);
      c *= uFade; o=vec4(c,1.); }`);

  const mkTex = (f) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, f); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; };
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const tCol = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, atlasIm);
  const tVCol = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, vAtlasIm);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const tGlow = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, glowIm);
  const tVGlow = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, vGlowIm);
  const tLM = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, LW, LH, 0, gl.RGBA, gl.UNSIGNED_BYTE, lmData);
  const tPar = [par1, par2, par3, parPl].map((im) => { const t = mkTex(gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); return t; });

  // --- statik MetaStation geometrisi ---
  const F = 15, ORD = [0, 1, 2, 0, 2, 3], ONE = [1, 1, 1];
  const UP = [0, 1, 0], SOUTH = [0, 0, 1], NORTH = [0, 0, -1], EAST = [1, 0, 0], WEST = [-1, 0, 0];
  const opArr = [], alArr = [];
  function pushTo(arr, posMap, name, p, o = {}) {
    const s = posMap[name]; if (!s) return;
    const [sx, sy, sw, sh_] = s;
    let [x0, y0, x1, y1] = o.crop || [0, 0, sw, sh_];
    if (o.flip) [x0, x1] = [x1, x0];
    const u = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    const n = o.n || [0, 0, 0], c = o.tint || ONE, a = o.a ?? 1, e = o.e || 0, bill = o.bill || null;
    for (const k of ORD) {
      const P = p[k];
      arr.push(P[0], P[1], P[2], sx + u[k][0], sy + u[k][1], n[0], n[1], n[2], c[0], c[1], c[2], a, e, bill ? bill[k] : 0, bill ? bill[4] : 0);
    }
  }
  const sPush = (m, n, p, o) => pushTo(m ? alArr : opArr, POS, n, p, o);
  const flat = (m, n, x0, z0, x1, z1, y, o = {}) => sPush(m, n, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], { n: UP, ...o });
  const faceZ = (m, n, x0, x1, y0, y1, z, o = {}) => sPush(m, n, [[x0, y1, z], [x1, y1, z], [x1, y0, z], [x0, y0, z]], { n: SOUTH, ...o });
  const faceX = (m, n, z0, z1, y0, y1, x, norm, o = {}) => sPush(m, n, [[x, y1, z0], [x, y1, z1], [x, y0, z1], [x, y0, z0]], { n: norm, ...o });
  const solidBox = (x0, y0, z0, x1, y1, z1, tint, e = 0) => {
    flat(0, 'whitepx', x0, z0, x1, z1, y1, { tint, e });
    faceZ(0, 'whitepx', x0, x1, y0, y1, z1, { n: SOUTH, tint, e });
    sPush(0, 'whitepx', [[x1, y1, z0], [x0, y1, z0], [x0, y0, z0], [x1, y0, z0]], { n: NORTH, tint, e });
    faceX(0, 'whitepx', z1, z0, y0, y1, x1, EAST, { tint, e });
    faceX(0, 'whitepx', z0, z1, y0, y1, x0, WEST, { tint, e });
  };
  const SPRN = META.spr;

  for (const [x, z, si] of META.floors) if (inRgn(x, z)) flat(0, SPRN[si], x, z, x + 1, z + 1, 0);
  const flatsSorted = [...META.flats].filter((f) => inRgn(f[0], f[1])).sort((a, b) => a[3] - b[3]);
  const flatStack = new Uint8Array(MW * MH), flatSeen = new Set();
  for (const [x, z, si, , , alp] of flatsSorted) {
    const dk = `${x},${z},${si}`; if (flatSeen.has(dk)) continue; flatSeen.add(dk);
    const slot = flatStack[z * MW + x]++;
    flat(1, SPRN[si], x, z, x + 1, z + 1, 0.006 + slot * 0.005, { a: alp / 255 });
  }
  for (const [x, z, ti, fi] of META.walls) {
    if (!inRgn(x, z)) continue;
    const cut = isCut(x, z), wm = cut ? 1 : 0, wa = cut ? 0.22 : 1;
    const topN = SPRN[ti], frN = SPRN[fi];
    flat(wm, topN, x, z, x + 1, z + 1, WH, { tint: [1.18, 1.2, 1.26], a: wa });
    if (!isWall(x, z + 1)) faceZ(wm, frN, x, x + 1, 0, WH, z + 1, { n: SOUTH, a: wa });
    if (!isWall(x, z - 1)) sPush(wm, frN, [[x + 1, WH, z], [x, WH, z], [x, 0, z], [x + 1, 0, z]], { n: NORTH, a: wa });
    if (!isWall(x + 1, z)) faceX(wm, frN, z + 1, z, 0, WH, x + 1, EAST, { a: wa });
    if (!isWall(x - 1, z)) faceX(wm, frN, z, z + 1, 0, WH, x, WEST, { a: wa });
  }
  const winFrames = ['winFrame', 'winFrameR', 'winFrameP', 'winFrameS'];
  const winGlass = ['glass', 'glassR', 'glassP', 'glassS'];
  for (const [x, z, wk] of META.wins) {
    if (!inRgn(x, z)) continue;
    const cut = isCut(x, z), wm = cut ? 1 : 0, wa = cut ? 0.22 : 1, ga = cut ? 0.14 : 1;
    const wf = winFrames[wk] || 'winFrameR', wg = winGlass[wk] || 'glassR';
    flat(1, wg, x, z, x + 1, z + 1, WH + 0.005, { a: cut ? 0.12 : 0.34, e: 0.1 });
    if (!isWall(x, z + 1) && !isWin(x, z + 1)) { faceZ(wm, wf, x, x + 1, 0, WH, z + 1, { a: wa }); faceZ(1, wg, x, x + 1, 0, WH, z + 0.975, { e: 0.14, a: ga }); }
    if (!isWall(x, z - 1) && !isWin(x, z - 1)) { sPush(wm, wf, [[x + 1, WH, z], [x, WH, z], [x, 0, z], [x + 1, 0, z]], { n: NORTH, a: wa }); sPush(1, wg, [[x + 1, WH, z + 0.025], [x, WH, z + 0.025], [x, 0, z + 0.025], [x + 1, 0, z + 0.025]], { n: NORTH, e: 0.14, a: ga }); }
    if (!isWall(x + 1, z) && !isWin(x + 1, z)) { faceX(wm, wf, z + 1, z, 0, WH, x + 1, EAST, { a: wa }); faceX(1, wg, z + 1, z, 0, WH, x + 0.975, EAST, { e: 0.14, a: ga }); }
    if (!isWall(x - 1, z) && !isWin(x - 1, z)) { faceX(wm, wf, z, z + 1, 0, WH, x, WEST, { a: wa }); faceX(1, wg, z, z + 1, 0, WH, x + 0.025, WEST, { e: 0.14, a: ga }); }
  }
  const skirtColors = META.skirts.map(hex3), tileShadowDone = new Uint8Array(MW * MH);
  for (const [x, z, si, mask, ski] of META.tables) {
    if (!inRgn(x, z)) continue;
    const sc = skirtColors[ski] || [0.3, 0.32, 0.35], legC = [sc[0] * 0.56, sc[1] * 0.56, sc[2] * 0.6];
    tileShadowDone[z * MW + x] = 1;
    flat(1, 'blob', x - 0.12, z - 0.06, x + 1.12, z + 1.12, 0.036, { a: 0.6 });
    flat(0, SPRN[si], x, z, x + 1, z + 1, 0.5, { crop: [0, 3, 32, 22], e: 0.04 });
    solidBox(x, 0.435, z, x + 1, 0.495, z + 1, sc);
    const lw = 0.072;
    if (!(mask & 1) && !(mask & 8)) solidBox(x + 0.04, 0, z + 0.04, x + 0.04 + lw, 0.44, z + 0.04 + lw, legC);
    if (!(mask & 1) && !(mask & 4)) solidBox(x + 0.96 - lw, 0, z + 0.04, x + 0.96, 0.44, z + 0.04 + lw, legC);
    if (!(mask & 2) && !(mask & 8)) solidBox(x + 0.04, 0, z + 0.96 - lw, x + 0.04 + lw, 0.44, z + 0.96, legC);
    if (!(mask & 2) && !(mask & 4)) solidBox(x + 0.96 - lw, 0, z + 0.96 - lw, x + 0.96, 0.44, z + 0.96, legC);
  }
  for (const [x, z, si, isEW, isGlass] of META.doors) {
    if (!inRgn(x, z) || DYN_DOOR_SET.has(x + ',' + z)) continue;
    const sn = SPRN[si];
    const dm = isGlass ? 1 : 0, de = isGlass ? 0.05 : 0.06;
    if (isEW) { faceX(dm, sn, z + 1, z, 0, 1.18, x + 0.505, EAST, { e: de }); faceX(dm, sn, z, z + 1, 0, 1.18, x + 0.495, WEST, { e: de }); }
    else { faceZ(dm, sn, x, x + 1, 0, 1.18, z + 0.855, { n: SOUTH, e: de }); sPush(dm, sn, [[x + 1, 1.18, z + 0.845], [x, 1.18, z + 0.845], [x, 0, z + 0.845], [x + 1, 0, z + 0.845]], { n: NORTH, e: de }); }
  }

  // cabinetFace & spriteTint (src/metastation/viewer.js birebir uyum)
  const tintCache = new Map();
  const sampleCv = document.createElement('canvas'); sampleCv.width = 64; sampleCv.height = 64;
  const sampleCtx = sampleCv.getContext('2d', { willReadFrequently: true });
  function spriteTint(sn) {
    if (tintCache.has(sn)) return tintCache.get(sn);
    const s = POS[sn]; if (!s) return [0.35, 0.38, 0.42];
    const w_ = Math.min(64, s[2]), h_ = Math.min(64, s[3]);
    sampleCtx.clearRect(0, 0, w_, h_);
    sampleCtx.drawImage(atlasIm, s[0], s[1], s[2], s[3], 0, 0, w_, h_);
    const d = sampleCtx.getImageData(0, 0, w_, h_).data;
    let r = 0, gr = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 180) { r += d[i]; gr += d[i + 1]; b += d[i + 2]; n++; } }
    const k = n ? 1 / (n * 255) : 0;
    const raw = n ? [r * k, gr * k, b * k] : [0.35, 0.38, 0.42];
    const st = [0.27, 0.30, 0.34];
    const res = [clamp(raw[0] * 0.45 + st[0] * 0.55, 0.14, 0.72), clamp(raw[1] * 0.45 + st[1] * 0.55, 0.14, 0.74), clamp(raw[2] * 0.45 + st[2] * 0.55, 0.16, 0.78)];
    tintCache.set(sn, res); return res;
  }
  const CAB_DIRS = [[1, 0, -1], [2, 0, 1], [4, 1, 0], [8, -1, 0]];
  function cabOpenDist(x, z, dx, dz) {
    let d = 0;
    for (let i = 1; i <= 5; i++) {
      const nx = x + dx * i, nz = z + dz * i;
      if (isWallOrWin(nx, nz) || isCab(nx, nz)) break;
      if (isTable(nx, nz) && i === 1) { d += 0.5; break; }
      d += 1; if (isDoor(nx, nz)) d += 0.4;
    }
    return d;
  }
  function cabinetFace(x, z, boxDir) {
    let bestD = boxDir || 2, bestS = -1e9;
    for (const [d, dx, dz] of CAB_DIRS) {
      const nx = x + dx, nz = z + dz, bx = x - dx, bz = z - dz;
      const frontBlocked = isWallOrWin(nx, nz) || isCab(nx, nz);
      const backWall = isWallOrWin(bx, bz), frontTable = isTable(nx, nz);
      const frontDoor = isDoor(nx, nz), backDoor = isDoor(bx, bz), frontCab = isCab(nx, nz);
      let s = 0;
      if (frontBlocked) s -= 100;
      if (backWall) s += 45;
      if (frontDoor) s += 16;
      if (backDoor) s -= 26;
      if (frontTable) s -= 10;
      if (isCab(x + dz, z + dx) || isCab(x - dz, z - dx)) s += 8;
      s += cabOpenDist(x, z, dx, dz) * 6;
      if (d === 2) s += 3; else if (d === 4 || d === 8) s += 1;
      if (d === boxDir) s += (frontCab || frontDoor || !backWall) ? 1.5 : 4;
      if (s > bestS) { bestS = s; bestD = d; }
    }
    return bestD;
  }
  for (const wm of META.wallm) {
    const [x, z, si, d, kind] = wm, onWall = wm[5] || 0;
    if (!inRgn(x, z)) continue;
    const sn = SPRN[si], s = POS[sn]; if (!s) continue;
    const isLamp = kind === 1, isTiny = kind === 2, isCam = kind === 3, isBulb = kind === 4, isMap = kind === 5;
    const baseSc = isMap ? 1 : isLamp ? 0.95 : isBulb ? 0.88 : isCam ? 0.56 : isTiny ? 0.42 : 0.72;
    const w = isMap ? 1 : s[2] / 32 * baseSc, h = isMap ? 0.92 : s[3] / 32 * YS * baseSc;
    const y0 = isMap ? 0.30 : isCam ? 1.10 : isLamp ? 1.06 : isBulb ? 1.02 : isTiny ? 0.58 : 0.44;
    const em = isMap ? 0.06 : isLamp ? 0.85 : isBulb ? (sn === 'bulbOff' ? 0.02 : 0.72) : isCam ? 0.14 : 0.08;
    const wa = (isCut(x, z) || isCutMount(x, z, d)) ? 0.22 : 1;
    if (onWall) {
      if (d === 1 && !isWall(x, z - 1)) sPush(1, sn, [[x + 0.5 + w / 2, y0 + h, z - 0.045], [x + 0.5 - w / 2, y0 + h, z - 0.045], [x + 0.5 - w / 2, y0, z - 0.045], [x + 0.5 + w / 2, y0, z - 0.045]], { n: NORTH, e: em, a: wa });
      else if (d === 2 && !isWall(x, z + 1)) sPush(1, sn, [[x + 0.5 - w / 2, y0 + h, z + 1.045], [x + 0.5 + w / 2, y0 + h, z + 1.045], [x + 0.5 + w / 2, y0, z + 1.045], [x + 0.5 - w / 2, y0, z + 1.045]], { n: SOUTH, e: em, a: wa });
      else if (d === 4 && !isWall(x + 1, z)) sPush(1, sn, [[x + 1.045, y0 + h, z + 0.5 + w / 2], [x + 1.045, y0 + h, z + 0.5 - w / 2], [x + 1.045, y0, z + 0.5 - w / 2], [x + 1.045, y0, z + 0.5 + w / 2]], { n: EAST, e: em, a: wa });
      else if (d === 8 && !isWall(x - 1, z)) sPush(1, sn, [[x - 0.045, y0 + h, z + 0.5 - w / 2], [x - 0.045, y0 + h, z + 0.5 + w / 2], [x - 0.045, y0, z + 0.5 + w / 2], [x - 0.045, y0, z + 0.5 - w / 2]], { n: WEST, e: em, a: wa });
      continue;
    }
    const yS = (isLamp || isBulb) ? 0.94 : isCam ? 0.98 : 0.24;
    if (d === 1) sPush(1, sn, [[x + 0.5 - w / 2, y0 + h, z + 0.04], [x + 0.5 + w / 2, y0 + h, z + 0.04], [x + 0.5 + w / 2, y0, z + 0.04], [x + 0.5 - w / 2, y0, z + 0.04]], { n: SOUTH, e: em, a: wa });
    else if (d === 2) sPush(1, sn, [[x + 0.5 - w / 2, yS + h, z + 0.96], [x + 0.5 + w / 2, yS + h, z + 0.96], [x + 0.5 + w / 2, yS, z + 0.96], [x + 0.5 - w / 2, yS, z + 0.96]], { n: SOUTH, e: em, a: wa });
    else if (d === 4) sPush(1, sn, [[x + 0.96, y0 + h, z + 0.5 + w / 2], [x + 0.96, y0 + h, z + 0.5 - w / 2], [x + 0.96, y0, z + 0.5 - w / 2], [x + 0.96, y0, z + 0.5 + w / 2]], { n: WEST, e: em, a: wa });
    else if (d === 8) sPush(1, sn, [[x + 0.04, y0 + h, z + 0.5 - w / 2], [x + 0.04, y0 + h, z + 0.5 + w / 2], [x + 0.04, y0, z + 0.5 + w / 2], [x + 0.04, y0, z + 0.5 - w / 2]], { n: EAST, e: em, a: wa });
  }
  const winPaneSeen = new Set(), flatItemStack = new Map(), upPropStack = new Map();
  for (const pr of META.props) {
    const [x, z, si, yOff, sc, , hasSh, winDir] = pr;
    const pxOff = pr[8] || 0, pyOff = pr[9] || 0, isFlatItem = pr[10] || 0, boxKind = pr[11] || 0, boxDir = pr[12] || 0;
    if (!inRgn(x, z)) continue;
    const sn = SPRN[si], s = POS[sn]; if (!s) continue;
    if (winDir) {
      const pk = `${x},${z},${winDir}`; if (winPaneSeen.has(pk)) continue; winPaneSeen.add(pk);
      const wa = isCut(x, z) ? 0.22 : 1;
      if (winDir === 1) faceZ(1, sn, x, x + 1, 0, 1.08, z + 0.06, { e: 0.12, a: wa });
      else if (winDir === 2) faceZ(1, sn, x, x + 1, 0, 1.08, z + 0.94, { e: 0.12, a: wa });
      else if (winDir === 4) faceX(1, sn, z + 1, z, 0, 1.08, x + 0.94, EAST, { e: 0.12, a: wa });
      else if (winDir === 8) faceX(1, sn, z, z + 1, 0, 1.08, x + 0.06, WEST, { e: 0.12, a: wa });
      continue;
    }
    if (boxKind === 1 || boxKind === 2) {
      if (!tileShadowDone[z * MW + x]) { tileShadowDone[z * MW + x] = 1; flat(1, 'blob', x + 0.08, z + 0.12, x + 0.92, z + 0.88, 0.04, { a: 0.56 }); }
      const maxW = boxKind === 1 ? 0.56 : 0.72, maxH = boxKind === 1 ? 0.88 : 0.94, minH = boxKind === 1 ? 0.72 : 0.80;
      const w_ = clamp(s[2] / 32 * 0.98, 0.42, maxW), h_ = clamp(s[3] / 32 * 0.82, minH, maxH), dp = clamp(w_ * 0.56, 0.28, 0.40);
      const fd = cabinetFace(x, z, boxDir);
      const tc = spriteTint(sn), topT = [tc[0] * 1.06, tc[1] * 1.06, tc[2] * 1.08];
      const cx = x + 0.5; let cz = z + 0.5;
      const adjWallZ = isWallOrWin(x, z - 1) || isWallOrWin(x, z + 1);
      const adjWallX = isWallOrWin(x - 1, z) || isWallOrWin(x + 1, z);
      const adjNSDoor = (isDoor(x - 1, z) && !isDoorEW(x - 1, z)) || (isDoor(x + 1, z) && !isDoorEW(x + 1, z));
      if (!adjWallZ && adjNSDoor && (fd === 1 || fd === 2)) cz = Math.min(z + 0.85, z + 0.99 - dp / 2);
      let x0 = cx - w_ / 2, x1 = cx + w_ / 2, z0 = cz - dp / 2, z1 = cz + dp / 2;
      if (fd === 4 || fd === 8) { x0 = cx - dp / 2; x1 = cx + dp / 2; z0 = cz - w_ / 2; z1 = cz + w_ / 2; }
      if (fd === 2 && isWallOrWin(x, z - 1)) { const sh = z0 - (z + 0.03); z0 -= sh; z1 -= sh; }
      else if (fd === 1 && isWallOrWin(x, z + 1)) { const sh = (z + 0.97) - z1; z0 += sh; z1 += sh; }
      else if (fd === 4 && isWallOrWin(x - 1, z)) { const sh = x0 - (x + 0.03); x0 -= sh; x1 -= sh; }
      else if (fd === 8 && isWallOrWin(x + 1, z)) { const sh = (x + 0.97) - x1; x0 += sh; x1 += sh; }
      if (isDoor(x, z + 1) && isDoorEW(x, z + 1)) { const ov = z1 - (z + 0.99); if (ov > 0) { z0 -= ov; z1 -= ov; } }
      else if (isDoor(x, z - 1) && isDoorEW(x, z - 1)) { const ov = (z + 0.01) - z0; if (ov > 0) { z0 += ov; z1 += ov; } }
      if (isDoor(x + 1, z) && !isDoorEW(x + 1, z) && !adjWallX) { const ov = x1 - (x + 0.99); if (ov > 0) { x0 -= ov; x1 -= ov; } }
      else if (isDoor(x - 1, z) && !isDoorEW(x - 1, z) && !adjWallX) { const ov = (x + 0.01) - x0; if (ov > 0) { x0 += ov; x1 += ov; } }
      solidBox(x0 + 0.015, 0, z0 + 0.015, x1 - 0.015, 0.045, z1 - 0.015, [0.18, 0.20, 0.24]);
      const sideSpr = POS.cabSide ? 'cabSide' : 'whitepx', topSpr = POS.cabTop ? 'cabTop' : 'whitepx';
      const emF = boxKind === 1 ? 0.06 : 0.14, emB = emF * 0.72;
      flat(0, topSpr, x0, z0, x1, z1, h_, { tint: topT });
      if (fd === 1 || fd === 2) { faceZ(0, sn, x0, x1, 0.02, h_, z1, { e: fd === 2 ? emF : emB }); sPush(0, sn, [[x1, h_, z0], [x0, h_, z0], [x0, 0.02, z0], [x1, 0.02, z0]], { n: NORTH, e: fd === 1 ? emF : emB }); faceX(0, sideSpr, z1, z0, 0.02, h_, x1, EAST, { tint: tc }); faceX(0, sideSpr, z0, z1, 0.02, h_, x0, WEST, { tint: tc }); }
      else { faceZ(0, sideSpr, x0, x1, 0.02, h_, z1, { tint: tc }); sPush(0, sideSpr, [[x1, h_, z0], [x0, h_, z0], [x0, 0.02, z0], [x1, 0.02, z0]], { n: NORTH, tint: tc }); faceX(0, sn, z1, z0, 0.02, h_, x1, EAST, { e: fd === 4 ? emF : emB }); faceX(0, sn, z0, z1, 0.02, h_, x0, WEST, { e: fd === 8 ? emF : emB }); }
      continue;
    }
    if (boxKind === 3 || boxKind === 4 || boxKind === 5) continue;
    if (boxKind === 6) {
      if (!tileShadowDone[z * MW + x]) { tileShadowDone[z * MW + x] = 1; flat(1, 'blob', x + 0.08, z + 0.14, x + 0.92, z + 0.88, 0.036, { a: 0.48 }); }
      const ry = yOff || 0.36, lc = [0.30, 0.33, 0.38], lw = 0.055;
      flat(0, sn, x + 0.08, z + 0.12, x + 0.92, z + 0.88, ry, { e: 0.04 });
      solidBox(x + 0.10, 0, z + 0.14, x + 0.10 + lw, ry, z + 0.14 + lw, lc);
      solidBox(x + 0.90 - lw, 0, z + 0.14, x + 0.90, ry, z + 0.14 + lw, lc);
      solidBox(x + 0.10, 0, z + 0.86 - lw, x + 0.10 + lw, ry, z + 0.86, lc);
      solidBox(x + 0.90 - lw, 0, z + 0.86 - lw, x + 0.90, ry, z + 0.86, lc);
      continue;
    }
    const tk = `${x},${z}`;
    let cx = x + 0.5 + pxOff, cz = z + 0.52 + pyOff;
    if (isFlatItem) {
      const fi = (flatItemStack.get(tk) || 0); flatItemStack.set(tk, fi + 1);
      if (fi > 0 && pxOff === 0 && pyOff === 0) { const ang = fi * 2.1; cx += Math.cos(ang) * 0.075; cz += Math.sin(ang) * 0.065; }
      const fw = Math.min(0.62, s[2] / 32 * sc * 1.1), fh = Math.min(0.62, s[3] / 32 * sc * 1.1);
      flat(1, sn, cx - fw / 2, cz - fh / 2, cx + fw / 2, cz + fh / 2, yOff + fi * 0.008, { e: 0.05 });
    } else {
      const ui = (upPropStack.get(tk) || 0); upPropStack.set(tk, ui + 1);
      if (ui > 0) { cz += ui * 0.06; if (pxOff === 0 && pyOff === 0) cx += (ui % 2 ? 1 : -1) * 0.045 * Math.ceil(ui / 2); }
      if (hasSh === 1 && !tileShadowDone[z * MW + x]) { tileShadowDone[z * MW + x] = 1; flat(1, 'blob', x + 0.1, z + 0.16, x + 0.9, z + 0.84, 0.04, { a: 0.55 }); }
      const w = s[2] / 32 * sc, h = s[3] / 32 * sc * YS;
      sPush(0, sn, [[cx, yOff + h, cz], [cx, yOff + h, cz], [cx, yOff, cz], [cx, yOff, cz]], { e: 0.06, bill: [-w / 2, w / 2, w / 2, -w / 2, 1.0] });
    }
  }
  for (const dp of (META.dirProps || [])) {
    const [x, z, sId, , , , , yOff, sc, hasSh, pxOff, pyOff] = dp;
    if (!inRgn(x, z)) continue;
    const sn = SPRN[sId], s = POS[sn]; if (!s) continue;
    if (hasSh === 1 && !tileShadowDone[z * MW + x]) { tileShadowDone[z * MW + x] = 1; flat(1, 'blob', x + 0.1, z + 0.16, x + 0.9, z + 0.84, 0.04, { a: 0.55 }); }
    const cx = x + 0.5 + (pxOff || 0), cz = z + 0.52 + (pyOff || 0), w = s[2] / 32 * sc, h = s[3] / 32 * sc * YS;
    sPush(0, sn, [[cx, yOff + h, cz], [cx, yOff + h, cz], [cx, yOff, cz], [cx, yOff, cz]], { e: 0.06, bill: [-w / 2, w / 2, w / 2, -w / 2, 1.0] });
  }

  function makeVao(arr) {
    const vao = gl.createVertexArray(), vbo = gl.createBuffer();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
    const st = F * 4;
    [[0, 3, 0], [1, 2, 12], [2, 3, 20], [3, 4, 32], [4, 1, 48], [5, 2, 52]].forEach(([l, n, o]) => {
      gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, st, o);
    });
    return { vao, count: arr.length / F };
  }
  const statOp = makeVao(opArr), statAl = makeVao(alArr);
  const dynGeo = () => {
    const vao = gl.createVertexArray(), vbo = gl.createBuffer();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    const st = F * 4;
    [[0, 3, 0], [1, 2, 12], [2, 3, 20], [3, 4, 32], [4, 1, 48], [5, 2, 52]].forEach(([l, n, o]) => {
      gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, st, o);
    });
    return { vao, vbo };
  };
  const dDoor = dynGeo(), dDoorAl = dynGeo(), dOp = dynGeo(), dAl = dynGeo();

  // --- framebuffers ---
  let W = 0, H = 0, T = null;
  function mkRT(w, h) {
    const f = gl.createFramebuffer(), t = mkTex(gl.LINEAR);
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { f, t, w, h };
  }
  function resize() {
    const r = stage.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const nw = Math.max(2, Math.round(r.width * dpr)), nh = Math.max(2, Math.round(r.height * dpr));
    if (nw === W && nh === H) return;
    W = nw; H = nh; cv.width = ov.width = W; cv.height = ov.height = H;
    const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W, H);
    T = { main: mkRT(W, H), a: mkRT(Math.max(1, W >> 1), Math.max(1, H >> 1)), b: mkRT(Math.max(1, W >> 1), Math.max(1, H >> 1)), c: mkRT(Math.max(1, W >> 2), Math.max(1, H >> 2)), d: mkRT(Math.max(1, W >> 2), Math.max(1, H >> 2)) };
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.main.f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  const mPersp = (fov, a, n, f) => { const k = 1 / Math.tan(fov / 2), nf = 1 / (n - f); return [k / a, 0, 0, 0, 0, k, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const mLook = (e, tg) => {
    const z = norm(sub(e, tg)), x = norm(cross([0, 1, 0], z)), y = cross(z, x);
    return { m: [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1], right: x };
  };
  const mMul = (A, B) => {
    const o = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = A[r] * B[c * 4] + A[4 + r] * B[c * 4 + 1] + A[8 + r] * B[c * 4 + 2] + A[12 + r] * B[c * 4 + 3];
    return o;
  };
  const bind = (loc, tex, unit) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(loc, unit); };
  const fs = (p, fb, w, h, fn) => { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h); gl.useProgram(p.p); fn(p.u); gl.drawArrays(gl.TRIANGLES, 0, 3); };

  // --- dinamik sahne yardımcıları ---
  let vOp = [], vAl = [], sayList = [], hudList = [];
  const vBB = (n, x, z, o = {}) => {
    const s = VPOS[n]; if (!s) return;
    const sc = (o.s || 1), y = o.y || 0, w = s[2] / 32 * sc, h = s[3] / 32 * sc * YS;
    const dx0 = -w / 2, dx1 = w / 2, dy0 = 0, dy1 = h;
    const alphaPass = (o.a ?? 1) < 0.99 || o.alpha;
    if (o.rot) {
      const ca = Math.cos(o.rot), sa = Math.sin(o.rot), cy = (dy0 + dy1) / 2;
      const pts = [[dx0, dy1], [dx1, dy1], [dx1, dy0], [dx0, dy0]].map(([px, py]) => {
        const rx = px * ca - (py - cy) * sa, ry = px * sa + (py - cy) * ca + cy;
        return [rx, ry];
      });
      const arr = alphaPass ? vAl : vOp;
      const [sx, sy, sw, sh_] = s, uv = [[0, 0], [sw, 0], [sw, sh_], [0, sh_]];
      const col = o.tint || ONE, a = o.a ?? 1, e = o.e ?? 0.14;
      for (const k of ORD) arr.push(x, y + pts[k][1], z, sx + uv[k][0], sy + uv[k][1], 0, 0, 0, col[0], col[1], col[2], a, e, pts[k][0], 1.0);
      return;
    }
    pushTo(alphaPass ? vAl : vOp, VPOS, n, [[x, y + dy1, z], [x, y + dy1, z], [x, y + dy0, z], [x, y + dy0, z]], {
      tint: o.tint || ONE, a: o.a ?? 1, e: o.e ?? 0.14, bill: [dx0, dx1, dx1, dx0, 1.0],
    });
  };
  const vFlat = (n, x0, z0, x1, z1, y, o = {}) => pushTo(o.alpha ? vAl : vOp, VPOS, n, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], { n: UP, ...o });
  const vShadow = (x, z, r = 0.36, a = 0.62) => vFlat('blob', x - r, z - r * 0.65, x + r, z + r * 0.65, 0.042, { alpha: true, a });
  const vGlow = (x, y, z, r, col, a) => pushTo(vAl, VPOS, 'halo', [[x, y + r, z], [x, y + r, z], [x, y - r, z], [x, y - r, z]], { tint: col, a, e: 0.45, bill: [-r, r, r, -r, 1.0] });

  // SS13 oturma yükseltileri (AGENTS.md Kural 4)
  const SEAT_Z = { chair: 0, plastic: 2 / 32 * YS, stool: 4 / 32 * YS, mime: 5 / 32 * YS, bar: 7 / 32 * YS };
  // Karakter çizimi: yürüme/zıplama animasyonu YOK (AGENTS.md Kural 3), silah/eşyalar inhand (Kural 5)
  function drawActor(who, x, z, dir, o = {}) {
    const seatY = o.seat ? (SEAT_Z[o.seat] ?? 0) : 0;
    const baseY = (o.y || 0) + seatY;
    const shX = o.shake ? Math.sin(o.t * 48 + (o.phase || 0)) * o.shake : 0;
    const sc = o.s || 1.12;
    if (!o.noShadow) vShadow(x, z, 0.36);
    vBB(`${who}_${dir}0`, x + shX, z, { y: baseY, s: sc, rot: o.rot || 0, e: o.e ?? 0.18, tint: o.tint });
    if (o.carry && VPOS[`inhand_${o.carry}_r_${dir}`]) {
      const zOff = dir === 'n' ? -0.025 : 0.03;
      vBB(`inhand_${o.carry}_r_${dir}`, x + shX, z + zOff, { y: baseY, s: sc, e: o.carry === 'cultblade' || o.carry === 'welder' ? 0.32 : 0.2 });
    }
  }
  const tell = (txt, x, z, a, b, t, col = '#ffffff', y = 1.48) => {
    if (t >= a && t <= b) sayList.push({ txt, x, y, z, col, k: ss(a, a + 0.14, t), a: 1 - ss(b - 0.18, b, t) });
  };
  const glide = (t, P) => {
    if (t <= P[0][0]) return { x: P[0][1], z: P[0][2], dir: P[0][3] || 's' };
    for (let i = 1; i < P.length; i++) {
      if (t <= P[i][0]) {
        const a = P[i - 1], b = P[i], k = ss(a[0], b[0], t);
        const dx = b[1] - a[1], dz = b[2] - a[2];
        const dir = b[3] || (Math.abs(dx) >= Math.abs(dz) ? (dx >= 0 ? 'e' : 'w') : (dz >= 0 ? 's' : 'n'));
        return { x: lerp(a[1], b[1], k), z: lerp(a[2], b[2], k), dir };
      }
    }
    const L = P[P.length - 1];
    return { x: L[1], z: L[2], dir: L[3] || 's' };
  };

  // --- Lavaland volkanik sahnesi (uzak ada: x=18..30, z=18..30) ---
  function drawLavalandStage(t, lt) {
    for (let z = 18; z <= 30; z++) {
      for (let x = 18; x <= 30; x++) {
        const dist = Math.hypot(x - 24, z - 24);
        if (dist <= 4.3) {
          vFlat((x + z) % 2 ? 'basalt0' : 'basalt1', x, z, x + 1, z + 1, 0, { e: 0.08 });
        } else {
          const pulse = 0.72 + 0.28 * Math.sin(t * 2.8 + x * 0.9 + z * 0.6);
          vFlat('lava', x, z, x + 1, z + 1, -0.08, { e: 0.75 * pulse, tint: [1.0, 0.72 + 0.22 * pulse, 0.45] });
        }
      }
    }
    // Kaya sütunları (arkada — görüş hattını kapatmaz, tam dolu volkanik bazalt!)
    [[20, 20], [21, 19], [27, 20], [28, 21]].forEach(([rx, rz]) => {
      vFlat('basalt0', rx, rz, rx + 1, rz + 1, 1.35, { e: 0.04, tint: [0.75, 0.65, 0.62] });
      pushTo(vOp, VPOS, 'basalt1', [[rx, 1.35, rz + 1], [rx + 1, 1.35, rz + 1], [rx + 1, 0, rz + 1], [rx, 0, rz + 1]], { n: SOUTH, e: 0.04, tint: [0.68, 0.56, 0.54] });
      pushTo(vOp, VPOS, 'basalt1', [[rx + 1, 1.35, rz + 1], [rx + 1, 1.35, rz], [rx + 1, 0, rz], [rx + 1, 0, rz + 1]], { n: EAST, e: 0.04, tint: [0.58, 0.48, 0.46] });
      pushTo(vOp, VPOS, 'basalt1', [[rx, 1.35, rz], [rx, 1.35, rz + 1], [rx, 0, rz + 1], [rx, 0, rz]], { n: WEST, e: 0.04, tint: [0.58, 0.48, 0.46] });
    });
    // Kült rünü çizilişi ve nabız parlaması
    const runeK = ss(1.0, 3.2, lt);
    if (runeK > 0.02) {
      const rp = 0.65 + 0.35 * Math.sin(t * 6.5);
      vFlat('cult_rune', 22.9, 22.9, 25.1, 25.1, 0.032, { alpha: true, a: runeK, e: 0.95 + 0.35 * rp, tint: [1.5, 0.25, 0.32] });
      vGlow(24.0, 0.45, 24.0, 1.8 * runeK, [1.0, 0.14, 0.2], 0.28 * rp * runeK);
    }
  }

  // Karakter renk paleti (AGENTS.md Kural 7 — arka plansız konuşma yazıları için ayrıt edici renkler)
  const C = {
    cap: '#ffd86b', hop: '#8be0ff', chef: '#ff7e75', bot: '#85f29a',
    qm: '#ffbd69', bart: '#cfaeff', crew1: '#f0eaff', crew2: '#ffe194',
    crew3: '#9ee8ff', kur: '#f5d2a4', eng: '#ffe66d', borg: '#72f2ff',
    cmo: '#7cf5e8', alien: '#a6ff8a', clown: '#ff7ce0', ai: '#ff4b4b',
  };

  // --- Alt yazılar ve sahne kartları ---
  const CAPS = [
    [0.4, 9.4, '2556, 13 Aralık — 13. Uzay İstasyonu, 11454. Vardiya Günlük Raporu.'],
    [10.2, 15.8, 'İstasyon işliyordu ama şeflerle botanikler kanlı bıçaklı kavgadaydı.'],
    [16.0, 21.6, 'QM ile bardaki mürettebat ise bira fıçısı yüzünden birbirine girdi.'],
    [22.4, 31.4, 'Vardiyanın başında cinsel içerikli kitaplar kütüphanede kapış kapış gitti.'],
    [32.4, 43.4, 'Supermadde Kristalinde facia yaşandı; borglar ve ekip zayiatsız kurtardı.'],
    [44.4, 55.4, 'CMO Cey Gemini: "3 uzaylıyı tedavi ettik, sohbet edip Irish beer ısmarladık."'],
    [56.4, 67.4, 'Palyaço: "Madenciyi ründe adadım, bıçak ve zırh aldım. Şimdi HoP\'u arıyorum."'],
    [68.4, 73.8, 'Bir borg yanlışlıkla "0. law" saydı ve AI\'ın malf olduğu ortaya çıktı!'],
    [74.4, 83.2, 'Malf AI\'ın bizi öldürme tehlikesi yüzünden rapor burada bitiriliyor.'],
  ];
  const CARDS = [
    [0.3, '13 ARALIK 2556 · 11454. VARDİYA', 'KAPTAN SEORON THERİUS'],
    [10.2, 'MUTFAK & BAR', 'MÜRETTEBAT ARASI KAVGALAR'],
    [22.3, 'KÜTÜPHANE', 'YOĞUN İLGİ GÖREN BASKILAR'],
    [32.3, 'MÜHENDİSLİK ACİL DURUM', 'SUPERMADDE KRİSTALİ'],
    [44.3, 'MEDİKAL RÖPORTAJ', 'CMO CEY GEMİNİ'],
    [56.3, 'LAVALAND RÖPORTAJI', 'PALYAÇO VE KURBAN RÜNÜ'],
    [68.3, 'AI UPLOAD ODASI', '0. LAW · MALF AI!'],
  ];

  // --- Sahne yönetmeni (84 sn) ---
  function buildScene(t) {
    vOp = []; vAl = []; sayList = []; hudList = [];
    const openDoors = {};
    let cam = { x: 79.2, y: 8.5, z: 79.5, tx: 79.2, ty: 0.7, tz: 72.0, fov: 37 };
    let amb = [0.46, 0.48, 0.56], tint = [1, 1, 1], flash = 0, shake = 0, redAlarm = 0, lavaBg = 0;
    const fade = ss(0, 0.5, t) * (1 - ss(82.4, 84.0, t));

    if (t < 10) {
      // Sahne 1: Köprü — düşük açılı dramatik 3/4 yaklaşma
      const p = ss(0, 10, t);
      cam = { x: lerp(76.4, 81.2, p), y: lerp(3.2, 2.7, p), z: lerp(76.6, 75.8, p), tx: 79.4, ty: 0.82, tz: 71.6, fov: 38 };
      const cp = glide(t, [[0, 77.6, 71.6, 'e'], [3.5, 79.0, 71.6, 's'], [10, 79.0, 71.6, 's']]);
      drawActor('cap', cp.x, cp.z, cp.dir, { t, carry: 'clip' });
      drawActor('hop', 81.0, 71.8, 'w', { t });
      tell('Anormallikten uzak, sakin bir vardiya.', 79.0, 71.6, 2.2, 6.2, t, C.cap);
      tell('Şimdilik efendim...', 81.0, 71.8, 6.4, 9.5, t, C.hop);
      hudList.push(['VARDİYA #11454 · YEŞİL KOD', '#72f09c']);
    } else if (t < 16) {
      // Sahne 2A: Mutfak — yakın bel üstü aksiyon kaydırması
      const lt = t - 10;
      cam = { x: lerp(113.8, 110.6, lt / 6), y: lerp(3.0, 2.6, lt / 6), z: lerp(87.0, 86.4, lt / 6), tx: 112.0, ty: 0.78, tz: 83.0, fov: 39 };
      const d = Math.sin(lt * 7.5) * 0.45;
      const hitPulse = hit(lt % 1.1, 0.2, 12);
      shake = hitPulse * 0.08;
      drawActor('chef', 111.1 + d * 0.6, 83.0, 'e', { t, carry: 'blade', shake: hitPulse * 0.05 });
      drawActor('bot', 112.9 - d * 0.6, 83.0, 'w', { t, carry: 'axe', shake: hitPulse * 0.05, phase: 2 });
      vFlat('blood_pool', 111.0, 82.6, 112.0, 83.5, 0.018, { alpha: true, a: 0.9 });
      vFlat('blood_pool', 112.1, 82.8, 113.1, 83.7, 0.018, { alpha: true, a: ss(1.5, 2.5, lt) * 0.9 });
      tell('DOMATESLERİ ÇALMA!', 111.1, 83.0, 0.8, 3.2, lt, C.chef);
      tell('ETİN BOZUK!', 112.9, 83.0, 3.0, 5.5, lt, C.bot);
      hudList.push(['MUTFAK · KAVGA', '#ff7e75']);
    } else if (t < 22) {
      // Sahne 2B: Bar — tezgâh üzerinden alçak çapraz takip
      const lt = t - 16;
      cam = { x: lerp(105.6, 101.6, lt / 6), y: 2.85, z: lerp(86.8, 86.0, lt / 6), tx: 103.4, ty: 0.76, tz: 82.5, fov: 39 };
      const sh = Math.sin(lt * 8.5) * 0.35;
      shake = hit(lt % 0.95, 0.15, 14) * 0.07;
      drawActor('qm', 102.5 + sh * 0.5, 83.2, 'e', { t, shake: 0.03 });
      drawActor('bart', 103.6, 81.3, 's', { t, carry: 'beer' });
      drawActor('crew1', 104.3 - sh * 0.5, 83.2, 'w', { t, carry: 'beer', shake: 0.03, phase: 1.5 });
      drawActor('crew2', 101.6, 81.4, 'e', { t });
      vBB('beerglass', 103.4, 82.0, { y: 0.5, s: 0.75 });
      tell('Bira fıçısı kargo malı!', 102.5, 83.2, 0.7, 3.2, lt, C.qm);
      tell('Bırak fıçıyı QM!', 104.3, 83.2, 3.0, 5.5, lt, C.crew1);
      hudList.push(['BAR · ARBEDE', '#cfaeff']);
    } else if (t < 32) {
      // Sahne 3: Kütüphane — sıcak alçak göz hizası dolly
      const lt = t - 22;
      cam = { x: lerp(50.0, 55.2, lt / 10), y: lerp(3.3, 2.9, lt / 10), z: lerp(87.2, 86.2, lt / 10), tx: 52.6, ty: 0.78, tz: 82.4, fov: 39 };
      tint = [1.08, 0.96, 0.90];
      drawActor('kur', 54.4, 82.2, 'w', { t, carry: 'book' });
      const c1 = glide(lt, [[0, 49.4, 82.6, 'e'], [3.0, 51.3, 82.4, 'e'], [10, 51.3, 82.4, 's']]);
      const c2 = glide(lt, [[0, 50.0, 81.3, 'e'], [3.8, 52.6, 81.5, 'e'], [10, 52.6, 81.5, 's']]);
      const c3 = glide(lt, [[0, 52.0, 83.6, 'n'], [4.2, 52.3, 82.9, 'e'], [10, 52.3, 82.9, 's']]);
      drawActor('crew1', c1.x, c1.z, c1.dir, { t, carry: 'book' });
      drawActor('crew2', c2.x, c2.z, c2.dir, { t, carry: 'book' });
      drawActor('crew3', c3.x, c3.z, c3.dir, { t, carry: 'book' });
      // Masalarda ve yerde pembe/altın özel baskı kitap yığınları (hero props)
      [[53.5, 82.2, 0.05], [53.8, 82.4, 0.14], [53.2, 82.6, 0.05], [51.8, 81.9, 0.05], [54.6, 83.0, 0.05]].forEach(([bx, bz, by], i) => {
        vBB(i % 2 ? 'book_spicy' : 'book2', bx, bz, { y: by, s: 0.72, e: 0.25 });
      });
      tell('Yine tükendi!', 54.4, 82.2, 1.0, 3.8, lt, C.kur);
      tell('Devamı var mı?', 51.3, 82.4, 3.6, 6.4, lt, C.crew1);
      tell('İşe sonra giderim...', 52.6, 81.5, 6.2, 9.2, lt, C.crew2);
      hudList.push(['KÜTÜPHANE · STOK: 0', '#ff85b8']);
    } else if (t < 44) {
      // Sahne 4: Supermadde Kristali — kristal heybetini büyüten düşük kahraman açısı
      const lt = t - 32;
      const crisis = lt < 8.4;
      const pulse = crisis ? (0.55 + 0.45 * Math.sin(t * 14)) : 0.2;
      cam = { x: lerp(138.6, 141.6, lt / 12), y: lerp(3.6, 2.75, lt / 12), z: lerp(59.8, 58.9, lt / 12), tx: 141.2, ty: 1.05, tz: 54.2, fov: 42 };
      amb = crisis ? [0.58 + pulse * 0.2, 0.36, 0.28] : [0.46, 0.52, 0.50];
      shake = crisis ? 0.075 * pulse : 0;
      if (crisis && Math.abs(Math.sin(t * 11)) > 0.95) flash = 0.22;
      // Gerçek MetaStation Supermatter kristali (141.5, 54.0) üzerine kriz parıltısı
      vGlow(141.5, 1.15, 54.0, 2.3 + pulse * 1.4, crisis ? [1.0, 0.52, 0.14] : [0.55, 1.0, 0.45], crisis ? 0.52 : 0.26);
      // Mühendis & 2 borg müdahalesi (inhand wrench + welder!)
      const eP = glide(lt, [[0, 140.4, 56.6, 'e'], [2.5, 140.7, 56.2, 'n'], [7.5, 140.7, 56.2, 'n'], [12, 140.7, 56.2, 's']]);
      const b1P = glide(lt, [[0, 142.8, 56.4, 'w'], [2.8, 142.0, 56.0, 'n'], [12, 142.0, 56.0, 'n']]);
      const b2P = glide(lt, [[0, 142.6, 52.2, 'w'], [3.2, 140.4, 52.4, 's'], [12, 140.4, 52.4, 's']]);
      drawActor('eng', eP.x, eP.z, eP.dir, { t, carry: lt < 5 ? 'wrench' : 'welder' });
      drawActor('borg1', b1P.x, b1P.z, b1P.dir, { t, e: 0.26 });
      drawActor('borg2', b2P.x, b2P.z, b2P.dir, { t, e: 0.28 });
      tell('Çekirdek eriyor!', eP.x, eP.z, 1.2, 4.4, lt, C.eng);
      tell('SOĞUTMA AÇILDI.', b2P.x, b2P.z, 4.6, 7.6, lt, C.borg);
      tell('Zayiatsız kurtardık!', eP.x, eP.z, 8.6, 11.6, lt, C.eng);
      hudList.push([crisis ? 'SM KRİTİK · %89' : 'SM STABİL · 0 KAYIP', crisis ? '#ff944d' : '#72f09c']);
    } else if (t < 56) {
      // Sahne 5: Medbay Lobby — belgesel röportaj yakın planı
      const lt = t - 44;
      cam = { x: lerp(71.8, 74.0, lt / 12), y: lerp(3.2, 2.85, lt / 12), z: lerp(103.8, 102.9, lt / 12), tx: 73.6, ty: 0.78, tz: 99.1, fov: 39 };
      drawActor('cmo', 71.7, 99.2, 'e', { t, carry: lt < 7.0 ? 'clip' : 'beer' });
      drawActor('alien1', 73.4, 98.8, 'w', { t, carry: lt > 7.5 ? 'beer' : null });
      drawActor('alien2', 74.5, 99.5, 'w', { t });
      drawActor('alien3', 75.5, 98.8, 'w', { t });
      // Irish Beer şişe ve bardakları (hero prop / masa üzeri)
      [[72.7, 99.7, 'irishcarbomb'], [73.9, 99.8, 'beerglass'], [74.9, 99.9, 'greenbeerglass']].forEach(([dx, dz, sp]) => {
        vBB(sp, dx, dz, { y: 0.05, s: 0.85, e: 0.22 });
      });
      tell('3 uzaylıyı tedavi ettik.', 71.7, 99.2, 0.8, 3.8, lt, C.cmo);
      tell('Ürolojiyi zorladılar...', 71.7, 99.2, 4.0, 6.8, lt, C.cmo);
      tell('Hsss... teşekkürler.', 73.4, 98.8, 6.9, 9.2, lt, C.alien);
      tell('Irish beer ikram ettik!', 71.7, 99.2, 8.8, 11.6, lt, C.cmo);
      tell('Çok nezih!', 74.5, 99.5, 9.4, 11.7, lt, C.alien);
      hudList.push(['MEDBAY · 3 UZAYLI', '#7cf5e8']);
    } else if (t < 68) {
      // Sahne 6: Lavaland — lav ufkuna bakan epik alçak yay
      const lt = t - 56;
      lavaBg = 1;
      amb = [0.56, 0.36, 0.30];
      tint = [1.14, 0.90, 0.84];
      cam = { x: lerp(21.4, 26.0, lt / 12), y: lerp(3.4, 2.75, lt / 12), z: lerp(28.8, 27.8, lt / 12), tx: 24.0, ty: 0.82, tz: 23.6, fov: 42 };
      drawLavalandStage(t, lt);
      const sacrificed = lt >= 4.4;
      const rewarded = lt >= 6.8;
      if (lt >= 4.3 && lt <= 5.0) flash = hit(lt, 4.3, 5) * 0.65;
      if (lt >= 6.7 && lt <= 7.4) flash = hit(lt, 6.7, 5) * 0.5;
      shake = (lt >= 4.3 && lt <= 5.2) ? hit(lt, 4.3, 4) * 0.14 : 0;
      // Kurban madenci
      drawActor('miner', 24.0, 24.0, 's', { t, rot: sacrificed ? -1.45 : 0, y: sacrificed ? -0.04 : 0, shake: (lt > 2.2 && !sacrificed) ? 0.04 : 0 });
      if (sacrificed) vFlat('blood_pool', 23.3, 23.5, 24.7, 24.5, 0.025, { alpha: true, a: 0.92 });
      // Palyaço: önce normal, sonra cult_armor + cult_helmet + inhand cultblade!
      const cp = glide(lt, [[0, 21.8, 24.2, 'e'], [3.5, 22.7, 24.1, 'e'], [8.0, 22.7, 24.1, 'e'], [12, 26.2, 24.2, 'e']]);
      drawActor(rewarded ? 'clown_cult' : 'clown', cp.x, cp.z, cp.dir, { t, carry: rewarded ? 'cultblade' : null });
      tell('Madenci kurbandı!', 22.7, 24.1, 0.6, 3.0, lt, C.clown);
      tell('Rünü çizdim, adadım!', 22.7, 24.1, 3.3, 6.2, lt, C.clown);
      tell('Bıçak ve zırh aldım!', 22.7, 24.1, 6.8, 9.4, lt, C.clown);
      tell("HONK! HoP'u arıyorum!", 25.0, 24.2, 9.5, 11.8, lt, C.clown);
      hudList.push(['LAVALAND · KÜLT RÜNÜ', '#ff7ce0']);
    } else if (t < 74) {
      // Sahne 7: AI Upload — kırmızı göze doğru gerilimli alçak push-in
      const lt = t - 68;
      const malf = lt >= 2.2;
      const pulse = malf ? (0.55 + 0.45 * Math.sin(t * 14)) : 0;
      cam = { x: lerp(69.9, 71.3, lt / 6), y: lerp(3.2, 2.6, lt / 6), z: lerp(61.0, 59.8, lt / 6), tx: 71.0, ty: 0.98, tz: 55.6, fov: 41 };
      redAlarm = malf ? 0.55 * pulse : 0;
      shake = malf ? 0.08 * hit(lt, 2.2, 2.2) : 0;
      if (lt >= 2.2 && lt <= 2.6) flash = hit(lt, 2.2, 6) * 0.55;
      // AI Core ekranı (mavi -> kırmızı / hades / glitch!)
      const aiSpr = !malf ? 'ai_blue' : (Math.floor(t * 10) % 3 === 0 ? 'ai_glitch' : (Math.floor(t * 10) % 2 === 0 ? 'ai_red' : 'ai_hades'));
      vBB(aiSpr, 71.0, 54.6, { y: 0.52, s: 1.55, e: 0.36 });
      vGlow(71.0, 1.15, 54.8, 2.0, malf ? [1.0, 0.12, 0.14] : [0.25, 0.72, 1.0], 0.36);
      drawActor('borg1', 70.1, 56.9, 'e', { t, shake: lt > 1.8 && lt < 2.6 ? 0.05 : 0 });
      drawActor('hop', 72.1, 57.1, 'w', { t, shake: malf ? 0.03 : 0 });
      tell('0. law: İstasyon...', 70.1, 56.9, 0.4, 2.5, lt, C.borg);
      tell('EYVAH! AI MALF!', 72.1, 57.1, 2.4, 5.2, lt, C.hop);
      tell('0. LAW AKTİF.', 71.0, 54.6, 2.8, 5.8, lt, C.ai, 1.95);
      hudList.push([malf ? 'KOD DELTA · MALF AI!' : 'AI UPLOAD', malf ? '#ff4b4b' : '#72f2ff']);
    } else {
      // Sahne 8: Kaçış & vinç yükselişiyle Final Rapor Kartı
      const lt = t - 74;
      const pulse = 0.5 + 0.5 * Math.sin(t * 10);
      redAlarm = 0.62 * pulse;
      cam = {
        x: lerp(71.5, 79.0, ss(0, 5.5, lt)),
        y: lerp(3.4, 14.5, ss(0, 6.5, lt)),
        z: lerp(62.0, 86.0, ss(0, 6.5, lt)),
        tx: lerp(71.0, 77.0, ss(0, 5.5, lt)),
        ty: 0.78,
        tz: lerp(56.0, 71.0, ss(0, 5.5, lt)),
        fov: 41,
      };
      const aiSpr = Math.floor(t * 9) % 2 === 0 ? 'ai_red' : 'ai_hades';
      vBB(aiSpr, 71.0, 54.6, { y: 0.52, s: 1.55, e: 0.42 });
      const capRun = glide(lt, [[0, 78.6, 71.6, 's'], [3.5, 78.6, 74.8, 's'], [10, 74.0, 74.8, 'w']]);
      drawActor('cap', capRun.x, capRun.z, capRun.dir, { t, carry: 'clip' });
      tell('RAPORU KES!', capRun.x, capRun.z, 0.4, 3.6, lt, C.cap);
      hudList.push(['MALF AI · KAÇIŞ', '#ff4b4b']);
    }

    // Dinamik kapılar (isGlass alfa geçişi!)
    const ddOpArr = [], ddAlArr = [];
    for (const [x, z, si, isEW, isGlass] of DYN_DOORS) {
      const k = openDoors[x + ',' + z] || 0;
      const sn = SPRN[si], s = POS[sn]; if (!s) continue;
      const slide = k * 0.88, w_ = 1 - slide;
      if (w_ <= 0.04) continue;
      const target = isGlass ? ddAlArr : ddOpArr, de = isGlass ? 0.05 : 0.06;
      if (isEW) {
        pushTo(target, POS, sn, [[x + 0.505, 1.18, z + 1], [x + 0.505, 1.18, z + slide], [x + 0.505, 0, z + slide], [x + 0.505, 0, z + 1]], { n: EAST, e: de, crop: [0, 0, s[2] * w_, s[3]] });
        pushTo(target, POS, sn, [[x + 0.495, 1.18, z + slide], [x + 0.495, 1.18, z + 1], [x + 0.495, 0, z + 1], [x + 0.495, 0, z + slide]], { n: WEST, e: de, crop: [0, 0, s[2] * w_, s[3]] });
      } else {
        pushTo(target, POS, sn, [[x + slide, 1.18, z + 0.855], [x + 1, 1.18, z + 0.855], [x + 1, 0, z + 0.855], [x + slide, 0, z + 0.855]], { n: SOUTH, e: de, crop: [0, 0, s[2] * w_, s[3]] });
        pushTo(target, POS, sn, [[x + 1, 1.18, z + 0.845], [x + slide, 1.18, z + 0.845], [x + slide, 0, z + 0.845], [x + 1, 0, z + 0.845]], { n: NORTH, e: de, crop: [0, 0, s[2] * w_, s[3]] });
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, dDoor.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(ddOpArr), gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, dDoorAl.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(ddAlArr), gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, dOp.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vOp), gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, dAl.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vAl), gl.DYNAMIC_DRAW);

    cam.x += Math.sin(t * 29) * shake;
    cam.y += Math.cos(t * 33) * shake * 0.6;
    return { cam, amb, tint, flash, fade, redAlarm, lavaBg, ddCount: ddOpArr.length / F, ddAlCount: ddAlArr.length / F, vOpCount: vOp.length / F, vAlCount: vAl.length / F };
  }

  // --- Ses Motoru (DynamicsCompressor + per-SFX tepe normalizasyonu) ---
  const FX = [
    [1.0, 'twobeep', 0.28],
    [10.8, 'slice', 0.45], [11.6, 'blood', 0.42], [12.5, 'blade', 0.42], [13.5, 'slice', 0.45], [14.6, 'tableslam', 0.50],
    [16.8, 'punch1', 0.50], [17.7, 'punch2', 0.50], [18.8, 'clink', 0.36], [19.8, 'punch3', 0.52], [20.8, 'tableslam', 0.46],
    [23.2, 'page1', 0.42], [24.4, 'pop', 0.35], [25.6, 'page2', 0.44], [27.0, 'pop', 0.35], [28.4, 'page1', 0.42],
    [32.4, 'engalert', 0.52], [33.8, 'sm', 0.45], [35.4, 'engalert', 0.44], [37.5, 'sm', 0.40], [39.6, 'twobeep', 0.34], [40.8, 'ping', 0.40],
    [45.0, 'doorO', 0.35], [51.2, 'clink', 0.42], [52.2, 'drink', 0.48], [53.2, 'clink', 0.42], [54.0, 'drink', 0.44],
    [59.0, 'blood', 0.46], [60.2, 'tableslam', 0.58], [62.6, 'piano', 0.68], [65.2, 'honk', 0.46],
    [70.1, 'denied', 0.48], [70.4, 'aimalf', 0.65], [73.0, 'engalert', 0.48],
    [74.8, 'engalert', 0.46], [77.5, 'engalert', 0.42], [80.0, 'piano', 0.62],
  ];
  for (let tt = 2.0; tt < 9.0; tt += 1.6) FX.push([tt, 'step1', 0.14]);
  for (let tt = 65.8; tt < 67.6; tt += 0.45) FX.push([tt, 'step2', 0.16]);

  let trackPromise = null, trackBuf = null;
  async function buildAudio() {
    const SR = 44100, N = Math.ceil(DUR * SR);
    const ac = new OfflineAudioContext(2, N, SR);
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -10; comp.knee.value = 12; comp.ratio.value = 8;
    comp.attack.value = 0.003; comp.release.value = 0.14;
    const master = ac.createGain(); master.gain.value = 0.72;
    master.connect(comp); comp.connect(ac.destination);
    const hz = (m) => 440 * 2 ** ((m - 69) / 12);
    const pluck = (t, m, v, len = 0.2) => {
      if (t >= DUR) return;
      const o = ac.createOscillator(), f = ac.createBiquadFilter(), g_ = ac.createGain();
      o.type = 'triangle'; o.frequency.value = hz(m);
      f.type = 'lowpass'; f.frequency.setValueAtTime(1900, t); f.frequency.exponentialRampToValueAtTime(380, t + len);
      g_.gain.setValueAtTime(0.0001, t); g_.gain.exponentialRampToValueAtTime(v, t + 0.01); g_.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(f); f.connect(g_); g_.connect(master); o.start(t); o.stop(t + len + 0.02);
    };
    const bass = (t, m, v, len = 0.34) => {
      if (t >= DUR) return;
      const o = ac.createOscillator(), g_ = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(hz(m), t);
      g_.gain.setValueAtTime(0.0001, t); g_.gain.exponentialRampToValueAtTime(v, t + 0.01); g_.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g_); g_.connect(master); o.start(t); o.stop(t + len + 0.02);
    };
    const kick = (t, v) => {
      if (t >= DUR) return;
      const o = ac.createOscillator(), g_ = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.11);
      g_.gain.setValueAtTime(0.0001, t); g_.gain.exponentialRampToValueAtTime(v, t + 0.005); g_.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g_); g_.connect(master); o.start(t); o.stop(t + 0.2);
    };
    // Sahne atmosferine göre değişen müzik motifi
    for (let i = 0; i < DUR * 2; i++) {
      const t = i * BEAT;
      if (t >= 70.0 && t <= 71.2) continue; // "0. law" sessiz şok!
      const brawl = t >= 10 && t < 22;
      const smCrisis = t >= 32 && t < 41;
      const lava = t >= 56 && t < 68;
      const malf = t >= 70.4;
      if (brawl || smCrisis || malf) kick(t, malf ? 0.26 : 0.22);
      else if (i % 2 === 0) kick(t, 0.12);
      const roots = lava ? [33, 33, 34, 33] : (malf ? [36, 35, 36, 34] : [36, 39, 41, 43]);
      if (i % 2 === 0) bass(t, roots[(i >> 1) % roots.length], malf ? 0.24 : 0.18, 0.36);
      const notes = lava ? [57, 58, 60, 57, 55, 58, 57, 53] : (malf ? [60, 61, 60, 66, 60, 61, 63, 66] : [60, 63, 67, 65, 63, 62, 60, 67]);
      pluck(t, notes[i % notes.length], brawl ? 0.13 : (lava ? 0.09 : 0.11), 0.18);
    }
    const dec = {}, norm = {};
    await Promise.all(Object.entries(VARDIYA_ASSETS.snd || {}).map(async ([k, b64]) => {
      try {
        const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;
        const buf = await ac.decodeAudioData(bin);
        let pk = 0.001;
        for (let ch = 0; ch < buf.numberOfChannels; ch++) {
          const d = buf.getChannelData(ch);
          for (let i = 0; i < d.length; i++) { const av = Math.abs(d[i]); if (Number.isFinite(av) && av > pk) pk = av; }
        }
        dec[k] = buf;
        norm[k] = clamp(0.78 / pk, 0.35, 3.8);
      } catch (e) { console.warn('Ses çözülemedi:', k, e); }
    }));
    for (const [t, k, v] of FX) {
      if (!dec[k] || t >= DUR) continue;
      const s = ac.createBufferSource(), g_ = ac.createGain();
      s.buffer = dec[k];
      g_.gain.value = v * (norm[k] || 1);
      const maxDur = Math.min(dec[k].duration, k === 'aimalf' ? 3.2 : (k === 'ping' || k === 'sm' ? 1.5 : 2.0));
      if (maxDur < dec[k].duration) {
        g_.gain.setValueAtTime(g_.gain.value, t);
        g_.gain.setValueAtTime(g_.gain.value, t + maxDur - 0.18);
        g_.gain.exponentialRampToValueAtTime(0.0001, t + maxDur);
      }
      s.connect(g_); g_.connect(master); s.start(t); s.stop(t + maxDur + 0.02);
    }
    return ac.startRendering();
  }

  // --- Overlay (AGENTS.md Kural 7: konuşma yazılarında ASLA arka plan kutusu yok!) ---
  function drawOverlay(t, vp) {
    g.clearRect(0, 0, W, H);
    const u = H / 720, bar = Math.round(H * 0.072);

    for (const m of sayList) {
      const P = [m.x, m.y, m.z, 1];
      const cx = P[0] * vp[0] + P[1] * vp[4] + P[2] * vp[8] + vp[12];
      const cy = P[0] * vp[1] + P[1] * vp[5] + P[2] * vp[9] + vp[13];
      const cw = P[0] * vp[3] + P[1] * vp[7] + P[2] * vp[11] + vp[15];
      if (cw <= 0.1) continue;
      const sx = (cx / cw * 0.5 + 0.5) * W;
      const sy = clamp((0.5 - cy / cw * 0.5) * H - 14 * u, bar + 26 * u, H - bar - 84 * u);
      const fs = Math.max(14, Math.round(19 * u));
      g.font = `700 ${fs}px Verdana,Geneva,sans-serif`;
      const tw = g.measureText(m.txt).width;
      const tx = clamp(sx, tw / 2 + 16 * u, W - tw / 2 - 16 * u);
      const ty = sy - fs * 0.6 - (1 - m.k) * 10 * u;
      g.save();
      g.globalAlpha = clamp(m.k * m.a);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineJoin = 'round'; g.miterLimit = 2;
      g.lineWidth = Math.max(3.6, 5.0 * u);
      g.strokeStyle = '#07070df2';
      g.strokeText(m.txt, tx, ty + 1.5 * u);
      g.strokeText(m.txt, tx, ty);
      g.fillStyle = m.col;
      g.fillText(m.txt, tx, ty);
      g.restore();
    }

    // Sinematik şeritler
    g.fillStyle = '#07070d';
    g.fillRect(0, 0, W, bar);
    g.fillRect(0, H - bar, W, bar);

    // Sağ üst HUD
    hudList.forEach(([txt, col], idx) => {
      const fs = Math.max(13, Math.round(17 * u));
      g.font = `700 ${fs}px monospace`;
      const tw = g.measureText(txt).width, bw = tw + 22 * u, bh = fs + 12 * u;
      const bx = W - bw - 20 * u, by = bar + 14 * u + idx * (bh + 6 * u);
      g.fillStyle = '#0b0b12e0'; g.fillRect(bx, by, bw, bh);
      g.fillStyle = col; g.fillRect(bx, by, 4 * u, bh);
      g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(txt, bx + 13 * u, by + bh / 2 + 0.5);
    });

    // Sahne başlık kartları
    for (const [a, topTxt, mainTxt] of CARDS) {
      const d = t - a; if (d < 0 || d > 2.6) continue;
      const k = ss(0, 0.24, d) - ss(2.2, 2.6, d);
      const x = lerp(-W * 0.45, 0, k), y = bar + 24 * u;
      const f1 = Math.max(11, Math.round(13 * u)), f2 = Math.max(18, Math.round(27 * u));
      g.font = `700 ${f2}px Verdana,Geneva,sans-serif`; const w2 = g.measureText(mainTxt).width;
      g.font = `700 ${f1}px Verdana,Geneva,sans-serif`; const w1 = g.measureText(topTxt).width;
      const bw = Math.max(w1, w2) + 52 * u, bh = f1 + f2 + 24 * u;
      g.save(); g.translate(x, y);
      g.fillStyle = '#0b0b12e4';
      g.beginPath(); g.moveTo(0, 0); g.lineTo(bw + 24 * u, 0); g.lineTo(bw, bh); g.lineTo(0, bh); g.closePath(); g.fill();
      g.fillStyle = '#d91414'; g.fillRect(0, 0, 10 * u, bh);
      g.textAlign = 'left'; g.textBaseline = 'top';
      g.font = `700 ${f1}px Verdana,Geneva,sans-serif`; g.fillStyle = '#ffd86b'; g.fillText(topTxt, 24 * u, 8 * u);
      g.font = `700 ${f2}px Verdana,Geneva,sans-serif`; g.fillStyle = '#ffffff'; g.fillText(mainTxt, 24 * u, 13 * u + f1);
      g.restore();
    }

    // Alt yazılar
    for (const [a, b, txt] of CAPS) {
      if (t < a || t > b) continue;
      const al = ss(a, a + 0.16, t) * (1 - ss(b - 0.2, b, t));
      const fs = Math.max(14, Math.round(21 * u));
      g.font = `700 ${fs}px Verdana,Geneva,sans-serif`;
      const tw = g.measureText(txt).width, bw = tw + 28 * u, bh = fs + 14 * u;
      g.save(); g.globalAlpha = al;
      g.fillStyle = '#07070dd9'; g.fillRect(W / 2 - bw / 2, H - bar - bh - 16 * u, bw, bh);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff';
      g.fillText(txt, W / 2, H - bar - bh / 2 - 16 * u + 0.5);
      g.restore();
    }

    // Final başlık kartı
    const en = ss(78.2, 79.4, t);
    if (en > 0.01) {
      g.save(); g.globalAlpha = en;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const fBig = Math.max(26, Math.round(60 * u)), fSub = Math.max(13, Math.round(21 * u));
      g.lineJoin = 'round'; g.lineWidth = Math.max(4, 6 * u); g.strokeStyle = '#07070df2';
      g.font = `800 ${fBig}px Verdana,Geneva,sans-serif`;
      g.strokeText('11454. VARDİYA', W / 2, H * 0.43);
      g.fillStyle = '#a50f14'; g.fillText('11454. VARDİYA', W / 2, H * 0.43 + 4 * u);
      g.fillStyle = '#ffffff'; g.fillText('11454. VARDİYA', W / 2, H * 0.43);
      g.lineWidth = Math.max(3.5, 5 * u);
      g.font = `700 ${fSub}px Verdana,Geneva,sans-serif`;
      g.strokeText('2556, 13 Aralık · 13. Uzay İstasyonu', W / 2, H * 0.53);
      g.fillStyle = '#ffd86b'; g.fillText('2556, 13 Aralık · 13. Uzay İstasyonu', W / 2, H * 0.53);
      g.strokeText('Durum: MALF AI · Rapor Kesildi.', W / 2, H * 0.60);
      g.fillStyle = '#ff8e86'; g.fillText('Durum: MALF AI · Rapor Kesildi.', W / 2, H * 0.60);
      g.restore();
    }
  }

  function renderAt(t, showOv = true) {
    resize();
    const S = buildScene(t);
    const { cam } = S;
    const look = mLook([cam.x, cam.y, cam.z], [cam.tx, cam.ty, cam.tz]);
    const vp = mMul(mPersp(cam.fov * Math.PI / 180, W / H, 0.2, 220), look.m);

    gl.bindFramebuffer(gl.FRAMEBUFFER, T.main.f);
    gl.viewport(0, 0, W, H);
    gl.clearColor(0.01, 0.01, 0.02, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    fs(space, T.main.f, W, H, (q) => {
      gl.uniform2f(q.uR, W, H); gl.uniform2f(q.uOff, cam.tx * 0.5, cam.tz * 0.5); gl.uniform1f(q.uTime, t); gl.uniform1f(q.uLavaBg, S.lavaBg);
      bind(q.uS1, tPar[0], 0); bind(q.uS2, tPar[1], 1); bind(q.uS3, tPar[2], 2); bind(q.uPl, tPar[3], 3);
    });

    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
    gl.useProgram(world.p);
    const u = world.u;
    gl.uniformMatrix4fv(u.uVP, false, vp);
    gl.uniform3fv(u.uCamRight, look.right);
    gl.uniform2f(u.uMapSize, MW, MH);
    gl.uniform3fv(u.uAmb, S.amb);
    gl.uniform3fv(u.uTint, S.tint);
    bind(u.uLM, tLM, 2);

    // 1) Opak geçiş
    gl.uniform1i(u.uMode, 0);
    if (!S.lavaBg) {
      gl.uniform2f(u.uAtlasSize, AW, AH);
      bind(u.uT, tCol, 0); bind(u.uG, tGlow, 1);
      gl.bindVertexArray(statOp.vao); gl.drawArrays(gl.TRIANGLES, 0, statOp.count);
      if (S.ddCount) { gl.bindVertexArray(dDoor.vao); gl.drawArrays(gl.TRIANGLES, 0, S.ddCount); }
    }
    gl.uniform2f(u.uAtlasSize, VW, VH);
    bind(u.uT, tVCol, 0); bind(u.uG, tVGlow, 1);
    if (S.vOpCount) { gl.bindVertexArray(dOp.vao); gl.drawArrays(gl.TRIANGLES, 0, S.vOpCount); }

    // 2) Alfa geçişi (yarı saydam camlar, kesit duvarlar, kan, rün, halo)
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.uniform1i(u.uMode, 1);
    if (!S.lavaBg) {
      gl.uniform2f(u.uAtlasSize, AW, AH);
      bind(u.uT, tCol, 0); bind(u.uG, tGlow, 1);
      gl.bindVertexArray(statAl.vao); gl.drawArrays(gl.TRIANGLES, 0, statAl.count);
      if (S.ddAlCount) { gl.bindVertexArray(dDoorAl.vao); gl.drawArrays(gl.TRIANGLES, 0, S.ddAlCount); }
    }
    gl.uniform2f(u.uAtlasSize, VW, VH);
    bind(u.uT, tVCol, 0); bind(u.uG, tVGlow, 1);
    if (S.vAlCount) { gl.bindVertexArray(dAl.vao); gl.drawArrays(gl.TRIANGLES, 0, S.vAlCount); }

    // 3) Bloom & composite
    gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    const pass = (s, d, dx, dy, first) => fs(blur, d.f, d.w, d.h, (q) => { bind(q.uT, s.t, 0); gl.uniform2f(q.uD, dx, dy); gl.uniform1i(q.uFirst, first ? 1 : 0); });
    pass(T.main, T.a, 2 / W, 2 / H, true); pass(T.a, T.b, 1 / T.a.w, 0); pass(T.b, T.a, 0, 1 / T.a.h);
    pass(T.a, T.c, 1 / T.a.w, 0); pass(T.c, T.d, 1 / T.c.w, 0); pass(T.d, T.c, 0, 1 / T.c.h);
    fs(comp, null, W, H, (q) => { bind(q.uT, T.main.t, 0); bind(q.uB, T.a.t, 1); bind(q.uB2, T.c.t, 2); gl.uniform1f(q.uFade, S.fade); gl.uniform1f(q.uFlash, S.flash); gl.uniform1f(q.uRedAlarm, S.redAlarm); });

    if (showOv) drawOverlay(t, vp);
    else g.clearRect(0, 0, W, H);
  }

  // --- Oynatıcı kontrolleri ---
  const bar = $('bar'); bar.max = DUR;
  let t = 49.0, playing = false, started = false, muted = false, ac = null, vol = null, src = null, base = 0, clock = 0, busy = false;
  const now = () => (ac && src ? ac.currentTime - (ac.outputLatency || 0) : performance.now() / 1000);
  function stopSrc() { if (src) { try { src.stop(); } catch {} src = null; } }
  function setPlay(p) {
    stopSrc(); playing = p; $('play').textContent = p ? 'Duraklat' : 'Oynat'; stage.classList.toggle('paused', !p);
    if (p) {
      base = t; clock = now();
      if (ac && trackBuf) {
        src = ac.createBufferSource(); src.buffer = trackBuf; src.connect(vol);
        clock = ac.currentTime; src.start(0, Math.min(t, Math.max(0, trackBuf.duration - 0.05)));
      }
    }
  }
  async function begin(from = 0) {
    if (busy) return; busy = true;
    $('end').hidden = true; $('start').disabled = true; $('start').textContent = $('play').textContent = 'Ses hazırlanıyor…';
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); vol = ac.createGain(); vol.gain.value = muted ? 0 : 1; vol.connect(ac.destination); }
      trackPromise ??= buildAudio().catch(() => null);
      trackBuf = await trackPromise;
      await ac.resume();
    } catch (e) { console.error(e); }
    $('intro').hidden = true; started = true; busy = false; t = from; setPlay(true);
  }
  const toggle = () => { if (busy) return; if (!ac) return begin(started && t < DUR ? t : 0); if (t >= DUR) return begin(); setPlay(!playing); };
  $('start').onclick = $('again').onclick = () => begin(0);
  $('play').onclick = toggle; ov.onclick = () => started && toggle();
  $('mute').onclick = () => { muted = !muted; if (vol) vol.gain.value = muted ? 0 : 1; $('mute').textContent = muted ? 'Sesi aç' : 'Sesi kapat'; };
  $('full').onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : $('wrap').requestFullscreen?.())?.catch?.(() => {}); };
  bar.oninput = () => { if (busy) return; const p = playing; started = true; $('intro').hidden = true; $('end').hidden = true; t = +bar.value; if (p) setPlay(true); draw(); };
  addEventListener('keydown', (e) => { if (e.code === 'Space' && !/BUTTON|INPUT/.test(e.target.tagName)) { e.preventDefault(); toggle(); } });
  let idle; const wake = () => { stage.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => stage.classList.add('idle'), 2200); };
  stage.addEventListener('pointermove', wake); stage.addEventListener('pointerdown', wake); wake();

  function draw() {
    renderAt(t, started);
    if (document.activeElement !== bar || playing) bar.value = t;
    $('time').textContent = `${Math.floor(t)} / ${DUR} sn`;
  }
  function loop() {
    if (playing) {
      t = clamp(base + now() - clock, 0, DUR);
      draw();
      if (t >= DUR - 0.02) { t = DUR; setPlay(false); $('end').hidden = false; }
    }
    requestAnimationFrame(loop);
  }
  new ResizeObserver(() => draw()).observe(stage);

  window.seek = (s) => { started = true; $('intro').hidden = true; $('end').hidden = true; setPlay(false); t = clamp(s, 0, DUR); draw(); };
  window.FILM_READY = true;
  $('msg').textContent = "Kaptan Seoron Therius'un sakin başlayan vardiyası: bıçaklı mutfak kavgası, bar arbedesi, kütüphane çılgınlığı, Supermadde faciası, 3 uzaylıya Irish beer, Lavaland'de kurban rünü ve Malf AI.";
  $('start').disabled = false;
  draw();
  requestAnimationFrame(loop);
})();
