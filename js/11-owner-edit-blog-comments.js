/* Owner tools and the blog. Turns on Edit site for the owner, shows the posts and the reading page,
   and handles writing posts and comments. */
(async () => {
  const db = window.claude && (await claude.use('db')),
    usr = window.claude && (await claude.use('user')),
    assets = window.claude && (await claude.use('assets'));
  if (!db) return;
  let owner = false;
  try {
    owner = !!(usr && (await usr.isOwner()));
  } catch (e) {}
  const $ = (s) => document.querySelector(s),
    mk = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x != null) e.textContent = x;
      return e;
    };
  const safeUrl = (u) =>
    /^(\/_blob\/[0-9a-f]{32}$|https:\/\/|assets\/[\w.\/-]+$)/.test(u || '') ? u : '';
  const clean = (html) => {
    const d = new DOMParser().parseFromString('<body>' + html, 'text/html').body,
      out = document.createElement('div');
    (function walk(n, to) {
      n.childNodes.forEach((c) => {
        if (c.nodeType === 3) to.append(c.textContent);
        else if (c.nodeType === 1) {
          const t = c.tagName.toLowerCase();
          if (t === 'b' || t === 'strong') {
            const e = document.createElement('b');
            walk(c, e);
            to.append(e);
          } else if (t === 'br') to.append(document.createElement('br'));
          else walk(c, to);
        }
      });
    })(d, out);
    return out.innerHTML;
  };
  const targets = {
    name: '.hero h1 span',
    role: '.hero .role',
    intro: '.hero .intro',
    tools: '.stacks h2',
    side: 'aside>b',
  };
  SITE.projects.forEach((_, i) => {
    const c = `#projects .card:nth-child(${i + 1}) `;
    targets['proj' + i + 'a'] = c + 'small';
    targets['proj' + i + 'b'] = c + 'h3';
    targets['proj' + i + 'c'] = c + 'p';
  });
  SITE.certificates.forEach((_, i) => {
    const c = `#certifications .box:nth-child(${i + 1}) `;
    targets['cert' + i + 't'] = c + 'h3';
    targets['cert' + i + 'i'] = c + 'small';
  });
  SITE.recommendations.forEach((_, i) => {
    const c = `#recommendations .box:nth-child(${i + 1}) `;
    targets['rec' + i + 'q'] = c + 'p';
    targets['rec' + i + 'n'] = c + 'h3';
    targets['rec' + i + 'r'] = c + 'small';
  });
  let texts = {},
    images = {},
    posts = [];
  const applyTexts = () =>
    Object.entries(targets).forEach(([k, s]) => {
      const el = $(s);
      if (el && texts[k] != null && document.activeElement !== el) el.innerHTML = clean(texts[k]);
    });
  db.doc('site/text').onSnapshot(
    (s) => {
      texts = s.exists ? s.data() : {};
      applyTexts();
    },
    () => {},
  );
  const thumbs = () => [...document.querySelectorAll('#certifications .thumb')];
  db.doc('site/images').onSnapshot(
    (s) => {
      images = s.exists ? s.data() : {};
      thumbs().forEach((t, i) => {
        const u = safeUrl(images['cert' + i]);
        if (!u) return;
        t.querySelectorAll('.layer').forEach((l) => {
          l.replaceChildren();
          const im = mk('img');
          im.src = u;
          im.alt = '';
          l.append(im);
        });
      });
    },
    () => {},
  );
  function modal(build) {
    const ov = mk('div', 'ov'),
      box = mk('div', 'obox');
    ov.append(box);
    document.body.append(ov);
    const close = () => ov.remove();
    ov.onclick = (e) => {
      if (e.target === ov) close();
    };
    build(box, close);
  }
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const o = $('.ov');
      o && o.remove();
    }
  });
  const VBADGE =
    '<svg viewBox="0 0 24 24" aria-label="Verified"><path fill="#0059ff" stroke="#0059ff" stroke-width="1.8" stroke-linejoin="round" d="M12.00 1.80 L14.10 4.18 L17.10 3.17 L17.73 6.27 L20.83 6.90 L19.82 9.90 L22.20 12.00 L19.82 14.10 L20.83 17.10 L17.73 17.73 L17.10 20.83 L14.10 19.82 L12.00 22.20 L9.90 19.82 L6.90 20.83 L6.27 17.73 L3.17 17.10 L4.18 14.10 L1.80 12.00 L4.18 9.90 L3.17 6.90 L6.27 6.27 L6.90 3.17 L9.90 4.18Z"/><path fill="none" stroke="#fffffc" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M7.9 12.4l2.9 2.9 5.4-6"/></svg>';
  let reacts = [],
    comments = [],
    adminComments = [],
    current = null,
    engage = null,
    myid;
  try {
    myid = localStorage.getItem('chatuid') || 'u' + Math.random().toString(36).slice(2, 10);
    localStorage.setItem('chatuid', myid);
  } catch (e) {
    myid = 'u' + Math.random().toString(36).slice(2, 10);
  }
  const ago = (t) => {
    const m = Math.max(0, ((Date.now() - t) / 60000) | 0);
    return m < 1
      ? 'just now'
      : m < 60
        ? m + 'm ago'
        : m < 1440
          ? ((m / 60) | 0) + 'h ago'
          : ((m / 1440) | 0) + 'd ago';
  };
  const hue = (n) => {
    let x = 0;
    for (const c of n) x = (x * 31 + c.charCodeAt(0)) >>> 0;
    return ['#0059ff', '#0047cc', '#003a9e', '#2f7bff', '#1c4fb8'][x % 10];
  };
  function renderEngage() {
    if (!engage || !current) return;
    const pid = current._id;
    engage.replaceChildren();
    const msg = mk('small', 'emsg');
    const all = [
      ...comments.filter((c) => c.post === pid),
      ...adminComments.filter((c) => c.post === pid).map((c) => ({ ...c, admin: 1 })),
    ].sort((a, b) => (a.at || 0) - (b.at || 0));
    engage.append(mk('h3', 'ctitle', 'Comments' + (all.length ? ' (' + all.length + ')' : '')));
    all.forEach((c) => {
      const row = mk('div', 'cm'),
        av = mk('span', 'cav'),
        nm = mk('b', null, String(c.name || 'Guest'));
      if (c.admin && safeUrl(SITE.adminPhoto)) {
        const im = mk('img');
        im.src = SITE.adminPhoto;
        im.alt = '';
        av.append(im);
      } else {
        av.textContent = ([...String(c.name || 'G').trim()][0] || 'G').toUpperCase();
        av.style.background = c.admin
          ? 'linear-gradient(135deg,#0059ff,#003cad)'
          : hue(String(c.name || 'Guest'));
      }
      const head = mk('div', 'chead');
      head.append(nm);
      if (c.admin) {
        const v = mk('span', 'vb');
        v.innerHTML = VBADGE;
        head.append(v);
      }
      head.append(mk('small', null, ago(c.at || 0)));
      const body = mk('div', 'cbody'),
        words = mk('p', null, String(c.text || ''));
      if (c._id) words.dataset.react = (c.admin ? 'commentsAdmin/' : 'comments/') + c._id;
      body.append(head, words);
      row.append(av, body);
      if (owner && c._id) {
        const x = mk('button', 'cdel', '\u00d7');
        x.title = 'Remove this comment';
        x.onclick = () =>
          db
            .doc((c.admin ? 'commentsAdmin/' : 'comments/') + c._id)
            .delete()
            .catch(() => {});
        row.append(x);
      }
      engage.append(row);
    });
    window.fillReacts && fillReacts(engage);
    if (!all.length) engage.append(mk('p', 'cnone', 'No comments yet. Start the conversation.'));
    if (!db) {
      engage.append(mk('p', 'cnone', 'Comments are not available in this view.'));
      return;
    }
    const form = mk('div', 'cform'),
      name = mk('input'),
      text = mk('textarea'),
      send = mk('button', 'yes', 'Post comment');
    let saved = '';
    try {
      saved = localStorage.getItem('chatname') || '';
    } catch (e) {}
    name.placeholder = 'Your name';
    name.maxLength = 30;
    name.value = owner ? SITE.adminName : saved;
    name.setAttribute('aria-label', 'Your name');
    text.placeholder = owner
      ? 'Reply as the site owner (shows your verified badge)'
      : 'Write a comment';
    text.rows = 3;
    text.maxLength = 300;
    text.setAttribute('aria-label', 'Comment');
    if (!owner) form.append(name);
    form.append(text, send, msg);
    send.onclick = async () => {
      const t = text.value.trim(),
        n = name.value.trim();
      msg.textContent = '';
      if (!t || !n) {
        msg.textContent = 'Please add your name and a comment.';
        return;
      }
      if (!owner) {
        if (!isClean(t) || !isClean(n)) {
          msg.textContent = 'Please keep it clean. No swearing.';
          return;
        }
        if (/(https?:\/\/|www\.)/i.test(t + n)) {
          msg.textContent = 'Links are not allowed.';
          return;
        }
        let last = 0;
        try {
          last = +localStorage.getItem('cmSent') || 0;
        } catch (e) {}
        if (Date.now() - last < 15000) {
          msg.textContent = 'Please wait a few seconds between comments.';
          return;
        }
      }
      send.disabled = true;
      try {
        await db
          .doc(
            (owner ? 'commentsAdmin/' : 'comments/') +
              Date.now() +
              '-' +
              Math.random().toString(36).slice(2, 7),
          )
          .set({ post: pid, name: n, text: t, at: Date.now(), uid: myid });
        try {
          localStorage.setItem('cmSent', Date.now());
          if (!owner) localStorage.setItem('chatname', n);
        } catch (e) {}
        text.value = '';
      } catch (e) {
        msg.textContent = 'Could not post. Please try again.';
      }
      send.disabled = false;
    };
    engage.append(form);
  }
  let reader = null;
  function closeReader() {
    if (reader) {
      reader.remove();
      reader = null;
    }
    engage = null;
    current = null;
    const s = $('#blog');
    s && s.classList.remove('reading');
  }
  function fmt(line) {
    const f = document.createDocumentFragment();
    line.split('**').forEach((t, i) => {
      if (!t) return;
      const n = i % 2 ? mk('strong', null, t) : document.createTextNode(t);
      f.append(n);
    });
    return f;
  }
  let pendingPost = null;
  function openPost(p) {
    if (location.hash !== '#blog') {
      pendingPost = p;
      location.hash = 'blog';
      return;
    }
    closeReader();
    const sec = $('#blog');
    if (!sec) return;
    sec.classList.add('reading');
    reader = mk('article', 'reader');
    const back = mk('button', 'back', '\u2039 All posts');
    back.onclick = closeReader;
    const words = (p.body || p.summary || '').trim().split(/\s+/).filter(Boolean).length,
      mins = Math.max(1, Math.ceil(words / 200));
    const meta = mk(
      'div',
      'rmeta',
      [p.date, mins + ' min read'].filter(Boolean).join(' \u00b7 ').toUpperCase(),
    );
    const who = mk('div', 'rwho'),
      av = mk('span', 'rav');
    if (safeUrl(SITE.adminPhoto)) {
      const im = mk('img');
      im.src = SITE.adminPhoto;
      im.alt = '';
      av.append(im);
    } else av.textContent = (SITE.name || 'F')[0];
    {
      const nm = mk('span', null, SITE.name),
        v = mk('span', 'vb');
      v.innerHTML = VBADGE;
      who.append(av, nm, v);
    }
    reader.append(back, meta, mk('h1', null, p.title || ''));
    if (p.summary) reader.append(mk('p', 'rsub', p.summary));
    reader.append(mk('hr'), who);
    if (safeUrl(p.image)) {
      const im = mk('img', 'rimg');
      im.src = p.image;
      im.alt = '';
      reader.append(im);
    }
    const body = mk('div', 'rbody');
    (p.body || '')
      .split(/\n\s*\n/)
      .filter((s) => s.trim())
      .forEach((para) => {
        const q = mk('p');
        q.append(fmt(para.trim()));
        body.append(q);
      });
    reader.append(body);
    if (p._id) {
      const like = mk('div', 'rcpost');
      like.dataset.react = 'posts/' + p._id;
      reader.append(like);
      window.fillReacts && fillReacts(reader);
    }
    current = p;
    engage = mk('section', 'engage');
    reader.append(engage);
    renderEngage();
    if (owner) {
      const a = mk('div', 'acts'),
        ed = mk('button', null, 'Edit'),
        del = mk('button', null, 'Delete');
      ed.onclick = () => {
        closeReader();
        editPost(p);
      };
      del.onclick = () => {
        if (del.dataset.sure) {
          db.doc('posts/' + p._id)
            .delete()
            .then(closeReader)
            .catch(() => {
              del.textContent = 'Could not delete';
            });
        } else {
          del.dataset.sure = 1;
          del.textContent = 'Click again to delete';
        }
      };
      a.append(ed, del);
      reader.append(a);
    }
    sec.append(reader);
    scrollTo({ top: 0, behavior: 'instant' });
  }
  addEventListener('hashchange', () => {
    closeReader();
    if (pendingPost && location.hash === '#blog') {
      const q = pendingPost;
      pendingPost = null;
      setTimeout(() => openPost(q), 0);
    } else pendingPost = null;
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && reader && !$('.ov')) closeReader();
  });
  function editPost(p) {
    modal((box, close) => {
      box.append(mk('h2', null, p ? 'Edit post' : 'New post'));
      const f = (l, el) => {
        const x = mk('label', null, l);
        x.append(el);
        box.append(x);
        return el;
      };
      const title = f('Title', mk('input')),
        date = f('Date', mk('input')),
        sum = f('One-line preview', mk('input')),
        body = f('Post', mk('textarea')),
        file = f('Image (optional)', mk('input')),
        st = mk('small'),
        save = mk('button', 'yes', 'Save post');
      title.maxLength = 120;
      sum.maxLength = 160;
      body.rows = 8;
      body.maxLength = 20000;
      file.type = 'file';
      file.accept = 'image/*';
      title.value = p?.title || '';
      date.value = p?.date || new Date().toLocaleString('en', { month: 'short', year: 'numeric' });
      sum.value = p?.summary || '';
      body.value = p?.body || '';
      if (!assets) {
        file.disabled = true;
        st.textContent = 'Image uploads are not available in this view.';
      }
      save.onclick = async () => {
        if (!title.value.trim()) {
          st.textContent = 'Add a title first.';
          return;
        }
        if (when(date.value) === null) {
          st.textContent = 'Use a date like Dec 2026 or Dec 15, 2026, so posts can be sorted.';
          return;
        }
        save.disabled = true;
        let image = p?.image || '';
        try {
          const fl = file.files[0];
          if (fl) {
            if (!fl.type.startsWith('image/') || fl.size > 5e6) {
              st.textContent = 'Choose an image under 5 MB.';
              save.disabled = false;
              return;
            }
            image = (await assets.upload(fl)).url;
          }
          await db.doc('posts/' + (p?._id || Date.now())).set({
            title: title.value.trim(),
            date: date.value.trim(),
            summary: sum.value.trim(),
            body: body.value,
            image,
            at: p?.at || Date.now(),
          });
          close();
        } catch (e) {
          st.textContent = 'Could not save. Please try again.';
          save.disabled = false;
        }
      };
      box.append(st, save);
    });
  }
  const when = (s) => {
    s = String(s || '').trim();
    let m = s.match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/);
    if (m) return Date.UTC(+m[1], m[2] - 1, +(m[3] || 1));
    m = s.match(/([A-Za-z]{3,9})\.?\s*(\d{1,2})?(?:st|nd|rd|th)?,?\s*(\d{4})/);
    if (m) {
      const i = 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[1].slice(0, 3).toLowerCase());
      if (i >= 0 && i % 3 === 0) return Date.UTC(+m[3], i / 3, +(m[2] || 1));
    }
    m = s.match(/^(\d{4})$/);
    return m ? Date.UTC(+m[1], 0, 1) : null;
  };
  const newestFirst = (a, b) =>
    (when(b.date) ?? b.at ?? 0) - (when(a.date) ?? a.at ?? 0) || (b.at || 0) - (a.at || 0);
  let fallback = null;
  function renderPosts() {
    const sec = $('#blog');
    if (!sec) return;
    if (!fallback) fallback = [...sec.querySelectorAll('.post')].map((e) => e.cloneNode(true));
    sec.querySelectorAll('.post,.newpost,.blist').forEach((e) => e.remove());
    const hd = sec.querySelector('.sh');
    if (!sec.querySelector('.bsub'))
      hd.after(mk('p', 'bsub', 'Notes on learning, building, and student life.'));
    if (!sec.querySelector('.vtoggle')) {
      const tg = mk('div', 'vtoggle');
      [
        ['list', 'list', 'List view'],
        ['grid', 'layout-grid', 'Grid view'],
      ].forEach(([v, ic, lb]) => {
        const b = mk('button', null);
        b.innerHTML = '<i data-lucide="' + ic + '"></i>';
        b.setAttribute('aria-label', lb);
        b.dataset.v = v;
        b.onclick = () => {
          sec.dataset.view = v;
          try {
            localStorage.setItem('blogview', v);
          } catch (e) {}
          tg.querySelectorAll('button').forEach((x) =>
            x.setAttribute('aria-pressed', String(x.dataset.v === v)),
          );
        };
        tg.append(b);
      });
      hd.append(tg);
      let v = 'list';
      try {
        v = localStorage.getItem('blogview') || 'list';
      } catch (e) {}
      sec.dataset.view = v;
      tg.querySelectorAll('button').forEach((x) =>
        x.setAttribute('aria-pressed', String(x.dataset.v === v)),
      );
      window.lucide && lucide.createIcons();
    }
    if (owner && document.body.classList.contains('editing')) {
      const b = mk('button', 'newpost', '+ New post');
      b.onclick = () => editPost(null);
      (sec.querySelector('.bsub') || hd).after(b);
    }
    const wrap = mk('div', 'blist');
    sec.append(wrap);
    if (!posts.length) {
      fallback.forEach((f) => wrap.append(f.cloneNode(true)));
      return;
    }
    posts.forEach((p) => {
      const a = mk('article', 'post link'),
        main = mk('div', 'bmain'),
        h3 = mk('h3', null, p.title || ''),
        t = mk('time', null, p.date || '');
      h3.append(t);
      const th = mk('div', 'bthumb');
      if (safeUrl(p.image)) {
        const im = mk('img');
        im.src = p.image;
        im.alt = '';
        im.loading = 'lazy';
        th.append(im);
      } else th.textContent = ([...(p.title || '?')][0] || '?').toUpperCase();
      const w = (p.body || p.summary || '').trim().split(/\s+/).filter(Boolean).length;
      main.append(
        mk('time', 'bdate', p.date || ''),
        h3,
        mk('p', null, p.summary || ''),
        mk('span', 'bmeta', 'Read \u00b7 ' + Math.max(1, Math.ceil(w / 200)) + ' min'),
      );
      a.append(th, main);
      a.tabIndex = 0;
      a.onclick = () => openPost(p);
      a.onkeydown = (e) => {
        if (e.key === 'Enter') openPost(p);
      };
      wrap.append(a);
    });
  }
  db.collection('comments')
    .orderBy('at', 'asc')
    .limit(500)
    .onSnapshot(
      (s) => {
        comments = s.docs.map((d) => ({ ...d.data(), _id: d.id }));
        renderEngage();
      },
      () => {},
    );
  db.collection('commentsAdmin')
    .orderBy('at', 'asc')
    .limit(200)
    .onSnapshot(
      (s) => {
        adminComments = s.docs.map((d) => ({ ...d.data(), _id: d.id }));
        renderEngage();
      },
      () => {},
    );
  db.collection('posts')
    .orderBy('at', 'desc')
    .limit(50)
    .onSnapshot(
      (s) => {
        posts = s.docs.map((d) => ({ ...d.data(), _id: d.id })).sort(newestFirst);
        renderPosts();
      },
      () => {},
    );
  if (owner) {
    const b = mk('button', 'editbtn', '\u270e Edit site');
    $('aside .themes').before(b);
    let on = false;
    b.onclick = () => {
      on = !on;
      document.body.classList.toggle('editing', on);
      b.classList.toggle('on', on);
      b.textContent = on ? '\u2713 Done editing' : '\u270e Edit site';
      Object.entries(targets).forEach(([k, s]) => {
        const el = $(s);
        if (!el) return;
        el.contentEditable = on ? 'true' : 'false';
        el.toggleAttribute('data-edit', on);
        if (!el.dataset.bound) {
          el.dataset.bound = 1;
          el.addEventListener('blur', () => {
            if (!on) return;
            texts = { ...texts, [k]: clean(el.innerHTML) };
            db.doc('site/text')
              .set(texts)
              .catch(() => {});
          });
          el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && k !== 'intro') {
              e.preventDefault();
              el.blur();
            }
          });
        }
      });
      renderPosts();
    };
    const pick = mk('input');
    pick.type = 'file';
    pick.accept = 'image/*';
    let slot = -1;
    pick.onchange = async () => {
      const fl = pick.files[0];
      pick.value = '';
      if (!fl || !assets || !fl.type.startsWith('image/') || fl.size > 5e6) return;
      try {
        const r = await assets.upload(fl);
        images = { ...images, ['cert' + slot]: r.url };
        await db.doc('site/images').set(images);
      } catch (e) {}
    };
    document.addEventListener('click', (e) => {
      if (!document.body.classList.contains('editing')) return;
      const t = e.target.closest('#certifications .thumb');
      if (t) {
        slot = thumbs().indexOf(t);
        pick.click();
      }
    });
  }
})();
