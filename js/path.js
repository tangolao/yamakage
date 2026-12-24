/* Hero camera: a walk up a snowy path through torii gates, drawn in perspective. cam 0..1 */
function torii(canvas) {
  const c = canvas.getContext("2d"), r = rng(41), END = 28.5, WALK = 19.6;
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), css = (a, o = 1) => `rgba(${a.map(Math.round)},${o})`;
  const FOG = [128, 146, 172];
  const bend = z => .75 * Math.sin(z * .2), rise = z => z * .035;
  let W, H, D, cam = 0, on = true;

  // cedar sprites at several fog depths
  const cedars = [0, 1, 2].map(v => { const rr = rng(100 + v * 7), sh = Array.from({ length: 13 }, () => [rr(), rr(), rr()]);
    return Array.from({ length: 7 }, (_, f) => {
      const s = Object.assign(document.createElement("canvas"), { width: 320, height: 1000 }), x = s.getContext("2d"), k = f / 6 * .88;
      x.fillStyle = css(mix([24, 22, 30], FOG, k)); x.beginPath(); x.moveTo(152, 60); x.lineTo(168, 60); x.lineTo(186, 1000); x.lineTo(134, 1000); x.fill();
      sh.forEach(([a, b, d], i) => {
        const y = 40 + i * 52, hw = 24 + i * 9 + a * 18, dr = 58 + b * 34;
        x.fillStyle = css(mix([14 + i, 30 + i * 1.5, 46 + i], FOG, k)); x.beginPath(); x.moveTo(160, y - 40); x.quadraticCurveTo(160 + hw * .4, y + dr * .4, 160 + hw, y + dr); x.lineTo(160 + hw * .4, y + dr * .75); x.lineTo(160, y + dr * 1.05); x.lineTo(160 - hw * .45, y + dr * .72); x.lineTo(160 - hw, y + dr * (.8 + d * .3)); x.quadraticCurveTo(160 - hw * .4, y + dr * .4, 160, y - 40); x.fill();
        x.fillStyle = css(mix([196, 212, 228], FOG, k), .75); const e = d > .5 ? 1 : -1; x.beginPath(); x.moveTo(160 + e * hw * .22, y + dr * .12); x.quadraticCurveTo(160 + e * hw * .6, y + dr * .45, 160 + e * hw, y + dr); x.quadraticCurveTo(160 + e * hw * .5, y + dr * .64, 160 + e * hw * .22, y + dr * .12); x.fill();
      });
      return s;
    }); });
  const grain = (() => { const s = Object.assign(document.createElement("canvas"), { width: 180, height: 180 }), x = s.getContext("2d"), d = x.createImageData(180, 180); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = r() * 255; d.data[i + 3] = 18; } x.putImageData(d, 0, 0); return s; })();

  const items = [];
  for (let i = 0; i < 10; i++) items.push({ k: "gate", i, z: 2.4 + i * 2.15 }), items.push({ k: "lamp", z: 3.5 + i * 2.15, x: i % 2 ? 2.75 : -2.75 });
  for (let i = 0; i < 74; i++) items.push({ k: "tree", z: 2 + r() * 30, x: (r() < .5 ? -1 : 1) * (4 + r() * r() * 12), v: i % 3, s: 7 + r() * 5 });
  items.push({ k: "inn", z: END });
  items.sort((a, b) => b.z - a.z);
  const flakes = Array.from({ length: 170 }, () => [r(), r(), .25 + r() * r(), r() * TAU]);

  function draw(t) {
    const cz = cam * WALK, f = Math.min(H * .95, W * 1.12), hy = H * .55, camH = 1.5 + rise(cz);
    const X = (x, z) => W / 2 + (x + bend(z) - bend(cz)) * f / (z - cz), Y = (y, z) => hy + (camH - y - rise(z)) * f / (z - cz);
    const poly = (col, ...p) => { c.fillStyle = col; c.beginPath(); p.forEach(([a, b], i) => c[i ? "lineTo" : "moveTo"](a, b)); c.closePath(); c.fill(); };
    const fog = z => cl((z - cz) / 21) ** .8 * .86;
    c.setTransform(D, 0, 0, D, 0, 0);
    let gr = c.createLinearGradient(0, 0, 0, hy);
    gr.addColorStop(0, "#0d1c38"); gr.addColorStop(.45, "#34537c"); gr.addColorStop(.8, "#a98f9e"); gr.addColorStop(1, "#e3b39a");
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    // far Fuji
    const fs = f * (.62 + cam * .16), fx = W / 2 - bend(cz) * 12, fy = hy + f * .02;
    const side = (s, k) => [fx + s * fs * k, 0];
    c.fillStyle = "#5b7397"; c.beginPath(); c.moveTo(side(-1, 1.15)[0], fy); c.quadraticCurveTo(fx - fs * .3, fy - fs * .13, fx - fs * .075, fy - fs * .56); c.lineTo(fx + fs * .075, fy - fs * .56); c.quadraticCurveTo(fx + fs * .3, fy - fs * .13, fx + fs * 1.15, fy); c.fill();
    c.save(); c.clip(); c.fillStyle = "#eef2f4"; c.beginPath(); c.moveTo(fx - fs * .4, fy - fs * .7); c.lineTo(fx - fs * .4, fy - fs * .26);
    for (let i = 0; i <= 14; i++) c.lineTo(fx + fs * (-.3 + i * .043), fy - fs * (i % 2 ? .37 : .25 + (i * 7 % 5) * .016)); c.lineTo(fx + fs * .4, fy - fs * .7); c.fill();
    c.fillStyle = "rgba(60,84,124,.3)"; c.fillRect(fx + fs * .01, fy - fs, fs, fs); c.restore();
    // snow ground
    gr = c.createLinearGradient(0, hy - f * .06, 0, H); gr.addColorStop(0, css(FOG)); gr.addColorStop(.3, "#a9bbd0"); gr.addColorStop(1, "#56708f");
    c.fillStyle = gr; c.fillRect(0, Y(0, cz + 26), W, H);
    // stone steps
    const st = .62; for (let i = Math.floor((cz + 27) / st); i * st > cz + .3; i--) {
      const a = Math.max(i * st, cz + .32), b = a + st * .84, k = fog(a), tone = (i * 37 % 7) * 3;
      poly(css(mix([70 + tone, 82 + tone, 102 + tone], FOG, k)), [X(-1.2, a), Y(0, a)], [X(1.2, a), Y(0, a)], [X(1.2, b), Y(.03, b)], [X(-1.2, b), Y(.03, b)]);
      poly(css(mix([210, 222, 234], FOG, k)), [X(-1.3, a), Y(0, a)], [X(-.85 - (i * 13 % 5) * .06, a), Y(0, a)], [X(-.95, b), Y(.03, b)], [X(-1.3, b), Y(.03, b)]);
      poly(css(mix([210, 222, 234], FOG, k)), [X(1.3, a), Y(0, a)], [X(.8 + (i * 11 % 5) * .07, a), Y(0, a)], [X(.95, b), Y(.03, b)], [X(1.3, b), Y(.03, b)]);
    }
    for (const o of items) {
      const z = o.z, dz = z - cz; if (dz < .45) continue;
      const k = fog(z), s = f / dz, x = v => X(v, z), y = v => Y(v, z);
      if (o.k === "tree") { const h = o.s * s, w = h * .32, l = x(o.x); if (l + w < 0 || l - w > W) continue; c.drawImage(cedars[o.v][Math.round(k / .88 * 6)], l - w / 2, y(0) - h, w, h * 1.01); }
      else if (o.k === "lamp") {
        const l = x(o.x), st = css(mix([72, 82, 98], FOG, k)), sn = css(mix([226, 235, 242], FOG, k)), bx = (a, b, w, col) => { c.fillStyle = col; c.fillRect(l - w * s / 2, y(b), w * s, (b - a) * s); };
        bx(0, .16, .62, st); bx(.16, .85, .22, st); bx(.85, .97, .5, st); bx(.97, 1.3, .36, css(mix([255, 205, 122], FOG, k * .4)));
        c.fillStyle = st; c.fillRect(l - s * .02, y(1.3), s * .04, .33 * s);
        poly(st, [l - .4 * s, y(1.3)], [l + .4 * s, y(1.3)], [l + .12 * s, y(1.55)], [l - .12 * s, y(1.55)]); poly(sn, [l - .37 * s, y(1.36)], [l + .37 * s, y(1.36)], [l + .12 * s, y(1.66)], [l - .12 * s, y(1.66)]);
        c.globalCompositeOperation = "lighter"; const R = 1.9 * s, q = c.createRadialGradient(l, y(1.13), 0, l, y(1.13), R), pw = .42 + .04 * Math.sin(t * 3 + z * 5); q.addColorStop(0, `rgba(255,170,80,${pw})`); q.addColorStop(1, "rgba(255,140,60,0)"); c.fillStyle = q; c.fillRect(l - R, y(1.13) - R, R * 2, R * 2); c.globalCompositeOperation = "source-over";
      }
      else if (o.k === "gate") {
        const lit = css(mix([226, 70, 38], FOG, k)), mid = css(mix([184, 44, 26], FOG, k)), dk = css(mix([98, 24, 24], FOG, k)), ink = css(mix([20, 22, 32], FOG, k)), sn = css(mix([232, 240, 245], FOG, k)), zb = z + .34;
        for (const e of [-1, 1]) {
          const i = e * 1.72, u = e * 2.08;
          poly(dk, [x(i), y(0)], [X(i, zb), Y(0, zb)], [X(i * .985, zb), Y(3.9, zb)], [x(i * .985), y(3.9)]);
          const G = c.createLinearGradient(x(Math.min(i, u)), 0, x(Math.max(i, u)), 0); G.addColorStop(0, e < 0 ? mid : lit); G.addColorStop(.5, lit); G.addColorStop(1, e < 0 ? lit : mid);
          poly(G, [x(i), y(0)], [x(u), y(0)], [x(u * .985), y(3.9)], [x(i * .985), y(3.9)]);
          poly(ink, [x(i - e * .04), y(0)], [x(u + e * .04), y(0)], [x(u + e * .04), y(.42)], [x(i - e * .04), y(.42)]);
          poly(sn, [x(i - e * .1), y(-.02)], [x(u + e * .2), y(-.02)], [x(u + e * .02), y(.13)], [x(i), y(.08)]);
        }
        poly(dk, [x(-2.4), y(3.02)], [x(2.4), y(3.02)], [X(2.4, zb), Y(3.02, zb)], [X(-2.4, zb), Y(3.02, zb)]);
        poly(lit, [x(-2.4), y(3.02)], [x(2.4), y(3.02)], [x(2.4), y(3.3)], [x(-2.4), y(3.3)]);
        if (o.i > 3 && o.i < 9) { poly(ink, [x(-.26), y(3.24)], [x(.26), y(3.24)], [x(.26), y(3.96)], [x(-.26), y(3.96)]);
        if (dz < 9) { c.fillStyle = css(mix([236, 196, 120], FOG, k)); c.font = `${.27 * s}px "Dela Gothic One",serif`; c.textAlign = "center"; c.fillText("山", x(0), y(3.62)); c.fillText("影", x(0), y(3.32)); } }
        const arc = (col, lo, hi, w) => { c.fillStyle = col; c.beginPath(); c.moveTo(x(-w), y(lo + .24)); c.quadraticCurveTo(x(0), y(lo - .12), x(w), y(lo + .24)); c.lineTo(x(w + .1), y(hi + .28)); c.quadraticCurveTo(x(0), y(hi - .12), x(-w - .1), y(hi + .28)); c.fill(); };
        arc(mid, 3.86, 4.1, 2.62); arc(lit, 3.98, 4.12, 2.66); arc(ink, 4.1, 4.3, 2.8); arc(sn, 4.28, 4.42, 2.84);
      }
      else { // the inn
        const wd = css(mix([44, 30, 32], FOG, k * .7)), sn = css(mix([232, 240, 245], FOG, k * .6)), gl = css(mix([255, 200, 112], FOG, k * .3)), rf = css(mix([38, 46, 64], FOG, k * .7));
        const roof = (a, b, w, n) => { poly(rf, [x(-w), y(a)], [x(w), y(a)], [x(n), y(b)], [x(-n), y(b)]); poly(sn, [x(-w * .97), y(a + .16)], [x(w * .97), y(a + .16)], [x(n), y(b + .12)], [x(-n), y(b + .12)]); };
        poly(wd, [x(-5), y(0)], [x(5), y(0)], [x(5), y(2.4)], [x(-5), y(2.4)]);
        for (let i = -4; i < 4; i++) if (i !== -1 && i !== 0) poly(gl, [x(i * 1.18 + .12), y(.5)], [x(i * 1.18 + 1.04), y(.5)], [x(i * 1.18 + 1.04), y(1.95)], [x(i * 1.18 + .12), y(1.95)]);
        poly(css(mix([255, 224, 160], FOG, k * .2)), [x(-.9), y(0)], [x(.9), y(0)], [x(.9), y(2)], [x(-.9), y(2)]);
        for (let i = 0; i < 4; i++) poly(css(mix([30, 52, 96], FOG, k * .5)), [x(-.9 + i * .46), y(1.25)], [x(-.48 + i * .46), y(1.25)], [x(-.48 + i * .46), y(2)], [x(-.9 + i * .46), y(2)]);
        roof(2.2, 3.4, 6, 3.6); poly(wd, [x(-3), y(3.4)], [x(3), y(3.4)], [x(3), y(4.7)], [x(-3), y(4.7)]);
        for (let i = -3; i < 3; i++) poly(gl, [x(i * .95 + .1), y(3.65)], [x(i * .95 + .84), y(3.65)], [x(i * .95 + .84), y(4.45)], [x(i * .95 + .1), y(4.45)]);
        c.fillStyle = wd; for (let i = -40; i <= 40; i++) { const a = i * .118; if (Math.abs(a) > .92) c.fillRect(x(a), y(1.95), .035 * s, 1.45 * s); if (Math.abs(a) < 2.9) c.fillRect(x(a), y(4.45), .03 * s, .8 * s); }
        roof(4.6, 6.1, 4.1, 2);
        c.globalCompositeOperation = "lighter"; const R = 6 * s, q = c.createRadialGradient(x(0), y(1.3), 0, x(0), y(1.3), R); q.addColorStop(0, "rgba(255,160,70,.42)"); q.addColorStop(1, "rgba(255,140,60,0)"); c.fillStyle = q; c.fillRect(x(0) - R, y(1.3) - R, R * 2, R * 2); c.globalCompositeOperation = "source-over";
      }
    }
    c.fillStyle = "#f4f8fa";
    for (const [a, b, s, p] of flakes) { const v = (b + t * .05 * (.6 + s) + cam * s * .9) % 1, u = (a + Math.sin(t * .5 + p) * .015 + (a - .5) * cam * s * 1.4 + 2) % 1; c.globalAlpha = .4 + s * .5; c.beginPath(); c.arc(u * W, v * H * 1.05 - 8, s * 3.1 + .5, 0, TAU); c.fill(); }
    c.globalAlpha = 1; c.fillStyle = c.createPattern(grain, "repeat"); c.fillRect(0, 0, W, H);
  }
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; D = Math.min(devicePixelRatio || 1, 1.5); canvas.width = W * D; canvas.height = H * D; draw(REDUCED ? 3 : gsap.ticker.time); };
  new ResizeObserver(size).observe(canvas); size();
  new IntersectionObserver(e => on = e[e.length - 1].isIntersecting).observe(canvas);
  if (!REDUCED) gsap.ticker.add(t => on && draw(t));
  return { set cam(v) { cam = v; }, get cam() { return cam; } };
}
