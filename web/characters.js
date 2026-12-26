/* ---------- characters ---------- */
const HEAD = [
  '....hhhhhhh.....',
  '..hhHHHhhhhhh...',
  '.hhHHhhhhhhhhh..',
  '.hHhhhhhhhhhhhh.',
  'hhhhhhhhhhhhhhh.',
  'hhhhhhshhhshhhh.',
  'hhhhsssssssssh..',
  'hhhssssesssess..',
  'hhSssssesssess..',
  '.hSsssssssssss..',
  '.hSssccsssssccs.',
  '..Sssssssmmss...',
  '...SSsssssss....',
  '.....SSSSSS.....',
];
const OLD_HEAD = [
  '................',
  '.....hhhhhh.....',
  '...hhsssssshh...',
  '..hhsssssssss...',
  '.hhsssssssssss..',
  '.hhsssssssssss..',
  '.hhssssgggsggg..',
  '.hhsssggeggegg..',
  '.hSssssgggsggg..',
  '.hSssssssssssss.',
  '.hSsssshhhhhhs..',
  '..Sssssshhhhs...',
  '...SSsssssss....',
  '.....SSSSSS.....',
];
function head(x, y, o) {
  const look = o.look || (o.hair === undefined && LOOK);
  if (look) return lookHead(x, y, { ...o, look });
  const bl = (o.T * 0.37 + (o.seed || 0)) % 1 < 0.045 || o.sleep,
    h = o.hair ?? 0.9,
    m = { h: [h], H: [h + 1.1], s: [2, 2], S: [1.2, 2], e: bl ? [1.2, 2] : [0], c: [2.2, 1], m: [1, 1], g: [0.6] };
  const s = o.old ? OLD_HEAD : HEAD;
  spr(s, x - 8, y, m);
  if (o.bun) {
    disc(x - 6, y - 1, 4, h);
    px(x - 7, y - 3, h + 1);
  }
}
// Goes back and forth between a and b at v pixels per second. With T + something it's ahead, and turns around first.
function patrol(T, a, b, v) {
  const span = b - a;
  const q = (((T * v) % (2 * span)) + 2 * span) % (2 * span);
  return q < span ? { x: Math.round(a + q), d: 1 } : { x: Math.round(b - (q - span)), d: -1 };
}

