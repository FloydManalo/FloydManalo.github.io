/* Sidebar extras: the group labels, the number beside each menu item, the clock, and closing the menu on phones. */
(async () => {
  const side = document.querySelector('aside'),
    $ = (s) => document.querySelector(s),
    mk = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x != null) e.textContent = x;
      return e;
    };
  if (!side) return;
  /* phones and tablets: tap outside or press Escape to close the menu */
  addEventListener(
    'click',
    (e) => {
      if (!e.target.closest('aside,#menu')) side.classList.remove('open');
    },
    true,
  );
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') side.classList.remove('open');
  });
  [
    ['Explore', 0],
    ['Portfolio', 1],
  ].forEach(([t, i]) => {
    const g = side.querySelectorAll('nav .grp')[i];
    if (g) g.prepend(mk('div', 'slabel', t));
  });
  const counts = [
    ['#blog', '#blog .post'],
    ['#projects', '#projects .prow'],
    ['#certifications', '#certifications .cc'],
    ['#experience', '#experience .xrow'],
  ];
  function paint() {
    counts.forEach(([h, sel]) => {
      const a = side.querySelector('nav a[href="' + h + '"]');
      if (!a) return;
      a.querySelector('.cnt')?.remove();
      const n = document.querySelectorAll(sel).length;
      if (n > 0) a.append(mk('span', 'cnt', String(n)));
    });
  }
  paint();
  let t = 0;
  const later = () => {
    if (!t)
      t = setTimeout(() => {
        t = 0;
        paint();
      }, 250);
  };
  new MutationObserver(later).observe($('main'), { childList: true, subtree: true });
  addEventListener('hashchange', later);
  const foot = side.querySelector('.foot');
  if (foot) {
    const clock = mk('div', 'sidetime'),
      lab = mk('span', null, 'GMT+8'),
      tm = mk('span');
    clock.append(lab, tm);
    foot.prepend(clock);
    const tick = () => {
      try {
        tm.textContent = new Date().toLocaleTimeString('en', {
          timeZone: 'Asia/Manila',
          hour: 'numeric',
          minute: '2-digit',
        });
      } catch (e) {}
    };
    tick();
    setInterval(tick, 30000);
  }
  /* Cursor effects switch: ring, dot, following robot and click sparks. The choice is remembered. */
  const row = side.querySelector('.themes');
  if (row) {
    const b = mk('button');
    b.id = 'fxbtn';
    b.type = 'button';
    b.innerHTML = '<i data-lucide="mouse-pointer-2"></i>';
    row.append(b);
    let fx = true;
    try {
      fx = localStorage.getItem('cursorfx') !== 'off';
    } catch (e) {}
    const apply = () => {
      document.body.classList.toggle('nofx', !fx);
      document.body.classList.toggle('fancy', fx && matchMedia('(pointer:fine)').matches);
      b.setAttribute('aria-pressed', String(fx));
      b.title = fx ? 'Turn cursor effects off' : 'Turn cursor effects on';
      b.setAttribute('aria-label', b.title);
    };
    apply();
    b.onclick = () => {
      fx = !fx;
      try {
        localStorage.setItem('cursorfx', fx ? 'on' : 'off');
      } catch (e) {}
      apply();
    };
  }
  window.lucide && lucide.createIcons();
})();
