/* The Community Chat window: opening and closing it, placing it on the screen, and asking for a name first.
   The messages themselves are handled in 05. */
(function () {
  const at = pages.findIndex((p) => p[0] === 'community');
  if (at > -1) pages.splice(at, 1);
  const sec = document.getElementById('community'),
    log = document.getElementById('log'),
    send = document.getElementById('send'),
    link = document.querySelector('aside a.chat'),
    who = document.getElementById('who');
  const ov = document.createElement('div');
  ov.id = 'chatov';
  ov.innerHTML =
    '<div id="chatbox" role="dialog" aria-label="Community chat"><header><b>Community Chat</b><button aria-label="Close chat">\u00d7</button></header><div id="nameask"><label for="nm">What is your name?</label><div><input id="nm" maxlength="30" placeholder="Your name"><button>Next \u21b5</button></div></div></div>';
  document.body.append(ov);
  const box = ov.firstChild,
    ask = box.querySelector('#nameask');
  box.querySelector('header').after(log);
  box.append(send);
  sec.remove();
  const setName = (n) => {
    who.value = n;
    who.hidden = true;
    ask.hidden = true;
    send.hidden = false;
  };
  let saved;
  try {
    saved = localStorage.getItem('chatname');
  } catch (e) {}
  if (saved) setName(saved);
  else send.hidden = true;
  const nm = document.getElementById('nm'),
    done = () => {
      const n = nm.value.trim();
      if (!n) return;
      if (!isClean(n)) {
        nm.setCustomValidity('Please choose a clean name.');
        nm.reportValidity();
        nm.setCustomValidity('');
        return;
      }
      try {
        localStorage.setItem('chatname', n);
      } catch (e) {}
      setName(n);
      document.getElementById('msg').focus();
    };
  nm.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) done();
  };
  ask.querySelector('button').onclick = done;
  function open() {
    /* next to the sidebar and centered from top to bottom, so it grows evenly both ways as messages come in
       (phones and tablets keep it at the bottom, see styles.css) */
    box.style.cssText = '';
    if (innerWidth > 1024) {
      const a = document.querySelector('aside').getBoundingClientRect();
      Object.assign(box.style, {
        left: Math.max(16, a.right + 14) + 'px',
        top: '0',
        bottom: '0',
        height: 'fit-content',
        margin: 'auto 0',
        maxHeight: Math.min(640, innerHeight - 48) + 'px',
        transformOrigin: '0 50%',
      });
    }
    ov.classList.add('open');
    log.scrollTop = log.scrollHeight;
    setTimeout(() => (saved || who.value ? document.getElementById('msg') : nm).focus(), 250);
  }
  const close = () => ov.classList.remove('open');
  link.href = '#';
  link.onclick = (e) => {
    e.preventDefault();
    open();
  };
  ov.onclick = (e) => {
    if (e.target === ov) close();
  };
  box.querySelector('header button').onclick = close;
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
})();
