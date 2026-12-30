'use strict';

(() => {
  const F = LevelOne;
  const screen = document.getElementById('screen');
  const ctx = screen.getContext('2d');
  const byId = id => document.getElementById(id);
  const pauseMenu = byId('pause-menu');
  const startButton = byId('start');
  const pauseButton = byId('pause');
  const announcement = byId('announcement');
  const stage = AssetLab.createStage(ctx);
  const background = createBackground(stage);
  const aircraft = createAircraft(stage);
  const projectiles = createProjectiles(stage);
  const ui = createInterface(stage, screen);
  const launch = createLaunchSequence(ctx, name => FlightAudio.play(name));
  const audio = FlightAudio.play;
  const station = createStationPuzzle(audio);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const keys = new Set();
  let mode = 'title';
  let game = F.createGame();
  let bossCheckpoint = null;
  let holdingFire = false;
  let heldPointer = null;
  let paused = false;
  let lastTime = performance.now();
  let carried = 0;
  let backdropTime = 0;
  let visualTime = 0;

  function syncMusic(elapsed = 0) {
    const action = mode === 'game' && ['arrival', 'tutorial', 'battle'].includes(game.phase);
    FlightAudio.music(mode === 'launch' ? 'opening' : action ? 'battle' : null, elapsed, {
      suspended: paused || document.hidden,
      ducked: action && game.phase !== 'battle',
    });
  }

  function render() {
    if (mode === 'station') {
      background.draw(reducedMotion.matches ? 0 : backdropTime, false);
      return;
    }
    if (mode === 'launch') {
      launch.draw(() => background.draw(backdropTime, false), reducedMotion.matches);
      return;
    }
    const title = game.phase === 'title';
    if (title) {
      const titleTime = reducedMotion.matches ? 0 : backdropTime;
      background.draw(titleTime, true);
      ui.drawTitle(titleTime);
      return;
    }
    ctx.save();
    if (!reducedMotion.matches) {
      const { x, y } = projectiles.cameraOffset(game.effects);
      if (x || y) {
        ctx.translate(x, y);
        ctx.translate(-7, -5);
        ctx.scale(1 + 14 / F.WIDTH, 1 + 10 / F.HEIGHT);
      }
    }
    background.draw(backdropTime, false);
    for (const box of game.boxes) ui.drawBox(box);
    for (const enemy of game.enemies) {
      aircraft.drawEnemy(game, enemy);
      ui.drawEnemyStatus(game, enemy);
    }
    projectiles.draw(game);
    aircraft.drawPlayer(game);
    projectiles.drawEffects(game.effects);
    ctx.restore();
    ui.draw(game, backdropTime, visualTime);
  }

  function clearInput() {
    keys.clear();
    holdingFire = false;
    heldPointer = null;
  }

  function setPaused(value) {
    paused = value;
    pauseMenu.hidden = !value;
    clearInput();
    if (value) {
      FlightAudio.stop();
      byId('resume').focus();
    } else {
      pauseButton.blur();
    }
    syncMusic();
  }

  function startRun(silent = false) {
    setPaused(false);
    mode = 'game';
    bossCheckpoint = null;
    game = F.createGame();
    carried = 0;
    F.start(game);
    FlightAudio.stop();
    if (!silent) audio('launch');
    game.events.length = 0;
    ui.update(game, clearInput);
    syncMusic();
  }

  function beginLaunch() {
    setPaused(false);
    mode = 'launch';
    byId('home').hidden = true;
    pauseButton.disabled = true;
    clearInput();
    FlightAudio.stop();
    audio('click');
    launch.begin();
    announcement.textContent = launch.briefingText;
    syncMusic();
  }

  function resumeFlight() {
    setPaused(false);
    audio('resume');
  }

  function togglePause() {
    if (pauseButton.disabled) return;
    if (paused) resumeFlight();
    else setPaused(true);
  }

  function enterStation() {
    mode = 'station';
    clearInput();
    screen.setAttribute('aria-hidden', 'true');
    byId('stage').setAttribute('aria-label', '空间补给站');
    byId('flight-controls').hidden = true;
    byId('announcement').textContent = '';
    station.open();
  }

  function closeStation() {
    station.close();
    screen.removeAttribute('aria-hidden');
    byId('stage').setAttribute('aria-label', '天马行星带飞行战场');
    byId('flight-controls').hidden = false;
  }

  function startBossRun() {
    closeStation();
    setPaused(false);
    mode = 'game';
    game = F.createGame();
    carried = 0;
    Object.assign(game.player, bossCheckpoint);
    FlightAudio.stop();
    F.startBoss(game);
    ui.update(game, clearInput);
    syncMusic();
  }

  function restartCurrentStage() {
    if (bossCheckpoint) startBossRun();
    else startRun();
  }

  function returnToTitle() {
    closeStation();
    setPaused(false);
    mode = 'title';
    bossCheckpoint = null;
    FlightAudio.stop();
    audio('click');
    game = F.createGame();
    ui.update(game, clearInput);
    syncMusic();
    startButton.focus();
  }

  startButton.addEventListener('click', beginLaunch);
  byId('restart').addEventListener('click', restartCurrentStage);
  byId('replay').addEventListener('click', restartCurrentStage);
  byId('resume').addEventListener('click', resumeFlight);
  byId('return').addEventListener('click', returnToTitle);
  byId('leave-station').addEventListener('click', returnToTitle);
  byId('boss-return').addEventListener('click', returnToTitle);
  byId('station-depart').addEventListener('click', () => {
    if (mode !== 'station' || byId('station-depart').hidden) return;
    const { hp, ammo } = game.player;
    bossCheckpoint = { hp, ammo };
    startBossRun();
  });
  pauseButton.addEventListener('click', togglePause);
  byId('sound').addEventListener('click', () => {
    const enabled = FlightAudio.toggle();
    syncMusic();
    byId('sound').setAttribute('aria-pressed', String(enabled));
    byId('sound-state').textContent = enabled ? '开' : '关';
  });

  screen.addEventListener('pointerdown', event => {
    if (event.button !== 0 || paused || mode !== 'game') return;
    if (F.dialogueLines(game)) {
      event.preventDefault();
      audio('click');
      F.advance(game);
      ui.update(game, clearInput);
    } else if (game.phase === 'battle') {
      event.preventDefault();
      heldPointer = event.pointerId;
      holdingFire = true;
      screen.setPointerCapture(event.pointerId);
      F.fire(game);
    }
  });

  function releasePointer(event) {
    if (event.pointerId !== heldPointer) return;
    holdingFire = false;
    heldPointer = null;
  }

  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    screen.addEventListener(type, releasePointer);
  }

  window.addEventListener('keydown', event => {
    if (mode !== 'game') return;
    if (event.code === 'Escape' && !event.repeat) {
      togglePause();
      return;
    }
    if (paused) return;
    if (game.phase !== 'arrival' && game.phase !== 'tutorial' &&
        ['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(event.code)) keys.add(event.code);
    if (!event.repeat && ['KeyU', 'KeyI', 'KeyO'].includes(event.code)) F.use(game, event.code.slice(-1));
    if (!event.repeat && (event.code === 'Enter' || event.code === 'Space') && F.dialogueLines(game) &&
        event.target.tagName !== 'BUTTON') {
      event.preventDefault();
      F.advance(game);
      ui.update(game, clearInput);
    }
  });
  window.addEventListener('keyup', event => keys.delete(event.code));
  window.addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !pauseButton.disabled) setPaused(true);
    else syncMusic();
  });

  function tick(now) {
    const elapsed = Math.min((now - lastTime) / 1000, .06);
    lastTime = now;
    if (!paused) {
      visualTime += elapsed;
      if (mode === 'launch') {
        if (!document.hidden) {
          backdropTime += elapsed;
          launch.tick(elapsed);
          const briefing = launch.briefingText;
          if (briefing !== announcement.textContent) announcement.textContent = briefing;
          if (launch.finished) startRun(true);
        }
      } else if (mode === 'station') {
        backdropTime += elapsed;
      } else {
        if (game.phase !== 'tutorial') backdropTime += elapsed;
        carried += elapsed;
        const direction = {
          dx: Number(keys.has('KeyD')) - Number(keys.has('KeyA')),
          dy: Number(keys.has('KeyS')) - Number(keys.has('KeyW')),
          heldFire: holdingFire,
        };
        while (carried >= F.STEP) {
          F.step(game, F.STEP, direction);
          carried -= F.STEP;
        }
        for (const event of game.events) audio(event);
        game.events.length = 0;
        ui.update(game, clearInput);
        if (game.phase === 'won') enterStation();
      }
    }
    syncMusic(elapsed);
    render();
    requestAnimationFrame(tick);
  }

  Promise.all([background.ready, aircraft.ready, projectiles.ready, ui.ready, launch.ready]).then(() => {
    startButton.disabled = false;
    byId('load-status').textContent = '';
  }).catch(() => {
    byId('load-status').textContent = '素材加载失败。请确认 assets 与 index.html 位于同一目录。';
  });
  document.fonts.load('750 22px Orbitron').catch(() => {});
  ui.update(game, clearInput);
  requestAnimationFrame(tick);
})();
