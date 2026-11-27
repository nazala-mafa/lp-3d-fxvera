import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { fillContent, renderPricing } from './content.js';

gsap.registerPlugin(ScrollTrigger);

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 860px)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
if (reduced) document.documentElement.classList.add('reduced');

fillContent();

/* ---------- smooth scroll ---------- */
let lenis;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  if (id.length < 2) return;
  const el = $(id);
  if (!el) return;
  e.preventDefault();
  $('.nav').classList.remove('is-open');
  lenis ? lenis.scrollTo(el, { offset: 0, duration: 1.6 }) : el.scrollIntoView({ behavior: 'smooth' });
}));

/* ---------- nav ---------- */
const nav = $('.nav');
let lastY = 0;
ScrollTrigger.create({
  start: 0, end: 'max',
  onUpdate: (self) => {
    const y = self.scroll();
    nav.classList.toggle('is-scrolled', y > 40);
    nav.classList.toggle('is-hidden', y > lastY && y > 400 && !nav.classList.contains('is-open'));
    lastY = y;
  },
});
$('.burger').addEventListener('click', () => nav.classList.toggle('is-open'));
$$('[data-cookie]').forEach((b) => b.addEventListener('click', () => $('.cookie').classList.add('is-gone')));

/* ---------- cursor + pointer ---------- */
const cursor = $('.cursor');
const pointer = { x: 0, y: 0 };
const scenes = [];
if (matchMedia('(hover: hover)').matches) {
  const qx = gsap.quickTo(cursor, 'x', { duration: 0.25, ease: 'power3' });
  const qy = gsap.quickTo(cursor, 'y', { duration: 0.25, ease: 'power3' });
  addEventListener('pointermove', (e) => {
    cursor.classList.add('is-on');
    qx(e.clientX); qy(e.clientY);
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = -((e.clientY / innerHeight) * 2 - 1);
    scenes.forEach((s) => s.pointer(pointer.x, pointer.y));
  });
  document.addEventListener('pointerover', (e) => cursor.classList.toggle('is-hover', !!e.target.closest('a, button')));
}

