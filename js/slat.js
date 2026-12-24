/* Slat renderer: redraws a tone picture as vertical bars whose width follows brightness.
   layer = { paint(ctx,w,h,age), cols, rows, rect(W,H)->[x,y,w,h], inv, bp, wp, bgA, p, dx, flip, anim, until, fly } */
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const VS = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const FS = `precision highp float;
uniform vec2 uRes,uGrid,uLev;uniform vec4 uRect;uniform sampler2D uTex;
uniform vec3 uFill,uBg;uniform float uBgA,uInv,uP,uFlip;
float hash(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 lc=(p-uRect.xy)/uRect.zw;
  if(lc.x<0.||lc.y<0.||lc.x>=1.||lc.y>=1.)discard;
  vec2 ci=floor(lc*uGrid),cc=(ci+.5)/uGrid;
  if(uFlip>.5)cc.x=1.-cc.x;
  vec4 c=texture2D(uTex,cc);
  if(c.a<.4)discard;
  float br=clamp((c.r-uLev.x)/(uLev.y-uLev.x),0.,1.);
  float ink=uInv>.5?br:1.-br;
  float q=clamp(uP*1.7-hash(ci.x+3.)*.7,0.,1.);
  float cw=uRect.z/uGrid.x;
  float hw=mix(-.02,1.16,ink)*q*.5*cw;
  float d=abs(fract(lc.x*uGrid.x)-.5)*cw;
  float a=clamp(hw-d+.5,0.,1.)*step(.001,hw);
  gl_FragColor=vec4(mix(uBg,uFill,a),mix(uBgA*q,1.,a));
}`;
function slat(canvas, { bg, fill }, layers) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!gl) return { layers };
  const pr = gl.createProgram();
  [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([t, s]) => {
    const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(sh));
    gl.attachShader(pr, sh);
  });
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a");
  gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
  const U = {}; "uRes uGrid uLev uRect uFill uBg uBgA uInv uP uFlip".split(" ").forEach(n => U[n] = gl.getUniformLocation(pr, n));
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const cBg = hex(bg), cFill = hex(fill);

  for (const l of layers) {
    Object.assign(l, { inv: 0, bp: 0, wp: 1, bgA: 1, p: 1, dx: 0, flip: 0, age: 0, ...l });
    // two texels per cell: linear sampling at the cell centre reads their average
    l.c = Object.assign(document.createElement("canvas"), { width: l.cols * 2, height: l.rows * 2 });
    l.x = l.c.getContext("2d", { willReadFrequently: true });
    l.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, l.tex);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    if (REDUCED) { l.age = 40; l.dx = l.fly ? l.fly.rest : 0; }
  }
  const upload = l => {
    l.x.clearRect(0, 0, l.c.width, l.c.height);
    l.x.save();
    let h = l.c.height;
    if (l.fit) { const r = l.rect(W, H); h = l.c.width * r[3] / r[2]; l.x.scale(1, l.c.height / h); } // keep true proportions
    l.paint(l.x, l.c.width, h, l.age); l.x.restore();
    gl.bindTexture(gl.TEXTURE_2D, l.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, l.c);
    l.ready = true;
  };
  let W = 0, H = 0, D = 1, dirty = true, on = false, last = "", clock = 0;
  new ResizeObserver(() => {
    W = canvas.clientWidth; H = canvas.clientHeight; D = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * D); canvas.height = Math.round(H * D); dirty = true;
  }).observe(canvas);
  new IntersectionObserver(e => on = e[e.length - 1].isIntersecting, { rootMargin: "20% 0px" }).observe(canvas);

  gsap.ticker.add((_, dt) => {
    if (!on || !W) return;
    dt = Math.min(dt, 1000) / 1000; clock += dt;
    const redraw = clock > 1 / 30;
    for (const l of layers) {
      if (!REDUCED && !l.hold) l.age += dt;
      if (l.fly && !REDUCED) {
        const { from, to, dur, gap, delay = 0 } = l.fly, k = Math.max(0, l.age - delay) % (dur + gap) / dur;
        l.dx = from + (to - from) * Math.min(k, 1);
      }
      if (!l.ready || (l.anim && !REDUCED && redraw && !(l.until && l.age > l.until + .2))) { upload(l); dirty = true; }
    }
    if (redraw) clock = 0;
    const key = layers.map(l => l.p.toFixed(4) + l.dx.toFixed(4)).join();
    if (key === last && !dirty) return;
    last = key; dirty = false;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform3fv(U.uFill, cFill); gl.uniform3fv(U.uBg, cBg);
    for (const l of layers) {
      if (l.p <= 0) continue;
      const r = l.rect(W, H);
      gl.bindTexture(gl.TEXTURE_2D, l.tex);
      gl.uniform4f(U.uRect, (r[0] + l.dx * W) * D, r[1] * D, r[2] * D, r[3] * D);
      gl.uniform2f(U.uGrid, l.cols, l.rows); gl.uniform2f(U.uLev, l.bp, l.wp);
      gl.uniform1f(U.uBgA, l.bgA); gl.uniform1f(U.uInv, l.inv); gl.uniform1f(U.uP, l.p); gl.uniform1f(U.uFlip, l.flip);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  });
  return { layers, redraw() { layers.forEach(l => l.ready = false); dirty = true; } };
}
