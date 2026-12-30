'use strict';

/* 子弹、弹道和命中特效。 */
function createProjectiles(stage) {
  const { ctx, pictures, load, texture, redux, glow, circle, line, picture, text, gold } = stage;
  const { hash, linear, radial } = AssetLab;
  const ready = Promise.all([
    texture('laser', redux + 'Lasers/laserBlue01.png', 6,
      { tint: '#96f4ff', metal: ['#063044', '#60d8f5', '#07263a'] }),
    texture('wingLaser', redux + 'Lasers/laserGreen11.png', 7,
      { tint: '#8dffcf', metal: ['#073a2c', '#55e5ae', '#082c25'] }),
    texture('enemyLaser', redux + 'Lasers/laserRed03.png', 8,
      { tint: '#ff9a9a', metal: ['#3b0d16', '#ec7379', '#310c15'] }),
    texture('split', redux + 'Lasers/laserRed08.png', 9,
      { tint: '#ff8467', metal: ['#3a1009', '#e8664d', '#2c0d08'], light: [[.5, .5]], panels: 3 }),
    texture('spark', redux + 'Effects/star1.png', 12,
      { tint: '#fff3c4', metal: ['#33301a', '#f5e2a0', '#2a2716'] }),
    load('explosion', 'assets/sogomn-explosion/explosion.png'),
  ]);

  function projectile(g, shot, t) {
    const friendly = shot.type === 'player' || shot.type === 'wing';
    const bomb = shot.type === 'bomb';
    if (bomb || shot.type === 'split') return;
    const color = friendly ? (shot.type === 'wing' ? '#8dffcf' : '#96f4ff') :
      shot.type === 'fragment' ? '#ffc478' : '#ff8f8f';
    const speed = Math.hypot(shot.vx, shot.vy);
    const length = friendly ? 58 : 34;
    const angle = Math.atan2(shot.vy, shot.vx);
    g.save();
    g.translate(shot.x, shot.y);
    g.rotate(angle);
    g.globalCompositeOperation = 'screen';
    g.fillStyle = linear(g, 0, 0, -length, 0, [[0, `${color}b0`], [.5, `${color}3c`], [1, '#0000']]);
    g.beginPath();
    g.moveTo(0, -3.4); g.lineTo(-length, -.7); g.lineTo(-length, .7); g.lineTo(0, 3.4);
    g.closePath(); g.fill();
    g.fillStyle = radial(g, 0, 0, friendly ? 19 : 13, `${color}9e`);
    g.fillRect(-20, -20, 40, 40);
    g.fillStyle = '#ffffff';
    g.fillRect(-2, -1.1, 5, 2.2);
    g.restore();
    if (friendly && speed > 0) {
      g.save();
      g.globalCompositeOperation = 'screen';
      g.globalAlpha = .16 + .1 * Math.sin(t * 22 + shot.x * .05);
      g.strokeStyle = color;
      g.lineWidth = 1;
      g.beginPath(); g.moveTo(shot.x - 74, shot.y); g.lineTo(shot.x - 20, shot.y); g.stroke();
      g.restore();
    }
  }

  function explosion(g, x, y, size, progress, tint) {
    const color = tint || '#ffb45c';
    const p = Math.min(1, Math.max(0, progress));
    g.save();
    g.globalCompositeOperation = 'screen';
    const r = size * (.34 + p * .78);
    g.globalAlpha = (1 - p) * .82;
    g.fillStyle = fireGradient(g, x, y, r, color);
    g.fillRect(x - r, y - r, r * 2, r * 2);
    g.globalAlpha = (1 - p) * .6;
    g.fillStyle = radial(g, x, y, r * 1.5, `${color}70`, '#0000');
    g.fillRect(x - r * 1.5, y - r * 1.5, r * 3, r * 3);
    // 冲击环
    g.globalAlpha = (1 - p) * .85;
    g.strokeStyle = '#fff1cf';
    g.lineWidth = 3 * (1 - p) + .6;
    g.beginPath(); g.arc(x, y, r * .92, 0, Math.PI * 2); g.stroke();
    g.globalAlpha = (1 - p) * .4;
    g.strokeStyle = color;
    g.lineWidth = 1.4;
    g.beginPath(); g.arc(x, y, r * 1.24, 0, Math.PI * 2); g.stroke();
    // 碎片射线
    g.globalAlpha = (1 - p) * .8;
    for (let i = 0; i < 11; i++) {
      const a = hash(i * 13 + Math.floor(x)) * Math.PI * 2;
      const inner = r * (.34 + p * .3);
      const outer = r * (.7 + hash(i + 31) * .55);
      g.strokeStyle = i % 3 ? color : '#fff6d8';
      g.lineWidth = 1.6 * (1 - p) + .4;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * inner, y + Math.sin(a) * inner);
      g.lineTo(x + Math.cos(a) * outer, y + Math.sin(a) * outer);
      g.stroke();
    }
    g.restore();
  }

  function fireGradient(g, x, y, radius, color) {
    const fire = g.createRadialGradient(x, y, 0, x, y, radius);
    fire.addColorStop(0, '#fff8e6');
    fire.addColorStop(.24, `${color}dd`);
    fire.addColorStop(.62, `${color}55`);
    fire.addColorStop(1, `${color}00`);
    return fire;
  }

  function sparks(fx, progress, count, color, reach, spread = Math.PI * 2) {
    const seed = Math.floor(fx.x + fx.y * 13);
    ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const angle = (fx.angle ?? 0) + (hash(seed + 19 * i) - .5) * spread;
      const distance = reach * (1 - (1 - progress) ** 2) * (.45 + hash(seed + 31 * i) * .55);
      const dx = Math.cos(angle), dy = Math.sin(angle);
      const streak = 3 + (1 - progress) * (6 + i % 6);
      line(fx.x + dx * (distance - streak), fx.y + dy * (distance - streak),
        fx.x + dx * distance, fx.y + dy * distance, i % 4 ? color : '#fff6dd', i % 4 ? 1.3 : 2.2);
    }
  }

  function cameraOffset(effects) {
    let x = 0, y = 0;
    for (const fx of effects) {
      const strength = fx.type === 'damage' ? (fx.value >= 40 ? 6 : 2) : fx.type === 'blast' ? 3.8 : 0;
      const decay = Math.max(0, 1 - fx.age / .24) ** 2 * strength;
      x += Math.sin(fx.age * 78 + 1.2) * decay;
      y += Math.sin(fx.age * 107) * decay * .7;
    }
    return { x: Math.max(-7, Math.min(7, x)), y: Math.max(-5, Math.min(5, y)) };
  }

  function drawShot(shot, time) {
    if (shot.type === 'bossMedium') {
      const angle = Math.atan2(shot.vy, shot.vx);
      glow(shot.x, shot.y, 24, '#ff4a4cac');
      ctx.save();
      ctx.translate(shot.x, shot.y);
      ctx.rotate(angle);
      line(-27, 0, 2, 0, linear(ctx, -27, 0, 2, 0, [[0, '#ff735500'], [1, '#ff8465']]), 4);
      ctx.restore();
      circle(shot.x, shot.y, 7.5, '#ff967b', '#ffe8c6', 1.5);
      circle(shot.x, shot.y, 3.5, '#fff2d3');
      return;
    }
    projectile(ctx, shot, time);
    const direction = Math.atan2(shot.vy, shot.vx);
    if (shot.type === 'bomb' || shot.type === 'split') {
      const own = shot.type === 'bomb';
      glow(shot.x, shot.y, own ? 42 : 37, own ? '#54eaffb5' : '#ff6f69be');
      if (own) {
        line(shot.x - 54, shot.y, shot.x - 7, shot.y,
          linear(ctx, shot.x - 54, 0, shot.x, 0, [[0, '#74edff00'], [1, '#74edffd4']]), 5);
        circle(shot.x, shot.y, 12, '#b1faff', '#e7ffff', 2);
        circle(shot.x, shot.y, 19, null, '#66e4ffac');
        for (let i = 0; i < 3; i++) {
          const a = time * 11 + i * Math.PI * 2 / 3;
          circle(shot.x + 19 * Math.cos(a), shot.y + 19 * Math.sin(a), 2.2, '#e4fdff');
        }
      } else {
        picture('split', shot.x, shot.y, 29, 29, time * 4);
      }
      return;
    }
    if (shot.type === 'player' || shot.type === 'wing') {
      const wing = shot.type === 'wing';
      picture(wing ? 'wingLaser' : 'laser', shot.x, shot.y, wing ? 6 : 7, wing ? 27 : 33, direction + Math.PI / 2);
    } else {
      const fragment = shot.type === 'fragment';
      glow(shot.x, shot.y, 17, fragment ? '#ffad5a86' : '#ff6d7479');
      if (!fragment) picture('enemyLaser', shot.x, shot.y, 12, 24, direction + Math.PI / 2);
      circle(shot.x, shot.y, fragment ? 4.5 : 4.9, fragment ? '#fff0b5' : '#ffabb0', '#ffcdd0');
    }
  }

  function explosionFrame(x, y, size, progress) {
    if (!pictures.explosion) return;
    const frame = Math.min(5, Math.floor(progress * 6));
    const half = size / 2;
    ctx.save();
    ctx.globalAlpha *= .45;
    ctx.globalCompositeOperation = 'screen';
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(pictures.explosion, frame * 32, 0, 32, 32, x - half, y - half, size, size);
    ctx.restore();
  }

  function feedbackText(value, x, y, color, size) {
    ctx.shadowColor = '#01050d';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 2;
    text(value, x, y, size, { align: 'center', color, weight: 850 });
  }

  function drawEffects(effects) {
    for (const fx of effects) {
      const progress = fx.age / fx.duration;
      ctx.save();
      ctx.globalAlpha = 1 - progress * .73;
      if (fx.type === 'explosion') {
        explosionFrame(fx.x, fx.y, fx.value * .64, progress);
        explosion(ctx, fx.x, fx.y, fx.value * .69, progress, '#ffa352');
        sparks(fx, progress, 21, '#ffab66', fx.value * 1.23);
      } else if (fx.type === 'blast' || fx.type === 'burst') {
        const radius = fx.value * (.19 + Math.sin(progress * Math.PI / 2) * .81);
        const big = fx.type === 'blast';
        circle(fx.x, fx.y, radius, big ? '#90f1ff19' : '#ff90681e', big ? '#b2f8ffb8' : '#ffd69d99', big ? 3 : 2);
        if (big) {
          circle(fx.x, fx.y, radius * .79, null, '#b2f8ff73');
          explosion(ctx, fx.x, fx.y, 92, progress, '#7fe6ff');
          sparks(fx, progress, 22, '#83e9ff', 164);
        } else {
          explosion(ctx, fx.x, fx.y, 40, progress, '#ff9d68');
        }
      } else if (fx.type === 'spark') {
        glow(fx.x, fx.y, 19, '#c9faff73');
        picture('spark', fx.x, fx.y, 17 - progress * 9, 17 - progress * 9);
        sparks(fx, progress, fx.value >= 30 ? 8 : 4, '#b9f7ff', 38, 2.5);
      } else if (fx.type === 'block') {
        circle(fx.x, fx.y, 4 + progress * 27, null, '#92ffeaca', 2.1);
        sparks(fx, progress, 7, '#8affdc', 32);
      } else if (fx.type === 'escaped') {
        feedbackText('运输机脱离', fx.x, fx.y - 19 * progress, gold, 15);
      } else {
        const damage = fx.type === 'damage';
        const value = damage ? `−${fx.value}` : fx.value === 0 ? '血量已满' :
          `+${fx.value} ${fx.type === 'ammo' ? '弹药' : '血量'}`;
        const color = damage ? '#ff8b90' : fx.type === 'ammo' ? '#9befff' : '#adffd1';
        if (!damage) circle(fx.x, fx.y + 28, 19 + 53 * progress, null, `${color}86`, 2 * (1 - progress));
        feedbackText(value, LevelOne.clamp(fx.x, 63, 1217), fx.y - 33 * progress, color, damage && fx.value >= 40 ? 28 : 20);
      }
      ctx.restore();
    }
  }

  function draw(game) {
    for (const shot of game.shots) drawShot(shot, game.combatTime);
    for (const shot of game.enemyShots) drawShot(shot, game.combatTime);
  }

  return { ready, draw, drawEffects, cameraOffset };
}
