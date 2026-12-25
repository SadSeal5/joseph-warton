'use strict';
/* WebGL2 motoru: dokulu dörtgenler + kare ızgarasında gölge arayan nokta ışıklar + parlama (bloom).
   Karakterler dik duran kartlardır; derinliği gerçek derinlik tamponu çözer. */
const Engine = (cv, par) => {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  if (!gl) return null;

  /* ---- atlas: tüm sprite'lar tek dokuda, kenarları 2 px taşırılarak ---- */
  const AW = 1024, PAD = 2, AH = Object.values(SPR).reduce((a, s) => a + (s.w + 4) * (s.h + 4), 0) > 850000 ? 2048 : 1024;   // çok karakterli bölümde atlas uzar
  const col = new Uint8Array(AW * AH * 4), glow = new Uint8Array(AW * AH);
  let ax = 0, ay = 0, rowH = 0;
  for (const s of Object.values(SPR).sort((a, b) => b.h - a.h)) {
    const w = s.w + PAD * 2, h = s.h + PAD * 2;
    if (ax + w > AW) { ax = 0; ay += rowH; rowH = 0; }
    if (ay + h > AH) throw new Error('atlas doldu');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const sx = Math.min(s.w - 1, Math.max(0, x - PAD)), sy = Math.min(s.h - 1, Math.max(0, y - PAD));
      const i = sy * s.w + sx, o = (ay + y) * AW + ax + x, a = s.c[i * 4 + 3];
      for (let k = 0; k < 3; k++) col[o * 4 + k] = s.c[i * 4 + k] * a / 255;
      col[o * 4 + 3] = a; glow[o] = s.g[i];
    }
    s.ax = ax + PAD; s.ay = ay + PAD; ax += w; rowH = Math.max(rowH, h);
  }

  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = (v, f) => {
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f));
    ['aP', 'aUV', 'aN', 'aC', 'aE'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm); }
    return { p, u };
  };

  const ML = 22;
  const world = prog(`
    in vec3 aP; in vec2 aUV; in vec3 aN; in vec4 aC; in float aE; uniform mat4 uVP;
    out vec3 vP; out vec2 vUV; flat out vec3 vN; out vec4 vC; out float vE;
    void main(){ vP=aP; vUV=aUV; vN=aN; vC=aC; vE=aE; gl_Position=uVP*vec4(aP,1.); }`, `
    in vec3 vP; in vec2 vUV; flat in vec3 vN; in vec4 vC; in float vE; out vec4 o;
    uniform sampler2D uT, uG, uOcc; uniform vec3 uAmb; uniform int uN, uMode;
    uniform vec4 uL[${ML}]; uniform vec4 uLC[${ML}]; uniform vec3 uLD[${ML}];
    float occ(vec2 p){ return texelFetch(uOcc, ivec2(clamp(floor(p), vec2(0.), vec2(31.))), 0).r; }
    float ray(vec2 a, vec2 b){
      vec2 d=b-a; int n=int(clamp(ceil(length(d)*3.),1.,30.));
      for(int i=1;i<n;i++) if(occ(a+d*float(i)/float(n))>.5) return 0.;
      return 1.;
    }
    void main(){
      vec2 px=vUV, seam=floor(px+.5), w=max(fwidth(px),1e-4);
      vec2 uv=(seam+clamp((px-seam)/w,-.5,.5))/vec2(${AW}.,${AH}.);   // iri pikseller, yumuşak kenar
      vec4 t=texture(uT,uv); float g=texture(uG,uv).r;
      if(uMode==0 && t.a<.5) discard;
      if(t.a<.004) discard;
      vec3 alb=t.rgb/t.a*vC.rgb;
      if(uMode==2){ o=vec4(alb*vC.a*t.a, vC.a*t.a*vE); return; }
      vec3 P=(floor(vP*32.)+.5)/32.;                                    // ışık da 1/32 karelik piksellere oturur
      vec3 L=uAmb; bool bill=dot(vN,vN)<.1; bool top=vN.y>.5 && vP.y>.25;
      vec2 from=P.xz+vN.xz*.12;
      for(int i=0;i<uN;i++){
        vec3 d=uL[i].xyz-P; float r=uL[i].w, q=dot(d,d)/(r*r); if(q>=1.) continue;
        float a=(1.-q); a*=a; vec3 dn=normalize(d);
        a*= bill ? mix(.45,1.,smoothstep(-1.,.8,d.z)) : .3+.7*max(dot(vN,dn),0.);
        if(!bill && vN.y<.5 && dot(vN,dn)<-.05) continue;
        if(uLC[i].w>-1.5) a*=smoothstep(uLC[i].w,uLC[i].w+.16,dot(-dn,uLD[i]));
        if(a<.004) continue;
        if(!top){ vec2 pd=normalize(vec2(-d.z,d.x)+1e-4)*.14; a*=.5*(ray(from,uL[i].xz+pd)+ray(from,uL[i].xz-pd)); } else a*=.5;
        L+=uLC[i].rgb*a;
      }
      L=L/(1.+max(max(L.r,L.g),L.b)*.28);
      vec3 c=alb*(L+vE); c=mix(c,alb*1.12,g);
      if(uMode==1){ o=vec4(c,t.a*vC.a); return; }
      o=vec4(c,g*.75);
    }`);

  const FSV = 'out vec2 v; void main(){ v=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(v*2.-1.,0.,1.); }';
  const space = prog(FSV, `
    in vec2 v; out vec4 o; uniform vec2 uR, uOff; uniform float uTime;
    uniform sampler2D uS1, uS2, uS3, uPl;                             // oyunun kendi parallax katmanları
    vec4 lay(sampler2D t, vec2 q){ return texelFetch(t, ivec2(mod(floor(q),480.)), 0); }
    void main(){
      vec2 q=floor(vec2(v.x*300.*uR.x/uR.y,(1.-v.y)*300.)), d=vec2(uOff.x,-uOff.y);
      vec4 a=lay(uS1,q+d*3.+90.), b=lay(uS2,q+d*7.), c=lay(uS3,q+d*12.+200.);
      vec3 col=a.rgb*a.a*1.5+vec3(.012,.012,.03); float st=max(b.a*max(b.r,b.b),c.a*max(c.r,c.b));
      col+=(b.rgb*b.a*1.1+c.rgb*c.a*1.3)*(.8+.2*sin(uTime*2.+q.x*.7+q.y));
      vec2 p=q+floor(d*2.)-vec2(300.*uR.x/uR.y-330.,-120.); float g=min(st,1.)*.35;
      if(p.x>=0.&&p.y>=0.&&p.x<480.&&p.y<480.){ vec4 k=texelFetch(uPl,ivec2(p),0); col=mix(col,k.rgb,k.a); g=mix(g,.25*k.r,k.a); }
      o=vec4(col,g);
    }`);
  const blur = prog(FSV, `in vec2 v; out vec4 o; uniform sampler2D uT; uniform vec2 uD; uniform int uFirst;
    void main(){ if(uFirst==1){ vec4 s=vec4(0.); for(int y=0;y<2;y++)for(int x=0;x<2;x++){ vec4 t=texture(uT,v+(vec2(x,y)-.5)*uD); s.rgb+=t.rgb*t.a+max(t.rgb-.82,0.)*.5; } o=s*.25; return; }
      vec4 c=texture(uT,v)*.227; float w[4]=float[](.194,.121,.054,.016);
      for(int i=1;i<5;i++) c+=(texture(uT,v+uD*float(i))+texture(uT,v-uD*float(i)))*w[i-1]; o=c; }`);
  const comp = prog(FSV, `in vec2 v; out vec4 o; uniform sampler2D uT, uB, uB2; uniform float uFlash, uAb, uFade, uSat, uRed;
    void main(){ vec2 d=(v-.5)*uAb; vec3 c=vec3(texture(uT,v+d).r,texture(uT,v).g,texture(uT,v-d).b);
      c+=texture(uB,v).rgb*.85+texture(uB2,v).rgb*.8; vec2 q=v-.5; c*=1.-dot(q,q)*.75; float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,uSat); c=mix(c,vec3(l*1.25+.05,l*.16,l*.17),uRed); c=mix(c,vec3(1.,.93,.82),uFlash); o=vec4(c*uFade,1.); }`);

  /* ---- dokular ve hedefler ---- */
  const tex = (f) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, f); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; };
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const tCol = tex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, AW, AH, 0, gl.RGBA, gl.UNSIGNED_BYTE, col);
  const tGlow = tex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, AW, AH, 0, gl.RED, gl.UNSIGNED_BYTE, glow);
  const tPar = ['layer1', 'layer2', 'layer3', 'planet'].map((k) => { const t = tex(gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, par[k]); return t; });
  const tOcc = tex(gl.NEAREST);
  let W = 0, H = 0, T = null;
  const target = (w, h) => { const t = tex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
  function resize(w, h) {
    if (w === W && h === H) return;
    W = cv.width = w; H = cv.height = h;
    if (T) { for (const k of ['main', 'a', 'b', 'c', 'd']) { gl.deleteTexture(T[k].t); gl.deleteFramebuffer(T[k].f); } gl.deleteFramebuffer(T.ms); gl.deleteRenderbuffer(T.rc); gl.deleteRenderbuffer(T.rd); }
    T = { main: target(w, h), a: target(w >> 2, h >> 2), b: target(w >> 2, h >> 2), c: target(w >> 4, h >> 4), d: target(w >> 4, h >> 4), ms: gl.createFramebuffer(), rc: gl.createRenderbuffer(), rd: gl.createRenderbuffer() };
    const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.ms);
    gl.bindRenderbuffer(gl.RENDERBUFFER, T.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, T.rc);
    gl.bindRenderbuffer(gl.RENDERBUFFER, T.rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, T.rd);
  }

  /* ---- çizim listeleri ---- */
  const F = 14, lists = [0, 1, 2].map(() => ({ a: new Float32Array(F * 6 * 6000), n: 0 }));
  const vbo = gl.createBuffer(), vao = gl.createVertexArray(), empty = gl.createVertexArray();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  [[3, 0], [2, 3], [3, 5], [4, 8], [1, 12]].forEach(([s, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, F * 4, o * 4); });
  const ONE = [1, 1, 1], ORD = [0, 1, 2, 0, 2, 3];
  // p: sol-üst, sağ-üst, sağ-alt, sol-alt köşe; crop: sprite pikseli cinsinden [x0,y0,x1,y1]
  function quad(mode, name, p, o = {}) {
    const s = SPR[name]; if (!s) throw new Error('sprite yok: ' + name);
    const L = lists[mode]; if ((L.n + 6) * F > L.a.length) return;
    let [x0, y0, x1, y1] = o.crop || [0, 0, s.w, s.h]; if (o.flip) [x0, x1] = [x1, x0];
    const u = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], n = o.n || [0, 0, 0], c = o.tint || ONE, a = o.a ?? 1, e = o.e || 0;
    for (const k of ORD) { const i = L.n++ * F, P = p[k]; L.a[i] = P[0]; L.a[i + 1] = P[1]; L.a[i + 2] = P[2]; L.a[i + 3] = s.ax + u[k][0]; L.a[i + 4] = s.ay + u[k][1]; L.a[i + 5] = n[0]; L.a[i + 6] = n[1]; L.a[i + 7] = n[2]; L.a[i + 8] = c[0]; L.a[i + 9] = c[1]; L.a[i + 10] = c[2]; L.a[i + 11] = a; L.a[i + 12] = e; }
  }

  function camera({ x, y, z, dist, tilt, yaw, roll = 0 }, asp) {
    dist *= 1.378;                                                   // dar açı (22°): SS13'ün düz bakışına yakın, dikeyler az yatar
    const t = tilt * Math.PI / 180, w = yaw * Math.PI / 180, ct = Math.cos(t), st = Math.sin(t), cw = Math.cos(w), sw = Math.sin(w), cr = Math.cos(roll), sr = Math.sin(roll);
    const f = [-sw * ct, -st, -cw * ct], r0 = [cw, 0, -sw], u0 = [-sw * st, ct, -cw * st];
    const r = r0.map((v, i) => v * cr + u0[i] * sr), u = u0.map((v, i) => v * cr - r0[i] * sr);
    const e = [x - f[0] * dist, y - f[1] * dist, z - f[2] * dist], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const k = 1 / Math.tan(11 * Math.PI / 180), n = 1, fr = 180, A = (fr + n) / (n - fr), B = 2 * fr * n / (n - fr);
    const X = [...r, -dot(r, e)], Y = [...u, -dot(u, e)], Z = [-f[0], -f[1], -f[2], dot(f, e)], m = new Float32Array(16);
    for (let c = 0; c < 4; c++) { m[c * 4] = X[c] * k / asp; m[c * 4 + 1] = Y[c] * k; m[c * 4 + 2] = Z[c] * A + (c === 3 ? B : 0); m[c * 4 + 3] = -Z[c]; }
    return m;
  }

  const bind = (u, t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); };
  const fs = (pr, dst, w, h, set) => { gl.useProgram(pr.p); gl.bindFramebuffer(gl.FRAMEBUFFER, dst); gl.viewport(0, 0, w, h); set(pr.u); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const occ = new Uint8Array(32 * 32);

  function render(S) {
    const vp = S.vp;
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    fs(space, T.ms, W, H, (u) => { gl.uniform2f(u.uR, W, H); gl.uniform2f(u.uOff, ...S.spaceOff); gl.uniform1f(u.uTime, S.t); ['uS1', 'uS2', 'uS3', 'uPl'].forEach((n, i) => bind(u[n], tPar[i], i)); });
    gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.useProgram(world.p); const u = world.u;
    gl.uniformMatrix4fv(u.uVP, false, vp); bind(u.uT, tCol, 0); bind(u.uG, tGlow, 1); bind(u.uOcc, tOcc, 2);
    for (let i = 0; i < 1024; i++) occ[i] = S.solid(i & 31, i >> 5) ? 255 : 0;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 32, 32, 0, gl.RED, gl.UNSIGNED_BYTE, occ);
    gl.uniform3fv(u.uAmb, S.amb);
    const ls = S.lights.filter((l) => l.i > .01).slice(0, ML), A = [], B = [], C = [];
    for (const l of ls) { A.push(l.x, l.y, l.z, l.r); B.push(l.c[0] * l.i, l.c[1] * l.i, l.c[2] * l.i, l.cone ?? -2); C.push(...(l.d || [0, 0, 1])); }
    gl.uniform1i(u.uN, ls.length); if (ls.length) { gl.uniform4fv(u.uL, A); gl.uniform4fv(u.uLC, B); gl.uniform3fv(u.uLD, C); }
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    lists.forEach((L, m) => {
      if (!L.n) return;
      gl.uniform1i(u.uMode, m); gl.bufferData(gl.ARRAY_BUFFER, L.a.subarray(0, L.n * F), gl.DYNAMIC_DRAW);
      if (m) { gl.enable(gl.BLEND); gl.depthMask(false); if (m === 1) gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE); }
      gl.drawArrays(gl.TRIANGLES, 0, L.n); L.n = 0;
    });
    gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.main.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    const pass = (s, d, dx, dy, first) => fs(blur, d.f, d.w, d.h, (q) => { bind(q.uT, s.t, 0); gl.uniform2f(q.uD, dx, dy); gl.uniform1i(q.uFirst, first ? 1 : 0); });
    pass(T.main, T.a, 2 / W, 2 / H, true); pass(T.a, T.b, 1 / T.a.w, 0); pass(T.b, T.a, 0, 1 / T.a.h);
    pass(T.a, T.c, 1 / T.a.w, 0); pass(T.c, T.d, 1 / T.c.w, 0); pass(T.d, T.c, 0, 1 / T.c.h);
    fs(comp, null, W, H, (q) => { bind(q.uT, T.main.t, 0); bind(q.uB, T.a.t, 1); bind(q.uB2, T.c.t, 2); gl.uniform1f(q.uFlash, S.flash); gl.uniform1f(q.uAb, S.ab); gl.uniform1f(q.uFade, S.fade); gl.uniform1f(q.uSat, S.sat ?? 1); gl.uniform1f(q.uRed, S.red ?? 0); });
  }
  return { gl, quad, render, resize, camera, get w() { return W; }, get h() { return H; } };
};
