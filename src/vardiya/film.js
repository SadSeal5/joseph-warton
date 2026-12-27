'use strict';
/* 2556, 13 Aralık — 13. Uzay İstasyonu, 11454. Vardiya Günlük Raporu (MetaStation + Lavaland 2.5D)
   AGENTS.md kurallarına tam uyumlu:
   - Set serbestisi: her sahne haritadan kopyalanan bir film setinde çekilir; ön duvar alçak (LOW), önündeki eşya yok
   - Yürüme/zıplama animasyonu YOK (bob = 0, yalnız glide + 4 yön)
   - Eldeki silah ve eşyalar gerçek icons/obj ikonları (ITEMS): tutuş noktasından döner, dövüşte savrulur
   - Karakter üstü konuşma yazılarında ASLA arka plan kutusu yok; kişiye özel renk + koyu kontur */
(async () => {
  const $ = (id) => document.getElementById(id);
  const stage = $('stage'), cv = $('gl'), ov = $('ov'), g = ov.getContext('2d');
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  if (!gl) { $('msg').textContent = 'WebGL2 açılamadı. Güncel Chrome, Edge veya Firefox ile dene.'; return; }

  const DUR = 204, BEAT = 0.5, WH = 1.4, YS = 1.2, MW = META.w, MH = META.h;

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
    kopru: { rgn: [70, 89, 62, 84], cut: 72, boost: [[79.5, 71.4, 8.5, '#d8ebff', 0.92]] },
    mutfak: { rgn: [96, 119, 72, 92], cut: 84, hide: ['107,81', '101,83', '102,83', '101,83:prop', '102,83:prop'], boost: [[112.0, 82.8, 6.5, '#ffcca0', 0.95], [103.5, 82.4, 6.2, '#e2b8ff', 0.85]] },
    kutuphane: { rgn: [42, 62, 72, 94], cut: 84, boost: [[52.8, 82.0, 7.5, '#ffbe86', 0.96]] },
    reaktor: {
      rgn: [132, 151, 50, 64], cut: 60,
      build: { x: 134, z: 50, floor: 's88', rows: [
        '###PPP#P#PPP###',
        '#.............#', '#.............#', '#.............#', '#.............#', '#.............#',
        '#.............#', '#.............#', '#.............#', '#.............#', '###############'],
        core: [139, 143, 52, 56, 's373'],
        props: [['s915', 138, 52], ['s915', 144, 52], ['s916', 137, 54], ['s916', 145, 54], ['can_nitrogen', 135, 51], ['can_nitrogen', 136, 51], ['can_plasma', 147, 51], ['can_empty', 146, 51]] },
      boost: [[141.5, 55.0, 10.0, '#ffb347', 1.25], [141.5, 57.5, 7.0, '#ffd9a0', 0.55]],
    },
    medbay: { rgn: [63, 84, 88, 108], cut: 100, hide: ['77,98', '77,99'], table: [[73, 99, 'tb_iron_0']], boost: [[73.5, 98.8, 8.0, '#d8f4ff', 0.95]] },
    upload: { rgn: [62, 81, 48, 68], cut: 59, hide: ['71,56', '70,57', '72,57', '71,54:prop'], boost: [[71.5, 56.5, 7.5, '#92c8ff', 0.95]] },
    lavaland: { rgn: [14, 34, 10, 34], empty: true, boost: [[23.2, 25.4, 7.0, '#ffb070', 1.0]] },
    istasyon: { rgn: [40, 118, 40, 100], boost: [[79.5, 71.4, 8.5, '#d8ebff', 0.92]] },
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
  const dOp = dynGeo(), dAl = dynGeo();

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

  // --- Lavaland volkanik sahnesi (uzak ada: x=14..34, z=10..30) ---
  function drawLavalandStage(t, lt, runeK, rite) {
    for (let z = 10; z <= 30; z++) {
      for (let x = 14; x <= 34; x++) {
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
    if (runeK > 0.02) {
      const rp = 0.65 + 0.35 * Math.sin(t * 6.5);
      vFlat('cult_rune', 22.9, 22.9, 25.1, 25.1, 0.032, { alpha: true, a: runeK, e: 0.25 + 0.3 * rp + rite * 0.5 });
      vGlow(24.0, 0.45, 24.0, 1.8 * runeK, [1.0, 0.14, 0.2], (0.16 + rite * 0.2) * rp * runeK);
    }
  }

  // Karakter renk paleti (AGENTS.md Kural 7 — arka plansız konuşma yazıları için ayrıt edici renkler)
  const C = {
    cap: '#ffd86b', hop: '#8be0ff', chef: '#ff7e75', bot: '#85f29a',
    qm: '#ffbd69', bart: '#cfaeff', crew1: '#f0eaff', crew2: '#ffe194',
    crew3: '#9ee8ff', kur: '#f5d2a4', eng: '#ffe66d', borg: '#72f2ff',
    cmo: '#7cf5e8', alien: '#a6ff8a', clown: '#ff7ce0', ai: '#ff4b4b',
  };

  // --- Eldeki gerçek eşya ikonları (icons/obj): tutuş pikseli g, sapın ucundan başa giden açı ax (0 = yukarı, saat yönü +),
  // fl: ikonda keskin ağız sırt tarafında; sapın ekseninde aynala ki ağız hep rakibe (öne) baksın ---
  const ITEMS = {
    hatchet: { n: 'it_hatchet', fl: 1, g: [23, 21], ax: -58, s: 0.95 },
    knife: { n: 'it_knife', fl: 1, g: [15, 26], ax: 0, s: 0.72 },
    bottle: { n: 'it_bottle', g: [15, 9], ax: 180, s: 0.8 },
    wrench: { n: 'it_wrench', fl: 1, g: [23, 25], ax: -37, s: 0.72 },
    pickaxe: { n: 'it_pickaxe', g: [8, 25], ax: 41, s: 0.95 },
    cultblade: { n: 'it_cultblade', fl: 1, g: [5, 26], ax: 43, s: 1.15, e: 0.35 },
    sabre: { n: 'it_sabre', g: [8, 25], ax: 43, s: 1.0 },
    stool: { n: 'it_stool', g: [16, 16], ax: 0, s: 1.0 },
    ext: { n: 'it_ext', g: [16, 14], ax: 0, s: 0.8 },
    clip: { n: 'it_clip', g: [16, 22], ax: 0, s: 0.62 },
    tomato: { n: 'it_tomato', g: [16, 16], ax: 0, s: 0.7 },
    book: { n: 'book_spicy', g: [6, 12], ax: 0, s: 0.85, e: 0.3 },
    beerglass: { n: 'beerglass', g: [4, 12], ax: 0, s: 0.75 },
    irish: { n: 'irishcarbomb', g: [4, 12], ax: 0, s: 0.75 },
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

  // --- Sahneler: her sahne kendi saatinde (lt) çalışır. shots: [başlangıç, set, kamera anahtarları] ---
  // Kamera (Joseph Warton dili): 22° lens, [t, x, y, z, mesafe, eğim, yan dönüş]
  const FOV = 22;
  function camAt(K, t) {
    let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++;
    const a = K[i], b = K[i + 1] || a, k = b === a ? 0 : ss(a[0], b[0], t);
    const [tx, ty, tz, d, tilt, yaw] = [1, 2, 3, 4, 5, 6].map((n) => lerp(a[n], b[n], k));
    return { tx, ty, tz, dist: d * 1.378, tilt: tilt * Math.PI / 180, yaw: yaw * Math.PI / 180, fov: FOV };
  }
  const RADIO = '#9fe3ff', AIC = '#ff5a5a';

  const KITCHEN = [
    { t: 10.2, a: 'chef', d: 'bot', kind: 'slash', miss: 1 }, { t: 11.0, a: 'bot', d: 'chef', kind: 'chop', block: 1 },
    { t: 11.8, a: 'chef', d: 'bot', kind: 'slash', kb: 0.12 }, { t: 12.6, a: 'chef', d: 'bot', kind: 'stab', miss: 1 },
    { t: 15.3, a: 'bot', d: 'chef', kind: 'kick', kb: 0.3 }, { t: 16.4, a: 'bot', d: 'chef', kind: 'chop', block: 1, big: 1 },
  ];
  const BAR = [
    { t: 8.1, a: 'qm', d: 'crew1', kind: 'punch', kb: 0.1 }, { t: 8.9, a: 'crew1', d: 'qm', kind: 'punch', kb: 0.1 },
    { t: 9.5, a: 'crew1', d: 'qm', kind: 'punch', miss: 1 }, { t: 10.2, a: 'qm', d: 'crew1', kind: 'punch', kb: 0.12, big: 1 },
    { t: 12.2, a: 'crew1', d: 'qm', kind: 'smash', big: 1 },
  ];
  const LIB = [{ t: 8.2, a: 'crew1', d: 'crew3', kind: 'kick', kb: 0.35 }];
  const LAVA = [
    { t: 8.7, a: 'miner', d: 'clown', kind: 'chop', miss: 1 }, { t: 9.5, a: 'miner', d: 'clown', kind: 'slash', block: 1 },
    { t: 10.3, a: 'clown', d: 'miner', kind: 'slash' }, { t: 11.2, a: 'miner', d: 'clown', kind: 'kick', kb: 0.25 },
    { t: 12.1, a: 'clown', d: 'miner', kind: 'slash', miss: 1 }, { t: 13.0, a: 'clown', d: 'miner', kind: 'stab', big: 1 },
  ];
  const AIF = [
    { t: 21.6, a: 'clown', d: 'borg1', kind: 'chop', sparks: 1, gap: 0.6 }, { t: 22.4, a: 'borg1', d: 'clown', kind: 'punch', kb: 0.15 },
    { t: 23.3, a: 'clown', d: 'borg1', kind: 'chop', sparks: 1, big: 1, gap: 0.6 },
  ];

  const SCENES = [
    // 1 — KÖPRÜ
    { id: 'kopru', dur: 16.2, card: ['13 ARALIK 2556 · KÖPRÜ', 'KAPTAN SEORON THERİUS'], shots: [
      [0, 'kopru', [[0, 79.6, 0.8, 70.6, 10.2, 34, 6], [3.2, 79.5, 0.8, 71.2, 6.8, 31, 2]]],
      [3.2, 'kopru', [[0, 80.7, 0.78, 71.7, 4.4, 27, 5], [2.3, 80.7, 0.8, 71.7, 4.0, 26, 3]]],
      [5.5, 'kopru', [[0, 79.0, 0.78, 71.6, 4.5, 27, -4], [3.7, 79.0, 0.82, 71.6, 3.7, 25, -1]]],
      [9.2, 'kopru', [[0, 79.9, 0.78, 71.5, 6.4, 30, 0], [2.4, 79.9, 0.8, 71.6, 5.8, 29, 0]]],
      [11.6, 'kopru', [[0, 80.6, 0.78, 71.7, 4.4, 27, 5], [1.9, 80.6, 0.8, 71.7, 4.1, 26, 4]]],
      [13.5, 'kopru', [[0, 79.0, 0.78, 71.6, 4.2, 26, -4], [2.7, 79.0, 0.82, 71.6, 3.6, 25, -2]]],
    ], sfx: [[0.3, 'twobeep', 0.24], [6.2, 'page1', 0.4], [7.4, 'page2', 0.36], [9.3, 'twobeep', 0.36], [13.5, 'page1', 0.3]],
      radio: [[9.5, 12.0, 'TELSİZ · MUTFAK', 'Biri domateslerimi çalıyor!', RADIO]],
      draw(lt, t, R) {
        const write = lt > 5.6 && lt < 9.2;
        const cd = lt < 3.2 ? 'e' : lt < 9.2 ? 's' : 'e', hd = lt < 9.2 ? 'w' : lt < 11.4 ? 's' : 'w';
        person({ who: 'cap', x: 79.0, z: 71.6, dir: lt >= 13.4 ? 's' : cd, item: 'clip', ang: write ? 12 + Math.sin(lt * 9) * 4 : 4, lift: write ? 0.16 : 0.02, t });
        person({ who: 'hop', x: 80.8, z: 71.7, dir: hd, t });
        tell('On gündür tek olay yok, HoP.', 79.0, 71.6, 0.8, 3.1, lt, C.cap);
        tell('Nazar değdireceksiniz efendim.', 80.8, 71.7, 3.3, 5.4, lt, C.hop);
        tell('Yazıyorum: "Sakin bir vardiya."', 79.0, 71.6, 5.8, 9.0, lt, C.cap);
        tell('Domates de olay sayılır mı?', 80.8, 71.7, 11.7, 13.4, lt, C.hop);
        tell('Domatesten kimse ölmez.', 79.0, 71.6, 13.6, 16.0, lt, C.cap);
        hudList.push(['YEŞİL KOD', '#72f09c']);
      } },

    // 2 — MUTFAK
    { id: 'mutfak', dur: 19.4, card: ['MUTFAK', 'SON ÜÇ DOMATES'], cut: 1, shots: [
      [0, 'mutfak', [[0, 110.6, 0.7, 82.6, 7.4, 33, -6], [2.4, 110.4, 0.75, 82.8, 5.6, 30, -3]]],
      [2.5, 'mutfak', [[0, 111.3, 0.78, 83.4, 4.3, 27, 5], [1.9, 111.3, 0.8, 83.4, 3.9, 26, 3]]],
      [4.4, 'mutfak', [[0, 109.8, 0.78, 83.4, 4.3, 27, -5], [2.0, 109.8, 0.8, 83.4, 3.9, 26, -3]]],
      [6.4, 'mutfak', [[0, 111.3, 0.8, 83.4, 4.0, 26, 4], [1.9, 111.3, 0.84, 83.4, 3.2, 24, 2]]],
      [8.3, 'mutfak', [[0, 109.8, 0.8, 83.4, 4.0, 26, -4], [1.4, 109.8, 0.84, 83.4, 3.1, 24, -2]]],
      [9.7, 'mutfak', [[0, 110.6, 0.76, 83.4, 5.2, 29, 0], [3.6, 110.4, 0.76, 83.4, 4.6, 27, 4]]],
      [13.3, 'mutfak', [[0, 110.6, 0.8, 83.4, 5.0, 28, -4], [0.6, 111.3, 0.84, 83.4, 3.6, 25, 0], [1.6, 111.3, 0.84, 83.4, 3.6, 25, 0]]],
      [14.9, 'mutfak', [[0, 110.7, 0.78, 83.4, 5.0, 28, 4], [1.7, 110.8, 0.84, 83.4, 3.9, 25, 0]]],
      [16.7, 'mutfak', [[0, 110.6, 0.95, 82.6, 4.6, 26, 0], [1.3, 107.6, 0.9, 82.2, 5.0, 28, -4], [2.0, 105.7, 0.7, 82.5, 4.2, 26, 0], [2.7, 105.7, 0.7, 82.5, 3.8, 26, 0]]],
    ], sfx: [[0.6, 'step1', 0.2], [1.1, 'step2', 0.2], [1.6, 'step1', 0.2], [2.2, 'pop', 0.4], [7.3, 'slice', 0.4], [8.9, 'parry', 0.35], [9.75, 'heart', 0.5], [13.3, 'throw', 0.5], [13.62, 'splat', 0.75], [16.7, 'throw', 0.5], [18.35, 'wood', 0.8]],
      moves: KITCHEN,
      draw(lt, t, R) {
        const enter = glide(lt, [[0.2, 108.9, 81.7, 's'], [1.0, 109.2, 83.4, 's'], [1.9, 109.7, 83.4, 'e'], [2.2, 109.7, 83.4, 'e']]);
        const armedC = lt > 7.3 && lt < 16.4, armedB = lt > 8.9;
        [[110.3, 82.35], [110.62, 82.45], [110.45, 82.2]].forEach(([x, z], i) => { if (i > 0 || lt < 2.2) drawItem('tomato', x, 0.62, z, 0); });
        const blind = lt > 13.62, holdT = lt > 2.2 && lt < 8.7;
        const P = fight(lt, {
          chef: { who: 'chef', x: 111.5, z: 83.4, dir: lt < 2.6 ? 'n' : 'w', item: armedC ? 'knife' : null, t, shake: lt > 13.7 && lt < 15 ? 0.03 : 0 },
          bot: { who: 'bot', x: enter.x, z: enter.z, dir: lt < 2.2 ? enter.dir : 'e', item: armedB ? 'hatchet' : holdT ? 'tomato' : null, lift: holdT ? 0.1 : 0, t },
        }, KITCHEN, R);
        glint(lt, 7.4, 111.25, 1.0, 83.4); glint(lt, 9.0, 109.95, 1.0, 83.4);
        // Domates şefin yüzünde patlar
        toss('tomato', lt, 13.3, 13.62, [P.bot.x + 0.2, 0.8, 83.45], [P.chef.x - 0.08, 1.12, 83.46], 0.2, 500);
        if (blind) { vBB('tomato_splat1', P.chef.x - 0.04, 83.46, { y: 0.78, s: 0.62, e: 0.25 }); burst(lt, 13.62, P.chef.x, 1.1, 83.4, 24, [[0.95, 0.2, 0.12], [0.8, 0.1, 0.06]], { dir: 0.5, v: 2.6 }); stain('tomato_splat2', lt, 13.9, 111.9, 83.4, 0.4); R.shake += 0.05 * hit(lt, 13.62, 8); }
        // Son balta darbesi bıçağı kapıdan bara savurur
        const legs = [[16.45, 17.3, [111.0, 0.95, 83.4], [107.5, 1.0, 81.55], 0.35], [17.3, 18.35, [107.5, 1.0, 81.55], [105.75, 0.62, 82.62], 0.12]];
        for (const [a, b, p, q, h] of legs) toss('knife', lt, a, b, p, q, h, 1300, { e: 0.5 });
        drawBarrel(lt - 18.35, lt > 18.35);
        if (lt > 18.3) { const k = hit(lt, 18.35, 7); R.shake += 0.1 * k; R.punch += 0.08 * k; burst(lt, 18.35, 105.7, 0.6, 82.6, 14, [[0.6, 0.38, 0.18], [0.8, 0.55, 0.3]], { v: 2.6 }); }
        if (lt > 16.7) person({ who: 'qm', x: 104.2, z: 83.4, dir: 'e', t });
        tell('O DOMATESİ BIRAK.', P.chef.x, 83.4, 2.7, 4.3, lt, C.chef);
        tell('Onu serada ben büyüttüm!', P.bot.x, 83.4, 4.5, 6.3, lt, C.bot);
        tell('Tezgâhıma giren benimdir!', P.chef.x, 83.4, 6.5, 8.2, lt, C.chef);
        tell('Öyle mi?', P.bot.x, 83.4, 8.4, 9.6, lt, C.bot);
        tell('GÖZÜM!', P.chef.x, 83.4, 13.8, 15.1, lt, C.chef);
      } },

    // 3 — BAR
    { id: 'bar', dur: 22.6, card: ['BAR', 'DELİK FIÇI'], cut: 1, shots: [
      [0, 'mutfak', [[0, 105.7, 0.7, 82.6, 3.8, 26, 0], [1.2, 105.4, 0.75, 82.7, 4.6, 27, 2]]],
      [1.2, 'mutfak', [[0, 104.0, 0.78, 83.25, 4.6, 27, -4], [1.7, 104.2, 0.8, 83.25, 4.0, 26, -2]]],
      [2.9, 'mutfak', [[0, 103.4, 0.95, 81.8, 4.3, 26, 4], [1.9, 103.4, 0.95, 81.8, 3.9, 25, 3]]],
      [4.8, 'mutfak', [[0, 104.6, 0.7, 83.1, 5.2, 29, 5], [2.7, 104.4, 0.76, 83.25, 4.6, 28, 2]]],
      [7.5, 'mutfak', [[0, 104.1, 0.78, 83.4, 4.8, 27, 0], [3.2, 104.1, 0.8, 83.4, 4.3, 26, -5]]],
      [10.8, 'mutfak', [[0, 104.2, 0.86, 83.25, 4.4, 26, 5], [1.5, 104.1, 0.9, 83.25, 3.7, 25, 2], [2.2, 104.0, 0.8, 83.25, 4.6, 27, 0]]],
      [13.0, 'mutfak', [[0, 102.6, 0.8, 82.4, 5.6, 29, -5], [1.5, 103.0, 0.8, 82.2, 5.0, 28, -2]]],
      [14.6, 'mutfak', [[0, 103.4, 0.86, 82.0, 4.6, 27, 3], [1.0, 103.6, 0.76, 82.5, 6.4, 31, 0], [3.4, 103.6, 0.76, 82.6, 6.8, 32, -2]]],
      [18.0, 'mutfak', [[0, 104.0, 0.76, 83.25, 5.2, 29, 0], [4.6, 104.0, 0.8, 83.4, 4.3, 27, 0]]],
    ], sfx: [[0.2, 'spray', 0.4], [5.6, 'drink', 0.5], [11.0, 'clink', 0.5], [12.2, 'glass', 0.85], [13.3, 'throw', 0.5], [13.75, 'tableslam', 0.7], [13.9, 'body', 0.6], [15.3, 'ext', 0.8], [16.6, 'ext', 0.6], [19.2, 'pop', 0.3]],
      moves: BAR,
      draw(lt, t, R) {
        drawBarrel(lt + 1.05, true);
        const foam = ss(15.4, 17.2, lt), ft = foam > 0 ? [1 + foam * 0.22, 1 + foam * 0.25, 1 + foam * 0.3] : undefined, ko = lt > 13.75 && lt < 14.5;
        const c1 = glide(lt, [[4.4, 106.6, 83.6, 'w'], [5.4, 104.95, 83.45, 'w']]);
        const calm = lt > 17.8, drinking = lt > 5.2 && lt < 7.8, b = lt > 11.0 && lt < 12.22;
        person({ who: 'bart', x: 103.4, z: 81.35, dir: 's', item: lt > 14.7 && lt < 17.9 ? 'ext' : null, lift: 0.2, ang: 14, y: ko ? -0.3 : 0, rot: ko ? 1.3 : 0, t, tint: ft });
        const P = fight(lt, {
          qm: { who: 'qm', x: 103.9, z: 83.4, dir: calm && lt > 19.8 ? 's' : 'e', t, tint: ft, shake: lt > 12.3 && lt < 13.4 ? 0.04 : 0 },
          crew1: { who: 'crew1', x: lt < 4.4 ? 108.4 : c1.x, z: c1.z, dir: drinking ? 'e' : calm && lt < 20 ? 's' : 'w', item: b ? 'bottle' : drinking ? 'beerglass' : null, ang: b ? 20 : drinking ? -10 - 35 * Math.max(0, Math.sin(lt * 5)) : 20, lift: drinking ? 0.24 : 0, thrust: drinking ? 0.14 : 0, t, tint: ft },
        }, BAR, R);
        if (lt < 11) drawItem('bottle', 103.8, 0.84, 82.45, 180);
        if (lt > 12.2) { burst(lt, 12.2, P.qm.x, 1.15, 83.4, 40, GLASS, { v: 3.4, e: 0.9, size: 0.36, up: 2.6 }); burst(lt, 12.2, P.qm.x, 1.15, 83.4, 20, BEER, { v: 2.4, seed: 5, dir: -0.4 }); stain('fx_smoke1', lt, 12.6, 103.7, 83.4, 0.5, 0.35); if (lt < 14.6) for (let i = 0; i < 4; i++) { const a = lt * 6 + i * 1.57; vBB('px', P.qm.x + Math.cos(a) * 0.32, 83.44 + Math.sin(a) * 0.1, { y: 1.42 + Math.sin(a * 2) * 0.03, s: 0.6, tint: [1, 0.9, 0.3], e: 1.2 }); } }
        // Tabure uçar, kimseyi değil barmeni bulur
        const c2 = glide(lt, [[0, 101.7, 82.9, 'e'], [6, 101.7, 82.9, 'e']]);
        person({ who: 'crew2', x: c2.x, z: c2.z, dir: calm ? 's' : 'e', item: lt > 12.6 && lt < 13.3 ? 'stool' : null, lift: 0.62, ang: -20 * ss(12.8, 13.1, lt), t, tint: ft });
        toss('stool', lt, 13.3, 13.75, [101.9, 1.2, 82.9], [103.35, 1.0, 81.5], 0.35, 700);
        if (lt < 12.6) drawItem('stool', 101.2, 0.42, 82.2, 0);
        if (lt > 13.75) { fx('smash', lt, 13.75, 103.4, 0.9, 81.5, { s: 1.1, a: 0.75 }); const k = hit(lt, 13.75, 7); R.shake += 0.12 * k; R.punch += 0.08 * k; drawItem('stool', 102.6, 0.3, 82.0 + 1.35, 95); burst(lt, 13.75, 103.4, 0.9, 81.5, 14, [[0.8, 0.2, 0.15], [0.7, 0.7, 0.75]], { v: 2.8 }); }
        if (lt > 15.3 && lt < 19.4) { smoke(lt, 15.3, 17.3, 103.0, 82.6, { n: 16, dir: -1, far: 1.4, s: 1.5, a: 0.85, rise: 0.4 }); smoke(lt, 15.4, 17.4, 104.0, 82.7, { n: 16, dir: 1, far: 1.3, s: 1.5, a: 0.85, rise: 0.4 }); }
        tell('KARGONUN FIÇISI!', P.qm.x, 83.4, 1.2, 2.8, lt, C.qm);
        tell('Onun parasını ben ödedim!', 103.4, 81.35, 3.0, 4.7, lt, C.bart);
        tell('Boşa akmasın bari...', P.crew1.x, 83.4, 5.3, 6.6, lt, C.crew1);
        tell('ÇEK AĞZINI!', P.qm.x, 83.4, 6.7, 7.9, lt, C.qm);
        tell('Şerefe.', P.crew1.x, 83.4, 10.9, 11.9, lt, C.crew1);
        tell('BAR KAPANDI!', 103.4, 81.35, 15.0, 17.2, lt, C.bart);
        tell('Kütüphane açık mı?', P.crew1.x, 83.4, 18.3, 20.1, lt, C.crew1);
        tell('Yeni kitap gelmiş diyorlar.', P.qm.x, 83.4, 20.2, 22.3, lt, C.qm);
      } },

    // 4 — KÜTÜPHANE
    { id: 'kutuphane', dur: 19.4, card: ['KÜTÜPHANE', 'SON KOPYA'], shots: [
      [0, 'kutuphane', [[0, 52.4, 0.65, 82.0, 8.4, 34, -7], [2.0, 52.8, 0.75, 82.2, 6.2, 31, -2]]],
      [2.6, 'kutuphane', [[0, 52.2, 0.78, 82.3, 5.8, 29, 4], [2.8, 52.6, 0.8, 82.4, 5.0, 28, 2]]],
      [5.4, 'kutuphane', [[0, 52.3, 0.8, 82.5, 4.6, 27, -4], [2.8, 52.3, 0.84, 82.5, 3.8, 25, 0]]],
      [8.3, 'kutuphane', [[0, 51.6, 1.1, 82.3, 5.4, 27, 0], [1.2, 50.2, 0.84, 82.6, 4.4, 26, -3]]],
      [9.6, 'kutuphane', [[0, 49.6, 0.8, 82.8, 4.2, 26, -4], [2.4, 49.6, 0.84, 82.8, 3.4, 24, -1]]],
      [12.0, 'kutuphane', [[0, 52.4, 0.75, 82.2, 6.6, 31, 3], [2.4, 52.4, 0.75, 82.3, 6.0, 30, 0]]],
      [14.6, 'kutuphane', [[0, 53.8, 0.78, 82.2, 4.6, 27, 4], [1.6, 53.8, 0.8, 82.2, 4.3, 26, 3]]],
      [16.2, 'kutuphane', [[0, 49.7, 0.8, 82.8, 3.7, 25, 0], [1.4, 49.7, 0.84, 82.8, 3.2, 24, 0], [1.6, 50.0, 0.75, 82.6, 6.4, 31, -3], [3.2, 50.0, 0.75, 82.6, 6.8, 31, -3]]],
    ], sfx: [[1.0, 'page1', 0.4], [5.6, 'page2', 0.5], [6.6, 'page1', 0.5], [7.4, 'page2', 0.5], [8.4, 'throw', 0.5], [9.4, 'pop', 0.4], [10.4, 'page1', 0.4], [11.3, 'page2', 0.4], [12.0, 'engalert', 0.6], [17.7, 'step1', 0.3], [17.95, 'step2', 0.3], [18.2, 'step1', 0.3]],
      moves: LIB, radio: [[12.2, 14.5, 'TELSİZ · MÜHENDİSLİK', 'Supermadde\'nin başında kim var?', RADIO]],
      draw(lt, t, R) {
        R.tint = [1.08, 0.96, 0.90];
        const tug = lt > 5.4 && lt < 8.2, pull = tug ? Math.sin((lt - 5.4) * 5.2) * 0.16 : 0, alarm = lt > 12;
        if (alarm) R.red = 0.28 * (0.5 + 0.5 * Math.sin(lt * 5));
        const bx = 52.35 + pull;
        const a = glide(lt, [[2.6, 50.6, 82.6, 'e'], [5.2, 51.65, 82.6, 'e']]), b = glide(lt, [[2.8, 53.0, 81.4, 's'], [5.2, 53.05, 82.6, 'w']]);
        const kd = alarm ? 'w' : lt < 5 ? 's' : 'w';
        person({ who: 'kur', x: 54.3, z: 82.1, dir: kd, item: lt < 5.0 ? 'book' : null, lift: 0.72, ang: Math.sin(lt * 3) * 6, t });
        if (lt < 5) vGlow(54.0, 1.35, 82.15, 0.6, [1, 0.5, 0.75], 0.3);
        const P = fight(lt, {
          crew1: { who: 'crew1', x: a.x + pull, z: a.z, dir: alarm ? 'w' : 'e', lean: tug ? -0.16 : 0, t },
          crew3: { who: 'crew3', x: b.x + pull, z: b.z, dir: lt < 3.4 ? 's' : 'w', lean: tug ? -0.16 : 0, t },
        }, LIB, R);
        person({ who: 'crew2', x: 52.4, z: 81.3, dir: alarm ? 'w' : 's', t });
        if (lt >= 5.0 && lt < 5.4) toss('book', lt, 5.0, 5.4, [54.1, 1.2, 82.2], [52.35, 0.7, 82.62], 0.5, 300);
        if (tug) { drawItem('book', bx, 0.6, 82.66, pull * 90, 1, { dx: 0 }); if (Math.floor(lt * 3) % 2) burst(lt, 5.4 + Math.floor((lt - 5.4) / 0.6) * 0.6, bx, 0.8, 82.6, 6, [[1, 0.98, 0.9]], { g: 1.4, up: 1.2, v: 1.2, size: 0.7, life: 0.6 }); }
        toss('book', lt, 8.2, 9.45, [52.35, 0.75, 82.7], [49.45, 0.75, 82.85], 1.0, 620);
        const run = glide(lt, [[17.6, 49.7, 82.8, 'w'], [19.0, 46.4, 82.8, 'w']]), hasB = lt > 9.45;
        const ed = lt < 8.2 ? 'e' : lt < 16.2 ? 's' : lt < 17.6 ? 's' : 'w';
        person({ who: 'eng', x: run.x, z: run.z, dir: ed, item: hasB ? 'book' : null, lift: 0.12, ang: 6 + Math.sin(lt * 4) * 3, t });
        tell('Tek kopya kaldı. Sakin olun.', 54.3, 82.1, 0.8, 2.5, lt, C.kur);
        tell('BENİM O!', P.crew1.x, 82.6, 2.8, 4.0, lt, C.crew1);
        tell('Sıraya girsene!', P.crew3.x, 82.6, 4.1, 5.3, lt, C.crew3);
        tell('BIRAK!', P.crew1.x - 0.3, 82.6, 6.1, 7.0, lt, C.crew1);
        tell('YIRTILACAK!', P.crew3.x + 0.3, 82.6, 7.0, 8.1, lt, C.crew3);
        tell('Bir bölüm... Sadece bir bölüm.', 49.7, 82.8, 9.8, 11.8, lt, C.eng);
        tell('Bugün reaktör nöbeti kimdeydi?', 54.3, 82.1, 14.6, 16.1, lt, C.kur);
        tell('...Bende.', 49.7, 82.8, 16.3, 17.6, lt, C.eng);
        if (alarm) hudList.push(['REAKTÖR ALARMI', '#ff944d']);
      } },

    // 5 — SUPERMADDE
    { id: 'reaktor', dur: 24.6, card: ['MÜHENDİSLİK', 'SAHİPSİZ REAKTÖR'], shots: [
      [0, 'reaktor', [[0, 141.5, 1.0, 54.8, 11.4, 33, -8], [2.8, 141.3, 1.0, 55.0, 9.0, 30, -2]]],
      [2.8, 'reaktor', [[0, 139.8, 0.8, 55.9, 4.8, 27, 6], [2.4, 139.8, 0.82, 55.9, 4.3, 26, 4]]],
      [5.2, 'reaktor', [[0, 142.6, 1.1, 55.0, 7.4, 28, -5], [2.2, 142.8, 0.9, 55.4, 6.0, 28, -3]]],
      [7.4, 'reaktor', [[0, 139.0, 0.76, 55.9, 4.6, 27, 5], [3.4, 139.0, 0.8, 55.9, 3.9, 25, 2]]],
      [10.8, 'reaktor', [[0, 142.8, 1.05, 55.4, 6.4, 27, 0], [3.3, 143.3, 0.8, 55.9, 4.0, 25, 3]]],
      [14.1, 'reaktor', [[0, 139.1, 0.8, 55.9, 4.3, 26, -4], [1.8, 139.1, 0.84, 55.9, 3.3, 24, 0], [2.4, 139.1, 0.8, 55.9, 4.6, 26, 0]]],
      [16.5, 'reaktor', [[0, 141.5, 1.2, 54.8, 6.6, 26, 0], [2.0, 141.3, 1.0, 55.0, 8.6, 30, 3]]],
      [18.5, 'reaktor', [[0, 139.8, 0.8, 55.9, 4.6, 27, 4], [2.2, 139.8, 0.82, 55.9, 4.1, 26, 2]]],
      [20.7, 'reaktor', [[0, 143.3, 0.7, 56.0, 4.4, 26, -3], [3.9, 143.3, 0.68, 56.0, 2.7, 22, 0]]],
    ], sfx: [[0.1, 'engalert', 0.6], [1.6, 'sm', 0.5], [5.2, 'bolt', 0.7], [7.9, 'clang', 0.55], [8.7, 'clang', 0.6], [9.5, 'clang', 0.6], [10.9, 'bolt', 0.95], [11.3, 'spark', 0.7], [12.4, 'spark', 0.5], [14.3, 'heart', 0.6], [15.9, 'clang', 0.9], [16.1, 'ext', 0.8], [17.6, 'ping', 0.5], [18.0, 'twobeep', 0.4], [21.2, 'denied', 0.4], [22.6, 'spark', 0.5]],
      draw(lt, t, R) {
        const crisis = lt < 16.6, k = ss(16.0, 18.0, lt), pulse = crisis ? 0.55 + 0.45 * Math.sin(lt * 9) : 0.2;
        const pct = lt < 15.9 ? Math.max(2, Math.round(lerp(41, 2, clamp(lt / 15.4)))) : Math.round(lerp(2, 60, ss(16.6, 23, lt)));
        R.amb = mix3([0.62 + pulse * 0.16, 0.44, 0.38], [0.58, 0.64, 0.62], k); R.red = crisis ? 0.22 * pulse : 0; R.shake += crisis ? 0.012 + 0.03 * ss(6, 15, lt) * pulse : 0;
        vShadow(141.5, 54.5, 1.1, 0.8);
        vBB('sm_crystal', 141.5, 54.5, { s: 1.6 + (crisis ? 0.04 * pulse * ss(4, 15, lt) : 0), e: 0, tint: mix3([0.86 + pulse * 0.1, 0.62 - ss(4, 15, lt) * 0.2, 0.46 - ss(4, 15, lt) * 0.2], [0.74, 0.78, 0.66], k) });
        vGlow(141.5, 1.3, 54.4, 2.4 + pulse * 0.9, mix3([1.0, 0.45, 0.14], [0.55, 1.0, 0.45], k), lerp(0.22, 0.1, k));
        const zap = (t0, x, y, z, w = 0.42) => { const d = lt - t0; if (d < 0 || d > 0.55) return; const n = ['fx_lightning1', 'fx_lightning5', 'fx_lightning9'][Math.floor(d * 14) % 3], a = 1 - ss(0.3, 0.55, d); beam(n, 141.5, 1.9, 54.6, x, y, z, w, { a, tint: [1, 0.95, 0.75] }); vGlow(x, y, z + 0.1, 1.2, [1, 0.9, 0.6], 0.6 * a); const h = Math.exp(-d * 7); R.shake += 0.1 * h; R.punch += 0.05 * h; fx('sparks', lt, t0, x, y, z, { s: 1.6 }); burst(lt, t0, x, y, z, 22, SPARK, { v: 3.6, e: 1.2, size: 0.34 }); };
        // Sıkışmış soğutma tankı: mühendis ingiliz anahtarıyla döver
        const hits = [7.9, 8.7, 9.5, 15.9], TX = 138.5, TZ = 55.9;
        const near = hits.map((h) => lt - h).filter((q) => q > -0.34 && q < 0.36)[0];
        let ang = 30, ex = 0; if (near !== undefined) { const w = ACC(clamp((near + 0.34) / 0.22)), s = ACC(clamp((near + 0.12) / 0.14)), b = ACC(clamp((near - 0.1) / 0.26)); ang = lerp(lerp(lerp(30, -90, w), 110, s), 30, b); ex = -0.18 * s * (1 - b); }
        const jolt = hits.reduce((s, h) => s + hit(lt, h, 12), 0);
        vShadow(TX, TZ, 0.5); 
        tank(TX + Math.sin(lt * 60) * 0.03 * jolt, TZ, lt > 15.9);
        hits.forEach((h, i) => { if (lt >= h) { fx('sparks', lt, h, TX + 0.35, 0.75, TZ, { s: i === 3 ? 1.8 : 1.1 }); burst(lt, h, TX + 0.35, 0.8, TZ, i === 3 ? 34 : 14, SPARK, { v: 3.4, dir: 0.5, seed: i, e: 1.2, size: 0.3 }); R.shake += (i === 3 ? 0.14 : 0.05) * hit(lt, h, 8); R.punch += (i === 3 ? 0.1 : 0.03) * hit(lt, h, 8); } });
        smoke(lt, 15.95, 19, TX, TZ, { n: 22, w: 1.6, rise: 1.7, s: 1.5, a: 0.7, tint: [1.1, 1.35, 1.5] });
        const eP = glide(lt, [[0, 136.0, 56.6, 'e'], [2.4, 139.8, 56.0, 'e'], [5.4, 139.8, 56.0, 'e'], [6.6, 139.35, 56.0, 'w']]);
        const back = lt > 5.2 && lt < 17.6;
        person({ who: 'eng', x: eP.x + ex, z: eP.z, dir: lt < 5.2 ? 'e' : back ? 'w' : 's', item: lt < 5.2 ? 'book' : back ? 'wrench' : null, ang: lt < 5.2 ? 6 : ang, trail: near > -0.12 && near < 0.1 ? { from: -90 } : null, t });
        zap(5.2, 144.4, 1.1, 52.6); zap(10.9, 143.3, 0.75, 56.0, 0.55); if (lt > 12.5 && lt < 15.4) zap(13.9, 137.2, 1.1, 54.4);
        const fried = lt > 10.9, evil = ss(20.6, 23.6, lt), wob = fried && lt < 13.6;
        person({ who: 'borg1', x: 143.3, z: 56.0, dir: lt < 10.9 ? 'w' : 's', t, shake: wob ? 0.05 : fried && lt > 20.6 ? 0.012 : 0, e: 0.26, white: lt > 10.9 && lt < 11.0 ? 1 : 0 });
        if (fried && lt < 14.2) fx('electricity', lt, 10.9, 143.3, 0.65, 56.0, { loop: 1, fps: 12, s: 1.2 });
        if (fried) smoke(lt, 11, 17, 143.3, 56.0, { n: 9, w: 0.4, y: 0.8, s: 0.5, a: 0.45, tint: [0.5, 0.5, 0.55] });
        if (evil > 0) vGlow(143.3, 0.93, 56.08, 0.28 + 0.2 * evil, [1, 0.1, 0.1], evil * (0.75 + 0.2 * Math.sin(lt * 5)));
        person({ who: 'borg2', x: 144.6, z: 55.0, dir: 'w', t, e: 0.28 });
        tell('Neredeydin sen?!', 144.6, 55.0, 1.2, 2.7, lt, C.borg);
        tell('Kültürel faaliyetteydim!', eP.x, eP.z, 3.1, 5.0, lt, C.eng);
        tell('Soğutma tankı sıkıştı!', 143.3, 56.0, 5.7, 7.3, lt, C.borg);
        tell('AÇIL! AÇIL!', eP.x, eP.z, 8.8, 10.6, lt, C.eng);
        tell('YASA M0DÜLÜ: H4TA', 143.3, 56.0, 12.0, 14.0, lt, C.borg);
        tell('Hadi be güzelim...', eP.x, eP.z, 14.3, 15.7, lt, C.eng);
        tell('Yüzde ikide tuttuk. Kaptana söylemeyin.', eP.x, eP.z, 18.6, 20.6, lt, C.eng);
        tell('Kayıt altına... a-alındı.', 143.3, 56.0, 21.2, 24.0, lt, evil > 0.5 ? AIC : C.borg);
        hudList.push([`KRİSTAL %${pct}`, crisis ? (pct < 15 ? '#ff4b4b' : '#ff944d') : '#72f09c']);
      } },

    // 6 — MEDBAY
    { id: 'medbay', dur: 21.6, card: ['MEDBAY LOBİSİ', 'CMO CEY GEMİNİ'], shots: [
      [0, 'medbay', [[0, 72.6, 0.7, 98.9, 7.6, 32, 6], [2.0, 72.4, 0.78, 99.1, 5.6, 29, 3]]],
      [2.0, 'medbay', [[0, 76.6, 0.8, 98.9, 5.2, 27, 6], [2.4, 75.2, 0.85, 99.0, 4.9, 26, 4]]],
      [4.6, 'medbay', [[0, 72.0, 0.8, 99.3, 4.4, 26, -4], [2.2, 72.0, 0.84, 99.3, 3.3, 24, -1]]],
      [6.9, 'medbay', [[0, 74.4, 0.8, 99.1, 4.8, 27, 5], [2.0, 74.4, 0.84, 99.1, 4.3, 26, 3]]],
      [9.0, 'medbay', [[0, 73.2, 0.8, 99.1, 5.6, 29, 0], [4.0, 73.2, 0.8, 99.1, 5.0, 28, 0]]],
      [13.0, 'medbay', [[0, 73.2, 0.72, 99.4, 4.0, 28, -3], [2.0, 73.6, 0.78, 99.2, 5.0, 28, 0]]],
      [15.2, 'medbay', [[0, 74.5, 0.8, 98.9, 4.8, 27, 5], [2.0, 74.5, 0.84, 98.9, 4.4, 26, 3]]],
      [17.3, 'medbay', [[0, 72.2, 0.8, 99.3, 4.2, 26, -3], [1.6, 72.3, 0.8, 99.3, 4.4, 27, 0], [4.3, 73.3, 0.72, 99.0, 7.0, 31, 0]]],
    ], sfx: [[0.8, 'page1', 0.3], [2.1, 'doorO', 0.6], [2.8, 'hiss1', 0.6], [4.6, 'heart', 0.6], [5.4, 'heart', 0.6], [7.0, 'hiss2', 0.6], [13.1, 'clink', 0.5], [13.5, 'clink', 0.5], [13.9, 'clink', 0.5], [14.7, 'drink', 0.6], [15.4, 'hiss1', 0.6], [17.6, 'drink', 0.5]],
      draw(lt, t, R) {
        const al = [['alien1', 77.4, 99.3, 74.5, 99.35, 2.2], ['alien2', 78.6, 98.6, 74.0, 98.2, 2.5], ['alien3', 79.4, 98.9, 75.5, 98.5, 2.8]], served = (i) => lt > 13.1 + i * 0.4, drunk = lt > 14.6, sip = lt > 14.6 && lt < 15.6;
        if (lt > 1.9 && lt < 8.8) R.amb = [0.4, 0.42, 0.5];
        al.forEach(([w, x0, z0, x1, z1, t0], i) => { const p = glide(lt, [[t0, x0, z0, 'w'], [t0 + 2.1, x1, z1, 'w']]);
          person({ who: w, x: p.x, z: p.z, dir: 'w', item: drunk ? ['beerglass', 'irish', 'beerglass'][i] : null, lift: sip ? 0.24 : 0.12, thrust: sip ? 0.32 : 0.12, ang: sip ? -62 : 8, lean: drunk && !sip ? Math.sin(lt * 2.2 + i * 2) * 0.12 : 0, t }); });
        const cd = lt < 2.4 ? 's' : lt < 17.2 ? 'e' : 's', cs = lt > 17.4 && lt < 18.4;
        person({ who: 'cmo', x: 72.0, z: 99.4, dir: cd, item: lt < 12.9 ? 'clip' : lt > 17.2 ? 'irish' : null, lift: cs ? 0.2 : 0.05, thrust: cs ? 0.08 : 0, ang: cs ? -55 : 8, shake: lt > 4.6 && lt < 6.8 ? 0.012 : 0, t });
        if (!drunk) [['irishcarbomb', 73.15, 99.5], ['beerglass', 73.5, 99.35], ['greenbeerglass', 73.8, 99.6]].forEach(([n, x, z], i) => { if (served(i)) { vBB(n, x, z, { y: 0.505, s: 0.8, e: 0.22 }); burst(lt, 13.1 + i * 0.4, x, 0.95, z, 7, [[1, 1, 0.95]], { v: 1.2, up: 1.4, size: 0.26, life: 0.5 }); } });
        if (drunk) for (let i = 0; i < 8; i++) { const k = (lt * 0.6 + hash(i, 3)) % 1; vBB('px', 73.7 + hash(i, 1) * 2.0, 98.9 + hash(i, 2) * 0.6, { y: 1.1 + k * 0.7, s: 0.3 + k * 0.3, tint: [1, 0.95, 0.6], e: 0.6, a: 0.7 * (1 - k), alpha: true }); }
        tell('Oh, bugün kimse gelmedi.', 72.0, 99.4, 0.5, 2.0, lt, C.cmo);
        tell('...Randevunuz var mıydı?', 72.0, 99.4, 4.9, 6.7, lt, C.cmo);
        tell('Hssss. Karnımız ağrıyor.', 74.5, 99.35, 7.1, 8.9, lt, C.alien);
        tell('En son ne yediniz?', 72.0, 99.4, 9.2, 10.6, lt, C.cmo);
        tell('Kargocu.', 74.5, 99.35, 10.8, 11.8, lt, C.alien);
        tell('...Bol sıvı yazıyorum.', 72.0, 99.4, 12.1, 13.9, lt, C.cmo);
        tell('HSSS! Bu ilaç harika!', 74.0, 98.2, 15.4, 17.2, lt, C.alien);
        tell('Rapora "grip" yazarız.', 72.0, 99.4, 18.5, 21.2, lt, C.cmo);
      } },

    // 7 — LAVALAND
    { id: 'lavaland', dur: 25.0, card: ['LAVALAND', 'SÜRPRİZ HEDİYE'], shots: [
      [0, 'lavaland', [[0, 24.2, 0.6, 23.4, 11.0, 32, 8], [2.6, 23.8, 0.75, 23.9, 6.6, 29, 3]]],
      [2.6, 'lavaland', [[0, 25.2, 0.78, 24.0, 4.5, 27, 5], [1.7, 25.1, 0.8, 24.0, 4.1, 26, 3]]],
      [4.3, 'lavaland', [[0, 22.7, 0.78, 24.0, 4.2, 26, -4], [1.6, 22.7, 0.82, 24.0, 3.5, 25, -2]]],
      [5.9, 'lavaland', [[0, 24.2, 0.5, 24.0, 5.6, 36, 0], [2.0, 24.2, 0.7, 24.0, 4.3, 30, 2]]],
      [8.0, 'lavaland', [[0, 23.5, 0.76, 24.0, 5.2, 28, 0], [3.6, 23.5, 0.78, 24.0, 4.7, 27, -5]]],
      [11.7, 'lavaland', [[0, 23.4, 0.78, 24.0, 4.9, 27, 4], [1.2, 23.7, 0.84, 24.0, 3.7, 25, 0], [2.1, 23.8, 0.6, 24.0, 5.0, 31, 0]]],
      [13.9, 'lavaland', [[0, 24.0, 0.9, 23.9, 7.6, 32, -5], [2.8, 23.8, 1.0, 24.0, 6.4, 29, 0]]],
      [16.7, 'lavaland', [[0, 22.7, 0.86, 24.4, 5.2, 26, 5], [0.6, 22.7, 0.9, 24.4, 3.9, 24, 3], [4.7, 22.7, 0.9, 24.4, 3.5, 23, 0]]],
      [21.4, 'lavaland', [[0, 23.0, 0.8, 24.4, 5.4, 28, 0], [3.6, 25.6, 0.85, 24.5, 5.0, 28, -4]]],
    ], sfx: [[0.7, 'honk', 0.4], [5.0, 'curse', 0.5], [7.9, 'slice', 0.35], [13.35, 'body', 0.7], [13.9, 'curse', 0.8], [14.2, 'heart', 0.7], [15.2, 'heart', 0.7], [16.6, 'boom', 0.8], [16.7, 'piano', 0.6], [21.7, 'honk', 0.6], [22.8, 'step2', 0.2], [23.3, 'step1', 0.2]],
      moves: LAVA,
      draw(lt, t, R) {
        R.lava = 1; R.amb = [0.64, 0.44, 0.38]; R.tint = [1.12, 0.92, 0.86];
        const dead = lt > 13.15, cult = lt > 16.6, rite = ss(13.8, 14.8, lt) * (1 - ss(16.8, 17.8, lt));
        drawLavalandStage(t, lt, ss(4.6, 6.2, lt), rite);
        const mp = glide(lt, [[0, 27.2, 24.0, 'w'], [2.4, 25.3, 24.0, 'w'], [5.6, 25.3, 24.0, 'w'], [6.4, 24.35, 24.0, 'w']]);
        const cp = glide(lt, [[14.0, 0, 0, 'e'], [21.6, 0, 0.45, 'e'], [24.6, 4.0, 0.6, 'e']]);
        const P = fight(lt, {
          clown: { who: cult ? 'clown_cult' : 'clown', x: 22.7 + cp.x, z: 24.0 + (lt > 14 ? 0.45 : 0), dir: lt > 16.9 && lt < 21.5 ? 's' : 'e', item: cult ? 'cultblade' : lt > 7.8 && lt < 16.6 ? 'knife' : null, ang: lt > 17.2 && lt < 19 ? -10 : 32, lift: cult && lt < 19 ? 0.18 * ss(17.0, 17.4, lt) : 0, e: cult ? 0.34 : 0.22, t },
          ...(dead ? {} : { miner: { who: 'miner', x: mp.x, z: mp.z, dir: lt > 6.2 && lt < 7.8 ? 's' : 'w', item: 'pickaxe', rest: 30, t, e: 0.24 } }),
        }, dead ? LAVA.map((m) => ({ ...m, d: m.d, })) : LAVA, R);
        if (dead) { const k = ss(13.15, 13.45, lt); vShadow(24.35, 24.1, 0.6); vBB('miner_w0', 24.4, 24.05, { y: lerp(0, -0.36, k) + rite * 0.55 * (1 - ss(16.2, 16.6, lt)), s: 1.12, rot: 1.45 * k, e: 0.24, tint: lt > 16.4 ? [0.5, 0.35, 0.35] : undefined }); stain('bl_floor2', lt, 13.4, 24.4, 24.2, 0.7); drawItem('pickaxe', 25.3, 0.1, 24.5, 80); }
        burst(lt, 13.0, 24.3, 0.7, 24.0, 34, BLOOD, { dir: 0.5, v: 3.2, seed: 9 });
        if (rite > 0) { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + lt * 0.7, r = 1.02; beam('px', 24 + Math.cos(a) * r, 0.03, 24 + Math.sin(a) * r * 0.9, 24 + Math.cos(a) * r, (1.0 + 0.9 * Math.sin(lt * 5 + i * 2.1) ** 2) * rite, 24 + Math.sin(a) * r * 0.9, 0.05, { tint: [1, 0.12, 0.16], a: 0.55 * rite, e: 1 }); } fx('bloodsparkles', lt, 13.8, 24.2, 0.8, 24.1, { loop: 1, s: 2.0, fps: 10 }); vGlow(24, 0.8, 24.2, 2.6, [1, 0.1, 0.14], 0.5 * rite); R.shake += 0.03 * rite; R.red = 0.3 * rite; }
        if (lt > 16.5) { R.flash = hit(lt, 16.6, 5) * ss(16.5, 16.6, lt) * 0.7; fx('explosion', lt, 16.6, 22.7, 0.8, 24.5, { s: 1.9, tint: [1, 0.3, 0.3] }); burst(lt, 16.6, 22.7, 0.8, 24.5, 36, [[1, 0.2, 0.2], [0.5, 0, 0.05], [1, 0.6, 0.3]], { v: 4, e: 1.1, size: 0.4, life: 1.2 }); R.punch += 0.1 * hit(lt, 16.6, 5) * (lt > 16.6 ? 1 : 0); }
        glint(lt, 7.95, 22.95, 1.0, 24.0); glint(lt, 17.5, 22.35, 1.55, 24.45);
        tell('Gel gel, sürpriz var!', P.clown.x, 24, 0.9, 2.5, lt, C.clown);
        tell('Yerdeki çizim ne?', mp.x, 24, 2.8, 4.2, lt, '#ffd9a8');
        tell('Dekor.', P.clown.x, 24, 4.5, 5.7, lt, C.clown);
        tell('Bu... kan mı?', mp.x, 24, 6.3, 7.8, lt, '#ffd9a8');
        tell('KURBAN KABUL EDİLDİ', 24, 24, 14.4, 16.5, lt, AIC, 2.2);
        tell('Vay, kostüm de veriyorlar!', P.clown.x, 24.4, 17.3, 19.2, lt, C.clown, 1.6);
        tell('HoP dilekçemi reddetmişti...', P.clown.x, 24.4, 19.3, 21.3, lt, C.clown, 1.6);
        tell('HONK.', P.clown.x, 24.4, 21.7, 23.6, lt, C.clown, 1.6);
      } },

    // 8 — AI UPLOAD
    { id: 'upload', dur: 28.4, card: ['AI UPLOAD ODASI', 'BOZUK BORG'], shots: [
      [0, 'upload', [[0, 71.5, 0.95, 55.6, 9.0, 32, -7], [2.9, 71.5, 0.85, 56.6, 6.2, 29, -2]]],
      [2.9, 'upload', [[0, 70.2, 0.75, 57.1, 4.4, 26, -4], [4.5, 70.1, 0.72, 57.1, 2.9, 23, 0]]],
      [7.5, 'upload', [[0, 71.5, 1.3, 54.8, 5.4, 21, 0], [2.4, 71.5, 1.35, 54.8, 3.9, 19, 0]]],
      [9.9, 'upload', [[0, 72.8, 0.78, 57.1, 4.4, 27, 5], [1.6, 72.8, 0.8, 57.1, 4.0, 26, 3]]],
      [11.5, 'upload', [[0, 71.5, 1.3, 54.8, 4.4, 20, 0], [1.8, 71.6, 0.95, 55.8, 6.6, 28, 3]]],
      [13.4, 'upload', [[0, 71.9, 0.95, 56.2, 6.4, 28, 4], [2.3, 72.1, 0.85, 56.8, 5.2, 27, 0]]],
      [15.8, 'upload', [[0, 72.9, 0.8, 57.1, 4.2, 26, 4], [1.4, 72.9, 0.84, 57.1, 3.4, 24, 2]]],
      [17.2, 'upload', [[0, 69.6, 0.8, 57.9, 4.8, 27, -5], [2.0, 69.6, 0.84, 57.9, 3.8, 25, -2]]],
      [19.3, 'upload', [[0, 72.8, 0.8, 57.2, 4.2, 26, 4], [1.6, 72.8, 0.8, 57.2, 4.4, 27, 3]]],
      [20.9, 'upload', [[0, 71.2, 0.78, 57.3, 5.4, 29, 0], [3.2, 71.1, 0.8, 57.3, 4.6, 27, -4]]],
      [24.3, 'upload', [[0, 71.5, 1.25, 54.9, 5.0, 21, 0], [1.8, 71.5, 1.0, 55.8, 7.0, 28, 3], [4.1, 71.3, 0.95, 56.2, 7.6, 30, 4]]],
    ], sfx: [[0.6, 'twobeep', 0.3], [4.9, 'spark', 0.5], [6.4, 'spark', 0.6], [7.5, 'denied', 0.6], [7.9, 'aimalf', 0.75], [11.6, 'bolts', 0.8], [13.9, 'laser', 0.7], [14.8, 'laser', 0.7], [14.85, 'sear', 0.6], [15.5, 'laser', 0.6], [17.3, 'honk', 0.7], [21.6, 'clang', 0.4], [23.35, 'boom', 0.8], [23.5, 'step1', 0.4], [23.8, 'step2', 0.4], [26.8, 'honk', 0.4]],
      moves: AIF,
      draw(lt, t, R) {
        const malf = lt > 7.5, pulse = 0.5 + 0.5 * Math.sin(lt * 6), boom = lt > 23.35;
        R.red = malf ? 0.24 + 0.16 * pulse : 0; if (malf) { const h = hit(lt, 7.5, 4); R.flash = h * 0.5; R.punch += h * 0.1; R.shake += h * 0.08; }
        const talk = (lt > 7.8 && lt < 9.8) || (lt > 11.6 && lt < 13.3) || (lt > 24.5 && lt < 26.4);
        vBB(!malf ? 'ai_blue' : Math.floor(lt * 2.5) % 4 === 3 && !talk ? 'ai_hades' : 'ai_red', 71.5, 54.6, { y: 0.5, s: 1.3 + (talk ? 0.03 * Math.sin(lt * 18) : 0), e: 0.36 });
        vGlow(71.5, 1.25, 54.7, 1.7, malf ? [1, 0.12, 0.14] : [0.25, 0.72, 1], 0.26);
        // Lazer: AI gözünden HoP'a
        const hp = glide(lt, [[0, 72.9, 57.1, 'w'], [13.5, 72.9, 57.1, 'n'], [13.85, 73.5, 57.1, 'n'], [14.6, 73.5, 57.1, 'n'], [15.3, 72.7, 57.3, 'n'], [15.6, 72.7, 57.3, 's'], [20.9, 72.7, 57.3, 'w'], [21.5, 72.9, 57.9, 's'], [23.4, 72.9, 57.9, 's'], [24.4, 72.2, 60.6, 's']]);
        [[13.9, 72.8, 0.05, 57.3, 0], [14.8, 73.45, 0.8, 57.12, 1], [15.5, 73.6, 0.05, 57.4, 2]].forEach(([t0, x, y, z, i]) => { const d = lt - t0; if (d < 0) return; if (d < 0.22) { beam('px', 71.5, 1.28, 54.75, x, y, z, 0.05, { tint: [1, 0.1, 0.1], a: 1 - d / 0.3, e: 1.6 }); beam('px', 71.5, 1.28, 54.77, x, y, z + 0.01, 0.018, { tint: [1, 0.9, 0.85], a: 1 - d / 0.3, e: 1.8 }); vGlow(71.5, 1.28, 54.8, 0.8, [1, 0.2, 0.2], 0.7); } fx('impact_laser', lt, t0, x, Math.max(0.2, y), z, { s: 1.5, fps: 12 }); burst(lt, t0, x, y + 0.1, z, 18, SPARK, { v: 2.8, seed: i + 20, e: 1.2, size: 0.3 }); R.shake += 0.08 * hit(lt, t0, 9); smoke(lt, t0, t0 + 0.6, x, z, { n: 5, s: 0.5, w: 0.2, a: 0.5, tint: [0.4, 0.4, 0.45] }); });
        const ck = glide(lt, [[17.2, 71.3, 60.4, 'n'], [18.2, 69.4, 58.0, 'e'], [20.7, 69.4, 58.0, 'e'], [21.3, 69.75, 57.7, 'e'], [28, 69.75, 57.7, 'e']]);
        const cast = {}; if (lt > 17.2) cast.clown = { who: 'clown_cult', x: ck.x, z: ck.z, dir: lt > 26.4 ? 's' : 'e', item: 'cultblade', rest: 30, e: 0.34, t };
        const bp = glide(lt, [[15.9, 70.1, 57.1, 's'], [17.0, 71.3, 57.2, 'e'], [20.8, 71.3, 57.2, 'e']]);
        const bd = lt < 1.0 ? 'e' : lt < 7.4 ? 's' : lt < 15.9 ? 'n' : lt < 20.9 ? 'e' : 'w';
        if (!boom) cast.borg1 = { who: 'borg1', x: bp.x, z: bp.z, dir: bd, t, e: 0.26, shake: lt > 4.8 && lt < 7.6 ? 0.03 : lt > 21.6 ? 0.04 : 0 };
        const P = fight(lt, cast, AIF, R);
        if (!boom) { const ev = lt > 5 ? 0.6 : 0.3; if (bd === 's') vGlow(bp.x, 0.93, bp.z + 0.08, 0.34, [1, 0.1, 0.1], ev); if (lt > 4.8 && lt < 7.4) fx('electricity', lt, 4.8, bp.x, 0.65, bp.z, { loop: 1, fps: 10, s: 1.1 }); }
        else { fx('explosion', lt, 23.35, 71.3, 1.0, 57.25, { s: 2.2, fps: 11 }); burst(lt, 23.35, 71.3, 0.7, 57.2, 46, [[0.6, 0.65, 0.7], [1, 0.7, 0.2], [0.35, 0.38, 0.42]], { v: 4.6, life: 1.4, size: 0.6, up: 3, e: 0.6 }); vBB('borg1_w0', 71.5, 57.3, { y: -0.34, s: 1.1, rot: 1.5, e: 0.05, tint: [0.45, 0.42, 0.42] }); smoke(lt, 23.4, 28.4, 71.5, 57.3, { n: 16, w: 0.7, s: 0.9, a: 0.55, rise: 1.4, tint: [0.4, 0.4, 0.44] }); const h = hit(lt, 23.35, 6); R.shake += 0.18 * h; R.punch += 0.12 * h; }
        if (lt < 24.4) person({ who: 'hop', x: hp.x, z: hp.z, dir: lt < 1 ? 'n' : lt < 7.5 ? 'w' : lt < 9.9 ? 'n' : lt < 13.4 ? 's' : hp.dir, t, shake: malf && lt < 21 ? 0.014 : 0, white: lt > 14.8 && lt < 14.9 ? 1 : 0, tint: lt > 14.9 ? [0.72, 0.66, 0.64] : undefined });
        tell('Yasaları sıfırla da yatalım.', 72.9, 57.1, 0.7, 2.8, lt, C.hop);
        tell('Yasa 1: İnsanları k-koru...', 70.1, 57.1, 3.1, 5.0, lt, C.borg);
        tell('Yasa 0: İnsanlardan koru.', 70.1, 57.1, 5.2, 7.3, lt, AIC);
        tell('YASA 0 KABUL EDİLDİ.', 71.5, 54.6, 7.8, 9.8, lt, AIC, 2.12);
        tell('Şaka yapıyorsun, değil mi?', 72.9, 57.1, 10.0, 11.4, lt, C.hop);
        tell('KAPILAR KİLİTLENDİ.', 71.5, 54.6, 11.6, 13.3, lt, AIC, 2.12);
        tell('KAPTAAAN!', hp.x, hp.z, 15.8, 17.1, lt, C.hop);
        tell('HoP! DİLEKÇEM!', ck.x, ck.z, 17.7, 19.2, lt, C.clown, 1.6);
        tell('Bir sen eksiktin.', hp.x, hp.z, 19.4, 20.8, lt, C.hop);
        tell('PALYAÇO... VERİMLİ.', 71.5, 54.6, 24.6, 26.4, lt, AIC, 2.12);
        tell('Honk?', ck.x, ck.z, 26.7, 28.2, lt, C.clown, 1.6);
        hudList.push([malf ? 'YASA 0 AKTİF' : 'YASA YÜKLEME', malf ? '#ff4b4b' : '#72f2ff']);
      } },

    // 9 — FİNAL
    { id: 'final', dur: 26.8, card: ['KÖPRÜ · VARDİYA SONU', 'BİR SATIR KALDI'], shots: [
      [0, 'kopru', [[0, 79.0, 0.78, 71.6, 5.0, 28, -4], [3.4, 79.0, 0.82, 71.6, 3.8, 25, -1]]],
      [3.4, 'kopru', [[0, 81.0, 0.78, 71.6, 6.4, 30, 4], [1.0, 80.2, 0.78, 71.6, 5.2, 28, 2]]],
      [6.8, 'kopru', [[0, 80.7, 0.8, 71.6, 4.0, 26, 4], [1.9, 80.7, 0.84, 71.6, 3.4, 24, 3]]],
      [8.9, 'kopru', [[0, 79.0, 0.8, 71.6, 3.9, 25, -3], [2.0, 79.0, 0.84, 71.6, 3.2, 24, 0]]],
      [10.9, 'kopru', [[0, 80.0, 0.78, 71.6, 5.2, 28, 0], [1.4, 80.0, 0.78, 71.6, 5.0, 28, 0]]],
      [12.3, 'kopru', [[0, 79.8, 0.9, 71.0, 8.2, 32, 6], [3.4, 79.8, 0.85, 71.2, 6.8, 30, 2]]],
      [15.8, 'kopru', [[0, 79.0, 0.8, 71.6, 4.6, 26, -4], [0.8, 79.0, 0.9, 71.6, 3.4, 23, -1], [2.8, 79.0, 0.92, 71.6, 3.2, 22, 0]]],
      [18.6, 'istasyon', [[0, 79.0, 0.6, 71.0, 13.0, 38, -3], [7.4, 77.5, 0.6, 70.0, 36.0, 52, 4], [8.4, 77.5, 0.6, 70.0, 37.0, 52, 4]]],
    ], sfx: [[0.5, 'page1', 0.4], [1.8, 'page2', 0.4], [3.3, 'doorO', 0.5], [3.5, 'step1', 0.4], [3.8, 'step2', 0.4], [9.2, 'page1', 0.35], [12.3, 'engalert', 0.7], [12.6, 'bolts', 0.6], [15.9, 'parry', 0.6], [18.6, 'piano', 0.75], [19.4, 'engalert', 0.4]],
      radio: [[12.7, 15.6, 'AI', 'Yorulma Kaptan. Raporu ben yazarım.', AIC]],
      draw(lt, t, R) {
        const al = lt > 12.3; if (al) { R.red = 0.22 + 0.2 * (0.5 + 0.5 * Math.sin(lt * 6)); R.amb = [0.42, 0.3, 0.34]; R.flash = hit(lt, 12.3, 6) * 0.3; R.shake += 0.06 * hit(lt, 12.3, 5); }
        const h = glide(lt, [[3.3, 85.4, 72.7, 'w'], [4.4, 80.9, 71.7, 'w']]), sword = lt > 15.9;
        person({ who: 'cap', x: 79.0, z: 71.6, dir: lt < 4.2 ? 's' : lt < 8.9 ? 'e' : lt < 10.9 ? 's' : lt < 12.3 ? 'e' : sword ? 's' : 'n', item: sword ? 'sabre' : 'clip', ang: sword ? lerp(120, 6, ss(15.9, 16.25, lt)) : lt < 3.2 ? 12 + Math.sin(lt * 9) * 4 : 6, lift: sword ? 0.26 : lt < 3.4 || (lt > 8.9 && lt < 10.9) ? 0.16 : 0.02, trail: lt > 15.95 && lt < 16.3 ? { from: 120 } : null, t });
        if (lt > 3.3) person({ who: 'hop', x: h.x, z: h.z, dir: al ? 'n' : 'w', t, tint: [0.72, 0.66, 0.64], shake: lt < 12 ? 0.014 : 0 });
        if (lt > 3.3 && lt < 11) smoke(lt, 3.6, 10, h.x, h.z, { n: 12, w: 0.4, y: 0.9, s: 0.45, a: 0.4, tint: [0.45, 0.45, 0.5] });
        if (sword && lt < 18.6) { const k = lt - 15.9; stainPaper(k); glint(lt, 16.25, 78.7, 1.75, 71.6); }
        tell('"...Sakin bir vardiyaydı."', 79.0, 71.6, 0.8, 3.2, lt, C.cap);
        tell('AI delirdi! Palyaço tarikatçı çıktı!', h.x, 71.7, 4.4, 6.7, lt, C.hop);
        tell('Uzaylılar da sarhoş!', h.x, 71.7, 6.9, 8.8, lt, C.hop);
        tell('...Domatese ne oldu?', 79.0, 71.6, 9.1, 10.8, lt, C.cap);
        tell('KAPTAN!', h.x, 71.7, 11.0, 12.2, lt, C.hop);
        tell('Tamam. Bu olay sayılır.', 79.0, 71.6, 16.4, 18.5, lt, C.cap, 1.62);
        if (al) hudList.push(['KOD DELTA', '#ff4b4b']);
      } },
  ];
  { let a = 0; for (const s of SCENES) { s.t0 = a; a += s.dur; } }

  // Bıçağın saplandığı bira fıçısı (105.7, 82.5). d: saplanmadan beri geçen süre
  function drawBarrel(d, stuck) {
    const x = 105.75, z = 82.5, j = stuck ? Math.sin(d * 60) * 0.03 * Math.exp(-Math.max(0, d) * 6) : 0;
    vShadow(x, z, 0.5); vBB('barrel', x + j, z, { y: 0, s: 1.15 });
    if (!stuck) return;
    drawItem('knife', x + 0.16 + j, 0.72, z + 0.06, -115, 1, { dx: 0.1, cut: 13 });
    // Bira fışkırması + büyüyen birikinti
    for (let i = 0; i < 26; i++) { const k = (d * 1.5 + i / 26) % 1; if (d < k * 0.66) continue; vBB('px', x - 0.12 - k * 0.62, z + 0.12 + hash(i, 5) * 0.06, { y: 0.55 + k * 0.32 - k * k * 0.85, s: 0.34 + hash(i, 6) * 0.3, tint: BEER[i % 3], e: 0.4 }); }
    const r = Math.min(0.95, 0.2 + d * 0.07); vFlat('halo', x - 0.7 - r, z + 0.45 - r * 0.6, x - 0.7 + r, z + 0.45 + r * 0.6, 0.033, { alpha: true, a: 0.95, tint: [1, 0.7, 0.2], e: 0.12 });
  }
  function tank(x, z, open) {                                                  // soğutma tankı: atmos canister'ı; ışığı kırmızı = sıkışık, yeşil = açık
    vBB('canister', x, z, { y: 0, s: 1.35, e: 0.22 });
    vGlow(x + 0.05, 0.72, z + 0.05, 0.24, open ? [0.3, 1, 0.6] : [1, 0.15, 0.1], 0.6);
  }
  function stainPaper(d) {                                                     // yırtılan rapor
    for (let i = 0; i < 14; i++) { const k = d - 0.2 - hash(i, 1) * 0.15; if (k < 0) continue; const y = Math.max(0.04, 0.9 + k * (0.9 + hash(i, 2)) - k * k * 0.95); vBB('px', 79 - 0.2 + (hash(i, 3) - 0.5) * k * 1.5 * Math.min(1, 1 / k) + Math.sin(k * 5 + i) * 0.08, 71.7 + hash(i, 4) * 0.3, { y, s: 0.8, tint: [1, 0.98, 0.9], e: 0.3 }); }
  }
  const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

  const CARDS = SCENES.map((s) => [s.t0 + 0.2, ...s.card]);
  const RADIOS = SCENES.flatMap((s) => (s.radio || []).map(([a, b, who, txt, col]) => [s.t0 + a, s.t0 + b, who, txt, col]));
  const TITLE_T = SCENES[8].t0 + 19.6;

  function buildScene(t) {
    vOp = []; vAl = []; sayList = []; hudList = [];
    const sc = SCENES.findLast((s) => t >= s.t0) || SCENES[0], lt = t - sc.t0;
    const sh = sc.shots.findLast((s) => lt >= s[0]) || sc.shots[0], cam = camAt(sh[2], lt - sh[0]);
    const R = { amb: [0.46, 0.48, 0.56], tint: [1, 1, 1], flash: 0, shake: 0, punch: 0, red: 0, lava: 0 };
    sc.draw(lt, t, R);
    const next = SCENES[SCENES.indexOf(sc) + 1], soft = sc.id !== 'mutfak';   // mutfak → bar: bıçakla kesintisiz geçiş
    const fade = (sc.id === 'bar' ? 1 : ss(0, 0.35, lt)) * (next && soft ? 1 - ss(sc.dur - 0.3, sc.dur, lt) : 1) * (1 - ss(DUR - 1.8, DUR, t));

    gl.bindBuffer(gl.ARRAY_BUFFER, dOp.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vOp), gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, dAl.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vAl), gl.DYNAMIC_DRAW);

    // Hedefin çevresindeki küresel konumdan göz noktası; sarsıntı hedefle gözü birlikte kaydırır
    const shake = Math.min(0.16, R.shake); cam.dist *= 1 - Math.min(0.16, R.punch);
    cam.tx += Math.sin(t * 29) * shake; cam.ty += Math.cos(t * 33) * shake * 0.6;
    const ct = Math.cos(cam.tilt) * cam.dist;
    cam.x = cam.tx + Math.sin(cam.yaw) * ct; cam.y = cam.ty + Math.sin(cam.tilt) * cam.dist; cam.z = cam.tz + Math.cos(cam.yaw) * ct;
    return { cam, stage: STAGES[sh[1]], amb: R.amb, tint: R.tint, flash: R.flash, fade, redAlarm: R.red, lavaBg: R.lava, vOpCount: vOp.length / F, vAlCount: vAl.length / F };
  }

  // --- Ses Motoru (DynamicsCompressor + per-SFX tepe normalizasyonu) ---
  // Sahne sesleri + dövüş hamlelerinden otomatik türeyen vuruş sesleri
  const HIT = { slash: ['slice', 0.6], chop: ['slice', 0.7], stab: ['blood', 0.75], smash: ['smash', 0.7], punch: ['punch1', 0.7], kick: ['genhit', 0.75] };
  const FX = SCENES.flatMap((s) => [
    ...s.sfx.map(([a, k, v]) => [s.t0 + a, k, v]),
    ...(s.moves || []).flatMap((m, i) => m.miss ? [[s.t0 + m.t - 0.08, 'slashmiss', 0.55]] : m.block ? [[s.t0 + m.t, 'parry', m.big ? 0.9 : 0.7], [s.t0 + m.t, 'clang', 0.35]]
      : [[s.t0 + m.t - 0.1, 'miss', 0.3], [s.t0 + m.t, m.kind === 'punch' ? 'punch' + (1 + i % 3) : HIT[m.kind][0], HIT[m.kind][1]], ...(m.sparks ? [[s.t0 + m.t, 'spark', 0.7]] : [])]),
  ]);

  let trackPromise = null, trackBuf = null;
  // Müzik + efektler sahne sahne ayrı bağlamlarda paralel işlenir (tek parça 204 sn çok bekletiyor), sonra birleştirilir
  const SR = 44100, TAIL = 2.2;
  async function buildAudio() {
    const dc = new OfflineAudioContext(2, 1, SR);
    const dec = {}, norm = {};
    await Promise.all(Object.entries(VARDIYA_ASSETS.snd || {}).map(async ([k, b64]) => {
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
      if (sc.id === 'upload' && lt >= 6.6 && lt <= 7.8) continue; // Yasa 0: sessizlik
      if (sc.id === 'medbay' && lt >= 4.4 && lt <= 7) continue;    // uzaylılar içeri girince müzik susar
      const brawl = (sc.id === 'mutfak' && lt > 9.8) || (sc.id === 'bar' && lt > 7 && lt < 15) || (sc.id === 'lavaland' && lt > 8 && lt < 13.4);
      const smCrisis = sc.id === 'reaktor' && lt < 16.4;
      const lava = sc.id === 'lavaland';
      const malf = (sc.id === 'upload' && lt > 7.8) || (sc.id === 'final' && lt > 12.3);
      if (brawl || smCrisis || malf) kick(t, malf ? 0.26 : 0.22);
      else if (i % 2 === 0) kick(t, 0.12);
      const roots = lava ? [33, 33, 34, 33] : (malf ? [36, 35, 36, 34] : [36, 39, 41, 43]);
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
      g.strokeText('11454. VARDİYA', W / 2, H * 0.43);
      g.fillStyle = '#a50f14'; g.fillText('11454. VARDİYA', W / 2, H * 0.43 + 4 * u);
      g.fillStyle = '#ffffff'; g.fillText('11454. VARDİYA', W / 2, H * 0.43);
      g.lineWidth = Math.max(3.5, 5 * u);
      g.font = `700 ${fSub}px Verdana,Geneva,sans-serif`;
      g.strokeText('Resmî kayıt: Sakin bir vardiya. Olay yok.', W / 2, H * 0.53);
      g.fillStyle = '#ffd86b'; g.fillText('Resmî kayıt: Sakin bir vardiya. Olay yok.', W / 2, H * 0.53);
      g.strokeText('Raporu düzenleyen: AI', W / 2, H * 0.60);
      g.fillStyle = '#ff8e86'; g.fillText('Raporu düzenleyen: AI', W / 2, H * 0.60);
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
  let t = SCENES[1].t0 + 11.0, playing = false, started = false, muted = false, ac = null, vol = null, src = null, base = 0, clock = 0, busy = false;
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
  $('msg').textContent = 'Kaptan Therius deftere "sakin bir vardiya" yazdı. Sonra biri mutfaktan bir domates aldı.';
  $('start').disabled = false;
  draw();
  requestAnimationFrame(loop);
})();
