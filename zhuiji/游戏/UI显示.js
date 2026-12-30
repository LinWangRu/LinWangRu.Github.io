'use strict';

/* 显示层。标题、补给标签、战况、通讯、教学锁定与结算。 */
function createInterface(stage, screen) {
  const F = LevelOne;
  const { WIDTH: W, HEIGHT: H } = F;
  const { ctx, pictures, load, texture, chinese, numeric, cyan, gold, text, line, rectangle, circle, glow, picture } = stage;
  const { hash, pointRandom, linear, radial, sheet } = AssetLab;
  const frames = 'assets/kenney-ui-pack-sci-fi/PNG/Extra/Double/';
  const ready = Promise.all([
    load('commPanel', frames + 'panel_rectangle_screws.png'),
    load('commAvatar', frames + 'panel_glass_notches.png'),
    texture('box', 'assets/funnydude-crate-box/crate_box.png', 13,
      { tint: '#8ce9ff', metal: ['#0a2634', '#4d9bb5', '#081d2c'], light: [[.5, .12], [.5, .88]], panels: 3 }),
  ]);
  const byId = id => document.getElementById(id);
  const home = byId('home');
  const result = byId('result');
  const pauseButton = byId('pause');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let sceneKey = '';
  let scanTile, grainTile;

  function prepare() {
    scanTile = sheet(4, 4);
    const s = scanTile.getContext('2d');
    s.fillStyle = 'rgba(120,205,225,.035)';
    s.fillRect(0, 0, 4, 1);

    grainTile = sheet(96, 96);
    const q = grainTile.getContext('2d');
    const data = q.createImageData(96, 96);
    for (let i = 0; i < data.data.length; i += 4) {
      const v = hash(i * .37) > .86 ? 26 : 0;
      data.data[i] = 150; data.data[i + 1] = 220; data.data[i + 2] = 240;
      data.data[i + 3] = v;
    }
    q.putImageData(data, 0, 0);
  }

  /* ── 五、通讯立绘的全息化处理 ───────────────────────────────────── */
  function comm(g, person, active, x, y, w, h, t) {
    const tone = person === 'pilot' ? '#68e6dd' : '#f0bd7c';
    const opacity = g.globalAlpha;
    g.save();
    g.beginPath(); g.rect(x, y, w, h); g.clip();
    // 冷/暖色全息罩染
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = opacity * (active ? .07 : .04);
    g.fillStyle = linear(g, x, y, x, y + h, [[0, tone], [1, '#0000']]);
    g.fillRect(x, y, w, h);
    // 水平扫描线
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = opacity * .045;
    g.fillStyle = '#02131c';
    for (let sy = y; sy < y + h; sy += 4) g.fillRect(x, sy, w, 1.2);
    // 扫描亮带
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = opacity * (active ? .11 : .06);
    const sweep = y + ((t * 46) % (h + 44)) - 22;
    g.fillStyle = linear(g, x, sweep - 16, x, sweep + 16, [[0, '#0000'], [.5, tone], [1, '#0000']]);
    g.fillRect(x, sweep - 16, w, 32);
    // 边缘色差
    g.globalAlpha = opacity * .38;
    g.fillStyle = '#4ad9ff55'; g.fillRect(x, y, 2, h);
    g.fillStyle = '#ff8f8f3d'; g.fillRect(x + w - 2, y, 2, h);
    // 用窗底颜色压暗制服，保留主画布和边框的不透明度。
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = opacity;
    g.fillStyle = linear(g, x, y + h * .76, x, y + h, [[0, '#101a2d00'], [1, '#101a2d99']]);
    g.fillRect(x, y + h * .76, w, h * .24);
    g.restore();

    // 通讯窗外框：斜切角、刻度、信号条
    g.save();
    g.globalCompositeOperation = 'screen';
    g.strokeStyle = active ? tone : '#6e8b9c';
    g.lineWidth = 1.4;
    g.globalAlpha = opacity * .9;
    const cut = 11;
    g.beginPath();
    g.moveTo(x + cut, y + 1); g.lineTo(x + w - 1, y + 1);
    g.lineTo(x + w - 1, y + h - cut); g.lineTo(x + w - cut, y + h - 1);
    g.lineTo(x + 1, y + h - 1); g.lineTo(x + 1, y + cut); g.closePath();
    g.stroke();
    for (let i = 1; i <= 4; i++) {
      g.globalAlpha = opacity * (.35 + .55 * Math.abs(Math.sin(t * 3 + i)));
      g.fillStyle = tone;
      g.fillRect(x + w - 9 - i * 5, y + h - 7, 3, -i * 2.2);
    }
    g.restore();
  }

  /* ── 六、界面细节与屏幕后期 ─────────────────────────────────────── */
  const skillColors = { U: '#86f7e1', I: '#ffc276', O: '#b7b4ff' };
  const skillIcons = {};

  function emblemPath(g, points, fill, stroke, width = 1) {
    g.beginPath();
    for (const [index, [x, y]] of points.entries()) {
      if (index === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    if (fill) {
      g.closePath();
      g.fillStyle = fill;
      g.fill();
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = width;
      g.stroke();
    }
  }

  function skillIcon(key) {
    const icon = sheet(192, 192);
    const g = icon.getContext('2d');
    const color = skillColors[key];
    g.scale(4, 4);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.fillStyle = radial(g, 24, 24, 22, `${color}3c`);
    g.fillRect(0, 0, 48, 48);
    const metal = linear(g, 0, 8, 0, 42, [[0, '#52667c'], [.32, '#27384f'], [1, '#101a2a']]);
    const edge = linear(g, 0, 8, 0, 41, [[0, '#e3f5ff'], [.29, color], [1, `${color}66`]]);
    const core = linear(g, 16, 14, 30, 33, [[0, '#ffffff'], [.34, color], [1, `${color}70`]]);

    if (key === 'U') {
      // Three interlocking field emitters surround a hexagonal magnetic core.
      emblemPath(g, [[24, 5], [39, 13], [39, 29], [33, 37], [24, 43], [15, 37], [9, 29], [9, 13]], metal, edge, 1.45);
      emblemPath(g, [[24, 10], [34, 16], [34, 28], [24, 36], [14, 28], [14, 16]], '#091b24', `${color}ac`);
      for (const side of [-1, 1]) {
        g.save();
        g.translate(24, 0);
        g.scale(side, 1);
        emblemPath(g, [[13, 14], [16, 16], [16, 28], [11, 35], [8, 32], [12, 26]], '#274652', color, .85);
        emblemPath(g, [[12, 18], [12, 24], [10, 27]], null, '#e2fff7', 1.2);
        g.restore();
      }
      emblemPath(g, [[24, 15], [31, 19], [31, 27], [24, 32], [17, 27], [17, 19]], '#123b43', color);
      emblemPath(g, [[24, 19], [28, 23], [24, 28], [20, 23]], core);
      emblemPath(g, [[20, 36], [24, 39], [28, 36]], null, color, 1.8);
    } else if (key === 'I') {
      // A split, armored shell contains an exposed hot core and aft exhaust fins.
      g.setLineDash([2, 3.5]);
      g.beginPath();
      g.arc(24, 24, 18, -1.2, 5.1);
      g.strokeStyle = `${color}8e`;
      g.lineWidth = 1;
      g.stroke();
      g.setLineDash([]);
      g.save();
      g.translate(24, 24);
      g.rotate(-Math.PI / 4);
      for (const side of [-1, 1]) {
        g.save();
        g.scale(1, side);
        emblemPath(g, [[-15, 3], [-10, 8], [3, 9], [10, 6], [16, 1], [6, 3], [-7, 3]], metal, edge, 1.15);
        emblemPath(g, [[-11, 6], [-5, 6], [0, 7]], null, color, 1.35);
        g.restore();
      }
      emblemPath(g, [[-10, 0], [-4, -3], [8, -2], [13, 0], [8, 2], [-4, 3]], core);
      emblemPath(g, [[-22, 0], [-15, 0]], null, color, 1.75);
      emblemPath(g, [[-20, -5], [-16, -4]], null, `${color}9c`);
      emblemPath(g, [[-20, 5], [-16, 4]], null, `${color}9c`);
      g.restore();
      emblemPath(g, [[33, 7], [40, 7], [40, 14]], null, '#fff0d9', 1.35);
      emblemPath(g, [[15, 41], [8, 41], [8, 34]], null, color, 1.35);
    } else {
      // Paired escort airframes and a shared command link.
      for (const side of [-1, 1]) {
        g.save();
        g.translate(24 + side * 9, 23);
        g.scale(side, 1);
        emblemPath(g, [[-3, -13], [3, -7], [9, 3], [10, 12], [5, 9], [1, 5], [-3, 9], [-7, 10], [-6, 3]], metal, edge, 1.2);
        emblemPath(g, [[-3, -8], [1, -3], [1, 1], [-3, 0]], core);
        emblemPath(g, [[4, 2], [7, 6], [7, 8]], null, color, 1.35);
        emblemPath(g, [[-3, 12], [-3, 16]], null, color, 1.6);
        g.restore();
      }
      emblemPath(g, [[15, 8], [21, 4], [27, 4], [33, 8]], null, `${color}a0`);
      emblemPath(g, [[19, 37], [24, 42], [29, 37]], null, color, 1.4);
      emblemPath(g, [[24, 18], [27, 22], [24, 26], [21, 22]], core);
    }
    return icon;
  }

  function hudIcon(g, key, x, y, size) {
    skillIcons[key] ??= skillIcon(key);
    g.drawImage(skillIcons[key], x, y, size, size);
  }

  function commFlow(g, x, y, w, h, color, t, active) {
    const outline = new Path2D();
    outline.roundRect(x, y, w, h, 9);
    const sweep = x - 80 + ((t * 158) % (w + 160));
    g.save();
    g.clip(outline);
    g.fillStyle = linear(g, sweep - 62, y, sweep + 45, y + 42, [
      [0, '#0000'], [.42, '#0000'], [.65, `${color}${active ? '22' : '0d'}`], [1, '#0000'],
    ]);
    g.fillRect(x, y, w, h);
    g.restore();

    g.save();
    g.strokeStyle = linear(g, sweep - 73, y, sweep + 57, y, [
      [0, '#0000'], [.38, `${color}26`], [.73, `${color}${active ? 'f2' : '59'}`], [1, '#0000'],
    ]);
    g.lineWidth = active ? 2.25 : 1.25;
    g.stroke(outline);
    g.restore();
  }

  let ammoIcon;
  function hudAmmo(g, x, y) {
    ammoIcon ??= AssetLab.cache(24, 24, icon => {
      icon.translate(12, 12);
      icon.rotate(Math.PI / 4);
      icon.lineJoin = 'round';
      const jacket = linear(icon, -4, 0, 4, 0, [
        [0, '#4cb5d0'], [.38, '#defaff'], [.65, '#8ed9ed'], [1, '#367c9a'],
      ]);
      const brass = linear(icon, -4, 0, 4, 0, [
        [0, '#b6753f'], [.34, '#ffe8a0'], [.64, '#edbd69'], [1, '#9c5c34'],
      ]);
      emblemPath(icon, [[0, -11], [3.25, -6.5], [4, -3.6], [-4, -3.6], [-3.25, -6.5]],
        jacket, '#162a3c', .8);
      emblemPath(icon, [[-4, -4.2], [4, -4.2], [4.1, 7], [-4.1, 7]],
        brass, '#412d2d', .8);
      emblemPath(icon, [[-4.6, 7.3], [4.6, 7.3], [4.6, 9], [3.8, 10], [-3.8, 10], [-4.6, 9]],
        brass, '#412d2d', .8);
      emblemPath(icon, [[-3.6, -3], [3.6, -3]], null, '#ffe5ab', .8);
    }, 4);
    g.drawImage(ammoIcon, x, y, 24, 24);
  }

  function hud(g, t) {
    g.save();
    g.globalCompositeOperation = 'screen';
    // 左下方波形读数
    g.globalAlpha = .48;
    g.strokeStyle = '#6fd6cf';
    g.lineWidth = 1.2;
    g.beginPath();
    for (let i = 0; i <= 74; i++) {
      const x = 42 + i * 3.6;
      const y = 617 - (Math.sin(i * .34 + t * 2.6) * 3.5 + Math.sin(i * .11 - t * 1.4) * 2.6);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    // 右下雷达圆环
    g.globalAlpha = .34;
    g.translate(1192, 674);
    for (const r of [13, 22, 31]) {
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2);
      g.strokeStyle = '#69d5cd'; g.lineWidth = 1; g.stroke();
    }
    const sweep = t * 1.6;
    g.globalAlpha = .5;
    g.strokeStyle = '#9ffbea';
    g.beginPath(); g.moveTo(0, 0);
    g.lineTo(Math.cos(sweep) * 31, Math.sin(sweep) * 31); g.stroke();
    g.restore();
  }

  function overlay(g, t, phase) {
    g.save();
    // 扫描线：只做轻微质感，避免把主体与背景一起压灰
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = .15;
    g.fillStyle = g.createPattern(scanTile, 'repeat');
    g.fillRect(0, 0, W, H);
    // 噪点
    g.globalAlpha = .09;
    g.fillStyle = g.createPattern(grainTile, 'repeat');
    g.fillRect(0, 0, W, H);
    // 暗角：只压四角，战斗主体所在的左中区域保持明亮
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    const vr = g.createRadialGradient(W * .46, H * .5, 470, W * .46, H * .5, 900);
    vr.addColorStop(0, '#0000'); vr.addColorStop(1, '#02060e44');
    g.fillStyle = vr;
    g.fillRect(0, 0, W, H);
    // 四角定位框
    g.globalCompositeOperation = 'screen';
    g.strokeStyle = phase === 'battle' ? '#7cf3e479' : '#7cf3e448';
    g.lineWidth = 1;
    for (const [x, y, dx, dy] of [[14, 14, 1, 1], [W - 14, 14, -1, 1], [14, H - 14, 1, -1], [W - 14, H - 14, -1, -1]]) {
      g.beginPath();
      g.moveTo(x + dx * 26, y); g.lineTo(x, y); g.lineTo(x, y + dy * 26);
      g.stroke();
    }
    g.restore();
  }
  prepare();

  function corner(x, y, dx, dy, color, size = 17) {
    line(x, y, x + dx * size, y, color);
    line(x, y, x, y + dy * size, color);
  }

  function drawTitle(age) {
    const x = 915;
    const y = 362;
    const soft = ctx.createLinearGradient(0, 0, 1000, 0);
    soft.addColorStop(0, '#070f1cf2');
    soft.addColorStop(.44, '#0a1422b5');
    soft.addColorStop(1, '#111b2c00');
    ctx.fillStyle = soft;
    ctx.fillRect(0, 0, W, H);
    glow(x, y, 325, '#37678952');
    for (const r of [136, 176, 216]) circle(x, y, r, null, '#9ae4e529');
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(age * .075);
    for (let i = 0; i < 60; i++) {
      const a = i * Math.PI / 30;
      const inner = i % 5 ? 206 : 199;
      line(Math.cos(a) * inner, Math.sin(a) * inner, Math.cos(a) * 213, Math.sin(a) * 213,
        i % 5 ? '#9ce9f241' : '#aff9f782');
    }
    ctx.restore();
    ctx.beginPath();
    ctx.arc(x, y, 216, -.62, .53);
    ctx.strokeStyle = '#a3f2e8a0';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 176, 2.44, 3.42);
    ctx.strokeStyle = '#a3f2e878';
    ctx.stroke();
    line(660, y, 1173, y, '#a2eee31f');
    line(x, 114, x, 619, '#a2eee31f');
    corner(639, 104, 1, 1, '#70b6be99', 29);
    corner(1187, 104, -1, 1, '#70b6be99', 29);
    corner(639, 626, 1, -1, '#70b6be99', 29);
    corner(1187, 626, -1, -1, '#70b6be99', 29);
    ctx.save();
    ctx.translate(x, y + Math.sin(age * 1.4) * 6);
    ctx.rotate(-.31);
    for (let i = 0; i < 14; i++) {
      const drift = (age * (85 + pointRandom(i) * 140) + i * 41) % 315;
      const py = (pointRandom(i + 102) - .5) * 214;
      line(-139 - drift, py, -118 - drift, py, '#75c4de40', 1.1);
    }
    glow(0, 0, 162, '#43b9f44a');
    RayFrame.draw(ctx, 18, -9, 2.12);
    ctx.restore();
    industrialPanel(1000, 548, 159, 43, 9, cyan);
    text('雷影 I', 1139, 577, 20, { weight: 780, color: '#ddf9f6', align: 'right' });
    line(980, 569, 1000, 569, '#a6eeee9f');
    line(957, 548, 980, 569, '#a6eeee9f');
    circle(954, 545, 2, '#a6eeeead');
  }

  function supplyIcon(type, x, y, color, size = 1) {
    if (type === 'hull') {
      line(x - 7 * size, y, x + 7 * size, y, color, 3 * size);
      line(x, y - 7 * size, x, y + 7 * size, color, 3 * size);
    } else {
      for (let i = -1; i <= 1; i++) {
        rectangle(x + i * 6 * size - 2 * size, y - 7 * size, 4 * size, 14 * size, 2 * size, color);
      }
    }
  }

  function drawBox(box) {
    const color = box.type === 'ammo' ? '#81eaff' : '#a4ffb5';
    ctx.save();
    if (box.age >= 8 && Math.floor(box.age * 6) % 2) ctx.globalAlpha = .53;
    glow(box.x, box.y, 56, `${color}68`);
    rectangle(box.x - 18, box.y - 18, 36, 36, 6, '#112935', color);
    ctx.globalAlpha *= .6;
    picture('box', box.x, box.y, 30, 30);
    ctx.globalAlpha /= .6;
    rectangle(box.x - 13, box.y - 13, 26, 26, 4, '#0d2430ba');
    supplyIcon(box.type, box.x, box.y, color);
    text(box.type === 'ammo' ? '弹药' : '回血', box.x, box.y + 35, 13, { weight: 700, color, align: 'center' });
    ctx.restore();
  }

  function drawEnemyStatus(game, enemy) {
    if (enemy === game.boss) return;
    const transport = enemy.kind === 'transport';
    const color = RayFrame.colors[enemy.kind];
    ctx.save();
    if (!enemy.fleeing) {
      const top = enemy.y - 48;
      const fraction = Math.max(0, enemy.hp / enemy.maxHp);
      rectangle(enemy.x - 29, top, 58, 3.5, 1.5, '#04070e');
      rectangle(enemy.x - 29, top, 58 * fraction, 3.5, 1.5, color);
      if (transport) {
        const remaining = Math.max(0, F.TRANSPORT_LIFE - enemy.age);
        const warning = remaining <= 3 ? '#ff906e' : '#ffda91';
        text(`${Math.ceil(remaining)}s`, enemy.x, top - 8, 12, { font: numeric, weight: 750, color: warning, align: 'center' });
      } else if (F.chargeWarning(enemy)) {
        const warning = enemy.chargeAngle === null ? '冲锋预警' : '冲锋中';
        text(warning, enemy.x, top - 8, 13, { weight: 800, color: '#ff9a78', align: 'center' });
      }
    }
    ctx.restore();
  }

  function panelTile(name, x, y, width, height, edge) {
    const image = pictures[name];
    if (!image) return;
    const stride = 22;
    const sx = [0, stride, image.width - stride, image.width];
    const sy = [0, stride, image.height - stride, image.height];
    const dx = [x, x + edge, x + width - edge, x + width];
    const dy = [y, y + edge, y + height - edge, y + height];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        ctx.drawImage(image, sx[col], sy[row], sx[col + 1] - sx[col], sy[row + 1] - sy[row],
          dx[col], dy[row], dx[col + 1] - dx[col], dy[row + 1] - dy[row]);
      }
    }
  }

  function industrialPath(x, y, width, height, cut) {
    ctx.beginPath();
    ctx.moveTo(x + cut, y);
    ctx.lineTo(x + width, y);
    ctx.lineTo(x + width, y + height - cut);
    ctx.lineTo(x + width - cut, y + height);
    ctx.lineTo(x, y + height);
    ctx.lineTo(x, y + cut);
    ctx.closePath();
  }

  function industrialPanel(x, y, width, height, cut, accent, active = false) {
    const metal = ctx.createLinearGradient(0, y, 0, y + height);
    metal.addColorStop(0, '#1b2b3bf5');
    metal.addColorStop(.4, '#101b2af5');
    metal.addColorStop(1, '#080f1cf6');
    industrialPath(x, y, width, height, cut);
    ctx.fillStyle = metal;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = `${accent}${active ? 'b0' : '64'}`;
    ctx.stroke();
    ctx.save();
    ctx.clip();
    for (let stripe = 0; stripe < 6; stripe++) {
      const px = x + width - 65 + stripe * 8;
      line(px, y + 10, px + 6, y + 1, `${accent}2c`, 2.3);
    }
    ctx.restore();
    line(x + cut, y + 1, x + cut + 42, y + 1, `${accent}b0`);
    line(x + 2, y + cut, x + 2, y + height - 2, `${accent}${active ? 'ff' : '85'}`, 2);
    circle(x + width - 7, y + cut + 1, 2, '#091019', '#66798e');
  }

  function drawHud(game) {
    const { player } = game;
    const recentHit = game.effects.find(fx => fx.type === 'damage');
    const hullColor = player.hp > 45 ? '#f4c787' : '#ff8389';
    const ammoColor = player.ammo <= 20 ? '#ff9c83' : '#e3fbff';
    industrialPanel(24, 22, 342, 86, 12, player.hp <= 45 || recentHit ? '#ff817c' : cyan, Boolean(recentHit));
    text('雷影 I', 41, 45, 15, { color: '#e3f2f6', weight: 850 });
    text('机体完整度', 41, 66, 11, { color: '#a0bccb', weight: 650 });
    text(`${player.hp} / ${F.MAX_HULL}`, 231, 65, 13, {
      font: numeric, color: hullColor, align: 'right', weight: 750,
    });
    for (let index = 0; index < 10; index++) {
      const x = 41 + index * 19.2;
      industrialPath(x, 74, 16.6, 13, 4);
      ctx.fillStyle = '#273748';
      ctx.fill();
      const fraction = F.clamp(player.hp / F.MAX_HULL * 10 - index, 0, 1);
      ctx.save();
      ctx.clip();
      if (recentHit) {
        const previous = F.clamp((player.hp + recentHit.value) / F.MAX_HULL * 10 - index, 0, 1);
        ctx.fillStyle = `rgba(255,115,114,${(1 - recentHit.age / recentHit.duration) * .8})`;
        ctx.fillRect(x, 74, 16.6 * previous, 13);
      }
      ctx.fillStyle = linear(ctx, x, 74, x, 87, [[0, hullColor], [1, player.hp > 45 ? '#b57348' : '#a24252']]);
      ctx.fillRect(x, 74, 16.6 * fraction, 13);
      ctx.fillStyle = '#ffffff55';
      ctx.fillRect(x, 75, 16.6 * fraction, 2);
      ctx.restore();
    }
    line(41, 94, 230, 94, '#456477');
    line(250, 46, 250, 94, '#496272');
    hudAmmo(ctx, 259, 47);
    text(player.ammo ? '弹药' : '弹药耗尽', 286, 64, 12, { color: player.ammo ? '#a0bccb' : ammoColor, weight: 650 });
    text(String(player.ammo).padStart(3, '0'), 347, 91, 24, {
      font: numeric, align: 'right', weight: 800, color: ammoColor,
    });
    if (['battle', 'arrival', 'tutorial', 'bossIntro'].includes(game.phase)) {
      drawSkill(game, 'U', 24, 114);
      drawSkill(game, 'I', 140, 114);
      drawSkill(game, 'O', 256, 114);
    }

    industrialPanel(990, 22, 266, 56, 11, cyan);
    if (game.boss) {
      text('第三关 / 千刃拦截', 1008, 52, 15, { weight: 800 });
      text(formatTime(game.combatTime), 1241, 55, 20, { font: numeric, align: 'right', weight: 800 });
      return;
    }
    const totalWaves = F.waveNames.length;
    const label = game.phase === 'intro' ? '接收任务' : game.phase === 'outro' ? '已抵达补给站' :
      game.phase === 'lost' ? '飞行中断' : `第 ${game.wave} / ${totalWaves} 波`;
    text(label, 1008, 45, 15, { weight: 800 });
    const step = totalWaves > 6 ? 11 : 17;
    for (let i = 0; i < totalWaves; i++) {
      const color = i + 1 === game.wave ? cyan : i + 1 < game.wave ? '#519390' : '#2e4355';
      ctx.fillStyle = color;
      ctx.fillRect(1008 + i * step, 57, step - 4, 3);
    }
    const remaining = game.enemies.filter(enemy => !enemy.fleeing).length;
    if (game.phase === 'battle') text(`敌机 ${remaining}`, 1153, 61, 12, { align: 'right', color: '#b8cdd7' });
    line(1165, 31, 1165, 66, '#364e60');
    text(formatTime(game.combatTime), 1241, 61, 20, { font: numeric, align: 'right', weight: 750, color: '#ecf9ff' });
  }

  function drawBossStatus(game) {
    const boss = game.boss;
    if (['bossDebrief', 'bossComplete', 'lost'].includes(game.phase)) return;
    const color = boss.fleeing ? '#9adcfb' : '#ff936e';
    industrialPanel(401, 22, 551, 65, 11, color, boss.aim !== null);
    text('千刃', 421, 48, 18, { color, weight: 850 });
    const phase = boss.fleeing ? '跃迁护盾 · 撤离中' : boss.pattern === 'sweep' ? '横扫弹幕' :
      boss.aim !== null ? '定向追击 · 锁定' : '定向追击';
    text(phase, 492, 47, 14, { color: '#daeaf1', weight: 700 });
    text(`${boss.hp} / ${boss.maxHp}`, 931, 49, 15, { font: numeric, align: 'right', weight: 800 });
    const width = 510;
    rectangle(421, 60, width, 9, 2, '#24334b');
    rectangle(421, 60, width * boss.hp / boss.maxHp, 9, 2, color);
    for (const threshold of [F.BOSS_RETREAT, F.BOSS_PURSUIT]) {
      const notch = 421 + width * threshold / boss.maxHp;
      line(notch, 58, notch, 73, '#111b2d', 2);
    }
    if (boss.aim === null) return;
    const { x, y } = boss.target;
    circle(x, y, 29, '#ff544a12', '#ff806d', 1.5);
    for (const side of [-1, 1]) {
      line(x + side * 23, y, x + side * 37, y, '#ff987b', 2);
      line(x, y + side * 23, x, y + side * 37, '#ff987b', 2);
    }
  }

  function formatTime(seconds) {
    const whole = Math.floor(seconds);
    return `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`;
  }

  function drawSkill(game, key, x, y) {
    const spec = F.skills[key];
    const state = game.abilities[key];
    const wait = Math.max(0, state.readyAt - game.combatTime);
    const seconds = Math.max(0, state.ends - game.combatTime);
    const accent = skillColors[key];
    const ready = state.charges > 0 && wait === 0 && !state.active;
    industrialPanel(x, y, 110, 64, 8, accent, state.active);
    if (state.active) {
      ctx.fillStyle = linear(ctx, x, y, x + 110, y, [[0, `${accent}36`], [1, `${accent}04`]]);
      ctx.fillRect(x + 4, y + 6, 102, 47);
    }
    rectangle(x + 7, y + 12, 36, 36, 4, '#080f1bbf', `${accent}54`);
    ctx.save();
    ctx.globalAlpha = state.active || ready ? 1 : wait ? .65 : .45;
    hudIcon(ctx, key, x + 6, y + 11, 38);
    ctx.restore();
    rectangle(x + 48, y + 8, 16, 14, 2, `${accent}22`, `${accent}64`);
    text(key, x + 56, y + 18.8, 9, { align: 'center', font: numeric, weight: 800, color: accent });
    text(`×${state.charges}`, x + 100, y + 20, 12, { font: numeric, color: accent, align: 'right', weight: 800 });
    text(spec.name, x + 48, y + 37, 12, { weight: 750, color: '#edf5fa' });
    const status = state.active ? (key === 'I' ? '飞行中' : `生效 ${seconds.toFixed(1)}s`) :
      wait ? `冷却 ${wait.toFixed(1)}s` : ready ? '可用' : '次数耗尽';
    text(status, x + 48, y + 52, 10, { color: state.active || ready ? accent : '#b2c0cd', weight: 650 });
    const fraction = state.active ? (spec.duration ? seconds / spec.duration : 1) :
      wait ? 1 - wait / spec.cooldown : Number(ready);
    line(x + 8, y + 59, x + 100, y + 59, '#354558', 2);
    if (fraction > 0) line(x + 8, y + 59, x + 8 + 92 * fraction, y + 59, accent, 2);
  }

  function drawBattleInterface(game) {
    const bottom = 644;
    line(32, 628, W - 32, 628, '#48758761');
    const captions = [
      '低级战机成双接近，先熟悉移动和主炮节奏。',
      '中级战机加入，留意两条平行弹道。',
      '警戒：旋风 II 的母弹会散成八向弹幕。',
      '敌方运输机首次出现，10 秒内击落可回收补给。',
      '旋风 II 增至两架，注意母弹与直射弹交叠。',
      '编队变密，可用爆裂弹范围清场。',
      '上下同时封锁，机动穿隙并保留屏障。',
      '最后一波拦截，三架运输机与四架旋风 II 同时压上。',
    ];
    const chargeWarning = game.enemies.some(F.chargeWarning);
    text(chargeWarning ? '冲锋警报' : '飞行提示', 42, bottom + 17, 13, {
      weight: 750, color: chargeWarning ? '#ff9a78' : cyan,
    });
    text(chargeWarning ? '敌机锁定后沿直线冲撞，离开冲锋路线。' : captions[game.wave - 1],
      42, bottom + 39, 16, { color: '#ccdce6' });
    text('已拾取补给', 1233, bottom + 18, 13, { align: 'right', color: '#a6bdc9' });
    text(String(game.collected).padStart(2, '0'), 1233, bottom + 43, 23, {
      align: 'right', font: numeric, color: cyan, weight: 750,
    });
    if (game.nextWave !== null) {
      const remaining = Math.max(0, game.nextWave - game.combatTime);
      industrialPanel(480, 110, 320, 68, 11, cyan);
      text('拦截清除', 640, 135, 19, { align: 'center', weight: 780, color: cyan });
      text(`下一波 ${remaining.toFixed(1)} 秒`, 640, 159, 14, {
        align: 'center', color: '#d2e4ea',
      });
      line(502, 170, 778, 170, '#385568', 2);
      line(502, 170, 502 + 276 * (1 - remaining / 2), 170, cyan, 2);
    } else if (game.waveAge < 1.65) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1.65 - game.waveAge) / .4);
      industrialPanel(505, 113, 270, 54, 10, cyan);
      text(`${String(game.wave).padStart(2, '0')} / ${String(F.waveNames.length).padStart(2, '0')}`, 640, 133, 10, {
        align: 'center', font: numeric, weight: 700, color: '#93b4c5',
      });
      text(F.waveNames[game.wave - 1], 640, 154, 19, { align: 'center', weight: 750, color: '#dbfffa' });
      ctx.restore();
    }
  }

  function wrap(value, width, size) {
    ctx.font = `560 ${size}px ${chinese}`;
    const rows = [];
    let row = '';
    for (const char of value) {
      if (row && ctx.measureText(row + char).width > width) {
        rows.push(row);
        row = char;
      } else {
        row += char;
      }
    }
    if (row) rows.push(row);
    return rows;
  }

  function drawComm(game, visualTime, person, active, value, introProgress) {
    const left = person === 'pilot';
    const signal = person === 'onboard' || person === 'technician';
    const edge = reducedMotion.matches ? 0 : (1 - introProgress) ** 3 * 42 * (left ? -1 : 1);
    const cardX = (left ? 26 : 753) + edge;
    const cardY = 517;
    const avatarX = left ? cardX : cardX + 371;
    const panelX = left ? cardX + 130 : cardX;
    const portraitY = cardY - 2;
    const color = person === 'technician' ? '#90e9bb' : signal ? '#9cddff' : left ? cyan : gold;
    ctx.save();
    ctx.globalAlpha = active ? 1 : .67;
    panelTile('commPanel', panelX, cardY + 15, 371, 133, 13);
    const panel = linear(ctx, panelX, cardY + 16, panelX + 300, cardY + 147,
      [[0, active ? '#142c3efb' : '#102036f7'], [.44, '#0b1829f8'], [1, '#080f1bf5']]);
    rectangle(panelX + 1, cardY + 16, 369, 131, 9, panel, active ? `${color}bc` : '#546e82');
    line(panelX + 12, cardY + 17, panelX + 101, cardY + 17, `${color}b4`, 2);
    commFlow(ctx, panelX + 1, cardY + 16, 369, 131, color, visualTime + (left ? 0 : .42), active);
    picture('commAvatar', avatarX + 65, cardY + 72, 130, 152);
    const glass = ctx.createLinearGradient(avatarX, portraitY, avatarX + 120, portraitY + 145);
    glass.addColorStop(0, signal ? '#244f70' : left ? '#376373' : '#654d44');
    glass.addColorStop(1, '#101a2d');
    rectangle(avatarX + 4, portraitY + 3, 121, 145, 9, glass, active ? `${color}c2` : '#698295');
    ctx.save();
    ctx.globalAlpha = active ? 1 : .8;
    ctx.beginPath();
    ctx.roundRect(avatarX + 5, portraitY + 4, 119, 143, 8);
    ctx.clip();
    if (signal) CommPortraits.drawOnboard(stage, avatarX + 65, portraitY + 73, color, active, visualTime);
    else CommPortraits.draw(ctx, person, game.phase === 'outro', avatarX + 5, portraitY + 4, 119, 143);
    ctx.restore();
    if (!signal) comm(ctx, person, active, avatarX + 4, portraitY + 3, 121, 145, visualTime);
    commFlow(ctx, avatarX + 4, portraitY + 3, 121, 145, color, visualTime, active);
    line(panelX + 19, cardY + 51, panelX + 353, cardY + 51, '#829fab69');
    text(F.names[person], panelX + 18, cardY + 41, 17, { weight: 800, color });
    text(active ? '通话中' : '待机', panelX + 350, cardY + 40, 12, { align: 'right', color: '#b5c9d0' });
    if (active) {
      let size = 20;
      let rows = wrap(value, 334, size);
      while (rows.length > 3 && size > 11) {
        size -= 1;
        rows = wrap(value, 334, size);
      }
      rows.forEach((row, i) => {
        text(row, panelX + 18, cardY + 64 + i * (size + 5), size, { weight: 560, baseline: 'top' });
      });
    }
    ctx.restore();
  }

  function drawTargetLock(game) {
    const { x, y, radius } = F.tutorialTarget(game);
    const progress = game.dialogueIndex ? 1 : Math.min(1, game.dialogueAge / .36);
    const extent = radius + 35 + (1 - progress) ** 3 * 30;
    const trim = '#ff615d';
    ctx.beginPath();
    ctx.rect(0, 80, W, H - 80);
    ctx.moveTo(x + extent, y);
    ctx.arc(x, y, extent, 0, Math.PI * 2);
    ctx.fillStyle = '#13091347';
    ctx.fill('evenodd');
    circle(x, y, extent, null, '#ff645a75', 1.25);
    for (const side of [-1, 1]) {
      line(x + side * (extent - 12), y, x + side * (extent + 10), y, trim, 2);
      line(x, y + side * (extent - 12), x, y + side * (extent + 10), trim, 2);
      for (const vertical of [-1, 1]) {
        const cornerX = x + side * (extent - 13);
        const cornerY = y + vertical * (extent - 13);
        line(cornerX - side * 13, cornerY, cornerX, cornerY, trim, 2.4);
        line(cornerX, cornerY, cornerX, cornerY - vertical * 13, trim, 2.4);
      }
    }
    circle(x, y, 2, '#ffafa5');
    rectangle(x - 90, y + radius + 52, 180, 28, 4, '#25151be8', '#d35858');
    text(`锁定 · ${F.tutorialLabel(game)}`, x, y + radius + 71, 14, {
      align: 'center', weight: 800, color: '#ffd0c9',
    });
  }

  function drawDialogue(game, visualTime) {
    const lines = F.dialogueLines(game);
    const [speaker, value, contact] = lines[game.dialogueIndex];
    const progress = Math.min(1, game.dialogueAge / .34);
    const training = game.phase === 'tutorial';
    const partner = speaker === 'pilot' ? contact ?? (training ? 'onboard' : 'commander') : speaker;
    drawComm(game, visualTime, 'pilot', speaker === 'pilot', value, progress);
    drawComm(game, visualTime, partner, speaker === partner, value, progress);
    text('继续 →', W - 37, H - 27, 17, { align: 'right', weight: 680, color: '#c2dce4' });
  }

  function showFailure(game) {
    byId('result-kicker-text').textContent = game.boss ? '第三关 / 千刃拦截' : `第 ${game.wave} 波`;
    const entries = [
      ['用时', formatTime(game.combatTime)], ['剩余血量', game.player.hp], ['剩余子弹', game.player.ammo],
      ['击中次数', game.hits], ['补给箱', game.collected],
    ];
    byId('stats').replaceChildren(...entries.map(([label, value]) => {
      const group = document.createElement('div');
      const name = document.createElement('dt');
      const amount = document.createElement('dd');
      name.textContent = label;
      amount.textContent = value;
      group.append(name, amount);
      return group;
    }));
    byId('replay').focus();
  }

  function update(game, clearInput) {
    const target = game.phase === 'tutorial' ? F.tutorialTarget(game).kind : '';
    const stamp = `${game.phase}/${game.dialogueIndex}/${game.wave}/${target}`;
    if (stamp === sceneKey) return;
    sceneKey = stamp;
    const failed = game.phase === 'lost';
    const complete = game.phase === 'bossComplete';
    home.hidden = game.phase !== 'title';
    result.hidden = !failed;
    byId('boss-complete').hidden = !complete;
    pauseButton.disabled = game.phase === 'title' || game.phase === 'won' || game.phase === 'bossEscape' || failed || complete;
    const lines = F.dialogueLines(game);
    screen.style.cursor = game.phase === 'battle' ? 'crosshair' : lines ? 'pointer' : 'default';
    if (game.phase === 'arrival' || game.phase === 'tutorial') clearInput();
    if (lines) {
      const [person, value] = lines[game.dialogueIndex];
      byId('announcement').textContent = `${F.names[person]}，${value}`;
    } else if (game.phase === 'arrival') {
      byId('announcement').textContent = '发现新型号，准备识别';
    } else if (game.phase === 'battle') {
      byId('announcement').textContent = game.boss ? '第三关，千刃拦截' : `第 ${game.wave} 波，${F.waveNames[game.wave - 1]}`;
    }
    if (failed) {
      clearInput();
      showFailure(game);
    }
    if (complete) {
      clearInput();
      byId('boss-return').focus();
    }
  }

  function draw(game, backdropTime, visualTime) {
    hud(ctx, game.age);
    overlay(ctx, backdropTime, game.phase);
    if (game.phase === 'battle') drawImpactVignette(game);
    drawHud(game);
    if (game.boss) drawBossStatus(game);
    else if (game.phase === 'battle') drawBattleInterface(game);
    if (game.phase === 'tutorial') drawTargetLock(game);
    if (F.dialogueLines(game)) drawDialogue(game, reducedMotion.matches ? 0 : visualTime);
  }

  function drawImpactVignette(game) {
    const impact = game.effects.find(fx => fx.type === 'damage');
    const danger = game.player.hp <= 45;
    const recoil = impact ? Math.max(0, 1 - impact.age / .36) * (impact.value >= 40 ? .58 : .23) : 0;
    if (!danger && recoil <= 0) return;
    ctx.save();
    ctx.globalAlpha = (danger ? .26 : 0) + (reducedMotion.matches ? 0 : recoil);
    ctx.fillStyle = linear(ctx, 0, 0, 0, H, [[0, '#e43858'], [.22, '#e4385800'], [.77, '#e4385800'], [1, '#e43858']]);
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  return { ready, update, drawTitle, drawBox, drawEnemyStatus, draw };
}
