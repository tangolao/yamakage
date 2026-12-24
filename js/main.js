gsap.registerPlugin(ScrollTrigger, CustomEase, SplitText);
gsap.config({ nullTargetWarn: false });
CustomEase.create("InOut", "0.76,0,0.24,1"); CustomEase.create("Out", "0.25,1,0.5,1");
const BP = 992, desk = innerWidth >= BP, $ = s => document.querySelector(s);
addEventListener("resize", () => { if ((innerWidth >= BP) !== desk) location.reload(); });

let lenis;
if (!REDUCED) {
  lenis = new Lenis({ duration: 1.2, smoothWheel: true, touchMultiplier: 2, easing: t => Math.min(1, 1.001 - 2 ** (-10 * t)), autoRaf: false });
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); lenis.on("scroll", ScrollTrigger.update);
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener("click", e => { e.preventDefault(); lenis.scrollTo(a.hash === "#top" ? 0 : a.hash, { duration: 1.6 }); }));
}
const C = { ai: "#0d1829", shu: "#d63d24", yuki: "#dbe5e8", paper: "#eef3f5" };
const pc = (x, y, w, h) => (W, H) => [x * W / 100, y * H / 100, w * W / 100, h * H / 100];
const fonts = [['40px "Dela Gothic One"', "YAMAKAGE山影"], ['600 40px "Shippori Mincho"', "Three山"], ['700 20px "Zen Kaku Gothic New"', "Ryokan"]];
Promise.race([Promise.allSettled(fonts.map(f => document.fonts.load(...f))).then(() => document.fonts.ready), new Promise(r => setTimeout(r, 4000))]).then(start);

