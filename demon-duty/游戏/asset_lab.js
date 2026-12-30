'use strict';

/* 程序化资产底座：把「每个物体当成一张资产先做出来，再组装」这一套绘图原语集中在此。
   只使用浏览器 Canvas 2D，共用画笔、缓存和本地纹理加载器。
   提供：离屏超采样 cache、确定性随机 rng、多层值噪声 noise / 逐像素材质场 field、
   定向擦痕与金属蚀斑 weather、缓存发光贴图 halo、四色装甲板 plate、
   铆钉 bolt、警示斜条 stripes、齿轮 gear、桁架 truss、递归细分山脊 ridge。
   场景层与机体层共用本底座；不参与任何游戏规则、数值或输入。 */
(() => {
  const TAU = Math.PI * 2;
  const { sin, cos, abs, min, max, sqrt, hypot, atan2, floor, pow } = Math;
  const sat = x => max(0, min(1, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => (t = sat(t), t * t * (3 - 2 * t));
  const mod = (x, k) => ((x % k) + k) % k;

  function rng(seed) {
    let s = seed >>> 0;
    return () => ((s = Math.imul(1664525, s) + 1013904223 >>> 0) / 4294967296);
  }

  /* 离屏超采样：fn 收到已按 k 缩放的上下文，返回可直接 drawImage 的画布。 */
  function cache(w, h, fn, k = 1) {
    const im = document.createElement('canvas');
    im.width = Math.max(1, Math.ceil(w * k));
    im.height = Math.max(1, Math.ceil(h * k));
    const g = im.getContext('2d');
    if (k !== 1) g.scale(k, k);
    fn(g);
    return im;
  }

  const hash = i => {
    const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const sheet = (w, h) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  };
  const radial = (g, x, y, r, inner, outer = '#0000') => {
    const v = g.createRadialGradient(x, y, 0, x, y, r);
    v.addColorStop(0, inner);
    v.addColorStop(1, outer);
    return v;
  };
  const linear = (g, x1, y1, x2, y2, stops) => {
    const v = g.createLinearGradient(x1, y1, x2, y2);
    for (const [at, color] of stops) v.addColorStop(at, color);
    return v;
  };
  function pointRandom(index) {
    const value = Math.sin(index * 930.17 + 78.233) * 43758.5453;
    return value - Math.floor(value);
  }
  function paint(g, shape, fill, stroke, weight = .75) {
    const path = new Path2D(shape);
    if (fill) { g.fillStyle = fill; g.fill(path); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = weight; g.stroke(path); }
    return path;
  }

  function line(g, shape, color, weight = .55) {
    paint(g, shape, null, color, weight);
  }

  function oval(g, x, y, rx, ry, fill, stroke, weight = .6, angle = 0) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    g.fillStyle = fill;
    g.fill();
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = weight; g.stroke(); }
  }

  function bloom(g, x, y, rx, ry, color) {
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    const light = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    light.addColorStop(0, color);
    light.addColorStop(1, color.slice(0, 7) + '00');
    oval(g, 0, 0, 1, 1, light);
    g.restore();
  }


  // 人物与机体共用同一套线稿与缩样流程。每份原稿只缓存一个常用尺寸，放大时直接取原稿。
  function illustration(width, height, render, thumbWidth, thumbHeight) {
    const original = cache(width, height, page => {
      page.lineJoin = 'round';
      page.lineCap = 'round';
      render(page);
    }, 6);
    let thumbnail;
    return (w, h) => {
      if (w !== thumbWidth || h !== thumbHeight) return original;
      thumbnail ??= cache(w, h, page => {
        page.imageSmoothingQuality = 'high';
        page.drawImage(original, 0, 0, w, h);
      });
      return thumbnail;
    };
  }

  function grad(g, stops) {
    stops.forEach((z, i) => Array.isArray(z) ? g.addColorStop(...z) : g.addColorStop(i / (stops.length - 1), z));
    return g;
  }
  const V = (g, y, h, ...c) => grad(g.createLinearGradient(0, y, 0, y + h), c);
  const H = (g, x, w, ...c) => grad(g.createLinearGradient(x, 0, x + w, 0), c);

  /* 256×256 的确定性值噪声表 + 7 层分形采样，模仿手绘云层的高度场。 */
  function noise(seed) {
    const r = rng(seed);
    const a = Float32Array.from({ length: 65536 }, r);
    const n = (x, y) => {
      const i = floor(x), j = floor(y), p = smooth(x - i), q = smooth(y - j);
      const b = (j & 255) * 256, d = (j + 1 & 255) * 256;
      const l = i & 255, h = i + 1 & 255;
      return mix(mix(a[b + l], a[b + h], p), mix(a[d + l], a[d + h], p), q);
    };
    return (x, y, octaves = 7) => {
      let f = 0, t = .52;
      for (let i = 0; i < octaves; i++) {
        f += t * n(x, y);
        x = x * 2.07 + 6; y = y * 2.07 - 2; t *= .498;
      }
      return f;
    };
  }

  /* 逐像素材质场。shade(x, y, n, rnd) 返回 [R,G,B,A]（0-255）。
     用于星云、云海、金属底纹、行星云带等一切需要"材质笔触"的地方。 */
  function field(w, h, seed, shade, octaves = 7) {
    const n = noise(seed), r = rng(seed ^ 0x5f3759df);
    const im = document.createElement('canvas');
    im.width = w; im.height = h;
    const g = im.getContext('2d');
    const data = g.createImageData(w, h);
    const d = data.data;
    for (let y = 0, k = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const v = shade(x, y, n, r);
        d[k++] = v[0]; d[k++] = v[1]; d[k++] = v[2]; d[k++] = v.length > 3 ? v[3] : 255;
      }
    }
    g.putImageData(data, 0, 0);
    return im;
  }

  /* 给一张离屏材质加定向擦痕 + 金属蚀斑 + 斜向受光，保留原有透明轮廓。
     这是"程序几何"与"手绘实感"之间最关键的一层。 */
  function weather(g, w, h, count, seed = 704) {
    const r = rng(seed);
    g.save();
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = grad(g.createLinearGradient(0, 0, w * .46, h),
      ['#ffde9438', '#fffdf405', '#06336225', '#020b1a76']);
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < count; i++) {
      const x = r() * w, y = r() * h;
      const len = .9 + pow(r(), 5) * 19, a = r() * .53;
      g.strokeStyle = i % 5 ? '#010b1c34' : '#ffedbb5c';
      g.lineWidth = .3 + a;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - len, y + len * .42); g.stroke();
      if (i % 6 === 0) {
        g.strokeStyle = '#b4ddff38'; g.lineWidth = .55;
        g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x - len, y + 1 + len * .42); g.stroke();
      }
    }
    // 局部蚀斑：短促的暗色块面，破掉均匀渐变
    for (let i = 0; i < count / 9; i++) {
      const x = r() * w, y = r() * h, s = 1 + r() * 4;
      g.fillStyle = r() > .45 ? '#03101e30' : '#c9e7ff1c';
      g.fillRect(x, y, s * 2.2, s);
    }
    g.restore();
  }

  /* 缓存发光贴图，避免每帧 createRadialGradient。 */
  const lights = new Map();
  function halo(g, x, y, r, color, alpha = 1, ry = r) {
    if (r < .25 || alpha < .01 || ry <= 0) return;
    let im = lights.get(color);
    if (!im) {
      im = cache(144, 144, q => {
        q.fillStyle = grad(q.createRadialGradient(72, 72, 0, 72, 72, 72),
          [color, [.32, color + '61'], color + '00']);
        q.fillRect(0, 0, 144, 144);
      });
      lights.set(color, im);
    }
    const op = g.globalCompositeOperation, a = g.globalAlpha;
    g.globalAlpha = a * sat(alpha);
    g.globalCompositeOperation = 'lighter';
    g.drawImage(im, x - r, y - ry, r * 2, ry * 2);
    g.globalCompositeOperation = op; g.globalAlpha = a;
  }

  function bolt(g, x, y, r = 2, ink = '#08131f', steel = '#98adba') {
    g.beginPath(); g.arc(x, y, r + .5, 0, TAU); g.fillStyle = ink; g.fill();
    g.beginPath(); g.arc(x - .4, y - .6, r * .68, 0, TAU); g.fillStyle = steel; g.fill();
    g.strokeStyle = ink; g.lineWidth = .7;
    g.beginPath(); g.moveTo(x - r * .5, y + r * .32); g.lineTo(x + r * .5, y - r * .32); g.stroke();
  }

  function stripes(g, x, y, w, h, color = '#ffbb34', d = 22) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = color;
    for (let i = -d - h; i < w + h; i += d) {
      g.beginPath();
      g.moveTo(x + i, y); g.lineTo(x + i + d * .5, y);
      g.lineTo(x + i + d * .5 - h * .62, y + h); g.lineTo(x + i - h * .62, y + h);
      g.closePath(); g.fill();
    }
    g.restore();
  }

  function gear(g, x, y, r, angle, teeth = 10, color = '#8997a0') {
    g.save(); g.translate(x, y); g.rotate(angle);
    g.beginPath(); g.arc(0, 0, r, 0, TAU);
    g.fillStyle = '#08131f'; g.fill();
    g.strokeStyle = color; g.lineWidth = r * .1; g.stroke();
    for (let i = 0; i < teeth; i++) {
      g.rotate(TAU / teeth);
      g.fillStyle = color; g.fillRect(-r * .1, -r * .91, r * .2, r * .41);
    }
    g.beginPath(); g.arc(0, 0, r * .48, 0, TAU);
    g.fillStyle = '#18283b'; g.fill();
    g.strokeStyle = color; g.lineWidth = r * .1; g.stroke();
    bolt(g, 0, 0, r * .21);
    g.restore();
  }

  /* 带斜撑的桁架：两根弦杆 + 连续的三角腹杆，工业结构的基本单元。 */
  function truss(g, x, y, u, v, width, depth, color, line = 3) {
    const L = hypot(u - x, v - y), m = Math.max(1, Math.ceil(L / depth));
    g.save(); g.translate(x, y); g.rotate(atan2(v - y, u - x));
    g.fillStyle = color;
    g.fillRect(0, -width / 2, L, line);
    g.fillRect(0, width / 2 - line, L, line);
    g.strokeStyle = color; g.lineWidth = line * .67;
    for (let i = 0; i < m; i++) {
      const q = i * L / m;
      g.beginPath();
      g.moveTo(q, -width * .5); g.lineTo(q + L / m * .5, width * .5);
      g.lineTo(q + L / m, -width * .5);
      g.stroke();
    }
    g.restore();
  }

  /* 四色装甲板：底色渐变 + 斜向高光 + 板缝 + 铆钉 + 编号 + 做旧擦痕。
     每张板都是独立资产，之后按变换组装成舰体或舱段。 */
  function plate(w, h, spec = {}) {
    const {
      dark = '#0a1c30', mid = '#3d7ba3', light = '#8fc6d8', edge = '#071423',
      tint = '#79e9ff', seed = 31, seams = 3, rivets = 8, scale = 1.35,
      label = '', weatherCount = 160,
    } = spec;
    const c = cache(w, h, g => {
      g.fillStyle = V(g, 0, h, dark, mid, light, mid, dark);
      g.fillRect(0, 0, w, h);
      // 斜向受光：受统一光源影响的亮带
      g.save();
      g.globalAlpha = .2; g.fillStyle = '#ffffff';
      g.beginPath(); g.moveTo(0, h * .16); g.lineTo(w, -h * .1);
      g.lineTo(w, h * .1); g.lineTo(0, h * .38); g.closePath(); g.fill();
      g.restore();
      // 板缝
      g.strokeStyle = edge; g.lineWidth = Math.max(1, w * .008);
      for (let i = 1; i <= seams; i++) {
        const x = w * i / (seams + 1);
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w * .015, h); g.stroke();
        g.globalAlpha = .35; g.strokeStyle = tint; g.lineWidth = .8;
        g.beginPath(); g.moveTo(x + 1.4, 0); g.lineTo(x + 1.4 + w * .015, h); g.stroke();
        g.globalAlpha = 1; g.strokeStyle = edge; g.lineWidth = Math.max(1, w * .008);
      }
      g.globalAlpha = .3; g.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        const y = h * i / 4;
        g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + h * .02); g.stroke();
      }
      g.globalAlpha = 1;
      // 铆钉沿上下缘
      const r = rng(seed);
      for (let i = 0; i < rivets; i++) {
        const x = w * (.06 + .88 * i / max(1, rivets - 1));
        bolt(g, x, h * .085, 1.35);
        bolt(g, x + w * .012, h * .915, 1.35);
      }
      // 编号与警示条
      if (label) {
        g.fillStyle = '#d8f2ff'; g.globalAlpha = .72;
        g.font = `700 ${Math.round(h * .16)}px "Bahnschrift","Microsoft YaHei",sans-serif`;
        g.textBaseline = 'middle';
        g.fillText(label, w * .08, h * .5);
        g.globalAlpha = 1;
      }
      g.globalAlpha = .55;
      stripes(g, 0, h * .88, w * .22, h * .1, '#ffb347', 9);
      g.globalAlpha = 1;
      // 描边：外深内亮，做出金属板件的厚度
      g.strokeStyle = edge; g.lineWidth = 2.4; g.strokeRect(1.2, 1.2, w - 2.4, h - 2.4);
      g.globalAlpha = .6; g.strokeStyle = tint; g.lineWidth = .9;
      g.strokeRect(3, 3, w - 6, h - 6);
      g.globalAlpha = 1;
      weather(g, w, h, weatherCount, seed);
    }, scale);
    return c;
  }

  /* 递归细分山脊：返回折线点，用于行星大气弧、远处地貌与舰骸断口。 */
  function ridge(seed, x0, y0, x1, y1, rough = .28, depth = 6) {
    const r = rng(seed);
    let pts = [[x0, y0], [x1, y1]];
    for (let d = 0; d < depth; d++) {
      const out = [pts[0]];
      const amp = rough * (y1 - y0 || 1) * pow(.56, d) * 28;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        out.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (r() - .5) * amp]);
        out.push(b);
      }
      pts = out;
    }
    return pts;
  }

  /* 在已有形状内叠一层噪声金属底纹（source-atop），把扁平渐变变成有颗粒的材质。 */
  function metalGrain(g, w, h, seed, alpha = .5, base = [90, 150, 190]) {
    const tex = field(Math.max(1, Math.ceil(w / 2)), Math.max(1, Math.ceil(h / 2)), seed,
      (x, y, n, r) => {
        const v = n(x / 26, y / 9, 5), fine = n(x / 3, y / 3, 3);
        const q = (v - .5) * 70 + (fine - .5) * 22 + (r() - .5) * 9;
        return [sat((base[0] + q) / 255) * 255, sat((base[1] + q) / 255) * 255,
          sat((base[2] + q) / 255) * 255, 255];
      }, 5);
    g.save();
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = alpha;
    g.imageSmoothingEnabled = true;
    g.drawImage(tex, 0, 0, w, h);
    g.restore();
  }

  function silhouette(img, w, h, color) {
    const c = sheet(w, h);
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, w, h);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color;
    g.fillRect(0, 0, w, h);
    return c;
  }

  function craftSprite(img, spec, index = 0) {
    const S = 4;
    const w = img.width * S;
    const h = img.height * S;
    const pad = Math.min(w, h) * .12;
    const out = sheet(w + pad * 2, h + pad * 2);
    const g = out.getContext('2d');
    const sil = silhouette(img, w, h, spec.tint);

    // 外发光：纯色剪影多次叠加柔光
    g.save();
    g.shadowColor = spec.tint;
    g.shadowBlur = Math.min(w, h) * .34;
    g.globalAlpha = .48;
    for (let i = 0; i < 3; i++) g.drawImage(sil, pad, pad, w, h);
    g.restore();

    // 轮廓环：膨胀剪影挖去本体，得到一圈硬边霓虹
    const ring = sheet(out.width, out.height);
    const rg = ring.getContext('2d');
    for (let a = 0; a < 12; a++) {
      const angle = a * Math.PI / 6;
      rg.drawImage(sil, pad + Math.cos(angle) * 2.4, pad + Math.sin(angle) * 2.4, w, h);
    }
    rg.globalCompositeOperation = 'destination-out';
    rg.drawImage(sil, pad, pad, w, h);
    g.save();
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = .9;
    g.drawImage(ring, 0, 0);
    g.restore();

    /* 纹理：把每个物体当成资产先做出来，再在轮廓内组装。
       纯色剪影打底 → 分件装甲板贴图按变换拼装 → 噪声金属底纹 → 原图识别细节
       → 斜向受光 → 板缝铆钉 → 定向擦痕做旧。全部用 source-atop 锁在原形状内。 */
    const body = sheet(w, h);
    const b = body.getContext('2d');
    b.drawImage(sil, 0, 0);
    b.globalCompositeOperation = 'source-atop';
    b.imageSmoothingEnabled = true;
    b.imageSmoothingQuality = 'high';

    // 分件资产：2~4 张带板缝、铆钉、编号、警示斜条和各自擦痕的装甲板
    const r = rng(1700 + index * 977);
    const partCount = Math.max(2, Math.min(4, (spec.panels || 2) + 1));
    for (let i = 0; i < partCount; i++) {
      const pw = w * (.24 + r() * .22);
      const ph = h * (.3 + r() * .34);
      const px = w * (.04 + r() * .58);
      const py = h * (.08 + r() * .5);
      const rot = (r() - .5) * .46;
      const p = plate(pw, ph, {
        dark: spec.metal[0], mid: spec.metal[1], light: '#9fc9de',
        edge: '#04101c', tint: spec.tint, seed: 400 + index * 31 + i,
        seams: 2, rivets: 5, label: i === 0 ? '' : '',
        scale: 1.35, weatherCount: 90,
      });
      b.save();
      b.translate(px + pw / 2, py + ph / 2); b.rotate(rot);
      b.globalAlpha = .78;
      b.drawImage(p, -pw / 2, -ph / 2, pw, ph);
      b.restore();
    }

    // 噪声金属底纹：破掉均匀渐变，做出颗粒化材质
    metalGrain(b, w, h, 900 + index * 53, .4, [86, 148, 188]);

    // 保留原图的设计识别度
    b.globalAlpha = .58;
    b.drawImage(img, 0, 0, w, h);
    b.globalAlpha = .34;
    const metal = linear(b, 0, 0, w * .65, h, spec.metal.map((color, i) => [i / (spec.metal.length - 1), color]));
    b.fillStyle = metal;
    b.fillRect(0, 0, w, h);

    b.globalAlpha = .17;
    b.fillStyle = '#ffffff';
    b.beginPath();
    b.moveTo(0, h * .24); b.lineTo(w, -h * .04);
    b.lineTo(w, h * .12); b.lineTo(0, h * .42);
    b.closePath(); b.fill();

    if (spec.panels) {
      b.globalAlpha = .34;
      b.strokeStyle = spec.tint;
      b.lineWidth = Math.max(1, S * .42);
      for (let i = 1; i <= spec.panels; i++) {
        const x = w * i / (spec.panels + 1);
        b.beginPath(); b.moveTo(x, h * .12); b.lineTo(x + w * .035, h * .88); b.stroke();
      }
      b.globalAlpha = .18;
      b.lineWidth = Math.max(1, S * .25);
      for (let i = 1; i < 5; i++) {
        const y = h * i / 5;
        b.beginPath(); b.moveTo(0, y); b.lineTo(w, y + h * .03); b.stroke();
      }
      b.globalAlpha = .5;
      b.fillStyle = '#eaffff';
      for (let i = 0; i < 9; i++) {
        const x = w * (.12 + hash(i + 41) * .76);
        const y = h * (.14 + hash(i + 97) * .7);
        b.fillRect(x, y, S * .9, S * .9);
      }
      for (let i = 0; i < 12; i++) {
        bolt(b, w * (.08 + hash(i + 211) * .84), h * (.1 + hash(i + 313) * .8), S * .42);
      }
    }
    // 定向擦痕与金属蚀斑，只在形状内生效
    weather(b, w, h, 260 + (spec.panels || 0) * 60, 700 + index * 41);
    g.drawImage(body, pad, pad);

    // 航行灯：小范围冷光点
    g.save();
    g.globalCompositeOperation = 'screen';
    for (const [rx, ry] of spec.light ?? []) {
      const x = pad + w * rx;
      const y = pad + h * ry;
      g.fillStyle = radial(g, x, y, S * 5, '#ffffff', '#0000');
      g.fillRect(x - S * 5, y - S * 5, S * 10, S * 10);
      g.beginPath(); g.arc(x, y, S * .9, 0, Math.PI * 2);
      g.fillStyle = '#ffffff'; g.fill();
    }
    g.restore();
    return out;
  }

  // 每类资源在自己的脚本里声明路径，统一解码、加工、缓存。
  function createStage(ctx) {
    const pictures = {};
    const chinese = '"Noto Game", "Microsoft YaHei", sans-serif';
    const numeric = 'Orbitron, monospace';
    const cyan = '#86fae8';
    const gold = '#f4b975';
    const redux = 'assets/kenney-space-shooter-redux/PNG/';
    async function load(name, file, transform) {
      const image = new Image();
      image.src = file;
      await image.decode();
      pictures[name] = transform ? transform(image) : image;
    }

    function texture(name, file, seed, style) {
      return load(name, file, image => craftSprite(image, style, seed));
    }

    function text(value, x, y, size, {
      weight = 500, color = '#eaf5fa', font = chinese, align = 'left', baseline = 'alphabetic',
    } = {}) {
      ctx.font = `${weight} ${size}px ${font}`;
      ctx.fillStyle = color;
      ctx.textAlign = align;
      ctx.textBaseline = baseline;
      ctx.fillText(value, x, y);
    }

    function line(x1, y1, x2, y2, color, width = 1) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    }

    function rectangle(x, y, width, height, radius, fill, stroke) {
      ctx.beginPath();
      ctx.roundRect(x, y, width, height, radius);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    function circle(x, y, radius, fill, stroke, width = 1) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.stroke();
      }
    }

    function glow(x, y, radius, color) {
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, '#0000');
      ctx.fillStyle = gradient;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    function picture(name, x, y, width, height, rotation = 0) {
      const image = pictures[name];
      if (!image) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.drawImage(image, -width / 2, -height / 2, width, height);
      ctx.restore();
    }

    return { ctx, pictures, load, texture, redux, chinese, numeric, cyan, gold,
      text, line, rectangle, circle, glow, picture };
  }

  window.AssetLab = {
    createStage,
    illustration, paint, line, oval, bloom, sheet, linear, radial, hash, pointRandom,
    rng, cache, noise, field, weather, halo, bolt, stripes, gear, truss,
    plate, ridge, metalGrain, grad, V, H, sat, mix, smooth, mod, TAU,
  };
})();