/* o: x,y feet · d direction · pose stand|walk|sit · hold cup|book|lolly|umb|taco|flowers|up · hands, legs: free positions · gear(x, by, hy): what they carry · height: how far the arms stretch when raised */
function guy(o) {
  if (LOOK && o.hair === undefined && !o.look) o = dressed(o); // it's you
  if (o.look) return inSkin(o.look, () => paintGuy(o));
  paintGuy(o);
}
function paintGuy(o) {
  flip = o.d < 0 ? o.x : null;
  const T = o.T,
    x = o.x,
    y = o.y,
    tv = o.tv ?? 2,
    tk = o.tk ?? 3,
    walk = o.pose == 'walk',
    sit = o.pose == 'sit',
    bob = walk ? Math.round(Math.abs(Math.sin(T * 6))) : Math.round(0.5 + 0.5 * Math.sin(T * 1.8)),
    leg = o.leg ?? 1.7,
    lh = o.tall ? 17 : 10,
    bh = o.tall ? 18 : 12;
  const hip = sit ? y : y - lh,
    by = hip - bh + (walk ? -bob : 0),
    hy = by - 13 + (walk ? 0 : bob && !sit ? 1 : 0);
  cut(() => {
    if (o.hold == 'umb') {
      const ux = x + 7,
        uy = hy - 14 - (o.lift || 0);
      line(ux, uy + 4, ux, by + 7, 1.2);
      for (let i = -17; i <= 17; i++) {
        const t = Math.round(11 - Math.sqrt(1 - (i / 18) ** 2) * 11);
        for (let j = t; j < 11 - ((i + 17) % 7 < 1 || (i + 17) % 7 > 5 ? 0 : 2) + 1; j++)
          px(ux + i, uy + j, i < -6 ? 2.6 : i < 6 ? 2 : 1.2, 1);
      }
      px(ux, uy - 2, 1);
    }
    if (o.legs) {
      // free legs: where each foot goes, counted from the hip
      o.legs.forEach(([a, b], i) => {
        for (let q = 0; q < 2; q++) line(x + (i ? 1 : -4), hip + q, x + a, hip + b + q, leg - (i ? 0 : 0.6), 0, 4);
        rect(x + a - 1, hip + b, 6, 3, i ? 4.5 : 3.6);
      });
    } else if (sit) {
      const sw = o.swing ? Math.sin(T * 3) * 2 : 0;
      rect(x - 4, hip - 4, 12, 5, leg);
      rect(x + 5, hip - 1, 4, 8, leg - 0.4);
      rect(x + 2, hip - 1, 3, 8, leg - 0.7);
      rect(x + 5 + sw, hip + 6, 6, 3, 4.4);
      rect(x + 1 - sw, hip + 6, 5, 3, 3.6);
    } else {
      const s = walk ? Math.round(Math.sin(T * 6) * 4) : 0;
      // the foot moving forward is lifted; the other one stays on the floor
      const c = walk ? Math.cos(T * 6) : 0,
        a = Math.round(Math.max(0, -c) * 3),
        b = Math.round(Math.max(0, c) * 3);
      rect(x - 4 - s * 0.6, hip, 4, lh - 2 - a, leg - 0.6);
      rect(x - 4 - s, y - 3 - a, 6, 3, o.shoe ?? 3.6);
      rect(x + 1 + s * 0.6, hip, 4, lh - 2 - b, leg);
      rect(x + 1 + s, y - 3 - b, 6, 3, o.shoe ?? 4.5);
    }
    rect(x - 5, by, 11, bh, (i, j) => tv - (i < 2 ? 0.8 : 0) - (j > bh - 2 ? 0.7 : 0), tk);
    px(x - 5, by, -9);
    px(x + 5, by, -9);
    o.under?.(x, by, hy);
    if (o.coat) {
      rect(x - 6, by + 3, 13, bh + 4, (i, j) => (i < 3 ? 3.6 : i == 8 ? 3.2 : 5));
      rect(x + 1, by, 4, 6, 2.4);
      rect(x + 2, by + 1, 1, 5, 1.5, 1);
      rect(x - 3, by + bh - 2, 4, 1, 3);
    }
    if (o.scarf) {
      rect(x - 5, by - 1, 11, 3, 2, 1);
      rect(x - 6, by + 2, 3, 6, 1.6, 1);
    }
    head(x, hy, o);
  });
  cut(
    () => {
      const av = o.coat ? 4.6 : o.sleeve ? o.sleeve[0] : tv + 0.35,
        ak = o.coat ? 0 : o.sleeve ? o.sleeve[1] : tk;
      const arm = (ax, ay) => {
        line(x - 1, by + 3, ax, ay, av, ak, 3);
        line(x - 1, by + 4, ax, ay + 1, av, ak, 3);
        rect(ax + 1, ay, 3, 3, 2.2, 2);
      };
      if (o.hands) {
        // free hands: where each one goes, counted from the shoulders
        for (const [a, b] of o.hands) arm(x + Math.round(a), by + Math.round(b));
      } else if (o.reach) {
        const w = Math.round(Math.sin(T * 2.2));
        arm(x + 9, by + 4 + w);
      } else if (o.hold == 'cup') {
        arm(x + 5, by + 5);
        rect(x + 7, by + 1, 6, 6, 5);
        px(x + 13, by + 3, 4);
        px(x + 13, by + 4, 4);
      } else if (o.hold == 'book') {
        // open book: two pages, and every few seconds one of them turns
        const turn = (T % 5) / 0.5;
        arm(x + 5, by + 6);
        for (let i = 0; i < 9; i++) {
          rect(x + 8 + i, by + 7 - Math.abs(i - 4) * 0.5, 1, 3, 2, 1);
          rect(x + 8 + i, by - 1 - Math.abs(i - 4) * 0.5, 1, 8, i == 4 ? 3 : 5);
        }
        if (turn < 1) rect(x + 15 - turn * 7, by - 5 + Math.abs(turn - 0.5) * 4, 2, 9, 4);
      } else if (o.hold == 'lolly') {
        const u = Math.sin(T * 1.4) > 0.2 ? -3 : 0;
        arm(x + 5, by + 5 + u);
        line(x + 8, by - 3 + u, x + 8, by + 5 + u, 5);
        disc(x + 8, by - 5 + u, 3, (i, j) => ((i + j) % 3 == 0 ? 3 : 2), 1);
      } else if (o.hold == 'umb') arm(x + 5, by + 6);
      else if (o.hold == 'flowers') {
        arm(x + 5, by + 5);
        rect(x + 7, by + 2, 3, 6, 1.6, 4);
        for (const [a, b] of [
          [5, -1],
          [9, -2],
          [12, 0],
          [7, -4],
          [11, -4],
        ])
          disc(x + a, by + b, 2, (i, j) => (i || j ? 2 : 3), 1);
      } else if (o.hold == 'up') {
        // both arms up, on each side of the head
        const w = Math.round(Math.sin(T * 2));
        for (const [side, up] of [
          [1, w],
          [-1, -w],
        ]) {
          const hand = x + side * 11 - 1;
          line(x + side * 4 - 1, by + 2, hand, by - 7 + up - (o.height || 0), av, ak, 3);
          line(x + side * 4 - 1, by + 3, hand, by - 6 + up - (o.height || 0), av, ak, 3);
          rect(hand, by - 10 + up - (o.height || 0), 3, 3, 2.2, 2);
        }
      } else if (o.hold == 'taco') {
        const u = Math.sin(T * 1.6) > 0.1 ? -3 : 0;
        arm(x + 5, by + 4 + u);
        disc(x + 10, by + 3 + u, 4, (i, j) => (j < 0 ? 2.8 : 2), 3, 0.7);
        rect(x + 7, by + u, 7, 1, 2, 1);
      } else if (o.side) {
        // both arms hanging at the sides
        const s = walk ? Math.round(Math.sin(T * 6) * 3) : 0;
        for (const [q, m] of [
          [-8, -s],
          [6, s],
        ]) {
          line(x + q, by + 2, x + q + m, by + 8, av - (q < 0 ? 0.7 : 0), ak, 3);
          rect(x + q + m, by + 9, 3, 3, 2.2, 2);
        }
      } else if (walk) {
        const s = Math.round(Math.sin(T * 6) * 3);
        arm(x - 1 - s, by + 8);
      } else arm(x - 1, by + 8);
    },
    o.hold == 'cup' ? 0 : 0.6,
  );
  if (o.gear) cut(() => o.gear(x, by, hy)); // whatever they carry, drawn on their side
  if (o.hold == 'cup')
    for (let i = 0; i < 5; i++) px(x + 9 + Math.sin(T * 2 + i) * 1.4, by - 2 - i * 2 - ((T * 3) % 2), 4.6 - i * 0.3);
  flip = null;
}
