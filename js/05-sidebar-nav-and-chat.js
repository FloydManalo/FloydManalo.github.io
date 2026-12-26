/* Finishes the sidebar (menu groups, Contact pill, show/hide button) and runs the Community Chat:
   it loads the messages, draws them and sends new ones. */
(function () {
  const side = document.querySelector('aside'),
    nav = document.querySelector('nav');
  const get = (id) => nav.querySelector(`a[href="#${id}"]`);
  const group = (ids, plain) => {
    const d = document.createElement('div');
    d.className = 'grp' + (plain ? ' plain' : '');
    ids.forEach((i) => d.append(get(i)));
    return d;
  };
  const groups = [
    group(['home', 'about', 'blog']),
    group(['projects', 'experience', 'certifications']),
  ];
  /* Contact sits in a pill above the menu groups; it stays inside nav so page switching still works */
  const pill = get('contact');
  pill.classList.add('cpill');
  nav.replaceChildren(pill, ...groups);
  document.head.insertAdjacentHTML(
    'beforeend',
    '<style>/* Contact pill with a turning glow, and the show/hide switch for the sidebar */\naside nav a.cpill{position:relative;display:flex;align-items:center;gap:12px;box-sizing:border-box;height:34px;margin:0 0 6px;padding:0 14px!important;border-radius:99px!important;color:#fffffc!important;font-size:15px!important;font-weight:400;border:1.5px solid transparent;background:linear-gradient(#0e0f14,#0e0f14) padding-box,conic-gradient(from var(--ang),#fffffcb8,#0059ff 18%,#fffffcb8 36%,#7aa8ff 54%,#fffffcb8 72%,#0059ff 88%,#fffffcb8) border-box!important;box-shadow:0 0 6px #7aa8ff99,0 0 20px 2px #0059ff99;animation:ringspin 7s linear infinite}/* Take the tour: same size, icon and spacing as Contact */\naside #again{display:flex;align-items:center;gap:12px;box-sizing:border-box;height:34px;padding:0 14px;font-size:15px}aside #again svg,aside nav a.cpill svg{flex:none;width:14px;height:14px}aside nav a.cpill:hover{transform:translateY(-1px);box-shadow:0 0 26px #0059ffaa}#sideoff,#sideon{display:flex;align-items:center;justify-content:center;width:30px;height:30px;padding:0;border-radius:8px;color:var(--mute);background:none;border:0;cursor:pointer}#sideoff{position:absolute;top:12px;right:12px}#sideoff:hover,#sideon:hover{color:var(--ink);background:var(--line)}#sideoff svg,#sideon svg{width:18px;height:18px}#sideon{display:none;position:fixed;top:14px;left:14px;z-index:8;width:40px;height:40px;background:var(--bg);border:1px solid var(--line)}body aside{transition:transform .3s ease,visibility .3s,opacity .8s}@media(min-width:1025px){body.noside aside{transform:translateX(calc(-100% - 24px));visibility:hidden}body.noside main{margin-left:0}body.noside:not(.gwait) #sideon{display:flex}}@media(prefers-reduced-motion:reduce){aside nav a.cpill{animation:none}body aside{transition:none}}</style>',
  );
  /* sidebar on/off: one class on <body>; the choice is remembered */
  const PANEL =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18"/></svg>';
  const sw = (id, label) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = id;
    b.title = label;
    b.setAttribute('aria-label', label);
    b.innerHTML = PANEL;
    return b;
  };
  const off = sw('sideoff', 'Hide sidebar'),
    on = sw('sideon', 'Show sidebar');
  side.prepend(off);
  document.body.append(on);
  function setSide(hide) {
    document.body.classList.toggle('noside', hide);
    try {
      localStorage.setItem('noside', hide ? '1' : '');
    } catch (e) {}
    dispatchEvent(new Event('resize'));
  }
  off.onclick = () => {
    if (innerWidth <= 1024) {
      side.classList.remove('open');
      return;
    }
    setSide(true);
    on.focus({ preventScroll: true });
  };
  on.onclick = () => {
    setSide(false);
    off.focus({ preventScroll: true });
  };
  try {
    if (localStorage.getItem('noside')) setSide(true);
  } catch (e) {}
  document.querySelector('footer').insertAdjacentHTML(
    'beforebegin',
    `<section class="snip extra" id="community"><header class="sh"><h2>Community chat</h2></header>
<p class="note">Messages and names are visible to everyone who can open this page.</p><div id="log" aria-live="polite">Connecting…</div>
<div id="send"><input id="who" maxlength="30" placeholder="Name" aria-label="Your name"><input id="msg" maxlength="300" placeholder="Say something" aria-label="Message"><button id="go" disabled>Send</button></div></section>`,
  );
  side
    .querySelector('.themes')
    .insertAdjacentHTML(
      'beforebegin',
      '<a class="chat" href="#community"><i data-lucide="message-square"></i>Community Chat</a><hr>',
    );
  const foot = side.querySelector('.foot');
  foot.innerHTML = '';
  if (location.hash === '#community')
    history.replaceState(null, '', '#home'); /* the chat is a pop-up, not a page */
  pages.push(['community', 'Community chat', 'message-square']);
  window.lucide && lucide.createIcons();
  route();
  const $ = (id) => document.getElementById(id),
    log = $('log'),
    go = $('go'),
    msg = $('msg');
  (async () => {
    const db = window.claude && (await claude.use('db')),
      usr = window.claude && (await claude.use('user'));
    if (!db) {
      log.textContent = 'The chat is not available in this view. Sign in to claude.ai to use it.';
      return;
    }
    const warn = (t) => {
      msg.setCustomValidity(t);
      msg.reportValidity();
      msg.setCustomValidity('');
    };
    let lastSent = 0;
    let owner = false;
    try {
      owner = !!(usr && (await usr.isOwner()));
    } catch (e) {}
    let uid;
    try {
      uid = localStorage.getItem('chatuid') || 'u' + Math.random().toString(36).slice(2, 10);
      localStorage.setItem('chatuid', uid);
    } catch (e) {
      uid = 'u' + Math.random().toString(36).slice(2, 10);
    }
    const ADMIN_NAME = SITE.adminName,
      ADMIN_PHOTO = SITE.adminPhoto,
      colors = ['#0059ff', '#0047cc', '#003a9e', '#2f7bff', '#1c4fb8'];
    const tint = (n) => {
      let x = 0;
      for (const c of n) x = (x * 31 + c.charCodeAt(0)) >>> 0;
      return colors[x % colors.length];
    };
    const BADGE =
      '<svg viewBox="0 0 24 24" aria-label="Verified"><path fill="#0059ff" stroke="#0059ff" stroke-width="1.8" stroke-linejoin="round" d="M12.00 1.80 L14.10 4.18 L17.10 3.17 L17.73 6.27 L20.83 6.90 L19.82 9.90 L22.20 12.00 L19.82 14.10 L20.83 17.10 L17.73 17.73 L17.10 20.83 L14.10 19.82 L12.00 22.20 L9.90 19.82 L6.90 20.83 L6.27 17.73 L3.17 17.10 L4.18 14.10 L1.80 12.00 L4.18 9.90 L3.17 6.90 L6.27 6.27 L6.90 3.17 L9.90 4.18Z"/><path fill="none" stroke="#fffffc" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M7.9 12.4l2.9 2.9 5.4-6"/></svg>';
    let normal = [],
      admin = [];
    const ago = (t) => {
      const n = Math.max(0, ((Date.now() - t) / 60000) | 0);
      return n < 1
        ? 'just now'
        : n < 60
          ? n + 'm ago'
          : n < 1440
            ? ((n / 60) | 0) + 'h ago'
            : ((n / 1440) | 0) + 'd ago';
    };
    const device = () =>
      /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'smartphone' : 'laptop';
    let opt = null,
      place = '';
    if (window.SUPABASE_CONFIG) {
      const l = document.createElement('label');
      l.className = 'locopt';
      opt = document.createElement('input');
      opt.type = 'checkbox';
      l.append(opt, ' Show my city next to my message (everyone can see it)');
      $('send').append(l);
    }
    async function city() {
      if (!opt || !opt.checked) return '';
      if (place) return place;
      try {
        const r = await fetch('https://get.geojs.io/v1/ip/geo.json', {
            signal: AbortSignal.timeout(3000),
          }),
          j = await r.json();
        place = [j.city, j.country_code].filter(Boolean).join(', ').slice(0, 60);
      } catch (e) {}
      return place;
    }
    function row(m, adm) {
      const mine = false,
        name = String(m.name || 'Guest'),
        el = document.createElement('div');
      el.className = 'msg' + (mine ? ' mine' : '');
      if (!mine) {
        const av = document.createElement('div');
        av.className = 'av' + (adm ? ' adm' : '');
        if (adm && SITE.adminPhoto) {
          const img = document.createElement('img');
          img.src = SITE.adminPhoto;
          img.alt = '';
          av.append(img);
        } else if (!adm && name.trim().toLowerCase() === 'guest') {
          av.className = 'av guest';
          av.innerHTML =
            '<svg viewBox="0 0 30 30" width="30" height="30" aria-label="Guest"><circle cx="15" cy="11.5" r="5" fill="#fffffc"/><path d="M5 27c0-6 4.5-9 10-9s10 3 10 9z" fill="#fffffc"/></svg>';
        } else {
          av.textContent = ([...name.trim()][0] || 'G').toUpperCase();
          av.style.background = adm ? 'linear-gradient(135deg,#0059ff,#003cad)' : tint(name);
        }
        el.append(av);
      }
      const col = document.createElement('div'),
        who = document.createElement('small');
      who.textContent = mine ? '' : name;
      if (adm) {
        const b = document.createElement('span');
        b.className = 'vb';
        b.innerHTML = BADGE;
        who.append(b);
      }
      const meta = document.createElement('span');
      meta.className = 'meta';
      if (m.loc) meta.append('\u00b7 ' + m.loc);
      if (m.dev) {
        const i = document.createElement('i');
        i.dataset.lucide = m.dev === 'smartphone' ? 'smartphone' : 'laptop';
        meta.append(i);
      }
      if (m.at) meta.append('\u00b7 ' + ago(m.at));
      who.append(meta);
      const bub = document.createElement('div');
      bub.className = 'bubble';
      bub.textContent = String(m.text || '');
      if (m._id) bub.dataset.react = m._c + '/' + m._id;
      col.append(who, bub);
      el.append(col);
      if (owner && m._id) {
        const x = document.createElement('button');
        x.className = 'del';
        x.textContent = '\u00d7';
        x.title = 'Remove this message';
        x.onclick = () =>
          db
            .doc(m._c + '/' + m._id)
            .delete()
            .catch(() => {});
        el.append(x);
      }
      return el;
    }
    function draw() {
      const all = [...normal.map((d) => [d, 0]), ...admin.map((d) => [d, 1])]
        .sort((a, b) => (a[0].at || 0) - (b[0].at || 0))
        .slice(-60);
      const stick = log.scrollTop + log.clientHeight >= log.scrollHeight - 60;
      if (!all.length) {
        log.textContent = 'No messages yet. Say hi!';
        return;
      }
      log.replaceChildren(...all.map(([m, a]) => row(m, a)));
      window.fillReacts && fillReacts(log);
      window.lucide && lucide.createIcons();
      if (stick) log.scrollTop = log.scrollHeight;
    }
    const fail = () => {
      log.textContent = 'Could not load messages.';
    };
    db.collection('chat')
      .orderBy('at', 'desc')
      .limit(50)
      .onSnapshot((s) => {
        normal = s.docs.map((d) => ({ ...d.data(), _id: d.id, _c: 'chat' }));
        draw();
      }, fail);
    db.collection('chatAdmin')
      .orderBy('at', 'desc')
      .limit(30)
      .onSnapshot(
        (s) => {
          admin = s.docs.map((d) => ({ ...d.data(), _id: d.id, _c: 'chatAdmin' }));
          draw();
        },
        () => {},
      );
    setInterval(() => {
      if (normal.length || admin.length) draw();
    }, 60000);
    go.disabled = false;
    msg.placeholder = 'Say something';
    async function send() {
      let text = msg.value.trim();
      if (!text || go.disabled) return;
      const cmd = owner || /^\/admin(\s|$)/i.test(text);
      if (cmd && !owner) {
        msg.setCustomValidity('/admin is only for the site owner.');
        msg.reportValidity();
        msg.setCustomValidity('');
        return;
      }
      if (!isClean(text.replace(/^\/admin\s*/i, ''))) {
        warn('Please keep it clean. No swearing.');
        return;
      }
      if (!cmd) {
        if (/(https?:\/\/|www\.)/i.test(text)) {
          warn('Links are not allowed in the chat.');
          return;
        }
        if (Date.now() - lastSent < 3000) {
          warn('Please wait a few seconds between messages.');
          return;
        }
        lastSent = Date.now();
      }
      go.disabled = true;
      const id = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      try {
        const extra = { dev: device() },
          loc = await city();
        if (loc) extra.loc = loc;
        if (cmd) {
          text = text.replace(/^\/admin\s*/i, '').trim();
          if (text)
            await db
              .doc('chatAdmin/' + id)
              .set({ name: ADMIN_NAME, text, at: Date.now(), ...extra });
        } else
          await db
            .doc('chat/' + id)
            .set({ name: $('who').value.trim() || 'Guest', text, at: Date.now(), uid, ...extra });
        msg.value = '';
      } catch (e) {
        msg.setCustomValidity('Could not send. You may only have view access.');
        msg.reportValidity();
        msg.setCustomValidity('');
      }
      go.disabled = false;
    }
    go.onclick = send;
    msg.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing) send();
    };
  })();
})();
