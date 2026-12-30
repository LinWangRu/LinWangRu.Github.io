'use strict';

const LevelOne = (() => {
  const WIDTH = 1280;
  const HEIGHT = 720;
  const FLIGHT_TOP = 95;
  const FLIGHT_BOTTOM = 611;
  const STEP = 1 / 120;
  const MAX_HULL = 200;
  const FIRE_INTERVAL = 1 / 8;
  const BOX_LIFE = 10;
  const BOX_RADIUS = 18;
  const TRANSPORT_LIFE = 10;
  const ARRIVAL_DURATION = .72;
  const TRANSPORT_ESCAPE_SPEED = 885;
  const TRANSPORT_EXIT_X = WIDTH + 80;
  const BLAST_RADIUS = 200;
  const BARRIER_RADIUS = 55;
  const CHARGE_WARNING = 2;
  const CHARGE_SPEED = 560;
  const CHARGE_DAMAGE = 80;
  const BOSS_HULL = 1200;
  const BOSS_RETREAT = 300;
  const BOSS_PURSUIT = 750;

  const dialogue = {
    intro: [
      ['commander', '卡尔斯士兵，这次的首要任务是对位于天马行星带的空间补给站进行修复'],
      ['pilot', '收到'],
      ['commander', '根据可靠情报，补给站是号称“暗影”的星际海盗集团破坏的，所以行动任务中可能会受到他们的阻碍，还请小心。'],
      ['pilot', '保证完成任务'],
      ['commander', '祝你武运昌隆！'],
    ],
    outro: [
      ['pilot', '报告，已到达空间补给站，这里情况好像不对，设施全部被破坏了'],
      ['commander', '能修复吗？'],
      ['pilot', '可以，需要一点时间'],
      ['commander', '好的，小心一点，刚才接到情报，附近的人马3行星工厂已经被“暗影”占领，正在增加兵力往空间站这里过来，我已经派了人员来辅助你进行任务。'],
      ['pilot', '雷影，帮我联系空间站的老张。', 'onboard'],
      ['onboard', 'Master，好的。'],
      ['pilot', '老张，现在是什么情况？', 'technician'],
      ['technician', '现在出现了一种奇特的病毒。相关资料已经交给你们总部的科学理事会研究了。你应该很快就会收到具体消息。'],
      ['commander', '科学理事会确认，点击电力格可以清除周围八格里的病毒。电力过载后，放电的那一格也会变成病毒。'],
      ['commander', '周围没有病毒时，溢出的电力会感染放电格。清除最后的病毒时，系统会立刻断电。清空棋盘就能恢复供电。'],
    ],
    bossIntro: [
      ['onboard', 'Master，空间站已补满磁能屏障、爆裂弹和辅助僚机的使用次数。站内没有兼容的主炮弹药，剩余弹量维持原数。'],
      ['onboard', '发现“暗影”重装战机千刃。两侧刃翼发出扇形弹幕，中央炮口会瞄准我方当前位置。'],
      ['pilot', '了解。封住它的出站航道。', 'onboard'],
    ],
    bossRetreat: [
      ['onboard', 'Master，千刃的主装甲已破裂。它闭合刃翼，正在给跃迁护盾充能。'],
      ['pilot', '雷影，追踪跃迁坐标。', 'onboard'],
    ],
    bossDebrief: [
      ['onboard', 'Master，千刃已跃迁至人马3，信号落在被占领的行星工厂。'],
      ['pilot', '记下入口。下一站，人马3。', 'onboard'],
    ],
  };

  const names = { pilot: '卡尔斯士兵', commander: '麦哲伦司令', onboard: '机载人工系统', technician: '老张' };
  const reconnaissance = {
    light: {
      label: '低级战机',
      lines: [
        ['onboard', 'Master，发现低级战机。它会发射单路直线弹，也会朝我机冲撞。看到它转向时，注意横向避让。'],
        ['pilot', '了解'],
      ],
    },
    medium: {
      label: '中级战机',
      lines: [
        ['onboard', 'Master，发现中级战机。两侧炮口同时发射两道平行直线弹，也具备冲撞能力。避让时注意两条弹道。'],
        ['pilot', '了解'],
      ],
    },
    cyclone: {
      label: '旋风 II',
      lines: [
        ['onboard', 'Master，发现旋风 II。它的母弹会向八个方向散射，也会主动冲撞。保持机动，避开母弹和散射方向。'],
        ['pilot', '了解'],
      ],
    },
    transport: {
      label: '运输机',
      lines: [
        ['onboard', 'Master，发现敌方运输机。它运送弹药和医疗物资，没有武装，会加速从右侧撤离。击落可回收补给。'],
        ['pilot', '了解'],
      ],
    },
  };
  const waveNames = ['首次拦截', '交叉火力', '分裂弹来袭', '补给争夺', '双层压制', '密集编队', '交叉封锁', '最后防线'];
  const enemyKinds = {
    light: { hp: 100, radius: 25, period: 1.25, chargeAt: 16 },
    medium: { hp: 120, radius: 27, period: 1, chargeAt: 20 },
    cyclone: { hp: 150, radius: 30, period: 1.6, chargeAt: 24 },
    transport: { hp: 120, radius: 30, period: Infinity, chargeAt: Infinity },
  };
  /* 前 3 波不出运输机，第 4 波首次登场并固定掉子弹箱；后续逐波加压。 */
  const formations = [
    [['light', 970, 220], ['light', 1040, 483]],
    [['light', 982, 182], ['light', 1080, 516], ['medium', 987, 348]],
    [['light', 916, 168], ['medium', 960, 300], ['medium', 1010, 510], ['cyclone', 1125, 353]],
    [['light', 999, 150], ['light', 1002, 552], ['medium', 872, 260], ['medium', 1032, 456],
      ['cyclone', 1168, 354], ['transport', 831, 354]],
    [['light', 916, 158], ['light', 968, 577], ['medium', 1039, 253], ['medium', 962, 367],
      ['cyclone', 1169, 195], ['cyclone', 1155, 526], ['transport', 832, 289], ['transport', 851, 443]],
    [['light', 900, 145], ['light', 985, 353], ['light', 940, 566],
      ['medium', 1045, 215], ['medium', 1060, 485], ['medium', 975, 420],
      ['cyclone', 1170, 195], ['cyclone', 1160, 525],
      ['transport', 830, 265], ['transport', 840, 470]],
    [['light', 905, 160], ['light', 950, 560],
      ['medium', 1000, 210], ['medium', 1040, 305], ['medium', 1010, 425], ['medium', 1055, 520],
      ['cyclone', 1165, 180], ['cyclone', 1180, 355], ['cyclone', 1155, 535],
      ['transport', 830, 250], ['transport', 838, 470]],
    [['light', 900, 140], ['light', 955, 335], ['light', 925, 570],
      ['medium', 1020, 200], ['medium', 1055, 295], ['medium', 1005, 440], ['medium', 1060, 530],
      ['cyclone', 1165, 165], ['cyclone', 1185, 290], ['cyclone', 1170, 420], ['cyclone', 1150, 545],
      ['transport', 820, 210], ['transport', 835, 355], ['transport', 825, 505]],
  ];
  const firstTransportWave = formations.findIndex(rows => rows.some(([kind]) => kind === 'transport')) + 1;
  const skills = {
    U: { name: '磁能屏障', charges: 1, duration: 3, cooldown: 3 },
    I: { name: '爆裂弹', charges: 2, duration: 0, cooldown: 0 },
    O: { name: '辅助僚机', charges: 2, duration: 8, cooldown: 6 },
  };

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const close = (a, b, radius) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 <= radius ** 2;
  const chargeWarning = enemy => !enemy.fleeing && enemy.age + 1e-8 >= enemy.chargeAt - CHARGE_WARNING;

  function crosses(projectile, target, radius) {
    const dx = projectile.x - projectile.previousX;
    const dy = projectile.y - projectile.previousY;
    const lengthSquared = dx * dx + dy * dy;
    const portion = lengthSquared ? clamp(((target.x - projectile.previousX) * dx +
      (target.y - projectile.previousY) * dy) / lengthSquared, 0, 1) : 0;
    return (projectile.previousX + dx * portion - target.x) ** 2 +
      (projectile.previousY + dy * portion - target.y) ** 2 <= radius ** 2;
  }

  function createGame(random = Math.random) {
    return {
      phase: 'title', age: 0, combatTime: 0, dialogueIndex: 0, dialogueAge: 0,
      identifiedKinds: new Set(), tutorialTargets: [],
      wave: 0, waveAge: 0, nextWave: null, nextShot: 0, nextWingShot: 0,
      player: { x: 186, y: 353, hp: MAX_HULL, ammo: 200, radius: 17, immuneUntil: 0, lean: 0 },
      abilities: Object.fromEntries(Object.entries(skills).map(([key, config]) => [key, {
        charges: config.charges, active: false, ends: 0, readyAt: 0,
      }])),
      enemies: [], shots: [], enemyShots: [], boxes: [], effects: [], events: [],
      hits: 0, collected: 0, defeated: 0, boxed: null, shieldHits: new Set(), random,
    };
  }

  function start(game) {
    game.phase = 'intro';
    game.dialogueAge = 0;
    game.events.push('click');
  }

  function startBoss(game) {
    finish(game, 'bossIntro');
    for (const [key, skill] of Object.entries(skills)) {
      Object.assign(game.abilities[key], { charges: skill.charges, active: false, ends: 0, readyAt: 0 });
    }
    Object.assign(game.player, { x: 186, y: 353, lean: 0, immuneUntil: game.combatTime });
    game.nextShot = game.combatTime;
    game.effects = [];
    game.shieldHits.clear();
    game.boss = {
      kind: 'boss', x: 974, y: 353, radius: 82, hp: BOSS_HULL, maxHp: BOSS_HULL,
      age: 0, nextFire: 1.42, pattern: 'sweep', aim: null, fleeing: false, flashUntil: 0,
    };
    game.enemies = [game.boss];
    game.events.push('launch');
  }

  function advance(game) {
    const lines = dialogueLines(game);
    if (!lines) return;
    game.events.push('click');
    game.dialogueIndex += 1;
    game.dialogueAge = 0;
    if (game.dialogueIndex < lines.length) return;
    if (game.phase === 'intro') {
      spawnWave(game);
    } else if (game.phase === 'tutorial') {
      game.identifiedKinds.add(game.tutorialTargets.shift().kind);
      game.dialogueIndex = 0;
      if (!game.tutorialTargets.length) game.phase = 'battle';
      else game.events.push('lock');
    } else if (game.phase === 'bossIntro') {
      game.phase = 'battle';
    } else if (game.phase === 'bossRetreat') {
      game.phase = 'bossEscape';
      game.events.push('bossJump');
    } else if (game.phase === 'bossDebrief') {
      game.phase = 'bossComplete';
      game.events.push('victory');
    } else {
      game.phase = 'won';
      game.events.push('victory');
    }
  }

  const tutorialTarget = game => game.tutorialTargets[0];
  const tutorialLabel = game => reconnaissance[tutorialTarget(game).kind].label;
  function dialogueLines(game) {
    return game.phase === 'tutorial' ? reconnaissance[tutorialTarget(game).kind].lines : dialogue[game.phase];
  }

  function entryDistance(age) {
    return 175 * Math.max(0, 1 - age / ARRIVAL_DURATION) ** 3;
  }

  function placeEnemy(enemy, flightAge, entryAge, sway = 1) {
    const transport = enemy.kind === 'transport';
    enemy.x = enemy.originX + entryDistance(entryAge) +
      Math.sin(flightAge * 1.19 + enemy.seed) * (transport ? 10 : 26) * sway;
    enemy.y = clamp(enemy.originY + Math.sin(flightAge * 1.42 + enemy.seed) *
      (transport ? 13 : 39) * sway, FLIGHT_TOP + 28, FLIGHT_BOTTOM - 28);
  }

  function spawnWave(game) {
    game.wave += 1;
    game.waveAge = 0;
    game.nextWave = null;
    game.enemies = formations[game.wave - 1].map(([kind, x, y], index) => {
      const config = enemyKinds[kind];
      return {
        kind, x: x + 175, y, originX: x, originY: y, hp: config.hp, maxHp: config.hp,
        radius: config.radius, age: 0, flashUntil: 0, fleeing: false, chargeAngle: null, seed: index * 2.1,
        nextFire: .8 + config.period + (index % 3) * .18, period: config.period, chargeAt: config.chargeAt,
      };
    });
    const queuedKinds = new Set(game.identifiedKinds);
    game.tutorialTargets = game.enemies.filter(enemy => {
      if (queuedKinds.has(enemy.kind)) return false;
      queuedKinds.add(enemy.kind);
      return true;
    });
    game.dialogueIndex = 0;
    game.dialogueAge = 0;
    game.phase = game.tutorialTargets.length ? 'arrival' : 'battle';
    for (const enemy of game.enemies) {
      enemy.entryAge = game.phase === 'arrival' ? ARRIVAL_DURATION : 0;
    }
    game.events.push('wave');
  }

  function endAbility(game, key) {
    const ability = game.abilities[key];
    ability.active = false;
    ability.readyAt = game.combatTime + skills[key].cooldown;
  }

  function use(game, key) {
    if (game.phase !== 'battle' || !Object.hasOwn(game.abilities, key)) return false;
    const ability = game.abilities[key];
    if (!ability.charges || ability.active || game.combatTime < ability.readyAt) return false;
    ability.charges -= 1;
    ability.active = true;
    ability.ends = game.combatTime + skills[key].duration;
    if (key === 'U') {
      game.shieldHits.clear();
      game.events.push('shield');
    } else if (key === 'I') {
      addShot(game.shots, 'bomb', game.player.x + 25, game.player.y, 670, 0, 14, 0);
      game.events.push('bomb');
    } else {
      game.nextWingShot = game.combatTime;
      game.events.push('wing');
    }
    return true;
  }

  function addShot(list, type, x, y, vx, vy, radius, damage) {
    list.push({ type, x, y, previousX: x, previousY: y, vx, vy, radius, damage, travel: 0 });
  }

  function moveShot(shot, dt) {
    shot.previousX = shot.x;
    shot.previousY = shot.y;
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    shot.travel += Math.hypot(shot.vx, shot.vy) * dt;
  }

  function fire(game) {
    if (game.phase !== 'battle' || game.player.ammo <= 0 || game.combatTime + 1e-8 < game.nextShot) return false;
    game.player.ammo -= 1;
    if (game.player.ammo === 0) game.events.push('empty');
    game.nextShot = game.combatTime + FIRE_INTERVAL;
    addShot(game.shots, 'player', game.player.x + 28, game.player.y, 860, 0, 5, 30);
    game.events.push('laser');
    return true;
  }

  function wingPositions(player) {
    return [-1, 1].map(side => ({
      x: clamp(player.x - 43, 21, WIDTH - 25),
      y: clamp(player.y + side * 41, FLIGHT_TOP + 15, FLIGHT_BOTTOM - 15),
    }));
  }

  function updateAbilities(game) {
    const { U, O } = game.abilities;
    if (U.active && game.combatTime + 1e-8 >= U.ends) endAbility(game, 'U');
    if (O.active && game.combatTime + 1e-8 >= O.ends) endAbility(game, 'O');
    if (O.active && game.combatTime + 1e-8 >= game.nextWingShot) {
      for (const wing of wingPositions(game.player)) {
        addShot(game.shots, 'wing', wing.x + 20, wing.y, 755, 0, 4, 10);
      }
      game.nextWingShot = game.combatTime + .25;
    }
  }

  function effect(game, type, x, y, duration, value = 0, angle = 0) {
    game.effects.push({ type, x, y, duration, value, angle, age: 0 });
  }

  function hurtEnemy(game, enemy, damage, impact) {
    if (enemy.hp <= 0 || enemy.fleeing) return;
    if (enemy === game.boss) {
      enemy.hp = Math.max(BOSS_RETREAT, enemy.hp - damage);
      enemy.flashUntil = game.combatTime + .12;
      effect(game, 'spark', impact?.x ?? enemy.x - 50, impact?.y ?? enemy.y, .23, damage);
      game.events.push('impact');
      if (enemy.hp === BOSS_RETREAT) {
        enemy.fleeing = true;
        enemy.aim = null;
      }
      return;
    }
    enemy.hp -= damage;
    enemy.flashUntil = game.combatTime + .085;
    if (enemy.hp > 0) {
      effect(game, 'spark', impact?.x ?? enemy.x - 14, impact?.y ?? enemy.y, .2, damage,
        impact ? Math.atan2(impact.vy, impact.vx) : 0);
      game.events.push('impact');
      return;
    }
    game.defeated += 1;
    effect(game, 'explosion', enemy.x, enemy.y, .34, enemy.kind === 'cyclone' ? 103 : 77);
    game.events.push('explosion');
    if (enemy.kind === 'transport') {
      const type = game.wave === firstTransportWave || game.random() < .5 ? 'ammo' : 'hull';
      const slope = .35 + game.random() * .65;
      const direction = game.random() < .5 ? -1 : 1;
      const angle = Math.PI + direction * slope;
      const speed = 160 + game.random() * 45;
      game.boxes.push({
        type, x: enemy.x, y: enemy.y, age: 0,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      });
    }
  }

  function hurtPlayer(game, damage) {
    const player = game.player;
    if (game.abilities.U.active || game.combatTime < player.immuneUntil) return;
    player.hp = Math.max(0, player.hp - damage);
    player.immuneUntil = game.combatTime + .8;
    effect(game, 'damage', player.x, player.y - 27, .66, damage);
    game.events.push(damage >= 40 ? 'heavyHit' : 'hit');
    if (!player.hp) {
      effect(game, 'explosion', player.x, player.y, .42, 119);
      game.events.push('defeat');
      finish(game, 'lost');
    }
  }

  function finish(game, phase) {
    game.phase = phase;
    game.dialogueIndex = 0;
    game.dialogueAge = 0;
    game.enemyShots = [];
    game.shots = [];
    game.boxes = [];
    for (const key of Object.keys(skills)) {
      if (game.abilities[key].active) endAbility(game, key);
    }
  }

  function enemyFire(game, enemy) {
    const x = enemy.x - 21;
    const y = enemy.y;
    if (enemy.kind === 'cyclone') {
      addShot(game.enemyShots, 'split', x, y, -295, 0, 13, 40);
    } else {
      const speed = enemy.kind === 'medium' ? 380 : 352;
      const lanes = enemy.kind === 'medium' ? [-21, 21] : [0];
      for (const offset of lanes) addShot(game.enemyShots, 'enemy', x, y + offset, -speed, 0, 6, 5);
    }
    game.events.push('enemyLaser');
  }

  function updateEnemies(game, dt) {
    for (const enemy of game.enemies) {
      enemy.age += dt;
      if (enemy.kind === 'transport' && enemy.age + 1e-8 >= TRANSPORT_LIFE && !enemy.fleeing) {
        enemy.fleeing = true;
        effect(game, 'escaped', enemy.x, enemy.y - 35, .85);
        game.events.push('escape');
        continue;
      }
      if (enemy.fleeing) {
        enemy.x += TRANSPORT_ESCAPE_SPEED * dt;
        continue;
      }
      if (chargeWarning(enemy) && !enemy.warned) {
        enemy.warned = true;
        game.events.push('warning');
      }
      if (enemy.age + 1e-8 >= enemy.chargeAt) {
        if (enemy.chargeAngle === null) {
          enemy.chargeAngle = Math.atan2(game.player.y - enemy.y, game.player.x - enemy.x);
          game.events.push('charge');
        }
        enemy.previousX = enemy.x;
        enemy.previousY = enemy.y;
        enemy.x += Math.cos(enemy.chargeAngle) * CHARGE_SPEED * dt;
        enemy.y += Math.sin(enemy.chargeAngle) * CHARGE_SPEED * dt;
      } else {
        placeEnemy(enemy, enemy.age, enemy.age + enemy.entryAge);
        if (enemy.age + 1e-8 >= enemy.nextFire) {
          enemyFire(game, enemy);
          enemy.nextFire += enemy.period;
        }
      }
      if (game.abilities.U.active && !game.shieldHits.has(enemy) &&
          close(game.player, enemy, BARRIER_RADIUS + enemy.radius)) {
        game.shieldHits.add(enemy);
        hurtEnemy(game, enemy, 100);
      }
    }
  }

  function updateBoss(game, dt) {
    const boss = game.boss;
    boss.age += dt;
    const pursuing = boss.hp <= BOSS_PURSUIT;
    if (pursuing && boss.pattern === 'sweep') {
      boss.pattern = 'pursuit';
      boss.nextFire = boss.age + 1.05;
      game.events.push('warning');
    }
    boss.x = 974 + Math.sin(boss.age * .64) * 43;
    boss.y = 353 + Math.sin(boss.age * (pursuing ? .82 : .59)) * (pursuing ? 113 : 88);
    const muzzle = boss.x - 75;
    if (pursuing && boss.aim === null && boss.age >= boss.nextFire - .42) {
      boss.aim = true;
      boss.target = { x: game.player.x, y: game.player.y };
      game.events.push('lock');
    }
    if (boss.age + 1e-8 >= boss.nextFire) {
      if (pursuing) {
        const target = boss.target ?? game.player;
        const aim = Math.atan2(target.y - boss.y, target.x - muzzle);
        for (const spread of [-.105, 0, .105]) {
          const direction = aim + spread;
          addShot(game.enemyShots, 'bossMedium', muzzle, boss.y, Math.cos(direction) * 435,
            Math.sin(direction) * 435, 9, 10);
        }
        boss.aim = null;
        boss.nextFire += .92;
      } else {
        const center = Math.PI + Math.sin(boss.age * .91) * .27;
        for (let i = -4; i <= 4; i++) {
          const direction = center + i * .165;
          addShot(game.enemyShots, 'enemy', muzzle, boss.y + i * 5, Math.cos(direction) * 320,
            Math.sin(direction) * 320, 6, 5);
        }
        boss.nextFire += 1;
      }
      game.events.push(pursuing ? 'bossFire' : 'enemyLaser');
    }
    if (game.abilities.U.active && !game.shieldHits.has(boss) &&
        close(game.player, boss, BARRIER_RADIUS + boss.radius)) {
      game.shieldHits.add(boss);
      hurtEnemy(game, boss, 100);
    }
  }

  function resolveCharges(game) {
    for (const enemy of game.enemies) {
      if (enemy.chargeAngle === null || enemy.hp <= 0) continue;
      if (crosses(enemy, game.player, enemy.radius + game.player.radius)) {
        hurtEnemy(game, enemy, enemy.hp);
        hurtPlayer(game, CHARGE_DAMAGE);
        if (game.phase !== 'battle') return;
      } else if (outside(enemy)) {
        enemy.hp = 0;
      }
    }
  }

  function blast(game, shot) {
    effect(game, 'blast', shot.x, shot.y, .52, BLAST_RADIUS);
    game.events.push('blast');
    for (const enemy of game.enemies) {
      if (close(shot, enemy, BLAST_RADIUS)) hurtEnemy(game, enemy, 250);
    }
  }

  function outside(shot) {
    return shot.x < -60 || shot.x > WIDTH + 60 || shot.y < -40 || shot.y > HEIGHT + 40;
  }

  function updateFriendlyShots(game, dt) {
    game.shots = game.shots.filter(shot => {
      moveShot(shot, dt);
      const target = game.enemies.find(enemy => enemy.hp > 0 && !enemy.fleeing &&
        crosses(shot, enemy, enemy.radius + shot.radius));
      if (shot.type === 'bomb') {
        if (target) blast(game, shot);
        if (target || outside(shot)) {
          endAbility(game, 'I');
          return false;
        }
      } else if (target) {
        game.hits += 1;
        hurtEnemy(game, target, shot.damage, shot);
        return false;
      }
      return !outside(shot);
    });
  }

  function updateHostileShots(game, dt) {
    const newShots = [];
    const surviving = [];
    for (const shot of game.enemyShots) {
      if (game.phase !== 'battle') return;
      moveShot(shot, dt);
      const radius = game.abilities.U.active ? BARRIER_RADIUS : game.player.radius;
      if (crosses(shot, game.player, radius + shot.radius)) {
        if (game.abilities.U.active) {
          effect(game, 'block', shot.x, shot.y, .28);
          game.events.push('block');
        } else {
          hurtPlayer(game, shot.damage);
        }
      } else if (shot.type === 'split' && shot.travel + 1e-8 >= WIDTH / 2) {
        effect(game, 'burst', shot.x, shot.y, .24, 53);
        game.events.push('split');
        for (let part = 0; part < 8; part++) {
          const angle = part * Math.PI / 4;
          addShot(newShots, 'fragment', shot.x, shot.y, Math.cos(angle) * 265, Math.sin(angle) * 265, 6, 5);
        }
      } else if (!outside(shot)) {
        surviving.push(shot);
      }
    }
    if (game.phase === 'battle') game.enemyShots = surviving.concat(newShots);
  }

  function reflectBox(box, axis, velocity, min, max, dt) {
    const position = box[axis] + box[velocity] * dt;
    if (position < min || position > max) {
      const edge = position < min ? min : max;
      box[axis] = 2 * edge - position;
      box[velocity] *= -1;
    } else {
      box[axis] = position;
    }
  }

  function updateBoxes(game, dt) {
    game.boxes = game.boxes.filter(box => {
      box.age += dt;
      if (box.age + 1e-8 >= BOX_LIFE) return false;
      reflectBox(box, 'x', 'vx', BOX_RADIUS, WIDTH - BOX_RADIUS, dt);
      reflectBox(box, 'y', 'vy', FLIGHT_TOP, FLIGHT_BOTTOM, dt);
      if (!close(box, game.player, game.player.radius + BOX_RADIUS)) return true;
      const isAmmo = box.type === 'ammo';
      const gain = isAmmo ? 50 : Math.min(50, MAX_HULL - game.player.hp);
      if (isAmmo) game.player.ammo += gain;
      else game.player.hp += gain;
      game.collected += 1;
      game.boxed = box.type;
      game.events.push('pickup');
      effect(game, box.type, game.player.x, game.player.y - 28, 1, gain);
      return false;
    });
  }

  function updateFlight(game, dt, dx, dy) {
    const player = game.player;
    const length = Math.hypot(dx, dy) || 1;
    player.x = clamp(player.x + dx / length * 357 * dt, 29, WIDTH - 29);
    player.y = clamp(player.y + dy / length * 357 * dt, FLIGHT_TOP, FLIGHT_BOTTOM);
    player.lean += (dy * .12 - player.lean) * Math.min(1, dt * 12);
  }

  function step(game, dt, { dx = 0, dy = 0, heldFire = false } = {}) {
    if (game.phase === 'arrival') {
      game.dialogueAge += dt;
      const sway = 1 - entryDistance(game.dialogueAge) / 175;
      for (const enemy of game.enemies) {
        placeEnemy(enemy, 0, game.dialogueAge, sway);
      }
      if (game.dialogueAge + 1e-8 >= ARRIVAL_DURATION) {
        game.phase = 'tutorial';
        game.dialogueAge = 0;
        game.events.push('lock');
      }
      return;
    }
    if (game.phase === 'tutorial') {
      game.dialogueAge += dt;
      return;
    }
    game.age += dt;
    for (const item of game.effects) item.age += dt;
    game.effects = game.effects.filter(item => item.age < item.duration);

    if (game.phase === 'bossEscape') {
      game.dialogueAge += dt;
      game.boss.x += (135 + 1050 * game.dialogueAge ** 2) * dt;
      game.boss.y += (252 - game.boss.y) * 1.7 * dt;
      if (game.boss.x > WIDTH + 155) {
        game.enemies = [];
        finish(game, 'bossDebrief');
      }
      return;
    }
    if (['title', 'won', 'lost', 'bossComplete'].includes(game.phase)) return;
    updateFlight(game, dt, dx, dy);
    if (game.phase !== 'battle') {
      game.dialogueAge += dt;
      return;
    }

    game.combatTime += dt;
    game.waveAge += dt;
    if (heldFire) fire(game);
    updateAbilities(game);
    if (game.boss) updateBoss(game, dt);
    else updateEnemies(game, dt);
    updateFriendlyShots(game, dt);
    if (game.boss?.fleeing) {
      finish(game, 'bossRetreat');
      game.events.push('warning');
      return;
    }
    resolveCharges(game);
    if (game.phase !== 'battle') return;
    updateHostileShots(game, dt);
    if (game.phase !== 'battle') return;
    updateBoxes(game, dt);
    game.enemies = game.enemies.filter(enemy => enemy.hp > 0 &&
      enemy.x < (enemy.fleeing ? TRANSPORT_EXIT_X : WIDTH + 140));

    if (game.boss || game.enemies.length) return;
    if (game.wave === formations.length) {
      finish(game, 'outro');
      return;
    }
    if (game.nextWave === null) game.nextWave = game.combatTime + 2;
    if (game.combatTime + 1e-8 >= game.nextWave) spawnWave(game);
  }

  return {
    WIDTH, HEIGHT, STEP, MAX_HULL, BOX_LIFE, TRANSPORT_LIFE, BARRIER_RADIUS, chargeWarning,
    dialogue, dialogueLines, names, tutorialTarget, tutorialLabel, waveNames, waveCount: formations.length,
    BOSS_RETREAT, BOSS_PURSUIT, skills, createGame, start, startBoss, advance, use, fire,
    step, wingPositions, clamp,
  };
})();

if (typeof module === 'object' && module.exports) module.exports = LevelOne;
