/* The robot that follows your cursor, plus the blue dot and ring cursor. say() makes the robot talk,
   and follow() moves it a little closer to the mouse on every frame. */
const pal = document.getElementById('pal'),
  talk = pal.querySelector('span');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let tx = innerWidth - 90,
  ty = innerHeight - 90,
  px = tx,
  py = ty,
  mx = tx,
  my = ty,
  quiet,
  calm,
  nap,
  mode = 'idle',
  calmT,
  noticeT;
function typeInto(el, text) {
  clearInterval(el._t);
  if (still) {
    el.textContent = text;
    return;
  }
  el.textContent = '';
  let i = 0;
  el._t = setInterval(() => {
    el.textContent = text.slice(0, ++i);
    if (i >= text.length) clearInterval(el._t);
  }, 28);
}
function say(text, mood) {
  typeInto(talk, text);
  pal.className = mood;
  clearTimeout(quiet);
  quiet = setTimeout(
    () => {
      talk.textContent = '';
      pal.className = '';
    },
    1800 + text.length * 30,
  );
}
function rest() {
  clearTimeout(nap);
  nap = setTimeout(() => say('zzz...', 'sleep'), 30000);
}
const bang = document.createElement('em');
bang.id = 'bang';
bang.textContent = '!';
bang.setAttribute('aria-hidden', 'true');
pal.append(bang);
const chase = () => {
  tx = Math.min(mx + 30, innerWidth - 64);
  ty = Math.min(my + 30, innerHeight - 54);
};
/* idle -> notice (surprised "!", about 320ms) -> chase -> back to idle after 3s without movement */
function aim(e, skip) {
  if (e.pointerType === 'touch') {
    rest();
    return;
  }
  mx = e.clientX;
  my = e.clientY;
  rest();
  clearTimeout(calmT);
  calmT = setTimeout(() => {
    mode = 'idle';
    if (!talk.textContent) pal.className = '';
  }, 3000);
  if (still) return;
  if (mode === 'chase') {
    chase();
    return;
  }
  if (mode === 'notice') return;
  if (skip) {
    mode = 'chase';
    chase();
    return;
  }
  mode = 'notice';
  clearTimeout(quiet);
  talk.textContent = '';
  pal.className = 'wow';
  bang.style.opacity = 1;
  bang.animate(
    [
      { transform: 'scale(.3) translateY(8px)' },
      { transform: 'scale(1.25)', offset: 0.6 },
      { transform: 'scale(1)' },
    ],
    { duration: 180 },
  );
  noticeT = setTimeout(() => {
    bang.style.opacity = 0;
    if (pal.className === 'wow') pal.className = '';
    mode = 'chase';
    chase();
  }, 320);
}
addEventListener('pointermove', aim);
addEventListener('pointerdown', (e) => {
  aim(e, true);
  const t = e.target.closest('a,button');
  if (!t) say(['Hello!', 'That tickles!', 'Keep exploring!'][(Math.random() * 3) | 0], 'happy');
  else if (t.dataset.t) say('Ooh, new lights!', 'wow');
  else say('Let us go see!', 'happy');
});
let prev = performance.now();
function follow(now = prev) {
  const frames = Math.min(6, (now - prev) / 16.7) || 1;
  prev = now;
  const d = Math.hypot(tx - px, ty - py),
    k = mode === 'chase' ? 0.008 + Math.min(0.01, d / 25000) : mode === 'idle' ? 0.03 : 0,
    ease = 1 - Math.pow(1 - k, frames);
  px += (tx - px) * ease;
  py += (ty - py) * ease;
  const t = Date.now(),
    idle = mode === 'idle' && !still,
    ox = idle ? Math.sin(t / 1800) * 5 : 0,
    oy = still ? 0 : Math.sin(t / (idle ? 950 : 700)) * (idle ? 4 : 3);
  pal.style.transform = `translate(${px + ox}px,${py + oy}px) rotate(${Math.max(-12, Math.min(12, (tx - px) * 0.08))}deg) scale(.77)`;
  pal.style.setProperty('--ex', Math.max(-5, Math.min(5, (mx - px - 27) / 20)) + 'px');
  pal.style.setProperty('--ey', Math.max(-4, Math.min(4, (my - py - 22) / 20)) + 'px');
  requestAnimationFrame(follow);
}
setInterval(() => {
  if (!pal.className) {
    pal.className = 'blink';
    calm = setTimeout(() => {
      if (pal.className === 'blink') pal.className = '';
    }, 150);
  }
}, 3500);
follow();
rest();
say('Hi, I am your guide!', 'happy');
const lines = [
  'Psst, check out the projects!',
  'I love maps. Do you?',
  'Still learning, still building!',
  'Python is one of our favorites.',
  'Nice to have you here!',
];
let last = 0;
(function chat() {
  setTimeout(
    () => {
      if (!pal.className && !document.hidden && mode === 'idle') {
        last = (last + 1 + ((Math.random() * (lines.length - 1)) | 0)) % lines.length;
        say(lines[last], 'happy');
      }
      chat();
    },
    7000 + Math.random() * 7000,
  );
})();
if (matchMedia('(pointer:fine)').matches) {
  const make = (id) => {
    const d = document.createElement('div');
    d.id = id;
    d.className = 'cur';
    document.body.append(d);
    return d;
  };
  const ring = make('ring'),
    dot = make('dot');
  let cx = 0,
    cy = 0,
    rx = 0,
    ry = 0;
  document.body.classList.add('fancy');
  /* an embedded site draws its own cursor and stops telling us where the mouse is, so hide ours there */
  const inside = (e) => e.target.tagName === 'IFRAME';
  addEventListener('pointerover', (e) => {
    if (inside(e)) dot.style.opacity = ring.style.opacity = 0;
  });
  addEventListener('pointermove', (e) => {
    if (inside(e)) return;
    cx = e.clientX;
    cy = e.clientY;
    if (!dot.style.opacity || dot.style.opacity === '0') {
      rx = cx;
      ry = cy;
    }
    dot.style.opacity = ring.style.opacity = 1;
    dot.style.transform = `translate(${cx}px,${cy}px)`;
    ring.classList.toggle('hot', !!e.target.closest('a,button'));
  });
  document.documentElement.addEventListener(
    'pointerleave',
    () => (dot.style.opacity = ring.style.opacity = 0),
  );
  addEventListener('pointerdown', () => ring.classList.add('press'));
  addEventListener('pointerup', () => ring.classList.remove('press'));
  let seen = performance.now();
  (function glide(now = seen) {
    const k = still ? 1 : 1 - Math.pow(0.82, Math.min(6, (now - seen) / 16.7) || 1);
    seen = now;
    rx += (cx - rx) * k;
    ry += (cy - ry) * k;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    requestAnimationFrame(glide);
  })();
}
