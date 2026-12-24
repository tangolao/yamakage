/* Hero camera: a walk through the torii gates to the inn, driven by cam 0..1.
   Two photos plus depth. path.webp is split by path-masks.webp into flat layers (gates, lanterns)
   standing at different distances; path-forest.webp is the same view without them, projected onto
   a floor and two forest walls; house.webp takes the place of the inn at the far end. */
const WALK_FS = `precision highp float;
uniform vec2 uView;uniform vec4 uFit;uniform float uC,uShift;
uniform sampler2D uPath,uForest,uHouse,uMask;
const vec2 V=vec2(775.5,556.5),SZ=vec2(1536.,1024.); // vanishing point, photo size
const float Z=10.;                                    // distance to the inn
const float T=1.3;                                   // length of forest that repeats
vec3 tex(sampler2D s,vec2 p){return texture2D(s,p/SZ).rgb;}
vec3 mask(vec2 p,float row){if(p.x<0.||p.y<1.||p.x>SZ.x||p.y>SZ.y-1.)return vec3(0.);return texture2D(uMask,vec2(p.x/SZ.x,(p.y+row*SZ.y)/(SZ.y*3.))).rgb;}
vec2 at(vec2 p,float z){return V+p*(z-uC)/z;}
void main(){
  vec2 s=vec2(gl_FragCoord.x,uView.y-gl_FragCoord.y);
  vec2 q=(s-uFit.xy)/uFit.z;
  vec2 p=q-V;p.y-=uShift;
  // surroundings: the forest and floor stream past, handing over between two offsets so they stay sharp
  float d=min(p.y>0.?302./p.y:1e5,750./max(abs(p.x),.001));
  float a1=mod(uC,T),a2=mod(uC+T*.5,T);
  float w=uC<T*.5?1.:smoothstep(.15,.85,1.-abs(2.*a1/T-1.));
  vec3 col=mix(tex(uForest,V+p*d/(d+a2)),tex(uForest,V+p*d/(d+a1)),w);
  // the inn: starts exactly over the small one in the first photo, ends as the full second photo
  float S=Z/(Z-uC),k=smoothstep(1.,4.,S);
  vec2 sc=mix(vec2(S/7.16,S/4.8),vec2(S/6.),k);
  vec2 h=(p-vec2(0.,30.5*S))/sc+vec2(768.,794.);
  vec2 o=max(max(vec2(270.,175.)-h,h-vec2(1266.,794.)),0.);
  float grow=smoothstep(1.15,3.4,S);
  float a=1.-smoothstep(mix(4.,900.,grow),mix(40.,1500.,grow),length(o));
  vec2 e=min(h,SZ-h);
  a*=smoothstep(0.,mix(70.,1.,smoothstep(4.6,5.9,S)),min(e.x,e.y));
  col=mix(col,tex(uHouse,h),a);
  // gates and lanterns, far to near
  vec2 u;float m;
  #define LAYER(z,row,ch) if(uC<z-.04){u=at(p,z);m=mask(u,row).ch*smoothstep(.04,.3,z-uC);col=mix(col,tex(uPath,u),m);}
  LAYER(7.1,2.,r)
  // the fourth gate's beams are hidden in the photo, so the fifth stands in for it, enlarged
  if(uC<6.16){u=V+(at(p,6.2)-V)/1.227;m=mask(u,2.).r*smoothstep(.04,.3,6.2-uC);col=mix(col,tex(uPath,u),m);}
  LAYER(5.08,1.,g)
  LAYER(4.,1.,r)
  LAYER(2.45,0.,b)
  LAYER(1.63,0.,g)
  LAYER(.72,0.,r)
  gl_FragColor=vec4(col,1.);
}`;
function walkway(canvas) {
  const c = canvas.getContext("2d"), r = rng(41), glc = document.createElement("canvas"), gl = glc.getContext("webgl", { antialias: false, preserveDrawingBuffer: true });
  const IW = 1536, IH = 1024;
  const flakes = Array.from({ length: 190 }, () => [r(), r(), .2 + r() * r(), r() * TAU]);
  let W, H, D, cam = 0, drawn = -1, ready = false, on = true, U;

  const load = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `js/images/${n}.webp`; });
  if (gl) Promise.all(["path", "path-forest", "house", "path-masks"].map(load)).then(imgs => {
    const pr = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, WALK_FS]].forEach(([t, src]) => {
      const sh = gl.createShader(t); gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(sh));
      gl.attachShader(pr, sh);
    });
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    imgs.forEach((img, i) => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.uniform1i(gl.getUniformLocation(pr, ["uPath", "uForest", "uHouse", "uMask"][i]), i);
    });
    U = Object.fromEntries(["uView", "uFit", "uC", "uShift"].map(n => [n, gl.getUniformLocation(pr, n)]));
    ready = true; drawn = -1; draw(REDUCED ? 3 : gsap.ticker.time);
  }).catch(() => {}); // the still photo behind the canvas stays

  function photo() {
    if (drawn === cam) return;
    drawn = cam;
    const w = glc.width, h = glc.height, s = Math.max(w / IW, h / IH), e = cl((cam - .35) / .65);
    // stop once the inn fills the frame: six times its first size, or sooner on tall screens
    const tall = w < h, reach = 10 - 10 / (tall ? 2.9 : 6);
    gl.viewport(0, 0, w, h);
    gl.uniform2f(U.uView, w, h);
    gl.uniform4f(U.uFit, (w - IW * s) / 2, (h - IH * s) / 2, s, 0);
    gl.uniform1f(U.uC, reach * (1 - (1 - cam) ** 1.45));
    gl.uniform1f(U.uShift, (tall ? 0 : 54.5) * e * e * (3 - 2 * e)); // tilt so the second photo lands square in frame
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function draw(t) {
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
    if (ready) { photo(); c.drawImage(glc, 0, 0, W, H); }
    c.fillStyle = "#eef4fb";
    for (const [a, b, s, p] of flakes) {
      const v = (b + t * .05 * (.6 + s) + cam * s * .9) % 1, u = (a + Math.sin(t * .5 + p) * .015 + (a - .5) * cam * s * 1.4 + 2) % 1;
      c.globalAlpha = .25 + s * .45; c.beginPath(); c.arc(u * W, v * H * 1.05 - 8, s * 2.6 + .4, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
  }
  const size = () => {
    W = canvas.clientWidth; H = canvas.clientHeight; D = Math.min(devicePixelRatio || 1, 1.5);
    glc.width = canvas.width = Math.round(W * D); glc.height = canvas.height = Math.round(H * D);
    drawn = -1; draw(REDUCED ? 3 : gsap.ticker.time);
  };
  new ResizeObserver(size).observe(canvas); size();
  new IntersectionObserver(e => on = e[e.length - 1].isIntersecting).observe(canvas);
  if (!REDUCED) gsap.ticker.add(t => on && draw(t));
  return { set cam(v) { cam = v; }, get cam() { return cam; } };
}
