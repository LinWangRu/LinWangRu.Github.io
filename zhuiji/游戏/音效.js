'use strict';

/* 本地音效。按事件管理音量、触发间隔与并发声道。 */
const FlightAudio = (() => {
  const root = 'assets/';
  const bonus = root + 'kenney-space-shooter-redux/Bonus/';
  const laser = bonus + 'sfx_laser1.ogg';
  const hostile = bonus + 'sfx_laser2.ogg';
  const zap = bonus + 'sfx_zap.ogg';
  const shield = bonus + 'sfx_shieldUp.ogg';
  const tone = bonus + 'sfx_twoTone.ogg';
  const click = root + 'kenney-ui-sound-effects/click2.wav';
  const control = root + 'kenney-ui-sound-effects/switch6.wav';
  const blast = root + 'tinyworlds-explosion-sound/explosion.wav';
  const hullBreak = root + 'sfx/机体击毁.wav';
  // 每条声效由最短触发间隔和若干声部组成。声部参数为来源、音量、播放倍率。
  const cues = {
    click: [.075, [click, .3, 1.14]],
    launch: [.3, [control, .27, .84], [shield, .13, 1.03]],
    resume: [.18, [control, .19, 1.36]],
    lock: [.17, [control, .24, 1.56], [click, .15, 1]],
    wave: [.4, [control, .23, .77]],
    laser: [.105, [laser, .17, 1.19], [click, .047, 1.43]],
    enemyLaser: [.23, [hostile, .065, .93]],
    impact: [.09, [click, .15, 1.72]],
    empty: [.4, [control, .22, 1.8]],
    shield: [.2, [shield, .29, 1.02]],
    block: [.18, [shield, .09, 1.6], [click, .13, 1.25]],
    hit: [.19, [zap, .25, .97]],
    heavyHit: [.26, [zap, .27, .68], [blast, .21, 1.09]],
    pickup: [.13, [tone, .32, 1.12], [click, .09, 1.4]],
    wing: [.25, [control, .23, 1.3], [shield, .1, 1.48]],
    bomb: [.25, [hostile, .19, .69], [control, .21, 1.32]],
    split: [.24, [zap, .13, 1.58]],
    warning: [.6, [tone, .2, .85]],
    charge: [.3, [hostile, .22, .67], [control, .21, .86]],
    escape: [.48, [hostile, .11, 1.44]],
    explosion: [.17, [hullBreak, .14, 1]],
    blast: [.28, [blast, .4, .75], [shield, .11, .81]],
    victory: [.3, [tone, .31, 1.34], [shield, .13, .86]],
    defeat: [.3, [blast, .34, .69], [control, .17, .61]],
    puzzleClear: [.10, [shield, .19, 1.34], [click, .12, 1.3]],
    puzzleSpill: [.16, [zap, .20, .82], [control, .12, .9]],
    bossFire: [.35, [hostile, .18, .71]],
    bossJump: [.5, [shield, .25, .68], [tone, .16, .78]],
  };

  const pools = new Map();
  const soundTimes = new Map();
  const tracks = {
    opening: { file: '天马远航.ogg', volume: .44, loop: false },
    battle: { file: '寂空拦截.ogg', volume: .38, loop: true },
  };
  const musicChannels = new Map();
  let scene = null;
  let musicEpoch = 0;
  let muted = false;

  function music(next, elapsed = 0, { suspended = false, ducked = false } = {}) {
    if (next !== scene) {
      scene = next;
      musicEpoch += 1;
    }
    if (scene && !musicChannels.has(scene)) {
      const track = tracks[scene];
      const channel = new Audio(`${root}bgm/${track.file}`);
      channel.loop = track.loop;
      channel.volume = 0;
      musicChannels.set(scene, { channel, epoch: -1, attempted: false });
    }
    for (const [name, entry] of musicChannels) {
      const { channel } = entry;
      if (muted || suspended) {
        channel.pause();
        entry.attempted = false;
        continue;
      }
      const active = name === scene;
      if (active && entry.epoch !== musicEpoch) {
        entry.epoch = musicEpoch;
        entry.attempted = false;
        channel.volume = 0;
        channel.currentTime = 0;
      }
      const target = active ? tracks[name].volume * (ducked ? .38 : 1) : 0;
      const change = Math.min(Math.abs(target - channel.volume), elapsed * .92);
      channel.volume += Math.sign(target - channel.volume) * change;
      if (active && channel.paused && !channel.ended && !entry.attempted) {
        entry.attempted = true;
        channel.play().catch(() => {});
      } else if (!active && channel.volume === 0) {
        channel.pause();
      }
    }
  }

  function layer(file, volume, rate) {
    if (!pools.has(file)) pools.set(file, []);
    const pool = pools.get(file);
    let channel = pool.find(item => item.paused || item.ended);
    if (!channel && pool.length < 6) {
      channel = new Audio(file);
      pool.push(channel);
    }
    if (!channel) return;
    channel.volume = volume;
    channel.preservesPitch = false;
    channel.playbackRate = rate;
    channel.currentTime = 0;
    channel.play().catch(() => {});
  }

  function play(event) {
    if (muted || !Object.hasOwn(cues, event)) return;
    const [interval, ...layers] = cues[event];
    const now = performance.now() / 1000;
    if (now - (soundTimes.get(event) ?? -Infinity) < interval) return;
    soundTimes.set(event, now);
    for (const sample of layers) layer(...sample);
  }

  function stop() {
    for (const pool of pools.values()) {
      for (const channel of pool) channel.pause();
    }
    soundTimes.clear();
  }

  function toggle() {
    muted = !muted;
    if (muted) {
      stop();
      for (const entry of musicChannels.values()) {
        entry.channel.pause();
        entry.attempted = false;
      }
    }
    else play('click');
    return !muted;
  }

  return { play, stop, toggle, music };
})();
