// What makes the page look like an app: the drawing reaches the top of the screen and each plan in the list has you doing it.

(() => {
  /* ---------- behind the clock and the battery ---------- */
  const ROWS = 48;
  const above = document.createElement('canvas');
  above.id = 'above';
  above.width = W;
  above.height = ROWS;
  above.setAttribute('aria-hidden', 'true');
  $('side').prepend(above);
  const pen = above.getContext('2d');
  const paintScene = paint;
  // The pattern of dots repeats every 8 rows, so the first 8 rows of the scene continue upward without a seam
  paint = () => {
    paintScene();
    for (let y = 0; y < ROWS; y += 8) pen.drawImage($('c'), 0, 0, W, 8, 0, y, W, 8);
    // darker at the very top, so the clock can be read, and as dark as the drawing's own shade where they meet
    pen.fillStyle = getComputedStyle(document.body).getPropertyValue('--ink');
    for (let y = 0; y < ROWS; y++) {
      pen.globalAlpha = mix(0.6, 0.28, y / ROWS);
      pen.fillRect(0, y, W, 1);
    }
    pen.globalAlpha = 1;
  };

  const cover = document.createElement('div');
  cover.id = 'cover';
  document.body.append(cover);
  addEventListener('scroll', () => document.body.classList.toggle('scrolled', scrollY > $('card').clientHeight - 40), {
    passive: true,
  });

  /* ---------- the list ---------- */
  const drawings = new Map();
  function drawingOfPlan(e) {
    const key = e.recipe?.id || e.drawing;
    if (!drawings.has(key)) drawings.set(key, lock.picture({ id: 'event', event: e }, 3, { color: true, wide: 60 }));
    return drawings.get(key);
  }
  addEventListener('look', () => drawings.clear(), { capture: true }); // you changed clothes
  addEventListener('plans', () => {
    [...$('list').children].forEach((li, i) => {
      const e = data.events[i];
      const img = new Image();
      img.alt = '';
      img.src = `data:image/png;base64,${drawingOfPlan(e)}`;
      li.firstChild.prepend(img);
      li.firstChild.classList.toggle('past', !trying && !tomorrow && !e.all_day && endOf(e) < realHour() && e !== selected);
    });
  });
})();
