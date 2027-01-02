/* keep the arrows in the middle of their circles */
document.head.append(
  Object.assign(document.createElement('style'), {
    textContent:
      '.ccap>button:not(.pinfo){display:inline-flex;align-items:center;justify-content:center;line-height:1}',
  }),
);
(async () => {
  const $ = (s) => document.querySelector(s),
    mk = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x != null) e.textContent = x;
      return e;
    };
  const safe = (u) =>
    /^(\/_blob\/[0-9a-f]{32}$|https:\/\/|assets\/[\w.\/-]+$)/.test(u || '') ? u : '';
  const editing = () => document.body.classList.contains('editing');
  const page = () => {
    document.body.dataset.page = location.hash.slice(1) || 'home';
  };
  page();
  addEventListener('hashchange', page);
  const base = SITE.projects.map((p) => ({ ...p, title: p.name, url: p.link }));
  let extra = [],
    db = null,
    assets = null,
    owner = false;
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
  function browser(p) {
    const f = mk('div', 'bframe'),
      bar = mk('div', 'bbar'),
      view = mk('div', 'bview');
    bar.append(mk('i'), mk('i'), mk('i'));
    let host = p.live;
    try {
      host = new URL(p.live).host;
    } catch (e) {}
    bar.append(mk('span', 'burl', host));
    f.append(bar, view);
    /* The site is drawn as on a 1440 x 900 laptop screen, then shrunk to fit the card, so nothing looks magnified. */
    const W = 1440,
      H = 900;
    let fr = null;
    const size = () => {
      const avail = f.parentElement ? f.parentElement.clientWidth : 880,
        w = Math.max(280, Math.min(avail, innerHeight * 0.6 * 1.6)),
        s = w / W;
      f.style.width = w + 'px';
      f.style.margin = '0 auto';
      view.style.height = Math.round(H * s) + 'px';
      return s;
    };
    const fit = () => {
      if (!f.isConnected) {
        removeEventListener('resize', fit);
        return;
      }
      const s = size();
      if (fr) {
        fr.style.width = W + 'px';
        fr.style.height = H + 'px';
        fr.style.transform = 'scale(' + s + ')';
      }
    };
    if (safe(p.scroll)) {
      const im = mk('img', 'pan');
      im.src = p.scroll;
      im.alt = '';
      im.onload = () => {
        fit();
        const d = Math.max(
          0,
          (im.naturalHeight / im.naturalWidth) * view.clientWidth - view.clientHeight,
        );
        im.style.setProperty('--d', d + 'px');
        im.style.animationDuration = Math.max(8, d / 45) + 's';
      };
      view.append(im);
    } else {
      fr = document.createElement('iframe');
      fr.src = p.live;
      fr.setAttribute(
        'aria-label',
        p.title + ' live preview',
      ); /* not a title: that shows a tooltip */
      fr.loading = 'lazy';
      fr.referrerPolicy = 'no-referrer';
      fr.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-forms');
      view.append(fr);
      view.append(mk('span', 'bhint', 'Scroll inside to explore'));
    }
    requestAnimationFrame(fit);
    setTimeout(fit, 120);
    addEventListener('resize', fit);
    return f;
  }
  /* ---------- write-up: turns simple README formatting into page elements ----------
     Supports ## headings, paragraphs, - and 1. lists (also nested), **bold**, *italic*, `code`, [links](https://...), images,
     tables with | and code blocks with ```. Text is always added as text, so nothing in it can run as code. */
  function inline(el, t) {
    const re =
      /\*\*(.+?)\*\*|`([^`]+)`|(!?)\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)|\*([^\s*](?:[^*]*[^\s*])?)\*/g;
    let at = 0,
      m;
    while ((m = re.exec(t))) {
      if (m.index > at) el.append(t.slice(at, m.index));
      if (m[1]) el.append(inline(mk('strong'), m[1]));
      else if (m[2]) el.append(mk('code', null, m[2]));
      else if (m[6]) el.append(inline(mk('em'), m[6]));
      else if (m[3]) {
        const im = mk('img');
        im.src = m[5];
        im.alt = m[4];
        im.loading = 'lazy';
        el.append(im);
      } else {
        const a = mk('a', null, m[4] || m[5]);
        a.href = m[5];
        a.target = '_blank';
        a.rel = 'noopener';
        el.append(a);
      }
      at = m.index + m[0].length;
    }
    if (at < t.length) el.append(t.slice(at));
    return el;
  }
  function writeup(text, title) {
    const out = mk('div', 'pjtext'),
      L = String(text || '')
        .replace(/\r/g, '')
        .split('\n'),
      item = /^(\s*)([-*]|\d+[.)])\s+(.*)$/,
      cells = (r) =>
        r
          .trim()
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((x) => x.trim());
    let i = 0;
    while (i < L.length) {
      const l = L[i];
      let m;
      if (!l.trim() || /^\s*(-{3,}|\*{3,})\s*$/.test(l)) i++;
      else if (/^\s*```/.test(l)) {
        const code = [];
        for (i++; i < L.length && !/^\s*```/.test(L[i]); i++) code.push(L[i]);
        i++;
        const pre = mk('pre');
        pre.append(mk('code', null, code.join('\n')));
        out.append(pre);
      } else if ((m = l.match(/^(#{1,6})\s+(.*)$/))) {
        /* skip a first "# Project name": the page already shows it */
        if (!(m[1] === '#' && !out.children.length && m[2].trim() === title))
          out.append(inline(mk(m[1].length < 3 ? 'h2' : 'h3'), m[2]));
        i++;
      } else if (/^\s*\|/.test(l) && /^\s*\|?[\s:|-]+$/.test(L[i + 1] || '')) {
        const t = mk('table'),
          row = (r, tag) => {
            const tr = mk('tr');
            cells(r).forEach((x) => tr.append(inline(mk(tag), x)));
            t.append(tr);
          };
        row(l, 'th');
        for (i += 2; i < L.length && /^\s*\|/.test(L[i]); i++) row(L[i], 'td');
        const w = mk('div', 'pjtable');
        w.append(t);
        out.append(w);
      } else if (item.test(l)) {
        /* lists: deeper spaces at the start mean a list inside a list */
        const stack = [];
        for (; i < L.length; i++) {
          if (!L[i].trim()) {
            if (item.test(L[i + 1] || '')) continue;
            break;
          }
          const q = L[i].match(item);
          if (!q) {
            if (!/^\s/.test(L[i])) break;
            inline(stack[stack.length - 1].last, ' ' + L[i].trim());
            continue;
          }
          const d = q[1].length;
          while (stack.length > 1 && d < stack[stack.length - 1].d) stack.pop();
          let top = stack[stack.length - 1];
          if (!top || d > top.d) {
            const u = mk(/\d/.test(q[2]) ? 'ol' : 'ul');
            (top ? top.last : out).append(u);
            stack.push((top = { d, u }));
          }
          top.last = inline(mk('li'), q[3]);
          top.u.append(top.last);
        }
      } else {
        const p = [l.trim()];
        for (
          i++;
          i < L.length && L[i].trim() && !/^\s*(#{1,6}\s|```|\|)/.test(L[i]) && !item.test(L[i]);
          i++
        )
          p.push(L[i].trim());
        out.append(inline(mk('p'), p.join(' ')));
      }
    }
    return out;
  }

  /* ---------- media at the top of the page: videos, working previews and images, in the order you choose ---------- */
  const https = (u) => /^https:\/\//i.test(u || '');
  function videoSrc(u) {
    let m = u.match(
      /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/,
    );
    if (m) return 'https://www.youtube-nocookie.com/embed/' + m[1];
    if ((m = u.match(/^https:\/\/(?:www\.)?vimeo\.com\/(\d+)/)))
      return 'https://player.vimeo.com/video/' + m[1];
    if ((m = u.match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)/)))
      return 'https://drive.google.com/file/d/' + m[1] + '/preview';
    if (/^https:\/\/(?:www\.|web\.|m\.)?facebook\.com\/|^https:\/\/fb\.watch\//.test(u))
      return (
        'https://www.facebook.com/plugins/video.php?show_text=false&href=' + encodeURIComponent(u)
      );
    return '';
  }
  const videoFile = (u) => /^https:\/\/[^?#]+\.(mp4|webm|mov|m4v)([?#]|$)/i.test(u);
  const kindOf = (u) =>
    videoFile(u) || videoSrc(u)
      ? 'video'
      : /\.(png|jpe?g|webp|gif|svg|avif)([?#]|$)/i.test(u) || !https(u)
        ? 'image'
        : 'site';
  const mediaOf = (p) => {
    const list = (Array.isArray(p.media) ? p.media : []).filter(
      (m) => m && (m.type === 'image' ? safe(m.url) : https(m.url)),
    );
    if (list.length) return list;
    if (https(p.live)) return [{ type: 'site', url: p.live }];
    const cover = safe(p.full) || safe(p.image);
    return cover ? [{ type: 'image', url: cover }] : [];
  };
  function mediaBlocks(p) {
    const out = [];
    let pics = [];
    const flush = () => {
      if (pics.length) out.push(shots(pics));
      pics = [];
    };
    mediaOf(p).forEach((m) => {
      if (m.type === 'image') return pics.push(m.url); /* images in a row share one gallery */
      flush();
      if (m.type === 'site') {
        const w = mk('div', 'pjlive');
        w.append(browser({ ...p, live: m.url }));
        return out.push(w);
      }
      const src = videoSrc(m.url),
        v = mk(src ? 'iframe' : 'video', 'pjvideo');
      v.src = src || m.url;
      v.setAttribute('aria-label', p.title + ' video');
      if (src) {
        v.loading = 'lazy';
        v.allow = 'fullscreen; encrypted-media; picture-in-picture';
        v.allowFullscreen = true;
      } else {
        v.controls = true;
        v.preload = 'metadata';
        v.playsInline = true;
      }
      out.push(v);
    });
    flush();
    return out;
  }
  const pill = (p) => (p.status ? mk('span', 'pstatus', p.status) : '');

  /* ---------- a project opens as its own page, like a blog post ---------- */
  let page_ = null,
    waiting = null;
  function closeProject() {
    if (page_) page_.el.remove();
    page_ = null;
    $('#projects')?.classList.remove('reading');
  }
  function shots(list) {
    const box = mk('div', 'pjshots'),
      im = mk('img'),
      bar = mk('div', 'pjbar'),
      n = mk('span'),
      prev = mk('button', null, '\u2190'),
      next = mk('button', null, '\u2192');
    let i = 0;
    const go = (d) => {
      i = Math.max(0, Math.min(list.length - 1, i + d));
      im.src = list[i];
      im.alt = 'Screenshot ' + (i + 1) + ' of ' + list.length;
      n.textContent = i + 1 + ' / ' + list.length;
      prev.disabled = i === 0;
      next.disabled = i === list.length - 1;
    };
    prev.type = next.type = 'button';
    prev.setAttribute('aria-label', 'Previous screenshot');
    next.setAttribute('aria-label', 'Next screenshot');
    prev.onclick = () => go(-1);
    next.onclick = () => go(1);
    bar.append(n, prev, next);
    box.append(im);
    if (list.length > 1) box.append(bar);
    go(0);
    return box;
  }
  function openProject(p) {
    if (location.hash !== '#projects') {
      waiting = p;
      location.hash = 'projects';
      return;
    }
    closeProject();
    const sec = $('#projects'),
      el = mk('article', 'reader pjpage');
    page_ = { el, key: p._id || p.title };
    sec.classList.add('reading');
    const back = mk('button', 'back', '\u2190 All projects');
    back.onclick = () => {
      closeProject();
      scrollTo({ top: 0, behavior: 'instant' });
    };
    const h = mk('h1', null, p.title);
    h.append(pill(p));
    const lead = p.short || '',
      info = mk('div', 'pjinfo'),
      left = mk('div'),
      right = mk('div', 'pjlinks');
    left.append(
      mk('b', null, (p.group || 'Project').replace(/projects$/i, 'project')),
      mk('span', null, p.tag || ''),
    );
    const link = (u, t) => {
      if (!/^https?:\/\//i.test(u || '')) return;
      const a = mk('a', null, t + ' \u2197');
      a.href = u;
      a.target = '_blank';
      a.rel = 'noopener';
      right.append(a);
    };
    link(p.live, 'View live site');
    if (p.url !== p.live)
      link(p.url, /github\.com/i.test(p.url || '') ? 'View on GitHub' : 'Open link');
    info.append(left, right);
    el.append(back, h);
    if (lead) el.append(mk('p', 'rsub', lead));
    el.append(info, ...mediaBlocks(p), writeup(p.body || p.text, p.title));
    if (owner && p._id) {
      const a = mk('div', 'acts'),
        b = mk('button', null, 'Edit this project');
      b.onclick = () => editProject(p);
      a.append(b);
      el.append(a);
    }
    sec.append(el);
    scrollTo({ top: 0, behavior: 'instant' });
  }
  addEventListener('hashchange', () => {
    closeProject();
    const p = waiting;
    waiting = null;
    if (p && location.hash === '#projects') setTimeout(() => openProject(p), 0);
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && page_ && !$('.ov')) closeProject();
  });
  const detail = (p) => (owner && editing() && p._id ? editProject(p) : openProject(p));

  /* save one or more changed fields of a project and keep the rest */
  const saveFields = (it, o) => {
    const { _id, _at, ...rest } = it;
    return db.doc('items/' + _id).set(JSON.parse(JSON.stringify({ ...rest, at: _at, ...o })));
  };
  async function shrink(f) {
    const bmp = await createImageBitmap(f),
      s = Math.min(1, 1400 / Math.max(bmp.width, bmp.height)),
      c = document.createElement('canvas');
    c.width = Math.round(bmp.width * s);
    c.height = Math.round(bmp.height * s);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86));
    return new File([b], 'project.jpg', { type: 'image/jpeg' });
  }
  function editProject(it) {
    modal((box, close) => {
      box.append(mk('h2', null, it ? 'Edit project' : 'Add project'));
      const v = {},
        st = mk('small');
      const field = (k, l, m, rows) => {
        const lab = mk('label', null, l),
          i = mk(rows ? 'textarea' : 'input');
        if (rows) i.rows = rows;
        i.maxLength = m;
        i.value = it?.[k] || '';
        v[k] = i;
        lab.append(i);
        box.append(lab);
        return i;
      };
      field('title', 'Project name', 80);
      /* the pill: press Beta or Soon to turn it on, press again to turn it off, or type your own */
      const st_ = field('status', 'Pill beside the name (empty = no pill)', 30),
        quick = mk('div', 'pjquick');
      const mark = () =>
        [...quick.children].forEach((b) =>
          b.setAttribute('aria-pressed', String(b.textContent === st_.value.trim())),
        );
      ['Beta', 'Soon'].forEach((t) => {
        const b = mk('button', null, t);
        b.type = 'button';
        b.onclick = () => {
          st_.value = st_.value.trim() === t ? '' : t;
          mark();
        };
        quick.append(b);
      });
      st_.placeholder = 'Or type your own, like Hackathon submission';
      st_.oninput = mark;
      st_.parentElement.before(quick);
      mark();
      field('group', 'Group (for example Personal projects)', 60);
      field('tag', 'Label beside the name (for example Web app)', 30);
      field('tech', 'Tools used, separated by commas', 120);
      const look = PJLOOK.of(it);
      const choose = (k, label, options) => {
        const lab = mk('label', null, label),
          i = mk('select');
        for (const key in options) i.append(new Option(options[key], key));
        i.value = look[k];
        v[k] = i;
        lab.append(i);
        box.append(lab);
      };
      choose('device', 'Devices shown on the Projects page', PJLOOK.DEVICES);
      choose('mark', 'Halftone icon', PJLOOK.MARKS);
      const colour = field('color', 'Icon colour', 7);
      colour.type = 'color';
      colour.value = look.color;
      field('honor', 'Badge beside the icon (empty = none)', 24).value = look.honor;
      field('honorSub', 'Small line under the badge', 28).value = look.honorSub;
      v.tech.value = look.tech;
      field('line', 'Short line on the home card (a few words)', 60);
      field('short', 'One short sentence for the list', 120);
      const bd = field('body', 'Write-up. You can paste your whole README here.', 14000, 14);
      if (!bd.value) bd.value = it?.text || '';
      bd.placeholder = '## Heading\nA paragraph with **bold** words.\n- A list item';
      box.append(
        mk('small', null, 'Use ## for a heading, - for a list and **two stars** for bold.'),
      );
      field('live', 'Live site link (shows "View live site")', 300);
      field('url', 'Another link, like GitHub (optional)', 300);

      /* media list: each row can move up or down, or be removed */
      const media = mediaOf(it || {}).map((m) => ({ ...m })),
        mbox = mk('div', 'pjmedia'),
        rows = mk('div'),
        names = { video: 'Video', site: 'Working preview', image: 'Image' };
      const drawMedia = () =>
        rows.replaceChildren(
          ...media.map((m, i) => {
            const r = mk('div', 'pjmrow'),
              th = mk('span', 'pjmthumb'),
              btn = (t, label, off, fn) => {
                const b = mk('button', null, t);
                b.type = 'button';
                b.disabled = off;
                b.setAttribute('aria-label', label);
                b.title = label;
                b.onclick = () => {
                  fn();
                  drawMedia();
                };
                return b;
              },
              swap = (d) => () => ([media[i], media[i + d]] = [media[i + d], media[i]]);
            if (m.type === 'image') {
              const im = mk('img');
              im.src = m.preview || m.url;
              im.alt = '';
              th.append(im);
            } else th.textContent = m.type === 'video' ? '\u25b6' : '\u2197';
            const t = mk('div');
            t.append(mk('b', null, names[m.type]), mk('small', null, m.file ? m.file.name : m.url));
            r.append(
              th,
              t,
              btn('\u2191', 'Move up', i === 0, swap(-1)),
              btn('\u2193', 'Move down', i === media.length - 1, swap(1)),
              btn('\u00d7', 'Remove', false, () => media.splice(i, 1)),
            );
            return r;
          }),
        );
      const url = mk('input'),
        add = mk('button', null, 'Add link'),
        type = mk('select'),
        line = mk('div', 'pjmadd'),
        up = mk('label', null, 'Or add images from your device'),
        files = mk('input'),
        full = () => {
          if (media.length < 10) return false;
          st.textContent = 'Up to 10 items fit here. Remove one first.';
          return true;
        };
      url.type = 'url';
      url.placeholder = 'https://... video, website or image';
      url.setAttribute('aria-label', 'Media link');
      type.setAttribute('aria-label', 'Kind of link');
      for (const k in names) type.append(Object.assign(mk('option', null, names[k]), { value: k }));
      url.oninput = () => (type.value = kindOf(url.value.trim()));
      add.type = 'button';
      add.onclick = () => {
        const u = url.value.trim();
        if (!https(u)) return (st.textContent = 'Media links must start with https://');
        if (type.value === 'video' && !videoSrc(u) && !videoFile(u))
          return (st.textContent =
            'Use a YouTube, Vimeo, Google Drive, Facebook or .mp4 link for videos.');
        if (full()) return;
        st.textContent = '';
        /* a new video goes first, everything else goes last. The arrows can change that. */
        media[type.value === 'video' ? 'unshift' : 'push']({ type: type.value, url: u });
        url.value = '';
        drawMedia();
      };
      url.onkeydown = (e) => {
        if (e.key === 'Enter') add.click();
      };
      files.type = 'file';
      files.accept = 'image/*';
      files.multiple = true;
      files.onchange = () => {
        for (const f of files.files) {
          if (full()) break;
          media.push({ type: 'image', file: f, preview: URL.createObjectURL(f) });
        }
        files.value = '';
        drawMedia();
      };
      up.append(files);
      line.append(url, type, add);
      mbox.append(
        mk('b', null, 'Media at the top of the page'),
        mk(
          'small',
          null,
          'Shown from top to bottom. Some websites do not allow previews, so check it after saving.',
        ),
        rows,
        line,
        up,
      );
      drawMedia();
      box.append(mbox);
      const fl = mk('label', null, 'Small picture for the list and home card (optional)'),
        file = mk('input');
      file.type = 'file';
      file.accept = 'image/*';
      fl.append(file);
      box.append(fl);
      const save = mk('button', 'yes', 'Save'),
        acts = mk('div', 'acts');
      acts.append(save);
      save.onclick = async () => {
        const o = {};
        for (const k in v) o[k] = v[k].value.trim();
        if (!o.title) {
          st.textContent = 'Add a project name first.';
          return;
        }
        if ([o.url, o.live].some((u) => u && !https(u))) {
          st.textContent = 'Links must start with https://';
          return;
        }
        save.disabled = true;
        try {
          let image = it?.image || '';
          if (file.files[0]) {
            if (!assets) {
              st.textContent = 'Image uploads are not available here.';
              save.disabled = false;
              return;
            }
            image = (await assets.upload(await shrink(file.files[0]))).url;
          }
          if (media.some((m) => m.file) && !assets) {
            st.textContent = 'Image uploads are not available here.';
            save.disabled = false;
            return;
          }
          const kept = [];
          for (const m of media)
            kept.push({
              type: m.type,
              url: m.file ? (await assets.upload(await shrink(m.file))).url : m.url,
            });
          const sameLive = o.live === (it?.live || '');
          await saveFields(it || { _id: String(Date.now()), _at: Date.now() }, {
            ...o,
            sec: 'projects',
            image,
            full: file.files[0] ? '' : it?.full || '',
            media: kept,
            text: o.short || o.body.slice(0, 160),
            scroll: sameLive ? it?.scroll || '' : '',
            tour: sameLive ? it?.tour || [] : [],
          });
          close();
        } catch (e) {
          st.textContent = 'Could not save. Please try again.';
          save.disabled = false;
        }
      };
      if (it) {
        const d = mk('button', null, 'Delete');
        d.onclick = () => {
          if (d.dataset.s)
            (window.SAVED ? SAVED.remove(db, it._id) : db.doc('items/' + it._id).delete())
              .then(close)
              .catch(() => {
                st.textContent = 'Could not delete.';
              });
          else {
            d.dataset.s = 1;
            d.textContent = 'Click again to delete';
          }
        };
        acts.append(d);
      }
      box.append(st, acts);
    });
  }
  function preview(card, im, p, W) {
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let fr = null,
      pan = null,
      timer = 0,
      i = 0;
    const live = /^https:\/\//i.test(p.live || ''),
      base = (p.live || '').split('#')[0],
      tour = Array.isArray(p.tour) ? p.tour : [];
    card.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      if (safe(p.scroll)) {
        if (!pan) {
          pan = mk('img', 'plong');
          pan.src = p.scroll;
          pan.alt = '';
          pan.onload = () => {
            const d = Math.max(0, (pan.naturalHeight / pan.naturalWidth) * W - 190);
            pan.style.setProperty('--d', d + 'px');
            pan.style.animationDuration = Math.max(6, d / 40) + 's';
          };
          im.append(pan);
        }
        im.classList.add('live');
        return;
      }
      if (!live) return;
      if (!fr) {
        fr = document.createElement('iframe');
        fr.src = base + (tour[0] || '');
        fr.setAttribute('aria-hidden', 'true');
        fr.tabIndex = -1;
        fr.referrerPolicy = 'no-referrer';
        fr.setAttribute('sandbox', 'allow-scripts allow-same-origin');
        fr.className = 'plive';
        fr.style.width = '1440px';
        fr.style.height = Math.round(190 / (W / 1440)) + 'px';
        fr.style.transform = 'scale(' + W / 1440 + ')';
        im.append(fr);
      }
      im.classList.add('live');
      if (!calm && tour.length > 1) {
        i = 0;
        fr.src = base + tour[0];
        clearInterval(timer);
        timer = setInterval(() => {
          i = (i + 1) % tour.length;
          fr.src = base + tour[i];
        }, 2600);
      }
    });
    card.addEventListener('pointerleave', () => {
      clearInterval(timer);
      im.classList.remove('live');
    });
  }
  /* home page: each project is a card with its name, one short line, and its screenshot rising from the bottom.
     Two cards show at a time (one on phones). The rest wait to the side: arrows, swipe or trackpad bring them in. */
  function showcase(list, sec) {
    const grid = mk('div', 'pshow');
    list.forEach((p) => {
      const c = mk('div', 'pshowcard'),
        stage = mk('div', 'pstage'),
        win = mk('div', 'pwin'),
        cap = mk('div', 'pshowcap'),
        src = safe(p.full) || safe(p.image);
      if (src) {
        const im = mk('img');
        im.src = src;
        im.alt = '';
        im.loading = 'lazy';
        win.append(im);
      }
      const line = p.line || (p.text || '').split(/[.:]/)[0];
      stage.append(mk('b', null, p.title), mk('p', null, line), win);
      cap.append(mk('b', null, p.title), mk('span', null, p.tag || p.group || ''));
      c.append(stage, cap);
      c.tabIndex = 0;
      c.setAttribute('role', 'button');
      c.setAttribute('aria-label', 'Open ' + p.title);
      c.onclick = () => detail(p);
      c.onkeydown = (e) => {
        if (e.key === 'Enter') c.click();
      };
      grid.append(c);
    });
    const nav = mk('div', 'ccap pcap'),
      prev = mk('button', null, '\u2190'),
      next = mk('button', null, '\u2192'),
      more = mk('a', 'pmore', 'View more projects');
    prev.type = next.type = 'button';
    prev.setAttribute('aria-label', 'Previous project');
    next.setAttribute('aria-label', 'Next project');
    more.href = '#projects';
    nav.append(prev, more, next);
    sec.append(grid, nav);
    const cards = [...grid.children],
      calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    /* a card fades out as it leaves the frame and fades in as it arrives */
    const fade = () => {
      const max = grid.scrollWidth - grid.clientWidth,
        x = grid.scrollLeft;
      prev.style.visibility = next.style.visibility = max > 4 ? '' : 'hidden';
      cards.forEach((c) => {
        const left = c.offsetLeft - cards[0].offsetLeft - x,
          out = Math.max(-left, left + c.offsetWidth - grid.clientWidth, 0) / c.offsetWidth;
        c.style.opacity = max > 4 ? Math.max(0, 1 - out * 1.25).toFixed(3) : '';
      });
    };
    let run = 0;
    const go = (d) => {
      const step = cards[1].offsetLeft - cards[0].offsetLeft,
        max = grid.scrollWidth - grid.clientWidth,
        from = grid.scrollLeft;
      let to = (Math.round(from / step) + d) * step;
      if (to > max + 4) to = 0; /* after the last one, go back to the first */
      if (to < 0) to = max;
      const id = ++run,
        t0 = performance.now();
      grid.style.scrollSnapType = 'none'; /* snapping would fight the slow slide */
      const tick = (t) => {
        if (id !== run) return;
        const q = calm ? 1 : Math.max(0, Math.min(1, (t - t0) / 900)),
          e = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
        grid.scrollLeft = from + (to - from) * e;
        if (q < 1) requestAnimationFrame(tick);
        else grid.style.scrollSnapType = '';
      };
      requestAnimationFrame(tick);
    };
    prev.onclick = () => go(-1);
    next.onclick = () => go(1);
    /* touching the cards stops the slide, so a swipe always wins */
    const stop = () => {
      run++;
      grid.style.scrollSnapType = '';
    };
    grid.addEventListener('pointerdown', stop, { passive: true });
    grid.addEventListener('wheel', (e) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && stop(), {
      passive: true,
    });
    grid.addEventListener('scroll', fade, { passive: true });
    new ResizeObserver(fade).observe(grid);
  }
  function render() {
    const sec = $('#projects');
    if (!sec) return;
    sec
      .querySelectorAll('.fan,.cards,.psub,.pgroup,.plist,.addproj,.pshow,.pcap')
      .forEach((e) => e.remove());
    const hd = sec.querySelector('.sh');
    hd.after(mk('p', 'psub', 'Things I have built, and ideas I am working on.'));
    if (owner && editing()) {
      const b = mk('button', 'addbtn addproj', '+ Add project');
      b.onclick = () => editProject(null);
      sec.append(b);
    }
    const list = [...base, ...extra],
      order = [];
    list.forEach((p) => {
      const g = p.group || 'Projects';
      if (!order.includes(g)) order.push(g);
    });
    order.forEach((g) => {
      const items = list.filter((p) => (p.group || 'Projects') === g);
      const head = mk('div', 'pgroup');
      head.append(mk('span', null, g), mk('span', null, String(items.length).padStart(2, '0')));
      const box = mk('div', 'plist');
      items.forEach((p) => {
        const r = mk('div', 'prow' + (p._id ? ' mine' : ''));
        const head = mk('div', 'phead');
        head.append(PJLOOK.icon(p, safe(p.image)), PJLOOK.badge(p));
        r.append(head);
        const m = mk('div', 'pmain');
        const name = mk('b', null, p.title);
        name.append(pill(p));
        if (p.tag) name.append(mk('em', 'ptag', p.tag));
        m.append(name, mk('span', null, p.short || (p.text || '').split('\n')[0]));
        const tech = PJLOOK.of(p).tech;
        if (tech) m.append(mk('small', 'ptech', tech.split(/\s*,\s*/).join('  \u00b7  ')));
        if (https(p.live)) {
          const a = mk('a', 'pvisit', 'Visit site \u2197');
          a.href = p.live;
          a.target = '_blank';
          a.rel = 'noopener';
          a.onclick = (e) => e.stopPropagation(); /* the link opens the site, not the write-up */
          m.append(a);
        }
        r.append(m, PJLOOK.devices(p, safe(p.full) || safe(p.image)));
        r.tabIndex = 0;
        /* Edit site: switch the Beta or Soon pill right in the list */
        if (owner && editing() && p._id && db) {
          const q = mk('div', 'pjquick');
          ['Beta', 'Soon'].forEach((t) => {
            const b = mk('button', null, t);
            b.type = 'button';
            b.title = 'Turn the ' + t + ' pill on or off';
            b.setAttribute('aria-pressed', String(p.status === t));
            b.onclick = (e) => {
              e.stopPropagation();
              b.disabled = true;
              saveFields(p, { status: p.status === t ? '' : t }).catch(() => {
                b.disabled = false;
                b.textContent = 'Not saved';
              });
            };
            q.append(b);
          });
          /* choose the devices for this project; the row redraws after saving */
          const pick = mk('select');
          pick.setAttribute('aria-label', 'Devices shown for ' + p.title);
          for (const k in PJLOOK.DEVICES) pick.append(new Option(PJLOOK.DEVICES[k], k));
          pick.value = PJLOOK.of(p).device;
          pick.onclick = pick.onkeydown = (e) => e.stopPropagation();
          pick.onchange = () => {
            saveFields(p, { device: pick.value }).catch(() => {
              pick.replaceWith(mk('small', null, 'Not saved'));
            });
          };
          q.append(pick);
          r.append(q);
        }
        r.onclick = () => detail(p);
        r.onkeydown = (e) => {
          if (e.key === 'Enter' && e.target === r) r.click();
        };
        box.append(r);
      });
      sec.append(head, box);
    });
    showcase(list, sec);
    /* keep an open project page up to date after an edit */
    if (page_) {
      const p = list.find((x) => (x._id || x.title) === page_.key),
        y = scrollY;
      if (p) openProject(p);
      else closeProject();
      scrollTo({ top: y, behavior: 'instant' });
    }
  }
  render();
  try {
    db = window.claude && (await claude.use('db'));
    assets = window.claude && (await claude.use('assets'));
    const u = window.claude && (await claude.use('user'));
    owner = !!(u && (await u.isOwner()));
  } catch (e) {}
  if (!db) return;
  render();
  db.collection('items')
    .orderBy('at', 'asc')
    .limit(300)
    .onSnapshot(
      (s) => {
        extra = (window.SAVED ? SAVED.entries(s.docs) : s.docs)
          .map((d) => ({ _id: d.id, _at: d.data().at, ...d.data() }))
          .filter((i) => i.sec === 'projects');
        if (window.SAVED) base.length = 0;
        render();
      },
      () => {},
    );
  let was = false;
  new MutationObserver(() => {
    if (editing() !== was) {
      was = editing();
      render();
    }
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