function start() {
  /* hero */
  const walk = walkway($("#path"));
  const cols = desk ? 250 : 130;
  const word = slat($("#markC"), { bg: C.ai, fill: C.paper }, [{ paint: Art.word("YAMAKAGE", cols), cols, rows: 90, rect: pc(0, 0, 100, 100), inv: 1, bgA: 0, p: REDUCED ? 1 : 0 }]);

  /* slat landscapes */
  const far = slat($("#farC"), { bg: C.shu, fill: C.ai }, [
    { paint: Art.mist, cols: 130, rows: 110, rect: desk ? pc(-6, 12, 52, 26) : pc(-30, 14, 100, 16) },
    { paint: Art.mist, cols: 130, rows: 110, flip: 1, rect: desk ? pc(60, 34, 50, 24) : pc(40, 40, 100, 15) },
    { paint: Art.cranes, cols: 130, rows: 130, inv: 1, bgA: 0, anim: 1, rect: (W, H) => { const s = desk ? .3 * W : .7 * W; return [0, H * .4, s, s]; }, fly: { from: desk ? -.3 : -.7, to: 1, dur: 9, gap: 3, rest: .04 } }]);
  slat($("#nearC"), { bg: C.shu, fill: C.ai }, [
    { paint: Art.fuji, cols: desk ? 260 : 230, rows: 190, rect: desk ? pc(-15, 63, 130, 37) : pc(-45, 68, 190, 32) },
    { paint: Art.pagoda, cols: 90, rows: 170, rect: (W, H) => { const h = H * (desk ? .27 : .2), w = h * .52; return [W * (desk ? .13 : .03), H * (desk ? .665 : .73), w, h]; } },
    { paint: Art.pine(5, true), cols: 130, rows: 170, rect: (W, H) => { const h = H * (desk ? .36 : .24), w = h * .95; return [W * (desk ? .74 : .55), H * (desk ? .6 : .7), w, h]; } },
    { paint: Art.hills, cols: desk ? 260 : 130, rows: 130, rect: pc(0, 80, 100, 20.2) }]);

  /* prologue */
  slat($("#proC"), { bg: C.ai, fill: C.paper }, [
    { paint: Art.moon, cols: 80, rows: 100, inv: 1, rect: (W, H) => { const s = desk ? Math.min(W * .19, H * .3) : W * .4; return desk ? [W * .235, H * .1, s, s] : [W * .52, H * .57, s, s]; } },
    { paint: Art.koi, fit: 1, cols: desk ? 230 : 130, rows: 130, inv: 1, bgA: 0, anim: 1, rect: desk ? pc(18, 62, 62, 36) : pc(0, 78, 100, 20) },
    { paint: Art.sakura(23), cols: 150, rows: 210, inv: 1, bgA: 0, anim: 1, until: 9, rect: (W, H) => { const h = H * (desk ? .92 : .46); return desk ? [-W * .06, H * .08, h * .82, h] : [-W * .22, H * .54, h * .82, h]; } },
    { paint: Art.pine(9), cols: 130, rows: 170, inv: 1, bgA: 0, rect: (W, H) => { const h = H * (desk ? .46 : .24); return [W * (desk ? .75 : .6), H * (desk ? .54 : .76), h * .92, h]; } },
    { paint: Art.cranes, cols: 140, rows: 140, inv: 1, bgA: 0, anim: 1, rect: (W, H) => { const s = W * (desk ? .2 : .5); return [0, H * (desk ? .44 : .5), s, s]; }, fly: { from: desk ? -.2 : -.5, to: 1, dur: 9, gap: 2, delay: 1.5, rest: .46 } }]);
  slat($("#bandC"), { bg: C.ai, fill: C.yuki }, [{ paint: Art.band, cols: desk ? 150 : 70, rows: 60, inv: 1, rect: pc(0, 0, 100, 100) }]);

  /* house */
  const u = (x, y, w, h) => (W, H) => { const k = Math.min(W / 1440, H / 900); return [W / 2 + (x - 720) * k, H / 2 + (y - 450) * k, w * k, h * k]; };
  const p0 = REDUCED ? 1 : 0;
  const house = slat($("#houseC"), { bg: C.yuki, fill: C.ai }, [
    { paint: Art.bamboo(17), cols: 110, rows: 190, bgA: 0, anim: 1, p: p0, wp: .95, rect: desk ? (W, H) => [W * .85, 0, W * .15, H] : pc(66, 0, 34, 13) },
    { paint: Art.pine(5, true), cols: 130, rows: 170, bgA: 0, p: p0, rect: desk ? u(470, 668, 226, 232) : pc(2, 90, 44, 10) },
    { paint: Art.cranes, cols: 140, rows: 140, inv: 1, bgA: 0, anim: 1, p: p0, rect: desk ? (W, H) => { const s = Math.min(W * .22, H * .36); return [0, H * .09, s, s]; } : pc(0, 1, 46, 11), fly: { from: desk ? -.22 : -.46, to: 1, dur: 10, gap: 2, rest: .1 } }]);

  sound();
  ScrollTrigger.create({ trigger: "#house", start: "top 90%", onEnter: () => $("#snd").classList.add("ink"), onLeaveBack: () => $("#snd").classList.remove("ink") });
  if (REDUCED) return;

  /* load-in */
  gsap.to(word.layers[0], { p: 1, duration: 1.8, delay: .3, ease: "Out" });
  gsap.from(".kind,.hero .tate", { yPercent: 60, opacity: 0, duration: 1.2, delay: .3, stagger: .1, ease: "Out" });
  gsap.from("nav,.info", { y: 30, opacity: 0, duration: 1.2, delay: .4, stagger: .1, ease: "Out" });
  gsap.from(".hanko", { scale: 1.9, rotate: -14, opacity: 0, duration: .7, delay: 1.3, ease: "expo.in" });

  /* the walk, then the hero closes into a round window that settles on Fuji's summit */
  const st = (start, end, scrub = .25) => ({ trigger: ".area", start, end, scrub });
  gsap.to(walk, { cam: 1, ease: "none", scrollTrigger: st("top top", "85% bottom") });
  gsap.to(".mark", { yPercent: -60, opacity: 0, ease: "none", scrollTrigger: st("top top", "45% bottom") });
  gsap.to(".over", { autoAlpha: 0, ease: "none", scrollTrigger: st("38% bottom", "52% bottom") });
  const hero = $(".hero"), win = { k: 0 };
  gsap.to(win, { k: 1, ease: "none", scrollTrigger: st("66% bottom", "95% bottom", .6), onUpdate() {
    const k = gsap.parseEase("InOut")(win.k), W = innerWidth, H = innerHeight;
    if (k <= 0) { hero.style.clipPath = hero.style.transform = ""; return; }
    const R0 = Math.hypot(W, H) / 2 + 4, R1 = desk ? H * .46 : W * .5 - 1, sc = 1 - (desk ? .42 : .2) * k;
    hero.style.clipPath = `circle(${R0 + (R1 - R0) * k}px at 50% 50%)`;
    hero.style.transform = `translateY(${-H * (desk ? .17 : .1) * k}px) scale(${sc})`;
  } });
  gsap.to(far.layers[0], { dx: -.25, ease: "none", scrollTrigger: st("50% bottom", "bottom top", 1) });
  gsap.to(far.layers[1], { dx: .22, ease: "none", scrollTrigger: st("50% bottom", "bottom top", 1) });

  /* quote lights up letter by letter */
  const q = SplitText.create(".quote", { type: "words,chars" });
  gsap.from(q.chars, { opacity: .12, stagger: .1, ease: "Out", scrollTrigger: { trigger: "#prologue", start: "top 75%", end: desk ? "bottom 112%" : "35% 40%", scrub: true } });
  gsap.from("#prologue .tate", { clipPath: "inset(0 0 100% 0)", duration: 2, ease: "Out", scrollTrigger: { trigger: "#prologue", start: "top 55%" } });

  /* house */
  gsap.to(house.layers, { p: 1, ease: "none", stagger: .15, scrollTrigger: { trigger: "#house", start: "top 80%", end: desk ? "top -50%" : "top 0%", scrub: true } });
  if (desk) {
    gsap.from(".ttl", { scale: 0, ease: "InOut", scrollTrigger: { trigger: "#house", start: "top 70%", end: "top -30%", scrub: true } });
    const r = rng(3), sg = () => r() < .5 ? -1 : 1, tl = gsap.timeline({ scrollTrigger: { trigger: "#house", start: "top top", end: "bottom bottom", scrub: .4, invalidateOnRefresh: true } });
    gsap.utils.toArray(".card").forEach((el, i) => tl.from(el, { x: () => innerWidth - (innerWidth - $(".frame").offsetWidth) / 2 - el.offsetLeft + 80, xPercent: 20 + 10 * r(), yPercent: 5 * sg() + 75 + (i % 2 ? -15 : 15), rotation: (5 + 5 * r()) * sg(), ease: "Out", duration: 1 }, i * .45));
    tl.to({}, { duration: .35 });
  } else {
    gsap.from(".ttl", { y: 40, opacity: 0, duration: 1.2, ease: "Out", scrollTrigger: { trigger: ".ttl", start: "top 85%" } });
    gsap.utils.toArray(".card").forEach(el => gsap.from(el, { y: 70, rotation: 5, opacity: 0, duration: 1.2, ease: "Out", scrollTrigger: { trigger: el, start: "top 92%" } }));
  }

  if (matchMedia("(hover:hover)").matches) document.querySelectorAll("[data-mag]").forEach(el => {
    el.addEventListener("mousemove", e => { const b = el.getBoundingClientRect(), dx = (e.clientX - b.left) / b.width - .5, dy = (e.clientY - b.top) / b.height - .5; gsap.to(el, { x: dx * b.width * .35, y: dy * b.height * .35, rotation: dx * 4, duration: .6, ease: "power3.out", overwrite: true }); });
    el.addEventListener("mouseleave", () => gsap.to(el, { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: 1.2, ease: "elastic.out(1,.3)", overwrite: true }));
  });
  ScrollTrigger.refresh();
}

