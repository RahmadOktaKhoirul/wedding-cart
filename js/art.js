/*
 * Seberang Cerita Kita — original, provisional pixel art.
 * Classic browser script. No imports, libraries, downloads, or external images.
 * Every primitive is a filled rectangle on an integer pixel grid. Generated
 * canvases are only used to cache our own drawings and to export PNG assets.
 *
 * Anchors: backgrounds (0,0); people/cats (center, feet); portraits (top,left);
 * bus/sign/props (except heart/hole) follow their explicit contract anchors.
 * time is elapsed seconds, distance is world pixels, scales are nearest-
 * neighbour. No scene contains story text; the sign only uses DERMAGA / FINIS.
 */
(function (global) {
  'use strict';

  const palette = Object.freeze({
    forest: '#2F493A',
    forestDeep: '#213A2D',
    ink: '#29382D',
    paper: '#FFFCF3',
    cream: '#EFE1C4',
    sage: '#DCE5D4',
    rose: '#C77974',
    roseSoft: '#F0D8D0',
    roseDark: '#713D38',
    tataBlue: '#537D9C',
    tataBlueLight: '#8AAEBB',
    tataBlueDark: '#365B72',
    skin: '#DDA47E',
    skinLight: '#F1C29B',
    skinShade: '#B87D64',
    blush: '#D38D7C',
    hair: '#302F31',
    hairLight: '#564743',
    roseLight: '#E4A69D',
    roseShade: '#A35F5D',
    trousers: '#E6D5B3',
    trousersShade: '#B8A68C',
    backpack: '#815F49',
    backpackDark: '#583F33',
    backpackLight: '#AE815C',
    boku: '#F5F5F5',
    bokuLight: '#FFFFFF',
    bokuShade: '#D5D5D5',
    bokuEar: '#D0D0D0',
    bokuOutline: '#777777',
    catDot: '#252525',
    catOutline: '#333333',
    catEye: '#222222',
    catNose: '#555555',
    catShadow: '#B5B5B5',
    momo: '#999999',
    momoShade: '#666666',
    momoLight: '#D0D0D0',
    momoEar: '#777777',
    gold: '#D6A64D',
    goldLight: '#F3D99D',
    leafDark: '#34523E',
    leaf: '#50734B',
    leafLight: '#77925B',
    leafSun: '#A3B477',
    grass: '#A8B884',
    grassShade: '#819467',
    grassSun: '#C3C99A',
    sky: '#BED8D1',
    skyLight: '#DCE6D2',
    skyWarm: '#F0E3C3',
    cloud: '#F8F1DC',
    cloudShade: '#D8DED0',
    hillFar: '#A3B9A4',
    hill: '#879E7C',
    water: '#6E9F9E',
    waterDeep: '#4F8388',
    waterLight: '#A3C1B6',
    foam: '#E7EED8',
    roof: '#B4785D',
    roofDark: '#815344',
    roofLight: '#D39A74',
    roofMoss: '#7E8A63',
    plaster: '#EFDFC1',
    plasterShade: '#D2BC9D',
    wood: '#AC8260',
    woodLight: '#D0A57B',
    woodDark: '#735542',
    road: '#D6C2A0',
    roadLight: '#E8D5B4',
    roadShade: '#B09C80',
    stone: '#939B88',
    stoneDark: '#677365',
    glass: '#91B1AD',
    glassLight: '#D4E1D3',
    windowDark: '#3F5F59',
    clay: '#BD8062',
    clayLight: '#DFA17D',
    asphalt: '#778078',
    asphaltLight: '#92998A',
    asphaltDark: '#5B685F',
    eveningSky: '#D5A596',
    eveningLight: '#F0CCA4',
    eveningGrass: '#B8B083',
    shadow: '#D7D4C5'
  });

  const P = palette;
  const canvasCache = Object.create(null);
  const directions = ['down', 'up', 'left', 'right'];

  function finite(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function positive(value, fallback) {
    const n = finite(value, fallback);
    return n > 0 ? n : fallback;
  }

  function rect(ctx, x, y, w, h, color) {
    x = Math.round(x);
    y = Math.round(y);
    w = Math.round(w);
    h = Math.round(h);
    if (w <= 0 || h <= 0) return;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function blocks(ctx, color, list) {
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      rect(ctx, a[0], a[1], a[2], a[3], color);
    }
  }

  // Scanline polygon: staircase edges, never canvas paths or antialiasing.
  function polygon(ctx, points, color) {
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i < points.length; i++) {
      lo = Math.min(lo, points[i][1]);
      hi = Math.max(hi, points[i][1]);
    }
    for (let y = Math.floor(lo); y < Math.ceil(hi); y++) {
      const scan = y + 0.5;
      const hits = [];
      for (let i = 0; i < points.length; i++) {
        const a = points[i];
        const b = points[(i + 1) % points.length];
        if ((a[1] <= scan && b[1] > scan) || (b[1] <= scan && a[1] > scan)) {
          hits.push(a[0] + ((scan - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
        }
      }
      hits.sort(function (a, b) { return a - b; });
      for (let i = 0; i + 1 < hits.length; i += 2) {
        const left = Math.ceil(hits[i] - 0.5);
        const right = Math.ceil(hits[i + 1] - 0.5);
        rect(ctx, left, y, right - left, 1, color);
      }
    }
  }

  function oval(ctx, cx, cy, rx, ry, color) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    rx = Math.max(1, Math.round(rx));
    ry = Math.max(1, Math.round(ry));
    for (let dy = -ry; dy <= ry; dy++) {
      const span = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry))));
      rect(ctx, cx - span, cy + dy, span * 2 + 1, 1, color);
    }
  }

  function line(ctx, x0, y0, x1, y1, width, color) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    width = Math.max(1, Math.round(width));
    const dx = Math.abs(x1 - x0);
    const sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0);
    const sy = y0 < y1 ? 1 : -1;
    let error = dx + dy;
    for (;;) {
      rect(ctx, x0, y0, width, width, color);
      if (x0 === x1 && y0 === y1) break;
      const twice = error * 2;
      if (twice >= dy) { error += dy; x0 += sx; }
      if (twice <= dx) { error += dx; y0 += sy; }
    }
  }

  function random(seed) {
    let state = seed >>> 0;
    return function () {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function canvasFor(ctx, width, height) {
    const doc = ctx && ctx.canvas && ctx.canvas.ownerDocument || global.document;
    let canvas = null;
    if (doc && typeof doc.createElement === 'function') {
      canvas = doc.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
    } else if (typeof global.OffscreenCanvas === 'function') {
      canvas = new global.OffscreenCanvas(width, height);
    }
    if (canvas) {
      const c = canvas.getContext('2d');
      if (c) {
        c.imageSmoothingEnabled = false;
        return canvas;
      }
    }
    return null;
  }

  function drawLocal(ctx, x, y, w, h, scale, anchor, painter, mirror) {
    const s = positive(scale, 1);
    const tw = Math.max(1, Math.round(w * s));
    const th = Math.max(1, Math.round(h * s));
    const left = anchor === 'top-left' ? Math.round(x) : Math.round(x - tw / 2);
    const top = anchor === 'center' ? Math.round(y - th / 2) :
      anchor === 'top-left' ? Math.round(y) : Math.round(y - th);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (s === 1 && !mirror) {
      ctx.translate(left, top);
      painter(ctx);
    } else if (Number.isInteger(s) && !mirror) {
      ctx.translate(left, top);
      ctx.scale(s, s);
      painter(ctx);
    } else {
      const source = canvasFor(ctx, w, h);
      if (source) {
        const c = source.getContext('2d');
        c.imageSmoothingEnabled = false;
        painter(c);
        if (mirror) {
          ctx.translate(left + tw, top);
          ctx.scale(-1, 1);
        } else {
          ctx.translate(left, top);
        }
        ctx.drawImage(source, 0, 0, w, h, 0, 0, tw, th);
      } else {
        // Browser exports always have a canvas. This fallback also permits a
        // lightweight recording context in syntax/API tests without a DOM.
        ctx.translate(left + (mirror ? tw : 0), top);
        if (mirror) ctx.scale(-1, 1);
        ctx.scale(tw / w, th / h);
        painter(ctx);
      }
    }
    ctx.restore();
  }

  function layer(ctx, name, w, h, painter) {
    if (!canvasCache[name]) {
      const source = canvasFor(ctx, w, h);
      if (source) {
        painter(source.getContext('2d'));
        canvasCache[name] = source;
      } else {
        painter(ctx);
        return;
      }
    }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(canvasCache[name], 0, 0);
  }

  function unitDirection(value) {
    return directions.indexOf(value) >= 0 ? value : 'down';
  }

  function frame(value) {
    return ((Math.floor(finite(value, 0)) % 4) + 4) % 4;
  }

  function cloud(ctx, x, y, scale, shade, light) {
    const s = Math.max(1, Math.round(positive(scale, 1)));
    const c = shade || P.cloudShade;
    const l = light || P.cloud;
    rect(ctx, x + 12 * s, y + 3 * s, 45 * s, 12 * s, c);
    rect(ctx, x + 22 * s, y, 22 * s, 9 * s, l);
    rect(ctx, x + 9 * s, y + 5 * s, 51 * s, 9 * s, l);
    rect(ctx, x + 3 * s, y + 9 * s, 68 * s, 7 * s, l);
    rect(ctx, x, y + 12 * s, 78 * s, 5 * s, l);
    rect(ctx, x + 12 * s, y + 17 * s, 55 * s, 2 * s, c);
    rect(ctx, x + 25 * s, y + 19 * s, 32 * s, 1 * s, c);
    rect(ctx, x + 31 * s, y + 1 * s, 13 * s, 2 * s, P.paper);
  }

  function hill(ctx, x, y, width, height, color, rim) {
    polygon(ctx, [
      [x, y + height], [x, y + height * 0.78],
      [x + width * 0.12, y + height * 0.48],
      [x + width * 0.29, y + height * 0.15],
      [x + width * 0.45, y],
      [x + width * 0.58, y + height * 0.08],
      [x + width * 0.76, y + height * 0.37],
      [x + width * 0.91, y + height * 0.66],
      [x + width, y + height], [x, y + height + 18]
    ], color);
    if (rim) {
      rect(ctx, x + width * 0.35, y + 2, width * 0.17, 2, rim);
      rect(ctx, x + width * 0.25, y + height * 0.24, width * 0.1, 2, rim);
    }
  }

  function bush(ctx, x, y, w, h, warm) {
    const dark = warm ? '#626D4B' : P.leafDark;
    const middle = warm ? '#899062' : P.leaf;
    const light = warm ? '#ADA36F' : P.leafLight;
    rect(ctx, x + 4, y + h * 0.45, w - 8, h * 0.55, dark);
    oval(ctx, x + w * 0.27, y + h * 0.52, w * 0.23, h * 0.43, middle);
    oval(ctx, x + w * 0.53, y + h * 0.32, w * 0.26, h * 0.31, middle);
    oval(ctx, x + w * 0.76, y + h * 0.58, w * 0.21, h * 0.36, middle);
    blocks(ctx, light, [
      [x + w * 0.2, y + h * 0.23, w * 0.16, 2],
      [x + w * 0.45, y + h * 0.1, w * 0.19, 2],
      [x + w * 0.7, y + h * 0.36, w * 0.13, 2],
      [x + w * 0.35, y + h * 0.42, 4, 2]
    ]);
    blocks(ctx, dark, [
      [x + w * 0.12, y + h * 0.68, 6, 2],
      [x + w * 0.6, y + h * 0.76, 7, 2]
    ]);
  }

  function flower(ctx, x, y, color, center) {
    x = Math.round(x); y = Math.round(y);
    rect(ctx, x, y - 5, 1, 5, P.leafDark);
    rect(ctx, x - 3, y - 3, 3, 1, P.leaf);
    rect(ctx, x + 1, y - 4, 2, 1, P.leafLight);
    rect(ctx, x - 2, y - 8, 5, 3, color || P.roseLight);
    rect(ctx, x - 1, y - 9, 3, 5, color || P.roseLight);
    rect(ctx, x, y - 7, 1, 1, center || P.goldLight);
  }

  function flowerPatch(ctx, x, y, width, seed, evening) {
    const rng = random(seed);
    const colors = evening ? [P.goldLight, '#DEA088', '#F1D8AA'] : [P.roseLight, P.paper, '#D6A76F'];
    for (let i = 0; i < Math.floor(width / 12); i++) {
      const xx = x + Math.floor(rng() * width);
      const yy = y + Math.floor(rng() * 5);
      flower(ctx, xx, yy, colors[i % colors.length]);
      if (i % 2 === 0) {
        line(ctx, xx + 4, yy, xx + 4, yy - 4, 1, P.grassShade);
        line(ctx, xx + 4, yy - 1, xx + 6, yy - 3, 1, P.leafLight);
      }
    }
  }

  function leafSprig(ctx, x, y, dark, light) {
    line(ctx, x, y + 17, x + 5, y, 1, dark);
    polygon(ctx, [[x + 1, y + 12], [x - 7, y + 8], [x - 5, y + 5], [x + 3, y + 9]], dark);
    polygon(ctx, [[x + 3, y + 8], [x + 12, y + 4], [x + 10, y + 10], [x + 4, y + 12]], light);
    polygon(ctx, [[x + 4, y + 3], [x + 2, y - 3], [x + 8, y - 2], [x + 9, y + 2]], light);
    rect(ctx, x - 4, y + 7, 4, 1, light);
  }

  function stones(ctx, x, y, count, seed) {
    const rng = random(seed);
    for (let i = 0; i < count; i++) {
      const xx = x + Math.floor(rng() * 72);
      const yy = y + Math.floor(rng() * 8);
      const w = 3 + Math.floor(rng() * 4);
      rect(ctx, xx, yy, w, 2, P.stone);
      rect(ctx, xx + 1, yy - 1, Math.max(1, w - 2), 1, P.grassSun);
    }
  }

  function tree(ctx, cx, feet, scale, evening, seed) {
    const warm = evening === true;
    const dark = warm ? '#4B5840' : P.leafDark;
    const mid = warm ? '#77805A' : P.leaf;
    const light = warm ? '#A29B67' : P.leafLight;
    const sun = warm ? '#C2AD76' : P.leafSun;
    drawLocal(ctx, cx, feet, 88, 130, scale, 'bottom', function (c) {
      oval(c, 44, 126, 33, 3, warm ? '#969977' : '#8C9E78');
      rect(c, 37, 123, 18, 4, P.woodDark);
      rect(c, 40, 76, 12, 49, P.woodDark);
      rect(c, 44, 79, 5, 45, P.wood);
      line(c, 44, 86, 27, 59, 6, P.woodDark);
      line(c, 46, 81, 67, 60, 5, P.woodDark);
      line(c, 43, 96, 42, 120, 1, P.woodLight);
      blocks(c, P.wood, [[31, 65, 5, 4], [60, 65, 5, 4], [40, 119, 3, 5]]);
      polygon(c, [
        [35, 0], [57, 0], [57, 4], [69, 4], [69, 10], [78, 10],
        [78, 20], [85, 20], [85, 43], [81, 43], [81, 64],
        [71, 64], [71, 74], [58, 74], [58, 81], [29, 81],
        [29, 76], [15, 76], [15, 67], [5, 67], [5, 53],
        [0, 53], [0, 31], [6, 31], [6, 18], [17, 18],
        [17, 9], [29, 9], [29, 3], [35, 3]
      ], dark);
      oval(c, 40, 35, 32, 31, mid);
      oval(c, 17, 46, 15, 23, mid);
      oval(c, 65, 43, 18, 27, mid);
      oval(c, 41, 64, 28, 15, mid);
      oval(c, 28, 25, 20, 17, light);
      oval(c, 62, 32, 15, 21, light);
      oval(c, 18, 45, 12, 16, light);
      blocks(c, sun, [
        [30, 8, 15, 3], [21, 13, 11, 3], [13, 23, 10, 3],
        [25, 25, 14, 4], [40, 18, 11, 3], [54, 12, 9, 3],
        [63, 21, 10, 4], [70, 34, 5, 8], [10, 39, 5, 8],
        [21, 39, 10, 3], [37, 34, 12, 3], [53, 39, 8, 3]
      ]);
      blocks(c, light, [
        [6, 49, 4, 8], [19, 54, 11, 3], [33, 46, 8, 3],
        [48, 50, 10, 3], [65, 55, 7, 4], [28, 64, 8, 3],
        [45, 60, 8, 3]
      ]);
      blocks(c, dark, [
        [13, 65, 9, 3], [29, 71, 10, 3], [43, 74, 8, 3],
        [59, 67, 10, 4], [74, 50, 4, 7], [35, 57, 6, 2],
        [54, 30, 4, 2]
      ]);
      const rng = random(seed || 49);
      for (let i = 0; i < 24; i++) {
        const xx = 12 + Math.floor(rng() * 63);
        const yy = 16 + Math.floor(rng() * 48);
        if ((xx < 24 && yy < 24) || (xx > 69 && yy < 18)) continue;
        rect(c, xx, yy, 2, 1, i % 3 === 0 ? sun : dark);
      }
      blocks(c, P.woodLight, [[44, 99, 1, 6], [46, 111, 1, 6]]);
    }, false);
  }

  function littleTree(ctx, cx, feet, scale, warm) {
    drawLocal(ctx, cx, feet, 28, 72, scale, 'bottom', function (c) {
      const dark = warm ? '#637053' : P.leafDark;
      const mid = warm ? '#919366' : P.leaf;
      const light = warm ? '#B0A573' : P.leafLight;
      oval(c, 14, 69, 11, 2, P.grassShade);
      rect(c, 12, 39, 4, 31, P.woodDark);
      rect(c, 13, 43, 1, 25, P.woodLight);
      polygon(c, [[13, 1], [19, 8], [19, 14], [25, 22], [22, 27],
        [27, 37], [21, 43], [8, 43], [1, 36], [5, 27],
        [2, 21], [8, 12], [8, 6]], dark);
      polygon(c, [[13, 4], [18, 13], [16, 18], [23, 26], [19, 31],
        [24, 36], [18, 40], [8, 40], [4, 35], [8, 28], [5, 22],
        [11, 13]], mid);
      blocks(c, light, [[11, 10, 4, 3], [8, 22, 7, 2], [6, 32, 8, 2], [15, 29, 6, 2]]);
    }, false);
  }

  function house(ctx, cx, feet, scale, style, evening) {
    drawLocal(ctx, cx, feet, 112, 104, scale, 'bottom', function (c) {
      const roofColor = style === 'moss' ? P.roofMoss : style === 'light' ? '#BE8769' : P.roof;
      const roofDark = style === 'moss' ? '#586647' : P.roofDark;
      const roofLight = style === 'moss' ? '#A6A477' : P.roofLight;
      const lit = evening ? P.goldLight : P.glass;
      oval(c, 56, 101, 50, 3, evening ? '#9F9E7D' : '#8E9D76');
      rect(c, 80, 1, 10, 25, roofDark);
      rect(c, 82, 3, 7, 21, P.roof);
      rect(c, 77, 0, 15, 4, P.roofLight);
      blocks(c, P.roofDark, [[81, 8, 9, 1], [82, 15, 8, 1], [85, 9, 1, 5]]);
      rect(c, 13, 43, 88, 57, P.plasterShade);
      rect(c, 16, 45, 73, 53, P.plaster);
      rect(c, 13, 46, 5, 52, '#D9C3A5');
      rect(c, 91, 47, 9, 51, '#CAB195');
      blocks(c, '#E3CEAF', [[23, 48, 7, 3], [32, 63, 5, 2], [17, 79, 6, 3],
        [80, 85, 5, 3], [25, 91, 9, 2], [76, 50, 6, 3]]);
      polygon(c, [[0, 43], [23, 8], [75, 8], [111, 43], [110, 48], [0, 48]], roofDark);
      polygon(c, [[3, 41], [25, 11], [73, 11], [106, 41]], roofColor);
      rect(c, 25, 8, 50, 3, roofLight);
      // Individually offset shingles follow the trapezoidal roof.
      let row = 0;
      for (let yy = 15; yy < 41; yy += 6) {
        const inset = Math.round((41 - yy) * 23 / 30);
        const right = 108 - Math.round((41 - yy) * 32 / 30);
        rect(c, inset, yy, right - inset, 1, roofDark);
        for (let xx = inset + 3 + (row % 2) * 6; xx < right - 4; xx += 13) {
          rect(c, xx, yy + 1, Math.min(8, right - xx - 2), 2, roofLight);
          rect(c, xx, yy + 3, 1, 3, roofDark);
        }
        row++;
      }
      rect(c, 0, 44, 111, 3, roofDark);
      rect(c, 3, 43, 105, 1, roofLight);
      rect(c, 16, 50, 25, 27, P.woodDark);
      rect(c, 19, 53, 19, 21, P.woodLight);
      rect(c, 21, 55, 15, 17, lit);
      rect(c, 23, 56, 8, 2, evening ? P.paper : P.glassLight);
      rect(c, 28, 54, 2, 20, P.woodDark);
      rect(c, 20, 63, 17, 2, P.woodDark);
      rect(c, 76, 52, 21, 25, P.woodDark);
      rect(c, 78, 54, 17, 21, P.woodLight);
      rect(c, 80, 56, 13, 17, lit);
      rect(c, 82, 57, 6, 2, evening ? P.paper : P.glassLight);
      rect(c, 86, 55, 2, 19, P.woodDark);
      rect(c, 79, 64, 15, 2, P.woodDark);
      rect(c, 46, 61, 23, 39, P.woodDark);
      rect(c, 49, 63, 17, 36, P.wood);
      blocks(c, P.woodDark, [[52, 65, 1, 32], [58, 65, 1, 32], [64, 64, 1, 34]]);
      rect(c, 49, 65, 16, 2, P.woodLight);
      rect(c, 61, 81, 2, 2, P.goldLight);
      rect(c, 43, 99, 29, 3, P.stone);
      rect(c, 45, 98, 24, 1, P.roadLight);
      rect(c, 15, 76, 27, 4, P.woodDark);
      blocks(c, P.leaf, [[17, 72, 4, 4], [25, 70, 4, 6], [34, 72, 5, 4]]);
      flower(c, 20, 73, P.roseLight);
      flower(c, 28, 71, P.paper);
      flower(c, 37, 74, P.goldLight);
      rect(c, 75, 78, 23, 3, P.woodDark);
      blocks(c, P.leaf, [[77, 74, 4, 4], [86, 73, 5, 5], [94, 75, 3, 3]]);
      flower(c, 80, 76, P.roseLight);
      flower(c, 92, 76, P.paper);
      if (style === 'moss') {
        blocks(c, P.leaf, [[10, 62, 3, 6], [9, 68, 5, 3], [12, 76, 3, 8], [10, 86, 4, 5]]);
        blocks(c, P.leafLight, [[10, 66, 3, 2], [11, 80, 3, 2]]);
      }
    }, false);
  }

  function distantHouse(ctx, x, y, color) {
    rect(ctx, x + 3, y + 9, 24, 17, P.plaster);
    polygon(ctx, [[x, y + 10], [x + 7, y], [x + 23, y], [x + 30, y + 10]], color || P.roof);
    rect(ctx, x + 2, y + 9, 27, 2, P.woodDark);
    rect(ctx, x + 7, y + 13, 5, 6, P.windowDark);
    rect(ctx, x + 18, y + 15, 5, 11, P.wood);
    rect(ctx, x + 1, y + 26, 29, 2, P.plasterShade);
  }

  function drawDock(ctx) {
    rect(ctx, 67, 292, 59, 18, P.roadShade);
    rect(ctx, 72, 294, 51, 17, P.roadLight);
    rect(ctx, 50, 306, 119, 22, P.woodDark);
    rect(ctx, 52, 306, 115, 15, P.wood);
    rect(ctx, 73, 327, 75, 11, P.woodDark);
    rect(ctx, 76, 327, 69, 8, P.woodLight);
    for (let x = 55; x < 168; x += 12) {
      rect(ctx, x, 307, 1, 13, P.woodDark);
      rect(ctx, x + 2, 307, 8, 2, P.woodLight);
      rect(ctx, x + 4, 316, 3, 1, P.backpack);
    }
    for (let x = 80; x < 145; x += 12) rect(ctx, x, 328, 1, 6, P.wood);
    blocks(ctx, P.woodDark, [[53, 320, 6, 30], [161, 319, 6, 31], [74, 330, 5, 24], [143, 330, 5, 23]]);
    blocks(ctx, P.woodLight, [[54, 321, 3, 16], [162, 320, 3, 15], [75, 331, 2, 12], [144, 331, 2, 12]]);
    rect(ctx, 52, 306, 116, 2, P.woodLight);
    line(ctx, 57, 311, 57, 329, 1, P.cream);
    line(ctx, 164, 311, 164, 332, 1, P.cream);
    rect(ctx, 57, 323, 7, 3, P.cream);
  }

  function paintVillage(ctx, evening) {
    const sky = evening ? P.eveningSky : P.sky;
    const horizon = evening ? P.eveningLight : P.skyWarm;
    const grass = evening ? P.eveningGrass : P.grass;
    rect(ctx, 0, 0, 640, 360, sky);
    rect(ctx, 0, 73, 640, 32, evening ? '#E2B69E' : '#CDDDCB');
    rect(ctx, 0, 105, 640, 61, horizon);
    oval(ctx, 323, 73, 24, 24, evening ? '#EBC39A' : '#E4E5C9');
    oval(ctx, 323, 73, 17, 17, evening ? '#F5D5A9' : '#F3E8C9');
    cloud(ctx, 31, 25, 1, evening ? '#C7ABA0' : P.cloudShade, evening ? '#EDD0B1' : P.cloud);
    cloud(ctx, 201, 17, 1, evening ? '#C7ABA0' : P.cloudShade, evening ? '#EDD0B1' : P.cloud);
    cloud(ctx, 465, 28, 1, evening ? '#C7ABA0' : P.cloudShade, evening ? '#EDD0B1' : P.cloud);
    hill(ctx, -59, 110, 288, 66, evening ? '#ADA47F' : P.hillFar);
    hill(ctx, 217, 122, 300, 62, evening ? '#9B9B77' : '#B0BE99');
    hill(ctx, 434, 115, 258, 66, evening ? '#A39F79' : P.hill);
    // Build the land / water silhouette BEFORE houses, trees and foreground props.
    rect(ctx, 0, 305, 640, 55, P.water);
    rect(ctx, 0, 329, 640, 31, P.waterDeep);
    rect(ctx, 0, 154, 640, 151, grass);
    blocks(ctx, grass, [[244, 302, 396, 18], [317, 317, 323, 16], [423, 330, 217, 20]]);
    rect(ctx, 0, 159, 640, 11, evening ? '#AAA77B' : '#B5C18E');
    blocks(ctx, P.grassShade, [[0, 303, 244, 4], [244, 317, 74, 4], [317, 331, 108, 4], [423, 348, 217, 3]]);
    blocks(ctx, P.grassSun, [[0, 301, 238, 2], [251, 315, 63, 2], [325, 329, 96, 2], [432, 346, 208, 2]]);
    bush(ctx, -12, 135, 99, 46, evening);
    bush(ctx, 222, 135, 113, 48, evening);
    bush(ctx, 490, 141, 103, 39, evening);
    // Quiet silhouettes behind the left-side menu space.
    house(ctx, 109, 216, 0.93, 'moss', evening);
    house(ctx, 242, 216, 1.02, 'roof', evening);
    house(ctx, 458, 221, 1.02, 'light', evening);
    distantHouse(ctx, 540, 168, evening ? '#A88069' : P.roof);
    tree(ctx, 37, 207, 1.28, evening, 11);
    tree(ctx, 326, 219, 1.12, evening, 35);
    tree(ctx, 597, 227, 1.15, evening, 67);
    littleTree(ctx, 368, 209, 0.9, evening);
    littleTree(ctx, 545, 205, 0.84, evening);
    bush(ctx, 15, 210, 74, 21, evening);
    bush(ctx, 271, 211, 67, 24, evening);
    bush(ctx, 505, 209, 61, 23, evening);
    // The main path is deliberately open at x420..560 / y235..295.
    blocks(ctx, P.roadShade, [[0, 240, 281, 54], [266, 231, 374, 72], [290, 229, 350, 5], [269, 300, 371, 4]]);
    blocks(ctx, P.road, [[0, 242, 283, 47], [266, 235, 374, 64], [287, 233, 353, 5], [97, 276, 56, 33], [87, 300, 73, 10]]);
    blocks(ctx, P.roadLight, [[0, 247, 267, 33], [298, 243, 342, 45], [282, 239, 66, 7], [109, 281, 37, 26]]);
    blocks(ctx, '#DECAAB', [[324, 285, 31, 2], [373, 250, 22, 2], [448, 279, 19, 2], [527, 261, 25, 2], [295, 294, 25, 2]]);
    flowerPatch(ctx, 316, 232, 81, 144, evening);
    flowerPatch(ctx, 486, 232, 73, 243, evening);
    flowerPatch(ctx, 12, 231, 78, 55, evening);
    stones(ctx, 315, 229, 6, 90);
    stones(ctx, 549, 229, 4, 81);
    drawProp(ctx, 'flowerpot', 388, 231, { scale: 0.88 });
    drawProp(ctx, 'flowerpot', 552, 229, { scale: 0.84 });
    drawProp(ctx, 'bench', 593, 229, { scale: 0.84 });
    drawProp(ctx, 'lamp', 627, 234, { scale: 0.83 });
    // The coastline was painted below the scenery, so nothing here erases it.
    // Flowers and dust remain outside the right-hand character walking area.
    flowerPatch(ctx, 329, 314, 74, 482, evening);
    flowerPatch(ctx, 478, 315, 66, 844, evening);
    flowerPatch(ctx, 576, 338, 54, 421, evening);
    // Tiny flecks in the path are dust, never an obstacle in the walking area.
    blocks(ctx, '#C7B395', [[318, 259, 2, 1], [401, 272, 2, 1], [568, 289, 3, 1], [474, 248, 2, 1], [232, 264, 3, 1]]);
    drawDock(ctx);
    if (evening) {
      blocks(ctx, P.goldLight, [[176, 162, 2, 2], [355, 188, 2, 2], [568, 192, 2, 2], [391, 134, 1, 1]]);
      rect(ctx, 408, 209, 74, 2, '#D6BD99');
    }
  }

  function wave(ctx, x, y, w, color) {
    rect(ctx, x, y, Math.max(2, w / 2), 1, color);
    rect(ctx, x + w / 2 - 1, y + 1, Math.max(2, w / 3), 1, color);
    rect(ctx, x + 2, y + 2, Math.max(1, w / 4), 1, color);
  }

  function waterMotion(ctx, scene, t) {
    const ferry = scene === 'ferry';
    const meeting = scene === 'meeting';
    const rows = ferry ? [150, 171, 198, 226, 257, 287, 318, 345] :
      meeting ? [160, 174, 184, 331, 346, 355] : [315, 329, 344, 356];
    for (let i = 0; i < rows.length; i++) {
      const y = rows[i];
      const shift = Math.round(Math.sin(t * 0.00065 + i * 1.8) * 4);
      const spacing = ferry ? 82 : 62;
      for (let x = -15 + ((i * 29) % spacing); x < 640; x += spacing) {
        if (!ferry && !meeting && y < 348 && x > 245 && x < 426) continue;
        wave(ctx, x + shift, y, 10 + ((i * 7 + x + 640) % 13), i % 2 ? P.waterLight : '#B8CFC0');
      }
    }
    if (!ferry && !meeting) {
      const shift = Math.round(Math.sin(t * 0.0008) * 2);
      blocks(ctx, P.foam, [[4, 308, 43, 2], [181, 308, 48, 2], [264, 322, 31, 2],
        [332, 335, 40, 2], [470, 352, 42, 2], [566, 352, 47, 2]]);
      rect(ctx, 15 + shift, 312, 20, 1, P.foam);
      rect(ctx, 205 - shift, 311, 18, 1, P.foam);
      rect(ctx, 445 + shift, 356, 22, 1, P.foam);
    }
    if (meeting) {
      rect(ctx, 3, 189, 637, 2, P.foam);
      for (let x = 6; x < 636; x += 37) {
        rect(ctx, x + Math.round(Math.sin(t * 0.0007 + x) * 2), 186, 13, 1, P.foam);
      }
    }
  }

  // Decorative, fictional bedrooms. The empty centre belongs to the HTML chat.
  function paintChatWindow(ctx, rose) {
    const curtain = rose ? '#E4B9B0' : '#B8CFD8';
    const light = rose ? '#F3DAD2' : '#E3EFF0';
    rect(ctx, 43, 30, 79, 57, rose ? '#CCAAA0' : '#A5BCC4');
    rect(ctx, 47, 33, 71, 50, P.woodDark);
    rect(ctx, 50, 36, 65, 44, '#D3E2E4');
    blocks(ctx, '#F3F5ED', [[54, 40, 19, 4], [58, 37, 10, 4], [94, 41, 14, 4]]);
    blocks(ctx, '#B8C8AD', [[51, 70, 63, 9], [51, 68, 17, 6], [99, 65, 15, 10]]);
    rect(ctx, 80, 35, 3, 46, P.woodDark);
    rect(ctx, 49, 56, 67, 3, P.woodDark);
    blocks(ctx, '#F7FAF2', [[52, 37, 25, 2], [85, 37, 28, 2], [53, 59, 1, 9]]);
    blocks(ctx, curtain, [[43, 30, 6, 54], [116, 30, 6, 54]]);
    blocks(ctx, light, [[44, 32, 2, 49], [117, 32, 2, 49]]);
    rect(ctx, 42, 84, 80, 3, P.woodDark);
    rect(ctx, 43, 84, 78, 1, P.woodLight);
  }

  function paintChatBed(ctx, rose) {
    const blanket = rose ? '#DDA29C' : '#A6C2CB';
    const dark = rose ? '#B97672' : P.tataBlue;
    const light = rose ? '#F4D9D2' : '#DCE9ED';
    blocks(ctx, '#B99B82', [[8, 221, 62, 5], [10, 139, 58, 84]]);
    blocks(ctx, P.woodDark, [[10, 132, 56, 13], [9, 136, 5, 27], [63, 136, 5, 27]]);
    blocks(ctx, P.woodLight, [[12, 134, 52, 7], [10, 138, 2, 23], [64, 138, 2, 23]]);
    rect(ctx, 13, 143, 50, 77, '#D9DED6');
    rect(ctx, 14, 144, 48, 75, P.paper);
    rect(ctx, 17, 147, 41, 19, '#D8DED9');
    rect(ctx, 18, 148, 38, 15, '#FFFFFF');
    rect(ctx, 21, 150, 29, 1, '#E6E9E2');
    rect(ctx, 13, 168, 50, 52, dark);
    rect(ctx, 14, 169, 48, 49, blanket);
    rect(ctx, 15, 169, 46, 9, light);
    blocks(ctx, light, [[20, 184, 16, 1], [40, 202, 15, 1], [17, 211, 12, 1]]);
    blocks(ctx, dark, [[27, 180, 1, 35], [48, 180, 1, 35], [15, 216, 46, 2]]);
    blocks(ctx, P.woodDark, [[9, 219, 5, 9], [62, 219, 6, 9], [13, 221, 50, 3]]);
    rect(ctx, 10, 221, 2, 4, P.woodLight);
  }

  function paintChatPlant(ctx, x, y, rose) {
    rect(ctx, x - 7, y - 1, 15, 2, '#B99B82');
    line(ctx, x, y - 8, x - 1, y - 22, 1, P.leafDark);
    polygon(ctx, [[x, y - 11], [x - 9, y - 15], [x - 8, y - 20], [x + 1, y - 16]], P.leaf);
    polygon(ctx, [[x, y - 15], [x + 8, y - 22], [x + 10, y - 18], [x + 2, y - 11]], P.leafLight);
    rect(ctx, x - 6, y - 9, 13, 9, rose ? '#C88A80' : '#BD9072');
    rect(ctx, x - 7, y - 10, 15, 3, rose ? '#E1AFA4' : '#D6AC8C');
    rect(ctx, x - 4, y - 6, 2, 5, rose ? '#E1AFA4' : '#D6AC8C');
  }

  function paintChatDesk(ctx, rose) {
    blocks(ctx, P.woodDark, [[111, 153, 68, 11], [114, 164, 5, 45], [171, 164, 5, 45]]);
    rect(ctx, 112, 154, 66, 5, P.woodLight);
    rect(ctx, 113, 160, 64, 3, P.wood);
    rect(ctx, 115, 166, 4, 38, P.wood);
    rect(ctx, 150, 164, 23, 15, P.wood);
    rect(ctx, 153, 166, 17, 9, P.woodLight);
    rect(ctx, 159, 170, 6, 1, P.woodDark);
    rect(ctx, 111, 208, 66, 2, P.woodLight);
    if (rose) {
      oval(ctx, 133, 115, 16, 23, P.woodDark);
      oval(ctx, 133, 115, 13, 20, '#D6A89F');
      oval(ctx, 133, 115, 10, 17, '#E9ECE7');
      blocks(ctx, '#FFFFFF', [[128, 103, 5, 2], [125, 106, 2, 10]]);
      rect(ctx, 130, 137, 6, 16, P.woodDark);
      rect(ctx, 126, 151, 14, 3, P.woodLight);
      blocks(ctx, '#B6837B', [[114, 146, 12, 7], [116, 141, 8, 5]]);
      rect(ctx, 116, 143, 4, 8, '#F3D9D2');
      flower(ctx, 118, 137, '#E3AAA1', P.goldLight);
    } else {
      blocks(ctx, P.woodDark, [[85, 95, 59, 6], [91, 101, 3, 10], [135, 101, 3, 10]]);
      rect(ctx, 86, 95, 57, 2, P.woodLight);
      blocks(ctx, P.tataBlue, [[108, 85, 5, 10], [114, 87, 4, 8]]);
      rect(ctx, 119, 89, 5, 6, '#D6C29D');
      paintChatPlant(ctx, 93, 95, false);
      blocks(ctx, '#8BA9B5', [[119, 147, 32, 9]]);
      blocks(ctx, '#FFFFFF', [[120, 148, 13, 6], [135, 148, 14, 6]]);
      rect(ctx, 133, 148, 2, 7, '#C6D4D7');
      blocks(ctx, '#AAB9BA', [[122, 150, 8, 1], [137, 150, 9, 1], [122, 152, 6, 1], [137, 152, 7, 1]]);
    }
  }

  function paintChatRoom(ctx, rose) {
    const wall = rose ? '#F1DDD6' : '#E0ECEF';
    const light = rose ? '#F8E9E2' : '#EDF4F3';
    rect(ctx, 0, 0, 186, 305, rose ? '#C9A59A' : '#A3B8BF');
    rect(ctx, 2, 2, 182, 204, wall);
    rect(ctx, 2, 2, 182, 16, light);
    rect(ctx, 2, 199, 182, 7, rose ? '#DCC2B8' : '#CBDDE1');
    rect(ctx, 2, 206, 182, 97, '#D6B08C');
    for (let y = 207, row = 0; y < 303; y += 12, row++) {
      rect(ctx, 2, y, 182, 11, row % 2 ? '#DCC0A1' : '#D8B795');
      rect(ctx, 2, y, 182, 1, '#BE9979');
      for (let x = 13 + (row % 2) * 23; x < 183; x += 51) {
        rect(ctx, x, y + 2, 1, 8, '#C3A181');
        rect(ctx, x + 3, y + 3, 11, 1, '#E5CBAF');
      }
    }
    rect(ctx, 2, 203, 182, 5, P.woodDark);
    rect(ctx, 3, 203, 180, 2, P.woodLight);
    paintChatWindow(ctx, rose);
    // A small woven rug stays in the visible, outer part of each room.
    polygon(ctx, [[69, 218], [143, 218], [149, 224], [149, 235], [142, 242], [69, 242], [62, 235], [62, 225]], rose ? '#CDA39A' : '#A4BDC5');
    polygon(ctx, [[71, 221], [141, 221], [146, 226], [146, 234], [140, 239], [71, 239], [65, 234], [65, 227]], rose ? '#F2DCD3' : '#E4EEF0');
    blocks(ctx, rose ? '#D5ACA2' : '#B7CCD3', [[70, 225, 70, 1], [70, 234, 70, 1]]);
    paintChatBed(ctx, rose);
    paintChatDesk(ctx, rose);
    paintChatPlant(ctx, 78, 253, rose);
    rect(ctx, 0, 0, 186, 2, light);
    rect(ctx, 0, 0, 2, 305, light);
    rect(ctx, 184, 0, 2, 305, rose ? '#BD968C' : '#8CA6AF');
    rect(ctx, 0, 303, 186, 2, P.woodDark);
  }

  function paintChat(ctx) {
    // Plain paper in x210..430, never a claimed real room or a text label.
    rect(ctx, 0, 0, 640, 360, '#F4F0E5');
    rect(ctx, 19, 27, 186, 305, '#DED8CA');
    rect(ctx, 441, 27, 186, 305, '#DED8CA');
    ctx.save();
    ctx.translate(16, 22);
    paintChatRoom(ctx, false);
    ctx.restore();
    ctx.save();
    ctx.translate(624, 22);
    ctx.scale(-1, 1);
    paintChatRoom(ctx, true);
    ctx.restore();
  }

  function drawChatState(ctx, options) {
    if (!ctx) return;
    const opts = options || {};
    const active = opts.activeSpeaker === 'renata' ? 'renata' : 'tata';
    const time = opts.reducedMotion ? 0 : finite(opts.time, 0);
    const float = Math.round(Math.sin(time * 2) * 1);
    const exploring = opts.exploring === true;
    const typing = opts.typing === true && active === 'renata';
    const tata = opts.tata || { x: 112, y: 242, direction: 'down', step: 0 };
    const walking = exploring && !opts.reducedMotion && (tata.moving === true || tata.step > 0);
    drawCharacter(ctx, 'tata', tata.x, tata.y, { direction: 'down', frontFacing: true, crabWalk: walking, step: tata.step || 0, scale: 1.1 });
    drawCharacter(ctx, 'renata', 528, 242, { direction: 'down', frontFacing: true, step: 0, scale: 1.1 });
    function phone(x, rose, y) {
      const yy = y == null ? 207 : y;
      blocks(ctx, P.woodDark, [[x, yy, 9, 15], [x + 2, yy - 2, 5, 2]]);
      rect(ctx, x + 1, yy + 1, 7, 12, rose ? P.roseSoft : '#DAE8ED');
      rect(ctx, x + 2, yy + 3, 5, 1, rose ? P.rose : P.tataBlue);
      rect(ctx, x + 3, yy + 10, 3, 1, P.paper);
    }
    if (exploring) phone(148, false, 201);
    else phone(132, false);
    phone(499, true);
    function messageBubble(x, rose, highlighted) {
      const edge = highlighted ? (rose ? P.rose : P.tataBlue) : '#C7CDBD';
      rect(ctx, x - 17, 149 + float, 34, 21, edge);
      rect(ctx, x - 16, 150 + float, 32, 18, P.paper);
      blocks(ctx, edge, [[x - 8, 169 + float, 5, 3], [x - 6, 172 + float, 3, 2]]);
      for (let i = 0; i < 3; i++) {
        const dotHeight = typing && !opts.reducedMotion ? (Math.floor(time * 6) % 3 === i ? 5 : 3) : 4;
        rect(ctx, x - 8 + i * 6, 157 + float + (4 - dotHeight), 4, dotHeight, edge);
      }
    }
    if (!exploring) messageBubble(112, false, active === 'tata');
    messageBubble(528, true, active === 'renata');
    drawCharacter(ctx, 'boku', 68, 273, { direction: 'down', step: 0, scale: 1 });
    drawCharacter(ctx, 'momo', 576, 273, { direction: 'down', step: 0, scale: 1 });
  }

  function paintBusSky(ctx) {
    rect(ctx, 0, 0, 640, 360, P.sky);
    rect(ctx, 0, 73, 640, 50, '#D2DECC');
    rect(ctx, 0, 123, 640, 92, '#E8E3C5');
    oval(ctx, 536, 96, 22, 22, '#F2D6A2');
    oval(ctx, 536, 96, 15, 15, '#F6E4BD');
    rect(ctx, 0, 214, 640, 71, P.grass);
  }

  function paintBusHills(ctx) {
    hill(ctx, -92, 64, 316, 69, P.hillFar, '#C0C6A3');
    hill(ctx, 145, 72, 276, 58, '#ABB995', '#C5CBAB');
    hill(ctx, 389, 66, 331, 65, P.hill, '#AAB993');
    rect(ctx, 0, 120, 640, 12, '#ACB88A');
    rect(ctx, 0, 124, 640, 3, '#C2C99B');
  }

  function paintBusVillage(ctx) {
    distantHouse(ctx, 44, 123);
    distantHouse(ctx, 198, 123, P.roofMoss);
    distantHouse(ctx, 395, 123, '#BA8264');
    littleTree(ctx, 121, 126, 0.7, false);
    littleTree(ctx, 306, 126, 0.75, false);
    littleTree(ctx, 488, 126, 0.68, false);
    bush(ctx, -10, 111, 249, 19, false);
    bush(ctx, 244, 111, 57, 19, false);
    bush(ctx, 518, 111, 65, 19, false);
    flowerPatch(ctx, 151, 128, 47, 861, false);
    flowerPatch(ctx, 429, 128, 45, 443, false);
  }

  function paintBusRoad(ctx) {
    rect(ctx, 0, 126, 640, 7, P.stone);
    rect(ctx, 0, 132, 640, 61, P.asphaltLight);
    rect(ctx, 0, 193, 640, 63, P.asphalt);
    rect(ctx, 0, 256, 640, 65, '#737D75');
    rect(ctx, 0, 132, 640, 3, P.cream);
    rect(ctx, 0, 318, 640, 3, P.cream);
    rect(ctx, 0, 321, 640, 39, P.grass);
    rect(ctx, 0, 322, 640, 2, P.grassSun);
    const rng = random(749);
    for (let i = 0; i < 20; i++) {
      const x = Math.floor(rng() * 640), y = 328 + Math.floor(rng() * 27);
      rect(ctx, x, y, 5, 1, P.grassShade);
      line(ctx, x + 3, y, x + 3, y - 3, 1, P.leafLight);
    }
    flowerPatch(ctx, 104, 357, 53, 579, false);
    flowerPatch(ctx, 371, 357, 57, 717, false);
  }

  function wrappedLayer(ctx, name, painter, offset) {
    const shift = Math.round(offset);
    const source = canvasCache[name] || null;
    const phase = ((shift % 640) + 640) % 640;
    if (!source) {
      const target = canvasFor(ctx, 640, 360);
      if (target) {
        painter(target.getContext('2d'));
        canvasCache[name] = target;
      } else {
        // Rectangular worlds without a DOM still execute the full drawing API.
        ctx.save();
        ctx.translate(-phase, 0);
        painter(ctx);
        ctx.restore();
        return;
      }
    }
    const image = canvasCache[name];
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, -phase, 0);
    if (phase !== 0) ctx.drawImage(image, 640 - phase, 0);
  }

  function paintBusBackground(ctx, t, distance) {
    layer(ctx, 'bus-sky', 640, 360, paintBusSky);
    const cloudShift = Math.round(distance * 0.045 + Math.sin(t * 0.00012) * 8);
    cloud(ctx, 22 - cloudShift, 71, 1, P.cloudShade, P.cloud);
    cloud(ctx, 248 - cloudShift, 109, 1, '#D8DFCB', P.cloud);
    cloud(ctx, 455 - cloudShift, 72, 1, P.cloudShade, P.cloud);
    if (cloudShift > 35) cloud(ctx, 665 - cloudShift, 72, 1, P.cloudShade, P.cloud);
    wrappedLayer(ctx, 'bus-hills', paintBusHills, distance * 0.16);
    wrappedLayer(ctx, 'bus-village', paintBusVillage, distance * 0.42);
    layer(ctx, 'bus-road', 640, 360, paintBusRoad);
    const phase = ((Math.round(distance) % 80) + 80) % 80;
    for (let x = -phase - 40; x < 680; x += 80) {
      for (const y of [195, 255]) {
        rect(ctx, x, y, 35, 3, '#E8DFC9');
        rect(ctx, x + 2, y + 1, 29, 1, P.paper);
      }
      for (const y of [165, 225, 285]) {
        rect(ctx, x + 43, y + 19, 14, 1, '#A5AC9D');
        rect(ctx, x + 48, y + 18, 4, 1, '#C2C5B4');
      }
    }
  }

  function island(ctx, x, y, w, h, color) {
    polygon(ctx, [[x, y + h], [x + w * 0.12, y + h * 0.68], [x + w * 0.25, y + h * 0.66],
      [x + w * 0.36, y + h * 0.21], [x + w * 0.48, y + h * 0.13],
      [x + w * 0.62, y + h * 0.57], [x + w * 0.75, y + h * 0.42],
      [x + w * 0.91, y + h * 0.83], [x + w, y + h], [x, y + h + 5]], color);
  }

  function paintFerryBase(ctx) {
    rect(ctx, 0, 0, 640, 360, '#BCD4D0');
    rect(ctx, 0, 77, 640, 57, '#DCE4CF');
    oval(ctx, 349, 70, 23, 23, '#EEE0BD');
    oval(ctx, 349, 70, 16, 16, '#F8E8C5');
    cloud(ctx, 43, 34, 1, P.cloudShade, P.cloud);
    cloud(ctx, 480, 29, 1, P.cloudShade, P.cloud);
    island(ctx, -37, 113, 263, 40, '#A1B5A6');
    island(ctx, 174, 132, 172, 26, '#B0BFAB');
    island(ctx, 387, 109, 282, 45, '#9FB1A1');
    rect(ctx, 0, 146, 640, 214, P.water);
    rect(ctx, 0, 146, 640, 10, '#A8BFB2');
    rect(ctx, 0, 183, 640, 26, '#7EA9A3');
    rect(ctx, 0, 293, 640, 67, P.waterDeep);
    rect(ctx, 0, 302, 640, 2, '#649592');
    blocks(ctx, '#CAD6C1', [[22, 150, 89, 1], [274, 153, 62, 1], [424, 152, 97, 1]]);
  }

  function ferryDeckBounds(y) {
    if (y < 171) return [143, 484];
    if (y < 181) return [133, 497];
    if (y < 201) return [129, 508];
    if (y < 237) return [129, 518];
    if (y < 249) return [134, 508];
    if (y < 262) return [142, 496];
    if (y < 273) return [151, 485];
    return [159, 479];
  }

  function paintFerryBoat(ctx) {
    oval(ctx, 320, 292, 212, 18, '#487F84');
    // A stepped blue hull with cream trim, and a real, broad wooden deck.
    polygon(ctx, [[125, 166], [473, 166], [499, 180], [524, 203], [530, 221],
      [518, 250], [489, 279], [468, 294], [166, 294], [132, 278],
      [111, 252], [109, 190]], P.forestDeep);
    polygon(ctx, [[121, 179], [478, 176], [516, 207], [522, 224],
      [507, 252], [476, 282], [163, 286], [127, 268], [115, 239]], P.tataBlueDark);
    blocks(ctx, P.tataBlue, [[127, 272, 353, 11], [145, 284, 320, 5], [118, 232, 11, 30]]);
    blocks(ctx, P.cream, [[137, 278, 347, 4], [155, 289, 316, 3]]);
    polygon(ctx, [[143, 165], [480, 165], [503, 184], [518, 205], [520, 232],
      [503, 257], [480, 280], [162, 284], [137, 268], [123, 242], [123, 186]], P.woodDark);
    polygon(ctx, [[143, 169], [479, 169], [499, 186], [513, 207], [514, 230],
      [498, 254], [476, 279], [163, 280], [141, 265], [128, 240], [128, 187]], P.woodLight);
    // Long horizontal planks and staggered end joints make the deck legible.
    let row = 0;
    for (let y = 169; y < 281; y += 9) {
      const bounds = ferryDeckBounds(y);
      const left = bounds[0] + 4;
      const right = bounds[1] - 5;
      rect(ctx, left, y, right - left, 8, row % 2 ? '#CDA27A' : '#D7AF86');
      rect(ctx, left, y, right - left, 1, P.wood);
      rect(ctx, left + 3, y + 1, right - left - 6, 1, '#E1BD96');
      const offset = row % 2 ? 29 : 0;
      for (let x = left + 32 + offset; x < right - 10; x += 78) {
        rect(ctx, x, y + 2, 1, 6, '#A57D5F');
        rect(ctx, x + 3, y + 5, 12, 1, '#BD926E');
        rect(ctx, x - 4, y + 3, 1, 1, P.woodDark);
      }
      if (row % 3 === 1) rect(ctx, left + 57, y + 5, 23, 1, '#BF956F');
      row++;
    }
    // Passenger rails sit outside the safe walking rectangle.
    rect(ctx, 151, 155, 330, 3, P.woodDark);
    rect(ctx, 151, 155, 330, 1, P.cream);
    for (let x = 161; x < 484; x += 52) {
      rect(ctx, x, 153, 4, 16, P.woodDark);
      rect(ctx, x + 1, 154, 1, 12, P.cream);
    }
    line(ctx, 484, 156, 513, 203, 3, P.cream);
    line(ctx, 515, 206, 515, 232, 3, P.cream);
    line(ctx, 513, 234, 484, 277, 3, P.cream);
    // Small wheelhouse on the left, with windows, roof, and a life ring.
    rect(ctx, 119, 135, 61, 73, P.forest);
    rect(ctx, 123, 137, 53, 68, P.cream);
    rect(ctx, 116, 127, 69, 10, P.woodDark);
    rect(ctx, 118, 126, 65, 7, P.paper);
    rect(ctx, 127, 144, 40, 27, P.woodDark);
    rect(ctx, 130, 147, 34, 21, P.windowDark);
    rect(ctx, 132, 148, 28, 5, P.glass);
    rect(ctx, 136, 149, 8, 2, P.glassLight);
    rect(ctx, 146, 147, 3, 21, P.cream);
    rect(ctx, 130, 158, 34, 2, P.cream);
    rect(ctx, 131, 180, 33, 29, P.tataBlueDark);
    rect(ctx, 134, 183, 27, 25, P.tataBlue);
    rect(ctx, 139, 185, 14, 11, P.glass);
    rect(ctx, 151, 200, 3, 2, P.goldLight);
    rect(ctx, 126, 207, 43, 4, P.woodDark);
    drawProp(ctx, 'lifebuoy', 149, 241, { scale: 0.9 });
    blocks(ctx, P.woodDark, [[157, 250, 8, 13], [169, 264, 8, 13], [484, 220, 8, 13], [477, 253, 8, 13]]);
    blocks(ctx, P.cream, [[156, 248, 10, 4], [168, 262, 10, 4], [483, 218, 10, 4], [476, 251, 10, 4]]);
    // Front rail and hull are below y280, so they do not cover Rahmad's feet.
    rect(ctx, 167, 284, 318, 3, P.cream);
    for (let x = 174; x < 481; x += 50) {
      rect(ctx, x, 279, 4, 15, P.woodDark);
      rect(ctx, x + 1, 280, 1, 9, P.cream);
    }
    rect(ctx, 155, 297, 322, 2, '#284B47');
    blocks(ctx, P.goldLight, [[201, 288, 6, 2], [329, 288, 6, 2], [459, 288, 6, 2]]);
    // Flat compass medallion marks the specified scenery point (430,180).
    polygon(ctx, [[421, 176], [425, 172], [435, 172], [439, 176], [439, 184],
      [435, 188], [425, 188], [421, 184]], '#B88E67');
    polygon(ctx, [[423, 177], [426, 174], [434, 174], [437, 177], [437, 183],
      [434, 186], [426, 186], [423, 183]], P.cream);
    blocks(ctx, P.waterDeep, [[425, 181, 10, 1], [427, 183, 6, 1]]);
    blocks(ctx, P.gold, [[429, 176, 2, 4], [427, 178, 6, 1]]);
    rect(ctx, 429, 176, 1, 1, P.paper);
  }

  function ferryFoam(ctx, t) {
    const drift = Math.round(Math.sin(t * 0.0009) * 2);
    blocks(ctx, P.foam, [[131, 292, 16, 2], [157, 305, 49, 2], [231, 308, 31, 2],
      [353, 307, 39, 2], [434, 303, 41, 2], [491, 280, 17, 2], [517, 254, 16, 2]]);
    rect(ctx, 106 + drift, 247, 10, 2, P.foam);
    rect(ctx, 114 - drift, 266, 12, 1, P.foam);
    rect(ctx, 207 + drift, 312, 18, 1, P.foam);
    rect(ctx, 381 - drift, 313, 21, 1, P.foam);
  }

  function paintRunnerSea(ctx) {
    rect(ctx, 0, 0, 640, 360, '#6E9F9E');
    rect(ctx, 0, 0, 640, 72, '#82ADA8');
    rect(ctx, 0, 72, 640, 100, '#72A39F');
    rect(ctx, 0, 250, 640, 110, '#5C9191');
    blocks(ctx, '#B7CEC3', [[30, 32, 45, 2], [145, 54, 36, 2], [520, 28, 61, 2], [420, 66, 31, 2], [38, 178, 33, 2], [550, 204, 44, 2], [92, 318, 40, 2], [504, 330, 49, 2]]);
    // Soft current columns show the three playable sea lanes.
    for (const x of [140, 260, 380, 500]) {
      for (let y = 18; y < 350; y += 38) {
        rect(ctx, x, y, 2, 13, '#9DBDB3');
        rect(ctx, x - 3, y + 4, 8, 1, '#B8CCC1');
      }
    }
    // Distant coastal shapes stay outside the playable lanes.
    polygon(ctx, [[0, 13], [20, 8], [44, 16], [56, 31], [0, 31]], '#8EA797');
    polygon(ctx, [[590, 18], [610, 10], [640, 18], [640, 36], [576, 36]], '#8EA797');
    blocks(ctx, '#A8C1B3', [[14, 35, 40, 2], [580, 40, 43, 2]]);
  }

  function runnerWater(ctx, t, distance) {
    const phase = ((Math.round(distance * 0.8) % 46) + 46) % 46;
    for (let row = -1; row < 9; row++) {
      const y = row * 46 + phase;
      for (let col = 0; col < 6; col++) {
        const x = 22 + col * 108 + (row % 2 ? 24 : 0);
        rect(ctx, x, y, 22, 1, '#B3CBBF');
        rect(ctx, x + 6, y + 2, 10, 1, '#91B4AA');
      }
    }
    const glint = Math.round(Math.sin(t * 0.002) * 2);
    rect(ctx, 55 + glint, 118, 24, 2, '#CEDBD0');
    rect(ctx, 535 - glint, 274, 28, 2, '#CEDBD0');
  }

  function paintRunnerBoat(ctx, t, bump) {
    oval(ctx, 24, 65, 23, 10, '#4F8384');
    polygon(ctx, [[2, 48], [4, 22], [12, 6], [24, 0], [36, 6], [44, 22], [46, 48], [39, 65], [9, 65]], P.forestDeep);
    polygon(ctx, [[6, 47], [8, 24], [15, 10], [24, 5], [33, 10], [40, 24], [42, 47], [35, 60], [13, 60]], P.cream);
    polygon(ctx, [[11, 45], [12, 26], [18, 15], [24, 12], [30, 15], [36, 26], [37, 45], [31, 56], [17, 56]], P.tataBlueDark);
    rect(ctx, 14, 23, 20, 15, P.forest); rect(ctx, 16, 25, 16, 10, P.glassLight);
    rect(ctx, 18, 26, 12, 3, P.glass); rect(ctx, 23, 25, 2, 10, P.cream);
    blocks(ctx, P.woodLight, [[12, 42, 24, 3], [13, 49, 22, 3]]);
    rect(ctx, 19, 39, 10, 13, P.tataBlue); rect(ctx, 20, 40, 8, 3, P.tataBlueLight);
    rect(ctx, 21, 45, 2, 1, P.cream); rect(ctx, 25, 45, 2, 1, P.cream);
    drawCharacter(ctx, 'tata', 24, 54, { direction: 'down', frontFacing: true, step: 0, scale: 0.42 });
    rect(ctx, 17, 58, 14, 4, P.woodDark); rect(ctx, 19, 59, 10, 2, P.woodLight);
    rect(ctx, 21, 66, 6, 8, P.forestDeep); rect(ctx, 22, 67, 4, 4, P.tataBlue);
    const foam = Math.round(Math.sin(t * 0.012) * 2);
    blocks(ctx, bump ? '#D6B397' : P.foam, [[13, 70 + foam, 8, 2], [28, 73 - foam, 8, 2], [19, 74, 10, 2]]);
  }

  function paintRock(ctx) {
    oval(ctx, 27, 35, 27, 7, '#B4CBC0');
    polygon(ctx, [[1, 31], [4, 17], [13, 5], [28, 2], [43, 10], [53, 26], [48, 39], [9, 40]], '#58675F');
    polygon(ctx, [[5, 29], [8, 18], [16, 8], [28, 6], [40, 13], [48, 27], [43, 35], [12, 36]], '#939B91');
    polygon(ctx, [[9, 18], [17, 9], [29, 8], [37, 13], [27, 18], [16, 24]], '#B5BCB0');
    blocks(ctx, '#727F77', [[27, 20, 8, 10], [13, 28, 8, 6], [37, 27, 7, 6]]);
    rect(ctx, 14, 10, 9, 2, '#CFD3C7'); rect(ctx, 42, 32, 6, 2, '#CBD6CC');
  }

  function paintSmallIsland(ctx) {
    oval(ctx, 35, 42, 35, 12, '#B4CBC0');
    polygon(ctx, [[0, 39], [4, 24], [17, 13], [48, 13], [63, 25], [70, 41], [59, 51], [13, 51]], '#CDB994');
    polygon(ctx, [[5, 37], [9, 25], [21, 17], [45, 17], [58, 26], [64, 39], [54, 46], [16, 46]], '#E7D1A9');
    polygon(ctx, [[14, 33], [20, 20], [45, 19], [57, 29], [54, 40], [21, 42]], '#8FA575');
    littleTree(ctx, 32, 31, 0.52, false);
    rect(ctx, 49, 37, 7, 2, '#F1DFC1'); rect(ctx, 13, 45, 12, 2, P.paper);
    blocks(ctx, P.leaf, [[23, 38, 4, 3], [47, 30, 4, 4]]);
  }

  function paintDestinationIsland(ctx) {
    oval(ctx, 110, 102, 108, 26, '#B4CBC0');
    polygon(ctx, [[2, 96], [10, 51], [35, 26], [79, 16], [145, 18], [184, 39], [211, 75], [218, 106], [191, 127], [30, 129]], '#CDB994');
    polygon(ctx, [[8, 94], [18, 55], [40, 33], [82, 23], [141, 25], [177, 45], [203, 78], [209, 102], [184, 119], [34, 120]], '#E7D1A9');
    polygon(ctx, [[26, 87], [37, 49], [74, 33], [133, 33], [171, 49], [190, 83], [171, 105], [48, 108]], '#91A979');
    polygon(ctx, [[40, 81], [50, 52], [84, 40], [132, 42], [161, 57], [177, 81], [157, 97], [58, 99]], '#A8B98B');
    littleTree(ctx, 55, 83, 1.05, false);
    littleTree(ctx, 154, 82, 0.95, false);
    littleTree(ctx, 112, 63, 0.8, false);
    blocks(ctx, P.leafDark, [[72, 91, 15, 8], [136, 91, 18, 8]]);
    flowerPatch(ctx, 83, 106, 53, 224, false);
    rect(ctx, 102, 99, 16, 132, P.woodDark); rect(ctx, 104, 100, 12, 128, P.woodLight);
    for (let y = 103; y < 230; y += 12) {
      rect(ctx, 99, y, 22, 8, P.wood); rect(ctx, 100, y, 20, 2, P.woodLight); rect(ctx, 100, y + 6, 20, 1, P.woodDark);
    }
    rect(ctx, 96, 118, 4, 17, P.woodDark); rect(ctx, 126, 118, 4, 17, P.woodDark);
    rect(ctx, 96, 197, 4, 18, P.woodDark); rect(ctx, 126, 197, 4, 18, P.woodDark);
    rect(ctx, 91, 128, 40, 2, P.cream); rect(ctx, 91, 207, 40, 2, P.cream);
    pixelText(ctx, 'PULAU', 110, 79, 1, P.forest);
  }

  function drawBoatRunner(ctx, x, y, options) {
    if (!ctx) return;
    const opts = options || {};
    drawLocal(ctx, x, y, 48, 76, positive(opts.scale, 1), 'center', function (c) { paintRunnerBoat(c, finite(opts.time, 0), opts.bump === true); }, false);
  }
  function drawRock(ctx, x, y, options) {
    if (!ctx) return;
    drawLocal(ctx, x, y, 54, 42, positive((options || {}).scale, 1), 'center', paintRock, false);
  }
  function drawSmallIsland(ctx, x, y, options) {
    if (!ctx) return;
    drawLocal(ctx, x, y, 70, 54, positive((options || {}).scale, 1), 'center', paintSmallIsland, false);
  }
  function drawDestinationIsland(ctx, x, y, options) {
    if (!ctx) return;
    drawLocal(ctx, x, y, 220, 230, positive((options || {}).scale, 1), 'center', paintDestinationIsland, false);
  }

  function paintMeeting(ctx) {
    rect(ctx, 0, 0, 640, 360, '#D5B29B');
    rect(ctx, 0, 65, 640, 63, '#E8C6A4');
    rect(ctx, 0, 123, 640, 69, '#F1D6AE');
    oval(ctx, 337, 78, 24, 24, '#F0D2A4');
    oval(ctx, 337, 78, 17, 17, '#F7E2B8');
    cloud(ctx, 39, 24, 1, '#CEB6A2', '#F3DBBC');
    cloud(ctx, 446, 20, 1, '#CEB6A2', '#F3DBBC');
    hill(ctx, -51, 110, 263, 54, '#A9AB8C');
    hill(ctx, 253, 115, 214, 42, '#B9B498');
    hill(ctx, 429, 112, 251, 59, '#9EA88A');
    rect(ctx, 0, 148, 640, 45, '#7EA5A0');
    rect(ctx, 0, 151, 640, 8, '#A6BBB0');
    island(ctx, -44, 133, 207, 29, '#8C9E88');
    island(ctx, 431, 127, 258, 35, '#8E9F88');
    // A tiny, fictional sail in the strait, not a claimed real location.
    polygon(ctx, [[282, 150], [282, 171], [270, 171]], P.cream);
    rect(ctx, 283, 151, 1, 22, P.woodDark);
    polygon(ctx, [[266, 174], [299, 174], [294, 179], [273, 179]], P.woodDark);
    rect(ctx, 0, 188, 640, 141, '#B3B88B');
    rect(ctx, 0, 291, 640, 31, '#B9B38A');
    rect(ctx, 0, 320, 640, 40, P.water);
    rect(ctx, 0, 345, 640, 15, P.waterDeep);
    bush(ctx, -15, 153, 111, 40, true);
    bush(ctx, 144, 145, 100, 43, true);
    bush(ctx, 332, 148, 69, 38, true);
    house(ctx, 579, 186, 0.85, 'roof', true);
    littleTree(ctx, 42, 191, 1.09, true);
    tree(ctx, 156, 194, 1.15, true, 402);
    tree(ctx, 265, 184, 0.99, true, 590);
    littleTree(ctx, 350, 185, 0.88, true);
    tree(ctx, 614, 198, 1.0, true, 505);
    bush(ctx, 101, 177, 91, 23, true);
    bush(ctx, 203, 173, 83, 24, true);
    bush(ctx, 544, 179, 52, 22, true);
    // Long, unobstructed promenade. No scenery is placed in x65..575/y200..285.
    blocks(ctx, '#A8997D', [[0, 200, 640, 93], [39, 197, 563, 7], [35, 285, 575, 9]]);
    blocks(ctx, '#E2CEAA', [[0, 204, 640, 83], [40, 201, 562, 6], [37, 282, 570, 8]]);
    blocks(ctx, '#ECD8B6', [[23, 210, 594, 66], [61, 203, 531, 8], [64, 276, 520, 10]]);
    blocks(ctx, '#DCC4A2', [[107, 236, 32, 2], [227, 220, 18, 2], [328, 273, 24, 2], [408, 253, 31, 2], [529, 275, 21, 2]]);
    // A quiet low stone edge behind the path, never a foreground obstruction.
    for (let x = 5; x < 640; x += 23) {
      rect(ctx, x, 197, 19, 3, '#B4A78B');
      rect(ctx, x + 2, 197, 13, 1, '#E3D0AF');
    }
    flowerPatch(ctx, 71, 195, 67, 589, true);
    flowerPatch(ctx, 199, 193, 73, 291, true);
    flowerPatch(ctx, 377, 195, 64, 627, true);
    // Leave x460..520 above the path calm for Renata's placement at (490,220).
    stones(ctx, 15, 288, 3, 48);
    stones(ctx, 549, 291, 4, 354);
    flowerPatch(ctx, 69, 313, 79, 532, true);
    flowerPatch(ctx, 303, 313, 80, 317, true);
    flowerPatch(ctx, 526, 314, 69, 592, true);
    drawProp(ctx, 'bench', 237, 320, { scale: 0.95 });
    drawProp(ctx, 'flowerpot', 35, 291, { scale: 0.89 });
    drawProp(ctx, 'shell', 412, 314, { scale: 0.9 });
    drawProp(ctx, 'lamp', 613, 302, { scale: 0.88 });
    blocks(ctx, P.grassShade, [[0, 318, 640, 3], [29, 306, 16, 2], [279, 308, 11, 2], [461, 310, 15, 2]]);
    blocks(ctx, P.foam, [[4, 322, 61, 2], [150, 322, 47, 2], [266, 322, 49, 2], [429, 322, 41, 2], [570, 322, 62, 2]]);
  }

  function drawBackground(ctx, scene, options) {
    if (!ctx) return;
    const opts = options || {};
    const reduced = opts.reducedMotion === true;
    const t = reduced ? 0 : finite(opts.time, 0) * 1000;
    const distance = reduced ? 0 : finite(opts.distance, 0);
    let name = scene || 'village';
    if (['village', 'village-evening', 'chat', 'bus', 'ferry', 'ferry-runner', 'meeting'].indexOf(name) < 0) name = 'village';
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (name === 'village' || name === 'village-evening') {
      layer(ctx, 'background-' + name, 640, 360, function (c) {
        paintVillage(c, name === 'village-evening');
      });
      waterMotion(ctx, name, t);
      if (name === 'village-evening' && !reduced) {
        const glints = [[335, 189], [367, 205], [552, 213], [317, 223], [584, 176]];
        for (let i = 0; i < glints.length; i++) {
          const rise = Math.round(Math.sin(t * 0.0008 + i * 2) * 2);
          rect(ctx, glints[i][0], glints[i][1] + rise, i % 2 ? 1 : 2, 1, P.goldLight);
        }
      }
    } else if (name === 'chat') {
      layer(ctx, 'background-chat', 640, 360, paintChat);
    } else if (name === 'bus') {
      paintBusBackground(ctx, t, distance);
    } else if (name === 'ferry') {
      layer(ctx, 'ferry-base', 640, 360, paintFerryBase);
      waterMotion(ctx, 'ferry', t);
      layer(ctx, 'ferry-boat', 640, 360, paintFerryBoat);
      ferryFoam(ctx, t);
    } else if (name === 'ferry-runner') {
      layer(ctx, 'runner-sea', 640, 360, paintRunnerSea);
      runnerWater(ctx, t, distance);
    } else if (name === 'meeting') {
      layer(ctx, 'background-meeting', 640, 360, paintMeeting);
      waterMotion(ctx, 'meeting', t);
    }
    ctx.restore();
  }

  // -----------------------------------------------------------------------
  // Character sprites. Fixed, human proportions and distinctive silhouettes.
  // -----------------------------------------------------------------------

  function humanLegs(ctx, id, step, crab) {
    const tata = id === 'tata';
    const left = step === 1 ? 1 : 0;
    const right = step === 3 ? 1 : 0;
    const lx = crab && step === 1 ? 8 : step === 1 ? 9 : 10;
    const rx = crab && step === 3 ? 20 : step === 3 ? 19 : 18;
    if (tata) {
      rect(ctx, lx, 33 - left, 6, 5, P.trousers);
      rect(ctx, rx, 33 - right, 5, 5, P.trousers);
      rect(ctx, lx + 4, 34 - left, 2, 3, P.trousersShade);
      rect(ctx, rx + 3, 34 - right, 2, 3, P.trousersShade);
    } else {
      rect(ctx, lx, 35 - left, 5, 3, P.skin);
      rect(ctx, rx, 35 - right, 4, 3, P.skinShade);
    }
    rect(ctx, lx - 1, 37 - left, 7, 2, P.backpackDark);
    rect(ctx, rx, 37 - right, 7, 2, P.backpackDark);
    rect(ctx, lx, 37 - left, 4, 1, P.backpack);
    rect(ctx, rx + 1, 37 - right, 4, 1, P.backpack);
  }

  function tataHead(ctx, back) {
    blocks(ctx, P.hair, [[10, 1, 12, 2], [7, 3, 18, 11], [6, 6, 20, 10], [9, 16, 15, 4]]);
    if (back) {
      blocks(ctx, P.skin, [[7, 12, 3, 4], [23, 12, 3, 4]]);
      rect(ctx, 13, 18, 7, 4, P.skinShade);
      rect(ctx, 9, 4, 15, 13, P.hair);
      blocks(ctx, P.hairLight, [[11, 3, 10, 2], [9, 6, 3, 6], [13, 8, 7, 2]]);
      rect(ctx, 11, 16, 12, 3, P.hair);
      return;
    }
    blocks(ctx, P.skin, [[10, 7, 13, 12], [8, 10, 17, 8], [7, 12, 3, 4], [23, 12, 3, 4]]);
    blocks(ctx, P.skinLight, [[13, 8, 9, 4], [11, 11, 11, 6], [9, 12, 3, 3]]);
    blocks(ctx, P.hair, [[9, 5, 15, 3], [8, 7, 4, 5], [21, 8, 3, 4], [9, 17, 2, 2], [21, 17, 2, 2]]);
    blocks(ctx, P.hairLight, [[11, 3, 8, 2], [9, 5, 4, 1], [18, 5, 4, 1]]);
    blocks(ctx, P.ink, [[12, 12, 2, 2], [19, 12, 2, 2]]);
    rect(ctx, 12, 12, 1, 1, P.paper);
    rect(ctx, 19, 12, 1, 1, P.paper);
    blocks(ctx, P.blush, [[10, 15, 3, 1], [20, 15, 3, 1]]);
    rect(ctx, 16, 14, 1, 2, P.skinShade);
    rect(ctx, 14, 17, 5, 1, P.roseDark);
    rect(ctx, 15, 18, 3, 1, P.skinShade);
    rect(ctx, 14, 19, 5, 3, P.skinShade);
    rect(ctx, 14, 19, 4, 1, P.skinLight);
  }

  function renataHead(ctx, back) {
    blocks(ctx, P.hair, [[11, 1, 11, 2], [8, 3, 17, 6], [6, 8, 20, 16],
      [7, 22, 4, 10], [23, 22, 4, 10]]);
    blocks(ctx, P.hairLight, [[10, 3, 6, 1], [19, 4, 4, 1], [8, 11, 1, 12], [24, 12, 1, 12]]);
    if (back) {
      rect(ctx, 9, 5, 14, 24, P.hair);
      rect(ctx, 7, 12, 4, 18, P.hair);
      rect(ctx, 22, 12, 4, 18, P.hair);
      blocks(ctx, P.hairLight, [[11, 3, 10, 2], [10, 8, 2, 16], [21, 8, 1, 15]]);
      blocks(ctx, P.skin, [[6, 12, 2, 4], [24, 12, 2, 4]]);
      rect(ctx, 11, 28, 12, 2, P.hair);
      return;
    }
    blocks(ctx, P.skin, [[11, 7, 12, 12], [10, 10, 13, 8], [9, 12, 2, 4], [23, 12, 2, 4]]);
    blocks(ctx, P.skinLight, [[13, 8, 8, 4], [12, 11, 9, 6]]);
    blocks(ctx, P.hair, [[9, 5, 15, 3], [9, 8, 4, 4], [21, 8, 3, 6], [10, 16, 2, 5], [22, 16, 2, 5]]);
    rect(ctx, 12, 4, 8, 2, P.hairLight);
    rect(ctx, 11, 5, 4, 1, P.hairLight);
    blocks(ctx, P.ink, [[12, 12, 2, 2], [19, 12, 2, 2]]);
    rect(ctx, 12, 12, 1, 1, P.paper);
    rect(ctx, 19, 12, 1, 1, P.paper);
    blocks(ctx, P.blush, [[10, 15, 3, 1], [20, 15, 3, 1]]);
    rect(ctx, 16, 14, 1, 2, P.skinShade);
    rect(ctx, 14, 17, 5, 1, P.roseDark);
    rect(ctx, 15, 18, 3, 1, P.skinShade);
    rect(ctx, 14, 19, 5, 3, P.skinShade);
    rect(ctx, 14, 19, 4, 1, P.skinLight);
    rect(ctx, 24, 15, 1, 1, P.goldLight);
  }

  function humanFront(ctx, id, step, back, crab) {
    const tata = id === 'tata';
    const lift = step === 1 ? 1 : step === 3 ? -1 : 0;
    const sway = crab && step > 0 ? (step === 1 ? -1 : step === 3 ? 1 : 0) : 0;
    const bob = crab && step === 2 ? -1 : 0;
    rect(ctx, 5, 38, 23, 1, '#879573');
    rect(ctx, 8, 37, 18, 2, '#9DA587');
    ctx.save();
    if (crab) ctx.translate(sway, bob);
    if (tata) {
      blocks(ctx, P.backpackDark, [[5, 23, 8, 11], [4, 25, 3, 7]]);
      blocks(ctx, P.backpack, [[6, 23, 7, 9], [6, 22, 6, 3]]);
    } else {
      blocks(ctx, P.hair, [[6, 12, 4, 20], [23, 12, 4, 20], [6, 28, 5, 4], [22, 28, 5, 4]]);
    }
    humanLegs(ctx, id, step, crab);
    const shirt = tata ? P.tataBlue : P.rose;
    const shade = tata ? P.tataBlueDark : P.roseShade;
    const light = tata ? P.tataBlueLight : P.roseLight;
    blocks(ctx, shade, [[8, 23, 4, 7 + lift], [22, 23, 4, 7 - lift]]);
    blocks(ctx, shirt, [[7, 23, 5, 6 + lift], [22, 23, 5, 6 - lift], [10, 22, 14, 11]]);
    rect(ctx, 8, 23, 3, 2, light);
    rect(ctx, 23, 23, 3, 2, light);
    blocks(ctx, P.skin, [[7, 29 + lift, 4, 4], [23, 29 - lift, 4, 4]]);
    blocks(ctx, P.skinLight, [[8, 29 + lift, 2, 2], [23, 29 - lift, 2, 2]]);
    if (!tata) {
      blocks(ctx, P.trousersShade, [[11, 29, 12, 6], [8, 33, 18, 3]]);
      blocks(ctx, P.trousers, [[11, 29, 10, 6], [9, 33, 16, 2]]);
      blocks(ctx, P.trousersShade, [[12, 32, 1, 3], [17, 31, 2, 5], [23, 33, 1, 2]]);
      rect(ctx, 11, 29, 11, 1, P.roseShade);
    } else {
      rect(ctx, 10, 32, 14, 2, P.tataBlueDark);
      rect(ctx, 12, 31, 10, 1, P.tataBlueLight);
    }
    if (tata) {
      tataHead(ctx, back);
    } else {
      renataHead(ctx, back);
    }
    if (tata && back) {
      rect(ctx, 9, 22, 14, 12, P.backpackDark);
      rect(ctx, 10, 22, 12, 10, P.backpack);
      blocks(ctx, P.backpackLight, [[11, 23, 10, 2], [11, 27, 10, 1]]);
      rect(ctx, 11, 28, 10, 4, P.backpackDark);
      rect(ctx, 12, 28, 8, 3, P.backpack);
      rect(ctx, 13, 29, 6, 1, P.gold);
    } else if (tata) {
      blocks(ctx, P.backpack, [[10, 21, 3, 12], [21, 21, 3, 10]]);
      blocks(ctx, P.backpackLight, [[10, 22, 1, 8], [21, 22, 1, 6]]);
      blocks(ctx, light, [[13, 22, 3, 2], [17, 22, 3, 2]]);
      rect(ctx, 16, 24, 1, 7, shade);
      rect(ctx, 16, 26, 1, 1, P.cream);
      rect(ctx, 16, 29, 1, 1, P.cream);
      rect(ctx, 6, 27, 5, 3, P.backpackDark);
      rect(ctx, 7, 27, 3, 2, P.backpackLight);
    } else {
      if (back) {
        rect(ctx, 10, 23, 13, 7, P.hair);
        rect(ctx, 9, 27, 15, 3, P.hair);
        rect(ctx, 11, 25, 1, 4, P.hairLight);
      } else {
        blocks(ctx, light, [[13, 22, 3, 2], [17, 22, 3, 2]]);
        rect(ctx, 15, 24, 3, 1, shade);
        blocks(ctx, P.cream, [[17, 26, 2, 2], [16, 27, 4, 1]]);
        rect(ctx, 17, 27, 1, 1, P.gold);
      }
    }
    ctx.restore();
  }

  function humanSide(ctx, id, step) {
    const tata = id === 'tata';
    const lift = step === 1 ? 1 : step === 3 ? -1 : 0;
    rect(ctx, 5, 38, 23, 1, '#879573');
    rect(ctx, 7, 37, 19, 2, '#9DA587');
    if (tata) {
      blocks(ctx, P.backpackDark, [[18, 21, 9, 12], [20, 20, 6, 2]]);
      blocks(ctx, P.backpack, [[19, 22, 7, 10], [22, 24, 4, 6]]);
    } else {
      blocks(ctx, P.hair, [[11, 3, 15, 27], [20, 27, 5, 6]]);
    }
    const l1 = step === 1 ? 1 : 0;
    const l2 = step === 3 ? 1 : 0;
    if (tata) {
      rect(ctx, 9, 33 - l1, 6, 5, P.trousers);
      rect(ctx, 17, 33 - l2, 5, 5, P.trousers);
      rect(ctx, 13, 34 - l1, 2, 3, P.trousersShade);
      rect(ctx, 20, 34 - l2, 2, 3, P.trousersShade);
    } else {
      blocks(ctx, P.trousersShade, [[8, 29, 16, 6], [7, 33, 17, 3]]);
      blocks(ctx, P.trousers, [[9, 29, 13, 6], [8, 33, 15, 2]]);
      blocks(ctx, P.trousersShade, [[13, 31, 1, 5], [20, 33, 1, 2]]);
      rect(ctx, 10, 35 - l1, 5, 3, P.skin);
      rect(ctx, 18, 35 - l2, 4, 3, P.skinShade);
    }
    blocks(ctx, P.backpackDark, [[7, 37 - l1, 8, 2], [17, 37 - l2, 8, 2]]);
    blocks(ctx, P.backpack, [[8, 37 - l1, 4, 1], [18, 37 - l2, 4, 1]]);
    const shirt = tata ? P.tataBlue : P.rose;
    const shade = tata ? P.tataBlueDark : P.roseShade;
    const light = tata ? P.tataBlueLight : P.roseLight;
    rect(ctx, 9, 22, 14, 10, shirt);
    rect(ctx, 11, 31, 11, 2, shade);
    rect(ctx, 6, 23, 6, 7 + lift, shirt);
    rect(ctx, 6, 24, 2, 4 + lift, light);
    rect(ctx, 5, 29 + lift, 5, 4, P.skin);
    rect(ctx, 5, 29 + lift, 3, 2, P.skinLight);
    rect(ctx, 12, 18, 6, 6, P.skinShade);
    rect(ctx, 12, 19, 5, 2, P.skinLight);
    blocks(ctx, light, [[10, 22, 5, 2], [15, 22, 3, 1]]);
    if (tata) {
      blocks(ctx, P.hair, [[9, 1, 9, 2], [6, 3, 16, 3], [4, 6, 20, 12]]);
      blocks(ctx, P.skin, [[5, 8, 15, 11], [3, 13, 4, 3]]);
      blocks(ctx, P.skinLight, [[5, 9, 10, 7], [3, 13, 2, 1]]);
      blocks(ctx, P.skinShade, [[17, 11, 3, 5], [16, 15, 2, 3]]);
      blocks(ctx, P.hair, [[5, 6, 13, 3], [13, 8, 6, 7], [18, 13, 3, 4]]);
      blocks(ctx, P.hairLight, [[9, 3, 8, 2], [6, 5, 5, 1]]);
      blocks(ctx, P.ink, [[6, 12, 2, 2]]);
      rect(ctx, 6, 12, 1, 1, P.paper);
      rect(ctx, 5, 15, 4, 1, P.blush);
      rect(ctx, 4, 17, 4, 1, P.roseDark);
      rect(ctx, 15, 22, 3, 10, P.backpackDark);
      rect(ctx, 15, 22, 2, 8, P.backpackLight);
      rect(ctx, 19, 26, 6, 4, P.backpackDark);
      rect(ctx, 20, 26, 4, 2, P.backpackLight);
    } else {
      blocks(ctx, P.hair, [[10, 1, 12, 2], [7, 3, 17, 5], [16, 8, 10, 21], [21, 25, 5, 6]]);
      blocks(ctx, P.skin, [[5, 8, 13, 11], [3, 12, 4, 3]]);
      blocks(ctx, P.skinLight, [[5, 9, 10, 7], [3, 12, 2, 1]]);
      blocks(ctx, P.skinShade, [[15, 12, 3, 4]]);
      blocks(ctx, P.hair, [[5, 6, 13, 3], [10, 8, 3, 4], [17, 8, 8, 22]]);
      rect(ctx, 12, 3, 9, 2, P.hairLight);
      rect(ctx, 7, 5, 5, 1, P.hairLight);
      rect(ctx, 22, 12, 2, 14, P.hairLight);
      rect(ctx, 5, 12, 2, 2, P.ink);
      rect(ctx, 5, 12, 1, 1, P.paper);
      rect(ctx, 4, 15, 4, 1, P.blush);
      rect(ctx, 4, 17, 4, 1, P.roseDark);
      rect(ctx, 16, 15, 1, 1, P.goldLight);
      rect(ctx, 8, 29, 12, 1, P.roseShade);
    }
  }

  function drawCharacter(ctx, id, x, y, options) {
    if (!ctx) return;
    const opts = options || {};
    const direction = unitDirection(opts.direction);
    const step = frame(opts.step);
    const scale = positive(opts.scale, 1);
    if (id === 'boku' || id === 'momo') {
      drawCat(ctx, id, x, y, direction, step, scale);
      return;
    }
    const person = id === 'renata' ? 'renata' : 'tata';
    // The game's default is always a front-facing sprite, including movement.
    const frontFacing = opts.frontFacing !== false && opts.allowTurn !== true;
    const crabWalk = frontFacing && opts.crabWalk === true && step > 0;
    drawLocal(ctx, x, y, 32, 40, scale, 'bottom', function (c) {
      if (frontFacing) humanFront(c, person, step, false, crabWalk);
      else if (direction === 'left' || direction === 'right') humanSide(c, person, step);
      else humanFront(c, person, step, direction === 'up', false);
    }, !frontFacing && direction === 'right');
  }

  function catColors(id) {
    const momo = id === 'momo';
    return {
      fur: momo ? P.momo : P.boku,
      shade: momo ? P.momoShade : P.bokuShade,
      light: momo ? P.momoLight : P.bokuLight,
      outline: momo ? P.catOutline : P.bokuOutline,
      eye: momo ? P.catEye : P.catDot,
      ear: momo ? P.momoEar : P.bokuEar,
      nose: P.catNose,
      dot: momo ? null : P.catDot,
      shadow: momo ? P.catShadow : P.bokuShade
    };
  }

  function catShadow(ctx, id) {
    blocks(ctx, catColors(id).shadow, [[3, 19, 20, 1], [5, 18, 16, 1]]);
  }

  function catFront(ctx, id, step, back) {
    const c = catColors(id);
    const dy = step === 1 ? 1 : 0;
    const dy2 = step === 3 ? 1 : 0;
    catShadow(ctx, id);
    blocks(ctx, c.outline, [[19, 9, 3, 7], [20, 6, 2, 4], [18, 7, 4, 3]]);
    blocks(ctx, c.fur, [[20, 10, 1, 5], [20, 7, 1, 3], [19, 8, 2, 1]]);
    if (c.dot) rect(ctx, 20, 8, 1, 3, c.dot);
    blocks(ctx, c.fur, [[7, 13, 12, 4], [6, 16 - dy, 4, 3], [15, 16 - dy2, 4, 3]]);
    blocks(ctx, c.light, [[6, 16 - dy, 4, 2], [15, 16 - dy2, 4, 2]]);
    polygon(ctx, [[2, 9], [3, 1], [5, 1], [9, 6], [15, 6], [19, 1], [21, 1], [22, 9]], c.outline);
    polygon(ctx, [[4, 3], [7, 6], [4, 9]], c.fur);
    polygon(ctx, [[17, 6], [20, 3], [21, 9]], c.fur);
    polygon(ctx, [[4, 4], [6, 6], [4, 8]], c.ear);
    polygon(ctx, [[18, 6], [20, 4], [20, 8]], c.ear);
    // A full fur fill sits inside the outline, so Boku stays predominantly white.
    blocks(ctx, c.outline, [[4, 6, 16, 10], [2, 9, 20, 5], [4, 14, 16, 2]]);
    blocks(ctx, c.fur, [[5, 7, 14, 8], [3, 10, 18, 3], [5, 14, 14, 1]]);
    rect(ctx, 7, 7, 10, 2, c.light);
    if (c.dot) blocks(ctx, c.dot, [[8, 7, 2, 2], [16, 12, 2, 2], [13, 15, 2, 2]]);
    if (!back) {
      blocks(ctx, c.eye, [[6, 9, 2, 2], [16, 9, 2, 2]]);
      rect(ctx, 6, 9, 1, 1, c.light); rect(ctx, 16, 9, 1, 1, c.light);
      blocks(ctx, c.light, [[8, 12, 4, 3], [13, 12, 4, 3]]);
      rect(ctx, 11, 12, 2, 1, c.nose);
      blocks(ctx, c.outline, [[11, 14, 2, 1], [10, 15, 1, 1], [13, 15, 1, 1]]);
      blocks(ctx, c.outline, [[1, 11, 4, 1], [19, 11, 4, 1], [2, 14, 3, 1], [19, 14, 3, 1]]);
    } else {
      rect(ctx, 9, 15, 6, 2, c.fur);
      if (c.dot) rect(ctx, 8, 7, 3, 3, c.dot);
    }
  }

  function catSide(ctx, id, step) {
    const c = catColors(id);
    const dy = step === 1 ? 1 : 0;
    const dy2 = step === 3 ? 1 : 0;
    catShadow(ctx, id);
    blocks(ctx, c.outline, [[19, 8, 3, 8], [20, 5, 2, 5], [18, 6, 4, 3]]);
    blocks(ctx, c.fur, [[20, 9, 1, 6], [20, 6, 1, 4], [19, 7, 2, 1]]);
    blocks(ctx, c.outline, [[9, 9, 14, 8], [2, 6, 14, 9], [1, 9, 15, 5]]);
    blocks(ctx, c.fur, [[10, 10, 12, 6], [3, 7, 12, 7], [2, 10, 13, 3], [9, 15 - dy, 4, 3], [17, 15 - dy2, 4, 3]]);
    blocks(ctx, c.light, [[9, 16 - dy, 4, 2], [17, 16 - dy2, 4, 2]]);
    polygon(ctx, [[2, 9], [3, 1], [7, 5], [9, 8]], c.outline);
    polygon(ctx, [[10, 7], [14, 1], [17, 9]], c.outline);
    polygon(ctx, [[3, 3], [6, 6], [3, 9]], c.fur);
    polygon(ctx, [[11, 6], [14, 3], [16, 9]], c.fur);
    blocks(ctx, c.ear, [[4, 4, 1, 3], [13, 5, 2, 2]]);
    rect(ctx, 5, 7, 6, 2, c.light);
    rect(ctx, 4, 9, 2, 2, c.eye); rect(ctx, 4, 9, 1, 1, c.light);
    rect(ctx, 2, 12, 2, 1, c.nose);
    blocks(ctx, c.light, [[3, 13, 5, 2], [2, 11, 3, 2]]);
    blocks(ctx, c.outline, [[0, 11, 4, 1], [1, 14, 3, 1]]);
    if (c.dot) blocks(ctx, c.dot, [[20, 7, 1, 3], [9, 7, 3, 2], [11, 12, 3, 2], [16, 11, 3, 3]]);
  }

  function drawCat(ctx, id, x, y, direction, step, scale) {
    drawLocal(ctx, x, y, 24, 20, scale, 'bottom', function (c) {
      if (direction === 'left' || direction === 'right') catSide(c, id, step);
      else catFront(c, id, step, direction === 'up');
    }, direction === 'right');
  }

  // -----------------------------------------------------------------------
  // Portraits use the same dark eyes, blush, hair, wardrobe and cat markings.
  // -----------------------------------------------------------------------

  function portraitBackdrop(ctx, id) {
    const color = id === 'tata' ? '#DAE8ED' : id === 'renata' ? P.roseSoft : id === 'boku' ? '#F1E8D4' : '#F2E1CA';
    rect(ctx, 0, 0, 64, 64, color);
    blocks(ctx, id === 'renata' ? '#E6C7BD' : '#C8D7C2', [[4, 5, 3, 3], [55, 9, 2, 2], [6, 41, 2, 2], [55, 38, 2, 2]]);
    leafSprig(ctx, 8, 43, '#A8B89B', '#C2CCB1');
    leafSprig(ctx, 55, 46, '#A8B89B', '#C2CCB1');
    flower(ctx, 57, 20, id === 'renata' ? '#D4A39B' : '#D9C397');
    rect(ctx, 0, 0, 64, 1, id === 'renata' ? '#DCC1B6' : '#C4D0BF');
    rect(ctx, 0, 63, 64, 1, '#C1C9B6');
    rect(ctx, 0, 0, 1, 64, '#C4D0BF');
    rect(ctx, 63, 0, 1, 64, '#C4D0BF');
  }

  function tataPortrait(ctx) {
    blocks(ctx, P.backpackDark, [[15, 49, 36, 15], [11, 55, 43, 9]]);
    rect(ctx, 16, 48, 33, 16, P.backpack);
    rect(ctx, 27, 41, 13, 12, P.skinShade);
    rect(ctx, 28, 42, 11, 7, P.skinLight);
    blocks(ctx, P.hair, [[21, 5, 23, 3], [15, 8, 35, 9], [12, 13, 41, 24], [15, 32, 6, 13], [44, 31, 7, 14]]);
    blocks(ctx, P.skin, [[19, 15, 28, 26], [16, 23, 34, 11], [12, 24, 5, 8], [47, 24, 5, 8]]);
    blocks(ctx, P.skinLight, [[23, 17, 22, 23], [19, 23, 28, 10], [17, 24, 4, 4]]);
    blocks(ctx, P.skinShade, [[47, 25, 3, 6], [15, 27, 2, 3]]);
    blocks(ctx, P.hair, [[18, 10, 29, 5], [17, 14, 7, 11], [42, 14, 6, 10], [19, 12, 25, 4]]);
    blocks(ctx, P.hairLight, [[22, 8, 16, 2], [16, 12, 7, 2], [18, 17, 3, 6], [32, 11, 12, 1]]);
    blocks(ctx, P.hair, [[23, 15, 7, 2], [35, 14, 8, 2]]);
    blocks(ctx, P.ink, [[23, 25, 4, 5], [39, 25, 4, 5]]);
    blocks(ctx, P.paper, [[23, 25, 2, 2], [39, 25, 2, 2]]);
    blocks(ctx, P.hairLight, [[22, 22, 6, 1], [39, 22, 5, 1]]);
    blocks(ctx, P.blush, [[19, 32, 7, 3], [40, 32, 7, 3]]);
    rect(ctx, 33, 30, 2, 4, P.skinShade);
    rect(ctx, 32, 30, 1, 3, P.skinLight);
    rect(ctx, 28, 37, 12, 2, P.roseDark);
    rect(ctx, 30, 39, 8, 1, P.skinShade);
    rect(ctx, 31, 37, 6, 1, P.paper);
    blocks(ctx, P.tataBlue, [[17, 49, 32, 15], [11, 55, 43, 9], [7, 61, 50, 3]]);
    blocks(ctx, P.tataBlueDark, [[15, 56, 4, 8], [48, 56, 5, 8], [32, 53, 2, 11]]);
    blocks(ctx, P.tataBlueLight, [[24, 47, 8, 5], [35, 47, 8, 5], [21, 52, 8, 2], [36, 52, 8, 2]]);
    blocks(ctx, P.backpack, [[16, 49, 5, 15], [44, 49, 5, 15]]);
    blocks(ctx, P.backpackLight, [[16, 49, 2, 11], [44, 49, 2, 11], [20, 55, 2, 6], [43, 55, 2, 6]]);
    blocks(ctx, P.backpackDark, [[16, 56, 5, 4], [44, 56, 5, 4]]);
    blocks(ctx, P.goldLight, [[17, 57, 3, 2], [45, 57, 3, 2]]);
    blocks(ctx, P.cream, [[32, 55, 2, 1], [32, 60, 2, 1]]);
  }

  function renataPortrait(ctx) {
    blocks(ctx, P.hair, [[21, 5, 25, 3], [15, 8, 37, 9], [11, 13, 44, 35], [9, 39, 47, 21], [12, 54, 10, 10], [43, 54, 10, 10]]);
    blocks(ctx, P.hairLight, [[21, 8, 13, 2], [15, 17, 2, 23], [49, 19, 2, 28], [11, 43, 2, 13], [51, 45, 2, 15]]);
    rect(ctx, 26, 41, 14, 11, P.skinShade);
    rect(ctx, 27, 42, 12, 7, P.skinLight);
    blocks(ctx, P.skin, [[20, 15, 27, 25], [17, 23, 33, 12], [14, 25, 5, 7], [46, 25, 5, 7]]);
    blocks(ctx, P.skinLight, [[23, 17, 22, 23], [20, 25, 26, 10], [16, 26, 3, 3]]);
    blocks(ctx, P.skinShade, [[47, 26, 3, 5], [15, 28, 2, 3]]);
    blocks(ctx, P.hair, [[18, 10, 29, 5], [17, 14, 9, 9], [15, 20, 8, 8], [37, 11, 11, 10], [45, 18, 5, 15], [14, 31, 5, 23], [45, 31, 6, 25]]);
    blocks(ctx, P.hairLight, [[22, 9, 12, 2], [17, 15, 2, 8], [41, 13, 5, 1], [15, 34, 1, 15], [49, 33, 1, 18]]);
    rect(ctx, 29, 15, 8, 3, P.skinLight);
    blocks(ctx, P.ink, [[23, 25, 4, 5], [39, 25, 4, 5]]);
    blocks(ctx, P.paper, [[23, 25, 2, 2], [39, 25, 2, 2]]);
    blocks(ctx, P.hairLight, [[22, 22, 6, 1], [39, 22, 5, 1]]);
    blocks(ctx, P.blush, [[19, 32, 7, 3], [40, 32, 7, 3]]);
    rect(ctx, 33, 30, 2, 4, P.skinShade);
    rect(ctx, 32, 30, 1, 3, P.skinLight);
    rect(ctx, 28, 37, 12, 2, P.roseDark);
    rect(ctx, 30, 39, 8, 1, P.skinShade);
    rect(ctx, 31, 37, 6, 1, P.paper);
    blocks(ctx, P.rose, [[18, 49, 30, 15], [12, 55, 42, 9], [8, 61, 48, 3]]);
    blocks(ctx, P.roseShade, [[14, 56, 5, 8], [49, 56, 5, 8], [28, 54, 1, 10], [40, 57, 1, 7]]);
    blocks(ctx, P.roseLight, [[24, 48, 8, 4], [35, 48, 8, 4], [22, 53, 6, 2], [37, 53, 6, 2]]);
    blocks(ctx, P.cream, [[37, 55, 3, 3], [36, 56, 5, 1], [24, 61, 21, 3]]);
    rect(ctx, 38, 56, 1, 1, P.gold);
    rect(ctx, 16, 32, 2, 2, P.goldLight);
    rect(ctx, 48, 32, 2, 2, P.goldLight);
    blocks(ctx, P.hair, [[10, 46, 7, 13], [48, 46, 7, 13]]);
    rect(ctx, 11, 47, 1, 9, P.hairLight);
    rect(ctx, 50, 48, 1, 10, P.hairLight);
  }

  function catPortrait(ctx, id) {
    const c = catColors(id);
    rect(ctx, 14, 48, 37, 16, c.shade);
    rect(ctx, 19, 47, 27, 17, c.fur);
    rect(ctx, 15, 55, 34, 9, c.fur);
    rect(ctx, 25, 50, 16, 14, c.light);
    polygon(ctx, [[10, 25], [11, 7], [16, 6], [29, 22]], c.outline);
    polygon(ctx, [[35, 22], [46, 6], [51, 7], [54, 26]], c.outline);
    polygon(ctx, [[15, 11], [20, 15], [23, 23], [14, 23]], c.ear);
    polygon(ctx, [[43, 15], [49, 11], [50, 24], [40, 23]], c.ear);
    blocks(ctx, c.fur, [[17, 17, 31, 31], [13, 24, 39, 20], [11, 30, 43, 10], [17, 39, 31, 10]]);
    blocks(ctx, c.light, [[21, 21, 23, 7], [19, 27, 27, 7]]);
    rect(ctx, 15, 37, 5, 7, c.shade); rect(ctx, 47, 37, 5, 7, c.shade);
    if (c.dot) blocks(ctx, c.dot, [[24, 20, 4, 4], [37, 18, 4, 4], [18, 40, 4, 4], [43, 36, 4, 4], [31, 51, 5, 5]]);
    blocks(ctx, c.eye, [[21, 29, 5, 4], [40, 29, 5, 4]]);
    blocks(ctx, c.light, [[21, 29, 2, 2], [40, 29, 2, 2]]);
    blocks(ctx, c.light, [[22, 36, 12, 8], [33, 36, 11, 8], [27, 35, 13, 5]]);
    rect(ctx, 31, 35, 5, 3, c.nose); rect(ctx, 32, 35, 3, 1, c.light);
    blocks(ctx, c.outline, [[33, 38, 2, 4], [28, 41, 5, 1], [35, 41, 5, 1], [29, 42, 3, 1], [36, 42, 3, 1]]);
    blocks(ctx, c.outline, [[9, 35, 12, 1], [10, 40, 11, 1], [45, 35, 11, 1], [44, 40, 11, 1]]);
  }

  function drawPortrait(ctx, id, x, y, size) {
    if (!ctx) return;
    const person = id === 'renata' ? 'renata' : id === 'boku' ? 'boku' : id === 'momo' ? 'momo' : 'tata';
    drawLocal(ctx, x, y, 64, 64, positive(size, 64) / 64, 'top-left', function (c) {
      portraitBackdrop(c, person);
      if (person === 'tata') tataPortrait(c);
      else if (person === 'renata') renataPortrait(c);
      else catPortrait(c, person);
    }, false);
  }

  // -----------------------------------------------------------------------
  // Props, bus and sign. All exports are painted, self-contained pixel art.
  // -----------------------------------------------------------------------

  function paintBench(ctx) {
    rect(ctx, 3, 26, 38, 2, '#8B9576');
    blocks(ctx, P.woodDark, [[5, 14, 5, 14], [34, 14, 5, 14], [4, 0, 4, 17], [36, 0, 4, 17]]);
    rect(ctx, 5, 2, 34, 10, P.woodDark);
    rect(ctx, 6, 3, 32, 8, P.wood);
    rect(ctx, 6, 3, 32, 2, P.woodLight);
    rect(ctx, 6, 7, 32, 1, P.woodDark);
    rect(ctx, 3, 14, 38, 7, P.woodDark);
    rect(ctx, 4, 14, 36, 4, P.woodLight);
    rect(ctx, 4, 18, 36, 1, P.wood);
    blocks(ctx, P.woodDark, [[9, 16, 3, 1], [27, 16, 3, 1], [5, 22, 5, 1], [34, 22, 5, 1]]);
    rect(ctx, 9, 4, 8, 1, P.backpack);
    rect(ctx, 25, 5, 7, 1, P.backpack);
  }

  function paintLifebuoy(ctx) {
    // The centre is transparent, not a filled imitation of the background.
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 24; x++) {
        const dx = x + 0.5 - 12;
        const dy = y + 0.5 - 12;
        const radius = Math.sqrt(dx * dx + dy * dy);
        if (radius > 10.8 || radius < 4.1) continue;
        let color = P.cream;
        if (radius > 9.3 || radius < 5.1) color = '#AA967A';
        else if (Math.abs(dx) < 2.8 || Math.abs(dy) < 2.8) color = P.rose;
        if (dy < -3 && dx < 0 && radius < 8.8) color = Math.abs(dx) < 2.8 ? P.roseLight : P.paper;
        if (dy > 4 && dx > 2 && radius < 8.5) color = Math.abs(dx) < 2.8 || Math.abs(dy) < 2.8 ? P.roseShade : '#D6C7A7';
        rect(ctx, x, y, 1, 1, color);
      }
    }
    blocks(ctx, P.woodLight, [[9, 0, 6, 1], [9, 23, 6, 1], [0, 10, 1, 4], [23, 10, 1, 4]]);
  }

  function paintFlowerpot(ctx) {
    rect(ctx, 4, 27, 17, 1, '#8D9878');
    line(ctx, 11, 16, 10, 4, 2, P.leafDark);
    line(ctx, 13, 16, 17, 6, 1, P.leafDark);
    polygon(ctx, [[10, 11], [3, 7], [4, 5], [10, 8]], P.leaf);
    polygon(ctx, [[13, 10], [19, 5], [21, 6], [16, 11]], P.leafLight);
    rect(ctx, 5, 17, 15, 10, P.clay);
    rect(ctx, 3, 14, 19, 4, P.clayLight);
    rect(ctx, 5, 14, 15, 2, P.woodDark);
    rect(ctx, 6, 18, 3, 8, P.clayLight);
    rect(ctx, 17, 18, 3, 8, '#A46D56');
    rect(ctx, 7, 26, 12, 2, '#A46D56');
    flower(ctx, 10, 7, P.roseLight, P.gold);
    flower(ctx, 17, 10, P.paper, P.gold);
    rect(ctx, 5, 10, 3, 2, P.leafLight);
  }

  function paintLamp(ctx) {
    rect(ctx, 6, 43, 13, 3, P.stoneDark);
    rect(ctx, 8, 40, 9, 4, P.forest);
    rect(ctx, 11, 15, 3, 26, P.forest);
    rect(ctx, 11, 18, 1, 21, '#8A9B7D');
    rect(ctx, 8, 0, 9, 3, P.forest);
    rect(ctx, 4, 3, 17, 3, P.forest);
    rect(ctx, 5, 6, 15, 9, P.forest);
    rect(ctx, 7, 6, 11, 9, P.goldLight);
    rect(ctx, 8, 7, 8, 6, '#F5E3BC');
    rect(ctx, 12, 5, 2, 11, P.forest);
    rect(ctx, 4, 15, 17, 3, P.forest);
    rect(ctx, 10, 18, 6, 2, P.forest);
    rect(ctx, 7, 7, 1, 6, P.paper);
  }

  function paintShell(ctx) {
    polygon(ctx, [[5, 0], [10, 1], [14, 4], [16, 7], [13, 10], [9, 12], [5, 10], [1, 8], [0, 4], [2, 1]], '#B79D7D');
    polygon(ctx, [[5, 1], [10, 2], [13, 4], [14, 7], [11, 9], [7, 10], [3, 7], [1, 4], [3, 2]], P.cream);
    line(ctx, 8, 9, 4, 3, 1, '#CCB08B');
    line(ctx, 9, 9, 7, 2, 1, '#CCB08B');
    line(ctx, 10, 8, 11, 3, 1, '#CCB08B');
    rect(ctx, 3, 3, 3, 1, P.paper);
    rect(ctx, 6, 9, 4, 2, P.woodLight);
  }

  function paintBag(ctx) {
    rect(ctx, 3, 23, 17, 1, '#919A7F');
    blocks(ctx, P.backpackDark, [[8, 0, 2, 5], [13, 0, 2, 5], [9, 0, 6, 1], [4, 4, 15, 18], [6, 2, 11, 3]]);
    rect(ctx, 5, 5, 13, 16, P.backpack);
    rect(ctx, 6, 4, 11, 3, P.backpackLight);
    rect(ctx, 16, 6, 3, 14, P.backpackDark);
    rect(ctx, 6, 12, 11, 8, P.backpackDark);
    rect(ctx, 7, 13, 9, 6, P.backpack);
    rect(ctx, 8, 12, 7, 1, P.gold);
    rect(ctx, 10, 12, 2, 2, P.goldLight);
    blocks(ctx, P.backpackLight, [[5, 6, 2, 6], [15, 6, 2, 6], [7, 5, 3, 1]]);
    blocks(ctx, P.goldLight, [[5, 9, 2, 2], [15, 9, 2, 2]]);
  }

  function paintMessage(ctx) {
    rect(ctx, 4, 4, 22, 16, '#B6B9A3');
    rect(ctx, 1, 1, 24, 18, P.woodDark);
    rect(ctx, 2, 2, 22, 16, P.paper);
    rect(ctx, 3, 3, 20, 1, P.cream);
    line(ctx, 2, 17, 10, 10, 1, '#DCC9AC');
    line(ctx, 23, 17, 16, 10, 1, '#DCC9AC');
    rect(ctx, 21, 2, 2, 2, '#D8D6C3');
    drawHeart(ctx, 13, 10, { scale: 0.5, filled: true });
    rect(ctx, 3, 18, 20, 1, P.cream);
  }

  function miniCat(ctx, id, x, y) {
    const c = catColors(id);
    rect(ctx, x + 1, y + 1, 6, 6, c.fur);
    blocks(ctx, c.fur, [[x, y, 2, 3], [x + 6, y, 2, 3]]);
    blocks(ctx, c.light, [[x + 2, y + 5, 4, 2]]);
    rect(ctx, x + 2, y + 3, 1, 1, c.eye); rect(ctx, x + 5, y + 3, 1, 1, c.eye);
    rect(ctx, x + 3, y + 4, 2, 1, c.nose);
    if (c.dot) blocks(ctx, c.dot, [[x + 3, y + 1, 2, 2], [x + 6, y + 6, 1, 2]]);
  }

  function paintCatPhoto(ctx) {
    rect(ctx, 2, 27, 31, 1, '#A5AB94');
    rect(ctx, 1, 0, 32, 26, P.woodDark);
    rect(ctx, 3, 2, 28, 22, P.cream);
    rect(ctx, 5, 4, 24, 18, '#DAE8ED');
    rect(ctx, 6, 17, 22, 4, '#B7C49E');
    rect(ctx, 9, 7, 3, 1, P.paper);
    rect(ctx, 22, 7, 4, 1, P.paper);
    miniCat(ctx, 'boku', 6, 9);
    miniCat(ctx, 'momo', 20, 9);
    rect(ctx, 16, 22, 2, 1, P.rose);
    rect(ctx, 3, 2, 28, 1, P.paper);
    rect(ctx, 2, 1, 1, 24, P.woodLight);
  }

  function drawProp(ctx, type, x, y, options) {
    if (!ctx) return;
    const opts = options || {};
    const s = positive(opts.scale, 1);
    if (type === 'bus') { drawBus(ctx, x, y, opts); return; }
    if (type === 'heart') { drawHeart(ctx, x, y, opts); return; }
    if (type === 'hole') { drawHole(ctx, x, y, opts.width); return; }
    if (type === 'sign' || type === 'dermaga-sign' || type === 'dermaga-finish') {
      drawSign(ctx, x, y, { text: opts.text || 'DERMAGA', finish: type === 'dermaga-finish' || opts.finish === true, scale: s });
      return;
    }
    const props = {
      bench: [44, 28, paintBench],
      lifebuoy: [24, 24, paintLifebuoy],
      flowerpot: [24, 28, paintFlowerpot],
      lamp: [24, 46, paintLamp],
      shell: [16, 12, paintShell],
      bag: [22, 24, paintBag],
      message: [26, 20, paintMessage],
      'cat-photo': [34, 28, paintCatPhoto],
      'dock-gate': [240, 220, function (c) { paintDockGate(c, { barrierOpen: 1 }); }],
      'boat-runner': [48, 76, function (c) { paintRunnerBoat(c, 0, false); }],
      rock: [54, 42, paintRock],
      'small-island': [70, 54, paintSmallIsland],
      'destination-island': [220, 230, paintDestinationIsland]
    };
    if (!Object.prototype.hasOwnProperty.call(props, type)) return;
    const prop = props[type];
    drawLocal(ctx, x, y, prop[0], prop[1], s, 'bottom', prop[2], false);
  }

  function tinyRahmad(ctx, x, y, driver) {
    blocks(ctx, P.hair, [[x + 1, y, 6, 2], [x, y + 2, 8, 4]]);
    rect(ctx, x + 1, y + 3, 6, 4, P.skinLight);
    rect(ctx, x + 2, y + 4, 1, 1, P.ink);
    rect(ctx, x + 5, y + 4, 1, 1, P.ink);
    rect(ctx, x + 2, y + 6, 4, 1, P.skin);
    rect(ctx, x, y + 8, 8, 5, P.tataBlue);
    rect(ctx, x + 1, y + 8, 6, 1, P.tataBlueLight);
    rect(ctx, x, y + 8, 2, 5, P.backpack);
    rect(ctx, x + 5, y + 8, 2, 5, P.backpackLight);
    if (driver) {
      rect(ctx, x + 2, y, 5, 1, P.cream);
      rect(ctx, x + 1, y + 1, 8, 1, P.cream);
      rect(ctx, x + 1, y + 12, 3, 2, P.skinLight);
    }
  }

  function busWheel(ctx, x) {
    blocks(ctx, P.ink, [[x - 10, 42, 20, 12], [x - 8, 37, 16, 20], [x - 6, 35, 12, 23]]);
    oval(ctx, x, 47, 8, 10, P.ink);
    blocks(ctx, '#4F5B52', [[x - 8, 43, 2, 8], [x - 5, 54, 10, 2], [x + 6, 43, 2, 8]]);
    oval(ctx, x, 47, 5, 5, '#B9C3AE');
    oval(ctx, x, 47, 3, 3, P.cream);
    rect(ctx, x - 1, 46, 3, 3, P.tataBlueDark);
    rect(ctx, x - 2, 44, 2, 1, P.paper);
  }

  function paintBus(ctx, bump) {
    blocks(ctx, P.forestDeep, [[9, 2, 83, 3], [4, 5, 95, 5], [1, 10, 102, 33], [0, 22, 4, 26], [98, 18, 6, 28]]);
    blocks(ctx, P.cream, [[4, 7, 95, 23], [2, 12, 100, 17], [4, 39, 94, 6]]);
    blocks(ctx, P.paper, [[10, 4, 81, 2], [5, 8, 89, 2]]);
    rect(ctx, 23, 0, 49, 2, P.woodDark);
    rect(ctx, 27, bump ? 1 : 0, 16, 4, P.backpackDark);
    rect(ctx, 28, bump ? 1 : 0, 14, 3, P.backpack);
    rect(ctx, 31, bump ? 1 : 0, 8, 1, P.backpackLight);
    rect(ctx, 49, 0, 17, 3, P.cream);
    rect(ctx, 51, 1, 13, 1, P.woodLight);
    // Three warm passenger windows, with actual faces inside the glass.
    const windows = [[9, 11, 17], [29, 11, 17], [49, 11, 17]];
    for (let i = 0; i < windows.length; i++) {
      const a = windows[i];
      rect(ctx, a[0], a[1], a[2], 18, P.woodDark);
      rect(ctx, a[0] + 2, a[1] + 2, a[2] - 4, 14, '#9EB8B7');
      rect(ctx, a[0] + 3, a[1] + 3, a[2] - 6, 3, P.glassLight);
      rect(ctx, a[0] + 3, a[1] + 6, 2, 3, '#CFDBCD');
      rect(ctx, a[0], 26, a[2], 2, P.cream);
    }
    tinyRahmad(ctx, 33, 13, false);
    // A second small passenger keeps the bus lived in without story text.
    rect(ctx, 55, 15, 8, 8, '#D5AA91');
    rect(ctx, 55, 13, 8, 4, P.hair);
    rect(ctx, 54, 15, 2, 11, P.hair);
    rect(ctx, 61, 16, 2, 10, P.hair);
    rect(ctx, 57, 18, 1, 1, P.ink);
    rect(ctx, 60, 18, 1, 1, P.ink);
    rect(ctx, 55, 22, 8, 4, P.rose);
    // Driver's cab, windshield and side door.
    rect(ctx, 69, 10, 17, 20, P.woodDark);
    rect(ctx, 71, 12, 13, 16, P.glass);
    rect(ctx, 72, 13, 10, 3, P.glassLight);
    tinyRahmad(ctx, 73, 14, true);
    rect(ctx, 87, 10, 11, 33, P.woodDark);
    rect(ctx, 89, 12, 7, 17, P.glass);
    rect(ctx, 90, 13, 5, 3, P.glassLight);
    line(ctx, 90, 26, 95, 26, 1, P.forest);
    rect(ctx, 89, 31, 7, 10, P.tataBlueDark);
    rect(ctx, 90, 31, 1, 8, P.tataBlueLight);
    rect(ctx, 90, 29, 3, 1, P.cream);
    // Blue body band, subtle stripe, lights, bumper and wheel arches.
    rect(ctx, 2, 28, 98, 14, P.tataBlue);
    rect(ctx, 3, 28, 96, 2, P.goldLight);
    rect(ctx, 3, 31, 93, 1, P.tataBlueLight);
    rect(ctx, 3, 40, 95, 4, P.tataBlueDark);
    rect(ctx, 5, 43, 93, 3, P.tataBlue);
    blocks(ctx, P.woodDark, [[11, 41, 24, 6], [72, 41, 22, 6]]);
    blocks(ctx, P.tataBlueDark, [[13, 39, 20, 5], [73, 39, 20, 5]]);
    rect(ctx, 2, 33, 3, 5, P.roseDark);
    rect(ctx, 2, 33, 2, 2, P.roseLight);
    rect(ctx, 98, 28, 5, 5, P.goldLight);
    rect(ctx, 99, 29, 3, 3, P.paper);
    rect(ctx, 0, 46, 8, 4, P.forestDeep);
    rect(ctx, 96, 44, 8, 5, P.forestDeep);
    rect(ctx, 83, 31, 3, 3, P.tataBlueDark);
    busWheel(ctx, 23);
    busWheel(ctx, 82);
    if (bump) {
      blocks(ctx, P.goldLight, [[12, 1, 5, 1], [92, 2, 2, 2], [94, 4, 2, 1]]);
      rect(ctx, 4, 9, 3, 1, P.paper);
    }
  }

  function drawBus(ctx, x, y, options) {
    if (!ctx) return;
    const opts = options || {};
    // (x,y) is left / lowest wheel edge, NOT centre / feet.
    drawLocal(ctx, x + 52, y, 104, 58, 1, 'bottom', function (c) {
      paintBus(c, opts.bump === true);
    }, false);
  }

  function drawHole(ctx, x, y, width) {
    if (!ctx) return;
    const w = Math.max(12, Math.round(positive(width, 46)));
    const left = Math.round(x - w / 2);
    const top = Math.round(y - 7);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(left, top);
    polygon(ctx, [[0, 5], [4, 3], [Math.max(6, w * 0.22), 3], [Math.max(7, w * 0.27), 1],
      [w - 11, 1], [w - 7, 3], [w - 2, 3], [w, 6], [w - 2, 10],
      [w - 7, 12], [7, 12], [2, 10]], P.roadShade);
    polygon(ctx, [[3, 5], [8, 4], [Math.max(9, w * 0.27), 3], [w - 12, 3],
      [w - 8, 5], [w - 3, 6], [w - 6, 10], [8, 10]], '#293A32');
    rect(ctx, 9, 8, Math.max(2, w - 18), 2, '#1F2E27');
    blocks(ctx, P.asphaltLight, [[1, 4, 4, 2], [Math.max(3, w * 0.3), 1, 6, 1], [w - 9, 2, 4, 2], [4, 11, 4, 1]]);
    line(ctx, 2, 3, 4, 1, 1, P.asphaltDark);
    line(ctx, w - 3, 4, w - 1, 2, 1, P.asphaltDark);
    ctx.restore();
  }

  function paintHeart(ctx, filled) {
    const outline = [[3, 1], [6, 1], [8, 3], [10, 1], [13, 1], [15, 4], [15, 7], [8, 14], [7, 14], [0, 7], [0, 4], [1, 2]];
    polygon(ctx, outline, P.roseDark);
    polygon(ctx, [[3, 2], [6, 2], [8, 4], [10, 2], [13, 2], [14, 4], [14, 6], [8, 12], [2, 6], [2, 4]], filled ? P.rose : P.roseSoft);
    if (filled) {
      polygon(ctx, [[8, 6], [12, 6], [13, 4], [14, 5], [14, 7], [8, 13], [6, 10]], P.roseShade);
      blocks(ctx, P.roseLight, [[3, 3, 3, 2], [2, 4, 2, 2]]);
      rect(ctx, 4, 3, 1, 1, P.paper);
    } else {
      blocks(ctx, P.paper, [[3, 3, 3, 2], [10, 3, 2, 1]]);
    }
  }

  function drawHeart(ctx, x, y, options) {
    if (!ctx) return;
    const opts = options || {};
    drawLocal(ctx, x, y, 16, 16, positive(opts.scale, 1), 'center', function (c) {
      paintHeart(c, opts.filled !== false);
    }, false);
  }

  const glyphs = Object.freeze({
    B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
    D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
    E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
    R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
    M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
    A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
    G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
    F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
    I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
    H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
    J: ['00001', '00001', '00001', '00001', '10001', '10001', '01110'],
    K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
    L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
    N: ['10001', '11001', '11001', '10101', '10011', '10011', '10001'],
    O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
    P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
    S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
    T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
    U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110']
  });

  function pixelText(ctx, text, center, y, scale, color) {
    const s = Math.max(1, Math.round(positive(scale, 1)));
    const width = (text.length * 6 - 1) * s;
    const left = Math.round(center - width / 2);
    for (let i = 0; i < text.length; i++) {
      const glyph = glyphs[text[i]];
      if (!glyph) continue;
      for (let yy = 0; yy < 7; yy++) {
        for (let xx = 0; xx < 5; xx++) {
          if (glyph[yy][xx] === '1') rect(ctx, left + (i * 6 + xx) * s, y + yy * s, s, s, color);
        }
      }
    }
  }

  function invitationPixelHeart(ctx, cx, cy, color, unit = 2) {
    const rows = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
    const width = 7 * unit, height = rows.length * unit;
    const left = Math.round(cx - width / 2), top = Math.round(cy - height / 2);
    for (let row = 0; row < rows.length; row++) {
      for (let col = 0; col < rows[row].length; col++) {
        if (rows[row][col] === '1') rect(ctx, left + col * unit, top + row * unit, unit, unit, color);
      }
    }
  }

  function paintInvitation(ctx, open) {
    const P = palette;
    // Amplop dan dekorasi kecil tetap orisinal bergaya pixel.
    invitationPixelHeart(ctx, 54, 40, P.roseLight, 2);
    invitationPixelHeart(ctx, 246, 44, P.rose, 2);
    invitationPixelHeart(ctx, 150, 26, P.gold, 1);
    if (open) {
      // Lipatan atas amplop terbuka ke arah atas, berada di belakang surat.
      polygon(ctx, [[36, 66], [150, 12], [264, 66]], P.forest);
      polygon(ctx, [[42, 66], [150, 19], [258, 66]], P.roseSoft);
      // Surat terangkat di depan lipatan agar nama terbaca utuh.
      rect(ctx, 76, 40, 148, 108, P.paper);
      blocks(ctx, P.forest, [[76, 40, 148, 3], [76, 145, 148, 3], [76, 40, 3, 108], [221, 40, 3, 108]]);
      blocks(ctx, P.gold, [[84, 49, 132, 1], [84, 138, 132, 1]]);
      pixelText(ctx, 'TATA', 150, 60, 2, P.forest);
      pixelText(ctx, 'RENATA', 150, 84, 2, P.roseDark);
      invitationPixelHeart(ctx, 150, 104, P.rose, 2);
      // Badan dan kantong amplop di depan surat.
      rect(ctx, 36, 110, 228, 60, P.cream);
      blocks(ctx, P.forest, [[36, 110, 228, 3], [36, 167, 228, 3], [36, 110, 3, 60], [261, 110, 3, 60]]);
      polygon(ctx, [[39, 167], [150, 116], [261, 167]], P.roseSoft);
      polygon(ctx, [[52, 167], [150, 124], [248, 167]], P.cream);
      blocks(ctx, P.gold, [[39, 113, 4, 54], [257, 113, 4, 54]]);
      return;
    }
    // Amplop tertutup dengan pita, lipatan, dan segel hati.
    rect(ctx, 36, 62, 228, 108, P.paper);
    blocks(ctx, P.forest, [[36, 62, 228, 3], [36, 167, 228, 3], [36, 62, 3, 108], [261, 62, 3, 108]]);
    rect(ctx, 145, 65, 10, 102, P.gold);
    rect(ctx, 148, 65, 3, 102, P.goldLight);
    polygon(ctx, [[39, 65], [150, 138], [261, 65]], P.forest);
    polygon(ctx, [[45, 66], [150, 131], [255, 66]], P.roseSoft);
    blocks(ctx, P.roseLight, [[60, 150, 42, 16], [198, 150, 42, 16]]);
    blocks(ctx, P.forest, [[64, 154, 34, 1], [64, 159, 28, 1], [202, 154, 34, 1], [202, 159, 28, 1]]);
    oval(ctx, 150, 138, 15, 15, P.gold);
    oval(ctx, 150, 138, 12, 12, P.roseDark);
    invitationPixelHeart(ctx, 150, 138, P.roseLight, 2);
    blocks(ctx, P.goldLight, [[150, 66, 2, 8]]);
  }

  function drawInvitation(ctx, x, y, options) {
    if (!ctx) return;
    const opts = options || {};
    drawLocal(ctx, x, y, 300, 200, positive(opts.scale, 1), 'center', function (c) {
      paintInvitation(c, opts.open === true);
    }, false);
  }

  function paintSign(ctx, finish, label) {
    blocks(ctx, P.woodDark, [[12, 38, 7, 36], [77, 38, 7, 36], [43, 39, 11, 37]]);
    blocks(ctx, P.wood, [[14, 42, 3, 29], [79, 42, 3, 29], [47, 44, 4, 31]]);
    rect(ctx, 47, 44, 1, 28, P.woodLight);
    blocks(ctx, P.stone, [[8, 72, 15, 4], [73, 72, 15, 4], [40, 73, 17, 3]]);
    blocks(ctx, P.forestDeep, [[7, 0, 82, 5], [3, 4, 90, 43], [0, 9, 96, 32]]);
    blocks(ctx, P.woodDark, [[7, 3, 82, 4], [3, 8, 90, 35]]);
    blocks(ctx, P.cream, [[8, 6, 80, 36], [5, 10, 86, 28], [12, 5, 72, 2]]);
    rect(ctx, 8, 7, 80, 2, P.paper);
    rect(ctx, 9, 38, 78, 2, '#D9C4A1');
    blocks(ctx, P.woodDark, [[9, 11, 2, 2], [85, 11, 2, 2], [9, 33, 2, 2], [85, 33, 2, 2]]);
    blocks(ctx, '#D8BE99', [[14, 9, 11, 1], [70, 9, 11, 1], [14, 37, 15, 1], [68, 37, 13, 1]]);
    if (label === 'FINIS') {
      pixelText(ctx, 'FINIS', 48, 16, 2, P.forest);
    } else {
      pixelText(ctx, 'DERMAGA', 48, finish ? 11 : 15, 2, P.forest);
      if (finish) {
        pixelText(ctx, 'FINIS', 48, 30, 1, P.roseDark);
        blocks(ctx, P.gold, [[20, 32, 3, 1], [21, 31, 1, 3], [73, 32, 3, 1], [74, 31, 1, 3]]);
      } else {
        blocks(ctx, P.waterDeep, [[35, 34, 26, 1], [38, 36, 20, 1]]);
        blocks(ctx, P.waterLight, [[41, 33, 8, 1], [50, 35, 8, 1]]);
      }
    }
  }

  function drawSign(ctx, x, y, options) {
    if (!ctx) return;
    const opts = options || {};
    const requested = typeof opts.text === 'string' ? opts.text.trim().toUpperCase() : 'DERMAGA';
    // Only contract labels are drawable: arbitrary story text is never painted.
    const label = requested === 'FINIS' ? 'FINIS' : 'DERMAGA';
    drawLocal(ctx, x, y, 96, 76, positive(opts.scale, 1), 'bottom', function (c) {
      paintSign(c, opts.finish === true, label);
    }, false);
  }

  function paintDockFence(ctx, x, y, width, height) {
    rect(ctx, x, y + height - 5, width, 5, '#6F7F7B');
    rect(ctx, x, y + height - 7, width, 2, '#B5C1B6');
    for (let xx = x + 3; xx < x + width; xx += 9) {
      rect(ctx, xx, y, 2, height - 4, '#536864');
      rect(ctx, xx + 2, y + 1, 1, height - 6, '#A7B7AD');
    }
    line(ctx, x, y + 8, x + width, y + 8, 2, '#536864');
    line(ctx, x, y + height - 12, x + width, y + height - 12, 2, '#536864');
  }

  function paintDockLantern(ctx, x, y) {
    rect(ctx, x + 4, y - 5, 3, 8, P.forestDeep); rect(ctx, x, y + 3, 12, 3, P.forestDeep);
    rect(ctx, x + 2, y + 6, 8, 13, P.forestDeep); rect(ctx, x + 3, y + 7, 6, 10, P.goldLight);
    rect(ctx, x + 5, y + 7, 2, 9, P.paper); rect(ctx, x + 2, y + 19, 8, 2, P.forestDeep);
  }

  function paintDockBarrier(ctx, open) {
    rect(ctx, 102, 177, 20, 29, P.forestDeep); rect(ctx, 105, 180, 14, 22, P.gold);
    for (let y = 182; y < 203; y += 8) rect(ctx, 104, y, 17, 3, P.forestDeep);
    const pivotX = 112, pivotY = 175, length = 78;
    const angle = -0.05 - Math.min(1, Math.max(0, finite(open, 0))) * 0.75;
    const endX = Math.round(pivotX + Math.cos(angle) * length);
    const endY = Math.round(pivotY + Math.sin(angle) * length);
    line(ctx, pivotX, pivotY, endX, endY, 7, P.forestDeep);
    for (let i = 0; i < 10; i++) {
      const a = i / 10, b = (i + 1) / 10;
      line(ctx, Math.round(pivotX + (endX - pivotX) * a), Math.round(pivotY + (endY - pivotY) * a), Math.round(pivotX + (endX - pivotX) * b), Math.round(pivotY + (endY - pivotY) * b), 4, i % 2 ? P.paper : P.roseShade);
    }
    oval(ctx, pivotX, pivotY, 5, 5, P.forestDeep); rect(ctx, pivotX - 2, pivotY - 2, 4, 4, P.goldLight);
  }

  function paintDockGate(ctx, options) {
    const opts = options || {};
    const open = opts.arrived === true ? 1 : Math.min(1, Math.max(0, finite(opts.barrierOpen, 0)));
    // Safety curbs and the raised entrance island.
    polygon(ctx, [[4, 201], [78, 182], [181, 189], [236, 213], [222, 220], [34, 216]], '#B3AF98');
    polygon(ctx, [[8, 199], [80, 180], [180, 187], [229, 210], [215, 214], [35, 211]], '#D7D0B8');
    for (let x = 18; x < 225; x += 22) {
      rect(ctx, x, 208, 14, 7, P.gold); rect(ctx, x + 14, 208, 8, 7, P.forestDeep);
      rect(ctx, x, 207, 14, 2, P.goldLight);
    }
    paintDockFence(ctx, 2, 91, 79, 101);
    paintDockFence(ctx, 193, 117, 45, 91);
    // Cream pillars, dark-blue feet, and perspective roof.
    blocks(ctx, P.forestDeep, [[39, 52, 29, 155], [181, 66, 30, 146]]);
    blocks(ctx, P.cream, [[45, 57, 17, 139], [187, 70, 18, 131]]);
    blocks(ctx, P.paper, [[46, 61, 4, 127], [188, 74, 4, 119]]);
    blocks(ctx, P.tataBlueDark, [[39, 180, 29, 32], [181, 178, 30, 34]]);
    blocks(ctx, P.tataBlue, [[43, 182, 22, 25], [185, 180, 23, 25]]);
    blocks(ctx, P.tataBlueDark, [[39, 70, 29, 8], [181, 86, 30, 8], [39, 54, 29, 6], [181, 68, 30, 6]]);
    polygon(ctx, [[17, 13], [65, 1], [220, 26], [236, 43], [207, 61], [29, 37]], P.forestDeep);
    polygon(ctx, [[21, 12], [65, 3], [217, 28], [229, 41], [204, 54], [32, 32]], '#D8D2BF');
    polygon(ctx, [[27, 14], [66, 7], [209, 30], [220, 39], [202, 48], [35, 28]], P.cream);
    line(ctx, 35, 31, 205, 53, 3, P.tataBlueDark); line(ctx, 39, 30, 201, 49, 1, P.paper);
    // Large reference-inspired destination sign.
    blocks(ctx, P.forestDeep, [[58, 45, 141, 68]]);
    rect(ctx, 61, 48, 135, 60, P.paper); rect(ctx, 64, 51, 129, 54, P.cream);
    rect(ctx, 65, 52, 127, 3, '#D5C6A8');
    pixelText(ctx, 'GERBANG', 127, 54, 2, P.forest);
    pixelText(ctx, 'DERMAGA', 127, 75, 2, P.forest);
    oval(ctx, 69, 84, 6, 6, P.tataBlueDark); oval(ctx, 69, 84, 4, 4, P.tataBlue);
    blocks(ctx, P.goldLight, [[65, 80, 8, 1], [65, 84, 8, 1], [68, 78, 1, 12]]);
    polygon(ctx, [[181, 76], [191, 80], [191, 91], [186, 96], [181, 91]], P.tataBlueDark);
    pixelText(ctx, 'D', 186, 82, 1, P.paper);
    // Guard booth with angled roof, glass, door, and warning sign.
    blocks(ctx, P.forestDeep, [[9, 115, 69, 94]]);
    rect(ctx, 12, 118, 63, 87, P.cream); rect(ctx, 14, 122, 59, 80, '#D8D2BF');
    polygon(ctx, [[3, 115], [25, 103], [72, 112], [83, 125], [65, 130], [7, 123]], P.tataBlueDark);
    polygon(ctx, [[6, 114], [26, 106], [70, 115], [77, 123], [64, 125], [10, 120]], P.cream);
    rect(ctx, 22, 134, 29, 35, P.forestDeep); rect(ctx, 25, 137, 23, 28, P.glassLight);
    rect(ctx, 26, 138, 19, 7, P.glass); rect(ctx, 36, 137, 3, 28, P.woodDark); rect(ctx, 24, 154, 25, 3, P.woodDark);
    rect(ctx, 19, 170, 35, 4, P.woodDark); rect(ctx, 56, 133, 16, 67, P.woodDark);
    rect(ctx, 59, 136, 10, 61, P.woodLight); rect(ctx, 61, 141, 6, 22, P.glass); rect(ctx, 66, 176, 2, 3, P.gold);
    blocks(ctx, P.gold, [[6, 175, 26, 22]]); blocks(ctx, P.forestDeep, [[6, 175, 26, 3], [6, 194, 26, 3]]);
    pixelText(ctx, 'HATI', 19, 179, 1, P.forestDeep); pixelText(ctx, 'HATI', 19, 188, 1, P.forestDeep);
    paintDockLantern(ctx, 39, 94); paintDockLantern(ctx, 180, 113);
    paintDockBarrier(ctx, open);
    // Direction and no-entry signs beside the driveway.
    oval(ctx, 150, 187, 11, 11, P.tataBlueDark); oval(ctx, 150, 187, 8, 8, P.tataBlue);
    line(ctx, 146, 181, 154, 189, 2, P.paper); line(ctx, 149, 188, 154, 189, 2, P.paper); line(ctx, 154, 184, 154, 189, 2, P.paper);
    rect(ctx, 147, 198, 5, 11, P.forestDeep); rect(ctx, 145, 207, 9, 3, P.forestDeep);
    oval(ctx, 223, 161, 10, 10, P.roseShade); rect(ctx, 215, 159, 16, 4, P.paper); rect(ctx, 221, 172, 3, 38, '#66776E');
    rect(ctx, 211, 181, 25, 27, P.tataBlueDark); rect(ctx, 214, 184, 19, 21, P.paper);
    pixelText(ctx, 'JALUR', 223, 187, 1, P.tataBlueDark); pixelText(ctx, 'MASUK', 223, 196, 1, P.tataBlueDark);
  }

  function drawDockGate(ctx, x, y, options) {
    if (!ctx) return;
    const opts = options || {};
    drawLocal(ctx, x, y, 240, 220, positive(opts.scale, 1), 'bottom', function (c) { paintDockGate(c, opts); }, false);
  }

  const catalog = Object.freeze([
    { name: 'background-village', label: 'Desa tepi selat', category: 'background', width: 640, height: 360 },
    { name: 'background-village-evening', label: 'Desa sore untuk akhir perjalanan', category: 'background', width: 640, height: 360 },
    { name: 'background-chat', label: 'Kamar Rahmad dan Renata yang fiktif', category: 'background', width: 640, height: 360 },
    { name: 'background-bus', label: 'Jalan desa dari samping bus', category: 'background', width: 640, height: 360 },
    { name: 'background-ferry', label: 'Dek kayu kapal penumpang', category: 'background', width: 640, height: 360 },
    { name: 'background-ferry-runner', label: 'Laut tiga jalur untuk kapal', category: 'background', width: 640, height: 360 },
    { name: 'background-meeting', label: 'Jalan pertemuan tepi selat', category: 'background', width: 640, height: 360 },
    { name: 'sprite-tata', label: 'Rahmad — sprite', category: 'character', width: 32, height: 40 },
    { name: 'sprite-renata', label: 'Renata — sprite', category: 'character', width: 32, height: 40 },
    { name: 'sprite-boku', label: 'Boku — sprite', category: 'character', width: 24, height: 20 },
    { name: 'sprite-momo', label: 'Momo — sprite', category: 'character', width: 24, height: 20 },
    { name: 'portrait-tata', label: 'Rahmad — potret', category: 'portrait', width: 64, height: 64 },
    { name: 'portrait-renata', label: 'Renata — potret', category: 'portrait', width: 64, height: 64 },
    { name: 'portrait-boku', label: 'Boku — potret', category: 'portrait', width: 64, height: 64 },
    { name: 'portrait-momo', label: 'Momo — potret', category: 'portrait', width: 64, height: 64 },
    { name: 'prop-bus', label: 'Bus krem biru', category: 'prop', width: 104, height: 58 },
    { name: 'prop-hole', label: 'Lubang jalan', category: 'prop', width: 46, height: 14 },
    { name: 'prop-heart', label: 'Hati rose', category: 'prop', width: 16, height: 16 },
    { name: 'prop-dermaga-sign', label: 'Plang DERMAGA', category: 'prop', width: 96, height: 76 },
    { name: 'prop-dock-gate', label: 'Gerbang dermaga dengan pos jaga', category: 'prop', width: 240, height: 220 },
    { name: 'prop-boat-runner', label: 'Kapal tiga jalur', category: 'prop', width: 48, height: 76 },
    { name: 'prop-rock', label: 'Batu di laut', category: 'prop', width: 54, height: 42 },
    { name: 'prop-small-island', label: 'Pulau kecil di laut', category: 'prop', width: 70, height: 54 },
    { name: 'prop-destination-island', label: 'Pulau tujuan dan dermaga', category: 'prop', width: 220, height: 230 },
    { name: 'prop-lifebuoy', label: 'Pelampung penyelamat', category: 'prop', width: 24, height: 24 },
    { name: 'prop-bench', label: 'Bangku kayu', category: 'prop', width: 44, height: 28 },
    { name: 'prop-flowerpot', label: 'Pot bunga', category: 'prop', width: 24, height: 28 },
    { name: 'prop-lamp', label: 'Lampu jalan hangat', category: 'prop', width: 24, height: 46 },
    { name: 'prop-shell', label: 'Kerang krem', category: 'prop', width: 16, height: 12 },
    { name: 'prop-bag', label: 'Ransel cokelat Rahmad', category: 'prop', width: 22, height: 24 },
    { name: 'prop-message', label: 'Pesan berhati', category: 'prop', width: 26, height: 20 },
    { name: 'prop-cat-photo', label: 'Foto pixel Boku dan Momo', category: 'prop', width: 34, height: 28 },
    { name: 'prop-dermaga-finish', label: 'Plang DERMAGA — FINIS', category: 'prop', width: 96, height: 76 }
  ]);

  function assetCatalog() {
    return catalog.map(function (asset) {
      return { name: asset.name, label: asset.label, category: asset.category, width: asset.width, height: asset.height };
    });
  }

  function createAsset(name) {
    let asset = null;
    for (let i = 0; i < catalog.length; i++) {
      if (catalog[i].name === name) { asset = catalog[i]; break; }
    }
    if (!asset) throw new RangeError('Aset pixel tidak dikenal: ' + String(name));
    // A fresh, independently owned canvas on EVERY call, not a cached asset.
    const canvas = canvasFor(null, asset.width, asset.height);
    if (!canvas) throw new Error('createAsset membutuhkan canvas browser atau OffscreenCanvas.');
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    if (asset.category === 'background') {
      drawBackground(ctx, name.slice('background-'.length), { time: 0, distance: 0, reducedMotion: true });
    } else if (asset.category === 'character') {
      const id = name.slice('sprite-'.length);
      drawCatOrPersonForExport(ctx, id, asset.width, asset.height);
    } else if (asset.category === 'portrait') {
      drawPortrait(ctx, name.slice('portrait-'.length), 0, 0, 64);
    } else if (name === 'prop-bus') {
      drawBus(ctx, 0, asset.height, { time: 0, bump: false });
    } else if (name === 'prop-hole') {
      drawHole(ctx, asset.width / 2, asset.height / 2, asset.width);
    } else if (name === 'prop-heart') {
      drawHeart(ctx, asset.width / 2, asset.height / 2, { scale: 1, filled: true });
    } else if (name === 'prop-dermaga-sign') {
      drawSign(ctx, asset.width / 2, asset.height, { text: 'DERMAGA', finish: false });
    } else if (name === 'prop-dermaga-finish') {
      drawSign(ctx, asset.width / 2, asset.height, { text: 'DERMAGA', finish: true });
    } else {
      drawProp(ctx, name.slice('prop-'.length), asset.width / 2, asset.height, { scale: 1 });
    }
    return canvas;
  }

  function drawCatOrPersonForExport(ctx, id, width, height) {
    if (id === 'boku' || id === 'momo') {
      drawCat(ctx, id, width / 2, height, 'down', 0, 1);
    } else {
      drawCharacter(ctx, id, width / 2, height, { direction: 'down', step: 0, scale: 1 });
    }
  }

  global.PixelArt = {
    palette: palette,
    drawBackground: drawBackground,
    drawChatState: drawChatState,
    drawCharacter: drawCharacter,
    drawPortrait: drawPortrait,
    drawBus: drawBus,
    drawHeart: drawHeart,
    drawInvitation: drawInvitation,
    drawHole: drawHole,
    drawSign: drawSign,
    drawDockGate: drawDockGate,
    drawBoatRunner: drawBoatRunner,
    drawRock: drawRock,
    drawSmallIsland: drawSmallIsland,
    drawDestinationIsland: drawDestinationIsland,
    drawProp: drawProp,
    assetCatalog: assetCatalog,
    createAsset: createAsset
  };
})(window);
