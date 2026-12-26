/* Small setup steps: the page title, your email and GitHub links, the chat rules, the guest button,
   and the greeting that changes language when you click it. */
(function () {
  document.title = SITE.name;
  document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
    a.href = 'mailto:' + SITE.email;
    if (a.textContent.includes('@')) a.textContent = SITE.email;
  });
  document
    .querySelectorAll('a[href*="github.com/"]')
    .forEach((a) => (a.href = 'https://github.com/' + SITE.github));
  const box = document.getElementById('chatbox');
  if (box) {
    const d = document.createElement('details');
    d.id = 'rulesbox';
    d.innerHTML = '<summary>Chat rules</summary>';
    const ul = document.createElement('ul');
    SITE.chatRules.forEach((r) => {
      const li = document.createElement('li');
      li.textContent = r;
      ul.append(li);
    });
    d.append(ul);
    box.querySelector('header').after(d);
    const g = document.createElement('button');
    g.textContent = 'Continue as guest';
    g.id = 'guestbtn';
    g.onclick = () => {
      document.getElementById('nm').value = 'Guest';
      box.querySelector('#nameask div button').click();
    };
    box.querySelector('#nameask').append(g);
    const nl = box.querySelector('#nameask label');
    if (nl) nl.textContent = 'What is your name? By continuing you agree to the chat rules.';
  }
})();

/* click the greeting to change its language */
(function () {
  const b = document.getElementById('greet');
  if (!b) return;
  const HI = [
    ['Hello', 'en'],
    ['Kumusta', 'fil'],
    ['Hola', 'es'],
    ['Bonjour', 'fr'],
    ['Ciao', 'it'],
    ['Hallo', 'de'],
    ['Olá', 'pt'],
    ['こんにちは', 'ja'],
    ['안녕', 'ko'],
    ['你好', 'zh'],
    ['नमस्ते', 'hi'],
  ];
  let i = 0;
  b.onclick = () => {
    i = (i + 1) % HI.length;
    b.textContent = HI[i][0];
    b.lang = HI[i][1];
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches)
      b.animate(
        [
          { opacity: 0, translate: '0 .25em' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 300, easing: 'ease-out' },
      );
  };
})();
