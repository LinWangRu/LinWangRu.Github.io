'use strict';

/* 背景层。深空、环站与船坞使用独立视差，远月使用本地行星纹理。 */
function createBackground(stage) {
  const { ctx, picture, load } = stage;
  const { hash, sheet, radial, linear, pointRandom } = AssetLab;
  const ready = load('planet',
    'assets/ansimuz-space-background/space_background_pack/layers/parallax-space-big-planet.png', craftPlanet);
  const W = 1280;
  const H = 720;
  const SPAN = 2560;
  const SUN = { x: 1180, y: 108 };
  const ellipse = (g, x, y, rx, ry, rot = 0) => {
    g.beginPath();
    g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  };

  /* ── 一、离屏预渲染层（一次性成本，逐帧只做平移绘制） ───────────── */
  let nebula = null, horizon = null, skyline = null, ringLayer = null, wreckLayer = null, foreLayer = null, rigLayer = null;

  /* 1. 星云底层：不透明，接管全屏底色。斜向丝状亮云 + 遮光尘埃带 + 星场。 */
  function buildNebula() {
    const c = sheet(SPAN, H), g = c.getContext('2d');
    g.fillStyle = linear(g, 0, 0, 0, H,
      [[0, '#02060f'], [.42, '#07172b'], [.72, '#061225'], [1, '#02060e']]);
    g.fillRect(0, 0, SPAN, H);

    /* 丝状星云：逐像素的多层噪声高度场。风切、背光边缘、遮光暗面与日轮
       共用同一场，因此云的明暗结构自洽，而不是一堆独立渐变光团的堆叠。 */
    const A = window.AssetLab;
    const cloudField = A.field(1280, 360, 17, (x, y, n, r) => {
      const u = (x - 640) / 760, v = (y - 180) / 210, U = x + y * .24;
      const warp = n(x / 173, y / 96, 3) * .64;
      const cloud = n(U / 330 + 24, y / 145 + warp * .34);
      const low = n(U / 276, y / 64 + 40 + warp * .28);
      const h = v + .31 - 1.11 * u * u + (cloud - .51) * 2.7 - (low - .5) * .4;
      const brk = A.smooth(h * 2.6), edge = Math.exp(-Math.abs(h) * 9);
      const glow = Math.exp(-u * u * 1.88 - v * v * .79);
      const sun = Math.exp(-u * u * 27 - v * v * 6);
      const under = A.smooth((v - .13 + (low - .5) * 2.3) * 5);
      const t = brk * glow * (1 - under * .75);
      const b = glow * (.43 + cloud * .38) + .4 * cloud + .16 * low + .14 * v;
      const rim = (edge * .63 + A.smooth((low - .56) * 6) * .29) * glow;
      const dust = (r() - .5) * 5 + 8 * n(U / 3, y / 2, 2);
      return [3 + b * 40 + 118 * t + sun * 88 + rim * 120 + dust,
        10 + b * 56 + 74 * t + sun * 68 + rim * 66 + dust,
        22 + b * 68 + 40 * t + sun * 46 + rim * 38 + dust, 255];
    });
    g.imageSmoothingEnabled = true;
    g.drawImage(cloudField, 0, 0, SPAN, H);

    // 高分辨率风切云丝：补出噪声场放大后损失的最细一层笔触
    g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 120; i++) {
      const x = hash(i * 5 + 2100) * SPAN;
      const y = 120 + hash(i * 5 + 2101) * 500;
      const len = 40 + hash(i * 5 + 2102) * 420;
      g.globalAlpha = .02 + hash(i * 5 + 2103) * .05;
      g.strokeStyle = i % 5 ? '#8fd0ef' : '#ffcf9d';
      g.lineWidth = .6 + hash(i * 5 + 2104) * 1.8;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + len * .5, y - len * .09, x + len, y - len * .16);
      g.stroke();
    }
    g.globalAlpha = 1;
    // 银河核：右上偏亮，呼应主光源
    g.globalAlpha = .3;
    g.fillStyle = radial(g, 1500, 250, 780, '#2a5c9e', '#0000');
    g.fillRect(720, -530, 1560, 1560);
    g.globalAlpha = .16;
    g.fillStyle = radial(g, 1900, 180, 420, '#c58a68', '#0000');
    g.fillRect(1480, -240, 840, 840);
    g.globalAlpha = 1;

    // 遮光尘埃带：不透明深色斜带压住亮云，形成明暗结构
    g.globalCompositeOperation = 'source-over';
    g.save();
    g.filter = 'blur(26px)';
    for (let i = 0; i < 7; i++) {
      const y = 120 + i * 96 + hash(i + 400) * 46;
      g.globalAlpha = .28 + hash(i + 500) * .3;
      g.fillStyle = '#01050c';
      g.beginPath();
      g.moveTo(-100, y + 60);
      g.lineTo(SPAN + 100, y - 190);
      g.lineTo(SPAN + 100, y - 118);
      g.lineTo(-100, y + 148);
      g.closePath(); g.fill();
    }
    g.restore();
    g.globalAlpha = 1;

    // 星场：900 颗，少量亮星带十字光芒
    g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 900; i++) {
      const x = hash(i * 7 + 11) * SPAN;
      const y = hash(i * 7 + 12) * H;
      const a = .1 + hash(i * 7 + 13) * .6;
      const size = hash(i * 7 + 14) > .955 ? 2 : 1;
      g.fillStyle = `rgba(198,232,255,${a.toFixed(2)})`;
      g.fillRect(x, y, size, size);
      if (hash(i * 7 + 15) > .991) {
        g.globalAlpha = a * .55;
        g.strokeStyle = '#c8e9ff';
        g.lineWidth = .8;
        g.beginPath();
        g.moveTo(x - 9, y); g.lineTo(x + 9, y);
        g.moveTo(x, y - 9); g.lineTo(x, y + 9);
        g.stroke();
        g.globalAlpha = 1;
      }
    }
    return c;
  }

  /* 2. 行星大气弧：圆心远在画面下方，只有弧顶露出，形成"贴着大气层飞行"的尺度。 */
  function buildHorizon() {
    const c = sheet(W, H), g = c.getContext('2d');
    const cx = 640, cy = 1750, r = 1240;   // 弧顶 y = 510

    // 行星本体（夜面），只画圆内部分
    g.save();
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();
    g.fillStyle = linear(g, 0, 500, 0, H,
      [[0, '#102a40'], [.4, '#071626'], [1, '#02070f']]);
    g.fillRect(0, 500, W, H - 500);

    /* 云层材质：逐像素噪声 + 横向风切条纹，让大气弧有实感笔触而非纯渐变。 */
    const A = window.AssetLab;
    const belt = A.field(640, 180, 91, (x, y, n, r) => {
      const U = x + y * .34;
      const warp = n(x / 120, y / 60, 3) * .22;
      const c = n(U / 210 + 3, y / 34 + warp, 6);
      const low = n(U / 130, y / 18 + 22, 4);
      const band = A.smooth((c - .47) * 5) * (.35 + low * .65);
      const dust = (r() - .5) * 6;
      return [12 + band * 96 + dust, 30 + band * 118 + dust, 48 + band * 132 + dust, 255];
    });
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = .42;
    g.drawImage(belt, 0, 500, W, 220);
    g.globalAlpha = 1;
    // 大气散射：弧顶内侧一层暖光
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = .55;
    g.fillStyle = linear(g, 0, 502, 0, 660, [[0, '#ffc18066'], [.35, '#3f9dc238'], [1, '#0000']]);
    g.fillRect(0, 502, W, 160);
    // 云带：同心圆弧
    g.globalAlpha = 1;
    for (let i = 0; i < 14; i++) {
      const rr = r + 7 + i * 13;
      g.globalAlpha = .035 + hash(i + 66) * .075;
      g.strokeStyle = i % 4 ? '#9fd8ec' : '#ffcf96';
      g.lineWidth = 3 + hash(i + 166) * 9;
      g.beginPath();
      g.arc(cx, cy, rr, Math.PI * 1.28 + hash(i + 266) * .04, Math.PI * 1.72 - hash(i + 366) * .04);
      g.stroke();
    }
    // 地表山脊纹理：三层确定性噪声剪影与迎光侧亮边
    for (let layer = 0; layer < 3; layer++) {
      const base = 20 + layer * 28;
      const pts = [];
      for (let x = -40; x <= W + 40; x += 10) {
        const dy = Math.sqrt(Math.max(0, r * r - (x - cx) * (x - cx)));
        const n = Math.sin(x * .013 + layer * 2.1) * 9
          + Math.sin(x * .041 + layer * 3.7) * 4
          + hash(Math.floor(x / 10) + layer * 500) * 3;
        pts.push([x, cy - dy + base + n]);
      }
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
      g.fillStyle = ['#0b2236', '#081a2b', '#05121f'][layer];
      g.beginPath(); g.moveTo(-40, H);
      for (const [x, y] of pts) g.lineTo(x, y);
      g.lineTo(W + 40, H); g.closePath(); g.fill();
      g.globalCompositeOperation = 'screen';
      g.strokeStyle = layer === 0 ? '#6fb2c744' : '#3d7f9c33';
      g.lineWidth = 1.2;
      g.beginPath();
      pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
      g.stroke();
    }
    // 岩块面与阴影笔触：短促斜向块面，破掉山脊的平滑轮廓
    for (let i = 0; i < 260; i++) {
      const x = hash(i * 7 + 3300) * W;
      const dy = Math.sqrt(Math.max(0, r * r - (x - cx) * (x - cx)));
      const y = cy - dy + 26 + hash(i * 7 + 3301) * 150;
      if (y < 502 || y > H) continue;
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = .1 + hash(i * 7 + 3302) * .2;
      g.fillStyle = i % 3 ? '#081a2b' : '#7fb6c7';
      g.fillRect(x, y, 3 + hash(i * 7 + 3303) * 16, 1 + hash(i * 7 + 3304) * 3);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'screen';
    // 云层笔触：沿弧散布的短弧线簇
    for (let i = 0; i < 90; i++) {
      const x = hash(i * 3 + 900) * W;
      const dy = Math.sqrt(Math.max(0, r * r - (x - cx) * (x - cx)));
      const y = cy - dy + 8 + hash(i * 3 + 901) * 110;
      if (y < 502 || y > H) continue;
      const len = 8 + hash(i * 3 + 902) * 46;
      g.strokeStyle = `rgba(190,226,240,${(.03 + hash(i * 3 + 903) * .09).toFixed(2)})`;
      g.lineWidth = 1 + hash(i * 3 + 904) * 2;
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + len / 2, y - 2, x + len, y); g.stroke();
    }
    // 夜面城市灯：沿弧顶散布的密集暖点
    g.globalAlpha = 1;
    for (let i = 0; i < 420; i++) {
      const x = hash(i * 5 + 800) * W;
      const dy = Math.sqrt(Math.max(0, r * r - (x - cx) * (x - cx)));
      const y = cy - dy + 12 + hash(i * 5 + 801) * 74;
      if (y < 502 || y > H) continue;
      const a = .12 + hash(i * 5 + 802) * .5;
      g.fillStyle = `rgba(255,205,140,${a.toFixed(2)})`;
      g.fillRect(x, y, 1.6 + hash(i * 5 + 803) * 1.6, 1.2);
    }
    g.restore();

    // 大气层外发光与晨昏线：模糊的多层描边
    g.save();
    g.globalCompositeOperation = 'screen';
    g.filter = 'blur(18px)';
    g.strokeStyle = '#3ea6d866';
    g.lineWidth = 26;
    g.beginPath(); g.arc(cx, cy, r + 3, Math.PI * 1.25, Math.PI * 1.75); g.stroke();
    g.filter = 'blur(7px)';
    g.strokeStyle = '#8fd9f0aa';
    g.lineWidth = 7;
    g.beginPath(); g.arc(cx, cy, r + 1, Math.PI * 1.27, Math.PI * 1.73); g.stroke();
    g.restore();
    // 迎光侧一道金白亮弧
    g.save();
    g.globalCompositeOperation = 'screen';
    g.strokeStyle = linear(g, 700, 510, 1180, 530,
      [[0, '#ffdfab00'], [.4, '#ffe2b4ee'], [1, '#ffd39a00']]);
    g.lineWidth = 3.2;
    g.beginPath(); g.arc(cx, cy, r + 2, Math.PI * 1.42, Math.PI * 1.62); g.stroke();
    g.restore();
    return c;
  }

  /* 2b. 中景船坞天际线：把环站内部原本一整片均匀底纹切成
     「暖亮天空 / 深色舱楼剪影 / 冷雾」三段，给战斗主体一个干净的衬底。
     全部确定性生成，离屏预渲染一次，逐帧只做平移。 */
  function buildSkyline() {
    const c = sheet(SPAN, H), g = c.getContext('2d');
    // 上半部暖色大气光带，向光源方向提亮
    g.save();
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = .55;
    g.fillStyle = linear(g, 0, 150, 0, 480,
      [[0, '#ffb87800'], [.62, '#e8a46830'], [1, '#ffd39a4a']]);
    g.fillRect(0, 150, SPAN, 330);
    g.restore();

    // 两层舱楼剪影：远层矮而亮，近层高而暗
    for (let layer = 0; layer < 2; layer++) {
      const base = 434 + layer * 24;
      g.save();
      g.fillStyle = layer ? '#051420' : '#0a2130';
      g.beginPath(); g.moveTo(0, base + 96);
      let x = 0;
      while (x < SPAN) {
        const w = 110 + hash(x * .37 + layer * 91) * 118;
        const top = base - 20 - hash(x * .71 + layer * 37) * (layer ? 50 : 92);
        g.lineTo(x, base);
        g.lineTo(x + w * .12, top + 12);
        g.lineTo(x + w * .3, top + 12);
        g.lineTo(x + w * .39, top);
        g.lineTo(x + w * .76, top);
        g.lineTo(x + w * .84, top + 12);
        g.lineTo(x + w * .94, top + 12);
        g.lineTo(x + w, base);
        x += w;
      }
      g.lineTo(SPAN, base + 96); g.closePath(); g.fill();
      // 迎光侧亮边
      g.globalCompositeOperation = 'screen';
      g.strokeStyle = layer ? '#2a6a8055' : '#7fbdd077';
      g.lineWidth = 1.2;
      g.stroke();
      g.clip();
      for (let y = base - 116; y < base + 46; y += 16) {
        g.fillStyle = '#81cce218';
        g.fillRect(0, y, SPAN, 1);
        for (let x = 0; x < SPAN; x += 12) {
          const light = hash(x + 19 * y + layer * 11);
          if (light < .55) continue;
          g.globalAlpha = light * .7;
          g.fillStyle = light > .83 ? '#ffcb90' : '#88ddfa';
          g.fillRect(x, y + 6, light > .72 ? 6 : 2, 1.5);
        }
        g.globalAlpha = 1;
      }
      g.restore();
    }
    // 冷雾压住剪影下缘，形成柔和过渡而非硬切
    g.save();
    g.fillStyle = linear(g, 0, 450, 0, 590,
      [[0, '#06172600'], [.55, '#0a2235a6'], [1, '#020a14dc']]);
    g.fillRect(0, 450, SPAN, 140);
    g.restore();
    return c;
  }

  /* 3. 巨型环形空间补给站：剧情目的地，横跨画面上部的透视环 + 中央核心 + 桁架臂。 */
  function buildRing() {
    const c = sheet(SPAN, H), g = c.getContext('2d');
    const A = window.AssetLab;
    const cx = 835, cy = 336, rx = 680, ry = 182, rot = -.19;
    /* 分件资产：舱段与太阳能板各自是带板缝、铆钉、警示斜条和定向擦痕的贴图，
       按椭圆切线变换组装，而不是每帧直接画纯色几何。 */
    const cabin = [0, 1, 2].map(i => A.plate(30, 26, {
      dark: '#081827', mid: ['#2d6280', '#28566f', '#356b84'][i], light: '#8fc4d8',
      tint: '#7fd7ec', seed: 811 + i * 37, seams: i ? 1 : 2, rivets: 4,
      scale: 2, weatherCount: 130,
    }));
    const solar = A.plate(60, 52, {
      dark: '#071626', mid: '#1b4c68', light: '#5aa6c0', tint: '#5fc8e8',
      seed: 977, seams: 4, rivets: 6, scale: 2, weatherCount: 200,
    });
    const pt = a => ({
      x: cx + rx * Math.cos(a) * Math.cos(rot) - ry * Math.sin(a) * Math.sin(rot),
      y: cy + rx * Math.cos(a) * Math.sin(rot) + ry * Math.sin(a) * Math.cos(rot),
    });
    const tangent = a => Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)) + rot;

    // 柔光衬底
    g.save();
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = .22;
    g.fillStyle = radial(g, cx, cy, 820, '#2c6e9e', '#0000');
    g.fillRect(cx - 820, cy - 820, 1640, 1640);
    g.restore();

    // 环体主梁（暗色厚描边）+ 内缘冷光
    g.save();
    g.lineCap = 'butt';
    g.strokeStyle = '#0a1c2d';
    g.lineWidth = 56;
    ellipse(g, cx, cy, rx, ry, rot); g.stroke();
    g.strokeStyle = linear(g, 420, 155, 1060, 510,
      [[0, '#1b354a'], [.44, '#315a72'], [.7, '#3f6277'], [1, '#152c43']]);
    g.lineWidth = 42;
    ellipse(g, cx, cy, rx, ry, rot); g.stroke();
    // 环体外缘的逆光高亮：只画朝光源的右上段
    g.globalCompositeOperation = 'screen';
    g.strokeStyle = '#a8e6f577';
    g.lineWidth = 2.4;
    g.beginPath(); g.ellipse(cx, cy, rx + 27, ry + 9, rot, -1.35, .18); g.stroke();
    g.strokeStyle = '#5fcbe0aa';
    g.lineWidth = 3;
    g.beginPath(); g.ellipse(cx, cy, rx - 20, ry - 7, rot, Math.PI, Math.PI * 2); g.stroke();
    g.strokeStyle = '#5fcbe044';
    g.lineWidth = 2;
    g.beginPath(); g.ellipse(cx, cy, rx - 20, ry - 7, rot, 0, Math.PI); g.stroke();
    g.strokeStyle = '#8ae4ff55';
    g.lineWidth = 1.4;
    g.beginPath(); g.ellipse(cx, cy, rx + 26, ry + 8, rot, Math.PI, Math.PI * 2); g.stroke();
    g.restore();

    // 72 个分段舱室：沿切线摆放，暖色舷窗 + 青色定位灯
    g.save();
    g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 72; i++) {
      const a = i * Math.PI * 2 / 72;
      const p = pt(a);
      const lit = Math.sin(a) < .35;   // 迎光的上半侧更亮
      g.save();
      g.translate(p.x, p.y); g.rotate(tangent(a));
      // 舱段贴图：迎光侧亮、背光侧压暗，保留贴图内的板缝与擦痕
      const prevOp = g.globalCompositeOperation;
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = lit ? .9 : .5;
      g.drawImage(cabin[i % 3], -15, -13, 30, 26);
      g.globalCompositeOperation = prevOp;
      g.globalAlpha = lit ? .5 : .16;
      g.fillStyle = '#7fd7ec';
      g.fillRect(-9, -1, 18, 2);
      g.globalAlpha = lit ? .7 : .2;
      g.fillStyle = '#ffd39a';
      for (let k = -1; k <= 1; k++) g.fillRect(k * 6 - 1.4, 5, 2.8, 2.4);
      g.globalAlpha = .3;
      g.strokeStyle = '#2b6f8c';
      g.lineWidth = 1;
      g.strokeRect(-14, -12, 28, 24);
      g.restore();
    }
    g.restore();

    // 斜拉桁架把环梁和中央船坞连成同一个实体。
    g.save();
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + .18;
      const p = pt(a);
      const x = cx + Math.cos(a) * 74, y = cy + Math.sin(a) * 24;
      A.truss(g, x, y, p.x, p.y, 10, 30, '#21445d', 2);
    }
    g.restore();

    // 中央对接舱：环梁背面、斜切承重底座、深色对接井和分段引导灯。
    g.save();
    g.translate(cx, cy);
    g.rotate(rot);
    const paint = (path, fill, stroke, width = 1) => A.paint(g, path, fill, stroke, width);
    paint('M-104-9L-72-47L55-50L101-18L101 9L77 39L-66 43L-104 15Z',
      linear(g, 0, -50, 0, 43, [[0, '#305368'], [.48, '#162f44'], [1, '#071321']]), '#36617a');
    paint('M-104-9L-72-47L55-50L101-18L77 10L-66 15Z', '#203c53', '#5b8293');
    paint('M-96 4L-69 30L74 26L96 0L96 9L77 36L-64 40L-96 15Z', '#111e30', '#3c5a70');
    paint('M-65-20L-41-39L38-40L73-22L60-3L-42 3Z', '#0b1726', '#527387');
    paint('M-53-19L-38-32L37-33L60-21L52-10L-38-4Z', '#060e1a', '#273f52');
    for (let i = 0; i < 11; i++) {
      const x = -44 + i * 8;
      g.fillStyle = i % 3 ? '#79c8e68c' : '#f5ba7da8';
      g.fillRect(x, -11 - x * .048, 4, 1.5);
      g.fillStyle = '#5c778a';
      g.fillRect(x, 20 - x * .024, 3, 2);
    }
    g.drawImage(cabin[0], -81, -21, 18, 16);
    g.drawImage(cabin[2], 69, -12, 20, 17);
    A.truss(g, 53, -43, 62, -88, 7, 9, '#4c748a', 1);
    g.fillStyle = radial(g, 62, -88, 14, '#ffcb8fa1');
    g.fillRect(48, -102, 28, 28);
    g.fillStyle = '#ffe3af';
    g.fillRect(61, -89, 2.5, 2.5);
    g.restore();

    // 右侧延伸巨型桁架与太阳能板阵列（尺度参照）
    g.save();
    g.translate(cx + rx * .72, cy - 70);
    // 带三角腹杆的桁架，代替单根直线
    A.truss(g, 0, 0, 470, 76, 13, 34, '#1d4158', 4);
    g.strokeStyle = '#3a7f96'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(0, -6); g.lineTo(470, 70); g.stroke();
    for (let i = 0; i < 4; i++) {
      const bx = 90 + i * 108, by = 14 + i * 17;
      g.globalAlpha = .88;
      g.drawImage(solar, bx - 30, by - 26, 60, 52);
      g.globalAlpha = 1;
      g.strokeStyle = '#3987a0'; g.lineWidth = 1;
      g.strokeRect(bx - 30, by - 26, 60, 52);
      g.globalCompositeOperation = 'screen';
      g.fillStyle = '#5fc8e855';
      g.fillRect(bx - 28, by - 24, 56, 2);
      g.globalCompositeOperation = 'source-over';
    }
    g.restore();
    ringDetails(g, cx, cy, rx, ry, rot);
    // 整层统一做旧：擦痕与蚀斑只落在已画出的结构上（source-atop）
    A.weather(g, SPAN, H, 2800, 555);
    return c;
  }

  /* 环站的高密度结构细节：面板缝、舷窗、网格、铆钉、塔楼、斜撑、停靠舰船。
     全部按椭圆参数角确定性排布，只在预渲染时绘制一次。 */
  function ringDetails(g, cx, cy, rx, ry, rot) {
    const at = (a, RX, RY) => ({
      x: cx + RX * Math.cos(a) * Math.cos(rot) - RY * Math.sin(a) * Math.sin(rot),
      y: cy + RX * Math.cos(a) * Math.sin(rot) + RY * Math.sin(a) * Math.cos(rot),
    });
    const tan = a => Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)) + rot;

    g.save();
    g.globalCompositeOperation = 'screen';
    g.lineWidth = 1;
    // 240 条面板缝，每两条一个舷窗
    for (let i = 0; i < 240; i++) {
      const a = i * Math.PI * 2 / 240;
      const p1 = at(a, rx - 26, ry - 9), p2 = at(a, rx + 26, ry + 9);
      const lit = Math.sin(a) < .2;
      g.strokeStyle = lit ? '#69b9d155' : '#2a5b7344';
      g.beginPath(); g.moveTo(p1.x, p1.y); g.lineTo(p2.x, p2.y); g.stroke();
      if (i % 2 === 0) {
        const p = at(a, rx - 2, ry - 1);
        g.fillStyle = lit ? (hash(i + 31) > .7 ? '#ffd9a0aa' : '#9be4f0aa') : '#4d8aa566';
        g.fillRect(p.x - 1.4, p.y - 1.4, 2.8, 2.8);
      }
    }
    // 内缘双层网格与 90 根短撑
    for (let k = 0; k < 2; k++) {
      g.strokeStyle = k ? '#3f88a255' : '#5fc8e066';
      g.beginPath();
      g.ellipse(cx, cy, rx - 34 - k * 9, ry - 12 - k * 3, rot, 0, Math.PI * 2);
      g.stroke();
    }
    g.strokeStyle = '#3d7d9644';
    for (let i = 0; i < 90; i++) {
      const a = i * Math.PI * 2 / 90;
      const p1 = at(a, rx - 34, ry - 12), p2 = at(a, rx - 43, ry - 15);
      g.beginPath(); g.moveTo(p1.x, p1.y); g.lineTo(p2.x, p2.y); g.stroke();
    }
    // 外缘 160 颗铆钉
    for (let i = 0; i < 160; i++) {
      const a = i * Math.PI * 2 / 160;
      const p = at(a, rx + 29, ry + 10);
      g.fillStyle = Math.sin(a) < .2 ? '#9fd8e688' : '#31607a55';
      g.fillRect(p.x - 1, p.y - 1, 2, 2);
    }
    g.restore();

    // 12 座塔楼 / 对接口
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI * 2 / 12 + .12;
      const p = at(a, rx + 30, ry + 11);
      g.save(); g.translate(p.x, p.y); g.rotate(tan(a));
      g.fillStyle = '#0a1e2e';
      g.fillRect(-13, -22, 26, 20);
      g.strokeStyle = '#3e88a3'; g.lineWidth = 1.2;
      g.strokeRect(-13, -22, 26, 20);
      g.globalCompositeOperation = 'screen';
      g.fillStyle = '#ffce8a99';
      g.fillRect(-8, -16, 16, 2);
      g.fillStyle = '#9fe8ffaa';
      g.fillRect(-2, -30, 4, 5);
      g.restore();
    }

    // 6 根辐条上的 X 形斜撑
    g.save();
    g.strokeStyle = '#2a5e7877'; g.lineWidth = 1.1;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + .18;
      const end = at(a, rx - 20, ry - 7);
      for (let k = 0; k < 7; k++) {
        const f = .14 + k * .12;
        const x = (cx + Math.cos(a) * 74) * (1 - f) + end.x * f;
        const y = (cy + Math.sin(a) * 24) * (1 - f) + end.y * f;
        g.beginPath();
        g.moveTo(x - 5, y - 4); g.lineTo(x + 5, y + 4);
        g.moveTo(x + 5, y - 4); g.lineTo(x - 5, y + 4);
        g.stroke();
      }
    }
    g.restore();

    // 3 艘停靠的小型舰船剪影
    for (let i = 0; i < 3; i++) {
      const a = -.62 + i * .86;
      const p = at(a, rx + 54, ry + 19);
      g.save(); g.translate(p.x, p.y); g.rotate(tan(a) + Math.PI / 2);
      g.fillStyle = '#071a28';
      g.beginPath();
      g.moveTo(-46, 0); g.lineTo(-26, -7); g.lineTo(30, -6);
      g.lineTo(46, 0); g.lineTo(30, 6); g.lineTo(-26, 7);
      g.closePath(); g.fill();
      g.strokeStyle = '#4d9bb5'; g.lineWidth = 1; g.stroke();
      g.globalCompositeOperation = 'screen';
      for (let k = 0; k < 7; k++) {
        g.fillStyle = k % 3 ? '#8fe4f088' : '#ffd39a99';
        g.fillRect(-20 + k * 7, -1.2, 3, 2.4);
      }
      g.restore();
    }
  }

  /* 4. 中景巨型舰骸剪影：明显大于玩家战机，只有朝光源的一侧有边缘光。 */
  function buildWreck() {
    const c = sheet(SPAN, H), g = c.getContext('2d');
    const specs = [
      { x: 132, y: 292, s: .82, flip: 1 },
      { x: 1168, y: 474, s: .64, flip: -1 },
      { x: 1860, y: 254, s: .9, flip: 1 },
    ];
    for (const sp of specs) {
      g.save();
      g.translate(sp.x, sp.y);
      g.scale(sp.s * sp.flip, sp.s);
      // 断裂舰体轮廓
      const hull = [[-190, -18], [-150, -46], [-40, -58], [70, -50], [168, -30],
        [196, 4], [150, 34], [96, 26], [62, 52], [-18, 44], [-88, 56], [-176, 30]];
      g.beginPath();
      hull.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
      g.closePath();
      g.fillStyle = linear(g, -190, -58, 190, 56,
        [[0, '#0b2133'], [.45, '#071627'], [1, '#030a13']]);
      g.fill();
      g.strokeStyle = '#1c4259';
      g.lineWidth = 1.6;
      g.stroke();
      // 朝右上光源的轮廓光
      g.globalCompositeOperation = 'screen';
      g.strokeStyle = '#8fd8ec88';
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(-150, -46); g.lineTo(-40, -58); g.lineTo(70, -50); g.lineTo(168, -30); g.lineTo(196, 4);
      g.stroke();
      g.strokeStyle = '#ffc98a66';
      g.lineWidth = 1;
      g.beginPath(); g.moveTo(70, -50); g.lineTo(168, -30); g.stroke();
      // 断裂桁架与舱段线
      g.strokeStyle = '#28557199';
      g.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        const x = -160 + i * 56;
        g.beginPath(); g.moveTo(x, -44); g.lineTo(x + 18, 40); g.stroke();
      }
      g.beginPath(); g.moveTo(-176, 6); g.lineTo(180, -6); g.stroke();
      // 破口
      g.fillStyle = '#02070d';
      g.beginPath();
      g.moveTo(96, -46); g.lineTo(140, -34); g.lineTo(126, 6); g.lineTo(88, 18);
      g.closePath(); g.fill();
      g.strokeStyle = '#ff9d6a88'; g.lineWidth = 1.4;
      g.stroke();
      // 稀疏舷窗与余火
      for (let i = 0; i < 16; i++) {
        const x = -168 + hash(i * 3 + sp.x) * 330;
        const y = -34 + hash(i * 3 + 1 + sp.x) * 68;
        g.fillStyle = hash(i + sp.x) > .75 ? '#ffc48399' : '#7fd0e888';
        g.fillRect(x, y, 3, 1.6);
      }
      g.globalAlpha = .5;
      g.fillStyle = radial(g, 112, -10, 46, '#ff8a4a');
      g.fillRect(66, -56, 92, 92);
      g.restore();
    }
    return c;
  }

  /* 5. 近景掠影：上下边缘的极暗桁架与碎片，快速平移，只做框景。 */
  function buildForeground() {
    const c = sheet(SPAN, H), g = c.getContext('2d');
    for (let i = 0; i < 12; i++) {
      const x = hash(i * 4 + 2000) * SPAN;
      const top = i % 2 === 0;
      const y = top ? -20 + hash(i * 4 + 2001) * 60 : H - 70 - hash(i * 4 + 2002) * 46;
      const len = 120 + hash(i * 4 + 2003) * 260;
      g.save();
      g.translate(x, y);
      g.rotate((hash(i + 2400) - .5) * .5);
      g.fillStyle = '#01050b';
      g.fillRect(0, 0, len, 13);
      g.strokeStyle = '#153449';
      g.lineWidth = 1;
      g.strokeRect(0, 0, len, 13);
      g.fillStyle = '#01050b';
      for (let k = 0; k < 5; k++) {
        const px = k * len / 5;
        g.fillRect(px, 13, 5, 18 + hash(i * 9 + k) * 26);
      }
      g.restore();
    }
    return c;
  }

  /* 6. 工业框景层：上下边缘的高密度桁架、警示条、格栅、护栏灯与悬挂缆线。
     只在画面上下各约 110 像素内绘制，不遮中央战斗区。 */
  function buildRig() {
    const c = sheet(SPAN, H), g = c.getContext('2d');
    const A = window.AssetLab;
    const dark = '#050e18', edge = '#2b6079';
    // ── 上部悬挂桁架 ──
    g.fillStyle = dark;
    g.fillRect(0, 42, SPAN, 11);
    g.fillStyle = '#1a3c52';
    g.fillRect(0, 42, SPAN, 2);
    g.strokeStyle = '#23506b'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(0, 53); g.lineTo(SPAN, 53); g.stroke();
    for (let x = 0; x < SPAN; x += 64) {
      g.strokeStyle = '#1d445c'; g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, 42); g.lineTo(x + 64, 12);
      g.moveTo(x + 64, 42); g.lineTo(x, 12);
      g.stroke();
    }
    g.fillStyle = '#0a1c2b';
    g.fillRect(0, 8, SPAN, 5);
    // 垂下立柱、警示灯与编号
    for (let x = 40; x < SPAN; x += 168) {
      g.fillStyle = dark;
      g.fillRect(x, 53, 9, 74);
      g.strokeStyle = edge; g.lineWidth = 1;
      g.strokeRect(x, 53, 9, 74);
      g.globalCompositeOperation = 'screen';
      g.fillStyle = '#ffc37499';
      g.fillRect(x + 1, 120, 7, 3);
      g.fillStyle = '#8fd8e855';
      g.fillRect(x + 3, 60, 3, 54);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#4a8ba577';
      g.font = '8px monospace';
      g.fillText('D-' + String(Math.floor(x / 168) + 1).padStart(2, '0'), x + 14, 70);
    }
    // 悬挂缆线
    g.strokeStyle = '#16374b'; g.lineWidth = 1.6;
    for (let i = 0; i < 7; i++) {
      const x = 180 + i * 340;
      g.beginPath();
      g.moveTo(x, 53);
      g.bezierCurveTo(x + 60, 130, x + 130, 96, x + 210, 158);
      g.stroke();
    }

    // ── 下部平台 ──
    g.fillStyle = dark;
    g.fillRect(0, 612, SPAN, 18);
    g.fillStyle = '#3a7f9c';
    g.fillRect(0, 612, SPAN, 2);
    // 黄黑警示斜条
    g.save();
    g.beginPath(); g.rect(0, 630, SPAN, 11); g.clip();
    g.fillStyle = '#0d1a24'; g.fillRect(0, 630, SPAN, 11);
    for (let x = -20; x < SPAN; x += 20) {
      g.fillStyle = (Math.floor(x / 20) % 2) ? '#d0a04a66' : '#00000000';
      g.beginPath();
      g.moveTo(x, 641); g.lineTo(x + 10, 641);
      g.lineTo(x + 20, 630); g.lineTo(x + 10, 630);
      g.closePath(); g.fill();
    }
    g.restore();
    // 格栅与面板缝
    g.strokeStyle = '#17384c'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, 646); g.lineTo(SPAN, 646); g.stroke();
    for (let x = 0; x < SPAN; x += 17) {
      g.beginPath(); g.moveTo(x, 646); g.lineTo(x, H); g.stroke();
    }
    for (let x = 0; x < SPAN; x += 136) {
      g.fillStyle = '#081826'; g.fillRect(x, 650, 4, 70);
      g.globalCompositeOperation = 'screen';
      g.fillStyle = '#ffb96a55'; g.fillRect(x - 4, 664, 26, 3);
      g.globalCompositeOperation = 'source-over';
    }
    // 护栏立柱与灯
    for (let x = 60; x < SPAN; x += 112) {
      g.fillStyle = dark; g.fillRect(x, 566, 6, 46);
      g.strokeStyle = edge; g.lineWidth = 1;
      g.strokeRect(x, 566, 6, 46);
      g.globalCompositeOperation = 'screen';
      g.fillStyle = '#ffd39abb';
      g.fillRect(x - 2, 562, 10, 4);
      g.fillStyle = radial(g, x + 3, 564, 16, '#ffb96a55');
      g.fillRect(x - 13, 548, 32, 32);
      g.globalCompositeOperation = 'source-over';
    }
    // 甲板分件贴图：按节距平铺，让平台有板件、铆钉与磨损，而非纯色格栅
    const deck = A.plate(136, 60, {
      dark: '#061421', mid: '#254b60', light: '#5e91a4', tint: '#4f9ab4',
      seed: 1313, seams: 3, rivets: 6, scale: 1.6, weatherCount: 220,
    });
    for (let x = 0; x < SPAN; x += 136) {
      g.globalAlpha = .5;
      g.drawImage(deck, x, 650, 136, 60);
    }
    g.globalAlpha = 1;
    A.weather(g, SPAN, H, 3200, 1201);
    return c;
  }

  function prepare() {
    nebula = buildNebula();
    horizon = buildHorizon();
    skyline = buildSkyline();
    ringLayer = buildRing();
    wreckLayer = buildWreck();
    foreLayer = buildForeground();
    rigLayer = buildRig();
  }

  /* ── 二、逐帧光源与体积光 ────────────────────────────────────────── */
  function sunGlow(g, t) {
    const pulse = .88 + .12 * Math.sin(t * .7);
    g.save();
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = .39 * pulse;
    g.fillStyle = radial(g, SUN.x, SUN.y, 425, '#f4a568', '#0000');
    g.fillRect(SUN.x - 425, SUN.y - 425, 850, 850);
    g.globalAlpha = .65;
    g.fillStyle = radial(g, SUN.x, SUN.y, 132, '#ffe6bd', '#0000');
    g.fillRect(SUN.x - 132, SUN.y - 132, 264, 264);
    // 放射光芒
    g.translate(SUN.x, SUN.y);
    g.rotate(t * .012);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const len = i % 2 ? 95 : 235;
      g.globalAlpha = i % 2 ? .08 : .16;
      g.fillStyle = linear(g, 0, 0, Math.cos(a) * len, Math.sin(a) * len,
        [[0, '#ffe6c0'], [1, '#ffe6c000']]);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a - .012) * len, Math.sin(a - .012) * len);
      g.lineTo(Math.cos(a + .012) * len, Math.sin(a + .012) * len);
      g.closePath(); g.fill();
    }
    g.restore();
    // 核心与十字星芒：明确可见的单一逆光光源
    g.save();
    g.globalCompositeOperation = 'screen';
    g.fillStyle = radial(g, SUN.x, SUN.y, 48, '#ffffff', '#ffcf8a00');
    g.fillRect(SUN.x - 48, SUN.y - 48, 96, 96);
    g.fillStyle = '#fffaf0';
    g.beginPath(); g.arc(SUN.x, SUN.y, 4, 0, Math.PI * 2); g.fill();
    g.fillStyle = linear(g, SUN.x - 180, SUN.y, SUN.x + 180, SUN.y,
      [[0, '#ffe6c000'], [.5, '#fff3d8'], [1, '#ffe6c000']]);
    g.fillRect(SUN.x - 210, SUN.y - 1.5, 420, 3);
    g.fillStyle = linear(g, SUN.x, SUN.y - 130, SUN.x, SUN.y + 130,
      [[0, '#ffe6c000'], [.5, '#fff3d8'], [1, '#ffe6c000']]);
    g.fillRect(SUN.x - 1.5, SUN.y - 150, 3, 300);
    g.restore();
  }

  function godRays(g, t) {
    g.save();
    g.globalCompositeOperation = 'screen';
    g.translate(SUN.x, SUN.y);
    const rot = -.13 + Math.sin(t * .09) * .015;
    for (let i = 0; i < 4; i++) {
      const a = 2.38 + i * .22 + rot;
      const len = 1500;
      g.globalAlpha = .038 + (i % 2) * .017;
      g.fillStyle = linear(g, 0, 0, Math.cos(a) * len, Math.sin(a) * len,
        [[0, '#ffd9a8'], [.55, '#8fc8e455'], [1, '#8fc8e400']]);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a - .055) * len, Math.sin(a - .055) * len);
      g.lineTo(Math.cos(a + .055) * len, Math.sin(a + .055) * len);
      g.closePath(); g.fill();
    }
    g.restore();
  }

  function lensFlare(g, t) {
    g.save();
    g.globalCompositeOperation = 'screen';
    const dx = W / 2 - SUN.x, dy = H / 2 - SUN.y;
    const items = [
      [.18, 26, '#ffd8a0', .07], [.38, 12, '#8fd8f0', .1],
      [.56, 20, '#ffc98a', .045], [.74, 8, '#a9e8ff', .12],
      [.9, 15, '#ffb878', .05], [1.12, 38, '#6fa8d8', .03],
    ];
    for (const [k, r, color, a] of items) {
      const x = SUN.x + dx * k, y = SUN.y + dy * k;
      g.globalAlpha = a * (.85 + .15 * Math.sin(t * .8 + k * 6));
      g.strokeStyle = color;
      g.lineWidth = k > 1 ? 1 : 1.6;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
      if (r < 40) {
        g.fillStyle = radial(g, x, y, r, color, '#0000');
        g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      }
    }
    g.restore();
  }

  function tiled(g, layer, off, alpha, mode) {
    if (!layer) return;
    const a = ((off % SPAN) + SPAN) % SPAN;
    g.save();
    g.globalCompositeOperation = mode || 'source-over';
    g.globalAlpha = alpha;
    g.drawImage(layer, -a, 0);
    g.drawImage(layer, SPAN - a, 0);
    g.restore();
  }

  function grade(g, title) {
    const shade = linear(g, 0, 0, 0, H,
      [[0, '#02061045'], [.22, '#02101b00'], [.49, title ? '#03102000' : '#04101c48'],
        [.79, '#030b1830'], [1, '#02060ebb']]);
    g.fillStyle = shade;
    g.fillRect(0, 0, W, H);
    g.save();
    g.globalCompositeOperation = 'screen';
    g.fillStyle = radial(g, 440, 429, 650, '#24597b45', '#0000');
    g.fillRect(0, 0, W, H);
    g.restore();
    g.save();
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = radial(g, W / 2, H / 2, 880, '#0000', '#01040b40');
    g.fillRect(0, 0, W, H);
    g.restore();
  }

  /* ── 三、对外只暴露一个绘制入口 ──────────────────────────────────── */
  function drawScene(g, t, title) {
    if (!nebula) prepare();
    const slow = title ? .35 : 1;
    // 由远及近：星云 → 行星弧 → 中景船坞 → 巨型环站 → 舰骸 → 光 → 近景
    tiled(g, nebula, t * 3 * slow, 1);
    g.save();
    g.globalAlpha = title ? .92 : .73;
    g.drawImage(horizon, 0, 0);
    g.restore();
    g.save();
    g.globalAlpha = title ? .88 : .67;
    if (title) picture('planet', 1052, -150, 844, 834, -.56);
    else picture('planet', 1112 - t * .75 % 64, -127, 680, 672, -.56);
    g.restore();
    tiled(g, skyline, t * 4 * slow, .63);
    tiled(g, ringLayer, t * 5 * slow, title ? .94 : .82);
    tiled(g, wreckLayer, t * 11 * slow, .32);
    sunGlow(g, t);
    godRays(g, t);
    lensFlare(g, t);
    tiled(g, rigLayer, t * 26 * slow, title ? .42 : .66);
    tiled(g, foreLayer, t * 74 * slow, .18);
    grade(g, title);
  }

  function craftPlanet(img) {
    const tint = '#5aa6d8';
    const S = 6;
    const w = img.width * S, h = img.height * S;
    const c = sheet(w, h), g = c.getContext('2d');
    const cx = w / 2, cy = h / 2;
    const r = Math.min(w, h) * .44;

    // 球体底色与原有纹理
    g.save();
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();
    const ball = radial(g, cx + r * .35, cy - r * .12, r * 1.52, '#ace5ed', '#101735');
    g.fillStyle = ball; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'overlay';
    g.globalAlpha = .72;
    g.imageSmoothingEnabled = true;
    g.filter = 'blur(8px)';
    g.drawImage(img, 0, 0, w, h);
    g.filter = 'none';
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    const clouds = AssetLab.field(Math.round(w / 2), Math.round(h / 2), 49, (x, y, noise) => {
      const shear = noise(x / 82, y / 54, 4) * 2.8;
      const field = noise(x / 49 + shear, y / 12 + shear, 6);
      const streak = .5 + .5 * Math.sin(y * .28 + shear * 3.5);
      return [103, 181, 223, (Math.max(0, field - .36) * 170) * (.6 + streak)];
    });
    g.globalCompositeOperation = 'screen';
    g.drawImage(clouds, 0, 0, w, h);
    g.globalCompositeOperation = 'source-over';

    // 云带 / 气态条纹
    for (let i = 0; i < 11; i++) {
      const y = cy - r + (i + .4) * r * 2 / 11;
      const wobble = Math.sin(i * 1.7) * r * .1;
      g.globalAlpha = .07 + hash(i + 21) * .13;
      g.strokeStyle = i % 3 ? '#e2f4ff' : tint;
      g.lineWidth = r * (.035 + hash(i + 55) * .08);
      g.beginPath();
      g.moveTo(cx - r, y + wobble);
      g.bezierCurveTo(cx - r * .3, y - r * .1, cx + r * .3, y + r * .1, cx + r, y - wobble);
      g.stroke();
    }
    // 地表斑块与环形坑
    g.globalAlpha = .16;
    g.fillStyle = '#041423';
    for (let i = 0; i < 16; i++) {
      const a = hash(i * 5 + 3) * Math.PI * 2;
      const d = Math.sqrt(hash(i * 5 + 4)) * r * .86;
      const cr = r * (.025 + hash(i * 5 + 5) * .075);
      g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, cr, 0, Math.PI * 2); g.fill();
    }
    // 晨昏阴影
    g.globalAlpha = 1;
    g.fillStyle = linear(g, cx + r * .96, cy + r * .15, cx - r * .84, cy - r * .38,
      [[0, '#d8e9ff16'], [.28, '#0000'], [.68, '#051026d5'], [1, '#030613ff']]);
    g.fillRect(0, 0, w, h);
    // 受光侧高光
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = .34;
    g.fillStyle = radial(g, cx + r * .66, cy + r * .05, r * .9, `${tint}aa`);
    g.fillRect(0, 0, w, h);
    g.restore();

    // 大气边缘光
    g.save();
    g.globalCompositeOperation = 'screen';
    const atm = g.createRadialGradient(cx, cy, r * .83, cx, cy, r * 1.14);
    atm.addColorStop(0, '#0000');
    atm.addColorStop(.52, '#69b8ef62');
    atm.addColorStop(1, '#0000');
    g.fillStyle = atm;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = linear(g, cx - r, cy, cx + r, cy, [[0, '#5b84c332'], [.63, '#61b2e879'], [1, '#cff5ffce']]);
    g.lineWidth = 2.2;
    g.beginPath(); g.arc(cx, cy, r, -.94, 2.3); g.stroke();
    g.restore();

    return c;
  }

  const stars = Array.from({ length: 141 }, (_, index) => ({
    x: pointRandom(index * 3) * W,
    y: pointRandom(index * 3 + 1) * H,
    depth: pointRandom(index * 3 + 2),
  }));

  function drawSpace(age, title) {
    ctx.fillStyle = '#02060e';
    ctx.fillRect(0, 0, W, H);
    // 史诗深空场景层接管整个背景：统一逆光、巨型环站、行星大气弧与多层视差
    drawScene(ctx, age, title);
    ctx.save();
    ctx.globalAlpha = .44;
    for (const star of stars) {
      const speed = 12 + star.depth * (title ? 14 : 64);
      const x = ((star.x - age * speed) % W + W) % W;
      const alpha = Math.round((.19 + star.depth * .51) * 255).toString(16).padStart(2, '0');
      ctx.fillStyle = `#b4d9e9${alpha}`;
      const length = star.depth > .87 ? 2.4 + star.depth * (title ? 2 : 9) : 1.2;
      ctx.fillRect(x, star.y, length, star.depth > .88 ? 1.5 : 1);
    }
    ctx.restore();
  }

  return { ready, draw: drawSpace };
}
