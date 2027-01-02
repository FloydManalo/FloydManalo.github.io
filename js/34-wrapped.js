/* 2026 Wrapped: a card on Home that opens a story-style recap with music.
   To change the story, edit SLIDES. To use your own song, put an mp3 you are allowed to use in assets/
   and add  wrappedSong: 'assets/wrapped.mp3'  to 01-config.js. Without it, Apple's preview plays. */
(() => {
  const ME = 'assets/about/',
    MINE = 'assets/wrapped/';
  /* title: words inside *stars* take the slide's accent colour */
  const SLIDES = [
    {
      hero: 'assets/profile.jpg',
      title: '2026 Wrapped',
      text: 'My first year in Computer Science.',
    },
    {
      title: 'I started *Computer Science*',
      text: 'Batangas State University, Alangilan.',
      pics: [ME + 'about-6.jpg'],
    },
    {
      title: 'I polished my *painting*',
      text: 'Brush in hand, paint on my skin.',
      pics: [MINE + 'paint.jpg'],
    },
    {
      title: 'I travelled to *lots of places*',
      text: 'Some of the best views came from the road.',
      pics: [MINE + 'travel.jpg'],
    },
    {
      title: '*3rd place*, team relay',
      text: 'Palarong PampiCStahan, TANGLAW: Pista ng ACCESS. November 2026.',
      pics: [MINE + 'relay.jpg'],
    },
    {
      title: 'From high school to *college*',
      text: 'Computer Science and Nursing. Two courses, still us.',
      pics: [MINE + 'us.jpg'],
    },
    {
      title: 'My *top songs*',
      rank: 'song' /* pictures: assets/wrapped/song-1.jpg to song-5.jpg */,
      rows: [
        ['Minamahal', 'Frank Ely'],
        ['Dream', 'Al Green'],
        ['Baby Come Back', 'Player'],
        ['Come and Get Your Love', 'Redbone'],
        ['Distant Lover', 'Marvin Gaye'],
      ],
    },
    {
      title: 'My *top artists*',
      rank: 'artist' /* pictures: artist-1.jpg to artist-5.jpg */,
      rows: [
        ['Yel', '475 minutes'],
        ['Silent Sanctuary'],
        ['Gloc-9'],
        ['Earl Agustin'],
        ['Mai Yamane'],
      ],
      note: 'Top podcast: Peenoise Podcast, 707 minutes.',
    },
    {
      title: 'Next: *2027*',
      text: 'More workshops, more building, and hopefully remote volunteer research.',
      pics: [MINE + 'next.jpg'],
    },
  ];
  const ACCENTS = ['#5b8cff', '#8fd0ff', '#3d7bff', '#a9b8ff'];
  const SECONDS = 5.5;

  const css = `
#wrapped.snip{padding-top:28px;padding-bottom:28px}
/* black and white like the rest of Home; colour on hover, or mid-screen on phones */
.wcard{filter:grayscale(1);transition:filter .45s}
.wcard:hover,.wcard:focus-within,.wcard.incolor{filter:none}
.wcard{position:relative;display:flex;align-items:center;width:100%;min-height:270px;padding:36px 44px;overflow:hidden;border-radius:24px;background:#000;color:#000;font-family:Outfit,system-ui,sans-serif}
.wcard canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.wcard>div{position:relative;z-index:1}
#wrapped .wcard h2{margin:0 0 26px;font-size:clamp(3rem,7.6vw,6.2rem);font-weight:400;letter-spacing:-.045em;line-height:.95;text-transform:uppercase;color:#000;transform:skewX(-11deg);transform-origin:0 100%;-webkit-text-stroke:.035em #000;filter:drop-shadow(0 1px 1px #0059ff)}
#wrapped .wcard h2 span{font-weight:700;letter-spacing:-.035em;margin-right:.04em;-webkit-text-stroke:.075em #000}
/* the button: dark, so it reads on every colour behind it */
.wgo{box-shadow:0 0 0 1.5px rgba(255,255,252,.28);display:inline-flex;align-items:center;gap:10px;height:48px;padding:0 26px;border:0;border-radius:99px;background:#000;color:#fffffc;font-family:inherit;font-size:1.15rem;font-weight:500;cursor:pointer;transition:transform .25s}
.wgo:hover{transform:scale(1.05)}
.wov{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(0,0,0,.93)}
.wstory{--acc:#5b8cff;position:relative;display:flex;flex-direction:column;width:min(960px,100%);height:min(880px,100%);padding:14px 22px 16px;overflow:hidden;border:1px solid #222a3d;border-radius:24px;background:#07090f;color:#fffffc;font-family:Outfit,system-ui,sans-serif}
/* the same moving blue and white as the Home card; the mask keeps it at the edges, away from the words */
.wstory .wsky{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;transition:opacity .5s;-webkit-mask:var(--glow);mask:var(--glow)}
.wstory{--glow:radial-gradient(62% 46% at 104% 34%,#000 45%,transparent),radial-gradient(70% 34% at 0 104%,#000 45%,transparent)}
.wstory.g1{--glow:radial-gradient(60% 44% at 104% 84%,#000 45%,transparent),radial-gradient(34% 30% at -4% 62%,#000 40%,transparent)}
.wstory.g2{--glow:radial-gradient(90% 34% at 50% 106%,#000 45%,transparent),radial-gradient(44% 34% at 106% 26%,#000 40%,transparent)}
.wstory.g0{--glow:radial-gradient(64% 50% at 106% 30%,#000 50%,transparent),radial-gradient(64% 50% at -6% 82%,#000 50%,transparent)}
.wstory>*{position:relative}
.wbars{display:flex;gap:4px}
.wbars i{flex:1;height:3px;border-radius:3px;background:#262c3a;overflow:hidden}
.wbars b{display:block;width:0;height:100%;background:#fffffc}
.wbars .done b{width:100%}
.wbars .now b{animation:wfill ${SECONDS}s linear forwards}
.wstory.held .wbars b{animation-play-state:paused}
@keyframes wfill{to{width:100%}}
.wtop,.wfoot{display:flex;align-items:center;gap:8px}
.wtop{margin-top:12px}
.wtop strong{flex:1;display:flex;align-items:center;gap:9px;font-weight:600}
/* the site's robot, small: round head, two eyes, blue antenna */
.wbot{position:relative;display:flex;align-items:center;justify-content:center;gap:5px;flex:none;width:32px;height:26px;margin-top:5px;border:2px solid #fffffc;border-radius:13px 13px 11px 11px;background:#000}
.wbot::before{content:'';position:absolute;top:-8px;width:6px;height:6px;border-radius:50%;background:#0059ff;box-shadow:0 4px 0 -2px #fffffc}
.wbot i{width:5px;height:8px;border-radius:5px;background:#fffffc;animation:wblink 3.6s infinite}
@keyframes wblink{0%,94%,100%{transform:none}97%{transform:scaleY(.2)}}
.wtop small{color:#8b93a7;font-variant-numeric:tabular-nums}
.wov button{display:inline-flex;align-items:center;justify-content:center;min-width:36px;height:36px;padding:0 8px;border:0;border-radius:99px;background:none;color:inherit;font:inherit;font-size:.95rem;cursor:pointer}
.wov button:hover{background:#1b2233}
.wov button:disabled{opacity:.25;cursor:default}
.wov button[hidden]{display:none}
.wstage{flex:1;min-height:0;display:flex;flex-direction:column;gap:12px;margin:18px 0 12px;cursor:pointer}
.wstage>*{animation:wup .6s both}
.wstage>*:nth-child(2){animation-delay:.08s}
.wstage>*:nth-child(3){animation-delay:.16s}
.wstage>*:nth-child(4){animation-delay:.24s}
@keyframes wup{from{opacity:0;transform:translateY(18px)}}
.wstage h3{margin:0;font-size:clamp(2rem,6.4vh,3.1rem);font-weight:700;letter-spacing:-.04em;line-height:1.04;color:#fffffc}
.wstage h3 em{font-style:normal;color:var(--acc)}
.wstage p{margin:0;color:#b9c0d2;font-size:1.05rem;line-height:1.45}
.wpics{flex:1;min-height:0;display:flex;flex-direction:column;gap:10px}
.wpics.wide{flex:0 0 auto;aspect-ratio:16/9;max-height:34%}
/* a dark fade over the top, so the title and buttons never sit on bright white */
.wstory .wshade{position:absolute;inset:0 0 auto;height:150px;background:linear-gradient(#07090f 45%,transparent);pointer-events:none}
.wrows img{flex:none;width:clamp(46px,9vh,76px);aspect-ratio:1;object-fit:cover;border-radius:6px}
.wrows img.artist{border-radius:50%}
.wrows+p{align-self:flex-start;padding:8px 18px;border-radius:99px;background:rgba(7,9,15,.82)}
.wov .wrows b{color:#fffffc}
/* photos in full colour, shown whole at their own shape and full sharpness */
.wpic{position:relative;flex:1;min-height:0}
.wpic img{position:absolute;inset:0;margin:auto;max-width:100%;max-height:100%;border-radius:16px}
.whero{overflow:hidden}
.whero img{width:100%;height:100%;object-fit:cover;border-radius:0}
body .cur{z-index:10001}
.whero{margin:auto;width:min(290px,76%,40vh);aspect-ratio:1;flex:none;border-radius:50%}
.whero~h3,.whero~p{text-align:center}
.whero~p{margin-bottom:auto}
.wrows{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;min-height:0}
.wrows{padding:4px 18px;border-radius:16px;background:rgba(7,9,15,.78)}
.wrows li:last-child{border:0}
.wrows li{display:flex;align-items:center;gap:14px;padding:clamp(5px,1.3vh,12px) 0;border-bottom:1px dashed #2b3348}
.wrows b{display:block;font-size:1.1rem;line-height:1.2}
.wrows span{color:#b9c0d2;font-size:.9rem}
.wrows i{flex:none;width:42px;height:42px;display:grid;place-items:center;border-radius:6px;background:#000;border:1px solid #222a3d;color:var(--acc);font-size:1.6rem;font-weight:800}
.wsong{margin-bottom:10px;color:#8b93a7;font-size:.8rem;text-align:center;text-decoration:none}
.wfoot{justify-content:space-between}
.wfoot a{color:#fffffc;font-weight:600;font-size:.9rem;text-decoration:none}
.wov .wfoot button{font-size:.82rem;padding:0 4px;white-space:nowrap}.wfoot a{white-space:nowrap}.wov .wfoot a,.wov .wfoot button:not(.wprev):not(.wnext),.wsong{padding:0 14px;height:36px;line-height:36px;border-radius:99px;background:rgba(7,9,15,.82)}.wsong{align-self:center;color:#fffffc}
.wov .wfoot .wprev,.wov .wfoot .wnext{flex:none;width:44px;height:44px;border:1px solid #2b3348;background:#0d1119;font-size:1.2rem}
.wov .wfoot .wnext{border:0;background:#fffffc;color:#07090f}
.wov .wfoot .wnext:hover{background:var(--acc)}
@media (max-width:640px){.wcard{min-height:230px;padding:30px 24px}#wrapped .wcard h2{font-size:clamp(2.7rem,13vw,3.6rem)}.wov{padding:0}.wstory{height:100%;width:100%;border:0;border-radius:0;padding-left:18px;padding-right:18px}.wstory .wshade{height:300px;background:linear-gradient(#07090f 60%,transparent)}.wstory .wfoot{gap:5px}.wov .wfoot a,.wov .wfoot button:not(.wprev):not(.wnext){padding:0 10px;font-size:.78rem}.wrows+p{border-radius:14px}}
@media (prefers-reduced-motion:reduce){.wstage>*,.wbot i{animation:none}}`;
  document.head.append(Object.assign(document.createElement('style'), { textContent: css }));

  const mk = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  /* ---------- the song: Apple's official 30-second preview of "Midnight Pretenders" by Tomoko Aran ---------- */
  let track = null;
  (async () => {
    /* not every country's store has every song, so try a few */
    for (const country of ['ph', 'us', 'jp']) {
      try {
        const r = await fetch(
            'https://itunes.apple.com/search?term=midnight+pretenders+tomoko+aran&entity=song&limit=25&country=' +
              country,
          ),
          d = await r.json();
        track = d.results.find(
          (t) =>
            t.previewUrl &&
            /tomoko aran|亜蘭/i.test(t.artistName) &&
            /midnight pretenders/i.test(t.trackName),
        );
        if (track) return;
      } catch (e) {
        /* not reachable: the recap stays silent */
      }
    }
  })();

  /* ---------- music: plays the song if there is one ---------- */
  function music() {
    const file = (window.SITE && SITE.wrappedSong) || (track && track.previewUrl);
    if (file) {
      const a = new Audio(file);
      a.loop = true;
      a.volume = 0.6;
      a.play().catch(() => {});
      return {
        pause: () => a.pause(),
        play: () => a.play().catch(() => {}),
        mute: (m) => (a.muted = m),
        stop: () => a.pause(),
      };
    }
    /* no song found: stay silent */
    return { pause() {}, play() {}, mute() {}, stop() {} };
  }

  /* ---------- colour halftone: redraws a photo as small dots that keep the photo's colours ---------- */
  const DOTS = [
    0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5,
  ]; /* a 4 by 4 pattern of cut-offs */
  function halftone(im, cell) {
    im.addEventListener(
      'load',
      () => {
        const sharp = 2 /* pixels drawn per screen pixel, so faces stay clear under the dots */,
          w = Math.round(im.clientWidth * sharp),
          h = Math.round(im.clientHeight * sharp),
          size = cell * sharp;
        if (!w || !h) return;
        const cv = mk('canvas');
        cv.width = w;
        cv.height = h;
        const g = cv.getContext('2d'),
          /* fill the space without stretching, like object-fit: cover */
          k = Math.max(w / im.naturalWidth, h / im.naturalHeight),
          sw = w / k,
          sh = h / k;
        g.imageSmoothingQuality = 'high';
        g.drawImage(
          im,
          (im.naturalWidth - sw) / 2,
          (im.naturalHeight - sh) / 2,
          sw,
          sh,
          0,
          0,
          w,
          h,
        );
        try {
          const d = g.getImageData(0, 0, w, h),
            p = d.data;
          for (let y = 0, n = 0; y < h; y++)
            for (let x = 0; x < w; x++, n += 4) {
              const light = Math.max(0.04, (p[n] * 0.3 + p[n + 1] * 0.59 + p[n + 2] * 0.11) / 255),
                cut = (DOTS[(((y / size) | 0) % 4) * 4 + (((x / size) | 0) % 4)] + 0.5) / 16,
                /* a dark or a bright dot; together they average out to the real colour */
                dark = 0.5,
                power = light > cut ? Math.min(1.5, (1 - (1 - light) * dark) / light) : dark;
              p[n] *= power;
              p[n + 1] *= power;
              p[n + 2] *= power;
            }
          g.putImageData(d, 0, 0);
          im.src = cv.toDataURL('image/jpeg', 0.92);
        } catch (e) {
          /* opened as a plain file, browsers refuse to read the pixels: keep the normal photo */
        }
      },
      { once: true },
    );
  }

  /* ---------- turns one entry of SLIDES into page elements ---------- */
  const photo = (src, cls) => {
    const box = mk('div', 'wpic ' + (cls || '')),
      im = mk('img');
    halftone(im, 2);
    im.src = src;
    im.alt = '';
    box.append(im);
    return box;
  };
  function build(s) {
    const parts = [],
      title = mk('h3');
    /* splitting at * puts the starred words at the odd positions */
    s.title.split('*').forEach((w, k) => title.append(k % 2 ? mk('em', null, w) : w));
    if (s.hero) parts.push(photo(s.hero, 'whero'));
    parts.push(title);
    if (s.text) parts.push(mk('p', null, s.text));
    if (s.pics) {
      const box = mk('div', s.wide ? 'wpics wide' : 'wpics');
      box.append(...s.pics.map((p) => photo(p)));
      parts.push(box);
    }
    if (s.rows) {
      const list = mk('ul', 'wrows');
      s.rows.forEach(([name, sub], k) => {
        const li = mk('li'),
          words = mk('div');
        words.append(mk('b', null, name));
        if (sub) words.append(mk('span', null, sub));
        if (s.rank) {
          const pic = mk('img', s.rank);
          halftone(pic, 1);
          pic.src = MINE + s.rank + '-' + (k + 1) + '.jpg';
          pic.alt = '';
          li.append(mk('i', null, k + 1), pic);
        }
        li.append(words);
        list.append(li);
      });
      parts.push(list);
    }
    if (s.note) parts.push(mk('p', null, s.note));
    return parts;
  }

  /* ---------- the story player ---------- */
  let open = false;
  function play(startHeld) {
    if (open) return;
    open = true;
    const from = document.activeElement,
      scrollWas = document.documentElement.style.overflow;
    const ov = mk('div', 'wov'),
      story = mk('div', 'wstory'),
      bars = mk('div', 'wbars'),
      top = mk('div', 'wtop'),
      stage = mk('div', 'wstage'),
      foot = mk('div', 'wfoot'),
      count = mk('small');
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', '2026 Wrapped');
    const button = (text, label, fn, cls) => {
      const b = mk('button', cls, text);
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.onclick = fn;
      return b;
    };
    let i = 0,
      held = false,
      muted = false,
      song = null;
    SLIDES.forEach(() => {
      const bar = mk('i');
      bar.append(mk('b'));
      bar.firstChild.onanimationend = () => (i < SLIDES.length - 1 ? go(i + 1) : hold(true));
      bars.append(bar);
    });
    const sound = button('🔊', 'Turn music off', () => {
      muted = !muted;
      song.mute(muted);
      sound.textContent = muted ? '🔇' : '🔊';
      sound.setAttribute('aria-label', muted ? 'Turn music on' : 'Turn music off');
    });
    const pause = button('❚❚', 'Pause', () => hold(!held));
    const shut = button('✕', 'Close', close);
    const bot = mk('span', 'wbot'),
      name = mk('strong');
    bot.append(mk('i'), mk('i'));
    name.append(bot, 'Floyd Manalo');
    top.append(name, count, sound, pause, shut);
    /* the speaker button only makes sense when there is a song */
    sound.hidden = !(track || (window.SITE && SITE.wrappedSong));
    const prev = button('←', 'Previous', () => go(i - 1), 'wprev'),
      next = button('→', 'Next', () => (i < SLIDES.length - 1 ? go(i + 1) : close()), 'wnext');
    const site = mk('a', null, 'floydmanalo.dev ↗');
    site.href = 'https://floydmanalo.dev';
    site.target = '_blank';
    site.rel = 'noopener';
    const copy = button('Copy Wrapped link', 'Copy Wrapped link', async () => {
      try {
        await navigator.clipboard.writeText('https://floydmanalo.dev/?wrapped');
        copy.textContent = 'Copied';
      } catch (e) {
        copy.textContent = 'floydmanalo.dev/?wrapped';
      }
    });
    foot.append(prev, site, copy, next);
    /* names the song while its preview plays */
    const playing = mk('a', 'wsong');
    playing.target = '_blank';
    playing.rel = 'noopener';
    playing.hidden = true;

    function hold(h) {
      held = h;
      story.classList.toggle('held', h);
      pause.textContent = h ? '▶' : '❚❚';
      pause.setAttribute('aria-label', h ? 'Play' : 'Pause');
      if (song) h ? song.pause() : song.play();
      else if (!h) {
        song = music();
        if (track && !(window.SITE && SITE.wrappedSong)) {
          playing.textContent = '♪ Midnight Pretenders · Tomoko Aran · preview on Apple Music ↗';
          playing.href = track.trackViewUrl;
          playing.hidden = false;
        }
        song.mute(muted);
      }
    }
    function go(n) {
      i = Math.max(0, Math.min(SLIDES.length - 1, n));
      const s = SLIDES[i];
      [...bars.children].forEach((b, k) => {
        b.className = k < i ? 'done' : '';
        void b.offsetWidth; /* restarts the bar when you go back to a slide */
        if (k === i) b.className = 'now';
      });
      stage.replaceChildren(...build(s));
      story.style.setProperty('--acc', ACCENTS[i % ACCENTS.length]);
      ['g0', 'g1', 'g2', 'g3'].forEach((c, k) => story.classList.toggle(c, k === i % 4));
      count.textContent = String(i + 1).padStart(2, '0') + ' / ' + SLIDES.length;
      prev.disabled = i === 0;
    }
    /* tap the left third to go back, anywhere else to go forward */
    stage.onclick = (e) => {
      const r = stage.getBoundingClientRect();
      (e.clientX - r.left < r.width / 3 ? prev : next).click();
    };
    const keys = (e) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') go(i - 1);
      else if (e.key === 'ArrowRight') next.click();
      else if (e.key === ' ') {
        e.preventDefault();
        hold(!held);
      }
    };
    function close() {
      open = false;
      flow(0);
      song && song.stop();
      ov.remove();
      removeEventListener('keydown', keys, true);
      removeEventListener('hashchange', close);
      document.documentElement.style.overflow = scrollWas;
      from && from.focus && from.focus();
    }
    const sky = mk('canvas', 'wsky');
    sky.setAttribute('aria-hidden', 'true');
    const flow = heat(story, sky, true);
    flow(0.15); /* a slow drift the whole time; a bigger number is faster */
    story.append(sky, mk('i', 'wshade'), bars, top, stage, playing, foot);
    ov.append(story);
    ov.onclick = (e) => e.target === ov && close();
    document.body.append(ov);
    document.documentElement.style.overflow = 'hidden';
    addEventListener('keydown', keys, true);
    addEventListener('hashchange', close);
    go(0);
    /* browsers only allow sound after a click, so a shared link waits for the play button */
    hold(startHeld);
    (startHeld ? pause : shut).focus();
  }

  /* ---------- moving orbital blue and white behind the card ---------- */
  /* shades of blue and white around orbital blue #0059ff; every height of the "waves" gets one of them */
  const HEAT = [
    [0, 0, 0, 0] /* black */,
    [0.18, 2, 10, 40] /* midnight */,
    [0.3, 120, 165, 255] /* pale rim around the dark parts */,
    [0.37, 255, 255, 252] /* white line */,
    [0.43, 0, 89, 255] /* orbital blue */,
    [0.52, 0, 40, 170] /* royal blue */,
    [0.62, 0, 89, 255] /* orbital blue */,
    [0.73, 70, 160, 255] /* sky */,
    [0.83, 170, 222, 255] /* ice */,
    [0.91, 255, 255, 252] /* white */,
    [1, 190, 208, 255] /* periwinkle */,
  ];
  const PALETTE = Array.from({ length: 256 }, (_, i) => {
    const v = i / 255,
      k = Math.max(
        1,
        HEAT.findIndex((h) => h[0] >= v),
      ),
      a = HEAT[k - 1],
      b = HEAT[k],
      t = (v - a[0]) / (b[0] - a[0]);
    return [1, 2, 3].map((c) => a[c] + (b[c] - a[c]) * t);
  });
  function heat(card, cv, auto) {
    const g = cv.getContext('2d'),
      touch = matchMedia('(hover: none)').matches,
      still = matchMedia('(prefers-reduced-motion: reduce)').matches,
      mouse = { x: 0.7, y: 0.5, power: 0 };
    let time = 2.4,
      speed = 0,
      goal = 0,
      last = 0,
      frame = 0,
      picture;
    function size() {
      /* a small canvas stretched by CSS: fewer pixels to work out, and the blur looks soft */
      const w = card.clientWidth,
        h = card.clientHeight;
      if (!w || !h) return;
      cv.width = Math.min(auto ? 220 : 340, Math.round(w / 2));
      cv.height = Math.max(40, Math.round((cv.width * h) / w));
      picture = g.createImageData(cv.width, cv.height);
      paint();
    }
    function paint() {
      if (!picture) return; /* not measured yet: skip this frame and try again on the next */
      const W = cv.width,
        H = cv.height,
        wide = Math.min(W / H, 4),
        px = picture.data;
      for (let j = 0, n = 0; j < H; j++)
        for (let i = 0; i < W; i++, n += 4) {
          const x = (i / W) * wide,
            y = j / H,
            /* bend the coordinates with waves, then measure again: this makes the liquid folds */
            a = x + 0.55 * Math.sin(y * 3.1 + time * 0.7) + 0.25 * Math.sin(x * 1.7 - time * 0.5),
            b = y + 0.3 * Math.sin(a * 1.9 + time * 0.6) + 0.12 * Math.sin(a * 3.3 - time * 0.9);
          let v =
            0.56 +
            0.34 * Math.sin(b * 4.6 - a * 0.75 + 0.4) +
            0.2 * Math.sin(a * 1.5 + b * 2 + time * 0.4);
          /* the title sits in the middle, so keep that band warm enough to read dark letters */
          if (!auto) v += (0.95 - v) * 0.62 * Math.exp(-((y - 0.36) ** 4) / 0.0035);
          /* the cursor heats the spot under it */
          const dx = x - mouse.x * wide,
            dy = y - mouse.y;
          v += mouse.power * 0.4 * Math.exp(-(dx * dx + dy * dy) / 0.09);
          const c = PALETTE[Math.max(0, Math.min(255, (v * 255) | 0))];
          /* in the story, white leans a little blue so it does not look beige where it fades */
          px[n] = auto ? c[0] * 0.86 : c[0];
          px[n + 1] = auto ? c[1] * 0.94 : c[1];
          px[n + 2] = c[2];
          px[n + 3] = 255;
        }
      g.putImageData(picture, 0, 0);
    }
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      /* speed up and slow down gently instead of starting and stopping at once */
      speed += (goal - speed) * Math.min(1, dt * 3);
      mouse.power += ((goal && !touch ? 1 : 0) - mouse.power) * Math.min(1, dt * 4);
      time += dt * speed;
      paint();
      frame = goal || speed > 0.01 ? requestAnimationFrame(tick) : 0;
    }
    function run(to) {
      if (still) return;
      goal = to;
      if (to && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    new ResizeObserver(size).observe(card);
    /* the story starts and stops the movement itself */
    if (auto) return run;
    if (touch)
      /* phones have no cursor: colour and move slowly while the card is in the middle of the screen */
      new IntersectionObserver(
        (e) => {
          const on = e[e.length - 1].isIntersecting;
          card.classList.toggle('incolor', on);
          run(on ? 0.6 : 0);
        },
        { rootMargin: '-25% 0px -25% 0px' },
      ).observe(card);
    else {
      card.addEventListener('pointerenter', () => run(1.5));
      card.addEventListener('pointerleave', () => run(0));
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        mouse.x = (e.clientX - r.left) / r.width;
        mouse.y = (e.clientY - r.top) / r.height;
      });
    }
  }

  /* ---------- the card on Home, above the blog ---------- */
  const section = mk('section', 'snip');
  section.id = 'wrapped';
  const card = mk('div', 'wcard'),
    left = mk('div'),
    start = mk('button', 'wgo', '▶ Watch recap');
  start.type = 'button';
  start.onclick = () => play(false);
  const title = mk('h2');
  title.append(mk('span', null, '2026'), ' Wrapped');
  left.append(title, start);
  const sky = mk('canvas');
  sky.setAttribute('aria-hidden', 'true');
  card.append(sky, left);
  heat(card, sky);
  section.append(card);
  section.hidden = !['', '#home'].includes(location.hash);
  document.querySelector('main > #blog')?.before(section);
  if (new URLSearchParams(location.search).has('wrapped')) play(true);
})();
