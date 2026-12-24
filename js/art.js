/* Tone paintings fed to the slat renderer. Grey value = brightness, alpha = shape. */
const TAU = Math.PI * 2;
const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const g = (v, a = 1) => { v = Math.round(Math.max(0, Math.min(1, v)) * 255); return `rgba(${v},${v},${v},${a})`; };
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const Art = {};

Art.fuji = (c, w, h) => {
  const r = rng(11), elev = d => (Math.exp(-d * 2.1) - Math.exp(-2.1)) / (1 - Math.exp(-2.1));
  const n = Array.from({ length: 400 }, () => r());
  for (let x = 0; x < w; x++) {
    const s = x / w - .5, d = Math.max(0, Math.abs(s) * 2 - .035);
    const top = h * (1 - .97 * elev(d)) + (d === 0 ? Math.sin(x * .8) * h * .006 : 0);
    const gr = c.createLinearGradient(0, h * .05, 0, h);
    gr.addColorStop(0, g(.04 + n[x % 400] * .12)); gr.addColorStop(.6, g(.2 + n[x % 400] * .12)); gr.addColorStop(1, g(.72));
    c.fillStyle = gr; c.fillRect(x, top, 1, h - top);
    const tooth = .32 + .07 * Math.sin(s * 95) + .05 * Math.sin(s * 211 + 1) + n[(x >> 1) % 400] * .05;
    if (top < h * tooth) { c.fillStyle = g(.95 - (s > 0 ? .13 : 0)); c.fillRect(x, top, 1, h * tooth - top); }
  }
};

Art.hills = (c, w, h) => {
  const r = rng(29);
  [[.2, .1, .5, .8, 26, .10], [.42, .09, .28, .62, 34, .16], [.66, .06, 0, 0, 40, .24]].forEach(([base, amp, a, b, n, th], i) => {
    const y = x => h * (base + amp * Math.sin(x * 5.2 + i * 2.1) + amp * .5 * Math.sin(x * 11 + i));
    const gr = c.createLinearGradient(0, h * (base - .15), 0, h * (base + .3));
    gr.addColorStop(0, g(a)); gr.addColorStop(1, g(b)); c.fillStyle = gr;
    c.beginPath(); c.moveTo(0, h);
    for (let k = 0; k <= 80; k++) c.lineTo(k / 80 * w, y(k / 80));
    c.lineTo(w, h); c.fill();
    for (let k = 0; k < n; k++) {
      const x = (k + r()) / n, t = h * th * (.5 + r() * .8), X = x * w, Y = y(x) + 4, half = t * .2 * (w / h) * .42;
      c.beginPath(); c.moveTo(X, Y - t);
      for (let j = 1; j <= 4; j++) { c.lineTo(X + half * j / 4, Y - t + t * j / 4); c.lineTo(X + half * j / 7, Y - t + t * j / 4 - 1); }
      c.lineTo(X, Y);
      for (let j = 4; j >= 1; j--) { c.lineTo(X - half * j / 7, Y - t + t * j / 4 - 1); c.lineTo(X - half * j / 4, Y - t + t * j / 4); }
      c.fill();
    }
  });
};

Art.pagoda = (c, w, h) => {
  const cx = w / 2, th = h * .152;
  c.fillStyle = g(.08); c.fillRect(cx - w * .012, 0, w * .024, h * .22);
  for (let i = 0; i < 5; i++) c.fillRect(cx - w * .04, h * (.05 + i * .024), w * .08, h * .01);
  for (let i = 0; i < 5; i++) {
    const y = h * .19 + i * th, half = w * (.27 + i * .052), body = half * .56;
    c.fillStyle = g(.62); c.fillRect(cx - body, y + th * .36, body * 2, th * .66);
    c.fillStyle = g(.12);
    for (let k = 0; k <= 4; k++) c.fillRect(cx - body + body * 2 * k / 4 - w * .008, y + th * .36, w * .02, th * .66);
    c.beginPath(); c.moveTo(cx - half, y + th * .3);
    c.quadraticCurveTo(cx - half * .55, y + th * .26, cx - half * .36, y);
    c.lineTo(cx + half * .36, y); c.quadraticCurveTo(cx + half * .55, y + th * .26, cx + half, y + th * .3);
    c.lineTo(cx + half * .92, y + th * .46); c.lineTo(cx - half * .92, y + th * .46); c.fill();
  }
  c.fillStyle = g(.05); c.fillRect(cx - w * .36, h * .95, w * .72, h * .05);
};

