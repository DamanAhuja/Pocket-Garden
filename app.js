// Tap to plant. Each flower grows its stem, then opens its petals.
const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const countEl = document.getElementById('count');
const flowers = [];
let COLORS = ['#ff6b8b', '#ffc145', '#7c5cff', '#4dd4ac', '#ff9f43'];
let STEM = '#4dd4ac';

// Remix knobs (olive.json): Olive serves the values as olive-knobs.json next to the page.
// Anywhere else the file isn't there and the garden keeps its own look.
fetch('olive-knobs.json').then((r) => (r.ok ? r.json() : null)).then((k) => {
  if (!k) return;
  if (k.title) document.querySelector('h1').textContent = k.title;
  if (k.tagline) document.querySelector('header p').textContent = k.tagline;
  if (k.mixed === false && k.flower) COLORS = [k.flower];
  if (k.stem) STEM = k.stem;
  flowers.forEach((f, i) => { f.color = COLORS[i % COLORS.length]; });
}).catch(() => {});

function resize() {
  const r = canvas.getBoundingClientRect();
  canvas.width = r.width * devicePixelRatio;
  canvas.height = r.height * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}
addEventListener('resize', resize);
resize();

function plant(x, y) {
  const r = canvas.getBoundingClientRect();
  flowers.push({
    x: x - r.left,
    base: r.height,
    top: Math.max(40, y - r.top),
    color: COLORS[flowers.length % COLORS.length],
    petals: 5 + Math.floor(Math.random() * 4),
    age: 0,
  });
  countEl.textContent = flowers.length + (flowers.length === 1 ? ' flower' : ' flowers');
}

canvas.addEventListener('pointerdown', (e) => plant(e.clientX, e.clientY));
document.getElementById('clear').addEventListener('click', () => {
  flowers.length = 0;
  countEl.textContent = '0 flowers';
});

function draw(t) {
  const r = canvas.getBoundingClientRect();
  ctx.clearRect(0, 0, r.width, r.height);
  for (const f of flowers) {
    f.age = Math.min(f.age + 0.02, 1);
    const grow = Math.min(f.age / 0.6, 1);
    const bloom = Math.max((f.age - 0.6) / 0.4, 0);
    const sway = Math.sin(t / 900 + f.x) * 6 * grow;
    const headY = f.base - (f.base - f.top) * grow;

    ctx.strokeStyle = STEM;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(f.x, f.base);
    ctx.quadraticCurveTo(f.x, (f.base + headY) / 2, f.x + sway, headY);
    ctx.stroke();

    if (bloom > 0) {
      const size = 14 * bloom;
      ctx.fillStyle = f.color;
      for (let i = 0; i < f.petals; i++) {
        const a = (i / f.petals) * Math.PI * 2 + t / 3000;
        ctx.beginPath();
        ctx.ellipse(f.x + sway + Math.cos(a) * size, headY + Math.sin(a) * size, size * 0.7, size * 0.4, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(f.x + sway, headY, size * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

// Start with a few flowers so the card is never empty.
const start = canvas.getBoundingClientRect();
[0.25, 0.5, 0.75].forEach((p, i) => plant(start.left + start.width * p, start.top + start.height * (0.35 + i * 0.1)));
