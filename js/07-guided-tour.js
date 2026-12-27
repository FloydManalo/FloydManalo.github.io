/* The guided tour. The robot flies to each part of the site and says a line about it.
   To change what it says, edit the list near the top. */
(function () {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* phones and tablets: the sidebar is a drawer, and the Ask button is in the top bar */
  const small = () => innerWidth <= 1024;
  /* each stop: [what to point at, what to say, face, move, where it is].
     'fixed' = always on screen, so no scrolling. 'drawer' = inside the sidebar, so phones open it first.
     Each line tells Floyd's story; a function reads the live page so counts and titles stay current */
  const steps = [
    [
      '',
      "Hi! I'm Floyd's tour buddy. Let me tell you who he is. It only takes a minute!",
      'wow',
      'jump',
    ],
    [
      '.hero h1',
      'Meet Floyd, a first-year CS student at BatStateU. He builds web interfaces, maps with satellite data, and is diving into machine learning.',
      'happy',
      'spin',
    ],
    [
      '.stacks h2',
      'He maps with QGIS, ArcGIS and Google Earth Engine, and codes in Python, C++ and JavaScript. Beep boop!',
      'wow',
      'jump',
    ],
    [
      '#blog h2',
      () => {
        const t = document.querySelector('#blog h3, #blog h4');
        return (
          'He writes about student life too.' +
          (t ? ' Start with \u201c' + (t.firstChild || t).textContent.trim() + '\u201d.' : '')
        );
      },
      'think',
      'wiggle',
    ],
    [
      '#projects h2',
      'He made LAMBING, a guide to healthcare AI systems, and is building VogGuard PH, a vog early-warning idea for farms near Taal.',
      'love',
      'jump',
    ],
    [
      '#organizations h2',
      "He joined PhilSA's Space Business Innovation Camp and DICT's data analytics training, and he's applying to be a UN Online Volunteer who reads satellite images to track forests.",
      'cool',
      'wiggle',
    ],
    [
      '#certifications h2',
      () => {
        const c = document.querySelectorAll('#certifications .cc').length;
        return (
          (c || 'Several') +
          ' certificates so far, including NASA Open Science 101 and AWS Community Day. To the stars!'
        );
      },
      'wow',
      'spin',
    ],
    [
      '#github h2',
      'His GitHub, where the building happens. Every square is a day.',
      'happy',
      'jump',
    ],
    [
      () => (small() ? '#menu' : 'aside nav'),
      () =>
        small()
          ? 'This button opens the sidebar. Every page is in there, so you can hop anywhere.'
          : 'This is the sidebar. Every page is in here, so you can hop anywhere.',
      'happy',
      'wiggle',
      'fixed',
    ],
    [
      'aside a.chat',
      "Drop by the community chat and say hi! Away from code, he's into music, painting and Stardew Valley.",
      'love',
      'jump',
      'drawer',
    ],
    [
      () => (small() ? '#topask' : '#askbtn'),
      "And if you need to ask anything, I'm here! Just press Ask.",
      'happy',
      'poke',
      'fixed',
    ],
  ];
  window.TOUR = steps; /* Site settings can replace these lines */
  const make = (id, html) => {
    const d = document.createElement('div');
    d.id = id;
    d.innerHTML = html;
    document.body.append(d);
    return d;
  };
  const moves = {
    poke: [
      { transform: 'none' },
      { transform: 'translateY(-12px)' },
      { transform: 'none' },
      { transform: 'translateY(-12px)' },
      { transform: 'none' },
    ],
    spin: [{ rotate: '0deg' }, { rotate: '360deg' }],
    jump: [
      { scale: '1' },
      { scale: '1.3 .7' },
      { scale: '.8 1.3', transform: 'translateY(-30px)' },
      { scale: '1' },
    ],
    wiggle: [{ rotate: '0deg' }, { rotate: '-18deg' }, { rotate: '18deg' }, { rotate: '0deg' }],
  };
  /* opens or closes the sidebar on phones; it only closes what the tour opened */
  let opened = false;
  function drawer(on) {
    const side = document.querySelector('aside');
    if (on && !small()) {
      if (document.body.classList.contains('noside')) document.getElementById('menu').click();
      return;
    }
    if (on || opened) side.classList.toggle('open', on);
    opened = on;
  }
  let under = false; /* stand below the thing and look up at it, instead of beside it */
  let n = 0,
    bot,
    bar,
    lit,
    timer;
  const pal = document.getElementById('pal');
  function burst(x, y) {
    if (calm) return;
    for (let i = 0; i < 10; i++) {
      const s = document.createElement('b');
      s.className = 'spark';
      s.textContent = ['\u2665', '\u2605', '\u2726'][i % 3];
      s.style.cssText = `left:${x}px;top:${y}px;color:${['#0059ff', '#7aa8ff', '#0059ff'][i % 3]}`;
      document.body.append(s);
      s.animate(
        [
          { opacity: 1 },
          {
            transform: `translate(${Math.cos(i * 0.63) * 80}px,${Math.sin(i * 0.63) * 80}px)`,
            opacity: 0,
          },
        ],
        { duration: 900, easing: 'ease-out' },
      ).onfinish = () => s.remove();
    }
  }
  function show() {
    const [where, line, mood, move, spot] = steps[n],
      sel = typeof where === 'function' ? where() : where,
      text = typeof line === 'function' ? line() : line,
      el = sel ? document.querySelector(sel) : null;
    lit && lit.classList.remove('lit');
    lit = el;
    el && el.classList.add('lit');
    /* the wait lets the drawer's own "tap outside to close" run first */
    setTimeout(() => bot && !finishing && drawer(spot === 'drawer' && lit === el), 0);
    under = !!spot && small();
    if (spot) scrollId++;
    if (el && !spot) {
      const rr = el.getBoundingClientRect();
      glideTo(
        Math.max(
          0,
          Math.min(
            document.documentElement.scrollHeight - innerHeight,
            scrollY + rr.top + rr.height / 2 - innerHeight / 2,
          ),
        ),
      );
    } else if (!el) glideTo(0);
    const face = bot.firstChild,
      say = bot.lastChild;
    face.className = 'face ' + mood;
    typeInto(say, text);
    if (!calm) face.animate(moves[move], { duration: 800, delay: 1200 });
    setTimeout(
      () => {
        if (bot && lit === el && !finishing) burst(bx + 21, by + 17);
      },
      calm ? 0 : 1700,
    );
    bar.children[1].textContent = `${n + 1} / ${steps.length}`;
    bar.children[2].textContent = n === steps.length - 1 ? 'Finish' : 'Next';
    clearTimeout(timer);
    timer = setTimeout(advance, 3600 + text.length * 45);
  }
  let bx = 0,
    by = 0,
    vx = 0,
    vy = 0,
    goal = null,
    finishing = false,
    timer2,
    scrollId = 0;
  function glideTo(y) {
    const id = ++scrollId,
      from = scrollY,
      dist = y - from;
    if (calm || Math.abs(dist) < 2) {
      scrollTo({ top: y, behavior: 'instant' });
      return;
    }
    const dur = Math.min(2600, Math.max(1200, Math.abs(dist) * 1.1)),
      t0 = performance.now();
    (function step(now) {
      if (id !== scrollId) return;
      const p = Math.min(1, (now - t0) / dur),
        e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      scrollTo({ top: from + dist * e, behavior: 'instant' });
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  function finish() {
    if (finishing || !bot) return;
    finishing = true;
    clearTimeout(timer);
    const face = bot.firstChild,
      say = bot.lastChild;
    drawer(false);
    bar.style.display = 'none';
    lit && lit.classList.remove('lit');
    lit = null;
    face.className = 'face happy';
    typeInto(say, 'That was Floyd in a nutshell. Thanks for visiting!');
    const h1 = document.querySelector('.hero h1');
    glideTo(0);
    goal = () => {
      const r = h1.getBoundingClientRect();
      return {
        x: Math.min(innerWidth - 270, Math.max(8, r.right + 28)),
        y: Math.max(24, r.top - 12),
      };
    };
    timer2 = setTimeout(() => {
      if (!bot) return;
      say.textContent = '';
      face.className = 'face wink';
      goal = () => ({ x: innerWidth + 160, y: -180 });
      timer2 = setTimeout(() => {
        if (!bot) return;
        burst(innerWidth - 70, 70);
        bot.style.transition = 'opacity .5s';
        bot.style.opacity = 0;
        timer2 = setTimeout(end, 520);
      }, 1700);
    }, 4200);
  }
  function fly() {
    if (!bot) return;
    let r = { right: innerWidth / 2 - 60, top: innerHeight / 2 - 70 };
    if (lit) {
      const range = document.createRange();
      range.selectNodeContents(lit);
      r = range.getBoundingClientRect();
    }
    const t = Date.now() / 300;
    const box = lit && lit.getBoundingClientRect(),
      below = under && !goal && box && box.width;
    const inMenu = below && steps[n][4] === 'drawer';
    const g = inMenu
      ? { x: r.right + 16, y: box.top + box.height / 2 - 17 } /* beside the words in the menu */
      : below
        ? {
            x: Math.min(innerWidth - 54, Math.max(10, box.left + box.width / 2 - 21)),
            y: box.bottom + 24,
          }
        : goal && goal();
    const x = g ? g.x : Math.min(innerWidth - 270, Math.max(8, r.right + 28)),
      y = g ? g.y : Math.min(innerHeight - 110, Math.max(24, r.top - 12));
    let dx, dy;
    if (calm) {
      dx = x - bx;
      dy = y - by;
      bx = x;
      by = y;
    } else {
      vx = (vx + (x - bx) * 0.004) * 0.9;
      vy = (vy + (y - by) * 0.004) * 0.9;
      dx = vx;
      dy = vy;
      bx += vx;
      by += vy;
    }
    const far = Math.min(1, Math.hypot(x - bx, y - by) / 150);
    bot.style.translate = `${bx + (calm ? 0 : Math.sin(t) * 14 * far)}px ${by + (calm ? 0 : Math.cos(t) * 14 * far)}px`;
    bot.style.rotate = `${Math.max(-14, Math.min(14, dx * 1.5))}deg`;
    bot.firstChild
      .querySelectorAll('i')
      .forEach(
        (i) =>
          (i.style.translate = `${Math.max(-6, Math.min(6, dx))}px ${below && !inMenu ? -6 : Math.max(-6, Math.min(6, dy))}px`),
      );
    /* near the right edge the speech bubble slides left, so it stays on the screen */
    bot.lastChild.style.left = below
      ? Math.min(0, innerWidth - 10 - bot.lastChild.offsetWidth - bx) + 'px'
      : '';
    bot.lastChild.classList.toggle('up', !!inMenu || by > innerHeight - 240);
    requestAnimationFrame(fly);
  }
  function advance() {
    if (finishing) return;
    if (n === steps.length - 1) finish();
    else {
      n++;
      show();
    }
  }
  function end() {
    if (!bot) return;
    clearTimeout(timer);
    clearTimeout(timer2);
    scrollId++;
    goal = null;
    finishing = false;
    drawer(false);
    bot.remove();
    bar.remove();
    bot = null;
    lit && lit.classList.remove('lit');
    pal.style.display = '';
    scrollTo({ top: 0, behavior: 'instant' });
  }
  function start() {
    if (bot) return;
    if (location.hash && location.hash !== '#home') {
      history.replaceState(null, '', location.pathname + location.search);
      route();
    }
    n = 0;
    vx = vy = 0;
    goal = null;
    finishing = false;
    pal.style.display = 'none';
    bot = make(
      'guide',
      '<div class="face"><i></i><i></i></div><div id="say" aria-live="polite"></div>',
    );
    bx = innerWidth / 2;
    by = innerHeight / 2;
    bar = make(
      'bar',
      '<button>Back</button><span></span><button class="yes">Next</button><button>Skip</button>',
    );
    const [back, , next, skip] = bar.children;
    back.onclick = () => {
      if (finishing) return;
      n = Math.max(0, n - 1);
      show();
    };
    next.onclick = advance;
    skip.onclick = end;
    show();
    fly();
  }
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') end();
  });
  addEventListener('hashchange', end);
  document
    .querySelector('aside a.chat')
    .insertAdjacentHTML(
      'afterend',
      '<button id="again"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>Take the tour</button>',
    );
  document.getElementById('again').onclick = start;
  let seen;
  try {
    seen = sessionStorage.getItem('toured');
  } catch (e) {}
  if (!seen && (!location.hash || location.hash === '#home')) {
    const ask = make(
      'ask',
      '<div role="dialog" aria-label="Site tour"><div class="face happy" style="margin:8px auto 16px"><i></i><i></i></div><h3>Want a quick tour?</h3><p>My robot will tell you who Floyd is and what he builds.</p><button class="yes">Yes, show me</button><button>No thanks</button></div>',
    );
    const [yes, no] = ask.querySelectorAll('button');
    const close = () => {
      ask.remove();
      try {
        sessionStorage.setItem('toured', '1');
      } catch (e) {}
    };
    yes.onclick = () => {
      close();
      start();
    };
    no.onclick = close;
  }
})();
