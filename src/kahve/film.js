'use strict';
/* Kahve Makinesi (MetaStation 2.5D)
   Motor src/kahraman/film.js ile aynıdır: haritadan kopyalanan film setleri, 22° lens, glide + 4 yön, 2B piksel eşyalar.
   Giriş bölümünden hemen sonra geçer: Joseph makineyi çalmış, kopyaları hâlâ korkak, atkılar henüz az.
   Bu filme özel olan: anahtarla söküm (sok), saçılan parçalar (saçıl), yudum (cup), kavga bulutu (bulut), sökülen makine sayacı (SAY). */
const FILM = async () => {
  const $ = (id) => document.getElementById(id);
  const cv = $('gl'), ov = $('ov'), g = ov.getContext('2d');
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  if (!gl) return null;

  const DUR = 342, BEAT = 0.5, WH = 1.4, YS = 1.2, MW = META.w, MH = META.h;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ss = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
  const hit = (t, t0, k = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * k));
  const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123; return s - Math.floor(s); };
  const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const hex3 = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];

  const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
  const [atlasIm, glowIm, vAtlasIm, vGlowIm, par1, par2, par3, parPl] = await Promise.all([
    loadImg(ASSETS.sheet), loadImg(ASSETS.glow),
    loadImg(KHV_ASSETS.sheet), loadImg(KHV_ASSETS.glow),
    loadImg(ASSETS.par.layer1), loadImg(ASSETS.par.layer2),
    loadImg(ASSETS.par.layer3), loadImg(ASSETS.par.planet),
  ]);
  const AW = atlasIm.width, AH = atlasIm.height, POS = ASSETS.pos;
  const VW = vAtlasIm.width, VH = vAtlasIm.height, VPOS = KHV_ASSETS.pos;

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
  const tPar = [par1, par2, par3, parPl].map((im) => { const t = mkTex(gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); return t; });

  // --- statik MetaStation geometrisi ---
  const F = 15, ORD = [0, 1, 2, 0, 2, 3], ONE = [1, 1, 1];
  const UP = [0, 1, 0], SOUTH = [0, 0, 1], NORTH = [0, 0, -1], EAST = [1, 0, 0], WEST = [-1, 0, 0];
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
  // --- Film setleri: haritadan kopyalanan bölgeler (kaynak META değişmez) ---
  // rgn: [x0, x1, z0, z1]. cut: bu z'den güneydeki duvarlar LOW yüksekliğine iner, eşya/kapı/lamba çizilmez.
  // hide: gizlenen kareler (masa + eşya). build: bölgeyi satır satır yeniden kurar (# duvar, P plazma cam, . zemin).
  const LOW = 0.3;
  const SPRI = (n) => META.spr.indexOf(n);
  const SETS = {
    liman: { rgn: [66, 84, 133, 149], cut: 146, boost: [[75.5, 144, 8, '#ffe6c0', 0.95]] },
    koridor: { rgn: [54, 84, 82, 99], cut: 95, boost: [[67, 93.2, 7, '#dfe8ff', 0.85], [74, 93.2, 7, '#dfe8ff', 0.95]] },
    bar: { rgn: [96, 119, 72, 92], cut: 84, hide: ['107,81', '101,83', '102,83', '101,83:prop', '102,83:prop', '104,82:prop', '103,82:prop', '102,82:prop'], boost: [[103.5, 82.4, 6.2, '#ffc48c', 0.95]] },
    kopru: { rgn: [66, 92, 62, 84], cut: 75, hide: [73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83].flatMap((x) => [72, 73, 74].map((z) => `${x},${z}`)), boost: [[79.5, 71.9, 8.5, '#d8ebff', 0.95]] },
    // Haritada olmayan setler. '#' duvar, 'P' cam, 'D' film kapısı (dinamik çizilir), '.' zemin
    // Kapılar doğu–batı uzanan duvarda durur: yüzü kameraya, önü ve arkası geçilir. ghost: kesit için yarı saydam çizilen duvar sırası
    oda: { rgn: [16, 36, 10, 26], cut: 21, empty: true, build: { x: 20, z: 14, floor: 's88', core: [21, 30, 15, 17, 's358'], props: [],
      rows: ['############', '#..........#', '#..........#', '#..........#', '#####D######', '............', '............', '############'] }, boost: [[24.6, 16.6, 6, '#ffb49a', 1.15], [26, 20.2, 6, '#dfe8ff', 1.05]] },
    gen: { rgn: [16, 37, 8, 25], cut: 19, gise: 14, empty: true, build: { x: 20, z: 12, floor: 's88', core: [21, 32, 15, 18, 's58'], props: [],
      rows: ['##############', '..............', '###PPPPPP#DP##', '#............#', '#............#', '#............#', '#............#', '##############'] }, boost: [[26, 16.8, 7, '#e4f0ff', 0.95], [26, 13.4, 6, '#dfe8ff', 0.8]] },
  };
  SETS.odaKesit = { ...SETS.oda, ghost: 18 }; SETS.odaIc = { ...SETS.oda, cut: 18 };
  SETS.amel = { ...SETS.gen, build: { ...SETS.gen.build, core: [21, 32, 15, 18, 's72'] } };
  function dress(set) {
    const [RX0, RX1, RZ0, RZ1] = set.rgn, cut = set.cut ?? Infinity, b = set.build, hide = new Set(set.hide || []);
    const inB = (x, z) => b && x >= b.x && x < b.x + b.rows[0].length && z >= b.z && z < b.z + b.rows.length;
    const keep = ([x, z]) => !set.empty && x >= RX0 && x <= RX1 + 0.99 && z >= RZ0 && z <= RZ1 + 0.99 && !inB(Math.floor(x), Math.floor(z));
    const clear = (a) => keep(a) && a[1] < cut && !hide.has(a[0] + ',' + a[1]);
    const M = {
      floors: META.floors.filter(keep), flats: META.flats.filter(keep), walls: META.walls.filter(keep), wins: META.wins.filter(keep),
      doors: META.doors.filter(clear), wallm: META.wallm.filter((a) => keep(a) && a[1] < cut && !hide.has(a[0] + ',' + a[1])), tables: META.tables.filter(clear),
      props: META.props.filter((a) => clear(a) && !hide.has(a[0] + ',' + a[1] + ':prop')), dirProps: (META.dirProps || []).filter(clear),
      // Işık bölge kenarının dışından da girer; ışınlar yalnızca setin kendi duvarlarına takılır
      lights: set.empty ? [] : META.lights.filter(([x, z]) => x > RX0 - 8 && x < RX1 + 8 && z > RZ0 - 8 && z < RZ1 + 8 && !inB(Math.floor(x), Math.floor(z))),
    };
    for (const [x, z, sn] of set.table || []) M.tables.push([x, z, SPRI(sn), 0, 0]);
    if (b) {
      const at = (x, z) => (b.rows[z - b.z] || '')[x - b.x], wall = (x, z) => at(x, z) === '#' ? 1 : 0;
      b.rows.forEach((row, j) => [...row].forEach((c, i) => {
        const x = b.x + i, z = b.z + j, [cx0, cx1, cz0, cz1, cs] = b.core;
        M.floors.push([x, z, SPRI(x >= cx0 && x <= cx1 && z >= cz0 && z <= cz1 ? cs : b.floor)]);
        if (c === '#') M.walls.push([x, z, SPRI('rw' + (wall(x, z - 1) + 2 * wall(x, z + 1) + 4 * wall(x + 1, z) + 8 * wall(x - 1, z))), SPRI('wallR_front')]);
        else if (c === 'P') M.wins.push([x, z, 1]);
      }));
      for (const [sn, x, z] of b.props) M.props.push([x, z, SPRI(sn), 0, 1.05, 0, 1, 0]);
    }
    return M;
  }

  // Bir setin geometrisini ve ışık haritasını derler
  function buildStage(set) {
  const M = dress(set), [RX0, RX1, RZ0, RZ1] = set.rgn, cutZ = set.cut ?? Infinity;
  // --- harita ızgarası ---
  const wallMap = new Uint8Array(MW * MH), winMap = new Uint8Array(MW * MH);
  const tableMap = new Uint8Array(MW * MH), doorMap = new Uint8Array(MW * MH), doorEW = new Uint8Array(MW * MH), cabMap = new Uint8Array(MW * MH);
  for (const w of M.walls) wallMap[w[1] * MW + w[0]] = 1;
  for (const w of M.wins) winMap[w[1] * MW + w[0]] = 1 + w[2];
  for (const t of M.tables) tableMap[t[1] * MW + t[0]] = 1;
  for (const d of M.doors) { doorMap[d[1] * MW + d[0]] = 1; doorEW[d[1] * MW + d[0]] = d[3] ? 1 : 0; }
  for (const pr of M.props) { const bk = pr[11] || 0; if (bk === 1 || bk === 2) cabMap[pr[1] * MW + pr[0]] = bk; }
  const isWall = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && wallMap[z * MW + x] === 1;
  const isWin = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && winMap[z * MW + x] > 0;
  const isTable = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && tableMap[z * MW + x] === 1;
  const isDoor = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && doorMap[z * MW + x] === 1;
  const isDoorEW = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && doorEW[z * MW + x] === 1;
  const isCab = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && cabMap[z * MW + x] > 0;
  const isWallOrWin = (x, z) => isWall(x, z) || isWin(x, z);

  const hAt = (x, z) => (z >= cutZ ? LOW : z === set.gise && isWin(x, z) && x < 30 ? 0.5 : WH);   // gise: koridora bakan alçak tezgâh, arkadan geçen görünür
  const isTall = (x, z) => isWall(x, z) && z < cutZ;

  // --- lightmap ---
  const LS = 2, LW = MW * LS, LH = MH * LS;
  const lmF = new Float32Array(LW * LH * 3);
  function rayClear(ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az;
    const n = Math.max(1, Math.min(26, Math.ceil(Math.hypot(dx, dz) * 2.5)));
    for (let i = 1; i < n; i++) {
      if (isTall(Math.floor(ax + dx * i / n), Math.floor(az + dz * i / n))) return false;
    }
    return true;
  }
  for (const [lx, lz, , r, colHex, inten] of M.lights) {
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
  // Sahne dramatik vurgu ışıkları
  for (const [lx, lz, r, colHex, inten] of set.boost || []) {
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

  const tLM = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, LW, LH, 0, gl.RGBA, gl.UNSIGNED_BYTE, lmData);

  const opArr = [], alArr = [];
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

  for (const [x, z, si] of M.floors) flat(0, SPRN[si], x, z, x + 1, z + 1, 0);
  const flatsSorted = [...M.flats].sort((a, b) => a[3] - b[3]);
  const flatStack = new Uint8Array(MW * MH), flatSeen = new Set();
  for (const [x, z, si, , , alp] of flatsSorted) {
    const dk = `${x},${z},${si}`; if (flatSeen.has(dk)) continue; flatSeen.add(dk);
    const slot = flatStack[z * MW + x]++;
    flat(1, SPRN[si], x, z, x + 1, z + 1, 0.006 + slot * 0.005, { a: alp / 255 });
  }
  // Yüz, komşusu kendisinden alçaksa çizilir (alçak ön duvarın arkasındaki yüksek duvar açık kalmasın)
  for (const [x, z, ti, fi] of M.walls) {
    const topN = SPRN[ti], frN = SPRN[fi], h = hAt(x, z), s = POS[frN], crop = s ? [0, 0, s[2], s[3] * h / WH] : undefined;
    const m = z === set.ghost ? 1 : 0, a = m ? 0.2 : 1;
    const open = (nx, nz) => !isWall(nx, nz) || nz === set.ghost || hAt(nx, nz) < h;
    flat(m, topN, x, z, x + 1, z + 1, h, { a, tint: [1.18, 1.2, 1.26] });
    if (open(x, z + 1)) faceZ(m, frN, x, x + 1, 0, h, z + 1, { n: SOUTH, crop, a });
    if (open(x, z - 1)) sPush(m, frN, [[x + 1, h, z], [x, h, z], [x, 0, z], [x + 1, 0, z]], { n: NORTH, crop, a });
    if (open(x + 1, z)) faceX(m, frN, z + 1, z, 0, h, x + 1, EAST, { crop, a });
    if (open(x - 1, z)) faceX(m, frN, z, z + 1, 0, h, x, WEST, { crop, a });
  }
  const winFrames = ['winFrame', 'winFrameR', 'winFrameP', 'winFrameS'];
  const winGlass = ['glass', 'glassR', 'glassP', 'glassS'];
  for (const [x, z, wk] of M.wins) {
    const WH = hAt(x, z);   // ön kesitte alçak pencere eşiği
    const wf = winFrames[wk] || 'winFrameR', wg = winGlass[wk] || 'glassR';
    flat(1, wg, x, z, x + 1, z + 1, WH + 0.005, { a: 0.34, e: 0.1 });
    if (!isWall(x, z + 1) && !isWin(x, z + 1)) { faceZ(0, wf, x, x + 1, 0, WH, z + 1); faceZ(1, wg, x, x + 1, 0, WH, z + 0.975, { e: 0.14 }); }
    if (!isWall(x, z - 1) && !isWin(x, z - 1)) { sPush(0, wf, [[x + 1, WH, z], [x, WH, z], [x, 0, z], [x + 1, 0, z]], { n: NORTH }); sPush(1, wg, [[x + 1, WH, z + 0.025], [x, WH, z + 0.025], [x, 0, z + 0.025], [x + 1, 0, z + 0.025]], { n: NORTH, e: 0.14 }); }
    if (!isWall(x + 1, z) && !isWin(x + 1, z)) { faceX(0, wf, z + 1, z, 0, WH, x + 1, EAST); faceX(1, wg, z + 1, z, 0, WH, x + 0.975, EAST, { e: 0.14 }); }
    if (!isWall(x - 1, z) && !isWin(x - 1, z)) { faceX(0, wf, z, z + 1, 0, WH, x, WEST); faceX(1, wg, z, z + 1, 0, WH, x + 0.025, WEST, { e: 0.14 }); }
  }
  const skirtColors = META.skirts.map(hex3), tileShadowDone = new Uint8Array(MW * MH);
  for (const [x, z, si, mask, ski] of M.tables) {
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
  for (const [x, z, si, isEW, isGlass] of M.doors) {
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
  for (const wm of M.wallm) {
    const [x, z, si, d, kind] = wm, onWall = wm[5] || 0;
    const sn = SPRN[si], s = POS[sn]; if (!s) continue;
    const isLamp = kind === 1, isTiny = kind === 2, isCam = kind === 3, isBulb = kind === 4, isMap = kind === 5;
    const baseSc = isMap ? 1 : isLamp ? 0.95 : isBulb ? 0.88 : isCam ? 0.56 : isTiny ? 0.42 : 0.72;
    const w = isMap ? 1 : s[2] / 32 * baseSc, h = isMap ? 0.92 : s[3] / 32 * YS * baseSc;
    const y0 = isMap ? 0.30 : isCam ? 1.10 : isLamp ? 1.06 : isBulb ? 1.02 : isTiny ? 0.58 : 0.44;
    const em = isMap ? 0.06 : isLamp ? 0.85 : isBulb ? (sn === 'bulbOff' ? 0.02 : 0.72) : isCam ? 0.14 : 0.08;
    if (onWall) {
      if (d === 1 && !isWall(x, z - 1)) sPush(1, sn, [[x + 0.5 + w / 2, y0 + h, z - 0.045], [x + 0.5 - w / 2, y0 + h, z - 0.045], [x + 0.5 - w / 2, y0, z - 0.045], [x + 0.5 + w / 2, y0, z - 0.045]], { n: NORTH, e: em });
      else if (d === 2 && !isWall(x, z + 1)) sPush(1, sn, [[x + 0.5 - w / 2, y0 + h, z + 1.045], [x + 0.5 + w / 2, y0 + h, z + 1.045], [x + 0.5 + w / 2, y0, z + 1.045], [x + 0.5 - w / 2, y0, z + 1.045]], { n: SOUTH, e: em });
      else if (d === 4 && !isWall(x + 1, z)) sPush(1, sn, [[x + 1.045, y0 + h, z + 0.5 + w / 2], [x + 1.045, y0 + h, z + 0.5 - w / 2], [x + 1.045, y0, z + 0.5 - w / 2], [x + 1.045, y0, z + 0.5 + w / 2]], { n: EAST, e: em });
      else if (d === 8 && !isWall(x - 1, z)) sPush(1, sn, [[x - 0.045, y0 + h, z + 0.5 - w / 2], [x - 0.045, y0 + h, z + 0.5 + w / 2], [x - 0.045, y0, z + 0.5 + w / 2], [x - 0.045, y0, z + 0.5 - w / 2]], { n: WEST, e: em });
      continue;
    }
    const yS = (isLamp || isBulb) ? 0.94 : isCam ? 0.98 : 0.24;
    if (d === 1) sPush(1, sn, [[x + 0.5 - w / 2, y0 + h, z + 0.04], [x + 0.5 + w / 2, y0 + h, z + 0.04], [x + 0.5 + w / 2, y0, z + 0.04], [x + 0.5 - w / 2, y0, z + 0.04]], { n: SOUTH, e: em });
    else if (d === 2) sPush(1, sn, [[x + 0.5 - w / 2, yS + h, z + 0.96], [x + 0.5 + w / 2, yS + h, z + 0.96], [x + 0.5 + w / 2, yS, z + 0.96], [x + 0.5 - w / 2, yS, z + 0.96]], { n: SOUTH, e: em });
    else if (d === 4) sPush(1, sn, [[x + 0.96, y0 + h, z + 0.5 + w / 2], [x + 0.96, y0 + h, z + 0.5 - w / 2], [x + 0.96, y0, z + 0.5 - w / 2], [x + 0.96, y0, z + 0.5 + w / 2]], { n: WEST, e: em });
    else if (d === 8) sPush(1, sn, [[x + 0.04, y0 + h, z + 0.5 - w / 2], [x + 0.04, y0 + h, z + 0.5 + w / 2], [x + 0.04, y0, z + 0.5 + w / 2], [x + 0.04, y0, z + 0.5 - w / 2]], { n: EAST, e: em });
  }
  const winPaneSeen = new Set(), flatItemStack = new Map(), upPropStack = new Map();
  for (const pr of M.props) {
    const [x, z, si, yOff, sc, , hasSh, winDir] = pr;
    const pxOff = pr[8] || 0, pyOff = pr[9] || 0, isFlatItem = pr[10] || 0, boxKind = pr[11] || 0, boxDir = pr[12] || 0;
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
  for (const dp of (M.dirProps)) {
    const [x, z, sId, , , , , yOff, sc, hasSh, pxOff, pyOff] = dp;
    const sn = SPRN[sId], s = POS[sn]; if (!s) continue;
    if (hasSh === 1 && !tileShadowDone[z * MW + x]) { tileShadowDone[z * MW + x] = 1; flat(1, 'blob', x + 0.1, z + 0.16, x + 0.9, z + 0.84, 0.04, { a: 0.55 }); }
    const cx = x + 0.5 + (pxOff || 0), cz = z + 0.52 + (pyOff || 0), w = s[2] / 32 * sc, h = s[3] / 32 * sc * YS;
    sPush(0, sn, [[cx, yOff + h, cz], [cx, yOff + h, cz], [cx, yOff, cz], [cx, yOff, cz]], { e: 0.06, bill: [-w / 2, w / 2, w / 2, -w / 2, 1.0] });
  }

  return { statOp: makeVao(opArr), statAl: makeVao(alArr), tLM };
  }
  const STAGES = Object.fromEntries(Object.entries(SETS).map(([id, set]) => [id, buildStage(set)]));
  const dynGeo = () => {
    const vao = gl.createVertexArray(), vbo = gl.createBuffer();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    const st = F * 4;
    [[0, 3, 0], [1, 2, 12], [2, 3, 20], [3, 4, 32], [4, 1, 48], [5, 2, 52]].forEach(([l, n, o]) => {
      gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, st, o);
    });
    return { vao, vbo };
  };
  const dOp = dynGeo(), dBk = dynGeo(), dAl = dynGeo();

  // --- framebuffers ---
  let W = 0, H = 0, T = null;
  function mkRT(w, h) {
    const f = gl.createFramebuffer(), t = mkTex(gl.LINEAR);
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { f, t, w, h };
  }
  function resize(nw, nh) {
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
  let vOp = [], vBk = [], vAl = [], sayList = [], hudList = [];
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
      tint: o.tint || ONE, a: o.a ?? 1, e: o.e ?? 0.14, flip: o.flip, bill: [dx0, dx1, dx1, dx0, 1.0],
    });
  };
  const vFlat = (n, x0, z0, x1, z1, y, o = {}) => pushTo(o.alpha ? vAl : vOp, VPOS, n, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], { n: UP, ...o });
  const vShadow = (x, z, r = 0.36, a = 0.62) => vFlat('blob', x - r, z - r * 0.65, x + r, z + r * 0.65, 0.042, { alpha: true, a });
  const vGlow = (x, y, z, r, col, a) => pushTo(vAl, VPOS, 'halo', [[x, y + r, z], [x, y + r, z], [x, y - r, z], [x, y - r, z]], { tint: col, a, e: 0.45, bill: [-r, r, r, -r, 1.0] });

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

  // Karakter renk paleti (AGENTS.md Kural 7: arka plansız konuşma yazıları için ayırt edici renkler)
  const C = { joe: '#ffb3ab', gen: '#9fe8c8', tem: '#e6c3ff', muz: '#ffcf8a', guv: '#ff8a80', cer: '#9fd4ff', kpt: '#ffd86b', bart: '#d5a8ff', c1: '#a4f5b8', c2: '#a8e4ff', c3: '#ffe07a' };

  // --- Eldeki gerçek eşya ikonları (icons/obj): tutuş pikseli g, sapın ucundan başa giden açı ax (0 = yukarı, saat yönü +),
  // fl: ikonda keskin ağız sırt tarafında; sapın ekseninde aynala ki ağız hep rakibe (öne) baksın ---
  const ITEMS = {
    defter: { n: 'it_defter', g: [16, 22], ax: 0, s: 0.62 },
    kahve: { n: 'it_kahve', g: [15.5, 21], ax: 0, s: 0.6 }, bos: { n: 'it_bos', g: [15.5, 21], ax: 0, s: 0.6 }, sutlu: { n: 'it_sutlu', g: [15, 19], ax: 0, s: 0.62 }, kupa: { n: 'it_kupa', g: [16, 19], ax: 0, s: 0.6 },
    anahtar: { n: 'it_anahtar', g: [23, 24], ax: -45, s: 0.52 }, paspas: { n: 'it_paspas', g: [21, 13], ax: -135, s: 1.0 }, nester: { n: 'it_nester', g: [24, 23], ax: -90, s: 0.42 },
    tokmak: { n: 'it_tokmak', g: [24, 25], ax: -45, s: 0.48 }, kutu: { n: 'it_kutu', g: [15, 12], ax: 0, s: 0.7 },
    pankart0: { n: 'it_pankart0', g: [12, 26], ax: 28, s: 0.84 }, pankart1: { n: 'it_pankart1', g: [12, 26], ax: 28, s: 0.84 }, pankart2: { n: 'it_pankart2', g: [12, 26], ax: 28, s: 0.84 },
  };
  // Eşyayı tutuş noktasından döndürerek çizer. ang: ucun açısı (0 = yukarı, + öne), m: 1 sağa, -1 sola bakış (aynalı)
  function drawItem(id, x, y, z, ang, m = 1, o = {}) {
    const it = ITEMS[id], s = VPOS[it.n]; if (!s) return;
    const r = Math.PI / 180, ca = Math.cos(it.ax * r), sa = Math.sin(it.ax * r), c = Math.cos(ang * r), sn = Math.sin(ang * r), k = it.s * (o.s || 1) / 32;
    const y0 = o.cut || 0;                                                     // cut: ucun gömülü (çizilmeyen) piksel satırları
    const pts = [[0, y0], [s[2], y0], [s[2], s[3]], [0, s[3]]].map(([px, py]) => {
      const dx = (px - it.g[0]) * k, dy = (py - it.g[1]) * k;
      const lx = (dx * ca + dy * sa) * (it.fl ? -1 : 1), ly = -dx * sa + dy * ca; // sap dik, ağız öne
      return [(lx * c - ly * sn) * m + (o.dx || 0), -(lx * sn + ly * c) * YS];
    });
    const a = o.a ?? 1;
    pushTo(a < 0.99 ? vAl : vOp, VPOS, it.n, pts.map((p) => [x, y + p[1], z]), { crop: [0, y0, s[2], s[3]], a, e: o.e ?? it.e ?? 0.2, tint: o.tint, bill: [...pts.map((p) => p[0]), 1.0] });
  }
  // İki nokta arasında ışın (yıldırım, lazer, sıvı): ekran düzleminde w kalınlığında şerit
  function beam(n, ax, ay, az, bx, by, bz, w, o = {}) {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w;
    pushTo(vAl, VPOS, n, [[ax - nx, ay - ny, az], [ax + nx, ay + ny, az], [bx + nx, by + ny, bz], [bx - nx, by - ny, bz]], { a: o.a ?? 1, e: o.e ?? 1.2, tint: o.tint });
  }
  // Yerçekimli parçacık: kan, cam, bira, kıvılcım. dir -1..1 saçılma yönü
  function burst(lt, t0, x, y, z, n, cols, o = {}) {
    const d = lt - t0, life = o.life || 0.9; if (d < 0 || d > life) return;
    for (let i = 0; i < n; i++) {
      const sd = i + (o.seed || 0) * 41, v = (o.v || 2.2) * (0.35 + hash(sd, 1) * 0.65), a = hash(sd, 2) * 6.283;
      const px = x + (Math.cos(a) * v * 0.55 + (o.dir || 0) * v * 0.8) * d, pz = z + 0.08 + Math.sin(a) * v * 0.22 * d;
      const py = y + ((o.up ?? 1.9) * (0.3 + hash(sd, 3) * 0.9)) * d - (o.g ?? 6.5) * d * d;
      if (py < 0.03) continue;
      vBB('px', px, pz, { y: py, s: (o.size || 0.42) * (0.6 + hash(sd, 4) * 0.7), tint: cols[i % cols.length], e: o.e ?? 0.35, a: 1 - ss(life * 0.6, life, d), alpha: true });
    }
  }
  const SPARK = [[1, 0.9, 0.4], [1, 0.65, 0.2], [1, 1, 0.85]];
  // Karakter + elindeki eşya. El konumu yöne göre; s/n bakışta eşya sağ elde
  function person(p) {
    const { who, x, z, dir, item } = p, m = dir === 'w' ? -1 : 1, side = dir === 'e' || dir === 'w', sc = 1.12, y0 = p.y || 0;
    const sh = p.shake ? Math.sin(p.t * 48 + (p.ph || 0)) * p.shake : 0;
    if (!p.noShadow) vShadow(x, z, 0.36);
    const tint = p.white ? [1.75, 1.6, 1.5] : p.tint;
    vBB(`${who}_${dir}0`, x + sh, z, { y: y0, s: sc, rot: p.rot || (p.lean ? -p.lean * m : 0), e: p.white ? 0.5 : p.e ?? 0.18, tint });
    if (p.hat !== null && VPOS[`${who}h_${dir}`] && !p.rot) {                    // şapka: 0 başta, 1 göğüste
      const k = p.hat || 0, a = Math.sin(k * Math.PI);
      vBB(`${who}h_${dir}`, x + sh + m * 0.2 * a + (dir === 'e' ? 0.12 : dir === 'w' ? -0.12 : 0) * k, z + (dir === 'n' && k > 0.5 ? -0.02 : 0.012 + 0.03 * k), { y: y0 - 0.5 * k + 0.16 * a, s: sc, e: 0.06, tint: tint || [0.9, 0.9, 0.92] });
    }
    if (!item || p.rot) return;
    const hx = side ? m * (0.15 + (p.thrust || 0)) : dir === 's' ? -0.27 - (p.thrust || 0) : 0.27, hy = y0 + 0.5 + (p.lift || 0), hz = z + (dir === 'n' ? -0.02 : 0.035), ang = p.ang ?? 28, hm = side ? m : dir === 's' ? -1 : 1;
    if (p.trail) for (let i = 4; i > 0; i--) drawItem(item, x + sh, hy, hz - 0.004 * i, lerp(p.trail.from, ang, 1 - i * 0.16), hm, { dx: hx, a: 0.34 - i * 0.06, e: 0.7 });
    drawItem(item, x + sh, hy, hz, ang, hm, { dx: hx, tint: p.itint, e: p.ie });
  }
  // --- Bu filmin yardımcıları ---
  const crew = (i, x, z, dir, t, o = {}) => person({ who: 'c' + i, x, z, dir, t, ...o });
  const at3 = (lt, P) => { const q = glide(lt, P); return [q.x, q.z, q.dir]; };
  const steps = (a, b, v = 0.2) => { const o = []; for (let i = 0, t = a; t < b; i++, t += 0.34) o.push([t, 'step' + (1 + i % 5), v]); return o; };
  const itme = (a, n, v, son = 0) => Array.from({ length: n }, (_, i) => [a + i / 1.4, 'suru', v - son * i]);   // makineyi itme: her hamlede bir yuvarlanma sesi (jerk ile aynı tempo)
  const sip = (lt, ts) => ts.reduce((a, s) => Math.max(a, ss(s, s + 0.3, lt) * (1 - ss(s + 1.0, s + 1.3, lt))), 0);   // yudum: 0 elde, 1 dudakta
  const steam = (x, y, z, t, k = 1) => { for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; vBB('fx_smoke' + i, x + Math.sin(u * 5 + i) * 0.04, z, { y: y + u * 0.42, s: (0.1 + u * 0.18) * k, a: 0.34 * (1 - u), alpha: true }); } };
  // Elinde bardakla duran ya da yürüyen biri: yudumda bardak ağza doğru eğilir
  function cup(p, item, t, k = 0) {
    const side = p.dir === 'e' || p.dir === 'w';
    person({ t, ...p, item, ang: -38 * k, lift: 0.02 + 0.3 * k, thrust: (side ? 0.02 : -0.13) * k + (side ? 0.04 : 0) });
    if (k < 0.2 && p.dir !== 'n') steam(p.x + (side ? (p.dir === 'w' ? -0.2 : 0.2) : -0.27), 0.72 + (p.y || 0), p.z + 0.05, t);
  }
  // Joseph arka planda: kahvesiyle geçer, kimse sormaz
  const joe = (x, z, dir, t, o = {}) => cup({ who: 'joe', x, z, dir, shake: 0.014, ph: x, ...o }, 'kahve', t, o.sip || 0);
  const muzo = (x, z, dir, t, o = {}) => person({ who: 'muz', x, z, dir, t, ...o, y: (o.y || 0) - 0.27 });
  const hop = (t) => Math.abs(Math.sin(t * 9)) * 0.16;                          // Muzo'nun çığlık atarken zıplaması
  const gen = (x, z, dir, t, o = {}) => person({ who: 'gen', x, z, dir, t, ...o });
  // Anahtarla söküm: gerilir, çevirir, kıvılcım çıkar. k: vuruş sıklığı
  function sok(x, z, dir, t, o = {}) {
    const u = (t * (o.k || 1.6)) % 1, a = u < 0.45 ? lerp(60, -20, ss(0, 0.45, u)) : lerp(-20, 60, ss(0.5, 0.75, u));
    gen(x, z, dir, t, { item: 'anahtar', ang: a, lift: 0.08, trail: u > 0.5 && u < 0.8 ? { from: -20 } : null });
    if (u > 0.68) { const f = Math.floor((u - 0.68) / 0.32 * 7); vBB('fx_sparks' + f, o.sx ?? x, (o.sz ?? z - 0.45) + 0.02, { y: 0.5, s: 0.6, e: 1, alpha: true, a: 0.95 }); vGlow(o.sx ?? x, 0.75, o.sz ?? z - 0.4, 0.5, [1, 0.8, 0.4], 0.3); }
  }
  const PARTS = [0, 1, 2, 3];
  // Makineden fırlayıp yerde kalan parçalar
  function saçıl(lt, t0, x, z, n, sd = 0) {
    for (let i = 0; i < n; i++) {
      const d = lt - t0 - i * 0.14; if (d < 0) continue;
      const k = clamp(d / 0.7), vx = (hash(i, sd) - 0.5) * 2.4, vz = 0.45 + hash(i, sd + 3) * 0.75;
      vBB('parca' + PARTS[(i + sd) % 4], x + vx * k, z + vz * k, { y: Math.max(0.02, 0.5 + 1.9 * k - 2.42 * k * k), s: 0.5, rot: k < 1 ? k * 9 * (vx > 0 ? 1 : -1) : 0, e: 0.15 });
    }
  }
  const makine = (x, z, st = 'kahveM', o = {}) => { vShadow(x, z + 0.06, 0.48); vBB(st, x, z, { s: 1.1, e: 0.2, ...o }); };
  const kasa = (x, z, i) => { vShadow(x, z + 0.06, 0.5); vBB('kasa' + i, x, z, { s: 1.0, e: 0.14 }); };
  const klon = (x, z, t, o = {}) => { const n = o.off ? 'pod0' : 'podA' + Math.floor(t * 5) % 4; vShadow(x, z + 0.05, 0.62); vBB(n, x, z, { s: 1.35, e: o.off ? 0.16 : 0.42, ...o }); if (!o.off) vGlow(x, 0.7 + (o.y || 0), z + 0.12, 1.5, [0.6, 1, 0.3], (o.g ?? 0.24) + Math.sin(t * 2.2) * 0.05); };
  const SAY = (n) => hudList.push([`SÖKÜLEN: ${n} / 14`, '#ffd86b']);
  const PMOB = (t, i) => ({ item: 'pankart' + i % 3, ang: 6 + Math.sin(t * 7 + i * 1.7) * 9, lift: 0.36 + Math.max(0, Math.sin(t * 7 + i * 1.7)) * 0.1 });
  const airlock = (n, x, z, k) => { pushTo(vOp, VPOS, n + Math.round(clamp(k) * 7), [[x, 1.38, z + 0.85], [x + 1, 1.38, z + 0.85], [x + 1, 0, z + 0.85], [x, 0, z + 0.85]], { n: SOUTH, e: 0.1 }); };

  // --- Joseph'in odası: atkılar henüz yeni, makine henüz yeşil ---
  const POD = [27.7, 15.62];
  function room(t, o = {}) {
    for (let i = 0; i < 4; i++) vBB('hang' + i, 22.9 + i * 0.52, 15.07, { y: 0.3, s: 1, rot: Math.sin(t * 1.1 + i) * 0.012, e: 0.1 });
    klon(...POD, t, o); vBB('bed', 21.9, 15.9, { s: 1.05 }); vShadow(21.9, 15.9, 0.5);
  }
  // Çizgi film kavgası: duman bulutu, içinden pankart, parça ve yumruk çıkar
  function bulut(x, z, t, k) {
    for (let i = 0; i < 44; i++) { const a = hash(i, 1) * 6.283 + t * (1.2 + hash(i, 5)), r = (0.25 + hash(i, 2) * 1.25) * k; vBB('fx_smoke' + i % 4, x + Math.cos(a) * r, z + (i < 30 ? 0.1 : 0.62) + Math.sin(a) * 0.2, { y: 0.02 + hash(i, 3) * 0.7 * k + Math.sin(a) * 0.12, s: (0.8 + hash(i, 4) * 0.55) * k, a: 0.9, alpha: true, tint: i % 3 ? [0.62, 0.58, 0.54] : [0.45, 0.42, 0.4] }); }
    for (let i = 0; i < 5; i++) {                                                // kafalar ve kollar bulutun içinden bir görünür bir kaybolur
      const b = Math.floor(t * 1.5 + i / 5), u = (t * 1.5 + i / 5) % 1, up = Math.sin(u * Math.PI), dx = (hash(b, i + 40) - 0.5) * 2.6 * k;
      person({ who: ['c2', 'guv', 'c1', 'c12', 'c9'][i], x: x + dx, z: z + 0.45, dir: ['s', 'e', 'w'][b % 3], t, y: -0.25 + up * 0.5, rot: (hash(b, i + 50) - 0.5) * 1.8, noShadow: true, hat: null });
    }
    for (let i = 0; i < 4; i++) { const b = Math.floor(t * 5 + i * 0.4), u = (t * 5 + i * 0.4) % 1; vBB((i % 2 ? 'fx_punch' : 'fx_slash') + Math.min(4, Math.floor(u * 5)), x + (hash(b, i) - 0.5) * 2.6 * k, z + 0.75, { y: 0.2 + hash(b, i + 9) * 0.7, s: 0.55, e: 0.35, alpha: true, tint: i % 2 ? [1, 0.8, 0.35] : [0.9, 0.9, 1] }); }
    for (let i = 0; i < 6; i++) { const b = Math.floor(t * 1.7 + i / 6), u = (t * 1.7 + i / 6) % 1, dx = (hash(b, i + 20) - 0.5) * 5; drawItem(['pankart0', 'kupa', 'anahtar', 'pankart2', 'bos', 'kutu'][i], x + dx * u, 0.7 + 2.6 * u - 3.1 * u * u, z + 0.5, u * 700 * Math.sign(dx)); }
  }

  // --- Sahneler: her sahne kendi saatinde (lt) çalışır. shots: [başlangıç, set, kamera anahtarları] ---
  // Kamera (Joseph Warton dili): 22° lens, [t, x, y, z, mesafe, eğim, yan dönüş]
  const FOV = 22;
  function camAt(K, t) {
    let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++;
    const a = K[i], b = K[i + 1] || a, k = b === a ? 0 : ss(a[0], b[0], t);
    const m = a.map((v, j) => lerp(v, b[j], k));
    return { tx: m[1], ty: m[2], tz: m[3], dist: m[4], tilt: m[5] * Math.PI / 180, yaw: m[6] * Math.PI / 180, fov: FOV };
  }
  // Söküm montajı: [set, makine x, z, kaçıncı, Joseph'in geçtiği z, kamera x]
  const MONTAJ = [['bar', 102.4, 83.2, 2, 81.3], ['liman', 72.6, 143.3, 3, 144.9], ['kopru', 76.4, 71.4, 4, 72.9], ['koridor', 68.2, 92.4, 5, 93.9], ['liman', 78.4, 143.3, 6, 144.9], ['kopru', 82.6, 71.4, 7, 72.9]];

  const SCENES = [
    // 1 — GECE: yalan doğar
    { id: 'gece', dur: 27, mode: 'gizli', mute: [[8.0, 10.6]], card: ['GECE YARISI · KORİDOR', 'KAHVE MAKİNESİ'], shots: [
      [0, 'koridor', [[0, 61.8, 0.75, 93.2, 8.4, 31, -5], [6.6, 69.6, 0.75, 93.2, 7.9, 29, -1]]],
      [6.8, 'koridor', [[0, 70.6, 0.8, 93.4, 6.9, 27, 2], [6.0, 70.6, 0.82, 93.4, 6.2, 26, 0]]],
      [13.2, 'koridor', [[0, 70.9, 0.86, 93.6, 5.6, 24, -3], [4.3, 70.7, 0.86, 93.5, 6.0, 25, 0]]],
      [17.5, 'koridor', [[0, 71.8, 0.8, 93.4, 6.9, 28, 0], [4.0, 72.8, 0.8, 93.4, 8.2, 29, 0], [9.0, 72.2, 0.84, 93.5, 5.7, 26, 0]]],
    ], sfx: [...itme(0, 10, 0.42), ...itme(18.9, 9, 0.42, 0.04), [7.1, 'boing', 0.25], [9.6, 'heart', 0.6], [10.3, 'heart', 0.6]],
      draw(lt, t, R) {
        R.amb = [0.2, 0.21, 0.32]; R.tint = [0.9, 0.95, 1.1];
        const jerk = (a) => { const s = Math.floor(a * 1.4); return (s + ss(0, 0.7, a * 1.4 - s)) / 1.4; };
        const jx = lt < 6.8 ? lerp(60.8, 69.0, jerk(lt) / 6.8 > 1 ? 1 : jerk(lt) / 6.8) : lt < 18.9 ? 69.0 : 69.0 + jerk(lt - 18.9) * 1.55, z = lt < 18.9 ? 93.45 : 93.45 - 0.5 * ss(18.9, 19.8, lt);
        klon(jx + 0.98, z - 0.03, t, { rot: lt < 6.8 || lt > 18.9 ? Math.sin(t * 9) * 0.03 : 0, g: 0.34 });
        person({ who: 'joe', x: jx, z, dir: 'e', t, shake: 0.02, lean: lt < 6.8 || lt > 18.9 ? 0.16 : 0 });
        const mop = lt < 6.4 || lt > 25.2; vShadow(73.2, 94.3, 0.3); vBB('kova', 73.2, 94.3, { s: 0.85 });
        person({ who: 'tem', x: 72.1, z: 94.0, dir: lt > 22.0 ? 's' : 'w', t, item: 'paspas', ang: mop ? 150 + Math.sin(t * 5) * 14 : 165, lift: 0.02 });
        tell('Ö-özür dilerim, özür dilerim...', jx, z, 1.2, 4.2, lt, C.joe); tell('Hop. O ne?', 72.1, 94.0, 7.1, 8.7, lt, C.tem); tell('...', jx, z, 9.0, 10.4, lt, C.joe);
        tell('K-kahve makinesi.', jx, z, 10.7, 13.0, lt, C.joe); tell('İçinde biri var.', 72.1, 94.0, 13.4, 15.3, lt, C.tem); tell('S-sütlü.', jx, z, 15.6, 17.3, lt, C.joe, 1.35); tell('Haa.', 72.1, 94.0, 17.6, 18.8, lt, C.tem);
        tell('Bizim kata da lazım.', 72.1, 94.0, 23.0, 25.8, lt, C.tem);
      } },

    // 2 — SABAH: boş yer
    { id: 'bos', dur: 35.5, mode: 'sabah', mute: [[7.6, 11.4]], card: ['SABAH · GENETİK', 'NERMİN YOK'], shots: [
      [0, 'gen', [[0, 27.4, 0.75, 16.6, 8.8, 31, -4], [4.6, 26.4, 0.78, 16.8, 7.2, 28, 0]]],
      [7.4, 'gen', [[0, 25.7, 0.62, 16.9, 5.2, 30, 0], [3.4, 25.9, 0.7, 16.9, 4.5, 28, 0]]],
      [11.2, 'gen', [[0, 27.4, 0.8, 17.0, 6.7, 27, 3], [8.0, 27.4, 0.82, 17.0, 6.0, 26, 1]]],
      [19.4, 'gen', [[0, 26.8, 0.86, 17.1, 4.5, 23, 0], [5.0, 26.8, 0.9, 17.1, 3.7, 22, 0]]],
      [25.0, 'gen', [[0, 27.4, 0.8, 16.8, 6.6, 26, 0], [4.0, 26.9, 0.86, 16.2, 7.4, 25, 0], [10.5, 26.9, 0.86, 16.2, 7.0, 25, 0]]],
    ], sfx: [[0.5, 'doorO', 0.45], ...steps(0.9, 3.6), [2.8, 'doorC', 0.35], [8.0, 'cup', 0.5], [9.4, 'heart', 0.6], [10.2, 'heart', 0.6], [10.7, 'may1', 0.35], [11.2, 'doorO', 0.4], ...steps(11.4, 13), [28.4, 'ratchet', 0.5], [30.6, 'may2', 0.45], [31.8, 'may3', 0.45], ...steps(29.6, 34, 0.1)],
      draw(lt, t, R) {
        R.amb = [0.46, 0.48, 0.54]; lab(t);
        airlock('gkapi', 30, 14, ss(0.4, 0.8, lt) - ss(2.6, 3.0, lt) + ss(11.1, 11.5, lt) - ss(13.2, 13.6, lt));
        vFlat('iz', 25.0, 15.35, 26.4, 16.6, 0.03, { alpha: true, a: 1 });
        const g_ = glide(lt, [[0, 30.5, 13.6, 's'], [0.9, 30.5, 13.6, 's'], [2.1, 30.5, 16.3, 's'], [3.8, 26.9, 16.85, 'w']]), find = lt > 7.6;
        const m = glide(lt, [[0, 30.5, 13.4, 's'], [1.7, 30.5, 13.4, 's'], [2.9, 30.5, 16.2, 's'], [4.8, 27.9, 17.25, 'w']]);
        const jx = 21.6 + (lt - 28.0) * 1.35, scr = lt > 30.4 && lt < 34.6;
        if (lt > 28.2 && jx < 33) joe(jx, 13.6, 'e', t);
        const dir = lt < 4 ? g_.dir : lt < 6.9 ? 's' : lt < 11.4 ? 'w' : lt < 19.4 ? 'e' : lt < 25 ? 's' : lt < 28.2 ? 'e' : 's';
        gen(g_.x, g_.z, dir, t, { item: lt < 8 ? 'defter' : lt > 28.2 ? 'anahtar' : null, ang: lt > 28.2 ? lerp(120, -8, ss(28.2, 28.7, lt)) : 6, lift: 0.02, shake: lt > 8 && lt < 11 ? 0.02 : 0 });
        if (lt > 8) { const k = clamp((lt - 8) / 0.35); drawItem('defter', 26.6, 0.5 * (1 - k * k) + 0.14, 17.3, 90 * k); }
        muzo(m.x, m.z, scr ? 'n' : lt < 4.8 ? m.dir : lt < 25 ? 'w' : 'w', t, { y: scr ? hop(t) : 0 });
        const q = glide(lt, [[0, 30.5, 13.4, 's'], [11.4, 30.5, 13.4, 's'], [12.6, 30.5, 16.5, 's'], [13.4, 28.9, 16.8, 'w']]);
        if (lt > 11.2) person({ who: 'tem', x: q.x, z: q.z, dir: q.dir, t, item: 'paspas', ang: 165, lift: 0.02 });
        tell('Günaydın Nermin.', 26.9, 16.85, 4.2, 5.9, lt, C.gen); tell('Bugün çok sessizsin.', 26.9, 16.85, 6.0, 7.6, lt, C.gen); tell('...Nermin?', 26.9, 16.85, 8.8, 10.7, lt, C.gen);
        tell('Kahve makinesini mi arıyorsun?', 28.9, 16.8, 13.0, 15.2, lt, C.tem); tell('O bir KLONLAMA makinesi!', 26.9, 16.85, 15.3, 17.2, lt, C.gen); tell('Sütlü de yapıyormuş.', 28.9, 16.8, 17.4, 19.3, lt, C.tem);
        tell('Demek kahve makinesi kılığına soktular.', 26.9, 16.85, 19.6, 22.6, lt, C.gen); tell('Şeytanca.', 26.9, 16.85, 22.9, 24.8, lt, C.gen);
        tell('Kaç kahve makinesi var burada?', 26.9, 16.85, 25.1, 26.9, lt, C.gen); tell('On dört.', 28.9, 16.8, 27.0, 28.4, lt, C.tem);
        tell('UU! UU!', 27.9, 17.25, 30.6, 32.4, lt, C.muz, 0.95); tell('Şimdi değil, Muzo.', 26.9, 16.85, 32.5, 34.9, lt, C.gen);
      } },

    // 3 — SÖKÜM
    { id: 'sokum', dur: 42, mode: 'is', mute: [[26.0, 26.6]], card: ['KORİDOR', 'BİRİNCİ MAKİNE'], shots: [
      [0, 'koridor', [[0, 74.4, 0.75, 93.0, 7.9, 30, -4], [4.6, 74.8, 0.8, 93.1, 6.7, 28, 0]]],
      [5.0, 'koridor', [[0, 75.0, 0.84, 93.2, 5.5, 25, 2], [8.6, 75.0, 0.84, 93.2, 5.0, 24, 0]]],
      ...MONTAJ.map(([set, x, z], i) => [14 + i * 2, set, [[0, x, 0.75, z + 0.6, 7.0, 29, i % 2 ? 4 : -4], [2, x, 0.78, z + 0.6, 6.2, 27, i % 2 ? 2 : -2]]]),
      [26, 'koridor', [[0, 74.2, 0.75, 93.4, 7.2, 28, 0], [10, 74.2, 0.75, 93.4, 7.9, 29, 0]]],
      [36.4, 'koridor', [[0, 74.9, 0.72, 93.7, 5.2, 25, 0], [5.6, 74.9, 0.74, 93.7, 4.5, 24, 0]]],
    ], sfx: [[0.6, 'ratchet', 0.5], [1.9, 'ratchet', 0.5], [3.1, 'ratchet', 0.5], [6.6, 'sok', 0.5], [7.0, 'metal', 0.35], ...[0, 1, 2, 3, 4, 5].flatMap((i) => [[14.1 + i * 2, 'ratchetF', 0.45], [15.0 + i * 2, 'sok', 0.4], [15.3 + i * 2, 'metal', 0.3]]), [26.6, 'ratchet', 0.4], [28.4, 'may1', 0.45], [30.2, 'may2', 0.5], [32.0, 'may3', 0.5], [33.4, 'may1', 0.55], ...steps(26.6, 35.6, 0.1)],
      draw(lt, t, R) {
        if (lt < 14) {
          const open = lt > 6.7; if (open) kasa(74.6, 92.36, lt > 9 ? 1 : 2); else makine(74.6, 92.36, 'kahveM', { rot: Math.sin(t * 30) * 0.012 });
          saçıl(lt, 6.8, 74.6, 92.5, 9, 1);
          if (!open && lt > 0.4) sok(74.5, 93.35, 'n', t, { sx: 74.75, sz: 92.5 }); else gen(74.5, 93.35, lt < 9.0 ? 'n' : lt > 12.3 ? 's' : 'e', t, { item: 'anahtar', ang: 24 });
          cup({ who: 'c2', x: 75.7, z: 93.3, dir: lt > 10.6 && lt < 12 ? 's' : 'w' }, 'bos', t, 0.21); muzo(73.4, 93.6, lt > 12.3 ? 'e' : 'n', t);
          tell('Sırada mısınız?', 75.9, 93.3, 1.6, 3.4, lt, C.c2); tell('Hayır. Söküyorum.', 74.5, 93.35, 3.6, 5.3, lt, C.gen); tell('Ha.', 75.9, 93.3, 5.4, 6.4, lt, C.c2);
          tell('Filtre. Boru. Kahve. İnsan yok.', 74.5, 93.35, 7.4, 10.0, lt, C.gen); tell('Olması mı gerekiyordu?', 75.9, 93.3, 10.2, 12.2, lt, C.c2); tell('Bir.', 74.5, 93.35, 12.5, 13.8, lt, C.gen);
          if (lt > 12.4) SAY(1);
        } else if (lt < 26) {
          const i = Math.floor((lt - 14) / 2), [, x, z, n, jz] = MONTAJ[i], q = (lt - 14) % 2, open = q > 1.15, e = i % 2 ? -1 : 1;
          if (open) kasa(x, z, i % 3); else makine(x, z, 'kahveM', { rot: Math.sin(t * 34) * 0.02 });
          saçıl(q, 1.15, x, z + 0.1, 6, i + 2); if (open) gen(x - 0.2, z + 0.85, 's', t, { item: 'anahtar', ang: 24 }); else sok(x - 0.2, z + 0.85, 'n', t, { k: 2.4, sx: x + 0.1, sz: z + 0.15 });
          muzo(x + 1.0, z + 1.0, e > 0 ? 'w' : 'e', t); joe(x - e * 2.6 + e * q * 2.6 + (i ? 0 : 1.6), jz, e > 0 ? 'e' : 'w', t); SAY(open ? n : n - 1); if (open) R.punch = hit(q, 1.15, 5) * 0.08;
          tell(['Kahve.', 'Kahve.', 'Yine kahve.', 'Kahve.', 'Kahve!', 'KAHVE!'][i], x - 0.2, z + 0.85, 1.2, 1.98, q, C.gen);
        } else {
          makine(74.6, 92.36, 'kahveO'); if (lt < 36.2) sok(74.5, 93.2, 'n', t, { sx: 74.75, sz: 92.5 }); else gen(74.5, 93.2, 's', t, { item: 'anahtar', ang: 24 });
          const pass = [27.0, 29.0, 31.0].map((a) => 70.0 + (lt - a) * 1.55), scr = lt > 28.2 && lt < 36.0;
          pass.forEach((x, i) => { if (x > 70 && x < 81) joe(x, 94.6, 'e', t, { ph: i * 3 }); });
          muzo(75.7, 93.45, scr ? (Math.floor(t * 3) % 2 ? 's' : 'w') : 'w', t, { y: scr ? hop(t) : 0 }); SAY(8);
          tell('UU!', 75.7, 93.45, 28.3, 29.6, lt, C.muz, 0.95); tell('UU! UU!', 75.7, 93.45, 30.2, 31.6, lt, C.muz, 0.95); tell('UU! UU! UU!', 75.7, 93.45, 32.1, 35.8, lt, C.muz, 0.95);
          tell('Muzo.', 74.5, 93.2, 36.6, 37.9, lt, C.gen); tell('Sen kahveyi azalt.', 74.5, 93.2, 38.2, 41.0, lt, C.gen);
        }
      } },

    // 4 — YOKSUNLUK
    { id: 'yoksun', dur: 53, mode: 'yorgun', mute: [[24.2, 25.6], [44.8, 49.2]], card: ['ÜÇÜNCÜ GÜN', 'KAHVESİZLİK'], shots: [
      [0, 'amel', [[0, 26.2, 0.75, 16.4, 7.8, 28, -3], [3.6, 25.9, 0.94, 16.6, 6.8, 25, 0], [14.4, 25.9, 1.0, 16.3, 6.6, 25, 0]]],
      [14.6, 'kopru', [[0, 79.5, 0.75, 72.4, 10.3, 32, -4], [4.6, 79.5, 0.78, 72.2, 7.9, 29, 0], [13.4, 79.5, 0.8, 72.0, 6.0, 26, 0]]],
      [28.2, 'bar', [[0, 104.0, 0.75, 82.6, 8.8, 32, -4], [5.6, 104.0, 0.8, 82.8, 7.4, 29, 0]]],
      [36.0, 'bar', [[0, 103.6, 0.86, 82.9, 5.7, 26, 3], [6.4, 103.6, 0.86, 82.9, 5.2, 26, 0]]],
      [42.6, 'bar', [[0, 103.9, 0.7, 82.9, 5.0, 28, 0], [2.6, 104.0, 0.8, 82.8, 6.9, 29, 0]]],
      [46.0, 'bar', [[0, 105.9, 0.8, 82.6, 5.0, 25, -4], [3.4, 105.7, 0.84, 82.6, 4.2, 24, -2]]],
      [49.6, 'bar', [[0, 104.0, 0.8, 82.8, 7.9, 30, 0], [3.4, 104.0, 0.8, 82.8, 6.9, 29, 0]]],
    ], sfx: [[1.0, 'heart', 0.4], [2.0, 'heart', 0.4], [15.0, 'horul1', 0.5], [17.2, 'radio', 0.35], [18.6, 'horul3', 0.45], [21.0, 'mimi', 0.4], [24.0, 'far', 0.8], [26.4, 'horul1', 0.5], [30.0, 'tokmak', 0.55], [36.2, 'tokmak', 0.4], [42.0, 'tokmak', 0.8], [44.3, 'boing', 0.35], [44.8, 'cam1', 0.8], [45.0, 'splash', 0.5], [46.9, 'ic', 0.9], [49.6, 'ding', 0.2], [51.0, 'metal', 0.4]],
      draw(lt, t, R) {
        if (lt < 14.6) {
          R.amb = [0.46, 0.5, 0.54]; const jx = 21.4 + (lt - 7.6) * 1.45, look = lt > 8.4 && lt < 12.4;
          for (const x of [22.6, 23.8]) { vShadow(x, 15.6, 0.45); vBB('comm', x, 15.55, { s: 1.05, e: 0.35 }); }
          vShadow(26.6, 16.6, 0.8); vBB('masaA', 26.6, 16.6, { s: 1.35 }); person({ who: 'c3', x: 26.55, z: 16.72, dir: 's', t, rot: 1.5708, y: 0.12, noShadow: true });
          if (lt > 7.4 && lt < 14.4) joe(jx, 13.6, 'e', t);
          person({ who: 'cer', x: 25.2, z: 17.05, dir: look ? 'n' : lt > 12.4 && lt < 14 ? 's' : 'e', t, item: 'nester', ang: 70 + Math.sin(t * 31) * 13, lift: 0.1 + Math.sin(t * 43) * 0.02, shake: 0.03 });
          tell('Neden titriyor?', 26.5, 16.8, 1.2, 2.9, lt, C.c3, 1.1); tell('Neşter mi?', 25.2, 17.05, 3.1, 4.6, lt, C.cer); tell('Siz.', 26.5, 16.8, 4.8, 5.9, lt, C.c3, 1.1); tell('Üç gündür kahve yok.', 25.2, 17.05, 6.0, 8.0, lt, C.cer);
          tell('...', 25.2, 17.05, 9.4, 11.6, lt, C.cer); tell('Bayıltmayı unutuyordum.', 25.2, 17.05, 12.3, 14.4, lt, C.cer);
        } else if (lt < 28.2) {
          R.amb = [0.34, 0.36, 0.46]; const boom = hit(lt, 24.1, 2.4); R.shake = boom * 0.12;
          vShadow(79.5, 71.75, 0.6, 0.7); vBB('bridgeChair', 79.5, 71.7, { s: 1.3 }); person({ who: 'kpt', x: 79.5, z: 71.78, dir: 's', t, lean: 0, y: 0.04 + Math.sin(t * 1.7) * 0.012 });
          crew(1, 77.4, 72.9, 's', t, { rot: 1.5708, y: -0.28 }); crew(4, 81.9, 73.2, 's', t, { rot: -1.5708, y: -0.28 }); crew(8, 80.3, 73.7, 's', t, { rot: 1.5708, y: -0.28 }); crew(7, 82.6, 72.3, 'w', t, { lean: 0.1 + Math.sin(t * 1.3) * 0.06 });
          for (const [x, z, o] of [[79.8, 71.8, 0], [77.0, 72.9, 0.4], [82.3, 73.2, 0.7]]) { const u = (t * 0.45 + o) % 1; tell('Z', x + u * 0.35, z, 0, 99, 1, '#a8c4ff', 1.3 + u * 0.5 - (o ? 0.6 : 0)); }
          crew(6, 77.6, 71.9, 'e', t);
          tell('Kaptanım, meteor geliyor.', 77.6, 71.9, 17.0, 19.6, lt, C.c1); tell('Kaptanım?', 77.6, 71.9, 20.4, 21.6, lt, C.c1); tell('Beş dakika daha.', 79.5, 71.8, 21.8, 23.9, lt, C.kpt); tell('Geçti kaptanım.', 77.6, 71.9, 25.6, 27.6, lt, C.c1);
        } else {
          R.amb = [0.38, 0.33, 0.38]; const fall = lt > 44.3, done = lt > 44.8, all = lt > 46.0;
          const jx = 105.8, D = (d) => (all ? 'e' : done ? 'n' : d), b2 = lt > 41.7 && lt < 42.4;
          person({ who: 'bart', x: 103.6, z: 81.35, dir: all && lt < 49.4 ? 'e' : 's', t, item: 'tokmak', ang: b2 ? 80 : lt > 29.7 && lt < 30.2 ? 80 : 15, lift: 0.1 });
          if (!done) { const k = clamp((lt - 44.3) / 0.5), y = fall ? 0.86 + 0.5 * k - 1.3 * k * k : 0.72; drawItem('kahve', lerp(103.95, 104.25, k), Math.max(0.1, y), lerp(82.45, 83.15, k), fall ? k * 200 : 0); if (!fall) { steam(103.95, 0.92, 82.5, t, 1.4); vGlow(103.95, 0.85, 82.5, 0.7, [1, 0.75, 0.4], 0.35); } }
          else { vFlat('leke1', 103.85, 83.02, 104.75, 83.62, 0.05, { alpha: true, a: 1, tint: [0.5, 0.42, 0.36] }); burst(lt, 44.8, 104.25, 0.1, 83.2, 26, [[0.17, 0.085, 0.035], [0.34, 0.2, 0.1]], { v: 2.4, size: 0.5, e: 0 }); vBB('it_bos', 104.6, 83.7, { y: 0, s: 0.7, rot: 1.6 }); }
          const w = [[2, 102.3, 83.45, 'e'], [9, 101.5, 83.5, 'e'], [12, 105.0, 83.5, 'w']], ang = lt > 49.8;
          w.forEach(([i, x, z, d], q) => crew(i, x, z, D(d), t, { shake: ang ? 0.025 : 0.008, ph: q * 2 })); person({ who: 'cer', x: 103.15, z: 83.75, dir: all ? 'e' : done ? 'n' : lt > 38 && lt < 40 ? 'w' : 'n', t, shake: 0.02 });
          if (lt > 44) { const k = sip(lt, [46.4]), xx = lt > 49.0 ? jx + (lt - 49.0) * 0.5 : jx; joe(Math.min(xx, 106.4), 82.5, lt > 47.9 && lt < 49 ? 'w' : 's', t, { sip: k }); }
          tell('Son fincan! Açılış: bir maaş!', 103.6, 81.35, 29.0, 31.4, lt, C.bart); tell('İki maaş!', 102.3, 83.45, 31.6, 33.0, lt, C.c2); tell('Üç maaş ve izinlerim!', 105.0, 83.5, 33.2, 35.4, lt, C.c3);
          tell('Bir böbrek!', 101.9, 83.5, 36.2, 37.8, lt, C.c1); tell('Kimin?', 103.15, 83.75, 38.0, 39.2, lt, C.cer); tell('Onun.', 101.9, 83.5, 39.4, 40.8, lt, C.c1); tell('SATILDI!', 103.6, 81.35, 41.6, 43.6, lt, C.bart);
          tell('...', 103.6, 81.35, 45.0, 46.0, lt, C.bart); tell('S-sütlü.', 105.8, 82.5, 47.8, 49.0, lt, C.joe, 1.4);
          tell('KAHVEMİZİ KİM SÖKÜYOR?!', 103.6, 83.5, 49.9, 52.6, lt, C.c1, 1.6);
        }
      } },

    // 5 — İSYAN
    { id: 'isyan', dur: 42.5, mode: 'isyan', mute: [[19.6, 24.4], [38.0, 38.6]], card: ['BEŞİNCİ GÜN', 'AYAKLANMA'], shots: [
      [0, 'koridor', [[0, 67.0, 0.8, 93.4, 9.2, 31, -5], [5.6, 70.2, 0.8, 93.4, 7.9, 30, 0]]],
      [5.8, 'koridor', [[0, 72.9, 0.84, 93.5, 5.7, 26, 3], [6.8, 72.9, 0.84, 93.5, 5.2, 25, 0]]],
      [12.8, 'koridor', [[0, 72.0, 0.8, 93.4, 8.1, 30, 0], [6.6, 73.0, 0.8, 93.4, 8.2, 29, 0]]],
      [19.4, 'koridor', [[0, 74.4, 0.8, 93.5, 7.4, 27, -3], [5.6, 74.6, 0.84, 93.5, 6.2, 26, -1]]],
      [25.2, 'koridor', [[0, 73.6, 0.8, 93.4, 7.7, 30, 0], [6.8, 73.6, 0.8, 93.4, 7.7, 29, 0]]],
      [32.2, 'koridor', [[0, 74.6, 0.75, 93.5, 7.9, 29, 0], [10.3, 75.6, 0.72, 93.6, 6.7, 27, 0]]],
    ], sfx: [...steps(0.2, 5.8, 0.3), ...steps(0.35, 5.8, 0.3), [1.0, 'yumruk', 0.3], [8.8, 'heart', 0.4], [14.6, 'pop', 0.4], [18.6, 'cup', 0.4], [20.6, 'heart', 0.5], [22.0, 'heart', 0.6], [23.4, 'heart', 0.6], ...Array.from({ length: 26 }, (_, i) => [25.6 + i * 0.47, ['yumruk', 'metal', 'cam1', 'yumruk', 'boing', 'yumruk'][i % 6], 0.34]), [27.6, 'may2', 0.4], [38.1, 'slow', 0.3]],
      draw(lt, t, R) {
        const M = [[1, 0, 0], [6, -0.9, 0.55], [8, -1.0, -0.4], [11, -1.9, 0.1], [14, -2.1, 0.8], [2, -2.8, -0.35], [9, -3.0, 0.5], [12, -3.9, 0], [19, -4.1, 0.75]], hx = lerp(64.4, 71.6, ss(0, 5.8, lt)), hush = lt > 18.6 && lt < 25.2, fight = lt >= 25.4;
        if (!fight) {
          M.forEach(([i, dx, dz], q) => crew(i, hx + dx, 93.55 + dz, 'e', t, hush ? { item: 'pankart' + q % 3, ang: 4, lift: 0.04 } : PMOB(t, q)));
          const join = lt > 13.6; person({ who: 'guv', x: join ? 72.9 : 74.0, z: 93.5, dir: lt < 13.0 ? 'w' : 'e', t, hat: 0, ...(join ? (hush ? { item: 'pankart1', ang: 4, lift: 0.04 } : PMOB(t, 4)) : {}) });
          if (lt < 12.4) tell('KAHVE! KAHVE!', hx - 0.6, 93.5, 0.8, 5.4, lt, C.c1, 1.75);
          tell('Dağılın!', 74.0, 93.5, 6.0, 7.4, lt, C.guv); tell('KAHVE!', hx, 93.5, 7.6, 8.8, lt, C.c1); tell('...Var mı?', 74.0, 93.5, 9.0, 10.6, lt, C.guv); tell('YOK!', hx, 93.5, 10.8, 12.2, lt, C.c1);
          tell('KAHVE! KAHVE!', 72.9, 93.5, 14.0, 18.2, lt, C.guv, 1.75);
          const g_ = glide(lt, [[0, 80.4, 93.4, 'w'], [16.0, 80.4, 93.4, 'w'], [18.6, 75.6, 93.5, 'w']]);
          if (lt > 15.8) { gen(g_.x, g_.z, 'w', t, { item: 'anahtar', ang: 24, shake: lt > 22 ? 0.02 : 0 }); muzo(g_.x + 0.85, g_.z + 0.3, 'w', t); }
          tell('Affedersiniz. On üçüncüye geçecektim.', 75.6, 93.5, 19.0, 21.6, lt, C.gen); tell('O elindeki ne?', 72.9, 93.5, 21.8, 23.2, lt, C.guv); tell('...Kaşık.', 75.6, 93.5, 23.4, 25.0, lt, C.gen);
        } else {
          R.shake = lt < 32 ? 0.05 : 0.02; const cx = 73.4, end = ss(40.6, 41.6, lt); bulut(cx, 93.5, t, ss(25.4, 25.9, lt) * (1 + 0.08 * Math.sin(t * 9)) * (1.25 - end * 0.2));
          if (lt < 25.9) { M.slice(0, 5).forEach(([i, dx, dz], q) => crew(i, lerp(71.6 + dx, 73, ss(25.2, 25.8, lt)), 93.3 + dz * 0.3, 'e', t)); }
          const j1 = 67.6 + (lt - 27.2) * 1.15, j2 = j1 - 1.3; if (lt > 27.0 && lt < 39.5) { [[j1, 0], [j2, 1]].forEach(([x, i]) => { if (x > 67) joe(x, 94.55, 'e', t, { ph: i * 5 }); }); if (j1 < 77.5) tell('Ö-özür dilerim.', j1, 94.55, 28.6, 31.6, lt, C.joe, 1.3); }
          const g2 = glide(lt, [[32.6, 74.4, 93.75, 'e'], [35.2, 76.9, 93.75, 'e'], [38.0, 76.9, 93.75, 's']]);
          if (lt > 32.6) { gen(g2.x, g2.z, lt < 35.2 ? 'e' : lt < 38 ? 'w' : 's', t, { item: 'anahtar', ang: 24 }); muzo(g2.x + 0.85, 94.0, lt < 35.2 ? 'e' : 'w', t); }
          tell('KAHVEMİ VER!', cx, 93.5, 25.9, 28.0, lt, C.c2, 1.7); tell('O BENİM KULAĞIM!', cx, 93.5, 32.6, 34.8, lt, C.guv, 1.7);
          tell('Onlar beni dövmüyor mu?', 76.9, 93.75, 35.5, 37.8, lt, C.gen); tell('Uu.', 77.75, 94.0, 38.0, 39.2, lt, C.muz, 0.95); tell('Bir tane kaldı.', 76.9, 93.75, 39.4, 42.0, lt, C.gen); if (lt > 39.2) SAY(13);
        }
      } },

    // 6 — ON DÖRT
    { id: 'ondort', dur: 47, mode: 'son14', mute: [[16.8, 24.2], [38.6, 44.8]], card: ['LİMAN', 'SONUNCU MAKİNE'], shots: [
      [0, 'liman', [[0, 75.6, 0.8, 143.9, 10.6, 32, -4], [4.6, 75.6, 0.8, 144.2, 7.7, 30, 0]]],
      [5.0, 'liman', [[0, 75.4, 0.86, 144.4, 5.7, 26, 3], [6.2, 75.4, 0.86, 144.4, 5.0, 25, 1]]],
      [11.4, 'liman', [[0, 75.6, 0.8, 144.3, 8.2, 30, 0], [5.4, 75.6, 0.8, 144.2, 6.9, 28, 0]]],
      [16.8, 'liman', [[0, 75.6, 0.76, 143.9, 4.7, 25, 0], [5.6, 75.6, 0.76, 143.8, 3.6, 23, 0]]],
      [22.6, 'liman', [[0, 75.6, 1.0, 144.0, 7.7, 28, 0], [7.4, 75.6, 0.9, 144.2, 8.4, 30, 0]]],
      [30.2, 'liman', [[0, 75.2, 0.8, 144.3, 6.2, 27, 0], [7.4, 75.2, 0.84, 144.3, 5.2, 26, 0]]],
      [38.0, 'liman', [[0, 75.9, 0.84, 144.4, 6.0, 26, -2], [8.4, 75.9, 0.86, 144.4, 5.2, 25, 0]]],
    ], sfx: [...steps(0.3, 4.0, 0.2), ...steps(3.2, 5.0, 0.3), [17.2, 'ratchet', 0.6], [18.8, 'ratchet', 0.6], [20.4, 'heart', 0.6], [21.2, 'heart', 0.7], [22.0, 'sok', 0.7], [22.5, 'buhar', 0.8], [22.7, 'splash', 0.6], [23.6, 'splash', 0.5], [24.8, 'splash', 0.45], [25.2, 'laugh', 0.4], [27.0, 'ic', 0.4], [29.0, 'ic', 0.35], [35.6, 'ic', 0.4], ...steps(38.0, 40.0, 0.15), [41.0, 'heart', 0.5], [42.0, 'heart', 0.55], ...steps(44.8, 46.6, 0.15)],
      draw(lt, t, R) {
        const MX = 75.5, MZ = 143.35, B = 22.4, rain = lt > B, dim = ss(30, 31.4, lt); R.amb = mix3([0.46, 0.46, 0.52], [0.24, 0.25, 0.36], dim);
        const g_ = glide(lt, [[0, 79.7, 144.9, 'w'], [3.6, 75.4, 144.3, 'w']]), op = lt > 21.9;
        if (op) kasa(MX, MZ, 1); else makine(MX, MZ, 'kahveM', { rot: lt > 17 ? Math.sin(t * 34) * 0.014 : 0 });
        const A = [[1, -1.7, 1.15, 'e'], [2, 1.7, 1.15, 'w'], [6, -2.6, 0.7, 'e'], [8, 2.6, 0.7, 'w'], [11, -2.5, 1.6, 'e'], [9, 2.5, 1.6, 'w'], [14, -3.4, 1.2, 'e'], [12, 3.4, 1.2, 'w'], [19, -3.6, 0.55, 'e'], [4, 3.6, 0.55, 'w']];
        const gone = ss(29.0, 31.6, lt); if (lt < 30.2) [...A, ['g', -1.55, 0.55, 'e']].forEach(([i, dx, dz, d], q) => {
          const e = dx < 0 ? -1 : 1, k = ss(3.4 + (q % 5) * 0.12, 5.0 + (q % 5) * 0.12, lt), x = MX + dx + e * (1 - k) * 5, o = rain ? { item: 'kupa', ang: 0, lift: 0.36 + Math.sin(t * 6 + q) * 0.03 } : {}; if (x < 70.4 || x > 80.8) return;
          person({ who: i === 'g' ? 'guv' : 'c' + i, x, z: MZ + dz, dir: rain && q % 3 === 0 ? 's' : d, t, hat: i === 'g' ? 0 : null, ...o });
        });
        const dz2 = lt < 30 ? 144.3 : 144.5;
        if (lt > 16.8 && !op) sok(75.4, 144.3, 'n', t, { k: 0.9, sx: MX + 0.15, sz: MZ + 0.12 });
        else gen(g_.x, lt < 4 ? g_.z : dz2, lt < 3.6 ? 'w' : lt < 16.8 ? (lt > 11.4 && lt < 13 ? 'w' : 's') : lt < 30.4 ? 'n' : lt < 38.6 ? 's' : 'e', t, { item: lt < 26 ? 'anahtar' : null, ang: 24, tint: rain ? [0.95, 0.82, 0.7] : null });
        muzo(lt < 4.6 ? g_.x + 0.9 : lt < 30 ? 76.4 : 74.3, 144.75, lt < 30 ? 'w' : lt < 34 ? 's' : lt > 40 ? 'e' : 'w', t, { y: lt > 24 && lt < 29 ? hop(t) : 0 });
        if (rain) {                                                              // kahve gayzeri
          const p = 1 - ss(28.4, 30.2, lt); R.punch = hit(lt, B, 4) * 0.1; if (lt < 24) R.shake = 0.04;
          if (p > 0.02) for (let i = 0; i < 150; i++) { const u = (t * 0.8 + hash(i, 1)) % 1, a = (hash(i, 2) - 0.5) * 6.4; vBB('px', MX + a * u, MZ + 0.1 + hash(i, 3) * 1.3 * u, { y: Math.max(0.03, 0.75 + (3.4 + hash(i, 4) * 1.5) * u * p - 5.2 * u * u), s: 0.45 + hash(i, 5) * 0.4, tint: i % 6 ? [0.17, 0.085, 0.035] : [0.5, 0.42, 0.32], a: 0.95, alpha: true }); }
          const s_ = ss(B, 27, lt); [[-1, 0.7, 0], [0.5, 0.95, 1], [1.5, 0.6, 2], [-2.1, 1.1, 1]].forEach(([dx, dz, i]) => vFlat('leke' + i, MX + dx - 0.9 * s_, MZ + dz - 0.5 * s_, MX + dx + 0.9 * s_, MZ + dz + 0.5 * s_, 0.045, { alpha: true, a: 0.95, tint: [0.5, 0.42, 0.36] })); saçıl(lt, B, MX, MZ + 0.1, 8, 5);
        }
        const j = glide(lt, [[38, 80.4, 144.45, 'w'], [40.2, 76.9, 144.6, 'w'], [44.7, 76.9, 144.6, 'w'], [47, 80.6, 144.9, 'e']]); if (lt > 37.9) joe(j.x, j.z, lt < 44.7 ? 'w' : 'e', t, { shake: 0.02 });
        tell('Durun! Bu sonuncu!', 75.4, 144.3, 5.2, 7.2, lt, C.gen); tell('Biliyoruz.', MX - 1.55, 143.9, 7.4, 9.0, lt, C.guv); tell('İçinde Nermin var.', 75.4, 144.3, 9.2, 11.2, lt, C.gen); tell('Nermin kim?', MX - 1.55, 143.9, 11.5, 13.0, lt, C.guv);
        tell('On iki yılım.', 75.4, 144.3, 13.2, 15.0, lt, C.gen); tell('...Aç.', MX - 1.55, 143.9, 15.3, 16.7, lt, C.guv);
        tell('KAHVEEE!', 76.6, 144.5, 23.6, 27.4, lt, C.c1, 1.75); if (lt > 23) SAY(14);
        tell('Sadece kahve.', 75.4, 144.5, 31.8, 34.2, lt, C.gen); tell('Hep kahve.', 75.4, 144.5, 34.8, 37.2, lt, C.gen);
        tell('Sen.', 75.4, 144.5, 40.0, 41.4, lt, C.gen); tell('Afiyet olsun.', 75.4, 144.5, 42.0, 43.6, lt, C.gen); tell('S-sağ olun.', 76.9, 144.6, 43.7, 45.4, lt, C.joe);
      } },

    // 7 — KAPI
    { id: 'kapi', dur: 24, mode: 'gizli', mute: [[3.4, 5.0], [9.4, 11.0]], card: ['O GECE · WARTON\'IN ODASI', 'KİMSE YOK'], shots: [
      [0, 'oda', [[0, 27.0, 0.72, 19.2, 8.4, 30, -4], [3.4, 25.9, 0.76, 19.0, 6.7, 27, 0]]],
      [4.2, 'odaKesit', [[0, 25.6, 0.76, 18.6, 7.9, 29, 0], [6.6, 25.6, 0.76, 18.6, 7.2, 28, 0]]],
      [11.0, 'odaKesit', [[0, 25.4, 0.8, 18.7, 6.6, 28, 0], [5.0, 25.4, 0.8, 18.7, 6.2, 27, 0]]],
      [16.4, 'odaKesit', [[0, 25.8, 0.76, 18.0, 7.7, 29, 0], [7.4, 26.0, 0.76, 17.6, 6.7, 28, 0]]],
    ], sfx: [...steps(0.2, 2.6, 0.2), [3.2, 'knock', 0.7], [3.5, 'knock', 0.7], [4.4, 'heart', 0.5], [5.0, 'heart', 0.5], [5.4, 'boing', 0.2], [16.8, 'doorO', 0.6], ...steps(17.4, 19.6, 0.18), [20.4, 'doorC', 0.5]],
      draw(lt, t, R) {
        R.amb = [0.36, 0.35, 0.44]; room(t); const op = ss(16.6, 17.1, lt) - ss(20.2, 20.7, lt); airlock('kapi', 25, 18, op);
        const g_ = glide(lt, [[0, 30.4, 19.7, 'w'], [2.7, 25.5, 19.35, 'w'], [2.9, 25.5, 19.35, 'n'], [17.2, 25.5, 19.35, 'n'], [18.6, 25.5, 17.3, 'n'], [20.0, 27.0, 16.75, 'e']]), kn = hit(lt, 3.2, 14) + hit(lt, 3.5, 14);
        gen(g_.x, g_.z - kn * 0.05, lt > 11.4 && lt < 16.4 ? 's' : g_.dir, t, { tint: [0.95, 0.84, 0.74] });
        const m = glide(lt, [[0, 31.2, 19.9, 'w'], [3.2, 26.4, 19.75, 'w'], [18.2, 26.4, 19.75, 'w'], [18.7, 25.5, 19.5, 'n'], [19.8, 25.5, 17.3, 'n'], [21.0, 26.2, 17.3, 'e']]); muzo(m.x, m.z, m.dir, t);
        const j = glide(lt, [[0, 25.2, 16.5, 'e'], [3.6, 25.2, 16.5, 'e'], [4.0, 24.6, 17.45, 's']]); person({ who: 'joe', x: j.x, z: j.z, dir: lt > 17.2 ? 'e' : lt > 4 && lt < 16.4 ? 'e' : j.dir, t, shake: 0.02 });
        kopya(t, ss(4.4, 6.2, lt), lt > 6.2);
        tell('K-kimse yok.', 24.6, 17.45, 6.4, 8.0, lt, C.joe); tell('Bende de.', 25.5, 19.35, 8.2, 9.8, lt, C.gen); tell('Biraz oturabilir miyim?', 25.5, 19.35, 11.6, 13.8, lt, C.gen); tell('...', 24.6, 17.45, 14.2, 15.4, lt, C.joe); tell('B-buyurun.', 24.6, 17.45, 15.5, 17.2, lt, C.joe);
        tell('Kalabalıkmışsınız.', 27.0, 16.75, 20.4, 22.0, lt, C.gen); tell('K-kuzenler.', 24.6, 17.45, 22.1, 23.8, lt, C.joe);
      } },

    // 8 — SÜTLÜ
    { id: 'sutlu', dur: 71, mode: 'son', mute: [[17.6, 33.4], [51.4, 57.6]], card: ['WARTON\'IN ODASI', 'SÜTLÜ'], shots: [
      [0, 'odaIc', [[0, 26.0, 0.76, 16.6, 7.9, 29, -3], [4.4, 26.6, 0.8, 16.6, 6.2, 27, 0]]],
      [4.6, 'odaIc', [[0, 27.6, 0.86, 16.7, 4.8, 24, 2], [7.4, 27.6, 0.88, 16.7, 4.2, 23, 0]]],
      [12.2, 'odaIc', [[0, 24.9, 0.8, 16.5, 5.5, 26, 2], [2.6, 24.9, 0.8, 16.5, 5.0, 25, 1]]],
      [15.0, 'odaIc', [[0, 27.6, 0.84, 16.6, 5.5, 25, 0], [5.8, 27.7, 0.84, 16.4, 4.0, 23, 0]]],
      [21.0, 'odaIc', [[0, 26.3, 0.8, 16.6, 6.2, 27, 0], [6.0, 26.3, 0.82, 16.6, 5.5, 26, 0]]],
      [27.2, 'odaIc', [[0, 25.3, 0.9, 17.0, 3.3, 22, 0], [2.0, 25.3, 0.9, 17.0, 3.0, 22, 0]]],
      [29.4, 'odaIc', [[0, 27.6, 0.88, 16.4, 3.8, 23, 0], [8.0, 27.6, 0.86, 16.6, 4.7, 25, 0]]],
      [38.6, 'odaIc', [[0, 26.6, 0.8, 16.6, 6.2, 27, 0], [9.4, 26.8, 0.82, 16.6, 5.2, 26, 0]]],
      [48.4, 'odaIc', [[0, 26.2, 0.8, 16.7, 6.7, 28, 0], [3.0, 26.2, 0.8, 16.7, 6.4, 28, 0]]],
      [51.6, 'odaIc', [[0, 27.5, 0.9, 16.8, 3.6, 22, 0], [5.2, 27.5, 0.92, 16.8, 3.0, 21, 0]]],
      [57.2, 'odaIc', [[0, 26.0, 0.8, 16.6, 6.4, 27, 0], [13.8, 25.8, 1.15, 16.2, 8.4, 28, 0]]],
    ], sfx: [[1.0, 'cup', 0.4], [18.6, 'heart', 0.5], [19.8, 'heart', 0.55], [21.0, 'heart', 0.6], [22.2, 'heart', 0.6], [23.4, 'heart', 0.65], [27.4, 'heart', 0.75], [28.2, 'heart', 0.75], [29.0, 'heart', 0.75], [32.2, 'pop', 0.3], [39.6, 'ding', 0.8], [39.9, 'buhar', 0.5], [41.0, 'pop', 0.6], [45.4, 'ic', 0.8], [52.0, 'heart', 0.4], [53.6, 'heart', 0.4], [57.0, 'ic', 0.9], [60.4, 'may1', 0.3]],
      draw(lt, t, R) {
        R.amb = [0.36, 0.34, 0.42]; const GX = 27.45, GZ = 16.42, born = lt > 40.0; room(t, { off: lt > 40.0 && lt < 47, g: 0.24 + 0.3 * hit(lt, 39.6, 2) + (lt > 17 && lt < 33 ? 0.12 : 0) });
        if (lt > 39.6 && lt < 42) { R.flash = hit(lt, 39.7, 5) * 0.3; for (let i = 0; i < 8; i++) { const u = clamp((lt - 39.7 - i * 0.05) / 1.4); if (u > 0 && u < 1) vBB('fx_smoke' + i % 4, POD[0] + (hash(i, 1) - 0.5) * 1.6 * u, POD[1] + 0.2, { y: 0.1 + u * 0.8, s: 0.4 + u * 0.6, a: 0.5 * (1 - u), alpha: true }); } }
        vShadow(GX, GZ, 0.4); vBB('tabure', GX, GZ - 0.05, { s: 0.92 });
        const turn = lt > 17.6 && lt < 37.6, has = lt > 44.2, sp = Math.max(sip(lt, [45.0]), sip(lt, [56.6]));
        const gd = turn ? 'n' : lt > 52.6 && lt < 53.7 ? 'w' : lt > 53.7 && lt < 54.6 ? 'e' : 's', gp = { who: 'gen', x: GX, z: GZ, dir: gd, y: 0.15, tint: [0.95, 0.84, 0.74] };
        if (has) cup(gp, 'sutlu', t, sp); else person({ ...gp, t });
        person({ who: 'joe', x: 25.3, z: 16.85, dir: lt > 27.2 && lt < 29.4 ? 's' : lt > 12.2 && lt < 14.6 ? 'n' : 'e', t, shake: turn ? 0.028 : 0.016 }); kopya(t, 1, true, lt);
        if (born) { const k = ss(40.0, 41.2, lt), b = glide(lt, [[40, POD[0], POD[1] + 0.25, 's'], [41.2, 28.75, 16.55, 's'], [42.4, 28.35, 16.6, 'w'], [44.2, 28.35, 16.6, 'w'], [47.4, 29.4, 16.35, 'e']]); const o = { who: 'joe', x: b.x, z: b.z, dir: lt < 41.2 ? 's' : 'w', t, y: Math.sin(k * Math.PI) * 0.35, shake: 0.016, ph: 9 }; if (lt < 44.2) cup(o, 'sutlu', t); else person(o); }
        if (lt > 59.4) cup({ who: 'muz', x: 24.2, z: 17.2, dir: 's', y: -0.27 }, 'sutlu', t); else muzo(24.2, 17.2, 'e', t);   // Muzo sonunda ikna oldu
        tell('On dört makine söktüm.', GX, GZ, 1.4, 3.6, lt, C.gen); tell('Nermin öyle değildi.', GX, GZ, 4.8, 6.6, lt, C.gen); tell('Yeşil yeşil yanardı.', GX, GZ, 6.8, 8.8, lt, C.gen); tell('İçinde hep biri olurdu.', GX, GZ, 9.0, 11.6, lt, C.gen);
        tell('...', 25.3, 16.85, 12.6, 14.6, lt, C.joe); tell('Burası da ne sıcak.', GX, GZ, 15.2, 17.4, lt, C.gen);
        tell('Bu ne?', GX, GZ, 21.6, 23.6, lt, C.gen); tell('K-kahve makinesi.', 25.3, 16.85, 24.6, 27.0, lt, C.joe);
        tell('Güzelmiş.', GX, GZ, 32.4, 34.4, lt, C.gen); tell('Sütlü yapıyor mu?', GX, GZ, 35.0, 37.4, lt, C.gen, 1.55); tell('...Y-yapıyor.', 25.3, 16.85, 37.6, 39.4, lt, C.joe);
        tell('S-sütlü.', 28.35, 16.6, 42.6, 44.2, lt, C.joe); tell('Hayatımda içtiğim en iyi kahve.', GX, GZ, 46.6, 49.0, lt, C.gen); tell('İyi adamsın, Joseph.', GX, GZ, 49.2, 50.8, lt, C.gen);
        [[25.3, 16.85, 0], [22.9, 16.3, 1], [23.7, 16.05, 2], [24.5, 16.3, 3], [29.4, 16.35, 4]].forEach(([x, z, i]) => tell('S-sağ ol.', x, z, 50.9 + i * 0.03, 52.3, lt, C.joe, 1.42 + (i % 2) * 0.3));
        tell('...', GX, GZ, 54.7, 56.4, lt, C.gen); tell('Tuhaf bir gün.', GX, GZ, 57.9, 59.8, lt, C.gen); tell('Uu.', 24.2, 17.2, 60.2, 61.8, lt, C.muz, 0.95);
      } },
  ];
  // Joseph'in kopyaları: panikle duvara dönerler, misafir varken kıpırdamazlar
  function kopya(t, k, still, lt = 0) {
    [[23.6, 17.0, 22.9, 16.3], [24.4, 15.7, 23.7, 16.05], [26.2, 16.4, 24.5, 16.3]].forEach(([a, b, c, d], i) => {
      const talk = lt > 50.7 && lt < 52.6, peek = lt > 17.8 && lt < 33 && i === Math.floor(lt / 1.7) % 3;
      person({ who: 'joe', x: lerp(a, c, k) + (still ? 0 : Math.sin(t * 9 + i * 2) * 0.12 * (1 - k)), z: lerp(b, d, k), dir: talk ? 's' : peek ? 'e' : still ? 'n' : k > 0 ? 'w' : ['s', 'e', 'w'][i], t, shake: still ? 0.01 : 0.026, ph: i * 2 });
    });
  }
  function lab(t) {
    for (const [n, x] of [['comm', 22.4], ['sunucu', 23.6]]) { vShadow(x, 15.6, 0.45); vBB(n, x, 15.55, { s: 1.05, e: 0.35 }); }
    vShadow(28.6, 15.6, 0.55); vBB('tarayici', 28.6, 15.6, { s: 1.15, e: 0.24 });
  }
  { let a = 0; for (const s of SCENES) { s.t0 = a; a += s.dur; } if (Math.abs(a - DUR) > 0.01) console.error('DUR ' + a); }
  const CARDS = SCENES.map((s) => [s.t0 + 0.2, ...s.card]);
  const RADIOS = SCENES.flatMap((s) => (s.radio || []).map(([a, b, who, txt, col]) => [s.t0 + a, s.t0 + b, who, txt, col]));
  const TITLE_T = SCENES[7].t0 + 62.4;

  function buildScene(t) {
    vOp = []; vBk = []; vAl = []; sayList = []; hudList = [];
    const sc = SCENES.findLast((s) => t >= s.t0) || SCENES[0], lt = t - sc.t0;
    const sh = sc.shots.findLast((s) => lt >= s[0]) || sc.shots[0], cam = camAt(sh[2], lt - sh[0]);
    const R = { amb: [0.46, 0.48, 0.56], tint: [1, 1, 1], flash: 0, shake: 0, punch: 0, red: 0, lava: 0 };
    sc.draw(lt, t, R);
    const fade = ss(0, 0.35, lt) * (1 - ss(sc.dur - 0.3, sc.dur, lt)) * (1 - ss(DUR - 1.8, DUR, t));

    gl.bindBuffer(gl.ARRAY_BUFFER, dOp.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vOp), gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, dBk.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vBk), gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, dAl.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vAl), gl.DYNAMIC_DRAW);

    // Hedefin çevresindeki küresel konumdan göz noktası; sarsıntı hedefle gözü birlikte kaydırır
    const shake = Math.min(0.16, R.shake); cam.dist *= 1 - Math.min(0.16, R.punch);
    cam.tx += Math.sin(t * 29) * shake; cam.ty += Math.cos(t * 33) * shake * 0.6;
    const ct = Math.cos(cam.tilt) * cam.dist;
    cam.x = cam.tx + Math.sin(cam.yaw) * ct; cam.y = cam.ty + Math.sin(cam.tilt) * cam.dist; cam.z = cam.tz + Math.cos(cam.yaw) * ct;
    return { cam, stage: STAGES[sh[1]], amb: R.amb, tint: R.tint, flash: R.flash, fade, redAlarm: R.red, lavaBg: R.lava, vOpCount: vOp.length / F, vBkCount: vBk.length / F, vAlCount: vAl.length / F };
  }

  // --- Ses Motoru (DynamicsCompressor + per-SFX tepe normalizasyonu) ---
  // Sahne sesleri + dövüş hamlelerinden otomatik türeyen vuruş sesleri
  const FX = SCENES.flatMap((s) => s.sfx.map(([a, k, v]) => [s.t0 + a, k, v]));

  // Müzik + efektler sahne sahne ayrı bağlamlarda paralel işlenir (tek parça 204 sn çok bekletiyor), sonra birleştirilir
  const SR = 44100, TAIL = 2.2;
  async function buildAudio() {
    const dc = new OfflineAudioContext(2, 1, SR);
    const dec = {}, norm = {};
    await Promise.all(Object.entries(KHV_ASSETS.snd || {}).map(async ([k, b64]) => {
      try {
        const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;
        const buf = await dc.decodeAudioData(bin);
        let pk = 0.001;
        for (let ch = 0; ch < buf.numberOfChannels; ch++) {
          const d = buf.getChannelData(ch);
          for (let i = 0; i < d.length; i++) { const av = Math.abs(d[i]); if (Number.isFinite(av) && av > pk) pk = av; }
        }
        dec[k] = buf;
        norm[k] = clamp(0.78 / pk, 0.35, 3.8);
      } catch (e) { console.warn('Ses çözülemedi:', k, e); }
    }));
    const parts = await Promise.all(SCENES.map((sc) => renderPart(sc, dec, norm)));
    const out = new AudioBuffer({ numberOfChannels: 2, length: Math.ceil(DUR * SR), sampleRate: SR });
    parts.forEach((b, i) => {
      const at = Math.round(SCENES[i].t0 * SR);
      for (let ch = 0; ch < 2; ch++) { const o = out.getChannelData(ch), d = b.getChannelData(ch), n = Math.min(d.length, o.length - at); for (let k = 0; k < n; k++) o[at + k] += d[k]; }
    });
    return out;
  }
  function renderPart(sc, dec, norm) {
    const T0 = sc.t0, ac = new OfflineAudioContext(2, Math.ceil((sc.dur + TAIL) * SR), SR);
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -10; comp.knee.value = 12; comp.ratio.value = 8;
    comp.attack.value = 0.003; comp.release.value = 0.14;
    const master = ac.createGain(); master.gain.value = 0.72;
    master.connect(comp); comp.connect(ac.destination);
    const hz = (m) => 440 * 2 ** ((m - 69) / 12);
    const pluck = (t, m, v, len = 0.2) => {
      const o = ac.createOscillator(), f = ac.createBiquadFilter(), g_ = ac.createGain();
      o.type = 'triangle'; o.frequency.value = hz(m);
      f.type = 'lowpass'; f.frequency.setValueAtTime(1900, t); f.frequency.exponentialRampToValueAtTime(380, t + len);
      g_.gain.setValueAtTime(0.0001, t); g_.gain.exponentialRampToValueAtTime(v, t + 0.01); g_.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(f); f.connect(g_); g_.connect(master); o.start(t); o.stop(t + len + 0.02);
    };
    const bass = (t, m, v, len = 0.34) => {
      const o = ac.createOscillator(), g_ = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(hz(m), t);
      g_.gain.setValueAtTime(0.0001, t); g_.gain.exponentialRampToValueAtTime(v, t + 0.01); g_.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g_); g_.connect(master); o.start(t); o.stop(t + len + 0.02);
    };
    const kick = (t, v) => {
      const o = ac.createOscillator(), g_ = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.11);
      g_.gain.setValueAtTime(0.0001, t); g_.gain.exponentialRampToValueAtTime(v, t + 0.005); g_.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g_); g_.connect(master); o.start(t); o.stop(t + 0.2);
    };
    // pad: yavaş açılan yumuşak akor sesi
    const pad = (t, m, v, len) => {
      const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g_ = ac.createGain();
      o.type = 'triangle'; o2.type = 'sawtooth'; o.frequency.value = hz(m); o2.frequency.value = hz(m) * 1.004; f.type = 'lowpass'; f.frequency.value = 620;
      g_.gain.setValueAtTime(0.0001, t); g_.gain.linearRampToValueAtTime(v, t + len * 0.35); g_.gain.linearRampToValueAtTime(0.0001, t + len);
      const q = ac.createGain(); q.gain.value = 0.3; o.connect(f); o2.connect(q); q.connect(f); f.connect(g_); g_.connect(master); o.start(t); o2.start(t); o.stop(t + len + 0.02); o2.stop(t + len + 0.02);
    };
    // Kahve kokulu caz: do minör blues. Her sahne aynı riffin başka bir hâli; son sahnede majöre döner
    const RIFF = [60, 63, 65, 66, 67, 66, 63, 60], WALK = [36, 39, 41, 42, 43, 46, 43, 41], SW = BEAT * 0.17;
    const hat_ = (t, v) => { const o = ac.createOscillator(), f = ac.createBiquadFilter(), g_ = ac.createGain(); o.type = 'square'; o.frequency.value = 6200; f.type = 'highpass'; f.frequency.value = 7000; g_.gain.setValueAtTime(v, t); g_.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); o.connect(f); f.connect(g_); g_.connect(master); o.start(t); o.stop(t + 0.06); };
    const N = Math.ceil(sc.dur / BEAT), quiet = (lt) => (sc.mute || []).some(([a, b]) => lt >= a && lt < b);
    for (let i = 0; i < N; i++) {
      const t = i * BEAT, m = sc.mode, b = i >> 3; if (quiet(t)) continue;
      if (m === 'gizli') { bass(t, WALK[(i >> 1) % 8] + (i % 2 ? 12 : 0), i % 2 ? 0.1 : 0.2, 0.22); if (i % 4 === 3) pluck(t + BEAT / 2 + SW, RIFF[(b * 3 + (i >> 2)) % 8] + 12, 0.07, 0.14); if (i % 2) hat_(t, 0.02); }
      else if (m === 'sabah') { if (i % 2 === 0) bass(t, [36, 43, 41, 43][(i >> 1) % 4], 0.17, 0.35); pluck(t, [72, 76, 79, 81, 79, 76, 74, 71][i % 8], 0.075, 0.2); if (i % 8 === 7) pluck(t + BEAT / 2 + SW, 84, 0.05, 0.15); }
      else if (m === 'is') { kick(t, i % 2 ? 0.08 : 0.17); bass(t, WALK[i % 8], 0.2, 0.26); hat_(t + BEAT / 2 + SW, 0.03); pluck(t, RIFF[i % 8] + 12, 0.1, 0.16); if (i % 2) pluck(t + BEAT / 2 + SW, RIFF[(i + 3) % 8] + 12, 0.07, 0.12); }
      else if (m === 'yorgun') { if (i % 4 === 0) { bass(t, [36, 34, 32, 31][(i >> 2) % 4], 0.2, 1.1); [51, 55, 58].forEach((n) => pad(t, n - [0, 2, 4, 5][(i >> 2) % 4], 0.045, 2.5)); } if (i % 8 === 5) pluck(t, RIFF[(b * 5) % 8], 0.11, 0.8); if (i % 8 === 6) pluck(t + SW, RIFF[(b * 5 + 7) % 8], 0.09, 0.9); }
      else if (m === 'isyan') { kick(t, i % 4 === 3 ? 0.1 : 0.24); if (i % 2 === 0) kick(t + BEAT / 2, 0.12); bass(t, [36, 36, 39, 36, 41, 41, 42, 43][i % 8], 0.22, 0.3); if (i % 4 < 3) pluck(t, [60, 60, 63, 0, 65, 65, 66, 0][i % 8] || 67, 0.12, 0.2); hat_(t + BEAT / 2, 0.03); }
      else if (m === 'son14') { if (t > 22 && t < 30) { kick(t, 0.2); bass(t, [36, 43, 41, 43][i % 4], 0.2, 0.3); pluck(t, [72, 76, 79, 84, 81, 79, 76, 74][i % 8], 0.12, 0.2); pluck(t + BEAT / 2, 79, 0.07, 0.12); } else if (i % 4 === 0) { const c = [[48, 55, 63], [44, 51, 60], [41, 53, 56], [43, 50, 58]][(i >> 2) % 4]; c.forEach((n) => pad(t, n, 0.055, 2.5)); bass(t, c[0] - 12, 0.13, 1.2); pluck(t + BEAT, RIFF[(i >> 2) % 8], 0.08, 0.9); } }
      else { if (i % 4 === 0) { const c = [[48, 52, 59], [45, 52, 60], [41, 53, 57], [43, 53, 59]][(i >> 2) % 4]; c.forEach((n) => pad(t, n, 0.055, 2.5)); bass(t, c[0] - 12, 0.13, 1.1); } const q = [67, 0, 71, 72, 0, 71, 67, 64, 65, 0, 69, 72, 71, 0, 67, 0][i % 16]; if (q) pluck(t + (i % 2 ? SW : 0), q, 0.1, 0.6); if (i % 2) hat_(t, 0.012); }
    }
    for (const [at, k, v] of FX) {
      const t = at - T0;
      if (!dec[k] || t < 0 || t >= sc.dur) continue;
      const s = ac.createBufferSource(), g_ = ac.createGain();
      s.buffer = dec[k];
      g_.gain.value = v * (norm[k] || 1);
      const maxDur = Math.min(dec[k].duration, 2.4);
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

    const cardOn = CARDS.some(([a]) => t >= a && t <= a + 2.6), top = bar + (cardOn ? 128 : 66) * u;   // yazı, başlık kartının ve HUD'un altında kalmasın
    for (const m of sayList) {
      const P = [m.x || 0, m.y || 0, m.z || 0, 1];
      const cx = P[0] * vp[0] + P[1] * vp[4] + P[2] * vp[8] + vp[12];
      const cy = P[0] * vp[1] + P[1] * vp[5] + P[2] * vp[9] + vp[13];
      const cw = P[0] * vp[3] + P[1] * vp[7] + P[2] * vp[11] + vp[15];
      if (cw <= 0.1) continue;
      const sx = (cx / cw * 0.5 + 0.5) * W;
      const sy = clamp((0.5 - cy / cw * 0.5) * H - 14 * u, top, H - bar - 84 * u);
      const fs = Math.max(14, Math.round(22 * u));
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

    // Telsiz / hoparlör sesleri (kadraj dışındaki konuşanlar)
    for (const [a, b, who, txt, col] of RADIOS) {
      if (t < a || t > b) continue;
      const al = ss(a, a + 0.16, t) * (1 - ss(b - 0.2, b, t));
      const fs = Math.max(14, Math.round(21 * u)), f1 = Math.max(10, Math.round(13 * u));
      g.font = `700 ${fs}px Verdana,Geneva,sans-serif`;
      const bw = Math.max(g.measureText(txt).width, 180 * u) + 32 * u, bh = fs + f1 + 22 * u, bx = W / 2 - bw / 2, by = H - bar - bh - 16 * u;
      g.save(); g.globalAlpha = al;
      g.fillStyle = '#07070de6'; g.fillRect(bx, by, bw, bh); g.fillStyle = col; g.fillRect(bx, by, 4 * u, bh);
      g.textAlign = 'left'; g.textBaseline = 'top';
      g.font = `700 ${f1}px monospace`; g.fillText(who, bx + 16 * u, by + 7 * u);
      g.font = `700 ${fs}px Verdana,Geneva,sans-serif`; g.fillStyle = '#ffffff'; g.fillText(txt, bx + 16 * u, by + 12 * u + f1);
      g.restore();
    }

    // Final başlık kartı
    const en = ss(TITLE_T, TITLE_T + 1.2, t);
    if (en > 0.01) {
      g.save(); g.globalAlpha = en;
      g.textAlign = 'center'; g.textBaseline = 'middle';
        const txt = (s, y, px, col, w) => { g.font = `${w} ${Math.max(13, Math.round(px * u))}px Verdana,Geneva,sans-serif`; g.lineJoin = 'round'; g.lineWidth = Math.max(3.5, px * 0.11 * u); g.strokeStyle = '#07070df2'; g.strokeText(s, W / 2, y); g.fillStyle = col; g.fillText(s, W / 2, y); };
      txt('KAHVE MAKİNESİ', H * 0.4, 54, '#ffffff', 800);
      g.globalAlpha = en * ss(TITLE_T + 1.4, TITLE_T + 2.4, t); txt('Sütlü de yapıyor.', H * 0.51, 22, '#ffd86b', 700);
      g.restore();
    }
  }

  let VP = null;
  function renderAt(t) {
    const S = buildScene(t);
    const { cam } = S, { statOp, statAl, tLM } = S.stage;
    const look = mLook([cam.x, cam.y, cam.z], [cam.tx, cam.ty, cam.tz]);
    const vp = mMul(mPersp(cam.fov * Math.PI / 180, W / H, 0.2, 220), look.m);
    VP = vp;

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
    if (statOp.count) {
      gl.uniform2f(u.uAtlasSize, AW, AH);
      bind(u.uT, tCol, 0); bind(u.uG, tGlow, 1);
      gl.bindVertexArray(statOp.vao); gl.drawArrays(gl.TRIANGLES, 0, statOp.count);
    }
    gl.uniform2f(u.uAtlasSize, VW, VH);
    bind(u.uT, tVCol, 0); bind(u.uG, tVGlow, 1);
    if (S.vOpCount) { gl.bindVertexArray(dOp.vao); gl.drawArrays(gl.TRIANGLES, 0, S.vOpCount); }
    if (S.vBkCount) {                                                          // kitap yığını: sıralı boya, sonra yalnız derinlik
      gl.bindVertexArray(dBk.vao); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, S.vBkCount);
      gl.depthMask(true); gl.colorMask(false, false, false, false); gl.drawArrays(gl.TRIANGLES, 0, S.vBkCount); gl.colorMask(true, true, true, true);
    }

    // 2) Alfa geçişi (yarı saydam camlar, kesit duvarlar, kan, rün, halo)
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.uniform1i(u.uMode, 1);
    if (statOp.count) {
      gl.uniform2f(u.uAtlasSize, AW, AH);
      bind(u.uT, tCol, 0); bind(u.uG, tGlow, 1);
      gl.bindVertexArray(statAl.vao); gl.drawArrays(gl.TRIANGLES, 0, statAl.count);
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

  }

  // Oynatıcı: src/joseph/player.js (köprü: src/film25/kopru.js)
  return { dur: DUR, kapak: SCENES[4].t0 + 31.6, resize, render: renderAt, overlay: (t) => drawOverlay(t, VP), ses: buildAudio };
};
