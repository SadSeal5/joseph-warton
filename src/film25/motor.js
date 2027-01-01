'use strict';
/* 2.5D film motoru: src/kahve/film.js motorunun ortak hâli. Aynı vardiyada geçen üçleme (Asistanın Turu, Aynı Beş Dakika, Mekik Çağrıldı) bunu paylaşır.
   Kullanım: const M = await MOTOR25({ assets, SETS, ITEMS, dur }); ... return M.bitir(SCENES, { kapak, nota, kart })
   Kurallar aynıdır: haritadan kopyalanan film setleri, 22° lens, glide + 4 yön, 2B piksel eşyalar, konuşmada zemin yok.
   Pozlama: sete kis (genel parlaklık, 1 = eski) ve hale (ışık taşması, 1 = eski) yazılır; beyazlayan sahne böyle kısılır, renk ve ışık yönü değişmez.
   Hareketli kamera: draw içinde R.cam = { tx, ty, tz, dist, tilt, yaw, fov, roll } (açılar radyan) o karenin kamerasını ezer; sahneye sert: true yazılırsa kararmadan kesilir; kart, sahne noktasını ekrana çeviren yer(x, y, z) alır.
   Yönlü ışık (MOTOR25({ …, isik: true })): R.isik.push({ p: [x, y, z], hedef: [x, y, z], aci, yum, renk, guc, r, golge, huzme, yon }) — ayrıntı aşağıda, "Yönlü ışıklar" başlığında.
   Nokta bulutu (MOTOR25({ …, nokta: true })): const b = M.bulut(dizi) — nokta başına [x, y, z, an, parlaklık, tür, uzaklık]; draw içinde R.bulut = [b, …] yazılınca o ana dek gelmiş noktalar çizilir, yaşlandıkça söner. Örnek: src/lidar/film.js
   R.gri (0..1): siyah beyaz, sert karşıtlıklı kare. Örnek: src/nanites/film.js
   Yeni: build satırında boşluk (' ') zemin koymaz, arkasında uzay görünür; bitir(SCENES, { yazi }) filmi oynatıcının istediği biçimde döndürür. */