Art.mist = (c, w, h) => { // suyari-gasumi: the flat, round-ended cloud bands of screen painting
  const b = [[.18, .12, .5], [.04, .27, .62], [.3, .42, .66], [.12, .57, .48], [.44, .72, .42]];
  b.forEach(([x, y, l], i) => {
    const H = h * .13, gr = c.createLinearGradient(0, h * y, 0, h * y + H);
    gr.addColorStop(0, g(.62 + i * .03)); gr.addColorStop(1, g(.9)); c.fillStyle = gr;
    c.beginPath(); c.roundRect(w * x, h * y, w * l, H, H / 2); c.fill();
  });
};

Art.moon = (c, w, h) => {
  const R = Math.min(w, h) * .48;
  c.fillStyle = g(.8); c.beginPath(); c.ellipse(w / 2, h / 2, w * .48, h * .48, 0, 0, TAU); c.fill(); c.clip();
  c.fillStyle = g(.5, .7);
  [[.36, .36, .15], [.52, .3, .1], [.6, .52, .17], [.4, .62, .1], [.7, .7, .08]].forEach(([x, y, r]) => { c.beginPath(); c.arc(w * x, h * y, R * r * 2, 0, TAU); c.fill(); });
};

function crane(c, x, y, s, ph) {
  const q = (...a) => c.quadraticCurveTo(...a), k = .5 + .6 * Math.sin(ph), k2 = .5 + .6 * Math.sin(ph - .3);
  c.save(); c.translate(x, y + k * s * .08); c.scale(s, s); c.lineCap = "round";
  // each wing: arm sweeps up from the shoulder, dark flight feathers trail behind the tip
  const wing = (k, tone, rx, tx) => {
    const T = [tx, -1.35 * k];
    c.fillStyle = g(tone); c.beginPath(); c.moveTo(rx + .22, -.04); q(rx + .3 + tx * .25, -.75 * k, ...T); q(tx * .45 + rx * .4 - .22, -.62 * k, rx - .3, 0); c.fill();
    c.fillStyle = g(.34); c.beginPath(); c.moveTo(...T); q(tx * .45 + rx * .4 - .22, -.62 * k, rx - .3, 0); q(tx * .5 + rx * .4 - .52, -.5 * k, T[0] - .16, T[1] * .9); c.fill();
  };
  wing(k2, .66, .2, .62);
  c.strokeStyle = g(.55); c.lineWidth = .05; c.beginPath(); c.moveTo(-.4, .02); c.lineTo(-1.05, .1); c.stroke();
  c.strokeStyle = g(.95); c.lineWidth = .1; c.beginPath(); c.moveTo(.35, -.01); q(.75, .06, 1.08, -.1); c.stroke();
  c.strokeStyle = g(.7); c.lineWidth = .05; c.beginPath(); c.moveTo(1.08, -.1); c.lineTo(1.36, -.07); c.stroke();
  c.fillStyle = g(1); c.beginPath(); c.ellipse(0, 0, .48, .12, 0, 0, TAU); c.fill();
  wing(k, 1, .02, -.66);
  c.restore();
}
Art.cranes = (c, w, h, t) => [[.76, .34, .17], [.46, .22, .12], [.5, .6, .145], [.2, .42, .11], [.2, .84, .13]]
  .forEach(([x, y, s], i) => crane(c, x * w, (y + .012 * Math.sin(t + i)) * h, s * w, t * 4.6 - i * .9));

Art.pine = (seed, dark) => {
  const r = rng(seed), pads = [];
  [[.5, .1, .2], [.3, .2, .2], [.7, .24, .24], [.27, .36, .2], [.52, .34, .2], [.82, .43, .18], [.32, .52, .2], [.68, .58, .19]].forEach(p => {
    const blobs = Array.from({ length: 26 }, () => { const a = r() * TAU, d = Math.sqrt(r()); return [Math.cos(a) * d, Math.sin(a) * d * .5 - .1, .16 + r() * .16, r()]; });
    pads.push({ p, blobs: blobs.sort((a, b) => b[1] - a[1]) });
  });
  return (c, w, h) => {
    const T = p => [(.55 + .11 * Math.sin(p * 5.4 + .4) * (1 - p * .2)) * w, (1 - p * .9) * h];
    c.strokeStyle = g(dark ? .12 : .5); c.lineCap = "round";
    for (let i = 0; i < 40; i++) { c.lineWidth = w * (.075 * (1 - i / 46)); c.beginPath(); c.moveTo(...T(i / 40)); c.lineTo(...T((i + 1) / 40)); c.stroke(); }
    pads.forEach(({ p: [x, y] }) => { const a = T(cl(1 - y - .06)); c.lineWidth = w * .022; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + x * w) / 2, y * h + h * .06, x * w, y * h + h * .02); c.stroke(); });
    pads.forEach(({ p: [x, y, s], blobs }) => blobs.forEach(([bx, by, br, n]) => {
      const lit = cl(.5 - by * 1.1);
      c.fillStyle = g(dark ? .02 + lit * .5 + n * .08 : .28 + lit * .66 + n * .06);
      c.beginPath(); c.ellipse(x * w + bx * s * w, y * h + by * s * w * .7, br * s * w * 1.15, br * s * w * .62, 0, 0, TAU); c.fill();
    }));
  };
};