/* ambient sound, synthesised: mountain wind and sparse plucked notes in the In scale */
function sound() {
  const b = $("#snd"); let ac, out, timer;
  const pluck = () => {
    const f = [146.8, 155.6, 196, 220, 233.1, 293.7, 311.1, 392][Math.random() * 8 | 0], sr = ac.sampleRate, n = sr * 3, buf = ac.createBuffer(1, n, sr), d = buf.getChannelData(0), p = Math.round(sr / f);
    for (let i = 0; i < n; i++) d[i] = i < p ? Math.random() * 2 - 1 : (d[i - p] + d[i - p + 1 < i ? i - p + 1 : i - p]) * .4985;
    const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = buf; v.gain.value = .16; s.connect(v).connect(out); s.start();
    timer = setTimeout(pluck, 1400 + Math.random() * 3200);
  };
  b.addEventListener("click", () => {
    const on = b.classList.toggle("on"); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", on ? "Mute ambient sound" : "Play ambient sound");
    if (!ac) {
      ac = new AudioContext(); out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
      const nb = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = ac.createBufferSource(), lp = ac.createBiquadFilter(), v = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
      s.buffer = nb; s.loop = true; lp.type = "lowpass"; lp.frequency.value = 420; v.gain.value = .05; lfo.frequency.value = .09; lg.gain.value = 190; lfo.connect(lg).connect(lp.frequency); s.connect(lp).connect(v).connect(out); s.start(); lfo.start();
    }
    clearTimeout(timer); ac.resume(); out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, .4); if (on) timer = setTimeout(pluck, 500);
  });
}