const MOTOR25 = async ({ assets: VARLIK, SETS, ITEMS, dur: DUR, isik: ISIK = false, duz: DUZ = 0, nokta: NOKTA = false }) => {
  const $ = (id) => document.getElementById(id);
  const cv = $('gl'), ov = $('ov'), g = ov.getContext('2d');
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  if (!gl) return null;

  const WH = 1.4, YS = 1.2, MW = META.w, MH = META.h;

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
    loadImg(VARLIK.sheet), loadImg(VARLIK.glow),
    loadImg(ASSETS.par.layer1), loadImg(ASSETS.par.layer2),
    loadImg(ASSETS.par.layer3), loadImg(ASSETS.par.planet),
  ]);
  const AW = atlasIm.width, AH = atlasIm.height, POS = ASSETS.pos;
  const VW = vAtlasIm.width, VH = vAtlasIm.height, VPOS = VARLIK.pos;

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
  /* --- Yönlü ışıklar (yalnız isik: true filmlerde derlenir; öbür filmlerin gölgelendiricisi değişmez) ---
     Her kare en çok 6 ışık, bunların 4'ü gölgeli:
       p      ışığın yeri [x, y, z]; hedef: baktığı nokta (yoksa her yöne yayılan ampul)
       aci    koninin yarım açısı (derece, en çok 80), yum: kenar yumuşaklığı 0..1
       renk   '#rrggbb', guc: şiddet, r: menzil (karo)
       golge  1: duvar, masa, eşya ve karakterler gölge düşürür (hedef ister); huzme: havada görünen ışık sütunu 0..1
       yon    1: paralel ışık (pencereden giren gün ışığı); p yalnız yönü verir, r aydınlanan karenin yarıçapıdır
     R.ufuk = [yan, yükseklik, ışık 0..1, 0]: uzay yerine Lavaland'ın gün batımı ufku (güneş, yanardağ, dağlar) çizilir; açılar radyandır, yan 0 kuzeydir. Örnek: src/kisisel/film.js.
     tavan: true olan setin arkasında uzay çizilmez, duvarın üstü karanlıktır (alttan bakan kamera için).
     Set tanımına yazılan isik: [...] her karede açıktır. R.harita: pişmiş zemin ışığının çarpanı, R.oz: sprite'ın kendi parlaklığının çarpanı (karanlık sahnede ikisi de kısılır).
     Sprite'lar düz levhadır; yüklenirken siluetten ve parlaklıktan kabartma çıkarılır (kabart), böylece ışık yüzün bir yanında kalır, arkadan gelen ışık kenarı çizer.
     duz    0..1 (MOTOR25({ …, duz: 0.9 }), sette duz, sahnede R.duz): karakter ve eşya oyundaki gibi düz piksel kalır; kabartma, kenar ışığı ve ışığın rengi üstünden kalkar, ışık zeminde ve duvarda oynar. R.taban: düz sprite'ın en düşük parlaklığı (0.42; karanlık sahnede 0.1–0.2). */
  const ISIK_VAR = !ISIK ? '' : `
    uniform sampler2D uNo; uniform highp sampler2DArrayShadow uGo;
    uniform vec3 uCam; uniform float uLmk, uOz, uDuz, uTab; uniform int uIsN;
    uniform vec4 uIsP[6], uIsY[6], uIsR[6], uIsA[6]; uniform mat4 uIsM[4];
    float golge(int k, vec3 P, float yum){
      vec4 q = uIsM[k] * vec4(P, 1.); vec3 s = q.xyz / q.w * .5 + .5;
      if (q.w <= 0. || s.x < 0. || s.y < 0. || s.x > 1. || s.y > 1. || s.z > 1.) return 1.;
      float v = 0., h = (.5 + yum * 3.) / 1024.;
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) v += texture(uGo, vec4(s.xy + vec2(x, y) * h, float(k), s.z));
      return v / 9.;
    }
    // Işığın noktaya vardığı güç (gölgesiz) ve yönü
    float ulas(int i, vec3 P, out vec3 L){
      if (uIsA[i].z > .5) { L = -uIsY[i].xyz; return 1.; }
      vec3 d = uIsP[i].xyz - P; float D = length(d); L = d / max(D, .001);
      float a = clamp(1. - D / uIsP[i].w, 0., 1.); a = a * a * (3. - 2. * a) / (1. + D * D * .12);
      if (uIsY[i].w > -1.5) a *= smoothstep(uIsY[i].w, uIsA[i].x, dot(-L, uIsY[i].xyz));
      return a;
    }`;
  const ISIK_KOD = !ISIK ? '' : `
      {
        vec3 d1 = dFdx(vP), d2 = dFdy(vP); vec2 u1 = dFdx(vUV), u2 = dFdy(vUV); float sg = sign(u1.x * u2.y - u2.x * u1.y);
        vec3 Tn = normalize((d1 * u2.y - d2 * u1.y) * sg + 1e-9), Bn = normalize((d2 * u1.x - d1 * u2.x) * sg + 1e-9), Nd = bill ? normalize(cross(Bn, Tn)) : normalize(vN), G = uCam - vP;
        if (bill && dot(Nd, G) < 0.) Nd = -Nd;
        vec4 nt = texelFetch(uNo, ivec2(floor(px)), 0) * 2. - 1.; vec2 ne = bill ? nt.xy : nt.zw; float nz = sqrt(max(0., 1. - dot(ne, ne)));
        vec3 N = normalize(Tn * ne.x + Bn * ne.y + Nd * nz), top = vec3(0.);
        float dz = bill ? uDuz : 0.; vec3 Pi = mix(P, vec3(vMer.x, .7, vMer.z), dz);
        for (int i = 0; i < uIsN; i++) {
          if (uIsA[i].z > .5 && !bill && Nd.y > .5 && P.y > 1.2) continue;     // paralel ışık duvarların üstünü boyamaz
          vec3 Li; float a = ulas(i, Pi, Li); if (a < .002) continue;
          float n = dot(N, Li), on = dot(Nd, Li), k = bill ? clamp((n + .18) / 1.18, 0., 1.) : max(0., n);
          if (bill) { vec3 yan = Tn * ne.x + Bn * ne.y; k += pow(1. - nz, 1.4) * max(0., dot(yan, Li) + .15) * smoothstep(.15, -.45, on) * 5.; k = mix(k, .62, dz); }     // arkadan gelen ışık kenarı çizer
          if (k < .002) continue;
          int g_ = int(uIsA[i].y); if (g_ >= 0) a *= mix(golge(g_, Pi + (bill ? Li * .42 : Nd * .03 + Li * .02), uIsA[i].w), 1., dz * .5);
          top += uIsR[i].rgb * a * k;
        }
        L += top;
        if (dz > 0.) { float pr = dot(L, vec3(.3, .59, .11)); L = mix(L, mix(vec3(pr), L, .3) * .5 + uTab, dz); }     // düz sprite: rengi ışığa değil kendine ait, parlaklığı dar aralıkta kalır
      }`;
  const world = prog(`
    in vec3 aP; in vec2 aUV; in vec3 aN; in vec4 aC; in float aE; in vec2 aBill;
    uniform mat4 uVP;
    uniform vec3 uCamRight;
    out vec3 vP; out vec2 vUV; flat out vec3 vN; out vec4 vC; out float vE;${ISIK ? ' out vec3 vMer;' : ''}
    void main(){
      vec3 pos = aP;${ISIK ? ' vMer = aP;' : ''}
      if (aBill.y > 0.01) pos += uCamRight * aBill.x;
      vP = pos; vUV = aUV; vN = aN; vC = aC; vE = aE;
      gl_Position = uVP * vec4(pos, 1.);
    }`, `
    in vec3 vP; in vec2 vUV; flat in vec3 vN; in vec4 vC; in float vE;${ISIK ? ' in vec3 vMer;' : ''}
    out vec4 o;
    uniform sampler2D uT, uG, uLM;
    uniform vec2 uAtlasSize, uMapSize;
    uniform vec3 uAmb, uTint;
    uniform float uKis;
    uniform int uMode;${ISIK_VAR}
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
      vec3 L = (uAmb + lm * ${ISIK ? '0.92 * uLmk' : '0.92'}) * dirShade;${ISIK_KOD}
      L = L / (1.0 + max(max(L.r, L.g), L.b) * 0.22);
      L *= uTint;
      // eşik 0,45'in biraz altında: e = 0,45 yazılan yüzeyde ara değer yuvarlaması pikselleri iki parlaklık arasında titretiyordu
      vec3 c = alb * (L + ${ISIK ? '(vE < .445 ? vE * uOz : vE)' : 'vE'});
      c = mix(c, alb * 1.22, g) * uKis;
      if (uMode == 1) { o = vec4(c, t.a * vC.a); return; }
      o = vec4(c, g * .82);
    }`);
  // Işığın gözünden derinlik; karakter levhası her zaman ışığa döner ki gölgesi incelmesin
  const derin = ISIK && prog(`
    in vec3 aP; in vec2 aUV; in vec3 aN; in vec4 aC; in float aE; in vec2 aBill;
    uniform mat4 uVP; uniform vec3 uCamRight, uG0; out vec2 vUV;
    void main(){
      vec3 pos = aP;
      if (aBill.y > 0.01) { vec2 d = aP.xz - uG0.xz; float l = length(d); pos += (l > .35 ? vec3(-d.y, 0., d.x) / l : uCamRight) * aBill.x; }
      vUV = aUV; gl_Position = uVP * vec4(pos, 1.);
    }`, `
    in vec2 vUV; uniform sampler2D uT; uniform vec2 uAtlasSize; out vec4 o;
    void main(){ if (texture(uT, (floor(vUV) + .5) / uAtlasSize).a < .5) discard; o = vec4(1.); }`);
  // Nokta bulutu: her noktanın geliş anı vardır; yeni nokta parlar, eskisi söner. Renk uzaklıktan gelir, tür 1 (canlı) kırmızıdır
  const noktaP = NOKTA && prog(`
    in vec3 aP; in vec2 aUV; in vec2 aN; uniform mat4 uVP; uniform float uZ, uBoy, uGuc; out vec3 vC; out float vP;
    void main(){
      float yas = uZ - aUV.x; if (yas < 0.) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 0.; return; }
      float par = exp(-yas * 4.5), tab = mix(.95, .26, smoothstep(2., 9., yas)), d = clamp(aN.y / 9., 0., 1.);
      vec3 c = d < .35 ? mix(vec3(.75, 1., .82), vec3(.1, .85, .95), d / .35) : mix(vec3(.1, .85, .95), vec3(.16, .26, .95), (d - .35) / .65); if (aN.x > .5) c = vec3(1., .24, .1);
      vC = c * (tab * min(aUV.y, 1.15) + par * .4) * uGuc; vP = par * .25 + aN.x * tab * .3;
      vec4 q = uVP * vec4(aP, 1.); gl_PointSize = clamp(uBoy / max(q.w, .2), uBoy * .13, uBoy * .85); q.z += min(yas, 20.) * .0004 * q.w; gl_Position = q;
    }`, 'in vec3 vC; in float vP; out vec4 o; void main(){ o = vec4(vC, vP * .8); }');
  const bulut = (d) => { const vao = gl.createVertexArray(), vbo = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); [[0, 3, 0], [1, 2, 12], [2, 2, 20]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 28, o); }); return { vao, n: d.length / 7 }; };
  const FSV = 'out vec2 v; void main(){ v=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(v*2.-1.,0.,1.); }';
  const space = prog(FSV, `
    in vec2 v; out vec4 o; uniform vec2 uR, uOff; uniform float uTime, uLavaBg;
    uniform sampler2D uS1, uS2, uS3, uPl; uniform mat4 uTers; uniform vec3 uGoz; uniform vec4 uGun;
    float hs(float n){ return fract(sin(n * 127.1) * 43758.5453); }
    float dg(float x){ float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(hs(i), hs(i + 1.), f); }
    // Lavaland ufku (R.ufuk): bakış yönünden çizilir, kamera dönünce güneş ve dağlar yerinde kalır. uGun: güneşin yanı, yüksekliği (radyan), günün ışığı 0..1, kül
    vec4 ufuk(){
      vec2 h = vec2(floor(v.x * 270. * uR.x / uR.y) + .5, floor(v.y * 270.) + .5) / vec2(270. * uR.x / uR.y, 270.);
      vec4 a = uTers * vec4(h * 2. - 1., .5, 1.); vec3 d = normalize(a.xyz / a.w - uGoz); float el = asin(d.y), az = atan(d.x, -d.z), k = uGun.z;
      float da = mod(az - uGun.x + 3.14159, 6.28318) - 3.14159, yak = exp(-da * da * .9), e = max(el, 0.);
      vec3 alt = mix(vec3(.34, .12, .2), vec3(1., .46, .14), yak), orta = mix(vec3(.2, .09, .22), vec3(.72, .2, .2), yak), ust = vec3(.09, .05, .17);
      vec3 c = mix(alt, orta, smoothstep(0., .22, e)); c = mix(c, ust, smoothstep(.14, .75, e)); c *= mix(.34, 1., k);
      float bd = floor(e * 46.), bl = dg(az * 3.2 + bd * 1.7 + uTime * .012) * .7 + dg(az * 9. - bd * .9) * .3, bu = smoothstep(.52, .78, bl) * smoothstep(.02, .1, e) * smoothstep(.62, .2, e);
      float r = length(vec2(da * cos(el), el - uGun.y)), is = .12;
      float gu = step(r, .15); c += vec3(1., .42, .12) * exp(-r * 4.2) * .55 * k;
      c = mix(c, vec3(1., .8, .42) * mix(.8, 1., k), gu); is = mix(is, .5, gu);
      c = mix(c, mix(vec3(.3, .1, .18), vec3(.95, .4, .2), yak * .7) * mix(.3, 1., k), bu * .62);
      float y1 = .035 + .075 * dg(az * 5. + 3.) + .03 * dg(az * 17.) + .012 * dg(az * 53.), vk = .2 - abs(da + .62) * .62; y1 = max(y1, min(vk, .165 + .008 * dg(az * 60.)));
      if (el < y1) { c = mix(vec3(.28, .1, .14), vec3(.5, .18, .14), yak) * mix(.35, 1., k); is = .04; float la = smoothstep(.016, .0, abs(da + .62 + .03 * sin(el * 46.)) ) * step(.02, el); c = mix(c, vec3(1., .34, .06), la * .9); is += la * .5; }
      float y2 = .012 + .05 * dg(az * 8. + 40.) + .022 * dg(az * 29.); if (el < y2) { c = mix(vec3(.1, .04, .06), vec3(.2, .07, .06), yak) * mix(.45, 1., k); is = .0; }
      return vec4(c, is);
    }
    vec4 lay(sampler2D t, vec2 q){ return texelFetch(t, ivec2(mod(floor(q),480.)), 0); }
    void main(){
      if (uLavaBg > 1.5) { o = ufuk(); return; }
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
  const comp = prog(FSV, `in vec2 v; out vec4 o; uniform sampler2D uT, uB, uB2; uniform float uFade, uFlash, uRedAlarm, uHale, uGri;${ISIK ? 'uniform sampler2D uHz;' : ''}
    void main(){ vec3 c=texture(uT,v).rgb + ${ISIK ? 'texture(uHz,v).rgb +' : ''} (texture(uB,v).rgb*.72 + texture(uB2,v).rgb*.58)*uHale;
      vec2 q=v-.5; float vig = 1.-dot(q,q)*(.44 + uRedAlarm*.25);
      c *= vig; c += vec3(uFlash*.36); c = mix(c, c + vec3(.32,.02,.03), uRedAlarm*.65);
      if (uGri > 0.) { float gr = dot(c, vec3(.3,.59,.11)); c = mix(c, vec3(clamp((gr-.3)*1.55+.34, 0., 1.)), uGri); }
      c *= uFade; o=vec4(c,1.); }`);

  // Havadaki ışık sütunu: göz ışını boyunca örneklenir, gölge haritası sütunu keser
  const huzme = ISIK && prog(FSV, `
    in vec2 v; out vec4 o; uniform sampler2D uD; uniform mat4 uTers; uniform float uZ;${ISIK_VAR}
    void main(){
      float d = texture(uD, v).r; vec4 q = uTers * vec4(v * 2. - 1., d * 2. - 1., 1.); vec3 son = q.xyz / q.w, y = son - uCam; float u = min(length(y), 40.); y = normalize(y);
      float t0 = max(0., u - 16.), h = (u - t0) / 28., j = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))); vec3 c = vec3(0.);
      for (int s = 0; s < 28; s++) {
        vec3 P = uCam + y * (t0 + (float(s) + j) * h); if (P.y > 4. || P.y < 0.) continue;
        float toz = .72 + .28 * sin(P.x * 3.1 + uZ * .35 + sin(P.y * 4.3 - uZ * .5) * 1.4) * sin(P.z * 2.7 - uZ * .22 + P.y * 2.1);
        for (int i = 0; i < uIsN; i++) if (uIsR[i].w > 0.) { vec3 L; float a = ulas(i, P, L); if (a < .003) continue; int g = int(uIsA[i].y); if (g >= 0) a *= golge(g, P, .1); c += uIsR[i].rgb * a * uIsR[i].w * h * toz; }
      }
      o = vec4(c * .16, 1.);
    }`);

  const mkTex = (f) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, f); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; };
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const tCol = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, atlasIm);
  const tVCol = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, vAtlasIm);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const tGlow = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, glowIm);
  const tVGlow = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, vGlowIm);
  const tPar = [par1, par2, par3, parPl].map((im) => { const t = mkTex(gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); return t; });

  /* Kabartma: siluetten şişirilmiş yükseklik + parlaklık ayrıntısı. rg: karakter ve eşya için (siluet + ayrıntı), ba: zemin ve duvar için (yalnız ayrıntı) */
  const kabart = (im, pos) => {
    const w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x2 = c.getContext('2d', { willReadFrequently: true }); x2.drawImage(im, 0, 0);
    const D = x2.getImageData(0, 0, w, h).data, o = new Uint8Array(w * h * 4).fill(128), SIS = 6;
    for (const k in pos) {
      const [X, Y, sw, sh_] = pos[k], N = (sw + 2) * (sh_ + 2), S = sw + 2, d = new Float32Array(N), A = new Float32Array(N), B = new Float32Array(N);
      for (let y = 0; y < sh_; y++) for (let x = 0; x < sw; x++) { const i = ((Y + y) * w + X + x) * 4, q = (y + 1) * S + x + 1; if (D[i + 3] > 127) { d[q] = 99; B[q] = (D[i] * 0.3 + D[i + 1] * 0.59 + D[i + 2] * 0.11) / 255; } }
      for (let q = S + 1; q < N; q++) if (d[q]) d[q] = Math.min(d[q], d[q - 1] + 1, d[q - S] + 1, d[q - S - 1] + 1.41, d[q - S + 1] + 1.41);
      for (let q = N - S - 2; q >= 0; q--) if (d[q]) d[q] = Math.min(d[q], d[q + 1] + 1, d[q + S] + 1, d[q + S + 1] + 1.41, d[q + S - 1] + 1.41);
      for (let q = 0; q < N; q++) { const u = 1 - Math.min(1, d[q] / SIS); A[q] = d[q] ? Math.sqrt(1 - u * u) * SIS * 0.9 : 0; }
      for (let y = 1; y <= sh_; y++) for (let x = 1; x <= sw; x++) {
        const q = y * S + x, i = ((Y + y - 1) * w + X + x - 1) * 4; if (!d[q]) continue;
        const f = (V, a, b, z) => { const l = d[a] || z ? V[a] : V[q], r = d[b] || z ? V[b] : V[q]; return (l - r) / 2; };
        const bx = f(B, q - 1, q + 1), by = f(B, q - S, q + S), nx = f(A, q - 1, q + 1, 1) + bx * 1.1, ny = f(A, q - S, q + S, 1) + by * 1.1, m = 1 / Math.hypot(nx, ny, 1), gx = bx * 1.5, gy = by * 1.5, m2 = 1 / Math.hypot(gx, gy, 1);
        o[i] = 128 + nx * m * 127; o[i + 1] = 128 + ny * m * 127; o[i + 2] = 128 + gx * m2 * 127; o[i + 3] = 128 + gy * m2 * 127;
      }
    }
    const t = mkTex(gl.NEAREST); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, o); return t;
  };
  const tNo = ISIK && kabart(atlasIm, POS), tVNo = ISIK && kabart(vAtlasIm, VPOS), GB = 1024;
  const tGo = ISIK && (() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.DEPTH_COMPONENT24, GB, GB, 4); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v); return t; })();
  const fGo = ISIK && [0, 1, 2, 3].map((k) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, tGo, 0, k); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); return f; });

  // --- statik MetaStation geometrisi ---
  const F = 15, ORD = [0, 1, 2, 0, 2, 3], ONE = [1, 1, 1];
  const UP = [0, 1, 0], SOUTH = [0, 0, 1], NORTH = [0, 0, -1], EAST = [1, 0, 0], WEST = [-1, 0, 0];
  const yokUyar = new Set(), yok = (n) => { if (!yokUyar.has(n)) { yokUyar.add(n); console.warn('sprite yok: ' + n); } };   // tools/kalite.mjs okur
  function pushTo(arr, posMap, name, p, o = {}) {
    const s = posMap[name]; if (!s) return yok(name);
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
  // ic: true → gerçek 3B iç mekân: duvarlar tavana (TAVAN) kadar çıkar, kapı ve pencere üstü kapanır, tavan döşenir; kesit yoktur, kamera odanın içinde durur
  // (duvara gelince yaklaşır ve açısını genişletir). R.cam.goz: true çarpışma sınamasını atlar (göz kamerası).
  // rgn: [x0, x1, z0, z1]. cut: bu z'den güneydeki duvarlar LOW yüksekliğine iner, eşya/kapı/lamba çizilmez.
  // hide: gizlenen kareler (masa + eşya). build: bölgeyi satır satır yeniden kurar (# duvar, P plazma cam, . zemin).
  // build.core zemini 'halı' yazılırsa oyunun halısı kenar ve köşe parçalarıyla serilir; build.alan: [[x0, x1, z0, z1, zemin], …] başka zeminli ek alanlar.
  const LOW = 0.3, TAVAN = 1.95;
  const SPRI = (n) => META.spr.indexOf(n);
  const hali = (x, z, [x0, x1, z0, z1]) => { const n = z > z0, s = z < z1, e = x < x1, w = x > x0; return 'carpet_' + (n + 2 * s + 4 * e + 8 * w + 16 * (n && e) + 32 * (s && e) + 64 * (s && w) + 128 * (n && w)); };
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
    for (const [x, z, sn, komsu] of set.table || []) M.tables.push([x, z, SPRI(sn), komsu || 0, 0]);   // komsu: bitişik masa biti (1 kuzey, 2 güney, 4 doğu, 8 batı); o yana ayak çizilmez
    for (const [x, z] of set.wall || []) M.walls.push([x, z, SPRI('rw0'), SPRI('wallR_front')]);
    if (b) {
      const at = (x, z) => (b.rows[z - b.z] || '')[x - b.x], wall = (x, z) => at(x, z) === '#' ? 1 : 0;
      b.rows.forEach((row, j) => [...row].forEach((c, i) => {
        if (c === ' ') return;
        const x = b.x + i, z = b.z + j, alan = [b.core, ...(b.alan || [])].find(([a0, a1, c0, c1]) => x >= a0 && x <= a1 && z >= c0 && z <= c1);
        M.floors.push([x, z, SPRI(!alan ? b.floor : alan[4] === 'halı' ? hali(x, z, alan) : alan[4])]);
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
  const tableMap = new Uint8Array(MW * MH), doorMap = new Uint8Array(MW * MH), doorEW = new Uint8Array(MW * MH), cabMap = new Uint8Array(MW * MH), dolapMap = new Uint8Array(MW * MH);
  for (const w of M.walls) wallMap[w[1] * MW + w[0]] = 1;
  for (const w of M.wins) winMap[w[1] * MW + w[0]] = 1 + w[2];
  for (const t of M.tables) tableMap[t[1] * MW + t[0]] = 1;
  for (const d of M.doors) { doorMap[d[1] * MW + d[0]] = 1; doorEW[d[1] * MW + d[0]] = d[3] ? 1 : 0; }
  for (const pr of M.props) { const bk = pr[11] || 0; if (bk === 7) dolapMap[pr[1] * MW + pr[0]] = 1; if (bk === 1 || bk === 2 || bk === 7) cabMap[pr[1] * MW + pr[0]] = bk; }
  const isWall = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && wallMap[z * MW + x] === 1;
  const isWin = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && winMap[z * MW + x] > 0;
  const isTable = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && tableMap[z * MW + x] === 1;
  const isDoor = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && doorMap[z * MW + x] === 1;
  const isDoorEW = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && doorEW[z * MW + x] === 1;
  const isCab = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && cabMap[z * MW + x] > 0;
  const isWallOrWin = (x, z) => isWall(x, z) || isWin(x, z);
  const isDolap = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && dolapMap[z * MW + x] === 1, dolapUst = META.spr[META.walls[0][2]];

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
    const m = z === set.ghost ? 1 : 0, a = m ? 0.2 : 1;
    const open = (nx, nz) => !isWall(nx, nz) || nz === set.ghost || hAt(nx, nz) < h;
    flat(m, topN, x, z, x + 1, z + 1, h, { a, tint: [1.18, 1.2, 1.26] });
    if (open(x, z + 1)) faceZ(m, frN, x, x + 1, 0, h, z + 1, { n: SOUTH, crop, a });
    if (open(x, z - 1)) sPush(m, frN, [[x + 1, h, z], [x, h, z], [x, 0, z], [x + 1, 0, z]], { n: NORTH, crop, a });
    if (open(x + 1, z)) faceX(m, frN, z + 1, z, 0, h, x + 1, EAST, { crop, a });
    if (open(x - 1, z)) faceX(m, frN, z, z + 1, 0, h, x, WEST, { crop, a });
  }
  const tvArr = [];
  if (set.ic) {                                                                // tavan ve üst duvar ayrı durur: gölge haritasına girmez, yoksa oda kararır
    const tv = (n, p, o) => pushTo(tvArr, POS, n, p, o), T = TAVAN, DH = 1.18;
    const yan = (n, x, z, y0, y1, ok, o) => {
      if (ok(x, z + 1)) tv(n, [[x, y1, z + 1], [x + 1, y1, z + 1], [x + 1, y0, z + 1], [x, y0, z + 1]], { n: SOUTH, ...o });
      if (ok(x, z - 1)) tv(n, [[x + 1, y1, z], [x, y1, z], [x, y0, z], [x + 1, y0, z]], { n: NORTH, ...o });
      if (ok(x + 1, z)) tv(n, [[x + 1, y1, z + 1], [x + 1, y1, z], [x + 1, y0, z], [x + 1, y0, z + 1]], { n: EAST, ...o });
      if (ok(x - 1, z)) tv(n, [[x, y1, z], [x, y1, z + 1], [x, y0, z + 1], [x, y0, z]], { n: WEST, ...o });
    };
    const kapilar = META.doors.filter(([x, z]) => x >= RX0 && x <= RX1 && z >= RZ0 && z <= RZ1), kap = new Set(kapilar.map((d) => d[0] + ',' + d[1]));
    const bos = (x, z) => !isWallOrWin(x, z) && !isDolap(x, z) && !kap.has(x + ',' + z), ust = { crop: [0, 0, 32, 13], tint: [0.86, 0.88, 0.94] };
    for (const [x, z, , fi] of M.walls) yan(SPRN[fi], x, z, WH, T, (a, b) => !isWall(a, b), ust);
    for (const [x, z] of M.wins) yan('wallR_front', x, z, WH, T, bos, ust);
    for (const pr of M.props) if (pr[11] === 7) yan('wallR_front', pr[0], pr[1], WH, T, bos, ust);
    for (const [x, z] of kapilar) { yan('wallR_front', x, z, DH, T, bos, ust); tv('whitepx', [[x, DH, z], [x + 1, DH, z], [x + 1, DH, z + 1], [x, DH, z + 1]], { n: [0, -1, 0], tint: [0.2, 0.21, 0.24] }); }
    for (const [x, z] of set.kapiUstu || []) { yan('wallR_front', x, z, WH, T, bos, ust); tv('whitepx', [[x, WH, z], [x + 1, WH, z], [x + 1, WH, z + 1], [x, WH, z + 1]], { n: [0, -1, 0], tint: [0.2, 0.21, 0.24] }); }   // filmin kendi çizdiği kapı: üstü aynı güçlendirilmiş duvar
    for (const pr of M.props) if (pr[7] === 1 || pr[7] === 2) { const [x, z] = pr, q = z + (pr[7] === 1 ? 0.06 : 0.94); for (const [d, n] of [[0.03, SOUTH], [-0.03, NORTH]]) tv('wallR_front', [[x, T, q + d], [x + 1, T, q + d], [x + 1, 1.3, q + d], [x, 1.3, q + d]], { n, ...ust }); }
    const zem = new Set(M.floors.map((f) => f[0] + ',' + f[1]));
    for (const [x, z] of M.floors) {
      if (isWall(x, z)) continue;
      const panel = (x + z * 2) % 5 === 0;                                     // düz levha, arada havalandırma ızgarası
      tv(panel ? 's827' : 's12', [[x, T, z], [x + 1, T, z], [x + 1, T, z + 1], [x, T, z + 1]], { n: [0, -1, 0], tint: panel ? [0.42, 0.45, 0.52] : [0.56, 0.59, 0.66] });
      if (z % 3 === 0 && zem.has(x + ',' + (z - 1))) { const k = [0.24, 0.26, 0.31], a = T - 0.13; for (const [q, n] of [[z + 0.07, SOUTH], [z - 0.07, NORTH]]) tv('whitepx', [[x, T, q], [x + 1, T, q], [x + 1, a, q], [x, a, q]], { n, tint: k }); tv('whitepx', [[x, a, z - 0.07], [x + 1, a, z - 0.07], [x + 1, a, z + 0.07], [x, a, z + 0.07]], { n: [0, -1, 0], tint: k }); }
    }
  }
  const winFrames = ['winFrame', 'winFrameR', 'winFrameP', 'winFrameS', 'winFrameR'];
  const winGlass = ['glass', 'glassR', 'glassP', 'glassS', 'glassT'];
  for (const [x, z, wk] of M.wins) {
    const ca = set.saydam ?? 1;   // arkasında oyun olan camda: pencere tam boy kalır, cam yüzeyi incelir, arka çerçeve çizilmez
    const WH = hAt(x, z);   // ön kesitte alçak pencere eşiği
    const wf = winFrames[wk] || 'winFrameR', wg = winGlass[wk] || 'glassR';
    flat(1, wg, x, z, x + 1, z + 1, WH + 0.005, { a: 0.34 * ca, e: 0.1 });
    if (!isWall(x, z + 1) && !isWin(x, z + 1)) {
      if (ca === 1) faceZ(0, wf, x, x + 1, 0, WH, z + 1);
      else { faceZ(0, wf, x, x + 1, WH - 0.1, WH, z + 1, { crop: [0, 4, 32, 10] }); faceZ(0, wf, x, x + 1, 0.32, WH - 0.1, z + 1, { crop: [0, 10, 32, 24] }); faceZ(0, wf, x, x + 1, 0, 0.32, z + 1, { crop: [0, 24, 32, 40] }); }   // ince üst kiriş, büyük cam
      faceZ(1, wg, x, x + 1, ca === 1 ? 0 : 0.32, ca === 1 ? WH : WH - 0.1, z + 0.975, { e: 0.14, a: ca, crop: ca === 1 ? undefined : [2, 10, 30, 24] }); }
    if (!isWall(x, z - 1) && !isWin(x, z - 1)) { if (ca === 1) sPush(0, wf, [[x + 1, WH, z], [x, WH, z], [x, 0, z], [x + 1, 0, z]], { n: NORTH }); sPush(1, wg, [[x + 1, WH, z + 0.025], [x, WH, z + 0.025], [x, 0, z + 0.025], [x + 1, 0, z + 0.025]], { n: NORTH, e: 0.14, a: ca }); }
    if (!isWall(x + 1, z) && !isWin(x + 1, z)) { faceX(0, wf, z + 1, z, 0, WH, x + 1, EAST); faceX(1, wg, z + 1, z, 0, WH, x + 0.975, EAST, { e: 0.14, a: ca }); }
    if (!isWall(x - 1, z) && !isWin(x - 1, z)) { faceX(0, wf, z, z + 1, 0, WH, x, WEST); faceX(1, wg, z, z + 1, 0, WH, x + 0.025, WEST, { e: 0.14, a: ca }); }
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
    else if (d === 4) sPush(1, sn, [[x + 0.96, y0 + h, z + 0.5 - w / 2], [x + 0.96, y0 + h, z + 0.5 + w / 2], [x + 0.96, y0, z + 0.5 + w / 2], [x + 0.96, y0, z + 0.5 - w / 2]], { n: WEST, e: em });
    else if (d === 8) sPush(1, sn, [[x + 0.04, y0 + h, z + 0.5 + w / 2], [x + 0.04, y0 + h, z + 0.5 - w / 2], [x + 0.04, y0, z + 0.5 - w / 2], [x + 0.04, y0, z + 0.5 + w / 2]], { n: EAST, e: em });
  }
  const winPaneSeen = new Set(), flatItemStack = new Map(), upPropStack = new Map();
  for (const pr of M.props) {
    const [x, z, si, yOff, sc, , hasSh, winDir] = pr;
    const pxOff = pr[8] || 0, pyOff = pr[9] || 0, isFlatItem = pr[10] || 0, boxKind = pr[11] || 0, boxDir = pr[12] || 0;
    const sn = SPRN[si], s = POS[sn]; if (!s) continue;
    if (winDir) {
      const pk = `${x},${z},${winDir}`; if (winPaneSeen.has(pk)) continue; winPaneSeen.add(pk);
      const PH = set.ic ? 1.3 : 1.08;
      if (winDir === 1) faceZ(1, sn, x, x + 1, 0, PH, z + 0.06, { e: 0.12 });
      else if (winDir === 2) faceZ(1, sn, x, x + 1, 0, PH, z + 0.94, { e: 0.12 });
      else if (winDir === 4) faceX(1, sn, z + 1, z, 0, PH, x + 0.94, EAST, { e: 0.12 });
      else if (winDir === 8) faceX(1, sn, z, z + 1, 0, PH, x + 0.06, WEST, { e: 0.12 });
      continue;
    }
    if (boxKind === 7) {                                                       // akıllı dolap: duvar gibi tam kare, üstü duvar
      const ek = (a, b) => (isWallOrWin(a, b) || isDoor(a, b) || isDolap(a, b) ? 2 : isTable(a, b) ? 1 : 0), dk = ek(x, z - 1) + ek(x, z + 1) - ek(x - 1, z) - ek(x + 1, z);   // duvar hattına gömülür, yüzü hatta diktir
      const fd = dk > 0 ? 4 : dk < 0 ? 2 : cabinetFace(x, z, boxDir), tc = spriteTint(sn), FH = 1.18, us = { crop: [0, 0, 32, 32 * (WH - FH) / WH] };
      const acik = (a, b) => !isWall(a, b) && !isDolap(a, b), ns = fd === 1 || fd === 2;
      const yuz = (on, n, o) => (on ? [n, o] : ['cabSide', { tint: tc }]);
      if (acik(x, z + 1)) { const [n, o] = yuz(ns, sn, { e: 0.14 }); faceZ(0, n, x, x + 1, 0, FH, z + 1, { n: SOUTH, ...o }); faceZ(0, 'wallR_front', x, x + 1, FH, WH, z + 1, { n: SOUTH, ...us }); }
      if (acik(x, z - 1)) { const [n, o] = yuz(ns, sn, { e: 0.14 }); for (const [m, a, b, q] of [[n, 0, FH, o], ['wallR_front', FH, WH, us]]) sPush(0, m, [[x + 1, b, z], [x, b, z], [x, a, z], [x + 1, a, z]], { n: NORTH, ...q }); }
      if (acik(x + 1, z)) { const [n, o] = yuz(!ns, sn, { e: 0.14 }); faceX(0, n, z + 1, z, 0, FH, x + 1, EAST, o); faceX(0, 'wallR_front', z + 1, z, FH, WH, x + 1, EAST, us); }
      if (acik(x - 1, z)) { const [n, o] = yuz(!ns, sn, { e: 0.14 }); faceX(0, n, z, z + 1, 0, FH, x, WEST, o); faceX(0, 'wallR_front', z, z + 1, FH, WH, x, WEST, us); }
      flat(0, dolapUst, x, z, x + 1, z + 1, WH, { tint: [1.18, 1.2, 1.26] });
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

  // Kamera duvara girmesin: hedeften göze yürür, ilk duvar/cam/kapalı kapıda durur; kadraj aynı kalsın diye açı genişler
  const sigdir = set.ic && ((c) => {
    const ct = Math.cos(c.tilt), dx = Math.sin(c.yaw) * ct, dy = Math.sin(c.tilt), dz = Math.cos(c.yaw) * ct, dolu = (x, z) => isWallOrWin(Math.floor(x), Math.floor(z)) || isDolap(Math.floor(x), Math.floor(z)) || isDoor(Math.floor(x), Math.floor(z)); let d = 0;
    while (d < c.dist) { const q = d + 0.04, x = c.tx + dx * (q + 0.22), z = c.tz + dz * (q + 0.22); if (dolu(x, z) || c.ty + dy * q > TAVAN - 0.12) break; d = q; }
    d = Math.max(0.7, Math.min(d, c.dist)); c.fov = Math.min(74, 2 * Math.atan(Math.tan(c.fov * Math.PI / 360) * c.dist / d) * 180 / Math.PI); c.dist = d;
  });
  return { statOp: makeVao(opArr), statAl: makeVao(alArr), statTv: makeVao(tvArr), sigdir, tLM };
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
    const eski = T;
    T = { main: mkRT(W, H), a: mkRT(Math.max(1, W >> 1), Math.max(1, H >> 1)), b: mkRT(Math.max(1, W >> 1), Math.max(1, H >> 1)), c: mkRT(Math.max(1, W >> 2), Math.max(1, H >> 2)), d: mkRT(Math.max(1, W >> 2), Math.max(1, H >> 2)) };
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.main.f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    if (ISIK) {                                                                // hüzme sahnenin derinliğini okur: derinlik doku olur
      if (eski) { gl.deleteTexture(eski.der); for (const q of [eski.h1, eski.h2]) { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); } }
      const hw = Math.max(1, W >> 2), hh = Math.max(1, H >> 2); T.h1 = mkRT(hw, hh); T.h2 = mkRT(hw, hh); T.der = mkTex(gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, W, H, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.main.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, T.der, 0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  const mPersp = (fov, a, n, f) => { const k = 1 / Math.tan(fov / 2), nf = 1 / (n - f); return [k / a, 0, 0, 0, 0, k, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const mLook = (e, tg, yat = 0) => {                                          // yat: ufkun eğimi (radyan)
    const z = norm(sub(e, tg)), x0 = norm(cross([0, 1, 0], z)), y0 = cross(z, x0), c = Math.cos(yat), s = Math.sin(yat);
    const x = x0.map((v, i) => v * c + y0[i] * s), y = y0.map((v, i) => v * c - x0[i] * s);
    return { m: [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1], right: x };
  };
  const mMul = (A, B) => {
    const o = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = A[r] * B[c * 4] + A[4 + r] * B[c * 4 + 1] + A[8 + r] * B[c * 4 + 2] + A[12 + r] * B[c * 4 + 3];
    return o;
  };
  const mTers = (m) => {                                                       // 4x4 ters (hüzme için)
    const a = [0, 1, 2, 3].map((r) => [...[0, 1, 2, 3].map((c) => m[c * 4 + r]), ...[0, 1, 2, 3].map((c) => (c === r ? 1 : 0))]);
    for (let c = 0; c < 4; c++) { let p = c; for (let r = c + 1; r < 4; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r; [a[c], a[p]] = [a[p], a[c]]; const d = a[c][c] || 1e-9; for (let k = 0; k < 8; k++) a[c][k] /= d; for (let r = 0; r < 4; r++) if (r !== c) { const f = a[r][c]; if (f) for (let k = 0; k < 8; k++) a[r][k] -= f * a[c][k]; } }
    return Array.from({ length: 16 }, (_, i) => a[i % 4][4 + (i >> 2)]);
  };
  // Karenin ışıklarını uniform dizilerine çevirir; gölgeli olanların derinliğini çizer
  const isikKur = (liste) => {
    if (liste.length > 6) console.error('ışık sayısı ' + liste.length + ' > 6');
    const P = new Float32Array(24), Y = new Float32Array(24), C = new Float32Array(24), A = new Float32Array(24), M_ = new Float32Array(64), G = []; let huz = 0;
    liste.slice(0, 6).forEach((l, i) => {
      const h = l.hedef, d = h ? norm(sub(h, l.p)) : [0, -1, 0], r = l.r || 8, aci = Math.min(80, l.aci || 40) * Math.PI / 180, yum = l.yum ?? 0.35, c = hex3(l.renk || '#ffffff').map((v) => v * (l.guc ?? 1)); let gi = -1;
      if (l.golge && h) {
        if (G.length > 3) console.error('gölgeli ışık en çok 4'); else {
          gi = G.length; const goz = l.yon ? h.map((v, k) => v - d[k] * 12) : l.p, dik = Math.abs(d[1]) > 0.985, bak = dik ? mLook([goz[0], goz[1], goz[2] + 0.001 * Math.max(1, Math.abs(goz[1]))], h) : mLook(goz, h);
          const izd = l.yon ? [1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / 23.5, 0, 0, 0, -24.5 / 23.5, 1] : mPersp(Math.min(2.86, aci * 2 + 0.06), 1, 0.12, r + 1); M_.set(mMul(izd, bak.m), gi * 16); G.push({ m: mMul(izd, bak.m), p: goz, sag: bak.right });
        }
      }
      P.set([...l.p, r], i * 4); Y.set([...d, h && !l.yon ? Math.cos(aci) : -2], i * 4); C.set([...c, l.huzme || 0], i * 4); A.set([Math.cos(aci * (1 - yum * 0.85)) + 1e-4, gi, l.yon ? 1 : 0, yum], i * 4); huz = Math.max(huz, l.huzme || 0);
    });
    return { n: Math.min(6, liste.length), P, Y, C, A, M: M_, G, huz };
  };
  const isikVer = (u, I, cam) => {
    gl.uniform1i(u.uIsN, I.n); gl.uniform4fv(u.uIsP, I.P); gl.uniform4fv(u.uIsY, I.Y); gl.uniform4fv(u.uIsR, I.C); gl.uniform4fv(u.uIsA, I.A); gl.uniformMatrix4fv(u.uIsM, false, I.M); gl.uniform3f(u.uCam, cam.x, cam.y, cam.z);
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tGo); gl.uniform1i(u.uGo, 5);
  };
  const bind = (loc, tex, unit) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(loc, unit); };
  const fs = (p, fb, w, h, fn) => { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h); gl.useProgram(p.p); fn(p.u); gl.drawArrays(gl.TRIANGLES, 0, 3); };

  // --- dinamik sahne yardımcıları ---
  let vOp = [], vBk = [], vAl = [], sayList = [], hudList = [];
  const vBB = (n, x, z, o = {}) => {
    const s = VPOS[n]; if (!s) return yok(n);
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

  // '*' ile başlayan yazı replik değil harekettir (oyundaki emote): eğik yazılır. Örnek: src/tanik/film.js
  const tell = (txt, x, z, a, b, t, col = '#ffffff', y = 1.48) => {
    if (t >= a && t <= b) sayList.push({ txt: txt[0] === '*' ? txt.slice(1) : txt, eg: txt[0] === '*', x, y, z, col, k: ss(a, a + 0.14, t), a: 1 - ss(b - 0.18, b, t) });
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
  let bakX = 0, bakZ = 1;                                                      // karakterden kameraya yön (isik: true filmlerde kamera setin çevresinde dolaşabilir)
  // Karakter + elindeki eşya. El konumu yöne göre; s/n bakışta eşya sağ elde
  function person(p) {
    const { who, x, z, dir, item } = p, m = dir === 'w' ? -1 : 1, side = dir === 'e' || dir === 'w', sc = 1.12, y0 = p.y || 0;
    const sh = p.shake ? Math.sin(p.t * 48 + (p.ph || 0)) * p.shake : 0;
    if (!p.noShadow) vShadow(x, z, 0.36);
    const tint = p.white ? [1.75, 1.6, 1.5] : p.tint;
    vBB(`${who}_${dir}0`, x + sh, z, { y: y0, s: sc, rot: p.rot || (p.lean ? -p.lean * m : 0), e: p.white ? 0.5 : p.e ?? 0.18, tint });
    if (p.hat !== null && VPOS[`${who}h_${dir}`] && !p.rot) {                    // şapka: 0 başta, 1 göğüste
      const k = p.hat || 0, a = Math.sin(k * Math.PI);
      vBB(`${who}h_${dir}`, x + sh + m * 0.2 * a + (dir === 'e' ? 0.12 : dir === 'w' ? -0.12 : 0) * k + bakX * 0.012, z + (dir === 'n' && k > 0.5 ? -0.02 : 0.012 + 0.03 * k) * bakZ, { y: y0 - 0.5 * k + 0.16 * a, s: sc, e: 0.06, tint: tint || [0.9, 0.9, 0.92] });
    }
    if (!item || p.rot) return;
    const hx = side ? m * (0.15 + (p.thrust || 0)) : dir === 's' ? -0.27 - (p.thrust || 0) : 0.27, hy = y0 + 0.5 + (p.lift || 0), ho = dir === 'n' ? -0.02 : 0.035, hz = z + ho * bakZ, X0 = x + sh + ho * bakX, ang = p.ang ?? 28, hm = side ? m : dir === 's' ? -1 : 1;
    if (p.trail) for (let i = 4; i > 0; i--) drawItem(item, X0, hy, hz - 0.004 * i, lerp(p.trail.from, ang, 1 - i * 0.16), hm, { dx: hx, a: 0.34 - i * 0.06, e: 0.7 });
    drawItem(item, X0, hy, hz, ang, hm, { dx: hx, tint: p.itint, e: p.ie });
  }

  // --- Ortak film yardımcıları ---
  const sip = (lt, ts) => ts.reduce((a, s) => Math.max(a, ss(s, s + 0.3, lt) * (1 - ss(s + 1.0, s + 1.3, lt))), 0);   // yudum: 0 elde, 1 dudakta
  const steam = (x, y, z, t, k = 1) => { for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; vBB('fx_smoke' + i, x + Math.sin(u * 5 + i) * 0.04, z, { y: y + u * 0.42, s: (0.1 + u * 0.18) * k, a: 0.34 * (1 - u), alpha: true }); } };
  // Elinde bardakla duran ya da yürüyen biri: yudumda bardak ağza doğru eğilir
  function cup(p, item, t, k = 0) {
    const side = p.dir === 'e' || p.dir === 'w';
    person({ t, ...p, item, ang: -38 * k, lift: 0.02 + 0.3 * k, thrust: (side ? 0.02 : -0.13) * k + (side ? 0.04 : 0) });
    if (k < 0.2 && p.dir !== 'n') steam(p.x + (side ? (p.dir === 'w' ? -0.2 : 0.2) : -0.27), 0.72 + (p.y || 0), p.z + 0.05, t);
  }
  const airlock = (n, x, z, k) => yuz(n + Math.round(clamp(k) * 7), x, x + 1, 0, 1.38, z + 0.85, { e: 0.1 });
  // Güneye bakan düz yüzey (kapı, pano, duvar yazısı). o.alpha: alfa geçişi
  function yuz(n, x0, x1, y0, y1, z, o = {}) { pushTo(o.alpha ? vAl : vOp, VPOS, n, [[x0, y1, z], [x1, y1, z], [x1, y0, z], [x0, y0, z]], { n: SOUTH, e: 0.1, ...o }); }
  // Serbest dörtgen (dönen 3B parça) ve sprite'ın piksel boyu
  const vYuzey = (n, p, o = {}) => pushTo(o.alpha ? vAl : vOp, VPOS, n, p, o), boyut = (n) => VPOS[n] && [VPOS[n][2], VPOS[n][3]];
  const esya = (n, x, z, s = 1, o = {}) => { vShadow(x, z + 0.05, 0.46 * s); vBB(n, x, z, { s, e: 0.14, ...o }); };          // yerde duran makine/mobilya
  const FOV = 22;
  function camAt(K, t) {
    let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++;
    const a = K[i], b = K[i + 1] || a, k = b === a ? 0 : ss(a[0], b[0], t);
    const m = a.map((v, j) => lerp(v, b[j], k));
    return { tx: m[1], ty: m[2], tz: m[3], dist: m[4], tilt: m[5] * Math.PI / 180, yaw: m[6] * Math.PI / 180, fov: FOV };
  }

  // Sahneler: { id, dur, card: [üst, ana], radio, shots: [[başlangıç, set, [[t, x, y, z, mesafe, eğim, yan]...]]...], draw(lt, t, R) }
  function bitir(SCENES, { kapak = 0, nota, kart } = {}) {
  { let a = 0; for (const s of SCENES) { s.t0 = a; a += s.dur; } if (Math.abs(a - DUR) > 0.01) console.error('DUR ' + a); }
  const CARDS = SCENES.filter((s) => s.card[0] || s.card[1]).map((s) => [s.t0 + 0.2, ...s.card]);
  const RADIOS = SCENES.flatMap((s) => (s.radio || []).map(([a, b, who, txt, col]) => [s.t0 + a, s.t0 + b, who, txt, col]));

  function buildScene(t) {
    vOp = []; vBk = []; vAl = []; sayList = []; hudList = [];
    const sc = SCENES.findLast((s) => t >= s.t0) || SCENES[0], lt = t - sc.t0;
    const sh = sc.shots.findLast((s) => lt >= s[0]) || sc.shots[0], cam = camAt(sh[2], lt - sh[0]);
    const R = { amb: [0.46, 0.48, 0.56], tint: [1, 1, 1], kara: 0, flash: 0, shake: 0, punch: 0, red: 0, gri: 0, lava: 0, isik: [...(SETS[sh[1]].isik || [])], harita: 1, oz: 1, duz: SETS[sh[1]].duz ?? DUZ, taban: 0.42 };
    if (ISIK) { bakX = Math.sin(cam.yaw); bakZ = Math.cos(cam.yaw); }
    sc.draw(lt, t, R);
    if (R.cam) Object.assign(cam, R.cam);
    const fade = (sc.sert ? 1 : ss(0, 0.35, lt) * (1 - ss(sc.dur - 0.3, sc.dur, lt))) * (1 - ss(DUR - 1.8, DUR, t)) * (1 - R.kara);

    gl.bindBuffer(gl.ARRAY_BUFFER, dOp.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vOp), gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, dBk.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vBk), gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, dAl.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vAl), gl.DYNAMIC_DRAW);

    // Hedefin çevresindeki küresel konumdan göz noktası; sarsıntı hedefle gözü birlikte kaydırır
    const shake = Math.min(0.16, R.shake); cam.dist *= 1 - Math.min(0.16, R.punch);
    cam.tx += Math.sin(t * 29) * shake; cam.ty += Math.cos(t * 33) * shake * 0.6;
    if (STAGES[sh[1]].sigdir && !cam.goz) STAGES[sh[1]].sigdir(cam);
    const ct = Math.cos(cam.tilt) * cam.dist;
    cam.x = cam.tx + Math.sin(cam.yaw) * ct; cam.y = cam.ty + Math.sin(cam.tilt) * cam.dist; cam.z = cam.tz + Math.cos(cam.yaw) * ct;
    return { cam, stage: STAGES[sh[1]], tavan: SETS[sh[1]].tavan, isik: R.isik, harita: R.harita, oz: R.oz, duz: R.duz, taban: R.taban, amb: R.amb, tint: R.tint, kis: SETS[sh[1]].kis ?? 1, hale: SETS[sh[1]].hale ?? 1, flash: R.flash, fade, redAlarm: R.red, gri: R.gri, lavaBg: R.lava, gok: R.gok || 0, ufuk: R.ufuk, bulut: R.bulut, bulutGuc: R.bulutGuc ?? 1, vOpCount: vOp.length / F, vBkCount: vBk.length / F, vAlCount: vAl.length / F };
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
      g.font = `${m.eg ? 'italic ' : ''}700 ${fs}px Verdana,Geneva,sans-serif`;
      const tw = g.measureText(m.txt).width;
      const tx = clamp(sx, tw / 2 + 16 * u, W - tw / 2 - 16 * u);
      const ty = Math.max(sy, hudList.length && tx + tw / 2 > W - 330 * u ? bar + (32 + hudList.length * 33) * u + fs : 0) - fs * 0.6 - (1 - m.k) * 10 * u;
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
      const fs = Math.max(11, Math.round(15 * u));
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

    // Filmin kendi kartları (kapanış, tur raporu)
    if (kart) {
      const txt = (s, x, y, px, col, w = 700, al = 'center', a = 1) => { g.save(); g.globalAlpha = a; g.textAlign = al; g.textBaseline = 'middle'; g.font = `${w} ${Math.max(12, Math.round(px * u))}px Verdana,Geneva,sans-serif`; g.lineJoin = 'round'; g.lineWidth = Math.max(3.5, px * 0.11 * u); g.strokeStyle = '#07070df2'; g.strokeText(s, x * W, y * H); g.fillStyle = col; g.fillText(s, x * W, y * H); g.restore(); };
      const yer = (x, y, z) => { const w = x * vp[3] + y * vp[7] + z * vp[11] + vp[15]; return w > 0.1 ? [((x * vp[0] + y * vp[4] + z * vp[8] + vp[12]) / w * 0.5 + 0.5) * W, (0.5 - (x * vp[1] + y * vp[5] + z * vp[9] + vp[13]) / w * 0.5) * H] : null; };
      kart({ t, g, u, W, H, txt, yer });
    }
  }

  let VP = null;
  function renderAt(t) {
    const S = buildScene(t);
    const { cam } = S, { statOp, statAl, statTv, tLM } = S.stage;
    const look = mLook([cam.x, cam.y, cam.z], [cam.tx, cam.ty, cam.tz], cam.roll);
    const vp = mMul(mPersp(cam.fov * Math.PI / 180, W / H, 0.2, 220), look.m);
    VP = vp;
    const I = ISIK && isikKur(S.isik);
    if (I && I.G.length) {                                                     // gölge haritaları
      gl.viewport(0, 0, GB, GB); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3); gl.useProgram(derin.p); const q = derin.u;
      gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D_ARRAY, null);
      I.G.forEach((G, k) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fGo[k]); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(q.uVP, false, G.m); gl.uniform3fv(q.uCamRight, look.right); gl.uniform3fv(q.uG0, G.p);
        if (statOp.count) { gl.uniform2f(q.uAtlasSize, AW, AH); bind(q.uT, tCol, 0); gl.bindVertexArray(statOp.vao); gl.drawArrays(gl.TRIANGLES, 0, statOp.count); }
        if (S.vOpCount) { gl.uniform2f(q.uAtlasSize, VW, VH); bind(q.uT, tVCol, 0); gl.bindVertexArray(dOp.vao); gl.drawArrays(gl.TRIANGLES, 0, S.vOpCount); }
      });
      gl.disable(gl.POLYGON_OFFSET_FILL);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, T.main.f);
    gl.viewport(0, 0, W, H);
    gl.clearColor(0.01, 0.01, 0.02, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    if (!S.tavan) fs(space, T.main.f, W, H, (q) => {
      gl.uniform2f(q.uR, W, H); gl.uniform2f(q.uOff, cam.tx * 0.5 + S.gok, cam.tz * 0.5); gl.uniform1f(q.uTime, t); gl.uniform1f(q.uLavaBg, S.ufuk ? 2 : S.lavaBg); if (S.ufuk) { gl.uniformMatrix4fv(q.uTers, false, mTers(vp)); gl.uniform3f(q.uGoz, cam.x, cam.y, cam.z); gl.uniform4fv(q.uGun, S.ufuk); }
      bind(q.uS1, tPar[0], 0); bind(q.uS2, tPar[1], 1); bind(q.uS3, tPar[2], 2); bind(q.uPl, tPar[3], 3);
    });

    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
    gl.useProgram(world.p);
    const u = world.u;
    gl.uniformMatrix4fv(u.uVP, false, vp);
    gl.uniform3fv(u.uCamRight, look.right);
    gl.uniform2f(u.uMapSize, MW, MH);
    gl.uniform3fv(u.uAmb, S.amb);
    gl.uniform3fv(u.uTint, S.tint); gl.uniform1f(u.uKis, S.kis);
    bind(u.uLM, tLM, 2);
    if (I) { isikVer(u, I, cam); gl.uniform1f(u.uLmk, S.harita); gl.uniform1f(u.uOz, S.oz); gl.uniform1f(u.uDuz, S.duz); gl.uniform1f(u.uTab, S.taban); }
    const kab = (t) => { if (I) bind(u.uNo, t, 3); };

    // 1) Opak geçiş
    gl.uniform1i(u.uMode, 0);
    if (statOp.count) {
      gl.uniform2f(u.uAtlasSize, AW, AH);
      bind(u.uT, tCol, 0); bind(u.uG, tGlow, 1); kab(tNo);
      gl.bindVertexArray(statOp.vao); gl.drawArrays(gl.TRIANGLES, 0, statOp.count);
      if (statTv.count) { gl.bindVertexArray(statTv.vao); gl.drawArrays(gl.TRIANGLES, 0, statTv.count); }
    }
    gl.uniform2f(u.uAtlasSize, VW, VH);
    bind(u.uT, tVCol, 0); bind(u.uG, tVGlow, 1); kab(tVNo);
    if (S.vOpCount) { gl.bindVertexArray(dOp.vao); gl.drawArrays(gl.TRIANGLES, 0, S.vOpCount); }
    if (S.vBkCount) {                                                          // kitap yığını: sıralı boya, sonra yalnız derinlik
      gl.bindVertexArray(dBk.vao); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, S.vBkCount);
      gl.depthMask(true); gl.colorMask(false, false, false, false); gl.drawArrays(gl.TRIANGLES, 0, S.vBkCount); gl.colorMask(true, true, true, true);
    }

    if (NOKTA && S.bulut && S.bulut.length) { gl.useProgram(noktaP.p); const q = noktaP.u; gl.uniformMatrix4fv(q.uVP, false, vp); gl.uniform1f(q.uZ, t); gl.uniform1f(q.uGuc, S.bulutGuc); gl.uniform1f(q.uBoy, H * 0.5 / Math.tan(cam.fov * Math.PI / 360) * 0.0115); for (const b of S.bulut) { gl.bindVertexArray(b.vao); gl.drawArrays(gl.POINTS, 0, b.n); } gl.useProgram(world.p); }

    // 2) Alfa geçişi (yarı saydam camlar, kesit duvarlar, kan, rün, halo)
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.uniform1i(u.uMode, 1);
    if (statOp.count) {
      gl.uniform2f(u.uAtlasSize, AW, AH);
      bind(u.uT, tCol, 0); bind(u.uG, tGlow, 1); kab(tNo);
      gl.bindVertexArray(statAl.vao); gl.drawArrays(gl.TRIANGLES, 0, statAl.count);
    }
    gl.uniform2f(u.uAtlasSize, VW, VH);
    bind(u.uT, tVCol, 0); bind(u.uG, tVGlow, 1); kab(tVNo);
    if (S.vAlCount) { gl.bindVertexArray(dAl.vao); gl.drawArrays(gl.TRIANGLES, 0, S.vAlCount); }

    // 3) Bloom & composite
    gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    const pass = (s, d, dx, dy, first) => fs(blur, d.f, d.w, d.h, (q) => { bind(q.uT, s.t, 0); gl.uniform2f(q.uD, dx, dy); gl.uniform1i(q.uFirst, first ? 1 : 0); });
    pass(T.main, T.a, 2 / W, 2 / H, true); pass(T.a, T.b, 1 / T.a.w, 0); pass(T.b, T.a, 0, 1 / T.a.h);
    pass(T.a, T.c, 1 / T.a.w, 0); pass(T.c, T.d, 1 / T.c.w, 0); pass(T.d, T.c, 0, 1 / T.c.h);
    if (I) {
      if (I.huz > 0) {
        const ters = mTers(vp); fs(huzme, T.h1.f, T.h1.w, T.h1.h, (q) => { bind(q.uD, T.der, 0); gl.uniformMatrix4fv(q.uTers, false, ters); gl.uniform1f(q.uZ, t); isikVer(q, I, cam); });
        pass(T.h1, T.h2, 1 / T.h1.w, 0); pass(T.h2, T.h1, 0, 1 / T.h1.h);
      } else { gl.bindFramebuffer(gl.FRAMEBUFFER, T.h1.f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
    }
    fs(comp, null, W, H, (q) => { if (I) bind(q.uHz, T.h1.t, 3); bind(q.uT, T.main.t, 0); bind(q.uB, T.a.t, 1); bind(q.uB2, T.c.t, 2); gl.uniform1f(q.uFade, S.fade); gl.uniform1f(q.uHale, S.hale); gl.uniform1f(q.uFlash, S.flash); gl.uniform1f(q.uRedAlarm, S.redAlarm); gl.uniform1f(q.uGri, S.gri); });

  }

  // Oynatıcı: src/joseph/player.js (köprü: src/film25/kopru.js)
  return { dur: DUR, kapak, resize, render: renderAt, overlay: (t) => drawOverlay(t, VP), nota };
  }

  return { clamp, lerp, ss, hit, hash, vBB, vFlat, vShadow, vGlow, tell, glide, drawItem, beam, burst, SPARK, person, sip, steam, cup, airlock, yuz, vYuzey, boyut, esya, bulut, hud: (s, c) => hudList.push([s, c]), VPOS, YS, bitir };
};