Art.sakura = seed => { // grows from a sapling, then blooms
  const r = rng(seed), segs = [], fl = [];
  (function br(x, y, a, l, wd, d, t) {
    const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l, dur = .25 + l * 2.2;
    segs.push([x, y, x2, y2, wd, t, dur, (r() - .5) * l * .4]);
    if (d > 2) for (let i = 0; i < (d > 5 ? 6 : 3); i++) { const k = r(); fl.push([x + (x2 - x) * k + (r() - .5) * .07, y + (y2 - y) * k + (r() - .5) * .055, .005 + r() * .0095, t + dur + .5 + r() * 1.4, r()]); }
    if (d > 6) return;
    const n = d < 1 ? 2 : r() < .35 ? 3 : 2;
    for (let i = 0; i < n; i++) br(x2, y2, a + (i - (n - 1) / 2) * (.62 + r() * .3) + (r() - .5) * .28, l * (.7 + r() * .16), wd * .66, d + 1, t + dur * .8);
  })(.4, 1.02, -Math.PI / 2 + .06, .23, .058, 0, .1);
  return (c, w, h, t) => {
    c.lineCap = "round"; const X = x => (x - .4) * h * .47 + w * .42;
    for (const [x, y, x2, y2, wd, b, d, bend] of segs) {
      const k = cl((t - b) / d); if (!k) continue;
      c.strokeStyle = g(.42); c.lineWidth = Math.max(1.6, wd * h * (.35 + .65 * cl((t - b) / 2.5)));
      c.beginPath(); c.moveTo(X(x), y * h); c.quadraticCurveTo(X(x + (x2 - x) * k / 2 + bend * k), (y + (y2 - y) * k / 2) * h, X(x + (x2 - x) * k), (y + (y2 - y) * k) * h); c.stroke();
    }
    for (const [x, y, s, b, n] of fl) {
      const k = cl((t - b) / .7); if (!k) continue;
      c.fillStyle = g(.6 + n * .4); c.beginPath(); c.arc(X(x), y * h, s * h * k * (2 - k), 0, TAU); c.fill();
    }
  };
};

Art.koi = (c, w, h, t) => {
  c.lineWidth = 2.4;
  [[.3, .4, 0], [.72, .62, 2.2], [.55, .22, 4]].forEach(([x, y, o]) => { for (let k = 0; k < 2; k++) { const p = ((t + o) / 6 + k / 2) % 1; c.strokeStyle = g(.42 * (1 - p), p < .9 ? 1 : 0); c.beginPath(); c.ellipse(x * w, y * h, p * w * .2, p * w * .07, 0, 0, TAU); c.stroke(); } });
  const fish = (off, y0, L, sp, dir, pat) => {
    const span = w + L * 2.4, hx = dir > 0 ? (t * sp * w + off * span) % span - L * .6 : w + L * .6 - (t * sp * w + off * span) % span;
    const N = 24, S = [];
    for (let i = 0; i <= N; i++) { const u = i / N, x = hx - dir * u * L; S.push([x, y0 * h + Math.sin(x / w * 5 + off * 9) * h * .06 + Math.sin(t * 5 - u * 5.5 + off * 7) * L * .085 * Math.pow(u, 1.3)]); }
    const wid = u => L * .125 * Math.pow(Math.sin(Math.PI * Math.pow(cl(u * .955 + .004), .58)), .8);
    const fin = (i, side) => { const [x, y] = S[i], wv = Math.sin(t * 3 + i) * .15; c.beginPath(); c.ellipse(x - dir * L * .07, y + side * L * .15, L * .11, L * .045, dir * -side * (.75 + wv), 0, TAU); c.fill(); };
    c.fillStyle = g(.55); fin(6, 1); fin(6, -1); c.fillStyle = g(.45); fin(15, .55); fin(15, -.55);
    const [ex, ey] = S[N], [px, py] = S[N - 3], a = Math.atan2(ey - py, ex - px);
    c.save(); c.translate(ex, ey); c.rotate(a); c.fillStyle = g(.7); c.beginPath(); c.moveTo(-L * .06, 0);
    c.quadraticCurveTo(L * .08, -L * .03, L * .26, -L * .12); c.quadraticCurveTo(L * .15, 0, L * .26, L * .12); c.quadraticCurveTo(L * .08, L * .03, -L * .06, 0); c.fill(); c.restore();
    c.save(); c.beginPath(); S.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y - wid(i / N))); for (let i = N; i >= 0; i--) c.lineTo(S[i][0], S[i][1] + wid(i / N));
    c.fillStyle = g(1); c.fill(); c.clip(); c.fillStyle = g(.34);
    pat.forEach(([u, s, r]) => { const [x, y] = S[Math.round(u * N)]; c.beginPath(); c.ellipse(x, y + s * L * .06, L * r, L * r * .7, 0, 0, TAU); c.fill(); });
    c.restore();
  };
  fish(.62, .3, w * .3, .05, 1, [[.12, -.3, .055], [.36, -1, .12], [.5, -.7, .09], [.76, .9, .08]]);
  fish(.2, .66, w * .36, .042, 1, [[.26, 1, .11], [.38, .7, .08], [.62, -1, .1], [.7, -.5, .06]]);
  fish(.85, .84, w * .22, .06, -1, [[.1, 0, .06], [.46, .8, .12], [.72, -.8, .07]]);
};

