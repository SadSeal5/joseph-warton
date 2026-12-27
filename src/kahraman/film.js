'use strict';
/* Bizi Joseph Warton Kurtardı (MetaStation 2.5D)
   Motor src/kurator/film.js ile aynıdır: haritadan kopyalanan film setleri, 22° lens, glide + 4 yön, 2B piksel eşyalar.
   Bu filme özel olan: çıkarılabilen şapkalar (person hat), gazete sayfaları (paper), güvenlik kaydı görüntüsü (rec),
   haritada olmayan üç küçük set (Joseph'in odası, kayıt odası, kapsül). */
(async () => {
  const $ = (id) => document.getElementById(id);
  const stage = $('stage'), cv = $('gl'), ov = $('ov'), g = ov.getContext('2d');
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  if (!gl) { $('msg').textContent = 'WebGL2 açılamadı. Güncel Chrome, Edge veya Firefox ile dene.'; return; }

  const DUR = 272.6, BEAT = 0.5, WH = 1.4, YS = 1.2, MW = META.w, MH = META.h;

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
    loadImg(KAH_ASSETS.sheet), loadImg(KAH_ASSETS.glow),
    loadImg(ASSETS.par.layer1), loadImg(ASSETS.par.layer2),
    loadImg(ASSETS.par.layer3), loadImg(ASSETS.par.planet),
  ]);
  const AW = atlasIm.width, AH = atlasIm.height, POS = ASSETS.pos;
  const VW = vAtlasIm.width, VH = vAtlasIm.height, VPOS = KAH_ASSETS.pos;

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
    kutuphane: { rgn: [42, 62, 72, 94], cut: 84, hide: ['58,81', '58,82'], boost: [[53.4, 82.2, 6.5, '#ffbe86', 0.96]] },
    kopru: { rgn: [66, 92, 62, 84], cut: 75, hide: [73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83].flatMap((x) => [72, 73, 74].map((z) => `${x},${z}`)), boost: [[79.5, 71.9, 8.5, '#d8ebff', 0.95]] },
    // Haritada olmayan setler. '#' duvar, 'P' cam, 'D' film kapısı (dinamik çizilir), '.' zemin
    oda: { rgn: [16, 36, 10, 24], cut: 19, empty: true, build: { x: 20, z: 14, floor: 's88', core: [21, 28, 15, 18, 's358'], props: [],
      rows: ['##############', '#........#...#', '#........#...#', '#........#...#', '#........D...#', '##############'] }, boost: [[25.4, 17.0, 6, '#ffb49a', 1.1], [31.4, 17.4, 5, '#dfe8ff', 1.1]] },
    kayit: { rgn: [16, 36, 10, 24], cut: 19, empty: true, build: { x: 20, z: 14, floor: 's88', core: [0, 0, 0, 0, 's88'], props: [],
      rows: ['###############', '#.........#...#', '#.........#...#', '#.........#...#', '#.........D...#', '###############'] }, boost: [[25.5, 16.4, 5, '#6fe0b8', 0.8], [28.4, 17.6, 3.6, '#ffd9a8', 0.55], [32.4, 17.4, 4, '#dfe8ff', 0.8]] },
    kapsul: { rgn: [16, 36, 10, 24], cut: 18, empty: true, build: { x: 21, z: 14, floor: 's88', core: [0, 0, 0, 0, 's88'], props: [], rows: ['##PPP##', '#.....#', '#.....#', '#.....#', '#######'] }, boost: [[24.5, 17, 4.5, '#cfe8ff', 0.95]] },
  };
  SETS.kayitLiman = SETS.liman;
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

  const hAt = (x, z) => (z >= cutZ ? LOW : WH);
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
    const open = (nx, nz) => !isWall(nx, nz) || hAt(nx, nz) < h;
    flat(0, topN, x, z, x + 1, z + 1, h, { tint: [1.18, 1.2, 1.26] });
    if (open(x, z + 1)) faceZ(0, frN, x, x + 1, 0, h, z + 1, { n: SOUTH, crop });
    if (open(x, z - 1)) sPush(0, frN, [[x + 1, h, z], [x, h, z], [x, 0, z], [x + 1, 0, z]], { n: NORTH, crop });
    if (open(x + 1, z)) faceX(0, frN, z + 1, z, 0, h, x + 1, EAST, { crop });
    if (open(x - 1, z)) faceX(0, frN, z, z + 1, 0, h, x, WEST, { crop });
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
  const C = { kur: '#ffd699', joe: '#ffb3ab', kap: '#8fc0ff', det: '#d8cfc0', pal: '#ff8fd6', bart: '#d5a8ff', c1: '#a4f5b8', c2: '#a8e4ff', c3: '#ffe07a' };

  // --- Eldeki gerçek eşya ikonları (icons/obj): tutuş pikseli g, sapın ucundan başa giden açı ax (0 = yukarı, saat yönü +),
  // fl: ikonda keskin ağız sırt tarafında; sapın ekseninde aynala ki ağız hep rakibe (öne) baksın ---
  const ITEMS = {
    defter: { n: 'it_defter', g: [16, 22], ax: 0, s: 0.62 },
    kalem: { n: 'it_kalem', g: [12, 20], ax: 45, s: 0.45 },
    gazete: { n: 'it_gazete', g: [16, 20], ax: 0, s: 0.95 },
    kahve: { n: 'it_kahve', g: [16, 22], ax: 0, s: 0.75 },
    kokteyl: { n: 'it_kokteyl', g: [16, 22], ax: 0, s: 0.8, e: 0.4 },
    su: { n: 'it_su', g: [16, 22], ax: 0, s: 0.75 },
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
  const N30 = [...Array(30).keys()];
  const crew = (i, x, z, dir, t, o = {}) => person({ who: 'c' + i, x, z, dir, t, ...o });
  const WAY = ['s', 'e', 'n', 'w'];
  const party = (i, t) => { const k = (t * 0.55 + hash(i, 5) * 9) % 5; return k < 0.8 ? { dir: WAY[Math.floor(k * 10) % 4] } : k > 3 && k < 3.6 && i % 3 === 0 ? { rot: (k - 3) / 0.6 * 6.283, y: Math.sin((k - 3) / 0.6 * Math.PI) * 0.35 } : {}; };   // oyundaki "spin" ve "flip" hareketleri
  const CONF = [[1, 0.3, 0.3], [1, 0.85, 0.3], [0.4, 0.75, 1], [0.5, 1, 0.6], [1, 0.6, 0.9]];
  function confetti(t, x0, x1, z0, z1, n) { for (let i = 0; i < n; i++) { const k = (t * (0.16 + hash(i, 2) * 0.1) + hash(i, 3)) % 1; vBB('px', lerp(x0, x1, hash(i, 1)) + Math.sin(t * 2 + i) * 0.12, lerp(z0, z1, hash(i, 4)), { y: 2.6 * (1 - k), s: 0.42, tint: CONF[i % 5], e: 0.5, rot: t * 4 + i, a: 0.95, alpha: true }); } }
  const typing = (txt, k) => txt.slice(0, Math.round(clamp(k) * txt.length));
  // Kahverengi defter: Selim yazarken kalem oynar
  function selim(x, z, dir, t, o = {}) {
    person({ who: 'kur', x, z, dir, t, item: o.nobook ? null : 'defter', ang: 8, lift: 0.02, ...o });
    if (o.write && !o.nobook) { const m = dir === 'w' ? -1 : 1, sx = dir === 's' ? -0.2 : m * 0.24; drawItem('kalem', x + sx + Math.sin(t * 17) * 0.03, 0.62 + Math.sin(t * 23) * 0.02, z + 0.06, 20, m); }
  }
  // Çip: takılıyken boyunda yanıp sönen kırmızı ışık (dedektif)
  const neck = (x, z, t, a = 1) => { const k = (t % 1.4) < 0.7 ? 1 : 0.12; vGlow(x + 0.06, 0.9, z + 0.07, 0.12 * a, [1, 0.12, 0.08], 0.95 * k); vBB('px', x + 0.06, z + 0.06, { y: 0.88, s: 0.24, tint: [1, 0.25, 0.2], e: 1.4 * k + 0.1 }); };
  const claps = (a, b, rate, vol = 0.5) => { const o = []; for (let i = 0, t = a; t < b; i++, t += 1 / rate * (0.6 + hash(i, a) * 0.8)) o.push([t, 'clap' + (1 + i % 4), vol * (0.6 + hash(i, 9) * 0.5)]); return o; };
  const steps = (a, b) => { const o = []; for (let i = 0, t = a; t < b; i++, t += 0.34) o.push([t, 'step' + (1 + i % 5), 0.24]); return o; };

  // Gazete: sayfa döne döne gelir. PAGES: bu karede çizilecek sayfalar
  let PAGES = [], REC = null;
  const paper = (lt, a, b, head, sub, who, o = {}) => { if (lt >= a && lt <= b) PAGES.push({ k: ss(a, a + (o.still ? 0.3 : 0.6), lt), out: 1 - ss(b - 0.25, b, lt), head, sub, who, x: 0.5, s: 1, r: -0.05, ...o }); };
  const rec = (label, o = {}) => { REC = { label, ...o }; };

  // --- Joseph'in gizli odası ---
  function room(t) {
    for (let i = 0; i < 9; i++) vBB('hang' + i, 21.7 + i * 0.52, 15.05, { y: 0.3, s: 1, rot: Math.sin(t * 1.1 + i) * 0.012, e: 0.1 });
    vBB('podB' + Math.floor(t * 5) % 4, 27.6, 15.75, { s: 1.15, e: 0.5 }); vGlow(27.6, 0.6, 15.9, 1.3, [0.3, 1, 0.55], 0.28 + Math.sin(t * 2.2) * 0.05);
    vBB('bed', 21.9, 16.7, { s: 1.05 }); vShadow(21.9, 16.7, 0.5);
  }
  const kapi = (k) => vBB('kapi' + Math.round(clamp(k) * 7), 29.5, 18.82, { y: 0, s: 1.08 });

  // --- Köprüdeki tören düzeni: koltuğun iki yanında on beşer kişi, hepsi koltuğa dönük ---
  const SEAT = [79.5, 71.75];
  const BLOCK = N30.map((i) => { const L = i % 2 === 0, j = i >> 1, c = j % 5, r = Math.floor(j / 5); return [L ? 77.6 - c * 0.86 - r * 0.12 : 82.5 + c * 0.86 + r * 0.12, 72.55 + r * 0.82, L ? 'e' : 'w']; });
  const crowd = (t, hatK, dir) => BLOCK.forEach(([x, z, d], i) => crew(i, x, z, dir ? dir(i, d) : d, t, { hat: hatK ? hatK(i, x) : 0, ph: i }));
  function throne(t, o = {}) {
    const [x, z] = SEAT; vShadow(x, z, 0.62, 0.7);
    if (o.bare !== false) {
      vBB('bridgeChair', x, z, { s: 1.3 }); vBB('sc8_s', x, z + 0.03, { y: 0.06, s: 1.35, e: 0.22 }); vBB('hatW', x, z + 0.05, { y: -0.02, s: 1.35, e: 0.22 });
      vGlow(x, 0.75, z + 0.1, 1.5, [1, 0.72, 0.5], 0.16);
    }
    if (o.cloth !== undefined && o.cloth < 1) vBB('ortu' + Math.round(clamp(o.cloth) * 5), x + ss(0.3, 1, o.cloth) * 0.25, z + 0.12, { s: 1.16, e: 0.16 });
    else if (o.cloth >= 1) vBB('ortu5', x + 0.62, z + 0.5, { s: 1.0, e: 0.14 });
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

  const SCENES = [
    // 1 — LİMAN: herkes kutluyor, kimse görmedi
    { id: 'manset', dur: 25.5, mode: 'nese', mute: [[20.4, 24.4]], card: ['LİMAN · BOMBADAN BİR SAAT SONRA', 'MANŞET'], shots: [
      [0, 'liman', [[0, 75.4, 0.9, 143.4, 15.5, 34, -6], [4.8, 75.4, 0.8, 143.9, 11.5, 31, -2]]],
      [4.8, 'liman', [[0, 73.3, 0.8, 145.1, 5.0, 26, 5], [4.4, 73.3, 0.82, 145.1, 4.3, 25, 3]]],
      [9.2, 'liman', [[0, 77.4, 0.8, 145.1, 5.2, 27, -5], [5.2, 77.4, 0.82, 145.1, 4.4, 25, -3]]],
      [14.6, 'liman', [[0, 76.6, 0.86, 145.4, 4.0, 24, 2], [3.6, 76.6, 0.92, 145.4, 3.2, 23, 0]]],
      [18.2, 'liman', [[0, 75.6, 0.8, 144.4, 8.6, 30, 0], [7.3, 75.6, 0.8, 144.4, 7.6, 29, 0]]],
    ], sfx: [...claps(0.2, 18.0, 9, 0.42), [0.6, 'laugh', 0.4], [3.1, 'honk', 0.35], [6.9, 'page1', 0.4], [12.7, 'page2', 0.4], [20.3, 'boing', 0.35]],
      draw(lt, t, R) {
        const hush = lt > 20.3; R.amb = [0.5, 0.5, 0.56];
        N30.forEach((i) => {
          const c = i % 10, r = Math.floor(i / 10), x = 70.95 + c * 0.96 + (hash(i, 8) - 0.5) * 0.14 + (i === 4 ? -0.35 : i === 5 ? 0.5 : 0), z = 142.75 + r * 0.85;
          const p = hush ? { dir: lt > 22.4 ? (i % 2 ? 'e' : 'w') : 's' } : party(i, t); crew(i, x, z, p.dir || (c < 5 ? 'e' : 'w'), t, p);
        });
        if (!hush) confetti(t, 70.5, 81, 142.5, 145.9, 90);
        const s = glide(lt, [[0, 70.9, 145.45, 'e'], [4.6, 72.7, 145.45, 'e'], [8.9, 72.7, 145.45, 'e'], [9.9, 76.7, 145.45, 'e'], [14.6, 76.7, 145.45, 'e'], [15, 76.6, 145.45, 's']]);
        selim(s.x, s.z, lt > 14.6 ? 's' : lt > 19 && lt < 20 ? 'n' : s.dir, t, { write: (lt > 6.4 && lt < 8.6) || (lt > 12.2 && lt < 14.4) });
        person({ who: 'as0', x: 73.95, z: 145.45, dir: 'w', t, hat: null });
        person({ who: 'as1', x: 78.0, z: 145.45, dir: lt > 12 && lt < 14 ? 's' : 'w', t, hat: null });
        tell('WARTON! WARTON!', 73.4, 143.5, 1.4, 4.4, lt, C.c1); tell('YAŞIYORUZ!', 78.4, 144.4, 2.4, 4.6, lt, C.c2);
        tell('Üç metreydi!', 73.95, 145.45, 5.0, 6.8, lt, C.c2); tell('Üç... metre...', 72.7, 145.45, 7.0, 8.8, lt, C.kur);
        tell('Bombayı ısırdı!', 78.0, 145.45, 10.0, 11.8, lt, C.c3); tell('Dişleriyle!', 78.0, 145.45, 12.0, 13.2, lt, C.c3); tell('Dişleriyle...', 76.7, 145.45, 13.3, 14.6, lt, C.kur);
        tell('Sonunda. Basmaya değer bir hikâye.', 76.6, 145.45, 15.0, 18.0, lt, C.kur);
        tell('Peki kahraman nerede?', 76.6, 145.45, 18.5, 20.6, lt, C.kur);
        tell('...', 74.2, 144.4, 21.0, 22.4, lt, C.c1); tell('Onu gören var mı?', 78.4, 144.4, 22.6, 24.9, lt, C.c2);
      } },

    // 2 — KAPI
    { id: 'kapi', dur: 27, mode: 'merak', mute: [[3.0, 4.6], [9.2, 10.6]], card: ['WARTON\'IN ODASI', 'KAHRAMAN EVDE YOK'], shots: [
      [0, 'oda', [[0, 27.6, 0.6, 17.0, 10.6, 33, -4], [3.6, 28.6, 0.65, 17.6, 6.8, 29, 0]]],
      [4.0, 'oda', [[0, 27.9, 0.72, 18.2, 4.4, 25, 5], [2.8, 27.9, 0.74, 18.2, 3.9, 24, 3]]],
      [6.8, 'oda', [[0, 29.3, 0.7, 18.2, 5.6, 28, 0], [4.0, 29.3, 0.7, 18.2, 5.0, 27, 0]]],
      [11.0, 'oda', [[0, 30.7, 0.74, 18.3, 4.2, 25, -5], [2.6, 30.7, 0.76, 18.3, 3.8, 24, -3]]],
      [13.6, 'oda', [[0, 28.0, 0.8, 18.3, 3.6, 24, 4], [2.6, 28.0, 0.82, 18.3, 3.2, 23, 2]]],
      [16.3, 'oda', [[0, 29.3, 0.7, 18.2, 5.4, 28, -2], [7.0, 29.3, 0.66, 18.2, 4.8, 27, 0]]],
    ], sfx: [...steps(0.3, 2.4), [2.9, 'knock', 0.8], [3.2, 'knock', 0.8], [3.5, 'knock', 0.8], [16.6, 'page1', 0.4], [21.8, 'page2', 0.5], [23.3, 'page1', 0.6]],
      draw(lt, t, R) {
        R.amb = [0.44, 0.42, 0.5]; room(t); kapi(0);
        const s = glide(lt, [[0, 31.7, 16.2, 's'], [1.2, 31.7, 18.5, 's'], [2.3, 30.55, 18.5, 'w']]);
        const kn = [2.9, 3.2, 3.5].reduce((a, k) => a + hit(lt, k, 14), 0);
        selim(s.x - kn * 0.05, s.z, s.dir, t, { write: lt > 16.3 && lt < 18.4 });
        const j = glide(lt, [[0, 25.6, 17.6, 'w'], [3.6, 25.6, 17.6, 'w'], [3.8, 27.9, 18.5, 'e']]);
        person({ who: 'joe', x: lt < 3 ? 25.6 : j.x, z: j.z, dir: lt < 2.9 ? 'n' : lt < 3.6 ? 's' : lt > 13.6 && lt < 16.3 ? 's' : 'e', t, shake: 0.018 });
        tell('B-burada kimse yok.', 27.9, 18.5, 4.3, 6.6, lt, C.joe); tell('Kimse yoksa kim konuşuyor?', 30.55, 18.5, 7.0, 9.2, lt, C.kur); tell('...K-kimse.', 27.9, 18.5, 9.5, 10.9, lt, C.joe);
        tell('Bombayı siz mi taşıdınız?', 30.55, 18.5, 11.2, 13.4, lt, C.kur); tell('B-ben değildim...', 27.9, 18.5, 13.9, 16.1, lt, C.joe);
        tell('"Alçakgönüllü."', 30.55, 18.5, 16.5, 18.4, lt, C.kur); tell('K-korkuyordum.', 27.9, 18.5, 18.7, 20.5, lt, C.joe); tell('"Esprili."', 30.55, 18.5, 20.7, 22.2, lt, C.kur);
        const p = ss(21.8, 22.7, lt); if (p > 0) { const x = lerp(30.3, 28.5, p); vFlat('it_gazete', x - 0.4, 18.35, x + 0.4, 19.0, 0.06, { alpha: true, a: 1, e: 0.2 }); }
        paper(lt, 23.2, 26.9, ['ÜÇ METRELİK', 'KAHRAMAN!'], 'Bombayı ısırdı. Alçakgönüllü. Esprili.', 'joe_s0');
      } },

    // 3 — EFSANE BÜYÜYOR
    { id: 'efsane', dur: 30, mode: 'nese', mute: [[20.2, 23.6]], card: ['ERTESİ GÜN', 'EFSANE BÜYÜYOR'], shots: [
      [0, 'koridor', [[0, 66.8, 0.75, 92.9, 7.4, 30, -5], [4.2, 67.6, 0.75, 92.9, 6.2, 28, -2]]],
      [4.2, 'bar', [[0, 103.8, 0.86, 82.4, 5.8, 28, 4], [4.8, 103.8, 0.88, 82.4, 5.0, 27, 2]]],
      [9.0, 'koridor', [[0, 72.8, 0.7, 92.9, 7.6, 31, 4], [4.2, 73.4, 0.75, 92.9, 5.6, 28, 2]]],
      [13.4, 'koridor', [[0, 74.4, 0.7, 92.9, 6.8, 29, -3], [3.2, 74.0, 0.7, 92.9, 6.2, 28, 0]]],
      [16.8, 'koridor', [[0, 73.6, 0.7, 92.9, 7.6, 31, 0], [6.4, 73.0, 0.7, 92.9, 5.6, 28, 0]]],
      [23.4, 'koridor', [[0, 72.6, 0.7, 92.8, 4.2, 26, 3], [1.9, 72.6, 0.7, 92.8, 3.8, 25, 2]]],
      [25.4, 'koridor', [[0, 73.0, 0.8, 93.0, 6.6, 30, 0], [4.6, 73.0, 0.8, 93.0, 8.0, 32, 0]]],
    ], sfx: [...steps(0.2, 3.9), [1.0, 'cup', 0.2], [5.0, 'pop', 0.5], [11.4, 'vend', 0.6], [13.5, 'ding', 0.4], ...claps(14.0, 19.6, 9, 0.5), [15.3, 'flush', 0.7], [15.5, 'bonk', 0.5], ...claps(25.4, 29.8, 13, 0.6), [27.6, 'laugh', 0.3]],
      draw(lt, t, R) {
        const JX = 72.6;
        if (lt < 4.2 || lt >= 9) {
          vBB('afis0', 65.9, 92.06, { y: 0.32, s: 0.95, e: 0.12 }); vBB('afis1', 67.4, 92.06, { y: 0.32, s: 0.95, e: 0.12 }); vBB('afis2', 68.9, 92.06, { y: 0.32, s: 0.95, e: 0.12 }); vBB('afis0', 71.3, 92.06, { y: 0.32, s: 0.95, e: 0.12 }); vBB('afis1', 76.1, 92.06, { y: 0.32, s: 0.95, e: 0.12 });
          vShadow(74.6, 92.42, 0.45); vBB('kahveM', 74.6, 92.36, { s: 1.1, e: 0.2 });
        }
        if (lt < 4.2) {
          [0, 1, 2].forEach((i) => person({ who: 'as' + i, x: 63.6 + lt * 1.05 - i * 1.0, z: 93.3, dir: 'e', t }));
          crew(6, 69.7, 93.0, 'n', t); crew(9, 66.6, 92.75, 'n', t); tell('Selam dur!', 63.6 + lt * 1.05, 93.3, 0.9, 2.6, lt, C.c1); tell('Aynı gözler!', 69.7, 93.0, 2.4, 4.1, lt, C.c2);
        } else if (lt < 9) {
          R.amb = [0.42, 0.38, 0.44];
          person({ who: 'bart', x: 103.6, z: 81.35, dir: 's', t }); drawItem('kokteyl', 103.9, 0.72, 82.45, 0); drawItem('kokteyl', 104.5, 0.72, 82.5, 0); vGlow(103.9, 0.85, 82.5, 0.5, [1, 0.4, 0.2], 0.25);
          crew(2, 104.9, 83.4, 'w', t, { item: lt > 7.2 ? 'kokteyl' : null, ang: 6, lift: 0.1, shake: lt > 7.3 ? 0.035 : 0 }); crew(13, 102.2, 83.4, 'e', t);
          tell('Warton kokteyli!', 103.6, 81.35, 4.5, 6.0, lt, C.bart); tell('Ne yapıyor?', 104.9, 83.4, 6.1, 7.2, lt, C.c2); tell('Titretiyor.', 103.6, 81.35, 7.3, 8.9, lt, C.bart);
        } else {
          const j = glide(lt, [[9, 70.2, 93.2, 'e'], [10.8, 74.6, 93.05, 'e'], [14.2, 74.6, 93.05, 'n'], [15.3, 72.6, 92.62, 'w']]), inBin = lt > 15.25;
          const peek = inBin ? ss(21.0, 21.6, lt) * (1 - ss(22.8, 23.1, lt)) * 0.0 : 0;
          vShadow(JX, 92.62, 0.5); vBB('cop', JX, 92.66, { s: 1.05, e: 0.14 });
          if (!inBin) { person({ who: 'joe', x: j.x, z: j.z, dir: lt > 10.8 && lt < 13.4 ? 'n' : lt >= 13.4 && lt < 14.2 ? 's' : j.dir, t, shake: 0.014, item: lt > 11.9 ? 'kahve' : null, ang: 0, y: lt > 15.0 ? Math.sin((lt - 15) / 0.25 * Math.PI) * 0.5 : 0 }); }
          else { drawItem('kahve', JX - 0.1, 0.86 + 0.1 * hit(lt, 15.3, 4), 92.72, 0); vBB('cop', JX, 92.67, { s: 1.05 + hit(lt, 15.3, 6) * 0.12, e: 0.14 }); }
          tell('S-sadece bir kahve...', j.x, j.z, 9.8, 12.0, lt, C.joe);
          const n = [[0, 76.2, 93.3], [4, 77.0, 92.9], [8, 75.4, 94.0], [11, 76.8, 94.1], [3, 69.4, 93.2], [6, 68.7, 93.9], [9, 70.2, 94.1], [12, 74.1, 94.3], [14, 71.6, 94.4]];
          n.forEach(([i, x, z], q) => { const e = x > 72.6 ? 1 : -1, tx = 72.6 + e * (1.05 + (q % 3) * 0.62), tz = 92.95 + (q % 4) * 0.42, g_ = glide(lt, [[13.6, x + e * 6, 93.4, e > 0 ? 'w' : 'e'], [16.4 + q * 0.16, x, 93.3 + (q % 3) * 0.3, e > 0 ? 'w' : 'e'], [18.0, x, 93.3 + (q % 3) * 0.3, e > 0 ? 'w' : 'e'], [19.6 + q * 0.08, tx, tz, e > 0 ? 'w' : 'e']]); if (lt > 13.6) crew(i, g_.x, g_.z, g_.dir, t, { shake: lt > 25.4 ? 0.02 : 0, ph: q }); });
          person({ who: 'as0', x: glide(lt, [[13.6, 82, 93.2], [16.2, 74.0, 93.2]]).x, z: 93.2 + 0.0, dir: 'w', t });
          tell('BU O!', 74.6, 93.4, 13.9, 15.3, lt, C.c1); tell('Nereye gitti?', 74.0, 93.2, 17.0, 18.8, lt, C.c2);
          tell('Bu çöp kutusuna... dokundu.', 74.0, 93.2, 20.2, 23.2, lt, C.c1);
          tell('B-burada kimse yok.', JX, 92.7, 23.6, 25.3, lt, C.joe, 1.2);
          tell('NE KADAR ALÇAKGÖNÜLLÜ!', 73.6, 93.2, 25.6, 29.4, lt, C.c2, 1.7);
        }
      } },

    // 4 — TANIK: palyaço şaka yapmıyor
    { id: 'tanik', dur: 33, mode: 'yas', mute: [[0, 3], [21.6, 24.6]], card: ['BAR · KAPANIŞ SAATİ', 'TANIK'], shots: [
      [0, 'bar', [[0, 104.0, 0.75, 82.6, 8.6, 32, -5], [5.0, 103.8, 0.8, 82.9, 6.0, 29, 0]]],
      [5.0, 'bar', [[0, 103.7, 0.78, 83.2, 4.6, 26, 3], [6.2, 103.7, 0.8, 83.2, 4.0, 25, 1]]],
      [11.2, 'bar', [[0, 104.5, 0.86, 83.3, 3.4, 23, -4], [2.4, 104.5, 0.88, 83.3, 3.1, 22, -3]]],
      [13.6, 'bar', [[0, 102.9, 0.84, 83.3, 3.6, 24, 4], [2.0, 102.9, 0.86, 83.3, 3.4, 24, 3]]],
      [15.6, 'bar', [[0, 104.5, 0.86, 83.3, 3.8, 24, 2], [6.0, 104.5, 0.92, 83.3, 3.0, 22, 0]]],
      [21.6, 'bar', [[0, 104.28, 0.66, 83.5, 2.1, 22, 0], [3.4, 104.16, 0.66, 83.5, 1.6, 20, 0]]],
      [25.0, 'bar', [[0, 103.7, 0.78, 83.2, 4.4, 26, 0], [8, 103.7, 0.74, 83.2, 6.4, 30, 0]]],
    ], sfx: [...steps(1.0, 3.6), [22.0, 'cup', 0.6], [22.4, 'spark', 0.25], [23.0, 'heart', 0.6], [24.2, 'heart', 0.6], [30.0, 'page2', 0.4]],
      draw(lt, t, R) {
        R.amb = [0.24, 0.22, 0.31]; R.tint = [0.92, 0.9, 1.02];
        const s = glide(lt, [[0, 101.6, 83.55, 'e'], [1.0, 101.6, 83.55, 'e'], [3.6, 102.9, 83.45, 'e']]), px = 104.5;
        drawItem('su', 104.2, 0.72, 82.5, 0);
        const palm = ss(21.7, 22.1, lt), dir = lt < 4.8 ? 'n' : lt < 11.2 ? 'n' : 's';
        person({ who: 'pal', x: px, z: 83.45, dir: lt > 25.6 && lt < 29.5 ? 'w' : lt >= 29.5 ? 's' : dir, t, hat: null });
        if (palm > 0) { vBB('kirik', px - 0.29, 83.56, { y: 0.5 + 0.1 * palm, s: 0.36, e: 0.3 }); vGlow(px - 0.29, 0.62, 83.6, 0.3, [1, 0.25, 0.15], 0.4 * (Math.sin(t * 11) > 0.2 ? 1 : 0.25)); }
        selim(s.x, s.z, lt > 30.6 ? 's' : 'e', t, { write: lt > 9.2 && lt < 11, nobook: lt > 30.2 });
        tell('Bir şaka yap. Haberin sonuna koyayım.', 102.9, 83.45, 3.9, 6.6, lt, C.kur); tell('Yok.', px, 83.45, 7.4, 8.8, lt, C.pal);
        tell('Muz kabuğunu ben koydum.', px, 83.45, 9.0, 11.1, lt, C.pal); tell('O yüzden düştü.', px, 83.45, 11.6, 13.4, lt, C.pal);
        tell('Kim düştü?', 102.9, 83.45, 13.8, 15.4, lt, C.kur); tell('Kaptan.', px, 83.45, 15.9, 17.2, lt, C.pal);
        tell('Hiç korkmuyordu.', px, 83.45, 17.4, 19.1, lt, C.pal); tell('Sonra boynundan bu düştü.', px, 83.45, 19.3, 21.7, lt, C.pal);
        tell('Titremeye başladı.', px, 83.45, 25.4, 27.4, lt, C.pal); tell('Ama durmadı.', px, 83.45, 27.7, 29.9, lt, C.pal);
        tell('...Kaptan mı?', 102.9, 83.45, 30.6, 32.5, lt, C.kur);
      } },

    // 5 — KAYIT ODASI: aynı yüz, korkusuz
    { id: 'kayit', dur: 45.6, mode: 'kayit', mute: [[9.8, 17.0], [23.0, 32.8]], card: ['BİRKAÇ GÜN SONRA', 'KAYIT ODASI'], shots: [
      [0, 'kayit', [[0, 26.4, 0.7, 17.0, 8.6, 31, -5], [4.6, 26.4, 0.75, 17.0, 6.2, 28, -2]]],
      [4.8, 'kayit', [[0, 25.5, 0.86, 17.4, 3.4, 23, 3], [2.2, 25.5, 0.9, 17.4, 2.9, 22, 1]]],
      [7.0, 'kayit', [[0, 26.75, 0.78, 17.4, 5.0, 27, 0], [2.8, 26.75, 0.78, 17.4, 4.7, 26, 0]]],
      [9.8, 'kayitLiman', [[0, 75.6, 0.7, 144.3, 6.0, 30, 0], [7.2, 75.4, 0.74, 144.4, 4.2, 26, 0]]],
      [17.0, 'kayit', [[0, 26.6, 0.78, 17.4, 5.2, 27, 0], [6.0, 26.6, 0.8, 17.4, 4.6, 25, 0]]],
      [23.0, 'kapsul', [[0, 24.5, 0.72, 17.0, 5.0, 27, 0], [4.2, 24.5, 0.78, 17.2, 3.4, 24, 0], [5.6, 24.5, 0.78, 17.2, 3.4, 24, 0], [9.8, 24.5, 0.84, 17.2, 2.7, 23, 0]]],
      [32.8, 'kayit', [[0, 26.6, 0.78, 17.4, 5.2, 27, 0], [4.8, 26.6, 0.8, 17.4, 4.7, 26, 0]]],
      [37.6, 'kayit', [[0, 25.5, 0.88, 17.4, 3.4, 23, 2], [4.4, 25.5, 0.9, 17.4, 2.5, 22, 0]]],
      [42.2, 'kayit', [[0, 26.6, 0.78, 17.2, 5.0, 27, 0], [3.4, 26.6, 0.8, 17.0, 6.6, 29, 0]]],
    ], sfx: [[0.4, 'hiss', 0.3], [1.5, 'doorO', 0.5], ...steps(1.8, 3.6), [3.7, 'doorC', 0.4], [9.7, 'play', 0.7], [10.0, 'hiss', 0.35], [12.1, 'spark', 0.6], [12.3, 'cup', 0.7], [12.0, 'hiss', 0.35], [14.0, 'hiss', 0.35], [13.4, 'heart', 0.6], [14.4, 'heart', 0.7], [15.4, 'heart', 0.8], [17.0, 'stop', 0.7],
      [22.9, 'play', 0.7], [23.2, 'hiss', 0.35], [25.2, 'hiss', 0.3], [24.0, 'heart', 0.6], [25.2, 'heart', 0.6], [26.4, 'heart', 0.6], [27.5, 'rew', 0.7], [28.6, 'play', 0.7], [28.8, 'hiss', 0.3], [30.8, 'hiss', 0.3], [29.4, 'heart', 0.6], [32.7, 'stop', 0.8], [38.9, 'beep', 0.25], [40.3, 'beep', 0.25], [41.7, 'beep', 0.25]],
      draw(lt, t, R) {
        const live = (lt >= 9.8 && lt < 17) ? 1 : (lt >= 23 && lt < 32.8) ? 2 : 0;
        if (live === 1) {                                                       // kayıt 1: çip limanda düşüyor
          const q = lt - 9.8; R.amb = [0.42, 0.5, 0.46]; R.tint = [0.62, 1.05, 0.8]; rec('KAMERA: LİMAN  00:0' + Math.max(0, 9 - Math.floor(q)));
          vShadow(76.6, 144.3, 0.6); vBB('nuke1x', 76.6, 144.3, { s: 1.15, e: 0.35 }); vGlow(76.6, 0.7, 144.5, 0.8, [1, 0.2, 0.15], 0.25 + 0.2 * Math.sin(t * 9));
          const slip = q > 1.7 && q < 2.8 ? ss(1.7, 2.0, q) * (1 - ss(2.45, 2.8, q)) : 0;
          vBB('kabuk', 75.15, 144.95, { s: 0.9 });
          person({ who: q > 2 ? 'kab' : 'kap', x: 75.4 - slip * 0.3, z: 144.5, dir: q < 1.7 ? 'e' : q < 4.2 ? 's' : 'e', t, rot: slip > 0.05 ? slip * 0.9 : 0, shake: q > 3.0 ? 0.03 : 0 });
          person({ who: 'pal', x: 73.2, z: 144.5, dir: 'e', t, hat: null, shake: q > 2 ? 0.01 : 0 });
          if (q > 2.1) { const k = clamp((q - 2.1) / 0.5), y = 0.8 * (1 - k * k) + 0.02; vBB('chip', 75.0 - k * 0.25, 144.95, { y, s: 0.36, rot: k < 1 ? k * 9 : 0, e: 0.6 }); burst(lt, 11.95, 75.3, 0.85, 144.6, 12, SPARK, { v: 2, e: 1.2, size: 0.26, life: 0.6 }); }
        } else if (live === 2) {                                               // kayıt 2: kapsülün içi. İleri, geri sar, tekrar
          let q = lt - 23; const rew = lt > 27.4 && lt < 28.6; if (rew) q = lerp(4.4, 2.6, (lt - 27.4) / 1.2); else if (lt >= 28.6) q = 2.6 + (lt - 28.6) * 0.5;
          R.amb = [0.34, 0.42, 0.38]; R.tint = [0.62, 1.05, 0.8]; rec('KAMERA: KAPSÜL', { rew });
          vShadow(25.6, 16.5, 0.6); vBB('nuke1x', 25.6, 16.5, { s: 1.15, e: 0.4 }); vGlow(25.6, 0.7, 16.7, 0.9, [1, 0.2, 0.15], 0.3 + 0.2 * Math.sin(q * 9));
          person({ who: 'kab', x: 24.2, z: 17.15, dir: 's', t: rew ? t * 3 : t, shake: q > 2.9 ? 0.008 : 0.032 });
          tell('K-korkuyorum.', 24.2, 17.15, 23.5, 25.5, lt, C.kap); tell('Olsun.', 24.2, 17.15, 26.0, 27.4, lt, C.kap); tell('Olsun.', 24.2, 17.15, 29.4, 32.3, lt, C.kap);
          if (rew) R.shake += 0.03;
        } else {
          R.amb = [0.13, 0.14, 0.2]; R.tint = [0.86, 0.98, 1.02];
          const fl = 0.8 + hash(Math.floor(t * 11)) * 0.2;
          vBB('ekran1', 25.5, 15.06, { y: 0.1, s: 1.0, e: 0.55 * fl }); vGlow(25.5, 0.8, 15.6, 2.4, [0.35, 1, 0.7], 0.22 * fl);
          for (const x of [22.4, 23.35, 27.65, 28.6]) { vShadow(x, 15.75, 0.45); vBB('cam', x, 15.7, { s: 1.05, e: 0.4 }); vGlow(x, 0.7, 15.9, 0.7, [0.4, 0.8, 1], 0.22); }
          const s = glide(lt, [[0, 32.4, 18.5, 'w'], [1.7, 32.4, 18.5, 'w'], [3.3, 28.9, 18.1, 'w'], [4.0, 27.75, 17.6, 'w']]);
          vBB('dkapi' + Math.round(clamp(ss(1.4, 1.9, lt) - ss(3.6, 4.1, lt)) * 7), 30.5, 18.82, { s: 1.08 });
          const dir = lt < 5.0 ? 'n' : lt < 7 ? 's' : lt < 9.2 ? 'e' : lt < 17.6 ? 'n' : lt < 23 ? 'n' : lt < 34.4 ? 'n' : lt < 37.6 ? 'e' : lt < 43.4 ? 's' : 'n';
          person({ who: 'det', x: 25.5, z: 17.45, dir, t, e: 0.24 });
          if (dir === 's') neck(25.5, 17.45, t);
          if (dir !== 'n') for (let i = 0; i < 4; i++) { const k = (t * 0.35 + i / 4) % 1; vBB('fx_smoke' + i, 25.5 + (dir === 'e' ? 0.32 : -0.18) + Math.sin(k * 6 + i) * 0.05, 17.52, { y: 0.8 + k * 0.6, s: 0.16 + k * 0.3, a: 0.3 * (1 - k), alpha: true }); }
          selim(s.x + (lt > 5.2 && lt < 9 ? 0.25 : 0), s.z, 'w', t, { shake: lt > 5.2 && lt < 7.6 ? 0.012 : 0, nobook: lt > 42 });
          tell('Affedersiniz, arşive ba...', 27.75, 17.6, 3.4, 5.0, lt, C.kur); tell('...Kaptan?', 28.0, 17.6, 7.1, 8.4, lt, C.kur); tell('Dedektif.', 25.5, 17.45, 8.5, 9.8, lt, C.det);
          tell('Çipi düşmüş. Kaçabilirdi.', 25.5, 17.45, 17.6, 20.2, lt, C.det); tell('Kaçmadı.', 27.75, 17.6, 20.6, 22.6, lt, C.kur);
          tell('Anlamıyorum.', 25.5, 17.45, 33.2, 35.0, lt, C.det); tell('Siz hiç korkmadınız mı?', 27.75, 17.6, 35.3, 37.6, lt, C.kur);
          tell('Hayır.', 25.5, 17.45, 38.8, 40.2, lt, C.det); tell('O yüzden kahraman ben değilim.', 25.5, 17.45, 40.5, 43.4, lt, C.det);
        }
      }, radio: [[13.2, 15.0, 'DEDEKTİF', 'Neden titriyor?', '#d8cfc0'], [15.2, 16.8, 'SELİM', 'Korkuyor.', '#ffd699']] },

    // 6 — İKİ MANŞET
    { id: 'iki', dur: 29, mode: 'yas', mute: [[21.0, 25.2]], card: ['KÜTÜPHANE · BASKI GECESİ', 'İKİ MANŞET'], shots: [
      [0, 'kutuphane', [[0, 53.4, 0.7, 81.9, 7.6, 31, -5], [6.8, 53.2, 0.75, 82.1, 5.6, 28, -1]]],
      [6.8, 'kutuphane', [[0, 53.7, 0.8, 82.2, 4.4, 26, 3], [5.2, 53.7, 0.82, 82.2, 3.9, 25, 1]]],
      [12.0, 'kutuphane', [[0, 52.1, 0.82, 82.3, 4.0, 25, -4], [6.8, 52.1, 0.86, 82.3, 3.3, 23, -1]]],
      [18.8, 'kutuphane', [[0, 53.6, 0.84, 82.3, 3.6, 24, 3], [2.0, 53.6, 0.84, 82.3, 3.4, 24, 2]]],
      [20.8, 'kutuphane', [[0, 52.1, 0.88, 82.3, 3.4, 23, 0], [6, 52.1, 0.9, 82.3, 2.6, 22, 0]]],
      [27.0, 'kutuphane', [[0, 52.9, 0.8, 82.2, 5.0, 27, 0], [2, 52.9, 0.8, 82.2, 5.2, 27, 0]]],
    ], sfx: [[0.4, 'printer', 0.4], [2.2, 'page1', 0.6], [3.6, 'page2', 0.6], [22.2, 'heart', 0.5], [23.6, 'heart', 0.5]],
      draw(lt, t, R) {
        R.amb = [0.3, 0.27, 0.31]; press(t, lt < 1.6);
        selim(53.6, 82.45, lt < 1.8 ? 'e' : lt > 27 ? 's' : 'w', t, { nobook: lt > 1.8 && lt < 12, y: 0 });
        if (lt > 1.8) { drawItem('gazete', 52.85, 0.3, 82.95, -8); drawItem('gazete', 53.25, 0.3, 82.98, 10); vShadow(53.05, 82.95, 0.5, 0.4); }
        person({ who: 'joe', x: 52.1, z: 82.45, dir: lt > 12 && lt < 20.8 ? 's' : lt > 20.8 && lt < 25 ? 's' : 'e', t, shake: lt > 25.2 ? 0.004 : 0.016 });
        paper(lt, 2.2, 6.7, ['KAHRAMAN', 'WARTON'], 'Üç metre. Bombayı dişledi.', 'joe_s0', { x: 0.29, s: 0.86, r: -0.06 }); paper(lt, 3.5, 6.7, ['KAHRAMAN', 'BİR KOPYAYDI'], 'Kaptan, bir klondu.', 'kap_s0', { x: 0.71, s: 0.86, r: 0.05 });
        tell('Biri yalan.', 53.6, 82.45, 7.0, 8.6, lt, C.kur); tell('Diğerini basarsam ona "kopya" diyecekler.', 53.6, 82.45, 8.8, 11.9, lt, C.kur);
        tell('Ç-çipi düşünce b-ben oldu.', 52.1, 82.45, 12.3, 14.6, lt, C.joe); tell('B-benim kadar korkuyordu.', 52.1, 82.45, 14.8, 16.9, lt, C.joe); tell('A-ama gitti.', 52.1, 82.45, 17.1, 18.8, lt, C.joe);
        tell('Adı neydi?', 53.6, 82.45, 19.0, 20.7, lt, C.kur); tell('J-Joseph Warton.', 52.1, 82.45, 24.4, 27.0, lt, C.joe);
      } },

    // 7 — AÇILIŞ: otuz şapka
    { id: 'acilis', dur: 44.5, mode: 'toren', mute: [[0, 21.8]], card: ['KÖPRÜ', 'AÇILIŞ TÖRENİ'], shots: [
      [0, 'kopru', [[0, 79.6, 0.8, 72.2, 13.6, 34, -5], [5.0, 79.8, 0.8, 72.2, 9.6, 31, -1]]],
      [5.2, 'kopru', [[0, 81.0, 0.9, 71.9, 4.4, 25, -3], [6.6, 81.0, 0.92, 71.9, 3.4, 23, -1]]],
      [11.8, 'kopru', [[0, 76.2, 0.85, 73.4, 5.4, 27, 6], [2.0, 76.2, 0.85, 73.4, 5.0, 27, 4]]],
      [13.8, 'kopru', [[0, 81.0, 0.92, 71.9, 3.6, 24, 2], [5.8, 80.8, 0.92, 71.9, 3.0, 22, 0]]],
      [19.6, 'kopru', [[0, 80.2, 0.8, 71.9, 5.6, 28, 0], [2.0, 79.9, 0.8, 71.9, 5.0, 27, 0], [6.2, 79.5, 0.78, 71.9, 3.0, 24, 0]]],
      [25.8, 'kopru', [[0, 82.5, 0.85, 72.9, 3.6, 24, -4], [2.6, 82.5, 0.88, 72.9, 3.3, 24, -3]]],
      [28.4, 'kopru', [[0, 79.5, 0.75, 72.6, 9.6, 32, 0], [5.0, 79.5, 0.75, 72.6, 12.4, 34, 0]]],
      [33.4, 'kopru', [[0, 72.8, 0.86, 74.4, 4.2, 25, 5], [7.0, 72.8, 0.9, 74.4, 2.9, 23, 2]]],
      [40.4, 'kopru', [[0, 74.4, 0.8, 74.2, 9.4, 32, 0], [4.1, 74.8, 0.8, 74.4, 10.4, 32, 0]]],
    ], sfx: [...claps(0.2, 4.6, 14, 0.55), ...steps(1.0, 3.4), [6.6, 'heart', 0.5], [8.0, 'heart', 0.5], [15.0, 'heart', 0.45], [17.6, 'heart', 0.5], [20.6, 'cloth', 0.35], [21.0, 'page2', 0.6], [21.4, 'cup', 0.4], [37.2, 'heart', 0.4], ...steps(40.6, 43.6)],
      draw(lt, t, R) {
        R.amb = [0.4, 0.42, 0.52]; const cl = ss(20.8, 21.9, lt);
        throne(t, { cloth: cl, bare: lt > 20.7 });
        const hatAt = (i, x) => 28.8 + Math.abs(x - 82.5) * 0.28 + hash(i, 6) * 0.5, off = (i, x) => ss(hatAt(i, x), hatAt(i, x) + 0.55, lt);
        crowd(t, off, (i, d) => lt > 12.2 && lt < 13.8 ? (hash(i, 7) > 0.5 ? 's' : d) : lt < 4.6 && hash(i, 12) > 0.8 ? 's' : d);
        person({ who: 'pal', x: 81.75, z: 73.0, dir: lt > 25.8 && lt < 28.4 ? 's' : 'w', t, hat: ss(26.6, 27.4, lt) });
        selim(78.35, 72.35, lt < 5 ? 's' : 'e', t, { hat: ss(30.2, 30.8, lt), nobook: lt > 20 });
        const j = glide(lt, [[0, 76.6, 71.55, 'e'], [1.0, 76.6, 71.55, 'e'], [3.4, 81.0, 71.35, 'e']]), pull = ss(20.0, 20.5, lt) * (1 - ss(22.0, 22.8, lt));
        vShadow(81.0, 71.85, 0.5); vBB('kursu', 81.0, 71.85, { s: 0.92 });
        person({ who: 'joe', x: j.x - pull * 0.42, z: 71.5, dir: lt < 3.5 ? j.dir : lt > 19.8 ? 'w' : 's', t, shake: lt > 4 && lt < 23 ? 0.02 : 0.006 });
        if (lt < 3.4) person({ who: 'as1', x: j.x - 0.62, z: 71.52, dir: 'e', t, hat: 0 });
        const d = glide(lt, [[0, 72.75, 74.35, 'e'], [40.3, 72.75, 74.35, 'e'], [40.7, 72.75, 74.5, 's'], [43.6, 72.6, 78.2, 's']]), dh = ss(35.0, 35.7, lt) * (1 - ss(39.6, 40.1, lt)), dd = lt > 33.4 && lt < 36.4 ? 's' : lt < 40.3 ? 'e' : 's';
        if (lt > 28 && lt < 43.6) { person({ who: 'det', x: d.x, z: d.z, dir: dd, t, hat: dh }); if (dd === 's' && lt < 40) neck(d.x, d.z, t, 0.8); }
        tell('Bizi kurtaran adam: Joseph Warton!', 78.35, 72.35, 0.9, 4.0, lt, C.kur);
        tell('B-ben o gün odamdaydım.', 81.0, 71.5, 7.0, 9.4, lt, C.joe); tell('K-korkuyordum.', 81.0, 71.5, 9.7, 11.7, lt, C.joe);
        tell('Ne?', 76.4, 73.4, 12.2, 13.6, lt, C.c1); tell('O da korkuyordu.', 81.0, 71.5, 14.3, 16.5, lt, C.joe); tell('A-ama o gitti.', 81.0, 71.5, 17.0, 19.3, lt, C.joe);
        tell('Peki onu oraya kim yolladı?', 72.75, 74.35, 36.6, 39.6, lt, C.det);
      } },

    // 8 — SON BASKI
    { id: 'son', dur: 38, mode: 'son', mute: [[0, 1]], card: ['KÜTÜPHANE', 'SON BASKI'], shots: [
      [0, 'kutuphane', [[0, 54.2, 0.75, 81.9, 6.4, 29, 4], [5.0, 53.6, 0.78, 82.0, 5.6, 27, 1]]],
      [7.6, 'kutuphane', [[0, 53.7, 0.86, 82.2, 3.6, 24, 0], [4, 53.7, 0.88, 82.2, 3.2, 23, 0]]],
      [11.4, 'kopru', [[0, 78.6, 0.75, 71.8, 8.4, 30, -4], [6.0, 79.2, 0.78, 71.9, 5.0, 27, 0], [12.6, 79.1, 0.8, 71.9, 4.0, 25, 0]]],
      [24.2, 'kopru', [[0, 79.1, 0.8, 71.9, 4.0, 25, 0], [3.0, 79.3, 0.9, 71.2, 5.4, 22, 0], [10, 79.5, 5.2, 66.0, 9.0, 6, 0]]],
    ], sfx: [[0.2, 'printer', 0.6], [2.4, 'printer', 0.5], [2.2, 'page1', 0.4], [3.4, 'page2', 0.5], ...steps(12.4, 16.4), [18.4, 'cup', 0.6]],
      draw(lt, t, R) {
        if (lt < 11.4) {
          R.amb = [0.42, 0.38, 0.38]; press(t, true);
          for (let i = 0; i < 7; i++) { const k = ((lt * 0.8 + i / 7) % 1); vBB('pg', lerp(55.6, 54.75, k), 82.0 + k * 0.3, { y: 0.55 + Math.sin(k * Math.PI) * 0.35 - k * 0.35, s: 0.9, rot: k * 5 + i, e: 0.2 }); }
          vShadow(54.7, 82.35, 0.4); vBB('gazeteler', 54.7, 82.35, { s: 0.62 });
          selim(53.7, 82.45, lt > 7.6 ? 's' : 'w', t, { nobook: true });
          person({ who: 'as0', x: 52.5, z: 82.45, dir: 'e', t, item: 'gazete', ang: 0, lift: 0.12, hat: null });
          paper(lt, 2.2, 5.6, ['BİZİ JOSEPH', 'WARTON KURTARDI'], 'Korktu. Yine de gitti.', 'kap_s0');
          tell('Yalanı mı bastın?', 52.5, 82.45, 5.7, 7.5, lt, C.c1); tell('Hayır.', 53.7, 82.45, 7.9, 9.0, lt, C.kur); tell('Adı buydu.', 53.7, 82.45, 9.2, 11.2, lt, C.kur);
        } else {
          R.amb = [0.17, 0.19, 0.3]; R.tint = [0.9, 0.95, 1.12]; throne(t, { cloth: 1.2 });
          const j = glide(lt, [[11.4, 73.4, 72.9, 'e'], [12.4, 73.4, 72.9, 'e'], [16.6, 78.55, 72.35, 'e']]), put_ = lt > 18.4;
          person({ who: 'joe', x: j.x, z: j.z, dir: lt > 24.6 ? 'n' : 'e', t, item: put_ ? null : 'kahve', ang: 0, lift: -0.16 * ss(17.7, 18.3, lt) });
          if (put_) { drawItem('kahve', 79.0, 0.16, 72.42, 0); for (let i = 0; i < 4; i++) { const k = (t * 0.4 + i / 4) % 1; vBB('fx_smoke' + i, 79.0 + Math.sin(k * 5 + i) * 0.04, 72.46, { y: 0.3 + k * 0.5, s: 0.12 + k * 0.22, a: 0.3 * (1 - k), alpha: true }); } }
          tell('İyi nöbetler, kaptanım.', 78.55, 72.35, 20.0, 24.0, lt, C.joe);
        }
      } },
  ];
  function press(t, run) {                                                     // Selim'in matbaası
    const v = run ? Math.sin(t * 60) * 0.012 : 0, f = run ? 1 + Math.floor(t * 6) % 2 : 0;
    vShadow(56.2, 81.4, 0.6); vBB(f ? 'photocopier' + f : 'photocopier', 56.2 + v, 81.35, { s: 1.25, e: run ? 0.3 : 0.12 });
    vShadow(55.0, 81.4, 0.6); vBB('binder', 55.0 - v, 81.35, { s: 1.25 });
  }
  { let a = 0; for (const s of SCENES) { s.t0 = a; a += s.dur; } if (Math.abs(a - DUR) > 0.01) console.error('DUR ' + a); }
  const CARDS = SCENES.map((s) => [s.t0 + 0.2, ...s.card]);
  const RADIOS = SCENES.flatMap((s) => (s.radio || []).map(([a, b, who, txt, col]) => [s.t0 + a, s.t0 + b, who, txt, col]));
  const TITLE_T = SCENES[7].t0 + 30.2;

  function buildScene(t) {
    vOp = []; vBk = []; vAl = []; sayList = []; hudList = []; PAGES = []; REC = null;
    const sc = SCENES.findLast((s) => t >= s.t0) || SCENES[0], lt = t - sc.t0;
    const sh = sc.shots.findLast((s) => lt >= s[0]) || sc.shots[0], cam = camAt(sh[2], lt - sh[0]);
    const R = { amb: [0.46, 0.48, 0.56], tint: [1, 1, 1], flash: 0, shake: 0, punch: 0, red: 0, lava: 0 };
    sc.draw(lt, t, R);
    const fade = ss(0, 0.35, lt) * (sc !== SCENES[7] ? 1 - ss(sc.dur - 0.3, sc.dur, lt) : 1 - ss(11.1, 11.38, lt) + ss(11.42, 12.0, lt)) * (1 - ss(DUR - 1.8, DUR, t));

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

  let trackPromise = null, trackBuf = null;
  // Müzik + efektler sahne sahne ayrı bağlamlarda paralel işlenir (tek parça 204 sn çok bekletiyor), sonra birleştirilir
  const SR = 44100, TAIL = 2.2;
  async function buildAudio() {
    const dc = new OfflineAudioContext(2, 1, SR);
    const dec = {}, norm = {};
    await Promise.all(Object.entries(KAH_ASSETS.snd || {}).map(async ([k, b64]) => {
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
    // İki yarı, iki dil: komedi (nese, merak) ve saygı (yas, kayit, toren, son). Son sahnedeki ezgi, yas ezgisinin majör hâli
    const HYMN = [[60, 0], [63, 2], [67, 3], [65, 5], [63, 6], [62, 8], [58, 10], [60, 12]], HOME = [[60, 0], [64, 2], [67, 3], [69, 5], [67, 6], [64, 8], [62, 10], [60, 12], [67, 16], [72, 18], [71, 20], [67, 21], [69, 24], [67, 26], [64, 27], [60, 28]];
    const N = Math.ceil(sc.dur / BEAT), quiet = (lt) => (sc.mute || []).some(([a, b]) => lt >= a && lt < b);
    for (let i = 0; i < N; i++) {
      const t = i * BEAT; if (quiet(t)) continue;
      if (sc.mode === 'nese') {
        if (i % 2 === 0) { kick(t, 0.15); bass(t, [36, 43, 41, 43][(i >> 1) % 4], 0.18, 0.3); } else pluck(t, 72, 0.03, 0.06);
        pluck(t, [72, 76, 79, 76, 77, 74, 71, 74][i % 8], 0.1, 0.16); if (i % 4 === 3) pluck(t + BEAT / 2, 79, 0.07, 0.12);
      } else if (sc.mode === 'merak') { if (i % 4 === 0) bass(t, [36, 34][(i >> 2) % 2], 0.2, 0.4); if (i % 2 === 1) pluck(t, [60, 63, 66, 63][(i >> 1) % 4], 0.08, 0.12); if (i % 8 === 6) pluck(t + 0.25, 71, 0.05, 0.1); }
      else {
        const maj = sc.mode === 'son', M_ = maj ? HOME : HYMN, L = maj ? 32 : 16, soft = sc.mode === 'kayit' ? 0.5 : 1;
        if (i % 4 === 0) { const ch = (maj ? [[48, 55, 64], [45, 52, 60], [41, 53, 57], [43, 55, 59]] : [[48, 55, 63], [44, 51, 60], [41, 53, 56], [43, 50, 58]])[(i >> 2) % 4]; ch.forEach((m) => pad(t, m, 0.055, 4 * BEAT * 1.25)); if (sc.mode !== 'kayit') bass(t, ch[0] - 12, 0.12, 1.2); }
        if (sc.mode !== 'kayit') for (const [m, at] of M_) if (i % L === at) pluck(t, m + (maj ? 0 : 0), 0.13 * soft, 0.9);
      }
    }
    for (const [at, k, v] of FX) {
      const t = at - T0;
      if (!dec[k] || t < 0 || t >= sc.dur) continue;
      const s = ac.createBufferSource(), g_ = ac.createGain();
      s.buffer = dec[k];
      g_.gain.value = v * (norm[k] || 1);
      const maxDur = Math.min(dec[k].duration, k === 'printer' ? 3.2 : 2.0);
      if (maxDur < dec[k].duration) {
        g_.gain.setValueAtTime(g_.gain.value, t);
        g_.gain.setValueAtTime(g_.gain.value, t + maxDur - 0.18);
        g_.gain.exponentialRampToValueAtTime(0.0001, t + maxDur);
      }
      s.connect(g_); g_.connect(master); s.start(t); s.stop(t + maxDur + 0.02);
    }
    return ac.startRendering();
  }

  // Gazete sayfası: ekrana doğru dönerek gelir
  function page(p, u) {
    const w = 452 * u, hh = 560 * u, k = p.k, sc = (0.12 + 0.88 * k) * p.s, c = (x, y, a, b, col) => { g.fillStyle = col; g.fillRect(x * u, y * u, a * u, b * u); };
    g.save(); g.globalAlpha = clamp(k * 3) * p.out; g.translate(W * p.x, H * 0.5); g.rotate(p.r + (1 - k) * 9); g.scale(sc, sc); g.translate(-w / 2, -hh / 2);
    c(8, 10, 452, 560, '#00000070'); c(0, 0, 452, 560, '#efe6cf'); c(0, 0, 452, 3, '#cdbf9f'); c(0, 557, 452, 3, '#cdbf9f');
    const T = (s, x, y, px, wt = 700, max = 412) => { g.font = `${wt} ${px * u}px Georgia,'Times New Roman',serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1e181b'; g.fillText(s, x * u, y * u, max * u); };
    T('İSTASYON POSTASI', 226, 30, 24); c(20, 48, 412, 3, '#1e181b'); c(20, 53, 412, 1, '#1e181b');
    p.head.forEach((s, i) => T(s, 226, 86 + i * 52, 50, 900)); T(p.sub, 226, 186, 18, 400);
    c(126, 208, 200, 224, '#1e181b'); c(129, 211, 194, 218, '#b9ad92');
    g.save(); g.beginPath(); g.rect(129 * u, 211 * u, 194 * u, 218 * u); g.clip(); g.fillStyle = '#d3c7aa'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(226 * u, 320 * u); g.lineTo((226 + 260 * Math.cos(a)) * u, (320 + 260 * Math.sin(a)) * u); g.lineTo((226 + 260 * Math.cos(a + 0.25)) * u, (320 + 260 * Math.sin(a + 0.25)) * u); g.fill(); }
    const s = VPOS[p.who]; g.imageSmoothingEnabled = false; g.filter = 'grayscale(1) contrast(1.15)'; g.drawImage(vAtlasIm, s[0] + 7, s[1] + 1, 18, 20, 129 * u, 213 * u, 194 * u, 216 * u); g.filter = 'none'; g.restore();
    for (const x of [20, 336]) for (let y = 212; y < 540; y += 11) c(x, y, x < 100 && y > 500 ? 60 : 96 - hash(x, y) * 14, 4, '#9b9080'); for (let y = 446; y < 540; y += 11) c(130, y, 192 - hash(y) * 24, 4, '#9b9080');
    g.restore();
  }

  // --- Overlay (AGENTS.md Kural 7: konuşma yazılarında ASLA arka plan kutusu yok!) ---
  function drawOverlay(t, vp) {
    g.clearRect(0, 0, W, H);
    const u = H / 720, bar = Math.round(H * 0.072);

    const cardOn = CARDS.some(([a]) => t >= a && t <= a + 2.6), top = bar + (cardOn ? 128 : 66) * u;   // yazı, başlık kartının ve HUD'un altında kalmasın
    for (const m of sayList) {
      const P = [m.x, m.y, m.z, 1];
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

    if (REC) {                                                                  // güvenlik kaydı görüntüsü
      g.fillStyle = '#00180e52'; for (let y = 0; y < H; y += 4 * u) g.fillRect(0, y, W, 1.6 * u);
      const roll = (t * 0.23 % 1) * H; g.fillStyle = '#b8ffd81a'; g.fillRect(0, roll, W, 34 * u);
      if (REC.rew) for (let i = 0; i < 9; i++) { const y = hash(i, Math.floor(t * 18)) * H; g.fillStyle = i % 2 ? '#e6fff230' : '#001a1080'; g.fillRect(0, y, W, (3 + hash(i, 3) * 16) * u); }
      const fs = Math.round(19 * u); g.font = `700 ${fs}px monospace`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = '#b8ffd8';
      g.fillText((REC.rew ? '◀◀ GERİ SAR' : (t % 1 < 0.5 ? '● ' : '  ') + 'KAYIT'), 28 * u, H - bar - 40 * u); g.fillText(REC.label, 28 * u, H - bar - 66 * u);
    }
    for (const p of PAGES) page(p, u);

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
      txt('BİZİ JOSEPH WARTON', H * 0.36, 50, '#ffffff', 800); txt('KURTARDI', H * 0.45, 50, '#ffffff', 800);
      g.globalAlpha = en * ss(TITLE_T + 1.6, TITLE_T + 2.6, t); txt('Mürettebat: 30. Hepsi yaşıyor.', H * 0.56, 22, '#ffd86b', 700);
      g.restore();
    }
  }

  function renderAt(t, showOv = true) {
    resize();
    const S = buildScene(t);
    const { cam } = S, { statOp, statAl, tLM } = S.stage;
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

    if (showOv) drawOverlay(t, vp);
    else g.clearRect(0, 0, W, H);
  }

  // --- Oynatıcı kontrolleri ---
  const bar = $('bar'); bar.max = DUR;
  let t = SCENES[2].t0 + 1.6, playing = false, started = false, muted = false, ac = null, vol = null, src = null, base = 0, clock = 0, busy = false;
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
    $('time').textContent = `${Math.floor(t)} / ${Math.round(DUR)} sn`;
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
  $('msg').textContent = "Bombayı kim taşıdı? Küratör Selim, üç metrelik bir kahramanın peşinde aynı yüze üç kez rastlar.";
  $('start').disabled = false;
  draw();
  requestAnimationFrame(loop);
})();
