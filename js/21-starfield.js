/* Dark mode: a night sky behind the page. Stars twinkle, a faint Milky Way band crosses the screen, and a shooting star appears now and then. */
(function () {
  const cv = document.createElement('canvas');
  cv.id = 'stars';
  cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const c = cv.getContext('2d'),
    root = document.documentElement,
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    dark = matchMedia('(prefers-color-scheme:dark)');
  let W = 0,
    H = 0,
    stars = [],
    shoots = [],
    nextShoot = 0,
    running = false;
  const isDark = () =>
    root.dataset.theme === 'dark' || (root.dataset.theme !== 'light' && dark.matches);
  const tint = ['#fffffc', '#fffffc', '#cfe0ff', '#aecbff', '#fffffc'];
  function build() {
    frozen = '';
    const dpr = Math.min(innerWidth > 1024 ? 2 : 1.5, devicePixelRatio || 1);
    W = innerWidth;
    H = innerHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = [];
    const n = Math.round((W * H) / 2600),
      band = Math.round(n * 0.9);
    for (let i = 0; i < n; i++)
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() < 0.06 ? 1.5 : Math.random() * 0.9 + 0.3,
        a: Math.random() * 0.6 + 0.3,
        sp: Math.random() * 1.8 + 0.5,
        ph: Math.random() * 6.28,
        col: tint[(Math.random() * tint.length) | 0],
      });
    for (let i = 0; i < band; i++) {
      const t = Math.random(),
        off = (Math.random() + Math.random() + Math.random() - 1.5) * H * 0.17;
      stars.push({
        x: t * W * 1.1 - W * 0.05 + off * 0.45,
        y: H * 0.95 - t * H * 0.9 + off * 0.9,
        r: Math.random() * 0.7 + 0.25,
        a: Math.random() * 0.45 + 0.2,
        sp: Math.random() * 1.4 + 0.4,
        ph: Math.random() * 6.28,
        col: '#bcd3ff',
      });
    }
  }
  let drawnAt = 0,
    frozen = '';
  function frame(now) {
    if (!running) return;
    if (!calm && now - drawnAt < 32) {
      requestAnimationFrame(frame);
      return;
    }
    drawnAt = now;
    const quiet = calm,
      size = W + 'x' + H + ':' + cv.width;
    if (quiet && frozen === size) {
      if (!calm) requestAnimationFrame(frame);
      return;
    }
    frozen = quiet ? size : '';
    c.clearRect(0, 0, W, H);
    const t = now / 1000;
    for (const s of stars) {
      const tw = quiet ? 1 : 0.55 + 0.45 * Math.sin(t * s.sp + s.ph);
      c.globalAlpha = s.a * tw;
      c.fillStyle = s.col;
      if (s.r > 1) {
        c.beginPath();
        c.arc(s.x, s.y, s.r, 0, 7);
        c.fill();
      } else c.fillRect(s.x, s.y, s.r * 1.6, s.r * 1.6);
    }
    c.globalAlpha = 1;
    if (!quiet) {
      if (now > nextShoot) {
        const n = Math.random() < 0.3 ? 2 : 1;
        for (let i = 0; i < n; i++)
          shoots.push({
            x: Math.random() * W * 0.9 + W * 0.05,
            y: Math.random() * H * 0.5,
            vx: 7 + Math.random() * 5,
            vy: 3 + Math.random() * 3,
            life: 1,
          });
        nextShoot = now + 1800 + Math.random() * 3200;
      }
      for (let i = shoots.length - 1; i >= 0; i--) {
        const s = shoots[i],
          g = c.createLinearGradient(s.x, s.y, s.x - s.vx * 9, s.y - s.vy * 9);
        g.addColorStop(0, 'rgba(255,255,252,' + s.life + ')');
        g.addColorStop(1, 'rgba(255,255,252,0)');
        c.strokeStyle = g;
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(s.x, s.y);
        c.lineTo(s.x - s.vx * 9, s.y - s.vy * 9);
        c.stroke();
        s.x += s.vx * 2;
        s.y += s.vy * 2;
        s.life -= 0.036;
        if (s.life <= 0) shoots.splice(i, 1);
      }
    }
    if (!calm) requestAnimationFrame(frame);
  }
  function sync() {
    const on = isDark();
    cv.style.display = on ? '' : 'none';
    if (on && !running) {
      running = true;
      build();
      nextShoot = performance.now() + 1500;
      requestAnimationFrame(frame);
    } else if (!on) running = false;
  }
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  dark.addEventListener('change', sync);
  let rt;
  addEventListener('resize', () => {
    if (innerWidth <= 1024 && innerWidth === W) return;
    /* phones: ignore the address bar sliding in and out */ clearTimeout(rt);
    rt = setTimeout(() => {
      if (running) {
        build();
        if (calm) frame(0);
      }
    }, 150);
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && running && !calm) {
      running = false;
      sync();
    }
  });
  sync();
})();

/* soft dark backing behind text on every page, so the stars never cut into it */
(function () {
  const s = document.createElement('style');
  s.textContent = `
main section.snip{background:none!important;box-shadow:none!important;position:relative;z-index:0}
main section.snip::before,.amore>div::before{content:'';position:absolute;z-index:-1;pointer-events:none;background:rgba(0,0,0,.8);box-shadow:0 0 30px 24px rgba(0,0,0,.8);border-radius:28px}
main section.snip::before{inset:40px calc(max(6vw,24px) - 14px)}
.amore>div{position:relative;z-index:0}
.amore>div::before{inset:-4px -10px}
#about .acenter::before,.moonfoot::before{content:'';position:absolute;z-index:-1;pointer-events:none;left:50%;translate:-50% 0;background:radial-gradient(closest-side,rgba(0,0,0,.92) 62%,transparent)}
#about .acenter::before{top:-60px;bottom:-60px;width:min(680px,120%)}
.moonfoot{position:relative;z-index:0}
.moonfoot::before{top:0;height:250px;width:min(700px,100%)}`;
  document.head.append(s);
})();