Art.bamboo = seed => {
  const r = rng(seed), st = [.2, .4, .56, .78, .92].map(x => [x, .035 + r() * .03, (r() - .5) * .12, r()]);
  const lv = Array.from({ length: 90 }, () => [.32 + r() * .66, r() * .9, (r() - .5) * 1.2 + (r() < .5 ? .7 : Math.PI - .7), .08 + r() * .08, r()]);
  return (c, w, h, t) => {
    st.forEach(([x, wd, lean, n]) => { let y = h, i = 0; const seg = h * (.13 + n * .03); while (y > 0) { const X = (x + lean * (1 - y / h) + .008 * Math.sin(t + n * 6) * (1 - y / h)) * w; const gr = c.createLinearGradient(X - wd * w, 0, X + wd * w, 0); gr.addColorStop(0, g(.4)); gr.addColorStop(.5, g(.75)); gr.addColorStop(1, g(.2)); c.fillStyle = gr; c.fillRect(X - wd * w, y - seg + 2, wd * w * 2, seg - 3.5); y -= seg; i++; } });
    lv.forEach(([x, y, a, l, n]) => { c.save(); c.translate(x * w, y * h); c.rotate(a + Math.sin(t * 1.3 + n * 9) * .07); c.fillStyle = g(.02 + n * .3); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * w * .8, -l * w * .24, l * w * 1.9, 0); c.quadraticCurveTo(l * w * .8, l * w * .24, 0, 0); c.fill(); c.restore(); });
  };
};

Art.band = (c, w, h) => {
  const r = rng(11);
  for (let x = 0; x < w; x += 2) {
    const m = .6 - (.5 + .3 * Math.sin(x / w * 2.2 * Math.PI + 1.3) + r() * .16) * .4, gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, g(0)); gr.addColorStop(m, g(.16)); gr.addColorStop(1, g(1)); c.fillStyle = gr; c.fillRect(x, 0, 2, h);
  }
};

Art.word = (text, cols) => (c, w, h) => { // letters cut into columns, each with its own tone and ragged drips
  const s = Object.assign(document.createElement("canvas"), { width: w, height: h }), x = s.getContext("2d", { willReadFrequently: true });
  x.font = '200px "Dela Gothic One","Hiragino Sans",sans-serif';
  const m = x.measureText(text), a = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent;
  x.save(); x.translate(0, h * .13); x.scale(w * .99 / m.width, h * .66 / (a + d)); x.fillStyle = "#fff"; x.fillText(text, 0, a); x.restore();
  const px = x.getImageData(0, 0, w, h).data, r = rng(7);
  for (let i = 0; i < cols; i++) {
    const X = i * 2, tone = .74 + r() * .24, up = r() * r(), dn = r() * r(); let top = -1, bot = -1;
    for (let y = 0; y < h; y++) { const al = (px[(y * w + X) * 4 + 3] + px[(y * w + X + 1) * 4 + 3]) / 510; if (al > .45) { if (top < 0) top = y; bot = y; c.fillStyle = g(tone); c.fillRect(X, y, 2, 1); } }
    if (top < 0) continue;
    c.fillStyle = g(.3); c.fillRect(X, top - up * h * .13, 2, up * h * .13); c.fillRect(X, bot + 1, 2, dn * h * .24);
  }
};
