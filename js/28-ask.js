/* Ask: a sidebar button that opens a small panel for questions about Floyd.
   Uses SITE.chatApi (the same AI route as the About page) when it is set.
   Until then it answers from the details in 01-config.js. */
(function () {
  const side = document.querySelector('aside');
  if (!side || typeof SITE === 'undefined') return;
  const mk = (t, c, x) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  };
  let M = SITE.email;
  addEventListener('sitechange', () => (M = SITE.email));
  const first = SITE.name.split(' ')[0];
  const join = (a) =>
    a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';

  const saved = (sec) =>
    (window.SAVED?.live || (window.SAVED?.items || []).map((i) => i.data)).filter(
      (d) => d.sec === sec,
    );

  /* built-in answers: the first matching pattern wins, so the specific ones come first */
  const RULES = [
    [
      /music|guitar|paint|stardew|hobb|for fun|free time|does he (love|like)/,
      () => 'Outside class he is mostly into music. He also loves painting and Stardew Valley.',
    ],
    [
      /visitor pass|my pass|^\s*pass\s*$/,
      () => {
        if (!window.showPass) return 'The visitor pass is not available right now.';
        window.showPass();
        return 'Here is your visitor pass.';
      },
    ],
    [
      /^\s*(hi|hello|hey|yo|kumusta|good (morning|afternoon|evening))\b/,
      () =>
        'Hi! Ask me about ' + first + '\u2019s projects, skills, certificates or how to reach him.',
    ],
    [
      /client|work with|process|how (can|do) (i|we)/,
      () =>
        'Send an inquiry on the Contact page with your name, email, topic, ideal timeline and details, and he\u2019ll reply with next steps. You can also email ' +
        M +
        '.',
    ],
    [
      /available|availab|open to|hire|intern|collab|opportunit|freelance/,
      () =>
        'He is open to collaborations and opportunities: web and app prototypes, GIS and spatial data, research and tech collabs, and talks or peer workshops.',
    ],
    [
      /contact|e-?mail|reach|message|github|linkedin|facebook|discord/,
      () => 'Email him at ' + M + ', or see his code at github.com/' + SITE.github + '.',
    ],
    [
      /certif|award|credential|nasa|aws/,
      () =>
        'His certificates:\n' +
        saved('certificates')
          .map((c) => ({ ...c, issuer: c.venue }))
          .map((c) => '\u2022 ' + c.title + ' (' + c.issuer + ', ' + c.date + ')')
          .join('\n'),
    ],
    [
      /experience|organi[sz]ation|cyberph|member|committee/,
      () =>
        [
          ...saved('experience')
            .filter((e) => e.title !== 'Research and Innovation Committee')
            .map((e) => e.title + ' at ' + e.venue + ' (' + e.date + ')'),
          ...SITE.organizations.map((o) => o.role + ' at ' + o.org + ' (' + o.year + ')'),
          ...saved('organizations').map((o) => o.venue + ' of ' + o.title + ' (' + o.date + ')'),
        ].join('\n'),
    ],
    [
      /skill|stack|tool|language|python|c\+\+|javascript|qgis|geopandas|sql/,
      () => 'He works with ' + join(SITE.stack) + '.',
    ],
    [
      /project|built|build|made|work on|lambing|vog|taal/,
      () =>
        saved('projects')
          .map((p) => '\u2022 ' + p.title + ': ' + (p.text || '').replace(/\bmy\b/g, 'his'))
          .join('\n'),
    ],
    [
      /learn|stud(y|ies|ent)|school|universit|course|college|batstate|interest/,
      () =>
        'He is a first-year BSCS student at Batangas State University \u2013 TNEU, Alangilan Campus, currently learning PyTorch, SQL, Excel and Power BI.',
    ],
    [
      /who|what does|about|introduce|himself|yourself/,
      () =>
        first +
        ' studies Computer Science and works with maps, satellite data and machine learning. He is building VogGuard PH and is a member of CyberPH\u2019s Research and Innovation Committee.',
    ],
  ];
  const local = (q) => {
    const hit = RULES.find((r) => r[0].test(q.toLowerCase()));
    return hit
      ? hit[1]()
      : 'I only know what is on this site. Try asking about his projects, skills or certificates, or email ' +
          M +
          '.';
  };

  const css = mk('style');
  css.textContent = `
#askbtn{display:flex;align-items:center;gap:7px;margin:0;padding:0 13px;border-radius:99px;background:#17171a;border:1px solid #2c2c31;color:#fffffc;font:500 13.5px Outfit,system-ui,sans-serif;cursor:pointer;transition:border-color .2s,box-shadow .2s}
#askbtn:hover,.themes #askbtn{flex:1;justify-content:center}
#askbtn[aria-expanded=true]{border-color:#0059ff;box-shadow:0 0 16px #0059ff55}
#askbtn svg{width:19px;height:19px;flex:none}
#askbox{position:fixed;left:280px;right:0;bottom:20px;margin:0 auto;z-index:8;width:min(560px,calc(100vw - 300px));background:#151517;border:1px solid #2a2a2f;border-radius:22px;box-shadow:0 24px 70px #000d;color:#fffffc;font-family:Outfit,system-ui,sans-serif;transition:opacity .2s,translate .2s,visibility .2s}
#askbox.shut{opacity:0;visibility:hidden;translate:0 12px}
#asklog{max-height:min(280px,40vh);overflow-y:auto;padding:0 18px;font-size:14.5px;line-height:1.55}
#asklog p{margin:14px 0 0;white-space:pre-line;color:#d6d6db}
#asklog p.q{margin-left:auto;width:fit-content;max-width:85%;padding:7px 13px;border-radius:16px;background:#0059ff;color:#fffffc}
#asklog a{color:#fffffc;text-decoration:underline}
#askchips{display:flex;flex-wrap:wrap;gap:8px;padding:16px 18px}
#askchips button{padding:8px 13px;font-size:13.5px;border-radius:99px;background:#222226;border:1px solid #303036;color:#c9c9cf}
#askchips button:hover{color:#fffffc;border-color:#0059ff}
#askrow{display:flex;align-items:center;gap:10px;padding:10px 12px;border-top:1px solid #2a2a2f}
#askrow input{flex:1;min-width:0;background:none;border:0;outline:0;color:#fffffc;font:15px Outfit,system-ui,sans-serif;padding:8px 2px}
#askrow button{flex:none;width:36px;height:36px;padding:0;justify-content:center;align-items:center;border-radius:50%;color:#c9c9cf}
#askrow .x{border:0;font-size:19px}
#askrow .send{background:#26262a;border:1px solid #34343a;font-size:17px}
#askrow input:not(:placeholder-shown)~.send{background:#0059ff;border-color:#0059ff;color:#fffffc}
@media(max-width:1024px){#askbox{left:12px;right:12px;bottom:12px;width:auto}}`;
  document.head.append(css);

  const btn = mk('button');
  btn.id = 'askbtn';
  btn.type = 'button'; /* chat bubble with three dots, drawn as inline SVG */
  btn.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fffffc" d="M12 3C6.5 3 2 6.600 2 11c0 2.2 1.100 4.200 3 5.600L4 21l4.600-2.400c1.100.300 2.200.400 3.400.400 5.500 0 10-3.600 10-8s-4.500-8-10-8z"/><g fill="#17171a"><circle cx="7.500" cy="11" r="1.600"/><circle cx="12" cy="11" r="1.600"/><circle cx="16.500" cy="11" r="1.600"/></g></svg>Ask';
  btn.setAttribute('aria-expanded', 'false');
  side.querySelector('.themes').append(btn); /* same row as the sound and cursor pills */

  const box = mk('div', 'shut'),
    log = mk('div'),
    chips = mk('div'),
    row = mk('form'),
    close = mk('button', 'x', '\u00d7'),
    inp = mk('input'),
    send = mk('button', 'send', '\u2191');
  box.id = 'askbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Ask about ' + first);
  log.id = 'asklog';
  log.setAttribute('aria-live', 'polite');
  chips.id = 'askchips';
  row.id = 'askrow';
  close.type = 'button';
  close.setAttribute('aria-label', 'Close');
  send.type = 'submit';
  send.setAttribute('aria-label', 'Send question');
  inp.placeholder = 'Ask anything about ' + first + '\u2026';
  inp.maxLength = 200;
  inp.setAttribute('aria-label', 'Your question');
  row.append(close, inp, send);
  box.append(log, chips, row);
  document.body.append(box);

  let chat = { history: [], memory: '' },
    busy = false;
  const say = (text, cls) => {
    const p = mk('p', cls, text);
    const at = text.indexOf(M);
    if (!cls && at >= 0) {
      const a = mk('a', null, M);
      a.href = 'mailto:' + M;
      p.replaceChildren(text.slice(0, at), a, text.slice(at + M.length));
    }
    log.append(p);
    log.scrollTop = log.scrollHeight;
    return p;
  };
  async function ask(q) {
    q = q.trim();
    if (!q || busy) return;
    busy = true;
    inp.value = '';
    say(q, 'q');
    const wait = say('\u2026', 'a');
    let reply = '';
    if (SITE.chatApi) {
      try {
        const res = await fetch(SITE.chatApi, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + window.SUPABASE_CONFIG?.key,
          },
          body: JSON.stringify({ message: q, ...chat }),
          signal: AbortSignal.timeout(30000),
        });
        const out = await res.json();
        if (res.ok && out.reply) {
          reply = out.reply;
          chat = { history: out.history, memory: out.memory };
        }
      } catch (e) {}
    } else await new Promise((r) => setTimeout(r, 250));
    wait.remove();
    say(reply || local(q));
    busy = false;
  }

  [
    'What does ' + first + ' do?',
    'Is he available for a project?',
    'How can I work with him?',
  ].forEach((q) => {
    const b = mk('button', null, q);
    b.type = 'button';
    b.onclick = () => ask(q);
    chips.append(b);
  });
  const open = (on) => {
    box.classList.toggle('shut', !on);
    btn.setAttribute('aria-expanded', String(on));
    document.getElementById('topask')?.setAttribute('aria-expanded', String(on));
    if (on) {
      side.classList.remove('open');
      setTimeout(() => inp.focus({ preventScroll: true }), 80);
    }
  };
  btn.onclick = () => open(box.classList.contains('shut'));

  /* phones: a top bar with the menu button, the name and Ask, so visitors notice both right away.
     On bigger screens mobile.css hides the bar and the menu button works as before. */
  const menu = document.getElementById('menu'),
    bar = mk('header'),
    home = mk('a', 'tname', SITE.name),
    ask2 = btn.cloneNode(true);
  bar.id = 'topbar';
  home.href = '#home';
  addEventListener('sitechange', () => (home.textContent = SITE.name));
  ask2.id = 'topask';
  ask2.onclick = btn.onclick;
  menu.before(bar);
  /* resume: a round button that presses the real resume link on the home page, so an uploaded resume works too */
  const cv = mk('button');
  cv.id = 'topcv';
  cv.type = 'button';
  cv.title = 'Resume';
  cv.setAttribute('aria-label', 'Download resume');
  cv.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8M8 9h2"/></svg>';
  cv.onclick = () => document.querySelector('#home .glinks a[download]')?.click();
  bar.append(menu, home, cv, ask2);
  close.onclick = () => open(false);
  row.onsubmit = (e) => {
    e.preventDefault();
    ask(inp.value);
  };
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') open(false);
  });
})();
