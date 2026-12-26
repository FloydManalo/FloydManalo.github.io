/* Moves the robot's speech bubble to its other side near the right edge of the screen, so it is never cut off. */
addEventListener(
  'pointermove',
  (e) => (document.getElementById('pal').dataset.flip = e.clientX > innerWidth - 360),
);
