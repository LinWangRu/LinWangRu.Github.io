'use strict';

/* 开场过场：任务情报卡 → 点火／加速／任务开始 → 战机竖直起飞 →
   镜头由竖直视角转为水平视角，落点对齐第一关玩家出生位置。
   纯 Canvas 2D 绘制，不改动 LevelOne 的规则与数值。 */
function createLaunchSequence(ctx, onCue = () => {}) {
  const W = 1280;
  const H = 720;
  const cards = [
    { title: '天马航道', lines: ['跃迁门将外环殖民星连成一线，', '十二座补给站维持着这条航道。'], color: '#7ddee8' },
    { title: '补给线告急', lines: ['暗影夺取人马 3 工厂，并入侵补给站，', '外环补给线随之中断。'], color: '#ff977c' },
    { title: '雷影 I 出击', lines: ['远征军派雷影 I 前往补给站，', '恢复供电并拦截暗影增援。'], color: '#f7cb80' },
  ];
  const CARD_TIME = 4.5;
  const DUR = { briefing: cards.length * CARD_TIME, ignition: .9, accelerate: .9, mission: .9, takeoff: 1.2, rotate: 2.6 };
  const T = { briefing: 0, ignition: DUR.briefing };
  T.accelerate = T.ignition + DUR.ignition;
  T.mission = T.accelerate + DUR.accelerate;
  T.takeoff = T.mission + DUR.mission;
  T.rotate = T.takeoff + DUR.takeoff;
  T.end = T.rotate + DUR.rotate;
  const cues = [
    [T.ignition, 'launch'],
    [T.accelerate, 'wave'],
    [T.mission, 'resume'],
    [T.takeoff, 'wing'],
  ];
  const cuesFired = new Set();
  let time = 0;
  let active = false;

  /* 确定性星场 */
  let seed = 20261229;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const stars = Array.from({ length: 210 }, () => ({
    x: rand() * W, y: rand() * H, r: .5 + rand() * 1.6, a: .18 + rand() * .68,
  }));

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const easeInOut = v => v < .5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2;
  const mix = (a, b, t) => a + (b - a) * t;

  function Hgrad(x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const [at, color] of stops) g.addColorStop(at, color);
    return g;
  }
  function Rgrad(x, y, r, c0, c1) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, c0);
    g.addColorStop(1, c1);
    return g;
  }
  function starfield(alpha = 1, driftY = 0) {
    ctx.save();
    ctx.globalAlpha = alpha;
    for (const s of stars) {
      const y = (s.y + driftY) % H;
      ctx.fillStyle = `rgba(212,238,255,${s.a})`;
      ctx.fillRect(s.x, y, s.r, s.r);
    }
    ctx.restore();
  }
  function deepSpace(t) {
    ctx.fillStyle = Hgrad(0, 0, W, H, [[0, '#030711'], [.52, '#081426'], [1, '#0d1a2c']]);
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = Rgrad(1040, 150, 460, '#c88b4e24', '#00000000');
    ctx.fillRect(580, 0, 700, 620);
    starfield(1, -t * 6);
    // 右上角行星弧剪影，呼应标题页
    ctx.save();
    ctx.strokeStyle = '#9fc5e038';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(1160, 140, 320, .35, 2.55);
    ctx.stroke();
    ctx.fillStyle = Rgrad(1160, 140, 330, '#12243866', '#04091400');
    ctx.beginPath();
    ctx.arc(1160, 140, 326, .35, 2.55);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function segment(x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function ellipse(x, y, rx, ry, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    ctx.stroke();
  }

  function illustrateBriefing(index, accent) {
    ctx.fillStyle = '#091522';
    ctx.fillRect(0, 0, 448, 216);
    ctx.fillStyle = Rgrad(208, 110, 242, accent + '24', '#00000000');
    ctx.fillRect(0, 0, 448, 216);
    ctx.strokeStyle = '#809daf24';
    ctx.lineWidth = 1;
    for (let x = 14; x < 448; x += 28) segment(x, 0, x, 216);
    for (let y = 10; y < 216; y += 28) segment(0, y, 448, y);
    ctx.strokeStyle = accent;
    ctx.fillStyle = accent;
    ctx.lineWidth = 2;
    if (index === 0) {
      ctx.setLineDash([4, 8]);
      ellipse(232, 113, 182, 59, -.29);
      ctx.setLineDash([]);
      const nodes = [[67, 141], [144, 149], [221, 105], [306, 69], [373, 89]];
      nodes.slice(1).forEach(([x, y], i) => segment(...nodes[i], x, y));
      for (const [x, y] of nodes) {
        ellipse(x, y, 10, 10);
        ctx.fillRect(x - 3, y - 3, 6, 6);
      }
      ellipse(221, 105, 27, 38, -.25);
      ellipse(221, 105, 18, 29, -.25);
    } else if (index === 1) {
      ctx.setLineDash([4, 6]);
      ellipse(221, 106, 76, 76);
      ctx.setLineDash([]);
      ctx.save();
      ctx.translate(221, 106);
      ctx.rotate(-.30);
      ellipse(0, 0, 105, 30);
      ellipse(0, 0, 69, 18);
      ctx.strokeRect(-19, -36, 38, 72);
      segment(-134, 0, -105, 0);
      segment(105, 0, 134, 0);
      ctx.restore();
      segment(203, 84, 239, 128);
      segment(203, 128, 239, 84);
    } else {
      ctx.strokeStyle = accent + '75';
      ellipse(224, 113, 140, 63, -.25);
      ellipse(224, 113, 104, 47, -.25);
      segment(25, 113, 85, 113);
      segment(365, 113, 423, 113);
      RayFrame.draw(ctx, 225, 110, .72, -.27);
    }
  }

  function drawBriefing(t, reducedMotion) {
    const index = Math.min(cards.length - 1, Math.floor(t / CARD_TIME));
    const local = t - index * CARD_TIME;
    const card = cards[index];
    deepSpace(reducedMotion ? 0 : t);
    const x = 371;
    const y = 103;
    const w = 538;
    const h = 500;
    const flip = reducedMotion ? 1 : easeInOut(clamp(local / .42, 0, 1));
    ctx.save();
    ctx.translate(x + w / 2, y);
    ctx.scale(.08 + .92 * flip, 1);
    ctx.translate(-w / 2, 0);
    ctx.fillStyle = Hgrad(0, 0, w, h, [[0, '#122333'], [1, '#08121f']]);
    ctx.strokeStyle = '#456579';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 25);
    ctx.lineTo(25, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, h - 24);
    ctx.lineTo(w - 24, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = card.color;
    ctx.fillRect(45, 31, 34, 2);
    ctx.font = '600 18px "Noto Sans SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`作战情报 ${index + 1} / ${cards.length}`, 93, 39);
    ctx.save();
    ctx.translate(45, 60);
    ctx.beginPath();
    ctx.rect(0, 0, 448, 216);
    ctx.clip();
    illustrateBriefing(index, card.color);
    ctx.restore();
    ctx.strokeStyle = card.color + '66';
    ctx.strokeRect(45, 60, 448, 216);
    ctx.fillStyle = '#f0f8ff';
    ctx.font = '800 48px "Noto Sans SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(card.title, 44, 343);
    ctx.fillStyle = '#b9cedc';
    ctx.font = '500 25px "Noto Sans SC", "Microsoft YaHei", sans-serif';
    card.lines.forEach((line, row) => ctx.fillText(line, 45, 393 + row * 38));
    ctx.fillStyle = '#526b7e55';
    ctx.fillRect(45, 465, 448, 3);
    ctx.fillStyle = card.color;
    ctx.fillRect(45, 465, 448 * clamp(local / CARD_TIME, 0, 1), 3);
    ctx.restore();
  }

  function drawPrompt(t, start, duration, word, sub) {
    deepSpace(t);
    const local = clamp(t - start, 0, duration);
    const alpha = Math.min(1, local / .15, (duration - local) / .22);
    const zoom = mix(1.09, 1, easeInOut(clamp(local / .4, 0, 1)));
    // 发射井底部的预热光
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = Rgrad(W / 2, H + 60, 420, '#45c8e855', '#00000000');
    ctx.fillRect(W / 2 - 440, H - 380, 880, 440);
    ctx.strokeStyle = '#9eeaff30';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 18; i++) {
      const x = W / 2 + (i - 8.5) * 58 + Math.sin(t * 4 + i) * 6;
      const y = H - ((t * (150 + (i % 4) * 60) + i * 75) % 420);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 26 + (i % 3) * 12);
      ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.translate(W / 2, H / 2 - 12);
    ctx.scale(zoom, zoom);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 92px "Microsoft YaHei", "PingFang SC", sans-serif';
    ctx.shadowColor = '#47d7f2bb';
    ctx.shadowBlur = 30;
    ctx.fillStyle = '#e8fbff';
    ctx.fillText(word, 0, 0);
    ctx.shadowBlur = 0;
    ctx.font = '600 18px Orbitron, "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#8bdbe9';
    ctx.fillText(sub, 0, 74);
    const bar = 230 + 120 * (local / duration);
    ctx.strokeStyle = '#8feef3a8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-bar, 112); ctx.lineTo(bar, 112);
    ctx.stroke();
    ctx.strokeStyle = '#8feef3cc';
    ctx.lineWidth = 2.2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * (bar + 18), 98);
      ctx.lineTo(side * (bar + 18), 112);
      ctx.lineTo(side * (bar + 4), 112);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* 竖直发射视角：两侧透视导轨、向上掠过的速度线、引擎光 */
  function verticalShaft(t, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = Hgrad(0, 0, W, 0, [
      [0, '#030913'], [.14, '#0b1b2c'], [.5, '#10263a'], [.86, '#0b1b2c'], [1, '#030913'],
    ]);
    ctx.fillRect(0, 0, W, H);
    starfield(alpha * .8, -t * 240);
    ctx.strokeStyle = '#7ec8df52';
    ctx.lineWidth = 2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(W / 2 + side * 540, H + 40);
      ctx.lineTo(W / 2 + side * 210, -40);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(W / 2 + side * 470, H + 40);
      ctx.lineTo(W / 2 + side * 190, -40);
      ctx.stroke();
      for (let i = 1; i < 11; i++) {
        const p = ((i / 11 + t * .22) % 1);
        const y = H - p * (H + 60);
        const x = W / 2 + side * (540 - p * 330);
        ctx.strokeStyle = `rgba(140,220,240,${.1 + p * .36})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + side * (62 - p * 36), y - 26);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = '#9ae9f236';
    ctx.lineWidth = 1;
    for (let i = 0; i < 34; i++) {
      const x = ((i * 151 + 47) % W);
      const y = H - ((t * (320 + (i % 6) * 80) + i * 91) % (H + 120));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 32 + (i % 4) * 18);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPlume(x, y, angle, length, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = alpha;
    const grad = Hgrad(-length, 0, 0, 0, [[0, '#44cfff00'], [.5, '#57d7ff88'], [1, '#f2ffff']]);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-length, -3);
    ctx.lineTo(0, -13);
    ctx.lineTo(0, 13);
    ctx.lineTo(-length, 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = Rgrad(0, 0, 56, '#bffaffaa', '#00000000');
    ctx.fillRect(-56, -56, 112, 112);
    ctx.restore();
  }

  function drawTakeoff(t) {
    const v = clamp((t - T.takeoff) / DUR.takeoff, 0, 1);
    const p = 1 - (1 - v) ** 3;
    const y = mix(H + 110, 430, p);
    const scale = 1.16;
    verticalShaft(t, 1);
    const plume = 90 + p * 210 + Math.sin(t * 48) * 14;
    drawPlume(W / 2, y + 126 * scale, -Math.PI / 2, plume, .95);
    RayFrame.draw(ctx, W / 2 + 5, y, scale, -Math.PI / 2);
  }

  const smoothstep = v => v * v * (3 - 2 * v);

  /* 镜头转正：把整套画面当作一台绕中心顺时针旋转的相机。
     竖直发射井在相机角 0 时正立，水平补给站背景在相机角 90° 时正立，
     两套世界各按自己的相位随相机一起转并柔和交叉淡化；战机锁定在相机坐标系里
     保持机头朝上，相机转完 90° 时自然朝右，落点正好是游戏出生位置。 */
  function drawRotate(t, drawHorizontalBackground) {
    const raw = clamp((t - T.rotate) / DUR.rotate, 0, 1);
    const p = easeInOut(raw);
    const angle = p * Math.PI / 2;
    const shaftAlpha = 1 - smoothstep(clamp((raw - .18) / .64, 0, 1));
    const worldAlpha = smoothstep(clamp((raw - .12) / .7, 0, 1));

    if (shaftAlpha > .001) {
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate(angle);
      ctx.translate(-W / 2, -H / 2);
      verticalShaft(t, shaftAlpha);
      ctx.restore();
    }
    if (worldAlpha > .001) {
      ctx.save();
      ctx.globalAlpha = worldAlpha;
      ctx.translate(W / 2, H / 2);
      ctx.rotate(angle - Math.PI / 2);
      ctx.translate(-W / 2, -H / 2);
      drawHorizontalBackground();
      ctx.restore();
    }

    // 相机坐标系中，出生点 (191,353) 反旋后的坐标随相机角度变化
    const dx = 191 - W / 2;
    const dy = 353 - H / 2;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const endX = W / 2 + dx * cosA + dy * sinA;
    const endY = H / 2 - dx * sinA + dy * cosA;
    const x = mix(W / 2 + 5, endX, p);
    const y = mix(430, endY, p);
    const scale = mix(1.16, RayFrame.scales.flight, p);

    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(angle);
    ctx.translate(-W / 2, -H / 2);
    if (p < .88) drawPlume(x, y + 126 * scale, -Math.PI / 2, mix(280, 40, p), (1 - p) * .9);
    RayFrame.draw(ctx, x, y, scale, -Math.PI / 2);
    ctx.restore();
  }

  function draw(drawHorizontalBackground, reducedMotion) {
    const t = Math.min(time, T.end);
    if (t < T.ignition) drawBriefing(t, reducedMotion);
    else if (t < T.accelerate) drawPrompt(t, T.ignition, DUR.ignition, '点火', 'IGNITION');
    else if (t < T.mission) drawPrompt(t, T.accelerate, DUR.accelerate, '加速', 'ACCELERATION');
    else if (t < T.takeoff) drawPrompt(t, T.mission, DUR.mission, '任务开始', 'MISSION START');
    else if (t < T.rotate) drawTakeoff(t);
    else drawRotate(t, drawHorizontalBackground);
  }

  function tick(dt) {
    if (!active) return;
    time = Math.min(time + dt, T.end);
    for (const [at, name] of cues) {
      if (time >= at && !cuesFired.has(name)) {
        cuesFired.add(name);
        onCue(name);
      }
    }
  }

  function begin() {
    time = 0;
    active = true;
    cuesFired.clear();
  }

  return {
    ready: document.fonts ? document.fonts.ready : Promise.resolve(),
    begin,
    tick,
    draw,
    get finished() { return active && time >= T.end; },
    get active() { return active; },
    get time() { return time; },
    get duration() { return T.end; },
    get briefingText() {
      if (time >= T.ignition) return '';
      const card = cards[Math.floor(time / CARD_TIME)];
      return `${card.title}。${card.lines.join('')}`;
    },
    phases: T,
  };
}
