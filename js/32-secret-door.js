/* A small hello (easter egg): pressing "Stardew Valley" on the About page opens a small popup with the robot.
   The owner can sign in from here, visitors get a friendly hello.
   Hiding it is only for fun. The email link, the 2FA code and the database rules do the protecting.
   window.ownerAuth comes from supabase-shim.js, so signing in only works on the real site. */
(function () {
  const mk = (t, c, x) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  };
  document.head.append(
    Object.assign(mk('style'), {
      textContent: `
.door .obox{width:min(420px,100%);align-items:center;text-align:center;gap:12px;padding:44px 28px 28px;overflow:visible;background:var(--bg);animation:doorin .35s cubic-bezier(.2,.9,.3,1.2)}
.door .face{zoom:1.25;background:#000;animation:doorhop 1.1s ease-in-out infinite;transform-origin:50% 100%}
.door h2{font-size:26px;font-weight:500;letter-spacing:-.02em;margin:10px 0 0}
.door p{margin:0;line-height:1.6;color:#c3cbe0;text-wrap:balance}
.door .acts{flex-direction:column;align-self:stretch;margin-top:8px;gap:10px}
.door .acts button,.door .acts input{width:100%;min-height:46px;box-sizing:border-box;justify-content:center;text-align:center;font-size:16px}
.door .acts button{display:flex;align-items:center;padding:0 16px;line-height:1}
.door .status:empty{display:none}
.door .status{font-size:14px;color:#c3cbe0}
@keyframes doorin{from{opacity:0;transform:translateY(16px) scale(.94)}}
@keyframes doorhop{0%,100%{transform:translateY(0) scale(1.05,.94)}45%{transform:translateY(-12px) scale(.98,1.03)}}
@media(prefers-reduced-motion:reduce){.door .obox,.door .face{animation:none}}`,
    }),
  );

  async function open() {
    if (document.querySelector('.door')) return;
    const auth = window.ownerAuth,
      signedIn = !!(auth && (await auth.signedIn()));
    const back = document.activeElement,
      ov = mk('div', 'ov door'),
      box = mk('div', 'obox'),
      face = mk('div', 'face wow'),
      title = mk('h2'),
      text = mk('p'),
      acts = mk('div', 'acts'),
      status = mk('p', 'status');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    status.setAttribute('role', 'status');
    face.append(mk('i'), mk('i'));
    box.append(face, title, text, acts, status);
    ov.append(box);
    document.body.append(ov);
    const mood = (m) => (face.className = 'face ' + m);
    const say = (t, x) => {
      title.textContent = t;
      text.textContent = x;
      box.setAttribute('aria-label', t);
    };
    const close = () => {
      ov.remove();
      removeEventListener('keydown', esc);
      back && back.focus && back.focus();
    };
    const esc = (e) => e.key === 'Escape' && close();
    addEventListener('keydown', esc);
    ov.onclick = (e) => {
      if (e.target === ov) close();
    };
    const button = (label, main, fn) => {
      const b = mk('button', main ? 'yes' : '', label);
      b.type = 'button';
      b.onclick = fn;
      acts.append(b);
      return b;
    };

    if (signedIn) {
      mood('love');
      say('Welcome back, Floyd!', 'You are signed in and everything is ready for you.');
      button('Keep building', true, close).focus();
      button('Sign out', false, () => auth.signOut());
      return;
    }

    say(
      'Hello, nice to meet you!',
      'I\u2019m Floyd\u2019s little helper, and this is my cozy corner. Thank you for looking around. Is that you, Floyd? You can sign in here.',
    );
    setTimeout(() => face.classList.contains('wow') && mood('happy'), 1100);
    button('Yes, it\u2019s Floyd', true, askQuestions).focus();
    button('Just saying hi', false, () => {
      mood('love');
      say('Aww, hi there!', 'You made my day. Enjoy the rest of the portfolio!');
      acts.replaceChildren();
      setTimeout(close, 2200);
    });

    /* two questions first. The answers are not in this code: the database checks them and limits the guesses */
    function askQuestions() {
      mood('happy');
      acts.replaceChildren();
      if (!auth) {
        say(
          'Welcome home, Floyd!',
          'This is just the preview, so signing in works on your live site.',
        );
        button('Got it', true, close).focus();
        return;
      }
      const asks = [
          ['Quick question first!', 'What\u2019s your favorite drink?'],
          ['And one more!', 'What was your old Clash of Clans username?'],
        ],
        given = [];
      const ask = () => {
        acts.replaceChildren();
        say(...asks[given.length]);
        const input = mk('input');
        input.placeholder = 'Your answer';
        input.autocomplete = 'off';
        input.maxLength = 60;
        input.setAttribute('aria-label', asks[given.length][1]);
        acts.append(input);
        const go = button(given.length ? 'Check my answers' : 'Next', true, async () => {
          const v = input.value.trim();
          if (!v) return input.focus();
          status.textContent = '';
          given.push(v);
          if (given.length < asks.length) return ask();
          go.disabled = true;
          status.textContent = 'Checking\u2026';
          const result = await auth.checkAnswers(given[0], given[1]);
          status.textContent = '';
          if (result === 'ok') return askEmail();
          given.length = 0;
          ask();
          mood('think');
          status.textContent =
            result === 'wait'
              ? 'Too many guesses. Please try again in about 10 minutes.'
              : result === 'no'
                ? 'Hmm, that\u2019s not what I remember. Let\u2019s start again.'
                : 'I could not check that. Please try again.';
        });
        input.onkeydown = (e) => {
          if (e.key === 'Enter') go.click();
        };
        input.focus();
      };
      ask();
    }

    function askEmail() {
      mood('happy');
      acts.replaceChildren();
      say(
        'Welcome home, Floyd!',
        'Type your email and I\u2019ll send your sign\u2011in link. Keep your 2FA code nearby.',
      );
      const input = mk('input');
      input.type = 'email';
      input.placeholder = 'Your email';
      input.autocomplete = 'email';
      input.setAttribute('aria-label', 'Your email');
      acts.append(input);
      const go = button('Send my link', true, async () => {
        if (!input.value.trim()) return input.focus();
        go.disabled = true;
        status.textContent = 'Sending\u2026';
        const ok = await auth.sendLink(input.value.trim());
        go.disabled = false;
        mood(ok ? 'love' : 'wow');
        status.textContent = ok
          ? 'Sent! Open the link in your email.'
          : 'Hmm, that did not work. Check the email and try again.';
      });
      /* the braces matter: without them this returns false for every other key, and the browser blocks typing */
      input.onkeydown = (e) => {
        if (e.key === 'Enter') go.click();
      };
      input.focus();
    }
  }

  document.addEventListener('click', (e) => {
    const pill = e.target.closest('#about .apill');
    if (pill && /stardew/i.test(pill.textContent) && !document.body.classList.contains('editing'))
      open();
  });
  /* spare key: add ?login to the site address, in case the Stardew Valley text is ever removed */
  if (new URLSearchParams(location.search).has('login')) addEventListener('load', open);
})();
