'use strict';
/* Küratör ve Medbay — "Cuckold Hikayesi" (MetaStation 2.5D)
   Motor src/vardiya/film.js ile aynıdır: haritadan kopyalanan film setleri, 22° lens, glide + 4 yön, gerçek eşyalarla dövüş.
   Bu filme özel olan: her kitap oyunun kitap ikonlarının tarzında ayrı bir 2B piksel sprite'tır (book); kulenin yıkılışı tools/bake_kitap.mjs'nin
   katı cisim fiziği kaydıdır (fizik.js), yani yıkıldıktan sonra her cilt kendi yerinde tek başına durur. */
(async () => {
  const $ = (id) => document.getElementById(id);
  const stage = $('stage'), cv = $('gl'), ov = $('ov'), g = ov.getContext('2d');
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  if (!gl) { $('msg').textContent = 'WebGL2 açılamadı. Güncel Chrome, Edge veya Firefox ile dene.'; return; }

  const DUR = 213, BEAT = 0.5, WH = 1.4, YS = 1.2, MW = META.w, MH = META.h;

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
    loadImg(KUR_ASSETS.sheet), loadImg(KUR_ASSETS.glow),
    loadImg(ASSETS.par.layer1), loadImg(ASSETS.par.layer2),
    loadImg(ASSETS.par.layer3), loadImg(ASSETS.par.planet),
  ]);
  const AW = atlasIm.width, AH = atlasIm.height, POS = ASSETS.pos;
  const VW = vAtlasIm.width, VH = vAtlasIm.height, VPOS = KUR_ASSETS.pos;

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
    medbay: { rgn: [63, 84, 88, 108], cut: 100, hide: ['77,98', '77,99'], boost: [[73.5, 98.8, 8.0, '#d8f4ff', 0.95]] },
    kutuphane: { rgn: [42, 62, 72, 94], cut: 84, hide: ['58,81', '58,82'], boost: [[52.8, 82.0, 7.5, '#ffbe86', 0.96]] },
    cikis: { rgn: [46, 72, 74, 92], cut: 83, hide: ['58,81', '58,82'], boost: [[54, 82, 6, '#ffbe86', 0.9], [60.5, 83, 6, '#dfe8ff', 0.8]] },
    koridor: { rgn: [54, 84, 82, 99], cut: 95, boost: [[62, 93.2, 7.0, '#dfe8ff', 0.8], [71, 93.2, 7.0, '#dfe8ff', 0.9]] },
  };
  function dress(set) {
    const [RX0, RX1, RZ0, RZ1] = set.rgn, cut = set.cut ?? Infinity, b = set.build, hide = new Set(set.hide || []);
    const inB = (x, z) => b && x >= b.x && x < b.x + b.rows[0].length && z >= b.z && z < b.z + b.rows.length;
    const keep = ([x, z]) => !set.empty && x >= RX0 && x <= RX1 + 0.99 && z >= RZ0 && z <= RZ1 + 0.99 && !inB(Math.floor(x), Math.floor(z));
    const clear = (a) => keep(a) && a[1] < cut && !hide.has(a[0] + ',' + a[1]);
    const M = {
      floors: META.floors.filter(keep), flats: META.flats.filter(keep), walls: META.walls.filter(keep), wins: META.wins.filter(keep),
      doors: META.doors.filter(clear), wallm: META.wallm.filter((a) => keep(a) && a[1] < cut), tables: META.tables.filter(clear),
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
        else if (c === 'P') M.wins.push([x, z, 2]);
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

  // Karakter renk paleti (AGENTS.md Kural 7 — arka plansız konuşma yazıları için ayrıt edici renkler)
  const C = { kur: '#ffd699', dok1: '#a8d8ff', dok2: '#a4f5b8', dok3: '#ffb0c4', dok4: '#ffe9a8', cmo: '#7cf5e8', sec: '#ff8a80', hasta: '#e4d3ff' };

  // --- Eldeki gerçek eşya ikonları (icons/obj): tutuş pikseli g, sapın ucundan başa giden açı ax (0 = yukarı, saat yönü +),
  // fl: ikonda keskin ağız sırt tarafında; sapın ekseninde aynala ki ağız hep rakibe (öne) baksın ---
  const ITEMS = {
    clip: { n: 'it_clip', g: [16, 22], ax: 0, s: 0.62 },
    saw: { n: 'it_saw', g: [24, 19], ax: -90, fl: 1, s: 0.95 },
    blood: { n: 'it_blood', g: [16, 16], ax: 0, s: 0.9 },
    cash: { n: 'it_cash', g: [16, 16], ax: 0, s: 0.8, e: 0.3 },
    dosto: { n: 'cdf0', g: [6, 15], ax: 0, s: 1 },                                // küratörün kalkanı: Suç ve Ceza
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
  // Oyunun kare kare efekti: t0'dan başlar, biter
  const FXN = { slash: 6, smash: 3, punch: 5, kick: 4, sparks: 8, electricity: 8, explosion: 9, impact_laser: 4, shield_flash: 8, bloodsparkles: 6 };
  function fx(n, lt, t0, x, y, z, o = {}) {
    const fr = Math.floor((lt - t0) * (o.fps || 16)); if (lt < t0 || (!o.loop && fr >= FXN[n])) return;
    const s = o.s || 1.1;
    vBB(`fx_${n}${fr % FXN[n]}`, x, z + 0.12, { y: y - s * YS / 2, s, e: o.e ?? 0.8, a: o.a ?? 0.96, alpha: true, tint: o.tint, rot: o.rot || 0, flip: o.flip });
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
  const BLOOD = [[0.72, 0.06, 0.08], [0.55, 0.03, 0.06], [0.86, 0.12, 0.12]], SPARK = [[1, 0.9, 0.4], [1, 0.65, 0.2], [1, 1, 0.85]], GLASS = [[0.75, 0.95, 0.9], [0.45, 0.75, 0.6], [1, 1, 1]], BEER = [[1, 0.72, 0.16], [1, 0.85, 0.42], [1, 0.97, 0.85]];
  const stain = (n, lt, t0, x, z, r = 0.45, a = 0.9) => { const k = ss(t0, t0 + 0.25, lt); if (k > 0) vFlat(n, x - r * k, z - r * 0.8 * k, x + r * k, z + r * 0.8 * k, 0.034 + (hash(x, z) * 0.006), { alpha: true, a, e: 0.05 }); };
  function smoke(lt, t0, t1, x, z, o = {}) {                                     // ardışık bulutlar
    for (let i = 0; i < (o.n || 10); i++) {
      const s0 = t0 + (t1 - t0) * i / (o.n || 10), d = lt - s0, life = o.life || 1.6; if (d < 0 || d > life) continue;
      const k = d / life, px = x + (o.dir || 0) * (1 - (1 - k) ** 2) * (o.far || 1.6) + (hash(i, 7) - 0.5) * (o.w || 0.7) * (0.4 + k);
      vBB(`fx_smoke${i % 4}`, px, z + 0.16 + (hash(i, 8) - 0.5) * 0.4, { y: (o.y || 0.1) + k * (o.rise ?? 0.7), s: (o.s || 0.9) * (0.5 + k), a: (o.a || 0.75) * (1 - k), alpha: true, tint: o.tint || [1.3, 1.35, 1.4], e: o.e ?? 0.25 });
    }
  }

  // --- Dövüş: hamle listesi. t = temas anı, a = vuran, d = hedef ---
  // kind: slash/chop/smash (kavis), stab (saplama), punch/kick (silahsız). miss = ıskalar, block = silahla karşılanır, kb = kalıcı geri itme
  const KIND = {
    slash: { fx: 'slash', from: -65, to: 120, blood: 1 }, chop: { fx: 'slash', from: -95, to: 135, blood: 1 },
    stab: { fx: 'slash', from: 88, to: 92, blood: 1, thrust: 0.32 }, smash: { fx: 'smash', a: 0.75, from: -100, to: 125 },
    punch: { fx: 'punch' }, kick: { fx: 'kick' },
  };
  const ACC = (u) => u * u * (3 - 2 * u);
  function fight(lt, cast, moves, R) {
    const P = {};
    for (const [id, c] of Object.entries(cast)) P[id] = { ...c, m: c.dir === 'w' ? -1 : 1, dx: 0, thrust: 0, ang: c.rest ?? 28, white: 0 };
    for (const mv of moves) { const d = P[mv.d]; if (d && mv.kb) d.x -= d.m * mv.kb * ss(mv.t, mv.t + 0.22, lt); }
    moves.forEach((mv, i) => {
      const A = P[mv.a], D = P[mv.d], K = KIND[mv.kind], q = lt - mv.t; if (!A || !D) return;
      const reach = clamp(Math.abs(D.x - A.x) - (mv.gap ?? 0.72), 0.12, 1.1);
      if (q > -0.34 && q < 0.36) {                                              // geril → atıl → toparlan
        const w = ACC(clamp((q + 0.34) / 0.22)), s = ACC(clamp((q + 0.12) / 0.14)), b = ACC(clamp((q - 0.1) / 0.26));
        A.dx += A.m * (-0.14 * w * (1 - s) + reach * s * (1 - b));
        if (K.from !== undefined) A.ang = lerp(lerp(lerp(A.ang, K.from, w), K.to, s), A.ang, b);
        A.thrust = (K.thrust || 0.16) * s * (1 - b); A.lean = -0.1 * w * (1 - s) + 0.2 * s * (1 - b);
        A.trail = K.from !== undefined && q > -0.12 && q < 0.1 ? { from: K.from, s } : null;
      }
      if (mv.miss) { const e = ss(-0.2, -0.02, q) * (1 - ss(0.12, 0.42, q)); D.dx -= D.m * 0.42 * e; D.lean = -0.18 * e; }
      else if (q >= 0) {
        const k = Math.exp(-q * 9); D.dx -= D.m * (mv.block ? 0.12 : 0.26) * k * ss(0, 0.04, q); D.lean = (D.lean || 0) - (mv.block ? 0.05 : 0.22) * k;
        if (!mv.block) D.white = Math.max(D.white, q < 0.09 ? 1 : 0);
        if (mv.block) D.ang = lerp(-15, D.ang, ss(0.1, 0.4, q));
      } else if (mv.block && q > -0.25) D.ang = lerp(D.ang, -15, ss(-0.25, -0.05, q));
      if (q < -0.02) return;
      const hx = mv.block ? (A.x + A.m * reach + D.x) / 2 : D.x, hy = mv.block ? 0.85 : 0.72, z = Math.max(A.z, D.z), p = Math.exp(-Math.max(0, q) * 8);
      if (mv.miss) return;
      R.shake += 0.075 * p * (mv.big ? 1.8 : 1); R.punch += 0.055 * p * (mv.big ? 1.9 : 1);
      if (mv.block) { fx('sparks', lt, mv.t, hx, hy, z, { s: 1.3 }); fx('shield_flash', lt, mv.t, hx, hy, z, { s: 1.0, a: 0.7, flip: A.m < 0 }); burst(lt, mv.t, hx, hy, z, 16, SPARK, { v: 3.6, seed: i, e: 1.2, size: 0.3, life: 0.6 }); vGlow(hx, hy, z + 0.14, 0.9, [1, 0.8, 0.4], 0.5 * p); return; }
      fx(K.fx, lt, mv.t, hx, hy, z, { s: K.a ? 1.15 : mv.big ? 1.6 : 1.25, a: K.a, fps: 18, flip: A.m < 0 });
      if (mv.sparks) { fx('sparks', lt, mv.t, hx, hy, z, { s: 1.4 }); burst(lt, mv.t, hx, hy, z, 22, SPARK, { v: 3.8, dir: A.m * 0.5, seed: i, e: 1.2, size: 0.32 }); }
      else if (K.blood) { burst(lt, mv.t, hx, hy, z, mv.big ? 30 : 18, BLOOD, { dir: A.m * 0.7, v: 2.8, seed: i }); stain('bl_' + (i % 2 ? 'floor3' : 'floor1'), lt, mv.t + 0.35, hx + A.m * (0.35 + hash(i) * 0.4), z + 0.15 + hash(i, 2) * 0.3, 0.42); }
      else burst(lt, mv.t, hx, hy + 0.1, z, 9, [[1, 1, 0.9]], { v: 3.2, seed: i, e: 1, size: 0.26, life: 0.35, g: 1 });
    });
    for (const p of Object.values(P)) { p.x += p.dx; person(p); }
    return P;
  }
  // Karakter + elindeki eşya. El konumu yöne göre; s/n bakışta eşya sağ elde
  function person(p) {
    const { who, x, z, dir, item } = p, m = dir === 'w' ? -1 : 1, side = dir === 'e' || dir === 'w', sc = 1.12, y0 = p.y || 0;
    const sh = p.shake ? Math.sin(p.t * 48 + (p.ph || 0)) * p.shake : 0;
    if (!p.noShadow) vShadow(x, z, 0.36);
    const tint = p.white ? [1.75, 1.6, 1.5] : p.tint;
    vBB(`${who}_${dir}0`, x + sh, z, { y: y0, s: sc, rot: p.rot || (p.lean ? -p.lean * m : 0), e: p.white ? 0.5 : p.e ?? 0.18, tint });
    if (!item || p.rot) return;
    const hx = side ? m * (0.15 + (p.thrust || 0)) : dir === 's' ? -0.27 - (p.thrust || 0) : 0.27, hy = y0 + 0.5 + (p.lift || 0), hz = z + (dir === 'n' ? -0.02 : 0.035), ang = p.ang ?? 28, hm = side ? m : dir === 's' ? -1 : 1;
    if (p.trail) for (let i = 4; i > 0; i--) drawItem(item, x + sh, hy, hz - 0.004 * i, lerp(p.trail.from, ang, 1 - i * 0.16), hm, { dx: hx, a: 0.34 - i * 0.06, e: 0.7 });
    drawItem(item, x + sh, hy, hz, ang, hm, { dx: hx, tint: p.itint, e: p.ie });
  }
  const glint = (lt, t0, x, y, z) => { const k = hit(lt, t0, 5) * ss(t0, t0 + 0.06, lt); if (k > 0.02) { vGlow(x, y, z + 0.1, 0.5 * k + 0.1, [1, 1, 0.92], 0.9 * k); beam('px', x - 0.42 * k, y, z + 0.12, x + 0.42 * k, y, z + 0.12, 0.012, { a: k }); beam('px', x, y - 0.42 * k, z + 0.12, x, y + 0.42 * k, z + 0.12, 0.012, { a: k }); } };
  // Yerden ele / elden hedefe atılan eşya: a→b yay çizer, döner
  function toss(id, lt, t0, t1, a, b, h, spin, o = {}) {
    if (lt < t0 || lt >= t1) return null;
    const k = (lt - t0) / (t1 - t0), x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * h, z = lerp(a[2], b[2], k);
    for (let i = 3; i > 0; i--) { const q = Math.max(0, k - i * 0.05); drawItem(id, lerp(a[0], b[0], q), lerp(a[1], b[1], q) + Math.sin(q * Math.PI) * h, lerp(a[2], b[2], q) - 0.01, spin * q * (t1 - t0), 1, { a: 0.3 - i * 0.07, ...o }); }
    drawItem(id, x, y, z, spin * k * (t1 - t0), 1, o);
    return { x, y, z };
  }

  // --- "Cuckold Hikayesi": her kitap ayrı bir 2B piksel sprite. Yeri ve duruşu fizikten gelir, görüntüsü oyunun eşya dilinden ---
  // Yerel eksen: +Y ön kapak, -Z kitabın üst kenarı. Ekrandaki yönü 4 çizilmiş sprite + 15°'lik adımlarla verilir.
  const BH = 0.078;                                                            // bir cildin kalınlığı (bake_kitap.mjs ile aynı)
  const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const qAx = (x, y, z, a) => { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; };
  const qY = (a) => qAx(0, 1, 0, a), qX = (a) => qAx(1, 0, 0, a), qZ = (a) => qAx(0, 0, 1, a);
  const qMix = (a, b, k) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, o = a.map((v, i) => lerp(v, b[i] * s, k)), l = Math.hypot(...o) || 1; return o.map((v) => v / l); };
  const STAND = qX(Math.PI / 2);                                                // kapak kameraya, üst kenar yukarı
  let GRP = null;                                                              // yığındaki kitaplar arkadan öne, alttan üste çizilir
  function book(p, q, o = {}) {
    const [x, y, z, w] = q, n = [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)], u = [-2 * (x * z + y * w), -2 * (y * z - x * w), 2 * (x * x + y * y) - 1];
    const face = o.n ? '' : n[1] * 0.5 + n[2] * 0.87 >= 0 ? 'f' : 'b', ang = Math.round(Math.atan2(u[0], u[1] * 0.87 - u[2] * 0.5) / (Math.PI / 12)) * 15;
    const quad = ((Math.round(ang / 90) % 4) + 4) % 4, rot = (o.n ? ang : ang - Math.round(ang / 90) * 90) * Math.PI / 180, id = o.n || `${o.k || 'ck'}${face}${quad}`;
    const s = VPOS[id], c = Math.cos(rot), sn = Math.sin(rot), hw = s[2] / 64, hh = s[3] / 64, up = (Math.abs(sn) * hw + Math.abs(c) * hh) * YS, L = Math.abs(n[1]);
    const pts = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([a, b]) => [a * c - b * sn, -(a * sn + b * c) * YS]), cy = Math.max(p[1] + L * (up - BH / 2), up + 0.005), cz = p[2] + L * 0.2, a = o.a ?? 1;
    const put = (arr) => pushTo(arr, VPOS, id, pts.map((v) => [p[0], cy + v[1], cz]), { tint: o.tint, e: o.e ?? 0.16, a, bill: [...pts.map((v) => v[0]), 1.0] });
    if (GRP) GRP.push([p[2] + p[1] * 1.2, put]); else put(a < 0.99 ? vAl : vOp);
  }
  function pile(f) { const g = GRP = []; f(); GRP = null; g.sort((a, b) => a[0] - b[0]).forEach((e) => e[1](vBk)); }
  // Aynı baskı ama her cilt bir tık farklı: yığında kitaplar tek tek seçilsin
  const shade = (i) => { const v = 0.86 + hash(i, 21) * 0.2; return [v, v, v]; };
  const flatQ = (i, j = 0.24) => qY((hash(i, 31) - 0.5) * j);
  function bookStack(x, y, z, n, seed = 0, o = {}) {                             // düz istif
    pile(() => { for (let i = 0; i < n; i++) book([x + (hash(i, seed + 1) - 0.5) * 0.05 + (o.sway || 0) * (i / 12) ** 2, y + BH / 2 + i * (BH + 0.001), z + (hash(i, seed + 2) - 0.5) * 0.04], qMul(qY(o.yaw || 0), flatQ(i + seed * 7)), { tint: shade(i + seed * 31), ...o.b }); });
  }
  // Okunan açık kitap: kapaklar bize, sayfalar okuyana bakar
  function openBook(x, y, z, dir, o = {}) { vBB(`${o.k || 'ck'}_${dir === 's' ? 'open' : 'side'}`, x, z, { y: y - 0.28, flip: dir === 'w', e: 0.16 }); }

  // --- Kule ve çığ: tools/bake_kitap.mjs'nin hesapladığı gerçek fizik kaydı ---
  const NB = KITAP.n, FN = KITAP.frames, TOP = KITAP.top;
  const KD = await (async () => {
    const bin = Uint8Array.from(atob(KITAP.z), (c) => c.charCodeAt(0));
    const raw = new Uint8Array(await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    const L = NB * 7 * FN, out = new Float32Array(L); let o = 0;
    for (let c = 0; c < 7; c++) for (let i = 0; i < NB; i++) { let v = 0; for (let f = 0; f < FN; f++, o++) { v = ((v + ((raw[o] << 8) | raw[L + o])) << 16) >> 16; out[o] = c < 3 ? v / 4000 + [73, 0, 99][c] : v / 16000; } }
    return out;
  })();
  const kAt = (i, f) => { const o = []; for (let c = 0; c < 7; c++) o.push(KD[(c * NB + i) * FN + f]); return o; };
  const SLOT = Array.from({ length: NB }, (_, i) => kAt(i, 0)), REST = Array.from({ length: NB }, (_, i) => kAt(i, FN - 1));
  const bk = (i) => i === NB - 1 ? { k: 'cg', e: 0.3 } : { tint: shade(i) };
  const GAP = SLOT.findIndex((p) => p[0] > 73.85 && p[2] > 99.2 && p[1] < 0.06);  // CMO'nun alttan çektiği kitap
  // lean: çökmeden önceki eğilme (bake ile aynı formül), wob: gıcırdama salınımı
  function drawTower(n, o = {}) {
    if (n > 20) vFlat('blob', 71.4, 97.4, 74.6, 100.0, 0.04, { alpha: true, a: 0.7 });
    pile(() => { for (let i = 0; i < n; i++) {
      if (o.skip === i) continue;
      const p = SLOT[i], q = (p[1] / 3) ** 2, L = o.lean || 0, W_ = (o.wob || 0) * q;
      book([p[0] + 0.20 * q * L + W_, p[1], p[2] + 0.26 * q * L], p.slice(3), bk(i));
    } });
  }
  function drawPile(ts, skip = new Set()) {                                       // ts: fizik kaydındaki saniye
    const f = clamp(1 + ts * KITAP.fps, 1, FN - 1), f0 = Math.floor(f), f1 = Math.min(FN - 1, f0 + 1), k = f - f0;
    pile(() => { for (let i = 0; i < NB; i++) {
      if (skip.has(i)) continue;
      const a = kAt(i, f0), b = k > 0.001 ? kAt(i, f1) : a, y = lerp(a[1], b[1], k), x = lerp(a[0], b[0], k), z = lerp(a[2], b[2], k);
      if (y < 0.3) vFlat('blob', x - 0.26, z - 0.24, x + 0.26, z + 0.27, 0.034, { alpha: true, a: 0.5 });
      book([x, y, z], qMix(a.slice(3), b.slice(3), k), bk(i));
    } });
  }
  const used = new Set();
  function pick(x, z) {                                                         // üstünde kitap olmayan en yakın cilt
    let best = -1, bd = 9;
    REST.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[2] - z); if (d < bd && !used.has(i) && i !== NB - 1 && !REST.some((q) => q[1] > p[1] + 0.02 && Math.hypot(q[0] - p[0], q[2] - p[2]) < 0.4)) { bd = d; best = i; } });
    used.add(best); return best;
  }
  const PICKS = { dok1: pick(71.2, 99.9), dok2: pick(72.0, 100.7), dok3: pick(70.9, 98.8), dok4: pick(73.5, 100.8), hasta: pick(76.5, 98.9), kur: pick(74.7, 100.5) };
  // Yığından alınan kitap: yattığı yerden ele kalkar
  function lift(i, k, x, y, z) { const p = REST[i]; book([lerp(p[0], x, k), lerp(p[1], y, k) + Math.sin(k * Math.PI) * 0.15, lerp(p[2], z, k)], qMix(p.slice(3), STAND, k), bk(i)); }

  const PAPER = [[1, 0.97, 0.88], [0.95, 0.9, 0.78], [1, 1, 0.96]];
  function sheets(lt, t0, x, y, z, n, o = {}) {                                  // havada süzülen sayfalar
    const d = lt - t0; if (d < 0 || d > 3.2) return;
    for (let i = 0; i < n; i++) {
      const a = hash(i, 51) * 6.283, v = 0.5 + hash(i, 52) * (o.v || 1.3), e = 1 - Math.exp(-d * 2.4), yy = Math.max(0.05, y + (0.5 + hash(i, 53) * 0.7) * e - Math.max(0, d - 0.25) * (0.42 + hash(i, 54) * 0.3));
      const X_ = x + Math.cos(a) * v * e + Math.sin(d * 4 + i) * 0.07, Z_ = z + Math.sin(a) * v * 0.45 * e;
      const q = yy < 0.06 ? flatQ(i, 6) : qMul(qY(i + d * 2), qMul(qX(Math.sin(d * 5 + i) * 0.7), qZ(Math.cos(d * 4 + i * 2) * 0.6)));
      book([X_, yy, Z_], q, { n: 'pg', a: 1 - ss(2.6, 3.2, d) });
    }
  }
  const reader = (who, x, z, dir, t, o = {}) => { person({ who, x, z, dir, t, shake: o.shake }); if (dir !== 'n') openBook(x + { s: 0, e: 0.24, w: -0.24 }[dir], (o.y || 0.66) + Math.sin(t * 1.3 + x) * 0.008, z + (dir === 's' ? 0.2 : 0.1), dir, { s: 0.95, ...o.b }); };
  const carry = (who, x, z, dir, n, seed, t, sway = 0) => { person({ who, x, z, dir, t }); const m = { e: 1, w: -1 }[dir] || 0; bookStack(x + m * 0.27, 0.36, z + (m ? 0.07 : dir === 's' ? 0.2 : -0.2), n, seed, { sway: sway + Math.sin(t * 2.6 + seed) * 0.03 }); };

  // --- Sahneler: her sahne kendi saatinde (lt) çalışır. shots: [başlangıç, set, kamera anahtarları] ---
  // Kamera (Joseph Warton dili): 22° lens, [t, x, y, z, mesafe, eğim, yan dönüş]
  const FOV = 22;
  function camAt(K, t) {
    let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++;
    const a = K[i], b = K[i + 1] || a, k = b === a ? 0 : ss(a[0], b[0], t);
    const [tx, ty, tz, d, tilt, yaw] = [1, 2, 3, 4, 5, 6].map((n) => lerp(a[n], b[n], k));
    return { tx, ty, tz, dist: d * 1.378, tilt: tilt * Math.PI / 180, yaw: yaw * Math.PI / 180, fov: FOV };
  }
  const RADIO = '#9fe3ff';

  // Matbaa: i. cildin çıkış anı (kartuş molası 5.2-10.4) ve istifteki yeri
  const NP = 500, printT = (i) => i < 110 ? 2.0 + 3.2 * Math.sqrt(i / 110) : 10.4 + 6.4 * ((i - 110) / 389) ** 0.8;
  const printSlot = (i) => { const s = i % 20, l = Math.floor(i / 20); return [49.55 + (s % 10) * 0.5, BH / 2 + l * (BH + 0.001), 81.35 + Math.floor(s / 10) * 0.55]; };
  // Kule inşası: i. cildin yerine oturma anı; üç kişi sırayla atar
  const buildT = (i) => 1.6 + 13.4 * (i / (NB - 1)) ** 0.8;
  const THROW = [[71.05, 0.95, 99.75], [75.15, 0.95, 99.75], [70.75, 0.95, 98.7]];

  const DUEL = [
    { t: 21.2, a: 'cmo', d: 'kur', kind: 'slash', miss: 1 }, { t: 22.0, a: 'cmo', d: 'kur', kind: 'chop', block: 1 },
    { t: 22.9, a: 'kur', d: 'cmo', kind: 'smash', big: 1 }, { t: 25.7, a: 'cmo', d: 'kur', kind: 'kick', kb: 0.35, big: 1 },
  ];

  const SCENES = [
    // 1 — MEDBAY
    { id: 'medbay', dur: 18.6, card: ['GECE VARDİYASI · MEDBAY', 'HASTA YOK'], shots: [
      [0, 'medbay', [[0, 73.6, 0.7, 98.7, 10.6, 34, -6], [3.0, 73.6, 0.75, 99.0, 7.2, 31, -2]]],
      [3.0, 'medbay', [[0, 73.0, 0.8, 99.2, 4.8, 27, 4], [2.2, 73.0, 0.8, 99.2, 4.4, 26, 3]]],
      [5.2, 'medbay', [[0, 75.1, 0.8, 99.1, 4.5, 27, -5], [2.0, 75.1, 0.82, 99.1, 4.0, 26, -3]]],
      [7.2, 'medbay', [[0, 73.6, 0.75, 99.0, 6.8, 30, 2], [2.3, 73.6, 0.78, 99.0, 6.2, 29, 0]]],
      [9.5, 'medbay', [[0, 72.0, 0.8, 99.1, 4.2, 26, -4], [2.6, 72.0, 0.84, 99.1, 3.3, 24, 0]]],
      [12.1, 'medbay', [[0, 73.2, 0.8, 99.3, 4.2, 26, 4], [1.6, 73.2, 0.82, 99.3, 3.9, 25, 3]]],
      [13.7, 'medbay', [[0, 72.0, 0.84, 99.1, 3.5, 24, -2], [1.8, 72.0, 0.86, 99.1, 2.9, 22, 0], [2.6, 73.6, 0.75, 99.0, 7.0, 31, 0], [4.9, 73.9, 0.75, 99.0, 7.4, 31, 0]]],
    ], sfx: [[1.0, 'twobeep', 0.2], [4.0, 'twobeep', 0.2], [11.9, 'pop', 0.3], [15.4, 'piano', 0.5], [16.9, 'step1', 0.3], [17.2, 'step2', 0.3], [17.5, 'step3', 0.3]],
      draw(lt, t, R) {
        const go = (x, z, a) => glide(lt, [[16.6 + a, x, z, 'e'], [18.6 + a, x + 5, 98.9, 'e']]);
        const look = lt > 6.4 && lt < 9.4;                                       // herkes Ece'ye bakar
        const p = [['dok1', 72.0, 99.0, lt > 9.4 && lt < 16.4 ? 's' : 'e', 0], ['dok2', 73.2, 99.3, lt < 3 ? 's' : lt < 6.4 ? 'w' : lt < 9.4 ? 'e' : 'w', 0.15], ['dok3', 74.4, 99.0, look ? 'e' : 'w', 0.3], ['dok4', 75.5, 99.3, lt > 5 && lt < 9.4 ? 's' : 'w', 0.45]];
        for (const [who, x, z, dir, a] of p) { const q = go(x, z, a); person({ who, x: q.x, z: q.z, dir: lt > 16.6 + a ? 'e' : dir, item: who === 'dok2' ? 'clip' : null, ang: 6, t }); }
        tell('Hasta yok.', 72.0, 99, 1.0, 2.8, lt, C.dok1);
        tell('Üç saattir kimse ölmedi.', 73.2, 99.3, 3.2, 5.1, lt, C.dok2);
        tell('Birini biz mi yaralasak?', 75.5, 99.3, 5.4, 7.2, lt, C.dok4);
        tell('Geçen sefer tutanak tuttular.', 74.4, 99, 7.4, 9.4, lt, C.dok3);
        tell('Kafamda çok kötü bir fikir var.', 72.0, 99, 9.7, 11.9, lt, C.dok1);
        tell('Tıbbi mi?', 73.2, 99.3, 12.2, 13.6, lt, C.dok2);
        tell('Edebî.', 72.0, 99, 14.2, 16.0, lt, C.dok1);
        hudList.push(['HASTA: 0', '#9ad1ff']);
      } },

    // 2 — KÜTÜPHANE
    { id: 'siparis', dur: 25.4, card: ['KÜTÜPHANE', 'KÜRATÖR SELİM'], shots: [
      [0, 'kutuphane', [[0, 53.6, 0.7, 82.0, 8.6, 33, -6], [2.6, 53.6, 0.8, 82.4, 4.6, 27, -2]]],
      [2.6, 'kutuphane', [[0, 54.9, 0.75, 82.2, 6.4, 30, 5], [2.4, 54.6, 0.78, 82.4, 5.4, 28, 3]]],
      [5.0, 'kutuphane', [[0, 53.6, 0.8, 82.5, 4.2, 26, -4], [1.5, 53.6, 0.82, 82.5, 3.8, 25, -2]]],
      [6.5, 'kutuphane', [[0, 54.7, 0.82, 82.5, 4.0, 26, 4], [1.6, 54.7, 0.88, 82.5, 2.9, 23, 1]]],
      [8.1, 'kutuphane', [[0, 53.6, 0.85, 82.5, 3.2, 24, 0], [0.5, 53.6, 0.88, 82.5, 2.5, 22, 0], [3.0, 53.6, 0.7, 82.5, 3.6, 27, 0]]],
      [11.1, 'kutuphane', [[0, 55.4, 0.78, 82.4, 5.0, 28, 4], [3.2, 55.4, 0.8, 82.4, 4.4, 27, 2]]],
      [14.3, 'kutuphane', [[0, 53.6, 0.8, 82.5, 4.0, 26, -5], [2.5, 53.6, 0.84, 82.5, 3.3, 24, -2]]],
      [16.8, 'kutuphane', [[0, 54.2, 0.7, 82.6, 4.2, 27, 3], [3.0, 54.1, 0.66, 82.7, 3.5, 27, 0]]],
      [19.8, 'kutuphane', [[0, 53.6, 0.84, 82.5, 3.7, 25, -3], [3.0, 53.6, 0.88, 82.5, 2.7, 22, 0], [5.6, 53.6, 0.88, 82.5, 2.5, 22, 0]]],
    ], sfx: [[0.6, 'page1', 0.45], [2.2, 'page2', 0.4], [2.9, 'doorO', 0.45], [8.1, 'piano', 0.85], [8.9, 'drop1', 0.75], [11.4, 'heart', 0.4], [17.5, 'pop', 0.35], [18.2, 'kaching', 0.8], [20.6, 'heart', 0.35]],
      draw(lt, t, R) {
        R.tint = [1.08, 0.97, 0.9];
        const KX = 53.6, KZ = 82.4, drop = lt > 8.5;
        if (lt > 8.1 && lt < 8.9) { R.punch += 0.06 * hit(lt, 8.1, 5); R.flash = 0.18 * hit(lt, 8.1, 7); }
        if (!drop) reader('kur', KX, KZ, lt < 4.9 ? 's' : 'e', t, { b: { k: 'cd' } });
        else {
          person({ who: 'kur', x: KX, z: KZ, dir: lt < 10.6 ? 's' : lt > 22.8 ? 's' : 'e', t, shake: lt < 9.6 ? 0.03 : 0 });
          const k = clamp((lt - 8.5) / 0.42), q = qMix(STAND, qY(0.5), k);        // Dostoyevski yere düşer
          book([KX + 0.12, lerp(0.62, BH / 2, k * k), KZ + 0.3 + 0.12 * k], q, { k: 'cd' });
          vShadow(KX + 0.12, KZ + 0.42, 0.24, 0.5 * k);
          for (let i = 0; i < 1; i++) burst(lt, 8.92, KX + 0.12, 0.05, KZ + 0.45, 12, PAPER, { v: 1.4, up: 0.9, size: 0.25, life: 0.6 });
        }
        const P = [['dok1', 54.75, 82.4, 0], ['dok3', 55.55, 81.9, 0.25], ['dok4', 56.2, 82.5, 0.5], ['dok2', 56.85, 81.95, 0.75]].map(([w, x, z, a]) => { const q = glide(lt, [[2.8 + a, 58.6 + a, 82.0, 'w'], [4.4 + a, x, z, 'w']]); person({ who: w, x: q.x, z: q.z, dir: 'w', t, item: w === 'dok1' && lt > 17.3 && lt < 19.4 ? 'cash' : w === 'dok2' ? 'clip' : null, ang: w === 'dok1' ? 0 : 6, lift: w === 'dok1' ? 0.12 : 0 }); return q; });
        if (lt > 17.4 && lt < 19.6) { vGlow(54.45, 0.72, 82.5, 0.5, [1, 0.85, 0.3], 0.4); glint(lt, 18.15, 54.5, 0.8, 82.45); }
        if (lt > 19.4) drawItem('cash', KX + 0.22, 0.55, KZ + 0.04, 0);
        tell('Acil baskı lazım.', P[0].x, 82.4, 4.6, 5.9, lt, C.dok1);
        tell('Başlığı?', KX, KZ, 5.9, 6.9, lt, C.kur);
        tell('Cuckold Hikayesi.', 54.75, 82.4, 7.0, 8.7, lt, C.dok1);
        tell('...Efendim?', KX, KZ, 9.6, 11.0, lt, C.kur);
        tell('Beş yüz adet.', 55.55, 81.9, 11.3, 12.7, lt, C.dok3);
        tell('Ciltli.', 56.2, 82.5, 12.9, 14.2, lt, C.dok4);
        tell('Bu kütüphanede Dostoyevski okundu!', KX, KZ, 14.5, 16.7, lt, C.kur);
        tell('Ödeme peşin.', 54.75, 82.4, 17.4, 19.2, lt, C.dok1);
        tell('...', KX, KZ, 19.9, 21.0, lt, C.kur);
        tell('Kapak mat mı olsun, parlak mı?', KX, KZ, 21.8, 25.0, lt, C.kur);
      } },

    // 3 — MATBAA
    { id: 'baski', dur: 24.0, card: ['KÜTÜPHANE · GECE 03.00', 'BEŞ YÜZ ADET'], shots: [
      [0, 'kutuphane', [[0, 55.4, 0.7, 81.9, 5.0, 28, 4], [2.0, 55.2, 0.75, 81.9, 4.4, 27, 2], [5.2, 53.4, 0.7, 81.9, 7.0, 31, -3]]],
      [5.2, 'kutuphane', [[0, 55.4, 0.8, 82.3, 4.2, 26, 4], [1.6, 55.4, 0.8, 82.3, 3.9, 25, 3]]],
      [6.8, 'kutuphane', [[0, 56.6, 0.8, 82.4, 4.0, 26, -4], [3.4, 56.3, 0.82, 82.2, 3.4, 25, -2]]],
      [10.2, 'kutuphane', [[0, 54.2, 0.8, 81.8, 6.0, 29, 5], [3.4, 52.4, 0.95, 81.8, 7.4, 30, -4], [6.8, 52.2, 1.0, 81.8, 8.0, 30, -2]]],
      [17.0, 'kutuphane', [[0, 55.7, 0.85, 81.8, 3.6, 25, 3], [2.0, 55.4, 0.95, 82.2, 3.4, 24, 0], [3.6, 55.2, 0.85, 82.4, 3.8, 25, 0]]],
      [20.6, 'kutuphane', [[0, 53.4, 0.95, 82.0, 6.6, 29, -4], [3.4, 53.0, 0.95, 81.9, 8.6, 31, 0]]],
    ], sfx: [[0.5, 'beep', 0.5], [1.2, 'beep', 0.5], [5.2, 'creak', 0.6], [5.5, 'twobeep', 0.6], [8.7, 'splat', 0.5], [9.4, 'boing', 0.5], [10.2, 'beep', 0.6], [17.2, 'ping', 0.6], [18.4, 'piano', 0.35], [20.8, 'drop2', 0.4], ...[...Array(34)].map((_, i) => [i < 9 ? 2.1 + i * 0.35 : 10.5 + (i - 9) * 0.26, ['pop', 'page1', 'page3', 'drop1'][i % 4], 0.26])],
      draw(lt, t, R) {
        R.tint = [1.08, 0.97, 0.9];
        const run = (lt > 1.4 && lt < 5.2) || (lt > 10.2 && lt < 17.4), jam = lt > 5.2 && lt < 9.6, fr = 1 + Math.floor(lt * 10) % 2, vib = run ? Math.sin(lt * 46) * 0.02 : 0;
        const MX = 55.35, NX = 56.35, MZ = 81.35;
        for (const x of [MX, NX]) vShadow(x, MZ + 0.1, 0.5);
        vBB(run ? `photocopier${fr}` : 'photocopier', NX - vib, MZ, { s: 1.25, e: run ? 0.3 : 0.12 });
        vBB(run ? `binder${fr}` : 'binder', MX + vib, MZ, { s: 1.25, e: run ? 0.3 : 0.12, tint: lt > 10.2 ? [1.12, 0.9, 0.9] : undefined });
        if (run) { vGlow(MX, 0.7, MZ + 0.1, 0.9, [1, 0.85, 0.45], 0.3); R.shake += 0.008; }
        if (jam) smoke(lt, 5.2, 9, NX, MZ, { n: 12, w: 0.5, y: 0.7, s: 0.6, a: 0.5, tint: [0.45, 0.45, 0.5] });
        // Her cilt makineden çıkar, dönerek uçar, istifteki yerine tek tek oturur
        let done = 0;
        pile(() => { for (let i = 0; i < NP - 1; i++) {
          const d = lt - printT(i); if (d < 0) break;
          const k = clamp(d / 0.6), s = printSlot(i), q = flatQ(i, 0.24);
          if (k >= 1) { done++; book(s, q, { tint: shade(i) }); }
          else book([lerp(MX, s[0], k), lerp(0.72, s[1], k * k) + Math.sin(k * Math.PI) * 0.9, lerp(MZ + 0.3, s[2], k)], qMix(qMul(qX(k * 7 + i), qZ(k * 5)), q, k ** 4), { tint: shade(i) });
        } });
        for (let s = 0; s < 10; s++) if (done > s) vFlat('blob', 49.2 + s * 0.5, 81.0, 49.9 + s * 0.5, 82.3, 0.036, { alpha: true, a: 0.45 });
        // 500. cilt: altın
        const gk = lt - 17.2;
        if (gk > 0) { const k = ss(0, 1.3, gk), x = lerp(MX, 55.0, ss(1.6, 2.4, gk)), y = lerp(0.7, 1.35, k) - 0.72 * ss(1.6, 2.4, gk), z = lerp(MZ + 0.25, 82.8, ss(0.2, 1.6, gk)); book([x, y, z], qMul(qY(Math.sin(gk * 1.5) * 0.5 * (1 - ss(2, 2.6, gk))), STAND), { k: 'cg', e: 0.35 }); vGlow(x, y, z - 0.1, 0.9, [1, 0.82, 0.3], 0.5 * (1 - ss(2.4, 3.6, gk)) + 0.12); glint(lt, 18.1, x + 0.1, y + 0.15, z + 0.05); R.flash = 0.25 * hit(lt, 17.2, 6); }
        const kd = lt < 5.0 ? 'e' : lt < 6.9 ? 's' : lt < 10 ? 'e' : lt < 12.6 ? 's' : 'w';
        person({ who: 'kur', x: 54.7, z: 82.5, dir: kd, t, shake: jam && lt < 6.8 ? 0.02 : 0 });
        const b2 = glide(lt, [[6.6, 57.6, 82.7, 'w'], [7.6, 56.7, 82.5, 'w'], [8.2, 56.7, 82.5, 'n'], [8.6, 56.6, 82.15, 'n'], [10.0, 56.6, 82.15, 'n'], [10.8, 57.1, 82.6, 'w']]);
        person({ who: 'dok2', x: b2.x, z: b2.z, dir: b2.dir, item: lt < 8.6 ? 'blood' : null, lift: lt > 7 ? 0.22 : 0.05, ang: 0, t });
        if (lt > 8.6 && lt < 17) { const f = 1 - ss(10, 16.5, lt); vBB('it_blood', NX + 0.1, MZ + 0.06, { y: 0.95, s: 0.75, e: 0.2 }); if (lt < 10) burst(lt, 8.7, NX + 0.1, 1.2, MZ + 0.1, 12, BLOOD, { v: 1.4, size: 0.3 }); if (f > 0) vGlow(NX + 0.1, 1.3, MZ + 0.1, 0.35, [1, 0.1, 0.1], 0.35 * f); }
        person({ who: 'dok1', x: 55.35, z: 82.95 - 0.3 * (lt < 17 ? 1 : 0), dir: lt < 17.2 ? 'n' : lt < 18.9 ? 'n' : 's', t });
        person({ who: 'dok3', x: 52.2 + Math.sin(lt * 1.1) * 0.8, z: 82.9, dir: Math.cos(lt * 1.1) > 0 ? 'e' : 'w', t });
        person({ who: 'dok4', x: 50.4, z: 82.9, dir: lt > 20.4 ? 'e' : 'n', item: 'clip', t });
        tell('Kartuş bitti!', 54.7, 82.5, 5.4, 6.8, lt, C.kur);
        tell('0 negatif. Herkese uyar.', b2.x, b2.z, 7.0, 9.2, lt, C.dok2);
        tell('Bu... kan mı?!', 54.7, 82.5, 10.5, 12.1, lt, C.kur);
        tell('Edebiyat acı ister.', b2.x, b2.z, 12.3, 14.2, lt, C.dok2);
        tell('Bunu tarihe nasıl anlatacağım...', 54.7, 82.5, 14.5, 16.8, lt, C.kur);
        tell('Altın baskı. Yalnızca bir tane.', 55.35, 82.6, 18.6, 20.6, lt, C.dok1, 1.9);
        tell('BEŞ YÜZ!', 52.2, 82.9, 20.9, 23.2, lt, C.dok3);
        const n = done + (gk > 0.2 ? 1 : 0); hudList.push([`BASILAN: ${n} / 500`, n >= 500 ? '#9dffb0' : jam ? '#ff6a5e' : '#ffd166']);
      } },

    // 4 — KORİDOR
    { id: 'koridor', dur: 29.6, card: ['MERKEZ KORİDOR', 'TIBBİ ATIK'], shots: [
      [0, 'cikis', [[0, 59.0, 0.6, 82.6, 7.4, 33, -5], [4.0, 59.6, 0.6, 83.8, 8.0, 33, 2]]],
      [4, 'koridor', [[0, 60.8, 0.7, 92.6, 9.0, 34, -4], [5.0, 66.4, 0.75, 93.4, 7.2, 30, 2]]],
      [9, 'koridor', [[0, 71.6, 0.8, 93.5, 4.4, 26, 5], [1.5, 71.4, 0.8, 93.5, 4.0, 25, 3]]],
      [10.5, 'koridor', [[0, 70.2, 0.8, 93.5, 4.8, 27, 0], [3.4, 70.3, 0.8, 93.5, 4.2, 26, 0]]],
      [13.9, 'koridor', [[0, 70.5, 0.6, 93.6, 3.6, 27, -3], [2.0, 71.0, 0.6, 93.6, 3.4, 27, 0]]],
      [15.9, 'koridor', [[0, 71.5, 0.8, 93.5, 3.6, 25, 0], [4.8, 71.5, 0.84, 93.5, 2.1, 21, 0]]],
      [20.7, 'koridor', [[0, 70.6, 0.78, 93.5, 5.2, 28, -3], [3.4, 70.8, 0.78, 93.5, 4.8, 27, 0]]],
      [24.1, 'koridor', [[0, 71.6, 0.75, 93.5, 6.2, 30, 3], [5.5, 72.6, 0.75, 93.5, 5.4, 29, 0]]],
    ], sfx: [...[...Array(9)].map((_, i) => [0.2 + i * 0.4, 'step' + (1 + i % 3), 0.2]), ...[...Array(12)].map((_, i) => [4.3 + i * 0.4, 'step' + (1 + i % 3), 0.2]), [9.2, 'twobeep', 0.4], [14.3, 'miss', 0.3], [14.75, 'drop1', 0.7], [16.4, 'page1', 0.5], [17.2, 'heart', 0.6], [18.2, 'heart', 0.6], [18.9, 'page2', 0.5], [19.2, 'heart', 0.6], ...[...Array(8)].map((_, i) => [24.4 + i * 0.4, 'step' + (1 + i % 3), 0.2])],
      draw(lt0, t, R) {
        // Yol haritadaki gerçek geçittir: kütüphane kapısı (58,82) → kuzey-güney koridoru (x 59-61) → merkez koridor (z 92-94)
        const lt = lt0 - 4, CX_ = 60.2, load = [['dok2', 5.2, 8, 5], ['kur', 3.9, 7, 4], ['dok4', 2.6, 10, 3], ['dok3', 1.3, 14, 2]];
        if (lt < 0) {                                                           // kapıdan çıkıp güneye döner
          const at = (lag) => { const s = 56.6 + lt0 * 1.75 - lag; return s < CX_ ? [s, 82.4, 'e'] : [CX_, 82.4 + s - CX_, 's']; };
          for (const [w, lag, n, sd] of [...load, ['dok1', 0, 12, 1]]) { const [x, z, d] = at(lag); carry(w, x, z, d, n, sd, t, -0.05); }
          const [x, z] = at(0); tell('Sessiz olun. Kütüphanedeyiz.', x, z, 0.6, 2.8, lt0, C.dok1, 1.75);
          hudList.push(['YÜK: 500 CİLT', '#9ad1ff']); return;
        }
        const go = lt > 20, pos = (lag) => { const a = lerp(61.6, 70.3, ss(0, 5.0, lt)), b = ss(20, 25.6, lt) * 8.5; return Math.min(a, 70.3) - lag + b; };
        const slip = clamp((lt - 10.2) / 0.55), n1 = lt > 10.2 ? 11 : 12;
        load.forEach(([w, lag, n, sd]) => { const p = pos(lag), z = 93.35 + (sd % 2) * 0.12, up = p < CX_; carry(w, up ? CX_ : p, up ? z - (CX_ - p) : z, up ? 's' : 'e', n, sd, t, go || lt < 5 ? -0.05 : 0); });
        carry('dok1', pos(0), 93.5, 'e', n1, 1, t, lt < 10.2 ? 0.02 + 0.05 * ss(8.4, 10.2, lt) : 0);
        const sx = glide(lt, [[4.6, 73.2, 93.4, 'w'], [5.2, 71.9, 93.4, 'w'], [11.3, 71.9, 93.4, 'w'], [11.8, 71.5, 93.4, 'w'], [17.8, 71.5, 93.4, 's'], [19.6, 72.0, 92.7, 's']]);
        const read = lt > 12.4 && lt < 16.7, look = lt > 16.7 && lt < 18.2;
        if (read) { reader('sec', sx.x, sx.z, 's', t); if (lt > 14.8) R.punch += 0.02 * hit(lt, 14.8, 4); }
        else person({ who: 'sec', x: sx.x, z: sx.z, dir: lt > 11.7 && lt < 12.4 ? 's' : look ? (Math.floor((lt - 16.7) * 1.6) % 2 ? 'e' : 'w') : lt < 18.2 ? 'w' : 's', t });
        // Tepedeki cilt kayar, memurun ayağının dibine düşer
        const G_ = [71.15, BH / 2, 93.95];
        if (lt > 10.2 && lt < 12.4) { const h = clamp((lt - 11.7) / 0.6), a = [70.57, 0.36 + 11.5 * BH, 93.57], p = [lerp(a[0], G_[0], slip), lerp(a[1], G_[1], slip * slip) + 0.25 * Math.sin(slip * Math.PI), lerp(a[2], G_[2], slip)]; book([lerp(p[0], sx.x, h), lerp(p[1], 0.62, h), lerp(p[2], 93.6, h)], qMix(qMix(qZ(-slip * 5), qY(0.35), slip ** 3), STAND, h), {}); if (slip >= 1 && h <= 0) vShadow(G_[0], G_[2], 0.25, 0.5); burst(lt, 10.75, G_[0], 0.05, G_[2], 10, PAPER, { v: 1.2, up: 0.8, size: 0.22, life: 0.5 }); }
        if (lt > 16.7) book([sx.x - (lt > 18.2 ? 0.26 : 0.2), 0.52, sx.z + 0.12], qMul(qZ(0.15), STAND), {});
        tell('DUR!', sx.x, 93.4, 5.2, 6.5, lt, C.sec);
        tell('O taşıdığınız ne?', sx.x, 93.4, 6.7, 8.2, lt, C.sec);
        tell('Tıbbi atık.', pos(0), 93.5, 8.3, 9.9, lt, C.dok1, 1.75);
        tell('...', sx.x, 93.4, 13.4, 15.0, lt, C.sec);
        tell('Buna el koyuyorum.', sx.x, 93.4, 17.0, 18.6, lt, C.sec);
        tell('Delil olarak.', sx.x, 93.4, 18.7, 20.0, lt, C.sec);
        tell('499 kaldı.', pos(1.3), 93.4, 20.8, 22.6, lt, C.dok3, 1.85);
        tell('Beni bu suça yazmayın.', pos(3.9), 93.4, 22.9, 25.2, lt, C.kur);
        hudList.push([lt < 11.9 ? 'YÜK: 500 CİLT' : 'YÜK: 499 CİLT', '#9ad1ff']);
      } },

    // 5 — DAĞ
    { id: 'dag', dur: 23.4, card: ['MEDBAY', 'DAĞ YÜKSELİYOR'], shots: [
      [0, 'medbay', [[0, 73.0, 0.6, 99.0, 6.4, 32, -5], [4.6, 73.0, 0.85, 99.0, 7.4, 30, 3]]],
      [4.6, 'medbay', [[0, 73.7, 0.8, 99.8, 4.8, 27, 4], [2.6, 73.7, 0.85, 99.8, 4.5, 26, 3]]],
      [7.2, 'medbay', [[0, 73.0, 1.0, 99.0, 8.4, 31, 5], [4.4, 73.0, 1.2, 99.0, 9.0, 27, -4]]],
      [11.6, 'medbay', [[0, 71.3, 0.85, 99.4, 4.8, 26, -5], [2.6, 71.4, 1.0, 99.4, 4.8, 24, -3]]],
      [14.2, 'medbay', [[0, 73.0, 1.4, 99.0, 9.6, 26, 0], [2.0, 71.3, 1.0, 99.6, 4.8, 24, -3], [3.0, 71.9, 1.7, 99.3, 5.6, 20, -2], [4.4, 73.0, 2.6, 98.7, 3.6, 18, 0]]],
      [18.6, 'medbay', [[0, 73.0, 1.4, 99.0, 9.4, 24, 5], [4.8, 73.0, 1.4, 99.0, 10.4, 26, -3]]],
    ], sfx: [[0.3, 'doorO', 0.4], ...[...Array(44)].map((_, i) => [1.6 + i * 0.305, ['drop1', 'drop2', 'page3', 'woodhit'][i % 4], 0.2 + (i % 3) * 0.05]), [16.4, 'throw', 0.6], [17.3, 'drop1', 0.5], [17.5, 'ping', 0.6], [19.0, 'honk', 0.5]],
      draw(lt, t, R) {
        let done = 0; const last = NB - 1;
        pile(() => { for (let i = 0; i < last; i++) {
          const e = buildT(i), d = lt - (e - 0.7); if (d < 0) break;
          const s = SLOT[i], k = clamp(d / 0.7), a = THROW[i % 3];
          if (k >= 1) { done++; book(s, s.slice(3), bk(i)); }
          else book([lerp(a[0], s[0], k), lerp(a[1], s[1], k) + Math.sin(k * Math.PI) * (0.55 + s[1] * 0.15), lerp(a[2], s[2], k)], qMix(qMul(qX(k * 8 + i), qY(k * 4)), s.slice(3), k ** 4), bk(i));
        } });
        if (done > 6) vFlat('blob', 71.4, 97.4, 74.6, 100.0, 0.04, { alpha: true, a: 0.7 });
        // Altın baskı zirveye
        const gs = SLOT[last], gk = clamp((lt - 16.4) / 0.95), gp = [71.3, 0.75, 99.95];
        if (lt > 15.2) { const p = lt < 16.4 ? gp : [lerp(gp[0], gs[0], gk), lerp(gp[1], gs[1], gk) + Math.sin(gk * Math.PI) * 1.1, lerp(gp[2], gs[2], gk)]; book(p, qMix(qMul(qX(gk * 12.566), STAND), gs.slice(3), gk ** 5), { k: 'cg', e: 0.32 }); vGlow(p[0], p[1], p[2], 0.55, [1, 0.85, 0.35], 0.4); if (gk >= 1) { glint(lt, 17.4, gs[0], gs[1] + 0.05, gs[2] + 0.2); burst(lt, 17.35, gs[0], gs[1], gs[2] + 0.1, 22, SPARK, { v: 2.4, e: 1.1, size: 0.3 }); R.flash = 0.25 * hit(lt, 17.35, 6); } }
        const act = lt > 1.2 && lt < 15, wave = (o) => act ? Math.max(0, Math.sin(lt * 9 + o)) * 0.05 : 0;
        const left = (n) => Math.ceil(n * (1 - clamp(lt / 15)));
        person({ who: 'dok1', x: 71.05 + wave(0), z: 99.85, dir: lt > 18.6 ? 's' : 'e', t });
        person({ who: 'dok3', x: 75.15 - wave(2), z: 99.85, dir: lt > 18.6 ? 's' : 'w', t });
        person({ who: 'kur', x: 70.6 + wave(4), z: 98.6, dir: 'e', t });
        if (lt < 15) { bookStack(70.55, 0, 100.2, left(16), 6); bookStack(75.75, 0, 100.1, left(18), 7); bookStack(76.2, 0, 99.8, left(13), 8); }
        person({ who: 'dok4', x: 74.0, z: 100.35, dir: lt < 18.6 ? 'n' : 's', item: 'clip', t });
        person({ who: 'dok2', x: 72.4, z: 100.4, dir: lt > 18.6 ? 's' : 'n', t });
        tell('Biraz sola.', 74.0, 100.35, 1.2, 2.9, lt, C.dok4);
        tell('Bu zemin yük taşır mı?', 75.15, 99.85, 4.7, 6.4, lt, C.dok3);
        tell('Ben doktorum, mimar değilim.', 74.0, 100.35, 6.5, 8.6, lt, C.dok4);
        tell('Hiçbir kütüphanede bu kadar raf yok.', 70.8, 98.6, 11.8, 14.2, lt, C.kur);
        tell('Ve... zirve.', 71.05, 99.85, 14.9, 16.3, lt, C.dok1);
        tell('Tıp tarihinin en büyük eseri.', 71.05, 99.85, 19.0, 21.0, lt, C.dok1);
        tell('Pulitzer garanti.', 72.4, 100.4, 21.1, 23.0, lt, C.dok2);
        hudList.push([`YIĞIN: ${done + (gk >= 1 ? 1 : 0)} CİLT`, gk >= 1 ? '#9dffb0' : '#ffd166']);
      } },

    // 6 — BAŞHEKİM
    { id: 'cmo', dur: 34.4, card: ['BAŞHEKİM', 'DENETİM'], shots: [
      [0, 'medbay', [[0, 76.2, 0.8, 99.2, 5.4, 28, 5], [2.2, 75.9, 0.82, 99.2, 4.4, 26, 3]]],
      [2.6, 'medbay', [[0, 73.6, 0.3, 99.2, 4.6, 16, 0], [2.7, 73.4, 2.2, 99.0, 5.6, 14, 0]]],
      [5.3, 'medbay', [[0, 75.9, 0.82, 99.4, 4.0, 25, 4], [1.6, 75.9, 0.84, 99.4, 3.7, 25, 3]]],
      [6.9, 'medbay', [[0, 71.6, 0.85, 99.8, 5.0, 27, -4], [2.3, 71.6, 0.85, 99.8, 4.6, 26, -3]]],
      [9.2, 'medbay', [[0, 76.3, 0.8, 99.1, 5.0, 27, 4], [4.2, 76.1, 0.82, 99.1, 4.4, 26, 2]]],
      [13.4, 'medbay', [[0, 73.8, 1.0, 99.4, 8.4, 28, 0], [2.0, 73.4, 0.95, 99.6, 7.4, 27, 2]]],
      [15.4, 'medbay', [[0, 74.6, 0.82, 99.9, 4.0, 25, -3], [1.9, 74.6, 0.84, 99.9, 3.5, 24, 0]]],
      [17.3, 'medbay', [[0, 75.9, 0.84, 99.9, 3.8, 25, 3], [1.7, 75.9, 0.86, 99.9, 3.2, 24, 1]]],
      [19.0, 'medbay', [[0, 75.2, 0.84, 99.9, 4.8, 26, 0], [4.4, 75.2, 0.84, 99.9, 4.4, 25, -4]]],
      [23.4, 'medbay', [[0, 74.8, 0.9, 100.0, 5.6, 27, 3], [1.8, 75.2, 0.9, 100.0, 4.4, 25, 2]]],
      [25.2, 'medbay', [[0, 74.9, 1.0, 99.8, 5.0, 25, 4], [1.2, 74.5, 1.3, 99.4, 6.8, 24, 0]]],
      [26.6, 'medbay', [[0, 75.0, 0.7, 99.9, 4.2, 26, 3], [2.0, 74.9, 0.55, 99.8, 3.4, 26, 1], [4.0, 74.8, 0.55, 99.8, 3.0, 26, 0]]],
      [30.8, 'medbay', [[0, 73.4, 1.3, 99.4, 7.6, 24, 0], [3.6, 73.4, 1.7, 99.2, 7.0, 20, 0]]],
    ], sfx: [[0.1, 'doorO', 0.5], [2.6, 'piano', 0.7], [9.0, 'doorO', 0.35], [13.5, 'tableslam', 0.6], [17.9, 'saw', 0.5], [22.05, 'page3', 0.6], [22.92, 'bonk', 0.8], [23.6, 'throw', 0.6], [24.1, 'saw', 0.7], [24.15, 'slice', 0.6], [26.05, 'woodhit', 0.6], [26.2, 'creak', 0.5], [29.4, 'page1', 0.6], [30.3, 'woodhit', 0.6], [31.2, 'creak', 0.8], [32.4, 'creak', 0.8], [32.9, 'heart', 0.6], [33.6, 'heart', 0.6]],
      moves: DUEL,
      draw(lt, t, R) {
        const pull = ss(29.2, 30.3, lt), bump = hit(lt, 26.05, 3) * Math.sin((lt - 26.05) * 14) * 0.16, sw = ss(30.6, 32, lt) * Math.sin((lt - 30.6) * 3.6) * 0.16 * (1 - ss(33.6, 34.4, lt));
        drawTower(NB, { skip: pull > 0 ? GAP : -1, wob: (lt > 26.05 ? bump : 0) + sw });
        const cp = glide(lt, [[0.2, 78.0, 98.9, 'w'], [2.0, 76.1, 99.4, 'w'], [17.2, 76.1, 99.4, 'w'], [17.6, 76.0, 99.95, 'w'], [26.8, 76.0, 99.95, 'w'], [27.8, 75.1, 99.75, 'w']]);
        const kp = glide(lt, [[15.2, 74.2, 100.5, 'e'], [15.9, 74.7, 100.05, 'e'], [18.8, 74.7, 100.05, 'e'], [19.3, 74.9, 99.95, 'e'], [26.6, 74.9, 99.95, 'e'], [27.3, 74.2, 100.5, 'e']]);
        const saw = lt > 17.7 && lt < 26.8, up = lt > 31;
        const P = fight(lt, {
          cmo: { who: 'cmo', x: cp.x, z: cp.z, dir: lt > 9.8 && lt < 13.3 ? 'n' : 'w', item: saw ? 'saw' : lt < 17 ? 'clip' : null, rest: saw ? 30 : 6, t, shake: lt > 2.2 && lt < 3.4 ? 0.02 : 0 },
          kur: { who: 'kur', x: kp.x, z: kp.z, dir: up ? 'n' : lt < 15.2 ? 'n' : 'e', item: lt > 18.9 && lt < 30.6 ? 'dosto' : null, rest: 10, lift: 0.1, t, shake: lt > 15.4 && lt < 17 ? 0.02 : 0 },
        }, DUEL, R);
        sheets(lt, 22.0, 75.4, 0.9, 100.0, 9); sheets(lt, 22.92, P.cmo.x, 1.15, 100.0, 7);
        if (lt > 22.95 && lt < 24) for (let i = 0; i < 4; i++) { const a = lt * 6 + i * 1.57; vBB('px', P.cmo.x + Math.cos(a) * 0.32, 100 + Math.sin(a) * 0.1, { y: 1.42, s: 0.6, tint: [1, 0.9, 0.3], e: 1.2 }); }
        glint(lt, 17.95, 75.75, 0.95, 100.0);
        // Defne son çareyi fırlatır: testere cildi havada ikiye böler
        const D0 = [72.55, 0.95, 100.45], HX = [75.55, 0.95, 100.05];
        if (lt < 23.5) { if (lt > 7) book([72.4, 0.55, 100.5], qMul(qY(Math.PI), STAND), {}); }
        else if (lt < 24.15) { const k = (lt - 23.5) / 0.65; book([lerp(D0[0], HX[0], k), lerp(D0[1], HX[1], k) + Math.sin(k * Math.PI) * 0.4, lerp(D0[2], HX[2], k)], qMul(qZ(-k * 9), STAND), {}); }
        else { const d = lt - 24.15; for (const m of [-1, 1]) { const y = HX[1] + 0.9 * d - 3.6 * d * d, g_ = y < 0.05, dd = g_ ? 0.66 : d; book([HX[0] + m * (0.08 + dd * 0.55), Math.max(BH / 2, y), HX[2] + 0.12 + dd * 0.35], g_ ? qY(m * 0.8 + 0.3) : qMul(qZ(-m * d * 7 - 9), STAND), { n: m < 0 ? 'ck_h0' : 'ck_h1' }); }
          fx('slash', lt, 24.12, HX[0], 0.95, 100.1, { s: 1.5, flip: true, fps: 14 }); sheets(lt, 24.15, HX[0], 0.95, 100.1, 12); const h = hit(lt, 24.15, 7); R.shake += 0.08 * h; R.punch += 0.07 * h; }
        if (lt > 26.0) { const h = hit(lt, 26.05, 6); R.shake += 0.08 * h; sheets(lt, 26.05, 74.3, 1.6, 99.6, 6); }
        // Hasta
        const hp = glide(lt, [[9.0, 78.2, 98.6, 'w'], [10.2, 77.0, 98.6, 'w']]);
        if (lt > 9) person({ who: 'hasta', x: hp.x, z: hp.z, dir: lt > 13.4 && lt < 15.3 ? 's' : 'w', t, shake: lt < 13 ? 0.008 : 0 });
        // Alttan çekilen kitap
        if (pull > 0) { const s = SLOT[GAP], a = ss(30.3, 30.7, lt); book([lerp(lerp(s[0], 74.75, pull), 74.92, a), lerp(s[1], 0.55, Math.max(0, pull * 2 - 1)), lerp(s[2], 99.9, pull)], qMix(s.slice(3), STAND, Math.max(0, pull * 2 - 1)), {}); }
        const nd = up ? 'n' : lt > 14.4 && lt < 15.6 ? 'e' : lt > 19 && lt < 30.8 ? 'e' : 'e';
        person({ who: 'dok1', x: 70.9, z: 99.7, dir: nd, t }); person({ who: 'dok3', x: 70.6, z: 98.6, dir: nd, t });
        person({ who: 'dok2', x: 71.75, z: 100.45, dir: nd, t }); person({ who: 'dok4', x: 73.2, z: 100.55, dir: nd, t });
        tell('...', 76.1, 99.4, 1.6, 2.6, lt, C.cmo);
        tell('Bu ne?', 76.1, 99.4, 5.4, 6.8, lt, C.cmo);
        tell('Kültür hizmeti, şefim.', 70.9, 99.7, 7.1, 9.1, lt, C.dok1);
        tell('Kolum kırıldı. Acil nerede?', 77.0, 98.6, 9.9, 11.7, lt, C.hasta);
        tell('Dağın arkasında.', 76.1, 99.4, 11.8, 13.3, lt, C.cmo);
        tell('KİM BASTI BUNU?', 76.1, 99.4, 13.6, 15.2, lt, C.cmo);
        tell('Ben sadece bastım!', P.kur.x, 100, 15.6, 17.2, lt, C.kur);
        tell('Delili kesip dosyalayacağım.', 76.0, 99.95, 17.4, 19.0, lt, C.cmo);
        tell('KİTABA DOKUNMA!', P.kur.x, 100, 19.3, 20.9, lt, C.kur);
        tell('BASKI TÜKENMESİN!', 71.75, 100.45, 23.3, 24.6, lt, C.dok2);
        tell('Yeter. Bir tane alıyorum.', P.cmo.x, 99.9, 26.8, 28.4, lt, C.cmo);
        tell('ALTTAN ÇEKMEYİN!', 73.2, 100.55, 28.5, 30.2, lt, C.dok4);
        tell('...Şefim.', 70.9, 99.7, 32.2, 34.0, lt, C.dok1);
        hudList.push(lt < 26 ? ['HASTA: ' + (lt > 9.9 ? 1 : 0), '#9ad1ff'] : ['DENGE: ' + (lt < 30.3 ? 'ŞÜPHELİ' : 'YOK'), lt < 30.3 ? '#ffd166' : '#ff5a4e']);
      } },

    // 7 — ÇIĞ
    { id: 'cig', dur: 27.0, card: ['MEDBAY', 'ÇIĞ'], shots: [
      [0, 'medbay', [[0, 73.4, 1.5, 99.2, 7.4, 18, 0], [1.6, 73.5, 1.6, 99.2, 8.0, 19, 0], [3.6, 73.6, 1.1, 99.3, 9.4, 25, 0]]],
      [3.9, 'medbay', [[0, 74.9, 0.9, 99.9, 4.8, 25, 4], [1.6, 74.9, 0.8, 99.9, 4.8, 27, 3]]],
      [5.5, 'medbay', [[0, 73.5, 0.7, 99.3, 8.6, 33, 0], [3.0, 73.5, 0.7, 99.3, 8.0, 35, -4]]],
      [8.5, 'medbay', [[0, 74.6, 0.25, 100.2, 3.4, 40, 5], [2.6, 72.4, 0.3, 100.2, 3.4, 40, -4]]],
      [11.1, 'medbay', [[0, 70.9, 0.8, 99.3, 5.0, 29, -4], [4.0, 71.4, 0.8, 99.6, 4.6, 28, -2]]],
      [15.1, 'medbay', [[0, 75.0, 0.85, 99.9, 4.0, 27, 3], [2.2, 75.0, 0.88, 99.9, 3.4, 25, 1], [8.0, 75.0, 0.88, 99.9, 2.3, 22, 0]]],
      [23.5, 'medbay', [[0, 73.4, 0.7, 99.4, 7.6, 32, 0], [3.5, 73.4, 0.7, 99.4, 8.4, 33, 0]]],
    ], sfx: [[0.2, 'creak', 0.9], [1.2, 'heart', 0.7], [2.0, 'boom', 0.45], ...[...Array(38)].map((_, i) => [2.4 + 4.2 * (i / 38) ** 1.3, ['drop1', 'drop2', 'woodhit', 'tableslam', 'page3', 'bonk'][Math.floor(hash(i, 3) * 6)], 0.5 * (1 - i / 60)]), [7.9, 'drop1', 0.4], [9.4, 'page1', 0.3], [18.0, 'page2', 0.6], [20.2, 'page1', 0.5]],
      draw(lt, t, R) {
        const T0 = 1.6, d = lt - T0, ts = d < 0 ? 0 : d < 1.2 ? d * 0.45 : 0.54 + (d - 1.2);    // devrilme anı ağır çekim
        if (d < 0) drawTower(NB, { skip: GAP, lean: ss(0, T0, lt) ** 1.4 });
        else drawPile(ts, new Set([GAP]));
        if (d > 0) {
          R.shake += 0.1 * ss(0.5, 1.3, d) * (1 - ss(2.0, 4.0, d)); R.flash = 0.12 * hit(d, 1.2, 5);
          smoke(lt, T0 + 1.0, T0 + 3.0, 73.3, 99.6, { n: 26, w: 5.5, s: 1.6, a: 0.34, rise: 0.8, life: 2.4, tint: [1.15, 1.08, 0.95] });
          for (const [x, z, t0] of [[73, 99.6, 1.2], [74.4, 99.8, 1.6], [71.8, 99.6, 1.9]]) sheets(lt, T0 + t0, x, 1.5, z, 10, { v: 2.2 });
        }
        const bonk = d > 1.6 && d < 3.6, sh = bonk ? 0.035 : 0, bur = d > 1.4;
        const D = (a) => d < 0.4 ? 'n' : lt < 10.9 ? 's' : a;
        person({ who: 'dok1', x: 70.9, z: 99.7, dir: D('e'), t, shake: sh }); person({ who: 'dok3', x: 70.6, z: 98.6, dir: D('s'), t, shake: sh });
        person({ who: 'dok2', x: 71.75, z: 100.45, dir: D('w'), t, shake: sh }); person({ who: 'dok4', x: 73.2, z: 100.55, dir: D('s'), t, shake: sh });
        person({ who: 'kur', x: 74.2, z: 100.5, dir: lt > 18 && lt < 23 ? 'e' : D('w'), t, shake: sh });
        person({ who: 'hasta', x: 77.0, z: 98.6, dir: lt < 10 ? 's' : 'w', t });
        if (lt > 17.8 && lt < 23.5) reader('cmo', 75.1, 99.75, 's', t, { y: 0.78 });
        else { person({ who: 'cmo', x: 75.1, z: 99.75, dir: lt < 0.8 ? 'w' : lt < 23.4 ? 's' : 'w', t, shake: sh }); if (lt < 17.8 || lt > 23.4) book([74.9, 0.62, 99.92], qMul(qZ(0.1), STAND), {}); }
        if (bur && lt < 10.9) for (let i = 0; i < 4; i++) { const a = lt * 6 + i * 1.57; vBB('px', 75.1 + Math.cos(a) * 0.32, 99.8 + Math.sin(a) * 0.1, { y: 1.42, s: 0.5, tint: [1, 0.9, 0.3], e: 1.2 }); }
        tell('...498 tane sağlam!', 70.6, 98.6, 11.2, 13.0, lt, C.dok3);
        tell('İkinci baskı?', 71.75, 100.45, 13.2, 14.9, lt, C.dok2);
        tell('Hepiniz kovuldunuz.', 75.1, 99.75, 15.4, 17.4, lt, C.cmo);
        tell('...', 75.1, 99.75, 19.0, 20.6, lt, C.cmo);
        tell('...Fena değilmiş.', 75.1, 99.75, 21.2, 23.4, lt, C.cmo);
        tell('Sekizinci bölümde ağlayacaksınız.', 71.75, 100.45, 24.0, 26.6, lt, C.dok2);
      } },

    // 8 — FİNAL
    { id: 'final', dur: 30.6, card: ['MEDBAY · BİR SAAT SONRA', 'OKUMA SAATİ'], shots: [
      [0, 'medbay', [[0, 73.6, 0.7, 99.4, 8.6, 33, -5], [4.0, 73.4, 0.7, 99.5, 7.6, 32, 0]]],
      [4.0, 'medbay', [[0, 71.6, 0.75, 99.9, 4.8, 29, -4], [2.6, 72.4, 0.75, 100.0, 4.8, 29, 0]]],
      [6.6, 'medbay', [[0, 76.2, 0.82, 99.2, 4.4, 27, 4], [4.4, 76.1, 0.84, 99.2, 3.9, 26, 2]]],
      [11.0, 'medbay', [[0, 75.4, 0.84, 99.9, 3.8, 26, 0], [3.4, 75.4, 0.86, 99.9, 3.3, 25, 0]]],
      [14.4, 'medbay', [[0, 76.2, 0.82, 99.0, 4.6, 27, 4], [2.2, 76.2, 0.84, 99.0, 4.0, 26, 2]]],
      [16.6, 'medbay', [[0, 73.6, 0.75, 99.4, 8.0, 32, 0], [1.8, 73.6, 0.75, 99.4, 7.8, 32, 0]]],
      [18.4, 'medbay', [[0, 74.4, 0.8, 100.2, 3.6, 26, -3], [2.6, 74.4, 0.8, 100.2, 3.2, 25, 0]]],
      [21.0, 'medbay', [[0, 73.6, 0.6, 99.4, 8.0, 34, 0], [5.0, 73.5, 0.4, 99.2, 13.5, 46, 4], [9.6, 73.5, 0.4, 99.2, 15.5, 50, 5]]],
    ], sfx: [[1.0, 'page1', 0.4], [2.4, 'page2', 0.35], [3.6, 'page3', 0.35], [5.4, 'page1', 0.35], [8.2, 'page2', 0.35], [11.0, 'twobeep', 0.45], [14.3, 'doorO', 0.45], [16.7, 'tableslam', 0.5], [19.0, 'page1', 0.35], [21.6, 'piano', 0.6], [24.4, 'page2', 0.3], [27.2, 'page1', 0.25]],
      radio: [[11.2, 13.0, 'TELSİZ · AI', 'Medbay, üç hasta bekliyor.', RADIO]],
      draw(lt, t, R) {
        R.amb = [0.42, 0.42, 0.48]; R.tint = [1.06, 0.99, 0.92];
        drawPile(99, new Set([GAP, ...Object.values(PICKS)]));
        const hush = lt > 16.5 && lt < 18.2, rd = (w, x, z, dir, o) => hush ? (person({ who: w, x, z, dir: x > 76 ? 'n' : 'e', t }), book([x + 0.2, 0.55, z + 0.12], qMul(qZ(-0.1), STAND), {})) : reader(w, x, z, dir, t, o);
        rd('dok1', 70.9, 99.7, 's', { y: 0.74 }); rd('dok3', 70.6, 98.6, 's', { y: 0.8 }); rd('dok2', 71.75, 100.45, 's', { y: 0.72 }); rd('dok4', 73.2, 100.55, 's', { y: 0.72 });
        rd('hasta', 77.0, 98.6, 's', { y: 0.76 }); rd('cmo', 75.1, 99.75, 's', { y: 0.78 }); rd('kur', 74.2, 100.5, 's', { y: 0.72 });
        const sp = glide(lt, [[14.3, 78.2, 98.9, 'w'], [15.1, 77.3, 99.45, 'w']]);
        if (lt > 14.3) { person({ who: 'sec', x: sp.x, z: sp.z, dir: 'w', t }); book([sp.x - 0.2, 0.62, sp.z + 0.1], qMul(qZ(0.12), STAND), {}); }
        tell('Kolun nasıl oldu?', 75.1, 99.75, 7.0, 8.5, lt, C.cmo);
        tell('Hangi kol? Şşt, sonu geliyor.', 77.0, 98.6, 8.7, 10.9, lt, C.hasta);
        tell('Bölüm bitsin, geliyoruz.', 75.1, 99.75, 13.0, 14.4, lt, C.cmo);
        tell('İkinci cilt çıktı mı?', sp.x, 99.45, 15.1, 16.6, lt, C.sec);
        tell('ŞŞŞT!', 73.6, 99.6, 16.7, 18.2, lt, '#ffffff', 1.7);
        tell('Dostoyevski beni affetsin.', 74.2, 100.5, 18.7, 20.9, lt, C.kur);
      } },
  ];
  { let a = 0; for (const s of SCENES) { s.t0 = a; a += s.dur; } }
  const CARDS = SCENES.map((s) => [s.t0 + 0.2, ...s.card]);
  const RADIOS = SCENES.flatMap((s) => (s.radio || []).map(([a, b, who, txt, col]) => [s.t0 + a, s.t0 + b, who, txt, col]));
  const TITLE_T = SCENES[7].t0 + 23.4;

  function buildScene(t) {
    vOp = []; vBk = []; vAl = []; sayList = []; hudList = [];
    const sc = SCENES.findLast((s) => t >= s.t0) || SCENES[0], lt = t - sc.t0;
    const sh = sc.shots.findLast((s) => lt >= s[0]) || sc.shots[0], cam = camAt(sh[2], lt - sh[0]);
    const R = { amb: [0.46, 0.48, 0.56], tint: [1, 1, 1], flash: 0, shake: 0, punch: 0, red: 0, lava: 0 };
    sc.draw(lt, t, R);
    const next = SCENES[SCENES.indexOf(sc) + 1], soft = sc.id !== 'cmo';      // başhekim → çığ: kesintisiz
    const fade = (sc.id === 'cig' ? 1 : ss(0, 0.35, lt)) * (next && soft ? 1 - ss(sc.dur - 0.3, sc.dur, lt) : 1) * (1 - ss(DUR - 1.8, DUR, t));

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
  const HIT = { slash: ['slice', 0.6], chop: ['slice', 0.7], stab: ['blood', 0.75], smash: ['bonk', 0.8], punch: ['punch1', 0.7], kick: ['genhit', 0.75] };
  const FX = SCENES.flatMap((s) => [
    ...s.sfx.map(([a, k, v]) => [s.t0 + a, k, v]),
    ...(s.moves || []).flatMap((m, i) => m.miss ? [[s.t0 + m.t - 0.08, 'slashmiss', 0.55]] : m.block ? [[s.t0 + m.t, 'parry', m.big ? 0.9 : 0.7], [s.t0 + m.t, 'clang', 0.35]]
      : [[s.t0 + m.t - 0.1, 'miss', 0.3], [s.t0 + m.t, m.kind === 'punch' ? 'punch1' : HIT[m.kind][0], HIT[m.kind][1]], ...(m.sparks ? [[s.t0 + m.t, 'spark', 0.7]] : [])]),
  ]);

  let trackPromise = null, trackBuf = null;
  // Müzik + efektler sahne sahne ayrı bağlamlarda paralel işlenir (tek parça 204 sn çok bekletiyor), sonra birleştirilir
  const SR = 44100, TAIL = 2.2;
  async function buildAudio() {
    const dc = new OfflineAudioContext(2, 1, SR);
    const dec = {}, norm = {};
    await Promise.all(Object.entries(KUR_ASSETS.snd || {}).map(async ([k, b64]) => {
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
    // Sahne atmosferine göre değişen müzik motifi
    for (let i = 0; i < DUR * 2; i++) {
      const t = i * BEAT - T0, lt = t;
      if (t < 0 || t >= sc.dur) continue;
      if ((sc.id === 'siparis' && lt > 7.9 && lt < 11.2) || (sc.id === 'koridor' && lt > 14 && lt < 20.8) || (sc.id === 'cmo' && (lt < 5.2 || lt > 28.4)) || (sc.id === 'cig' && lt < 15) || (sc.id === 'cig' && lt > 17.6 && lt < 21)) continue; // sessizlik: şaka nefes alsın
      const busy_ = sc.id === 'baski' && ((lt > 1.4 && lt < 5.2) || lt > 10.2) || sc.id === 'dag' || (sc.id === 'koridor' && (lt < 9 || lt > 24));
      const brawl = sc.id === 'cmo' && lt > 19 && lt < 26.4, smCrisis = busy_, malf = false, lava = false;
      if (brawl || smCrisis || malf) kick(t, malf ? 0.26 : 0.22);
      else if (i % 2 === 0) kick(t, 0.12);
      const roots = lava ? [33, 33, 34, 33] : (malf ? [36, 35, 36, 34] : [36, 36, 41, 43]);
      if (i % 2 === 0) bass(t, roots[(i >> 1) % roots.length], malf ? 0.24 : 0.18, 0.36);
      const notes = lava ? [57, 58, 60, 57, 55, 58, 57, 53] : (malf ? [60, 61, 60, 66, 60, 61, 63, 66] : [60, 63, 67, 65, 63, 62, 60, 67]);
      pluck(t, notes[i % notes.length], brawl ? 0.13 : (lava ? 0.09 : 0.11), 0.18);
    }
    for (const [at, k, v] of FX) {
      const t = at - T0;
      if (!dec[k] || t < 0 || t >= sc.dur) continue;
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
      const fBig = Math.max(26, Math.round(60 * u)), fSub = Math.max(13, Math.round(21 * u));
      g.lineJoin = 'round'; g.lineWidth = Math.max(4, 6 * u); g.strokeStyle = '#07070df2';
      g.font = `800 ${fBig}px Verdana,Geneva,sans-serif`;
      g.strokeText('CUCKOLD HİKAYESİ', W / 2, H * 0.43);
      g.fillStyle = '#a50f14'; g.fillText('CUCKOLD HİKAYESİ', W / 2, H * 0.43 + 4 * u);
      g.fillStyle = '#ffffff'; g.fillText('CUCKOLD HİKAYESİ', W / 2, H * 0.43);
      g.lineWidth = Math.max(3.5, 5 * u);
      g.font = `700 ${fSub}px Verdana,Geneva,sans-serif`;
      g.strokeText('500 baskı · 1 dağ · 0 tedavi', W / 2, H * 0.53);
      g.fillStyle = '#ffd86b'; g.fillText('500 baskı · 1 dağ · 0 tedavi', W / 2, H * 0.53);
      g.strokeText('İkinci cilt: Yakında', W / 2, H * 0.60);
      g.fillStyle = '#ffffff'; g.fillText('İkinci cilt: Yakında', W / 2, H * 0.60);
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
  let t = SCENES[5].t0 + 6.0, playing = false, started = false, muted = false, ac = null, vol = null, src = null, base = 0, clock = 0, busy = false;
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
  $('msg').textContent = "Gece vardiyasında sıkılan dört doktor, küratöre beş yüz ciltlik bir kitap bastırıp Medbay'in ortasına yığar.";
  $('start').disabled = false;
  draw();
  requestAnimationFrame(loop);
})();