/* ---------- hero ---------- */
function splitChars(el) {
  $$('.line', el).forEach((line) => {
    line.innerHTML = [...line.textContent].map((c) => c === ' ' ? ' ' : `<span class="ch">${c}</span>`).join('');
  });
  return $$('.ch', el);
}
const chars = splitChars($('.hero-title'));
if (!reduced) {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.from('.hero-beam', { opacity: 0, duration: 2 })
    .from(chars, { opacity: 0, yPercent: 60, filter: 'blur(12px)', duration: 1.4, stagger: 0.025 }, 0.2)
    .from('.eyebrow-pill, .hero-feats li, .hero-cta .btn', { opacity: 0, y: 16, duration: 1, stagger: 0.06 }, 0.8)
    .from('.nav > *', { opacity: 0, y: -16, duration: 1, stagger: 0.08 }, 0.4)
    .from('.hero-symbols span', { opacity: 0, scale: 0.6, duration: 1.6, stagger: 0.05 }, 0.6)
    .from('.cookie, .hero-follow, .scroll-hint', { opacity: 0, y: 20, duration: 1 }, 1.2);

  // flickering glow on the title
  gsap.to('.hero-title', { textShadow: '0 0 60px rgba(74,222,128,.55), 0 0 2px rgba(187,247,208,.8)', duration: 2.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });

  // floating symbols: idle drift + parallax on scroll
  $$('.hero-symbols span').forEach((s, i) => {
    gsap.to(s, { y: `+=${10 + (i % 3) * 6}`, x: `+=${(i % 2 ? -1 : 1) * 8}`, duration: 3 + i * 0.3, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.to(s, { yPercent: -150 - i * 30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  });
  gsap.to('.hero-inner', { yPercent: 30, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
}
heroDust($('.hero-dust'));

function heroDust(canvas) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(devicePixelRatio, 2);
  let w, h, parts;
  const resize = () => {
    w = canvas.width = canvas.offsetWidth * dpr;
    h = canvas.height = canvas.offsetHeight * dpr;
    parts = Array.from({ length: mobile ? 40 : 90 }, () => ({
      x: w / 2 + (Math.random() - 0.5) * w * 0.5, y: Math.random() * h,
      r: (Math.random() * 1.6 + 0.4) * dpr, v: (Math.random() * 0.25 + 0.05) * dpr, a: Math.random(),
    }));
  };
  resize();
  addEventListener('resize', resize);
  let on = true;
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) requestAnimationFrame(draw); }).observe(canvas);
  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.y -= p.v; p.a += 0.01;
      if (p.y < 0) { p.y = h; p.x = w / 2 + (Math.random() - 0.5) * w * 0.5; }
      ctx.globalAlpha = 0.3 + Math.abs(Math.sin(p.a)) * 0.7;
      ctx.fillStyle = '#bbf7d0';
      ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 8 * dpr;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    if (on && !reduced) requestAnimationFrame(draw);
  }
  draw();
}

/* ---------- generic reveals ---------- */
$$('[data-reveal]').forEach((el) => {
  if (reduced) return;
  gsap.to(el, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
});

/* ---------- stats counters ---------- */
$$('[data-count]').forEach((el) => {
  const end = +el.dataset.count, pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
  const set = (v) => { el.textContent = `${pre}${Math.round(v)}${suf}`; };
  if (reduced) return set(end);
  const o = { v: 0 };
  gsap.to(o, { v: end, duration: 2.2, ease: 'power3.out', onUpdate: () => set(o.v), scrollTrigger: { trigger: el, start: 'top 90%' } });
});
if (!reduced) {
  gsap.from('.stat', { opacity: 0, y: 40, stagger: 0.15, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.stats-field', start: 'top 80%' } });
  gsap.fromTo('.stats-beam i', { top: '0%' }, { top: '100%', ease: 'none', scrollTrigger: { trigger: '.stats-field', start: 'top 80%', end: 'bottom 20%', scrub: true } });
}

/* ---------- mega marquees (scroll-driven) ---------- */
$$('[data-mega]').forEach((el) => {
  el.innerHTML = el.innerHTML.repeat(3);
  if (reduced) return;
  gsap.fromTo(el, { xPercent: 0 }, { xPercent: -45, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
});

/* ---------- earn words ---------- */
if (!reduced) {
  $$('.earn-words span').forEach((s, i) => {
    gsap.fromTo(s, { x: (i % 2 ? -1 : 1) * 80 }, { x: (i % 2 ? 1 : -1) * 80, ease: 'none', scrollTrigger: { trigger: '.earn', start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* ---------- how it works (pinned steps) ---------- */
const howScenes = $$('.how-scene'), howSteps = $$('.how-steps li');
const setStep = (i) => {
  howScenes.forEach((s, k) => s.classList.toggle('is-on', k === i));
  howSteps.forEach((s, k) => s.classList.toggle('is-on', k === i));
};
ScrollTrigger.create({
  trigger: '.how', start: 'top top', end: '+=200%', pin: '.how-pin', scrub: true,
  onUpdate: (self) => setStep(Math.min(2, Math.floor(self.progress * 3))),
});

/* ---------- payouts / certificates ---------- */
if (!reduced) {
  const tl = gsap.timeline({ scrollTrigger: { trigger: '.payouts', start: 'top top', end: '+=140%', pin: '.payouts-pin', scrub: 0.8 } });
  tl.fromTo('.w-a', { x: '30vw' }, { x: '-30vw', ease: 'none' }, 0)
    .fromTo('.w-b', { x: '30vw', color: 'rgba(255,255,255,.08)' }, { x: '-30vw', color: 'rgba(255,255,255,.9)', ease: 'none' }, 0)
    .fromTo('.cert', { rotateX: 25, rotateY: -20, scale: 0.85 }, { rotateX: 0, rotateY: 0, scale: 1, ease: 'power2.out' }, 0);
}

/* ---------- pricing ---------- */
$$('.tabs button').forEach((b) => b.addEventListener('click', () => {
  $$('.tabs button').forEach((x) => x.classList.toggle('is-on', x === b));
  renderPricing(b.dataset.tier);
  gsap.from('.pt-col:not(.labels)', { opacity: 0, y: 12, stagger: 0.05, duration: 0.5, ease: 'power2.out' });
}));
$('[data-see-more]').addEventListener('click', (e) => {
  const w = $('.price-wrap');
  w.classList.toggle('is-open');
  e.currentTarget.textContent = w.classList.contains('is-open') ? 'Show less ↑' : 'See more details ↓';
  setTimeout(() => ScrollTrigger.refresh(), 1000);
});

/* ---------- programs (stacked cards cycle) ---------- */
const progs = $$('.prog');
if (!reduced) {
  gsap.set(progs, { zIndex: (i) => progs.length - i, y: (i) => i * 14, scale: (i) => 1 - i * 0.04, opacity: (i) => (i === 0 ? 1 : 0.5 - i * 0.08), filter: (i) => (i ? 'blur(2px)' : 'blur(0px)') });
  const tl = gsap.timeline({ scrollTrigger: { trigger: '.programs', start: 'top top', end: `+=${progs.length * 70}%`, pin: '.programs-pin', scrub: 0.6 } });
  progs.forEach((p, i) => {
    if (i === progs.length - 1) return;
    tl.to(p, { yPercent: -70, opacity: 0, scale: 0.9, filter: 'blur(6px)', duration: 1, ease: 'power2.in' }, i);
    progs.slice(i + 1).forEach((q, k) => {
      tl.to(q, { y: k * 14, scale: 1 - k * 0.04, opacity: k === 0 ? 1 : 0.5 - k * 0.08, filter: k === 0 ? 'blur(0px)' : 'blur(2px)', duration: 1, ease: 'power2.out' }, i);
    });
  });
}

/* ---------- competition ---------- */
if (!reduced) {
  const tl = gsap.timeline({ scrollTrigger: { trigger: '.compete', start: 'top top', end: '+=180%', pin: true, scrub: 0.8 } });
  tl.fromTo('.planet', { yPercent: 40 }, { yPercent: 0, ease: 'none', duration: 1 }, 0)
    .fromTo('.compete-a', { y: '25vh' }, { y: '-8vh', ease: 'none', duration: 1 }, 0)
    .to('.compete-a', { opacity: 0, filter: 'blur(10px)', duration: 0.4 }, 0.9)
    .fromTo('.compete-b', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.6 }, 1.1)
    .to('.planet', { yPercent: 10, duration: 0.6, ease: 'none' }, 1.1);
}
(function countdown() {
  const el = $('[data-countdown]');
  const end = Date.now() + ((3 * 24 + 12) * 3600 + 53 * 60 + 59) * 1000;
  const b = $$('b', el);
  const tick = () => {
    let s = Math.max(0, Math.floor((end - Date.now()) / 1000));
    const v = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
    v.forEach((n, i) => { b[i].textContent = String(n).padStart(2, '0'); });
  };
  tick();
  setInterval(tick, 1000);
})();

/* ---------- why bento ---------- */
if (!reduced) gsap.from('.b-card', { opacity: 0, y: 50, scale: 0.96, stagger: 0.1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.bento', start: 'top 80%' } });

/* ---------- who we are ---------- */
const nums = $('.who-nums');
for (let i = 0; i < (mobile ? 14 : 28); i++) {
  const s = document.createElement('span');
  const v = (Math.random() * 160 - 80).toFixed(1).replace('.', ',');
  s.textContent = v;
  s.style.left = `${Math.random() * 96}%`;
  s.style.top = `${Math.random() * 96}%`;
  s.style.opacity = (0.35 + Math.random() * 0.65).toFixed(2);
  s.style.fontSize = `${10 + Math.random() * 12}px`;
  nums.appendChild(s);
}
if (!reduced) {
  const tl = gsap.timeline({ scrollTrigger: { trigger: '.who', start: 'top top', end: '+=160%', pin: '.who-pin', scrub: 0.8, onUpdate: (s) => sceneProgress('ribbons', s.progress) } });
  tl.fromTo('.wt-a', { opacity: 0, scale: 1.2, filter: 'blur(14px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.35 })
    .to('.wt-a', { opacity: 0, y: -40, filter: 'blur(10px)', duration: 0.25 }, 0.45)
    .fromTo('.wt-b', { opacity: 0, y: 40, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.3 }, 0.6)
    .to('.who-nums span', { y: () => gsap.utils.random(-200, 200), x: () => gsap.utils.random(-80, 80), ease: 'none', duration: 1 }, 0);
}

/* ---------- story ---------- */
const sts = $$('.st');
ScrollTrigger.create({
  trigger: '.story', start: 'top top', end: '+=220%', pin: '.story-pin', scrub: true,
  onUpdate: (s) => {
    const i = Math.min(sts.length - 1, Math.floor(s.progress * sts.length));
    sts.forEach((el, k) => el.classList.toggle('is-on', k <= i));
    sceneProgress('timeline', s.progress);
  },
});
if (reduced) sts.forEach((el) => el.classList.add('is-on'));

/* ---------- join / traders ---------- */
if (!reduced) {
  gsap.from('.join .fx-badge, .traders .fx-badge', { scale: 0, rotate: -60, duration: 1.2, ease: 'back.out(2)', scrollTrigger: { trigger: '.join', start: 'top 70%' } });
  gsap.fromTo('.join .corner', { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, stagger: 0.2, scrollTrigger: { trigger: '.join', start: 'top 70%' } });
}
ScrollTrigger.create({ trigger: '.traders', start: 'top 60%', onEnter: () => $('.traders').classList.add('is-in') });

/* ---------- faq ---------- */
$$('.faq-q').forEach((q) => q.addEventListener('click', () => {
  const item = q.parentElement;
  const open = item.classList.contains('is-open');
  $$('.faq-item').forEach((x) => x.classList.remove('is-open'));
  if (!open) item.classList.add('is-open');
  q.setAttribute('aria-expanded', String(!open));
  setTimeout(() => ScrollTrigger.refresh(), 550);
}));

/* ---------- platform dashboard rising ---------- */
if (!reduced) {
  gsap.fromTo('.dash', { rotateX: 48, y: 160, scale: 0.86, opacity: 0.3 }, { rotateX: 0, y: 0, scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.allin', start: 'top 85%', end: 'center 55%', scrub: 0.8 } });
  gsap.from('.candles.big rect', { scaleY: 0, transformOrigin: '50% 50%', stagger: 0.02, duration: 0.6, ease: 'power2.out', scrollTrigger: { trigger: '.dash', start: 'top 60%' } });
}

/* ---------- Let's Talk ---------- */
const talk = $('[data-talk]');
talk.innerHTML = talk.innerHTML.repeat(2);
if (!reduced) {
  gsap.fromTo(talk, { xPercent: 0 }, { xPercent: -40, ease: 'none', scrollTrigger: { trigger: '.talk', start: 'top bottom', end: 'bottom top', scrub: 0.5, onUpdate: (s) => sceneProgress('discs', s.progress) } });
}

/* ---------- 3D scenes (lazy) ---------- */
const sceneMap = {};
function sceneProgress(name, p) { sceneMap[name]?.progress(p); }

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

if (hasWebGL()) {
  const canvases = $$('canvas[data-scene]');
  const io = new IntersectionObserver(async (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      const name = e.target.dataset.scene;
      const [{ mount }, all] = await Promise.all([import('./scenes/core.js'), import('./scenes/scenes.js')]);
      const opts = { reduced, env: name === 'helix' || name === 'discs' };
      const s = mount(e.target, all[name], opts);
      sceneMap[name] = s;
      scenes.push(s);
      if (name === 'cube') ScrollTrigger.create({ trigger: '.capital', start: 'top bottom', end: 'bottom top', onUpdate: (st) => s.progress(st.progress) });
      if (name === 'helix') ScrollTrigger.create({ trigger: '.earn', start: 'top bottom', end: 'bottom top', onUpdate: (st) => s.progress(st.progress) });
      if (reduced) s.progress(name === 'timeline' ? 1 : 0.5);
    }
  }, { rootMargin: '600px 0px' });
  canvases.forEach((c) => io.observe(c));
} else {
  document.documentElement.classList.add('no-webgl');
}

addEventListener('load', () => ScrollTrigger.refresh());
