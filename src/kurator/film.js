'use strict';
/* Cuckold Hikayesi — Küratör ve Medbay (MetaStation 2.5D Animasyon)
   Gerçek MetaStation haritası (META / ASSETS) + PsychonautStationMy karakter & kitap sprite'ları (KUR_ASSETS).
   Süre: 76 saniye, tempo 120 BPM (vuruş 0.5 sn). */
(async () => {
  const $ = (id) => document.getElementById(id);
  const stage = $('stage'), cv = $('gl'), ov = $('ov'), g = ov.getContext('2d');
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  if (!gl) { $('msg').textContent = 'WebGL2 açılamadı. Güncel Chrome, Edge veya Firefox ile dene.'; return; }

  const DUR = 76, BEAT = 0.5, WH = 1.4, YS = 1.2, MW = META.w, MH = META.h;
  // Aktif bölge: Kütüphane + Orta Koridor + Medbay Lobby/Central (hızlı açılış ve 60fps için)
  const RX0 = 36, RX1 = 92, RZ0 = 66, RZ1 = 118;
  const inRgn = (x, z) => x >= RX0 && x <= RX1 && z >= RZ0 && z <= RZ1;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ss = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
  const hit = (t, t0, k = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * k));
  const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123; return s - Math.floor(s); };
  const hex3 = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];

  const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
  $('msg').textContent = 'MetaStation ve PsychonautStationMy sprite atlasları yükleniyor…';
  const [atlasIm, glowIm, kAtlasIm, kGlowIm, par1, par2, par3, parPl] = await Promise.all([
    loadImg(ASSETS.sheet), loadImg(ASSETS.glow),
    loadImg(KUR_ASSETS.sheet), loadImg(KUR_ASSETS.glow),
    loadImg(ASSETS.par.layer1), loadImg(ASSETS.par.layer2),
    loadImg(ASSETS.par.layer3), loadImg(ASSETS.par.planet),
  ]);
  const AW = atlasIm.width, AH = atlasIm.height, POS = ASSETS.pos;
  const KW = kAtlasIm.width, KH = kAtlasIm.height, KPOS = KUR_ASSETS.pos;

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

  // Dinamik açılır/kapanır kapılar: bu karelerdeki kapılar statik yerine her karede çizilir
  const DYN_DOOR_SET = new Set(['58,81', '58,82', '77,98', '77,99', '69,101', '70,101', '61,96']);
  const DYN_DOORS = META.doors.filter(([x, z]) => DYN_DOOR_SET.has(x + ',' + z));

  // --- lightmap (yalnız aktif bölgeyi fırınla -> ~80ms!) ---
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
  // Kütüphane ve Medbay Lobby'ye sıcak film ışığı takviyesi
  const BOOST = [
    [54.5, 83.2, 7.5, '#ffca82', 0.95],  // Kütüphane sıcak masa lambası
    [51.5, 83.0, 5.2, '#ffb668', 0.55],  // Matbaa bölgesi
    [73.5, 99.0, 8.0, '#d8f0ff', 0.95],  // Medbay Lobby ferah ışık
    [73.5, 98.8, 4.5, '#ffe5d0', 0.50],  // Kitap dağının sıcak vurgusu
    [60.5, 88.5, 7.0, '#dbe9ff', 0.55],  // Orta koridor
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
    uniform vec3 uAmb;
    uniform int uMode;
    uniform float uTintWarm;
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
      float dirShade = bill ? 1.05 : (vN.y > .5 ? 1.05 : (vN.z > .5 ? 0.90 : 0.78));
      vec3 L = (uAmb + lm * 0.92) * dirShade;
      L = L / (1.0 + max(max(L.r, L.g), L.b) * 0.22);
      L = mix(L, L * vec3(1.12, 1.02, 0.90), uTintWarm);
      vec3 c = alb * (L + vE);
      c = mix(c, alb * 1.18, g);
      if (uMode == 1) { o = vec4(c, t.a * vC.a); return; }
      o = vec4(c, g * .78);
    }`);
  const FSV = 'out vec2 v; void main(){ v=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(v*2.-1.,0.,1.); }';
  const space = prog(FSV, `
    in vec2 v; out vec4 o; uniform vec2 uR, uOff; uniform float uTime;
    uniform sampler2D uS1, uS2, uS3, uPl;
    vec4 lay(sampler2D t, vec2 q){ return texelFetch(t, ivec2(mod(floor(q),480.)), 0); }
    void main(){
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
  const comp = prog(FSV, `in vec2 v; out vec4 o; uniform sampler2D uT, uB, uB2; uniform float uFade, uFlash;
    void main(){ vec3 c=texture(uT,v).rgb + texture(uB,v).rgb*.68 + texture(uB2,v).rgb*.55;
      vec2 q=v-.5; c*=1.-dot(q,q)*.42; c+=vec3(uFlash*.35); c*=uFade; o=vec4(c,1.); }`);

  const mkTex = (f) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, f); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; };
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const tCol = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, atlasIm);
  const tKCol = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, kAtlasIm);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const tGlow = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, glowIm);
  const tKGlow = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, kGlowIm);
  const tLM = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, LW, LH, 0, gl.RGBA, gl.UNSIGNED_BYTE, lmData);
  const tPar = [par1, par2, par3, parPl].map((im) => { const t = mkTex(gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); return t; });

  // --- statik MetaStation geometrisi (aktif bölge) ---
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
  // AGENTS.md Kural 2: Medbay Lobby çekimlerinde kamera önü engeli (70..73, 101) yarı saydam kesit!
  const isLobbyCut = (x, z) => z === 101 && x >= 70 && x <= 73;
  for (const [x, z, ti, fi] of META.walls) {
    if (!inRgn(x, z)) continue;
    const cut = isLobbyCut(x, z), wm = cut ? 1 : 0, wa = cut ? 0.24 : 1;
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
    const cut = isLobbyCut(x, z), wm = cut ? 1 : 0, wa = cut ? 0.24 : 1, ga = cut ? 0.16 : 1;
    const wf = winFrames[wk] || 'winFrameR', wg = winGlass[wk] || 'glassR';
    flat(1, wg, x, z, x + 1, z + 1, WH + 0.005, { a: cut ? 0.14 : 0.34, e: 0.1 });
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
    const sn = SPRN[si], bump = isWin(x, z) ? 0.05 : 0;
    const dm = isGlass ? 1 : 0, de = isGlass ? 0.05 : 0.06;
    if (isEW) { faceX(dm, sn, z + 1, z, 0, 1.18, x + 0.505 + bump, EAST, { e: de }); faceX(dm, sn, z, z + 1, 0, 1.18, x + 0.495 + bump, WEST, { e: de }); }
    else { faceZ(dm, sn, x, x + 1, 0, 1.18, z + 0.855 + bump, { n: SOUTH, e: de }); sPush(dm, sn, [[x + 1, 1.18, z + 0.845 + bump], [x, 1.18, z + 0.845 + bump], [x, 0, z + 0.845 + bump], [x + 1, 0, z + 0.845 + bump]], { n: NORTH, e: de }); }
  }
  const _sampleCv = document.createElement('canvas'); _sampleCv.width = AW; _sampleCv.height = AH;
  const _sampleCtx = _sampleCv.getContext('2d'); _sampleCtx.drawImage(atlasIm, 0, 0);
  const _tintCache = new Map();
  function spriteTint(sn, fallback = [0.68, 0.71, 0.76]) {
    if (_tintCache.has(sn)) return _tintCache.get(sn);
    const s = POS[sn]; if (!s) return fallback;
    const d = _sampleCtx.getImageData(s[0], s[1], s[2], s[3]).data;
    let r = 0, gr = 0, b = 0, c = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 180) { r += d[i]; gr += d[i + 1]; b += d[i + 2]; c++; }
    if (!c) { _tintCache.set(sn, fallback); return fallback; }
    const mr = clamp(r / c / 255, 0.18, 0.92), mg = clamp(gr / c / 255, 0.18, 0.92), mb = clamp(b / c / 255, 0.18, 0.92);
    const res = [clamp(0.72 * 0.55 + mr * 0.45, 0.30, 0.92), clamp(0.74 * 0.55 + mg * 0.45, 0.30, 0.92), clamp(0.78 * 0.55 + mb * 0.45, 0.30, 0.92)];
    _tintCache.set(sn, res); return res;
  }
  const CAB_DIRS = [[2, 0, 1], [1, 0, -1], [4, 1, 0], [8, -1, 0]];
  function cabOpenDist(x, z, dx, dz) {
    for (let i = 1; i <= 4; i++) {
      const nx = x + dx * i, nz = z + dz * i;
      if (isWallOrWin(nx, nz) || isCab(nx, nz) || isTable(nx, nz)) return i - 1;
    }
    return 4;
  }
  function cabinetFace(x, z, boxDir) {
    const nsDoor = (isDoor(x - 1, z) && !isDoorEW(x - 1, z)) || (isDoor(x + 1, z) && !isDoorEW(x + 1, z));
    const ewDoor = (isDoor(x, z - 1) && isDoorEW(x, z - 1)) || (isDoor(x, z + 1) && isDoorEW(x, z + 1));
    let bestD = boxDir || 2, bestS = -1e9;
    for (const [d, fdx, fdz] of CAB_DIRS) {
      const bdx = -fdx, bdz = -fdz, fx = x + fdx, fz = z + fdz, bx = x + bdx, bz = z + bdz, sdx = -fdz, sdz = fdx;
      let s = 0;
      if (isWallOrWin(fx, fz)) s -= 1000;
      else if (isCab(fx, fz)) s -= 500;
      else if (isTable(fx, fz)) s -= 120;
      else if (isDoor(fx, fz)) s -= 15;
      if (isWallOrWin(bx, bz)) s += 100;
      else if (isCab(bx, bz)) s += 25;
      for (const sg of [-1, 1]) {
        const nx = x + sdx * sg, nz = z + sdz * sg;
        if (isCab(nx, nz)) { s += 35; if (isWallOrWin(nx + bdx, nz + bdz)) s += 80; }
        else if (isWallOrWin(nx, nz) && (isDoor(x - sdx * sg, z - sdz * sg) || isTable(x - sdx * sg, z - sdz * sg))) s += 45;
      }
      if ((d === 1 || d === 2) && nsDoor) s += 20;
      if ((d === 4 || d === 8) && ewDoor) s += 20;
      s += cabOpenDist(x, z, fdx, fdz) * 2;
      if (d === (boxDir || 2)) s += 3;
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
    const wa = (isLobbyCut(x, z) || (z === 100 && d === 2 && x >= 71 && x <= 72)) ? 0.24 : 1;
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
    // Medbay Lobby kitap dağının tam ortasındaki zemin temiz kalsın
    const sn = SPRN[si], s = POS[sn]; if (!s) continue;
    if (winDir) {
      const pk = `${x},${z},${winDir}`; if (winPaneSeen.has(pk)) continue; winPaneSeen.add(pk);
      if (winDir === 1) faceZ(1, sn, x, x + 1, 0, 1.08, z + 0.06, { e: 0.12 });
      else if (winDir === 2) faceZ(1, sn, x, x + 1, 0, 1.08, z + 0.94, { e: 0.12 });
      else if (winDir === 4) faceX(1, sn, z + 1, z, 0, 1.08, x + 0.94, EAST, { e: 0.12 });
      else if (winDir === 8) faceX(1, sn, z, z + 1, 0, 1.08, x + 0.06, WEST, { e: 0.12 });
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
    const vbo = gl.createBuffer(), vao = gl.createVertexArray();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
    [[3, 0], [2, 3], [3, 5], [4, 8], [1, 12], [2, 13]].forEach(([sz, o], i) => {
      gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, sz, gl.FLOAT, false, F * 4, o * 4);
    });
    return { vao, vbo, count: arr.length / F };
  }
  const statOp = makeVao(opArr), statAl = makeVao(alArr);
  const dynGeo = () => {
    const vbo = gl.createBuffer(), vao = gl.createVertexArray();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    [[3, 0], [2, 3], [3, 5], [4, 8], [1, 12], [2, 13]].forEach(([sz, o], i) => {
      gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, sz, gl.FLOAT, false, F * 4, o * 4);
    });
    return { vao, vbo };
  };
  const dDoor = dynGeo(), dDoorAl = dynGeo(), dKurOp = dynGeo(), dKurAl = dynGeo();

  // --- framebuffers ---
  let W = 0, H = 0, T = null;
  const empty = gl.createVertexArray();
  const target = (w, h) => {
    const t = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f, w, h };
  };
  function fit() {
    const r = stage.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.min(1920, Math.round(r.width * dpr))), h = Math.round(w * 9 / 16);
    if (w === W && h === H) return;
    W = cv.width = ov.width = w; H = cv.height = ov.height = h;
    if (T) { for (const k of ['main', 'a', 'b', 'c', 'd']) { gl.deleteTexture(T[k].t); gl.deleteFramebuffer(T[k].f); } gl.deleteRenderbuffer(T.rd); }
    T = { main: target(w, h), a: target(w >> 2, h >> 2), b: target(w >> 2, h >> 2), c: target(w >> 4, h >> 4), d: target(w >> 4, h >> 4), rd: gl.createRenderbuffer() };
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.main.f); gl.bindRenderbuffer(gl.RENDERBUFFER, T.rd);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, T.rd);
  }

  // --- kamera yardımcıları ---
  function camAt(C, t) {
    if (C.length < 2) { const c = C[0]; return { x: c[1], y: c[2], z: c[3], dist: c[4], tilt: c[5], yaw: c[6] || 0 }; }
    let i = 0; while (i < C.length - 2 && C[i + 1][0] <= t) i++;
    const a = C[i], b = C[i + 1], u = ss(a[0], b[0], t);
    return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u), z: lerp(a[3], b[3], u), dist: lerp(a[4], b[4], u), tilt: lerp(a[5], b[5], u), yaw: lerp(a[6] || 0, b[6] || 0, u) };
  }
  function pathAt(P, t) {
    if (P.length < 2) return { x: P[0][1], z: P[0][2], dir: P[0][3] || 's', moving: false };
    let i = 0; while (i < P.length - 2 && P[i + 1][0] <= t) i++;
    const a = P[i], b = P[i + 1], k = clamp((t - a[0]) / Math.max(0.001, b[0] - a[0]));
    const dx = b[1] - a[1], dz = b[2] - a[2], mv = Math.hypot(dx, dz) > 0.03 && t >= a[0] && t < b[0];
    return {
      x: lerp(a[1], b[1], k),
      z: lerp(a[2], b[2], k),
      dir: mv ? (Math.abs(dx) >= Math.abs(dz) ? (dx > 0 ? 'e' : 'w') : dz > 0 ? 's' : 'n') : (k >= 1 ? b[3] : a[3]) || 's',
      moving: mv,
    };
  }
  function makeVP(c, asp) {
    const dist = c.dist * 1.378, t = c.tilt * Math.PI / 180, w = c.yaw * Math.PI / 180;
    const ct = Math.cos(t), st = Math.sin(t), cw = Math.cos(w), sw = Math.sin(w);
    const f = [-sw * ct, -st, -cw * ct], r = [cw, 0, -sw], u = [-sw * st, ct, -cw * st];
    const e = [c.x - f[0] * dist, c.y - f[1] * dist, c.z - f[2] * dist];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const k = 1 / Math.tan(11 * Math.PI / 180), n = 1, fr = 700, A = (fr + n) / (n - fr), B = 2 * fr * n / (n - fr);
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

  // --- dinamik çizim yardımcıları ---
  let kOp = [], kAl = [], sayList = [], hudList = [];
  const kBB = (n, x, z, o = {}, alphaPass = 0) => {
    const s = KPOS[n]; if (!s) return;
    const sc = o.s || 1, w = s[2] / 32 * sc * (o.sx || 1), h = s[3] / 32 * sc * YS * (o.sy || 1), y = o.y || 0;
    const rot = o.rot || 0;
    let dx0 = -w / 2, dx1 = w / 2, dy0 = 0, dy1 = h;
    if (rot) {
      const c = Math.cos(rot), sn = Math.sin(rot);
      const pts = [[dx0, dy1], [dx1, dy1], [dx1, dy0], [dx0, dy0]].map(([ax, ay]) => {
        const cy = ay - h / 2;
        return [ax * c - cy * sn, ax * sn + cy * c + h / 2];
      });
      const arr = alphaPass ? kAl : kOp;
      const [sx, sy, sw, sh_] = s, uv = [[0, 0], [sw, 0], [sw, sh_], [0, sh_]];
      const col = o.tint || ONE, a = o.a ?? 1, e = o.e ?? 0.14;
      for (const k of ORD) arr.push(x, y + pts[k][1], z, sx + uv[k][0], sy + uv[k][1], 0, 0, 0, col[0], col[1], col[2], a, e, pts[k][0], 1.0);
      return;
    }
    pushTo(alphaPass ? kAl : kOp, KPOS, n, [[x, y + dy1, z], [x, y + dy1, z], [x, y + dy0, z], [x, y + dy0, z]], {
      tint: o.tint || ONE, a: o.a ?? 1, e: o.e ?? 0.14, bill: [dx0, dx1, dx1, dx0, 1.0],
    });
  };
  const kShadow = (x, z, r = 0.38, a = 0.62) => {
    pushTo(kAl, KPOS, 'blob', [[x - r, 0.042, z - r * 0.65], [x + r, 0.042, z - r * 0.65], [x + r, 0.042, z + r * 0.65], [x - r, 0.042, z + r * 0.65]], { n: UP, a });
  };
  const kGlow = (x, y, z, r, col, a) => {
    pushTo(kAl, KPOS, 'halo', [[x, y + r, z], [x, y + r, z], [x, y - r, z], [x, y - r, z]], { tint: col, a, e: 0.4, bill: [-r, r, r, -r, 1.0] });
  };
  // SS13 oturma yükseltileri (chair.dm: z_add px / 32 * YS — ayrı oturan sprite çizilmez!)
  const SEAT_Z = { chair: 0, plastic: 2 / 32 * YS, stool: 4 / 32 * YS, mime: 5 / 32 * YS, bar: 7 / 32 * YS };
  function drawActor(who, x, z, dir, o = {}) {
    // SS13 hareket kuralı: yürüme/zıplama animasyonu YOK (yalnız glide + 4 yön değişimi)
    const seatY = o.seat ? (SEAT_Z[o.seat] ?? 0) : 0;
    const baseY = (o.y || 0) + seatY;
    const shX = o.shake ? Math.sin(o.t * 48 + (o.phase || 0)) * o.shake : 0;
    const sc = o.s || 1.12;
    if (!o.noShadow) kShadow(x, z, 0.36);
    kBB(`${who}_${dir}0`, x + shX, z, { y: baseY, s: sc, rot: o.rot || 0, e: o.e ?? 0.18, tint: o.tint });
    if (o.carry === 'box') {
      kBB('hand_box', x + shX, z + (dir === 'n' ? -0.1 : 0.14), { y: baseY + 0.38, s: 0.96, rot: 0, e: 0.18 });
      if (o.doubleBox) kBB('hand_box', x + shX + 0.02, z + (dir === 'n' ? -0.1 : 0.15), { y: baseY + 0.72, s: 0.88, rot: 0, e: 0.18 });
    } else if (o.carry === 'paper' && KPOS[`inhand_paper_r_${dir}`]) {
      kBB(`inhand_paper_r_${dir}`, x + shX, z + (dir === 'n' ? -0.02 : 0.02), { y: baseY, s: sc, e: 0.22 });
    } else if (o.carry === 'clip' && KPOS[`inhand_clip_r_${dir}`]) {
      kBB(`inhand_clip_r_${dir}`, x + shX, z + (dir === 'n' ? -0.02 : 0.02), { y: baseY, s: sc, e: 0.2 });
    } else if (o.carry === 'book') {
      // Kasıtlı yakın plan / hikâye vurgusu (hero prop): kırmızı-altın CH özel baskısı
      kBB('book_ch', x + shX + (dir === 'w' ? -0.22 : 0.22), z + 0.12, { y: baseY + 0.40, s: 0.72, e: 0.25 });
    }
  }
  const tell = (who, txt, x, z, a, b, t, col = '#ffffff', y = 1.48) => {
    if (t >= a && t <= b) sayList.push({ who, txt, x, y, z, col, k: ss(a, a + 0.14, t), a: 1 - ss(b - 0.2, b, t) });
  };

  // --- DEV KİTAP DAĞI (Medbay Lobby: x=73.5, z=99.0) ---
  // Taban kutular + üst üste binmiş renkli kitap yığınları + kırmızı/altın CH baskıları + zirvede tabela!
  const MTN_CX = 73.5, MTN_CZ = 99.1;
  const MTN_ITEMS = [];
  // Katman 0: geniş kutu & kitap yığını tabanı (11 parça)
  [[-1.35, 0.25, 'crate_ch', 1.0], [-0.55, 0.35, 'crate_ch_open', 1.04], [0.25, 0.32, 'crate_ch', 1.02], [1.05, 0.25, 'crate_ch_open', 1.0],
   [-1.05, -0.35, 'crate_ch_open', 1.0], [-0.25, -0.4, 'book_pile_l', 1.05], [0.55, -0.35, 'crate_ch', 1.02], [1.28, -0.25, 'book_pile_s', 1.0],
   [-1.55, -0.05, 'book_pile_s', 0.95], [1.52, 0.05, 'crate_ch', 0.92], [0.0, 0.55, 'book_pile_l', 0.96]].forEach(([dx, dz, sp, sc], i) => {
    MTN_ITEMS.push({ dx, dz, y: 0.0, sp, sc, layer: 0, idx: i });
  });
  // Katman 1 (y = 0.72)
  [[-0.95, 0.18, 'crate_ch', 0.96], [-0.25, 0.22, 'book_pile_l', 1.02], [0.45, 0.18, 'crate_ch_open', 0.98], [0.95, 0.12, 'book_pile_s', 0.98],
   [-0.65, -0.24, 'crate_ch_open', 0.96], [0.1, -0.25, 'crate_ch', 0.98], [0.7, -0.22, 'book_pile_l', 0.96]].forEach(([dx, dz, sp, sc], i) => {
    MTN_ITEMS.push({ dx, dz, y: 0.68, sp, sc, layer: 1, idx: i });
  });
  // Katman 2 (y = 1.38)
  [[-0.62, 0.12, 'crate_ch_open', 0.94], [0.05, 0.15, 'crate_ch', 0.96], [0.62, 0.08, 'book_pile_l', 0.94],
   [-0.3, -0.18, 'book_pile_l', 0.95], [0.35, -0.16, 'crate_ch_open', 0.92]].forEach(([dx, dz, sp, sc], i) => {
    MTN_ITEMS.push({ dx, dz, y: 1.34, sp, sc, layer: 2, idx: i });
  });
  // Katman 3 (y = 1.98)
  [[-0.34, 0.06, 'crate_ch', 0.9], [0.32, 0.05, 'book_pile_l', 0.92], [0.0, -0.12, 'crate_ch_open', 0.9]].forEach(([dx, dz, sp, sc], i) => {
    MTN_ITEMS.push({ dx, dz, y: 1.96, sp, sc, layer: 3, idx: i });
  });
  // Katman 4 (zirve!)
  MTN_ITEMS.push({ dx: 0.0, dz: 0.04, y: 2.58, sp: 'book_pile_l', sc: 0.92, layer: 4, idx: 0 });
  MTN_ITEMS.push({ dx: 0.0, dz: 0.08, y: 3.18, sp: 'book_ch_gold', sc: 1.0, layer: 4, idx: 1 });
  // Çevreye saçılmış tekil kitaplar
  const SCATTER_BOOKS = ['book_ch', 'book_ch_gold', 'book1', 'book2', 'book4', 'book6', 'chuuni_manga', 'book_pirate', 'book_ch'];

  function drawMountain(buildK, collapseT, rt) {
    // buildK: 0..1 (katman katman büyür), collapseT: >=0 çığ animasyonu!
    const total = MTN_ITEMS.length;
    if (buildK <= 0.01) return;
    kShadow(MTN_CX, MTN_CZ, 2.2 * Math.min(1, buildK * 1.4), 0.58 * Math.min(1, buildK));
    const shown = Math.ceil(buildK * total);
    MTN_ITEMS.forEach((it, idx) => {
      if (idx >= shown) return;
      const appear = clamp((buildK * total - idx) * 1.8);
      const dropY = (1 - ss(0, 1, appear)) * 1.6;
      let px = MTN_CX + it.dx, pz = MTN_CZ + it.dz, py = it.y + dropY, rot = 0;
      if (collapseT > 0) {
        const seed = idx + 11;
        const ang = (hash(seed, 1) * Math.PI * 2);
        const spd = 1.1 + hash(seed, 2) * 2.1 + it.layer * 0.4;
        const ct = Math.min(collapseT, 1.4);
        const drift = ss(0, 0.85, ct);
        px = clamp(px + Math.cos(ang) * spd * drift * 0.92, 70.4, 76.5);
        pz = clamp(pz + Math.sin(ang) * spd * drift * 0.58, 97.6, 100.6);
        py = Math.max(0.02 + (idx % 3) * 0.14, py + (1.6 + it.layer * 0.4) * ct - 4.8 * ct * ct);
        rot = (hash(seed, 3) - 0.5) * 4.5 * drift;
      } else if (buildK >= 0.99 && it.layer >= 3) {
        // Zirve çok hafif sallansın (tehlikeli denge!)
        px += Math.sin(rt * 3.1 + idx) * 0.012;
      }
      kBB(it.sp, px, pz, { y: py, s: it.sc * (0.65 + 0.35 * ss(0, 1, appear)), rot, e: it.sp === 'book_ch_gold' ? 0.42 : 0.16 });
    });
    // Zirve tabelası ("CH 500!")
    if (buildK >= 0.92) {
      const sk = ss(0.92, 1.0, buildK);
      let sx = MTN_CX, sz = MTN_CZ + 0.16, sy = 3.55 - (1 - sk) * 0.5, rot = 0;
      if (collapseT > 0) {
        const ct = Math.min(collapseT, 1.2);
        sx = clamp(sx + 1.4 * ss(0, 0.9, ct), 70.6, 76.3);
        sz = clamp(sz + 0.7 * ss(0, 0.9, ct), 97.7, 100.5);
        sy = Math.max(0.2, sy + 1.2 * ct - 5.2 * ct * ct);
        rot = 1.2 * ss(0, 0.9, ct);
      }
      kBB('peak_sign', sx, sz, { y: sy, s: 1.05 * sk, rot, e: 0.25 });
      if (collapseT <= 0) kGlow(sx, sy + 0.25, sz + 0.05, 1.2, [1, 0.85, 0.4], 0.18 * sk);
    }
    // Çığ sırasında etrafa savrulan onlarca kitap!
    if (collapseT > 0) {
      for (let i = 0; i < 24; i++) {
        const ct = Math.max(0, collapseT - hash(i, 4) * 0.18);
        const ang = hash(i, 5) * Math.PI * 2;
        const spd = 1.8 + hash(i, 6) * 2.6;
        const bx = clamp(MTN_CX + Math.cos(ang) * spd * Math.min(ct, 1.35), 70.4, 76.5);
        const bz = clamp(MTN_CZ + Math.sin(ang) * spd * 0.65 * Math.min(ct, 1.35), 97.6, 100.6);
        const by = Math.max(0.04, 1.2 + hash(i, 7) * 2.2 + (2.5 + hash(i, 8)) * ct - 5.4 * ct * ct);
        kBB(SCATTER_BOOKS[i % SCATTER_BOOKS.length], bx, bz, { y: by, s: 0.76, rot: ct * (hash(i, 9) - 0.5) * 9, e: 0.2 });
      }
    }
  }

  // --- Karakter renkleri ve kartları ---
  const SAY_COL = {
    kur: '#ffd699',
    dok1: '#a8d8ff',
    dok2: '#a4f5b8',
    dok3: '#ffb0c4',
    dok4: '#ffe9a8',
    cmo: '#ff8a80',
  };
  const CARDS = [
    [2.0, 'MEDBAY EKİBİ', 'DR. BORA & DÖRT ŞAKACI'],
    [9.5, 'KÜTÜPHANE', 'KÜRATÖR SELİM'],
    [51.0, 'BAŞHEKİM', 'CMO GİRİŞİ'],
  ];
  const CAPS = [
    [0.4, 4.6, 'MetaStation · Gece vardiyası. Medbay bomboştu.'],
    [8.2, 12.2, 'Beş dakika sonra: Kütüphane.'],
    [17.4, 21.8, 'Matbaa son hız çalışmaya başladı.'],
    [28.4, 33.0, '500 cilt, 12 kutu. Medbay yolunda konvoy!'],
    [38.4, 43.2, 'Medbay girişi yavaş yavaş kayboluyordu...'],
    [50.4, 54.4, 'Tam o sırada vardiya denetimi başladı.'],
    [61.5, 66.2, 'Alt raftan sadece BİR kitap çekti.'],
    [70.2, 75.5, '500 baskı · 0 hasta · 1 dev dağ.'],
  ];

  // --- Sahne zaman çizelgesi (76 sn) ---
  function sceneAt(t) {
    if (t < 8) return 0;      // Medbay Lobby: sıkıntı
    if (t < 17) return 1;     // Kütüphane: siparişi verme
    if (t < 28) return 2;     // Kütüphane: matbaa montajı
    if (t < 38) return 3;     // Orta koridor: kutulu konvoy
    if (t < 50) return 4;     // Medbay Lobby: dağ inşası
    if (t < 61) return 5;     // CMO girişi & şok
    if (t < 69) return 6;     // Çığ!
    return 7;                 // Final panorama
  }

  function updateWorld(t) {
    kOp = []; kAl = []; sayList = []; hudList = [];
    const sc = sceneAt(t);
    let cam, amb = [0.22, 0.24, 0.30], warm = 0.0, flash = 0, shake = 0, fade = ss(0, 0.8, t);
    // Varsayılan kapılar kapalı (0 = kapalı, 1 = açık)
    const openDoors = {};

    if (sc === 0) {
      // SAHNE 1 (0..8): Medbay Lobby — 4 sıkılmış doktor
      const lt = t;
      cam = camAt([[0, 73.5, 0.5, 99.1, 13.5, 35, 0], [4, 73.5, 0.5, 99.2, 11.4, 34, -3], [8, 73.5, 0.5, 99.2, 10.6, 33, 3]], lt);
      drawActor('dok1', 72.1, 99.1, 'e', { t, phase: 0 });
      drawActor('dok2', 73.1, 99.5, 'n', { t, phase: 1.2, carry: 'clip' });
      drawActor('dok3', 74.1, 99.1, 'w', { t, phase: 2.3 });
      drawActor('dok4', 75.0, 99.5, 'w', { t, phase: 3.1 });
      tell('dok1', 'Hasta yok...', 72.1, 99.1, 1.0, 2.7, lt, SAY_COL.dok1);
      tell('dok2', 'Üç saattir sessiz.', 73.1, 99.5, 2.4, 4.1, lt, SAY_COL.dok2);
      tell('dok3', 'Kafamda çok kötü bir fikir var.', 74.1, 99.1, 3.8, 5.8, lt, SAY_COL.dok3);
      tell('dok1', 'Kütüphaneye gidelim!', 72.1, 99.1, 5.6, 7.6, lt, SAY_COL.dok1);
      tell('dok4', 'Küratörü uyandıralım.', 75.0, 99.5, 6.2, 7.8, lt, SAY_COL.dok4);
      fade *= 1 - ss(7.5, 8.0, t);
    } else if (sc === 1) {
      // SAHNE 2 (8..17): Kütüphane — Küratörden "Cuckold Hikayesi" siparişi
      const lt = t - 8;
      warm = 0.55;
      cam = camAt([[0, 54.4, 0.55, 83.2, 12.6, 34, 2], [4.5, 54.2, 0.6, 83.5, 10.6, 33, -2], [9, 54.4, 0.65, 84.3, 9.0, 32, 0]], lt);
      openDoors['58,81'] = openDoors['58,82'] = ss(0, 0.5, lt) * (1 - ss(2.2, 2.8, lt));
      // Kütüphane makineleri
      kBB('binder', 51.5, 83.55, { s: 1.08 }); kBB('photocopier', 52.55, 83.55, { s: 1.08 });
      // Küratör masasının arkasında
      drawActor('kur', 54.5, 85.4, 'n', { t, phase: 0.4, carry: 'book', shake: lt > 4.6 && lt < 5.6 ? 0.04 : 0 });
      const d1 = pathAt([[0, 57.8, 82.0, 'w'], [1.9, 54.4, 82.8, 's'], [9, 54.4, 82.8, 's']], lt);
      const d2 = pathAt([[0.3, 57.8, 81.8, 'w'], [2.2, 53.3, 82.4, 's'], [9, 53.3, 82.4, 's']], lt);
      const d3 = pathAt([[0.5, 57.9, 82.3, 'w'], [2.5, 55.6, 82.4, 's'], [9, 55.6, 82.4, 's']], lt);
      const d4 = pathAt([[0.7, 57.9, 82.1, 'w'], [2.8, 56.5, 82.8, 'w'], [9, 56.5, 82.8, 'w']], lt);
      drawActor('dok1', d1.x, d1.z, d1.dir, { t, moving: d1.moving, carry: 'paper', phase: 0 });
      drawActor('dok2', d2.x, d2.z, d2.dir, { t, moving: d2.moving, phase: 1.1 });
      drawActor('dok3', d3.x, d3.z, d3.dir, { t, moving: d3.moving, phase: 2.2 });
      drawActor('dok4', d4.x, d4.z, d4.dir, { t, moving: d4.moving, phase: 3.3 });
      tell('dok1', 'Acil baskı lazım. Tıbbi kaynak.', 54.4, 82.8, 2.0, 3.6, lt, SAY_COL.dok1);
      tell('kur', 'Başlığı ne?', 54.5, 85.4, 3.3, 4.5, lt, SAY_COL.kur, 1.55);
      tell('dok2', 'Cuckold Hikayesi.', 53.3, 82.4, 4.3, 6.2, lt, SAY_COL.dok2);
      tell('kur', '...Efendim?', 54.5, 85.4, 5.2, 6.7, lt, SAY_COL.kur, 1.55);
      tell('dok3', '500 adet.', 55.6, 82.4, 6.4, 7.9, lt, SAY_COL.dok3);
      tell('dok4', 'Ciltli olsun.', 56.5, 82.8, 6.9, 8.3, lt, SAY_COL.dok4);
      tell('kur', 'İstasyon buna hazır değil.', 54.5, 85.4, 7.5, 9.0, lt, SAY_COL.kur, 1.55);
      if (lt > 4.25 && lt < 4.55) shake = 0.08 * hit(lt, 4.25, 10);
      fade = ss(0, 0.35, lt);
    } else if (sc === 2) {
      // SAHNE 3 (17..28): Matbaa montajı — binder & photocopier patlar gibi kitap basar!
      const lt = t - 17;
      warm = 0.62;
      const pct = clamp(lt / 9.2);
      const count = Math.min(500, Math.round(pct * pct * 500 + (pct > 0.02 ? 12 : 0)));
      cam = camAt([[0, 53.2, 0.55, 82.8, 11.4, 35, -3], [5, 52.8, 0.55, 82.9, 10.6, 36, 4], [11, 52.6, 0.55, 82.7, 11.8, 35, -2]], lt);
      const blink = Math.floor(lt * 10) % 2;
      const vib = Math.sin(lt * 46) * 0.025;
      // Çalışan makineler
      kBB(blink ? 'binder1' : 'binder2', 51.5 + vib, 83.55, { s: 1.12, e: 0.32 });
      kBB(blink ? 'photocopier1' : 'photocopier2', 52.55 - vib, 83.55, { s: 1.12, e: 0.32 });
      kGlow(52.0, 0.8, 83.6, 1.5, [1, 0.85, 0.45], 0.25 + blink * 0.14);
      // Uçan sayfalar ve fırlayan kitaplar
      for (let i = 0; i < 10; i++) {
        const ph = (lt * 2.2 + i * 0.37) % 1;
        const bx = lerp(52.0, 50.6 + (i % 4) * 0.62, ph);
        const bz = lerp(83.4, 81.8 + Math.floor(i / 4) * 0.52, ph);
        const by = 0.65 + Math.sin(ph * Math.PI) * 1.15;
        kBB(i % 3 === 0 ? 'paper_words' : (i % 5 === 0 ? 'book_ch_gold' : 'book_ch'), bx, bz, { y: by, s: 0.62, rot: ph * 6 + i, e: 0.26 });
      }
      // Büyüyen kutu yığınları
      const nCrates = Math.min(9, Math.floor(lt / 0.95) + 1);
      [[50.2, 81.6], [50.9, 81.6], [51.6, 81.7], [50.4, 82.3], [51.1, 82.4], [50.5, 81.6, 0.64], [51.2, 81.7, 0.64], [50.8, 82.3, 0.64], [50.85, 81.9, 1.26]].slice(0, nCrates).forEach(([cx, cz, cy = 0], i) => {
        kShadow(cx, cz, 0.36);
        kBB(i % 2 === 0 ? 'crate_ch_open' : 'crate_ch', cx, cz, { y: cy, s: 0.94 });
      });
      drawActor('kur', 53.6, 83.6, 'w', { t, shake: 0.035, carry: 'book' });
      drawActor('dok1', 54.6, 82.2, 'w', { t, carry: 'box' });
      drawActor('dok2', 55.6, 82.7, 'w', { t, carry: 'clip' });
      drawActor('dok3', 52.8 + Math.sin(lt * 3.5) * 0.5, 81.6, 's', { t, moving: true, carry: 'box', doubleBox: true });
      drawActor('dok4', 53.9, 81.7, 'w', { t, carry: 'box' });
      tell('kur', 'Kartuş bitti!!', 53.6, 83.6, 1.0, 2.8, lt, SAY_COL.kur);
      tell('dok1', 'Kargodan getirttik, devam!', 54.6, 82.2, 2.3, 4.4, lt, SAY_COL.dok1);
      tell('kur', 'Bunu tarihe nasıl anlatacağım...', 53.6, 83.6, 4.9, 7.2, lt, SAY_COL.kur);
      tell('dok2', 'Edebiyat acı ister.', 55.6, 82.7, 6.8, 8.9, lt, SAY_COL.dok2);
      tell('dok3', '500 TAMAM!', 52.8, 81.6, 9.2, 10.9, lt, '#ffe066');
      hudList.push([`BASILAN: ${count} / 500`, count >= 500 ? '#9dffb0' : '#ffd166']);
      flash = hit(lt, 9.2, 8) * 0.45;
      shake = (blink ? 0.025 : 0) + hit(lt, 9.2, 6) * 0.08;
    } else if (sc === 3) {
      // SAHNE 4 (28..38): Gerçek MetaStation Orta Koridoru — kutulu konvoy!
      const lt = t - 28;
      // Kütüphane kapısından (58.5, 82) çıkıp koridor boyunca güneye (60.5, 93) yürüyorlar!
      openDoors['58,81'] = openDoors['58,82'] = 1 - ss(2.4, 3.3, lt);
      const leadZ = lerp(82.2, 92.6, clamp(lt / 9.2));
      cam = { x: 60.5, y: 0.55, z: clamp(leadZ - 1.5, 82.5, 91.5), dist: 12.2, tilt: 36, yaw: 0 };
      const convoy = [
        ['dok1', 0.0, 'box', true],
        ['dok3', 1.35, 'box', true],
        ['dok4', 2.65, 'box', false],
        ['dok2', 3.9, 'box', false],
        ['kur', 5.2, 'clip', false],
      ];
      convoy.forEach(([who, lag, carry, dbl], i) => {
        const z_ = lerp(82.0, 92.8, clamp((lt - lag * 0.25) / 8.8)) - lag * 0.65;
        const x_ = z_ < 82.8 ? lerp(56.5, 60.5, ss(79.5, 82.8, z_)) : 60.5 + (i % 2 === 0 ? -0.25 : 0.25);
        const dir = z_ < 82.6 ? 'e' : 's';
        drawActor(who, x_, clamp(z_, 81.8, 93.8), dir, { t, moving: true, carry, doubleBox: dbl, phase: i * 1.1 });
      });
      tell('dok3', 'Sıra bozulmasın!', 60.7, clamp(leadZ - 1.0, 82.5, 93), 1.4, 3.4, lt, SAY_COL.dok3);
      tell('dok4', 'Denge, denge!', 60.3, clamp(leadZ - 1.8, 82.5, 93), 3.6, 5.5, lt, SAY_COL.dok4);
      tell('dok1', 'Bu bir sanat eseri.', 60.3, clamp(leadZ, 82.5, 93), 5.6, 7.6, lt, SAY_COL.dok1);
      tell('kur', 'Beni bu suça yazmayın.', 60.3, clamp(leadZ - 3.3, 82.5, 93), 7.2, 9.8, lt, SAY_COL.kur);
      hudList.push(['HEDEF: MEDBAY LOBBY', '#9ad1ff']);
    } else if (sc === 4) {
      // SAHNE 5 (38..50): Medbay Lobby'de dev kitap dağı inşa ediliyor!
      const lt = t - 38;
      const buildK = ss(0.4, 9.6, lt);
      cam = camAt([[0, 73.5, 0.9, 99.1, 15.6, 34, -4], [6, 73.5, 1.25, 99.1, 16.4, 31, 4], [12, 73.5, 1.45, 99.1, 17.2, 29, 0]], lt);
      openDoors['77,98'] = openDoors['77,99'] = 1 - ss(1.5, 2.5, lt);
      drawMountain(buildK, 0, t);
      const bobX = Math.sin(lt * 2.8) * 0.25;
      drawActor('dok1', 71.3 + bobX, 99.7, 'e', { t, moving: lt < 9.5, carry: lt < 9.0 && Math.floor(lt * 1.4) % 2 === 0 ? 'box' : null, phase: 0 });
      drawActor('dok2', 72.3, 100.3, 'n', { t, carry: 'clip', phase: 1 });
      drawActor('dok3', 75.7 - bobX, 99.6, 'w', { t, moving: lt < 9.5, carry: lt < 9.0 ? 'box' : null, doubleBox: true, phase: 2 });
      drawActor('dok4', 74.8, 100.3, 'n', { t, phase: 3 });
      drawActor('kur', 70.6, 100.1, 'e', { t, shake: 0.02, phase: 4 });
      tell('dok4', 'Biraz daha sola!', 74.8, 100.3, 1.2, 3.3, lt, SAY_COL.dok4);
      tell('dok3', 'Zirve tamam!', 75.7, 99.6, 5.2, 7.2, lt, SAY_COL.dok3);
      tell('dok2', 'Pulitzer garanti.', 72.3, 100.3, 7.4, 9.4, lt, SAY_COL.dok2);
      tell('dok1', 'Efsane!', 71.3, 99.7, 9.6, 11.7, lt, '#ffe066');
      tell('kur', '...', 70.6, 100.1, 9.8, 11.7, lt, SAY_COL.kur);
      const mH = (buildK * 4.6).toFixed(1);
      hudList.push([`YÜKSEKLİK: ${mH}m${buildK >= 0.99 ? ' — ZİRVE!' : ''}`, buildK >= 0.99 ? '#9dffb0' : '#ffd166']);
      if (lt > 9.5 && lt < 10.1) shake = 0.08 * hit(lt, 9.5, 9);
      flash = hit(lt, 9.6, 8) * 0.35;
    } else if (sc === 5) {
      // SAHNE 6 (50..61): Başhekim (CMO) kapıdan girer ve şok olur!
      const lt = t - 50;
      openDoors['77,98'] = openDoors['77,99'] = ss(0.1, 0.7, lt) * (1 - ss(2.6, 3.4, lt));
      cam = camAt([[0, 74.6, 1.35, 99.1, 16.8, 31, 0], [3.2, 74.1, 1.45, 99.1, 15.8, 30, -3], [11, 73.7, 1.45, 99.1, 15.2, 30, 0]], lt);
      drawMountain(1, 0, t);
      const cmoP = pathAt([[0, 78.6, 98.9, 'w'], [2.0, 76.1, 99.1, 'w'], [11, 75.5, 99.3, 'w']], lt);
      drawActor('cmo', cmoP.x, cmoP.z, cmoP.dir, { t, moving: cmoP.moving, shake: lt > 2.2 && lt < 3.4 ? 0.04 : 0, carry: lt > 6.0 ? 'book' : null });
      drawActor('dok1', 71.3, 99.7, 'e', { t });
      drawActor('dok2', 72.3, 100.3, 'e', { t });
      drawActor('dok3', 75.2, 100.2, 'n', { t });
      drawActor('dok4', 74.3, 100.4, 'n', { t });
      drawActor('kur', 70.3, 100.2, 'e', { t, shake: lt > 7.6 ? 0.05 : 0 });
      tell('cmo', '...', 76.1, 99.1, 2.1, 3.3, lt, SAY_COL.cmo);
      tell('cmo', 'Bu ne?', 76.1, 99.1, 3.4, 5.1, lt, SAY_COL.cmo);
      tell('dok1', 'Kültür hizmeti, şefim.', 71.3, 99.7, 4.6, 6.5, lt, SAY_COL.dok1);
      tell('cmo', 'Kapağını okuyayım...', 75.5, 99.3, 6.1, 7.9, lt, SAY_COL.cmo);
      tell('cmo', 'Küratörü çağırın.', 75.5, 99.3, 7.9, 9.7, lt, '#ff5a4e');
      tell('kur', 'Ben sadece bastım!', 70.3, 100.2, 9.0, 10.9, lt, SAY_COL.kur);
      if (lt > 2.0 && lt < 2.5) shake = 0.1 * hit(lt, 2.0, 9);
    } else if (sc === 6) {
      // SAHNE 7 (61..69): CMO alttan bir kitap çeker -> ÇIĞ!
      const lt = t - 61;
      const colT = Math.max(0, lt - 0.9);
      cam = camAt([[0, 73.7, 1.0, 99.1, 13.0, 32, 0], [1.2, 73.5, 0.7, 99.2, 14.5, 34, 2], [8, 73.5, 0.7, 99.2, 15.2, 36, -2]], lt);
      drawMountain(1, colT, t);
      const buried = colT > 0.45;
      drawActor('cmo', 75.4, 99.3, 'w', { t, rot: buried ? -1.35 : 0, y: buried ? -0.05 : 0, shake: lt < 0.9 ? 0.03 : 0, carry: lt < 0.9 ? 'book' : null });
      drawActor('dok1', 71.3, 99.7, 'e', { t, rot: buried ? 1.25 : 0 });
      drawActor('dok2', 72.3, 100.3, 'n', { t, rot: buried ? -1.1 : 0 });
      drawActor('dok3', 75.0, 100.3, 'n', { t, rot: buried ? 1.3 : 0 });
      drawActor('dok4', 74.0, 100.4, 'n', { t, rot: buried ? -1.2 : 0 });
      drawActor('kur', 70.3, 100.2, 'e', { t });
      tell('dok3', 'Hâlâ 499 tane sağlam!', 75.0, 100.3, 2.3, 4.6, lt, SAY_COL.dok3);
      tell('dok2', 'İkinci baskı?', 72.3, 100.3, 4.1, 6.2, lt, SAY_COL.dok2);
      tell('cmo', 'Hepiniz kovuldunuz.', 75.4, 99.3, 5.4, 7.8, lt, '#ff5a4e');
      if (colT > 0 && colT < 1.2) shake = hit(colT, 0.15, 4) * 0.28 + hit(colT, 0.55, 5) * 0.18;
      if (colT > 0 && colT < 0.4) flash = hit(colT, 0.05, 8) * 0.45;
    } else {
      // SAHNE 8 (69..76): Final panorama — Medbay & Kütüphane üstten sinematik çekiş
      const lt = t - 69;
      cam = camAt([[0, 73.5, 0.7, 99.2, 15.2, 36, -2], [7, 64.0, 0.6, 92.0, 48.0, 56, 4]], lt);
      drawMountain(1, 1.4, t);
      drawActor('cmo', 75.4, 99.3, 's', { t });
      drawActor('kur', 70.3, 100.2, 's', { t });
      drawActor('dok1', 71.3, 99.7, 's', { t });
      drawActor('dok2', 72.3, 100.3, 's', { t });
      drawActor('dok3', 75.0, 100.3, 's', { t });
      drawActor('dok4', 74.0, 100.4, 's', { t });
    }

    // Dinamik kapı geometrisi (camlı kapılar yarı saydam alfa geçişinde, katı kapılar opak geçişte!)
    const ddOpArr = [], ddAlArr = [];
    for (const [x, z, si, isEW, isGlass] of DYN_DOORS) {
      const k = openDoors[x + ',' + z] || 0;
      const sn = SPRN[si], s = POS[sn]; if (!s) continue;
      const slide = k * 0.88, w_ = 1 - slide;
      if (w_ <= 0.04) continue;
      const target = isGlass ? ddAlArr : ddOpArr;
      const de = isGlass ? 0.05 : 0.06;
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
    gl.bindBuffer(gl.ARRAY_BUFFER, dKurOp.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(kOp), gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, dKurAl.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(kAl), gl.DYNAMIC_DRAW);

    cam.x += Math.sin(t * 29) * shake;
    cam.y += Math.cos(t * 33) * shake * 0.6;
    return { cam, amb, warm, flash, fade, ddCount: ddOpArr.length / F, ddAlCount: ddAlArr.length / F, kOpCount: kOp.length / F, kAlCount: kAl.length / F };
  }

  // --- Ses Motoru (kodla üretilen komik sneaky-synth + normalize edilmiş PsychonautStationMy SFX) ---
  const FX = [
    [8.0, 'doorO', 0.42], [10.4, 'doorC', 0.34],
    [12.3, 'piano', 0.72], // "Cuckold Hikayesi."
    [14.4, 'page1', 0.50], [15.4, 'twobeep', 0.32],
    [17.1, 'beep', 0.34], [17.8, 'page2', 0.45], [18.5, 'pop', 0.40], [19.4, 'beep', 0.32],
    [20.2, 'page3', 0.44], [21.1, 'pop', 0.38], [22.0, 'kaching', 0.38], [23.1, 'page1', 0.42],
    [24.0, 'pop', 0.40], [25.0, 'beep', 0.32], [26.2, 'ping', 0.38],
    [28.0, 'doorO', 0.42], [30.6, 'doorC', 0.34],
    [38.0, 'doorO', 0.38],
    [39.0, 'drop1', 0.42], [40.4, 'drop2', 0.44], [41.8, 'drop1', 0.44], [43.2, 'drop2', 0.46],
    [44.6, 'drop1', 0.46], [46.0, 'drop2', 0.48], [47.6, 'ping', 0.42], [48.2, 'honk', 0.36],
    [50.1, 'doorO', 0.44], [52.2, 'piano', 0.80], // CMO şok!
    [56.2, 'page2', 0.52], [58.0, 'twobeep', 0.34],
    [61.9, 'boing', 0.55], [62.15, 'tableslam', 0.72], [62.42, 'drop2', 0.65],
    [62.65, 'woodhit', 0.62], [62.88, 'bonk', 0.58], [63.15, 'drop1', 0.55],
    [63.45, 'hitkick', 0.50], [63.75, 'page3', 0.48], [65.2, 'honk', 0.36],
  ];
  for (let tt = 28.4; tt < 37.5; tt += 0.46) FX.push([tt, 'step' + (1 + Math.floor(hash(tt, 1) * 5)), 0.19]);

  let trackPromise = null, trackBuf = null;
  async function buildAudio() {
    const SR = 44100, N = Math.ceil(DUR * SR);
    const ac = new OfflineAudioContext(2, N, SR);
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 12;
    comp.ratio.value = 8;
    comp.attack.value = 0.003;
    comp.release.value = 0.14;
    const master = ac.createGain(); master.gain.value = 0.72;
    master.connect(comp); comp.connect(ac.destination);
    const hz = (m) => 440 * 2 ** ((m - 69) / 12);
    const pluck = (t, m, v, len = 0.19) => {
      if (t >= DUR) return;
      const o = ac.createOscillator(), f = ac.createBiquadFilter(), g_ = ac.createGain();
      o.type = 'triangle'; o.frequency.value = hz(m);
      f.type = 'lowpass'; f.frequency.setValueAtTime(2100, t); f.frequency.exponentialRampToValueAtTime(420, t + len);
      g_.gain.setValueAtTime(0.0001, t); g_.gain.exponentialRampToValueAtTime(v, t + 0.008); g_.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(f); f.connect(g_); g_.connect(master); o.start(t); o.stop(t + len + 0.02);
    };
    const bass = (t, m, v, len = 0.26) => {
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
    // Oyuncu, muzip gece vardiyası melodisi (C minör / dorian komedi havası)
    const motif = [60, 63, 67, 65, 63, 62, 60, 67];
    for (let i = 0; i < DUR * 2; i++) {
      const t = i * BEAT;
      // Şok anlarında müziği sustur (12.1-13.7, 52.0-53.5, 61.8-63.8)
      if ((t >= 12.1 && t <= 13.7) || (t >= 52.0 && t <= 53.5) || (t >= 61.8 && t <= 63.8)) continue;
      const energetic = (t >= 17 && t < 50);
      if (energetic || t >= 69) kick(t, energetic ? 0.28 : 0.18);
      if (i % 2 === 0) bass(t, [36, 36, 39, 43, 41, 41, 43, 38][(i >> 1) % 8], energetic ? 0.26 : 0.18, 0.34);
      pluck(t, motif[i % motif.length] + (energetic && (i % 8 === 7) ? 12 : 0), energetic ? 0.14 : 0.10, 0.18);
      if (energetic && i % 2 === 1) pluck(t + 0.25, motif[(i + 2) % motif.length] + 12, 0.075, 0.12);
    }
    // Gerçek PsychonautStationMy OGG seslerini çöz, tepe değerine göre normalize et ve yerleştir
    const dec = {}, norm = {};
    await Promise.all(Object.entries(KUR_ASSETS.snd || {}).map(async ([k, b64]) => {
      try {
        const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;
        const buf = await ac.decodeAudioData(bin);
        let pk = 0.001;
        for (let ch = 0; ch < buf.numberOfChannels; ch++) {
          const d = buf.getChannelData(ch);
          for (let i = 0; i < d.length; i++) { const av = Math.abs(d[i]); if (Number.isFinite(av) && av > pk) pk = av; }
        }
        dec[k] = buf;
        // Her SFX'i ~0.78 tepe seviyesine dengeler (aşırı sessiz/kırpılan kaynakları düzeltir)
        norm[k] = clamp(0.78 / pk, 0.35, 3.8);
      } catch (e) { console.warn('Ses çözülemedi:', k, e); }
    }));
    for (const [t, k, v] of FX) {
      if (!dec[k] || t >= DUR) continue;
      const s = ac.createBufferSource(), g_ = ac.createGain();
      s.buffer = dec[k];
      g_.gain.value = v * (norm[k] || 1);
      // Çok uzun SFX'leri (ör. ping 2.8s) taşmaması için 1.6s ile sınırla + kısa fade-out
      const maxDur = Math.min(dec[k].duration, k === 'ping' ? 1.4 : 2.2);
      if (maxDur < dec[k].duration) {
        g_.gain.setValueAtTime(g_.gain.value, t);
        g_.gain.setValueAtTime(g_.gain.value, t + maxDur - 0.18);
        g_.gain.exponentialRampToValueAtTime(0.0001, t + maxDur);
      }
      s.connect(g_); g_.connect(master); s.start(t); s.stop(t + maxDur + 0.02);
    }
    return ac.startRendering();
  }

  // --- Overlay (konuşma balonu, alt yazı, karakter kartı, final başlık) ---
  function drawOverlay(t, vp) {
    g.clearRect(0, 0, W, H);
    const u = H / 720, bar = Math.round(H * 0.072);

    // Kafa üstü konuşma yazıları (AGENTS.md Kural 7: arka plan kutusu YOK, kişiye özel renk + koyu kontur)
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
      g.lineWidth = Math.max(3.5, 4.8 * u);
      g.strokeStyle = '#07070df0';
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

    // Sağ üst HUD sayacı
    hudList.forEach(([txt, col], idx) => {
      const fs = Math.max(13, Math.round(18 * u));
      g.font = `700 ${fs}px monospace`;
      const tw = g.measureText(txt).width, bw = tw + 22 * u, bh = fs + 12 * u;
      const bx = W - bw - 20 * u, by = bar + 14 * u + idx * (bh + 6 * u);
      g.fillStyle = '#0b0b12e6'; g.fillRect(bx, by, bw, bh);
      g.fillStyle = col; g.fillRect(bx, by, 4 * u, bh);
      g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(txt, bx + 13 * u, by + bh / 2 + 0.5);
    });

    // Karakter/mekan kartları (joseph-warton eğimli kırmızı şerit)
    for (const [a, topTxt, mainTxt] of CARDS) {
      const d = t - a; if (d < 0 || d > 2.4) continue;
      const k = ss(0, 0.24, d) - ss(2.05, 2.4, d);
      const x = lerp(-W * 0.45, 0, k), y = bar + 26 * u;
      const f1 = Math.max(11, Math.round(14 * u)), f2 = Math.max(18, Math.round(28 * u));
      g.font = `700 ${f2}px Verdana,Geneva,sans-serif`; const w2 = g.measureText(mainTxt).width;
      g.font = `700 ${f1}px Verdana,Geneva,sans-serif`; const w1 = g.measureText(topTxt).width;
      const bw = Math.max(w1, w2) + 52 * u, bh = f1 + f2 + 24 * u;
      g.save(); g.translate(x, y);
      g.fillStyle = '#0b0b12e6';
      g.beginPath(); g.moveTo(0, 0); g.lineTo(bw + 24 * u, 0); g.lineTo(bw, bh); g.lineTo(0, bh); g.closePath(); g.fill();
      g.fillStyle = '#d91414'; g.fillRect(0, 0, 10 * u, bh);
      g.textAlign = 'left'; g.textBaseline = 'top';
      g.font = `700 ${f1}px Verdana,Geneva,sans-serif`; g.fillStyle = '#ff9d95'; g.fillText(topTxt, 24 * u, 8 * u);
      g.font = `700 ${f2}px Verdana,Geneva,sans-serif`; g.fillStyle = '#ffffff'; g.fillText(mainTxt, 24 * u, 13 * u + f1);
      g.restore();
    }

    // Alt yazılar
    for (const [a, b, txt] of CAPS) {
      if (t < a || t > b) continue;
      const al = ss(a, a + 0.16, t) * (1 - ss(b - 0.2, b, t));
      const fs = Math.max(14, Math.round(22 * u));
      g.font = `700 ${fs}px Verdana,Geneva,sans-serif`;
      const tw = g.measureText(txt).width, bw = tw + 28 * u, bh = fs + 14 * u;
      g.save(); g.globalAlpha = al;
      g.fillStyle = '#07070dd9'; g.fillRect(W / 2 - bw / 2, H - bar - bh - 16 * u, bw, bh);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff';
      g.fillText(txt, W / 2, H - bar - bh / 2 - 16 * u + 0.5);
      g.restore();
    }

    // Final başlık kartı
    const en = ss(70.0, 71.2, t);
    if (en > 0.01) {
      g.save(); g.globalAlpha = en;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const fBig = Math.max(26, Math.round(64 * u)), fSub = Math.max(13, Math.round(22 * u));
      g.font = `800 ${fBig}px Verdana,Geneva,sans-serif`;
      g.fillStyle = '#a50f14'; g.fillText('CUCKOLD HİKAYESİ', W / 2, H * 0.43 + 4 * u);
      g.fillStyle = '#ffffff'; g.fillText('CUCKOLD HİKAYESİ', W / 2, H * 0.43);
      g.font = `700 ${fSub}px Verdana,Geneva,sans-serif`;
      g.fillStyle = '#ff9d95'; g.fillText('Küratör ve Medbay · MetaStation 2.5D', W / 2, H * 0.54);
      g.restore();
    }
  }

  // --- Ana render ---
  const bind = (u, t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); };
  const fs = (pr, dst, w, h, set) => { gl.useProgram(pr.p); gl.bindFramebuffer(gl.FRAMEBUFFER, dst); gl.viewport(0, 0, w, h); set(pr.u); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); };

  function renderAt(t, showOv = true) {
    fit();
    const S = updateWorld(t);
    const vp = makeVP(S.cam, W / H);
    const cw = Math.cos(S.cam.yaw * Math.PI / 180), sw = Math.sin(S.cam.yaw * Math.PI / 180);

    // 1) Space parallax
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    fs(space, T.main.f, W, H, (u) => {
      gl.uniform2f(u.uR, W, H);
      gl.uniform2f(u.uOff, S.cam.x * 0.35 + S.cam.yaw * 0.8 + t * 0.15, -S.cam.z * 0.35 + S.cam.tilt * 0.4);
      gl.uniform1f(u.uTime, t);
      ['uS1', 'uS2', 'uS3', 'uPl'].forEach((n, i) => bind(u[n], tPar[i], i));
    });

    // 2) World (MetaStation statik + dinamik kapılar + KUR_ASSETS karakter/kitap/kutu katmanı)
    gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.useProgram(world.p); const u = world.u;
    gl.uniformMatrix4fv(u.uVP, false, vp);
    gl.uniform3f(u.uCamRight, cw, 0, -sw);
    gl.uniform2f(u.uMapSize, MW, MH);
    gl.uniform3f(u.uAmb, S.amb[0], S.amb[1], S.amb[2]);
    gl.uniform1f(u.uTintWarm, S.warm);
    bind(u.uLM, tLM, 2);

    // MetaStation atlas opaque
    gl.uniform2f(u.uAtlasSize, AW, AH);
    bind(u.uT, tCol, 0); bind(u.uG, tGlow, 1);
    gl.uniform1i(u.uMode, 0);
    gl.bindVertexArray(statOp.vao); gl.drawArrays(gl.TRIANGLES, 0, statOp.count);
    if (S.ddCount) { gl.bindVertexArray(dDoor.vao); gl.drawArrays(gl.TRIANGLES, 0, S.ddCount); }

    // Kurator atlas opaque (karakterler, makineler, kutular, kitap dağı)
    gl.uniform2f(u.uAtlasSize, KW, KH);
    bind(u.uT, tKCol, 0); bind(u.uG, tKGlow, 1);
    if (S.kOpCount) { gl.bindVertexArray(dKurOp.vao); gl.drawArrays(gl.TRIANGLES, 0, S.kOpCount); }

    // Alpha pass
    gl.enable(gl.BLEND); gl.depthMask(false);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    gl.uniform1i(u.uMode, 1);
    gl.uniform2f(u.uAtlasSize, AW, AH);
    bind(u.uT, tCol, 0); bind(u.uG, tGlow, 1);
    gl.bindVertexArray(statAl.vao); gl.drawArrays(gl.TRIANGLES, 0, statAl.count);
    if (S.ddAlCount) { gl.bindVertexArray(dDoorAl.vao); gl.drawArrays(gl.TRIANGLES, 0, S.ddAlCount); }

    gl.uniform2f(u.uAtlasSize, KW, KH);
    bind(u.uT, tKCol, 0); bind(u.uG, tKGlow, 1);
    if (S.kAlCount) { gl.bindVertexArray(dKurAl.vao); gl.drawArrays(gl.TRIANGLES, 0, S.kAlCount); }

    // 3) Bloom & composite
    gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    const pass = (s, d, dx, dy, first) => fs(blur, d.f, d.w, d.h, (q) => { bind(q.uT, s.t, 0); gl.uniform2f(q.uD, dx, dy); gl.uniform1i(q.uFirst, first ? 1 : 0); });
    pass(T.main, T.a, 2 / W, 2 / H, true); pass(T.a, T.b, 1 / T.a.w, 0); pass(T.b, T.a, 0, 1 / T.a.h);
    pass(T.a, T.c, 1 / T.a.w, 0); pass(T.c, T.d, 1 / T.c.w, 0); pass(T.d, T.c, 0, 1 / T.c.h);
    fs(comp, null, W, H, (q) => { bind(q.uT, T.main.t, 0); bind(q.uB, T.a.t, 1); bind(q.uB2, T.c.t, 2); gl.uniform1f(q.uFade, S.fade); gl.uniform1f(q.uFlash, S.flash); });

    if (showOv) drawOverlay(t, vp);
    else g.clearRect(0, 0, W, H);
  }

  // --- Oynatıcı kontrolleri ---
  const bar = $('bar'); bar.max = DUR;
  let t = 45.5, playing = false, started = false, muted = false, ac = null, vol = null, src = null, base = 0, clock = 0, busy = false;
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
  $('msg').textContent = "Dört sıkılmış doktor, küratörden kutular dolusu kitap bastırıp Medbay'in ortasına bir dağ halinde yığarsa ne olur? Gerçek MetaStation haritası ve PsychonautStationMy sprite'larıyla 76 saniyelik 2.5D komedi.";
  $('start').disabled = false;
  draw();
  requestAnimationFrame(loop);
})();
