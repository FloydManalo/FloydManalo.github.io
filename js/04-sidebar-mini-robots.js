/* The small robots at the bottom of the sidebar. They wander, hop when you point at them,
   and never stand on top of each other. */
(function () {
  const side = document.querySelector('aside'),
    yard = document.createElement('div');
  yard.id = 'yard';
  side.insertBefore(yard, side.querySelector('.foot'));
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    bots = [],
    GAP = 38;
  const free = (x, self) =>
    x >= 0 &&
    x <= yard.clientWidth - 34 &&
    bots.every((o) => o === self || Math.abs(o.x - x) >= GAP);
  function add() {
    const spots = [];
    for (let x = 0; x <= yard.clientWidth - 34; x += 2) if (free(x)) spots.push(x);
    if (!spots.length) return;
    const el = document.createElement('div');
    el.className = 'bot';
    el.innerHTML = '<b><i></i><i></i></b>';
    yard.append(el);
    const bot = {
      el,
      x: spots[(Math.random() * spots.length) | 0],
      dir: Math.random() < 0.5 ? -1 : 1,
    };
    bots.push(bot);
    el.style.transform = `translateX(${bot.x}px)`;
    el.onpointerenter = () => hop(bot, 34);
    if (!calm) {
      el.firstChild.animate([{ scale: 0 }, { scale: 1 }], 300);
      wander(bot);
    }
  }
  function remove() {
    const bot = bots.splice((Math.random() * bots.length) | 0, 1)[0];
    clearTimeout(bot.timer);
    bot.el.animate([{ opacity: 1 }, { opacity: 0 }], 300).onfinish = () => bot.el.remove();
  }
  function hop(bot, high) {
    if (calm || bot.busy) return;
    bot.busy = true;
    const from = bot.x;
    if (!free(bot.x + bot.dir * 20, bot)) bot.dir = -bot.dir;
    if (free(bot.x + bot.dir * 20, bot)) bot.x += bot.dir * 20;
    const time = { duration: 520, easing: 'ease-in-out' };
    bot.el.animate(
      [
        { transform: `translate(${from}px,0)` },
        { transform: `translate(${(from + bot.x) / 2}px,-${high}px)`, offset: 0.45 },
        { transform: `translate(${bot.x}px,0)`, offset: 0.8 },
        { transform: `translate(${bot.x}px,0)` },
      ],
      time,
    );
    bot.el.style.transform = `translateX(${bot.x}px)`;
    bot.el.firstChild.animate(
      [
        { transform: 'scale(1.15,.85)' },
        { transform: 'scale(.88,1.14)', offset: 0.3 },
        { transform: 'scale(1)', offset: 0.7 },
        { transform: 'scale(1.25,.72)', offset: 0.82 },
        { transform: 'scale(1)' },
      ],
      time,
    ).onfinish = () => (bot.busy = false);
  }
  function wander(bot) {
    hop(bot, 10 + Math.random() * 14);
    bot.timer = setTimeout(() => wander(bot), 600 + Math.random() * 1400);
  }
  add();
  add();
  add();
  /* at random times one robot leaves or comes back: never more than 3, never fewer than 1 */
  if (!calm)
    (function shuffle() {
      setTimeout(
        () => {
          if (bots.length > 1 && (bots.length >= 3 || Math.random() < 0.5)) remove();
          else add();
          shuffle();
        },
        3000 + Math.random() * 7000,
      );
    })();
  addEventListener('pointermove', (e) => {
    document.getElementById('pal').style.opacity = e.target.closest('aside,.btns,a,button') ? 0 : 1;
  });
})();
