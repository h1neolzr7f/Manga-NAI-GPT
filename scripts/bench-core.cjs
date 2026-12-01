#!/usr/bin/env node
'use strict';
/**
 * Reproducible core engine benchmark for Manga-NAI-GPT (zero external APIs):
 *  1. CJK Kinsoku line-breaking engine (js/ui/util/cjk-break.js)
 *  2. Manga panel reading-order solver (js/ai/balloon-layout-core.js)
 *  3. High-res 1024x1448 comic page artwork energy map computation
 *  4. Face-avoidant, non-overlapping multi-balloon placement solver
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { performance } = require('perf_hooks');

const root = path.resolve(__dirname, '..');

// Load CjkBreak
const ctx = {};
vm.createContext(ctx);
vm.runInContext(
  fs.readFileSync(path.join(root, 'js/ui/util/cjk-break.js'), 'utf8') + ';this.CjkBreak=CjkBreak;',
  ctx,
);
const { breakLines } = ctx.CjkBreak;

// Load BalloonLayoutCore
require(path.join(root, 'js/ai/balloon-layout-core.js'));
const B = globalThis.BalloonLayoutCore;

// 1. CJK line breaking
const dialogues = [
  '「明天放学后在天台见，别忘了带伞……」',
  '你说什么？！真的假的……我以为早就结束了！',
  '雨停了，云缝里透出一点橘色的光，我们回家吧。',
  '这是……小猫？怎么淋得湿漉漉的。',
];
for (let i = 0; i < 200; i++) breakLines(dialogues[i % dialogues.length], 6);
let t0 = performance.now();
const cjkIters = 10000;
for (let i = 0; i < cjkIters; i++) {
  breakLines(dialogues[i % dialogues.length], 4 + (i % 6));
}
const cjkMs = performance.now() - t0;

// 2. Reading-order solver
const asymmetricPanels = [
  { x: 0, y: 0, w: 320, h: 280 },
  { x: 0, y: 295, w: 320, h: 280 },
  { x: 340, y: 0, w: 340, h: 575 },
  { x: 0, y: 595, w: 680, h: 260 },
  { x: 0, y: 875, w: 330, h: 320 },
  { x: 350, y: 875, w: 330, h: 320 },
];
for (let i = 0; i < 200; i++) B.readingOrder(asymmetricPanels, 'rtl');
t0 = performance.now();
const orderIters = 10000;
for (let i = 0; i < orderIters; i++) {
  B.readingOrder(asymmetricPanels, i % 2 === 0 ? 'rtl' : 'ltr');
}
const orderMs = performance.now() - t0;

// 3. Full comic page energy map (1024x1448 RGBA)
const W = 1024;
const H = 1448;
const px = new Uint8ClampedArray(W * H * 4);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const idx = (y * W + x) * 4;
    const v = x < W / 2 ? (((x ^ y) & 15) * 16) : 245;
    px[idx] = v;
    px[idx + 1] = v;
    px[idx + 2] = v;
    px[idx + 3] = 255;
  }
}
const warmupMap = B.energyMap(px, W, H, 16);
t0 = performance.now();
const emIters = 20;
let energy;
for (let i = 0; i < emIters; i++) {
  energy = B.energyMap(px, W, H, 16);
}
const emMs = performance.now() - t0;

// 4. Multi-balloon face-avoidant placement
const panel = { x: 0, y: 0, w: 680, h: 575 };
const faces = [[420, 80, 560, 230], [120, 260, 240, 390]];
const balloons = [{ w: 120, h: 180 }, { w: 110, h: 150 }, { w: 100, h: 130 }];
B.place(panel, balloons, { faces, energy: warmupMap, dir: 'rtl' });
t0 = performance.now();
const placeIters = 200;
for (let i = 0; i < placeIters; i++) {
  B.place(panel, balloons, { faces, energy, dir: 'rtl' });
}
const placeMs = performance.now() - t0;

console.log(JSON.stringify({
  runtime: `Node.js ${process.version} (${process.platform}/${process.arch})`,
  cjk_kinsoku_break: {
    iterations: cjkIters,
    avg_us: +((cjkMs * 1000) / cjkIters).toFixed(2),
    ops_per_sec: Math.round((cjkIters / cjkMs) * 1000),
  },
  panel_reading_order: {
    panels_per_page: asymmetricPanels.length,
    iterations: orderIters,
    avg_us: +((orderMs * 1000) / orderIters).toFixed(2),
    ops_per_sec: Math.round((orderIters / orderMs) * 1000),
  },
  artwork_energy_map_1024x1448: {
    iterations: emIters,
    avg_ms: +(emMs / emIters).toFixed(2),
  },
  multi_balloon_placement: {
    balloons: balloons.length,
    faces: faces.length,
    iterations: placeIters,
    avg_ms: +(placeMs / placeIters).toFixed(2),
    pages_per_sec: Math.round((placeIters / placeMs) * 1000),
  },
}, null, 2));
