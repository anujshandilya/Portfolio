const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Images: try .jpg, .jpeg, .png; keep the placeholder if none exist
document.querySelectorAll('img[data-name]').forEach(img => {
  const queue = ['jpeg', 'png', 'JPG', 'JPEG'];
  const next = () => queue.length ? img.src = `${img.dataset.name}.${queue.shift()}` : img.remove();
  img.addEventListener('error', next);
  img.addEventListener('load', () => img.parentElement.querySelector('.initials')?.remove());
  if (img.complete) img.naturalWidth ? img.parentElement.querySelector('.initials')?.remove() : next();
});

// Reveal on scroll
const observer = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('visible');
  e.target.querySelectorAll('[data-count]').forEach(countUp);
  observer.unobserve(e.target);
}), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

function countUp(el) {
  if (calm) return;
  const end = Number(el.dataset.count), d = Number(el.dataset.decimals || 0), t0 = performance.now();
  (function step(t) {
    const p = Math.min(Math.max((t - t0) / 1200, 0), 1);
    el.textContent = (end * (1 - Math.pow(1 - p, 3))).toFixed(d);
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}

// Scroll parallax
const progress = document.querySelector('.progress');
let ticking = false;
function onScroll() {
  const y = scrollY, h = innerHeight, wide = innerWidth > 1000;
  progress.style.transform = `scaleX(${y / Math.max(document.body.scrollHeight - h, 1)})`;
  ticking = false;
  if (calm) return;
  document.querySelectorAll('[data-speed]').forEach(el => {
    const text = el.matches('.hero-content, .portrait-wrap');
    el.style.transform = text && !wide ? '' : `translate3d(0, ${y * el.dataset.speed}px, 0)`;
    if (el.matches('.hero-content')) el.style.opacity = wide ? Math.max(1 - y / (h * 1.1), 0) : 1;
  });
  document.querySelectorAll('[data-drift], [data-drift-y]').forEach(el => {
    const offset = el.parentElement.getBoundingClientRect().top;
    el.style.setProperty('--drift', `${offset * (el.dataset.drift || el.dataset.driftY)}px`);
  });
  const img = document.querySelector('.data-frame img');
  if (img) {
    const r = img.parentElement.getBoundingClientRect();
    const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - h / 2) / h));
    img.style.setProperty('--shift', `${p * r.height * .03}px`);
  }
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);
onScroll();

// Pointer effects
const glow = document.querySelector('.cursor-glow');
addEventListener('pointermove', e => {
  glow.style.left = `${e.clientX}px`;
  glow.style.top = `${e.clientY}px`;
  if (calm || e.pointerType !== 'mouse') return;
  const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
  document.querySelectorAll('[data-mouse]').forEach(el => {
    el.style.setProperty('--mx', `${x * el.dataset.mouse}px`);
    el.style.setProperty('--my', `${y * el.dataset.mouse}px`);
  });
});
document.querySelectorAll('.spot').forEach(card => {
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    card.style.setProperty('--x', `${px}px`);
    card.style.setProperty('--y', `${py}px`);
    if (calm || innerWidth < 801 || !card.hasAttribute('data-tilt')) return;
    card.style.transform = `perspective(1100px) rotateX(${(py / r.height - .5) * -2.2}deg) rotateY(${(px / r.width - .5) * 2.2}deg)`;
  });
  card.addEventListener('pointerleave', () => { if (card.hasAttribute('data-tilt')) card.style.transform = ''; });
});
document.querySelectorAll('[data-magnet]').forEach(b => {
  b.addEventListener('pointermove', e => {
    if (calm) return;
    const r = b.getBoundingClientRect();
    b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .3}px`;
  });
  b.addEventListener('pointerleave', () => b.style.translate = '');
});

// Star field with depth
const canvas = document.querySelector('.stars'), ctx = canvas.getContext('2d');
let stars = [];
function size() {
  canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight;
  stars = Array.from({ length: Math.min(130, canvas.width / 10) }, () => ({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, z: Math.random() * .9 + .1 }));
}
function draw() {
  if (scrollY < canvas.height) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    stars.forEach(s => {
      if (!calm) s.y -= s.z * .25;
      if (s.y < 0) s.y = canvas.height;
      const y = (s.y + scrollY * s.z * .5) % canvas.height;
      ctx.fillStyle = `rgba(200,220,255,${s.z * .6})`;
      ctx.beginPath(); ctx.arc(s.x, y, s.z * 1.5, 0, Math.PI * 2); ctx.fill();
    });
  }
  if (!calm) requestAnimationFrame(draw);
}
addEventListener('resize', size);
size(); draw();
