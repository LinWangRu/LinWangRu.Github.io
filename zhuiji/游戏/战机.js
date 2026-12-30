'use strict';

/* 战机。六个机型各用独立轮廓，飞行坐标 +X 指向机头。人形装配使用原有骨架。 */
const RayFrame = (() => {
  const SIZE = 256;
  const ink = '#0b1723';
  const silver = ['#e7efed', '#a7bac0', '#526b79', '#243d50'];
  const dark = ['#667e8c', '#394d5d', '#1d2b3a', '#101d2b'];
  const brass = ['#f6d79b', '#ca9b59', '#805837', '#492d28'];
  const glass = ['#e2fff6', '#81e3d5', '#367e88', '#173640'];
  const { paint, line: trace, oval, bloom, V, illustration } = AssetLab;
  const parts = {};
  const frames = {};

  function surface(g, path, y0, y1, colors = silver, width = 1.7) {
    paint(g, path, V(g, y0, y1 - y0, ...colors), ink, width);
  }

  function fill(g, path, color) {
    paint(g, path, color);
  }

  function fasteners(g, points) {
    for (const [x, y] of points) AssetLab.bolt(g, x, y, 1.8);
  }

  function vents(g, x, y, count, pitch) {
    for (let i = 0; i < count; i++) {
      const row = y + i * pitch;
      trace(g, `M${x} ${row}l8 -2`, '#132433', 2.4);
      trace(g, `M${x + 1} ${row + 1}l7 -2`, '#8aa4ae', .7);
    }
  }

  function bearing(g, x, y, r) {
    g.save();
    g.translate(x, y);
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fillStyle = AssetLab.V(g, -r, 2 * r, '#aabec0', '#435b6b', '#172632');
    g.fill();
    g.strokeStyle = ink;
    g.lineWidth = 1.4;
    g.stroke();
    g.beginPath();
    g.arc(0, 0, r * .65, 0, Math.PI * 2);
    g.fillStyle = '#182a38';
    g.fill();
    g.strokeStyle = '#73939d';
    g.lineWidth = .85;
    g.stroke();
    for (let i = 0; i < 6; i++) {
      trace(g, `M${r * .42} 0H${r * .78}`, '#adc2c0', .85);
      g.rotate(Math.PI / 3);
    }
    g.fillStyle = '#c1955d';
    g.fillRect(-2, -2, 4, 4);
    g.restore();
  }

  const artwork = {
    head(g) {
      surface(g, 'M-11 9L-13-5L-8-16L0-25L8-16L13-5L11 9L5 16H-5Z', -25, 16);
      surface(g, 'M-11-4L0-10L11-4L7 4H-7Z', -10, 4, glass, 1.1);
      fill(g, 'M-12 0L-7 5L-5 12L-10 8ZM12 0L7 5L5 12L10 8Z', '#263948');
      trace(g, 'M-6 6L0 9L6 6', '#d8e2df', 1);
      trace(g, 'M-6-14L0-21L6-14M-7-3L0-6L7-3', '#eef9f2', 1.25);
    },
    chest(g) {
      surface(g, 'M-17-26H17L28-12L26 9L15 30L0 35L-15 30L-26 9L-28-12Z', -27, 36, dark);
      surface(g, 'M-17-24L-6-21L-9-6L-3 1L-7 18L-19 13L-25-11ZM17-24L6-21L9-6L3 1L7 18L19 13L25-11Z', -25, 19);
      surface(g, 'M0-19L8-12L7 2L0 12L-7 2L-8-12Z', -19, 12, glass, 1.2);
      trace(g, 'M-4-11L0-15L4-11M-19-18L-22-10L-18 3M19-18L22-10L18 3', '#f2fffa', 1.15);
      surface(g, 'M-10 19L0 24L10 19L8 28L0 33L-8 28Z', 19, 33, brass, 1);
      fasteners(g, [[-18, -13], [18, -13], [-16, 10], [16, 10]]);
      trace(g, 'M-12 19l-3 4m27-4 3 4', '#859eab', 1.1);
    },
    waist(g) {
      surface(g, 'M-10-11H10L17 0L12 13L0 18L-12 13L-17 0Z', -11, 18, dark);
      surface(g, 'M-9-6H9L10 4L0 10L-10 4Z', -6, 10, brass, 1);
      trace(g, 'M-6-2H6M-5 2H5', '#ead0a5', .9);
    },
    shoulder(g) {
      surface(g, 'M-11-8L-1-18L15-17L23-6L17 17L2 21L-12 10Z', -18, 21);
      surface(g, 'M0-13L13-12L18-5L14 1L2-2Z', -13, 1, brass, 1);
      trace(g, 'M-8-5L-2-13M-7 8L0 15L13 12M19-5L15 11', '#e1eee9', 1);
      fasteners(g, [[-5, 4], [13, 8]]);
    },
    arm(g) {
      surface(g, 'M-7-4L6-5L10 13L7 28L-8 28L-11 11Z', -5, 28, dark);
      surface(g, 'M-6 4L3 1L7 12L4 21L-5 23L-7 12Z', 1, 23, silver, 1.2);
      trace(g, 'M-4 6L2 4L4 12', '#e4eee9');
    },
    forearm(g) {
      surface(g, 'M-10-3L7-8L14 2L11 23L4 33L-8 29L-14 17Z', -8, 33);
      surface(g, 'M0-4L9 1L7 18L2 23L-3 16Z', -4, 23, dark, 1);
      trace(g, 'M-7 3L-9 15L-5 23', '#f0f5e9', 1.2);
      vents(g, 0, 6, 3, 3.1);
      surface(g, 'M-5 28L5 30L6 39L-5 41L-8 35Z', 28, 41, dark, 1.2);
      trace(g, 'M-5 34L3 33M-4 37L3 36', '#aabcbd', .85);
    },
    thigh(g) {
      surface(g, 'M-8-6L7-8L12 5L8 29L-6 32L-11 19Z', -8, 32);
      fill(g, 'M5-5L9 7L6 23L0 26L3 7Z', '#334d5c');
      trace(g, 'M-5 0L-7 17L-3 24', '#f0f6ef', 1.1);
    },
    shin(g) {
      surface(g, 'M-10-4L8-6L14 8L13 31L7 48H-8L-13 35L-14 13Z', -6, 48);
      surface(g, 'M-7 6L4 3L9 12L7 32L0 37L-8 30Z', 3, 37, dark, 1.15);
      trace(g, 'M-9 7L-10 27L-6 35M9 9L10 30L6 40', '#d2e5e6', 1.05);
      vents(g, -4, 14, 4, 3.5);
      fasteners(g, [[-7, 38], [6, 37]]);
      surface(g, 'M-8 44H7L14 51L11 57H-11L-13 51Z', 44, 57, dark, 1.35);
      trace(g, 'M-8 51H10M-8 54H9', '#adbec1', .95);
    },
    brake(g) {
      surface(g, 'M-7-3L8-12L25-2L40 22L38 46L25 56L11 61L13 31L3 17Z', -12, 61, dark);
      surface(g, 'M3-4L9-8L21 1L35 22L34 44L25 51L17 53L20 27L11 10Z', -8, 53);
      surface(g, 'M25 24L32 25L30 42L24 46L23 37Z', 24, 46, dark, 1.1);
      fill(g, 'M24 9L30 20L26 30L21 25L24 19L20 12Z', '#d4a167');
      trace(g, 'M9-5L20 4L34 22L32 36M17 43L21 31M-1 1L6 14', '#e2ede5', 1.12);
      vents(g, 17, 15, 3, 3);
      fasteners(g, [[10, -2], [23, 36]]);
    },
  };

  function part(g, name, x, y, angle = 0) {
    parts[name] ??= AssetLab.cache(144, 144, canvas => {
      canvas.translate(72, 72);
      canvas.lineJoin = 'round';
      canvas.lineCap = 'round';
      artwork[name](canvas);
    }, 2);
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.drawImage(parts[name], -72, -72, 144, 144);
    g.restore();
  }

  const mechPose = { brake: .12, shoulder: -.09, elbow: -.2, hip: -.16, knee: .23 };

  function assembleMech(g) {
    const pose = mechPose;
    g.translate(0, -21);
    for (const side of [-1, 1]) {
      g.save();
      g.scale(side, 1);
      part(g, 'brake', 26, -25, pose.brake);
      g.translate(15, 36);
      g.rotate(pose.hip);
      part(g, 'thigh', 0, 0);
      g.translate(0, 27);
      g.rotate(pose.knee);
      part(g, 'shin', 0, 0);
      bearing(g, 0, 0, 6);
      g.restore();
    }
    part(g, 'waist', 0, 35);
    part(g, 'head', 0, -37);
    for (const side of [-1, 1]) {
      g.save();
      g.scale(side, 1);
      g.translate(28, -14);
      g.rotate(pose.shoulder);
      part(g, 'arm', 0, 2);
      g.translate(0, 26);
      g.rotate(pose.elbow);
      part(g, 'forearm', 0, 0);
      bearing(g, 0, 1, 6.4);
      g.restore();
    }
    part(g, 'chest', 0, 0);
    for (const side of [-1, 1]) {
      g.save();
      g.scale(side, 1);
      part(g, 'shoulder', 29, -15, pose.shoulder);
      g.restore();
    }
  }
  // 飞行构型使用与通讯立绘相同的路径画笔。先分明暗大面，再补折面、边光与接缝。
  const seam = '#19263b';
  const white = ['#fffdf0', '#e8f2f4', '#a3bbd1', '#526983'];
  const cobalt = ['#92d8ff', '#4481ad', '#25456b', '#15243f'];
  const gunmetal = ['#9aaabf', '#4d6179', '#28364d', '#101928'];
  const amber = ['#fff8ad', '#ffc350', '#e57922', '#873320'];
  const jade = ['#f0ffb6', '#a4e764', '#43a760', '#145864'];
  const red = ['#ffe3a5', '#ff7651', '#d5333a', '#6d1938'];
  const iris = ['#ffe4ff', '#c791ff', '#7e52d5', '#382762'];
  const mint = ['#f6fffc', '#59fff1', '#0fa9bc', '#074265'];
  const colors = { light: '#bbf883', medium: '#ff9865', cyclone: '#d1adff', transport: '#ffce79', boss: '#ff8365' };
  const scales = { flight: .68, wing: .28, light: .36, medium: .4, cyclone: .43, transport: .36, boss: .96, mech: 1 };
  const drives = {
    light: { rear: 77, offsets: [0] },
    medium: { rear: 78, offsets: [-29, 29] },
    cyclone: { rear: 87, offsets: [0] },
  };

  function bothSides(g, drawSide) {
    for (const side of [-1, 1]) {
      g.save();
      g.scale(1, side);
      drawSide(g, side);
      g.restore();
    }
  }

  function shell(g, path, y, height, palette, width = 1.25) {
    return paint(g, path, V(g, y, height, ...palette), seam, width);
  }

  function bevel(g, path, width = .65) {
    g.save();
    g.translate(0, .74);
    trace(g, path, '#e3f7ffac', width);
    g.restore();
    trace(g, path, '#20314cd9', width);
  }

  function screws(g, points) {
    for (const [x, y] of points) {
      oval(g, x, y, .82, .82, '#14213b', '#ffffff97', .37);
      oval(g, x - .15, y - .28, .28, .2, '#c4e9ff');
    }
  }

  function hinge(g, x, y, radius, accent) {
    g.save();
    g.translate(x, y);
    g.scale(radius / 10, radius / 10);
    oval(g, 0, 0, 10, 10, V(g, -10, 20, ...gunmetal), seam, 1.5);
    oval(g, 0, 0, 7.8, 7.8, '#112035', '#b7d2dc', .85);
    for (let i = 0; i < 8; i++) {
      fill(g, 'M-1-9.5H1L.7-6.2H-.7Z', i % 4 ? '#778ea1' : accent);
      g.rotate(Math.PI / 4);
    }
    oval(g, 0, 0, 5, 5, V(g, -5, 10, '#d7efff', '#556b83', '#1b2431'), '#040f22', .85);
    paint(g, 'M-3 0L-1.5-2.6H1.5L3 0L1.5 2.6H-1.5Z', accent, seam, .9);
    trace(g, 'M-5.5-6Q-1-9.8 5-6.5', '#fff5d4', .84);
    g.restore();
  }

  function louvres(g, x, y, count, pitch, height, color = '#b8d4dd') {
    g.save();
    g.translate(x, y);
    for (let i = 0; i < count; i++) {
      trace(g, `M0 0l-2 ${height}`, '#0a1629', pitch * .68);
      trace(g, `M1 0l-2 ${height}`, color, .55);
      g.translate(pitch, 0);
    }
    g.restore();
  }

  // 收拢的尾喷口：钛色束环、暗缝、陶瓷散热瓣与内侧导光槽。
  function nozzle(g, x, y, scale, light) {
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);
    shell(g, 'M17-10L4-9L0-7V7L4 9L17 10Z', -10, 20, gunmetal, 1.6);
    paint(g, 'M1-6L5-8V8L1 6Z', '#07172e', '#101622', .8);
    trace(g, 'M2-5V5', light, 1.1);
    for (let i = -2; i <= 2; i++) {
      const offset = i * 3.2;
      trace(g, `M6 ${offset}l8 ${i * .45}`, '#111c31', 1.6);
      trace(g, `M6 ${offset - .6}l7 ${i * .45}`, '#b2cbdc', .6);
    }
    shell(g, 'M12-10H17V10H12Q10 0 12-10Z', -10, 20, silver, .9);
    trace(g, 'M14-9V9', '#1b364c', .65);
    g.restore();
  }

  // 弧面舱盖。天空反射、内侧仪表剪影、顶部窄亮斑全部裁在玻璃内。
  function canopy(g, x, y, width, height, palette) {
    g.save();
    g.translate(x, y);
    g.scale(width / 46, height / 20);
    const path = 'M-24 0Q-20-10-7-10C6-10 17-6 23 0C17 6 6 10-7 10Q-20 10-24 0Z';
    const mask = shell(g, path, -10, 20, palette, 2.65);
    g.save();
    g.clip(mask);
    fill(g, 'M-24 2Q-4-6 24 0L20 12H-24Z', '#07193980');
    fill(g, 'M-20 2L-12-5L-6-4L-2 3L5 4L8 1L16 2L9 10H-24Z', '#112442b0');
    fill(g, 'M-17-10L-6-12L6 7L2 8Z M-4-11L0-11L9 4Z', '#edffff54');
    fill(g, 'M-17-5Q-6-12 14-4Q-5-7-17-2Z', '#ffffffea');
    trace(g, 'M-11-10Q-2-2-9 11M9-9Q15 0 9 9', '#103351', 1.1);
    trace(g, 'M-10-10Q-1-2-8 11M10-9Q16 0 10 9', '#b6feffb3', .65);
    trace(g, 'M-15 7Q0 10 16 2', palette[1], 1.2);
    bloom(g, 4, -5, 11, 3.3, '#ffffffbb');
    g.restore();
    trace(g, 'M-22-3Q-15-14 3-10L13-7', '#fff7ce', .83);
    g.restore();
  }

  function rayWing(g, side) {
    // 前缘一笔从进气道贯通至翼端，后缘留出副翼分段及折叠缺口。
    shell(g, 'M44 10L32 24L-44 84L-59 87L-53 68L-56 62L-49 38L-56 22L-35 9Z', 12, 77, gunmetal, 2);
    shell(g, 'M39 15L28 26L-44 82L-55 84L-46 61L-48 56L-36 23Z', 18, 68, white);
    fill(g, 'M32 21L-43 80L-45 75L-6 34Z', '#fcfff9');
    fill(g, 'M-43 71L-23 44L11 32L-13 54Z', '#7998b5');
    fill(g, 'M-34 23L15 23L-32 49L-43 56Z', '#476284');
    shell(g, 'M-12 32L-4 33L-18 49L-41 66L-38 55L-31 45Z', 31, 36, cobalt, .86);
    fill(g, 'M-35 52L-17 39L-27 50L-39 60Z', '#0d2342');
    trace(g, 'M27 25L-44 81L-53 83M-37 53L-31 45L-13 33', '#fffbe8', 1.15);
    bevel(g, 'M7 42L5 39L-14 42M-18 62L-22 58L-32 61L-44 73M-41 58L-39 44L-34 39');
    bevel(g, 'M-17 59L1 44M-30 69L-36 67L-40 71M-31 36L-28 42', .47);
    shell(g, 'M-44 40L-39 45L-44 61L-49 66L-54 61L-51 46Z', 39, 26, white, .9);
    trace(g, 'M-50 46L-53 60L-51 62M-41 48L-44 59', '#eefcff', .7);
    fill(g, 'M-49 44L-46 42L-50 59L-53 61Z', '#315171');
    fill(g, 'M-25 62L-34 69L-39 68L-30 61Z M-36 70L-40 73L-44 72L-41 69Z', '#f48334');
    paint(g, 'M-20 51L-14 44L-13 48L-7 46L-17 54L-16 50Z', '#e3fcff', '#152d52', .55);
    // 薄翼端导轨与左右识别灯。
    shell(g, 'M-27 79L-38 83L-56 87L-62 85L-54 80L-40 79Z', 79, 8, gunmetal, 1.03);
    trace(g, 'M-30 80L-47 81L-57 83M-59 85L-55 86L-41 83', '#d4f4ff', .71);
    const lamp = side === 1 ? '#46fff0' : '#ff5a4f';
    trace(g, 'M-49 83L-55 84', lamp, 1.9);
    bloom(g, -52, 83, 7, 3, lamp + 'a0');
    screws(g, [[-48, 47], [-50, 58], [-39, 65], [-21, 54], [-10, 47], [-33, 42]]);
  }

  function rayPod(g) {
    // 折叠腿甲与双发动机短舱共面。后盖下的第二组旋轴对应膝部。
    nozzle(g, -82, 22, .98, '#72ffff');
    shell(g, 'M34 13L25 25L11 35L-22 37L-43 32L-64 34L-73 28L-71 12L-44 6L4 7Z', 9, 27, gunmetal, 1.55);
    shell(g, 'M-43 14L-47 26L-61 31L-71 28L-69 16L-62 12Z', 12, 19, gunmetal);
    louvres(g, -66, 17, 5, 2.4, 9);
    trace(g, 'M-69 14L-57 12M-69 28L-60 30L-50 27', '#e9fff7', .8);
    hinge(g, -50, 21, 6, '#ffb743');
    shell(g, 'M25 13L10 29L-16 33L-38 29L-46 20L-35 10L-12 7Z', 10, 23, white);
    fill(g, 'M12 21L-21 26L-40 20L-36 28L-16 32L9 28Z', '#627d9e');
    fill(g, 'M11 26L-15 31L-32 28L-23 28L-12 26Z', '#233653');
    bevel(g, 'M-32 13L-39 19L-34 25L-28 27L-22 25L-20 15M-22 27L-19 31');
    shell(g, 'M12 11L31 16L24 25L13 30L7 27L2 16Z', 12, 18, gunmetal);
    fill(g, 'M15 14L29 17L21 24L12 26L7 18Z', '#09162a');
    trace(g, 'M10 17L25 18L21 21L14 24', '#46dfdf', 1.15);
    trace(g, 'M8 17L14 13L30 16L24 24M8 27L14 29L20 27', '#fffbea', .9);
    hinge(g, -8, 19.5, 7.1, '#92e6ff');
    paint(g, 'M-17 14L-22 23L-27 23L-23 15Z', '#f4ae39', '#664121', .55);
    trace(g, 'M-21 16L-24 22', '#fff8a8', .7);
    screws(g, [[-34, 18], [-32, 24], [-16, 28], [4, 26], [11, 14], [-55, 28]]);
    // 外倾尾鳍，蓝色斜带由根部向薄刃收束。
    shell(g, 'M-25 26L-39 25L-71 35L-91 54L-76 54L-48 45L-29 33Z', 25, 29, gunmetal, 1.35);
    shell(g, 'M-29 28L-44 28L-70 37L-87 52L-73 50L-46 41Z', 28, 24, white, .9);
    fill(g, 'M-41 31L-69 40L-83 51L-71 48L-49 39Z', '#254a75');
    fill(g, 'M-65 36L-70 37L-78 44L-72 42Z', '#fb8d30');
    trace(g, 'M-30 27L-44 27L-70 36L-85 50', '#fff9df', .86);
    trace(g, 'M-51 38L-66 44M-68 45L-73 47', '#70e5ff', .76);
    bevel(g, 'M-32 30L-45 39L-49 40M-76 52L-71 48');
  }

  function ray(g) {
    bothSides(g, rayWing);
    bothSides(g, rayPod);
    shell(g, 'M112 0Q95-6 66-10L38-13L19-17L-19-15L-46-12L-61-6L-66 0L-61 6L-46 12L-19 15L19 17L38 13L66 10Q95 6 112 0Z', -17, 34, white, 1.75);
    fill(g, 'M111 0L46 2L20 13L-18 12L-53 5L-42 11L20 16L66 9Z', '#49698d');
    fill(g, 'M110 0L67-8L49-7L65-2L35 0Z', '#fefff8');
    bothSides(g, q => {
      // 窄鸭翼，座舱一直延伸至机背的侧梁。
      shell(q, 'M58 8L42 12L13 13L-4 10L-21 13L-13 17L16 17L32 14L48 13Z', 8, 9, cobalt, .78);
      paint(q, 'M48 10L40 15L20 22L26 17L34 13Z', '#e4f7fa', seam, .87);
      fill(q, 'M40 14L26 20L29 17Z', '#ff9846');
      bevel(q, 'M89 4L84 0M74 8L68 2L68 0M61 9L56 6L51 6M-40 11L-34 8L-25 9');
      trace(q, 'M86 4L71 6L62 5M44 11L15 14L-2 11M-20 13L-38 11', '#fffcea', .82);
      trace(q, 'M22 15L13 15M9 14L5 14', '#70ffff', 1.25);
      fill(q, 'M67 8L60 9L56 6L63 6Z', '#f48a26');
      screws(q, [[78, 3.1], [57, 4.5], [10, 11], [-23, 10]]);
    });
    shell(g, 'M57 0L40-10L9-12L-5-8L-13 0L-5 8L9 12L40 10Z', -12, 24, gunmetal, .95);
    canopy(g, 30, 0, 50, 18.3, mint);
    shell(g, 'M10 0L1-8L-20-9L-41-5L-53 0L-41 5L-20 9L1 8Z', -9, 18, white, 1.1);
    fill(g, 'M6 0L-32 1L-45 4L-21 8L-1 7Z', '#6883a0');
    paint(g, 'M2 0L-4-4H-16L-21 0L-16 4H-4Z', '#152c4a', '#3a5772', .8);
    trace(g, 'M-4 0H-15M-6-2H-12M-6 2H-12', '#8becff', .84);
    trace(g, 'M7-2L1-7L-20-8L-33-6M-20 8L-9 7', '#fffdf5', .86);
    bevel(g, 'M-21-8L-18-5L-24 0L-18 5L-21 8M-29-6L-35 0L-29 6');
    shell(g, 'M-37 0L-47-6L-61-6L-68 0L-61 6L-47 6Z', -6, 12, gunmetal);
    louvres(g, -60, -3.6, 6, 2.65, 7.2);
    trace(g, 'M-32 0H-43M-64 0H-72', '#e7faff', .78);
    trace(g, 'M98 0H110', '#172640', .52);
    paint(g, 'M-30 0L-26-4L-24-4L-27 0L-24 4H-26Z', '#ffae3c', '#81552f', .48);
  }

  // 僚机：短机身与两片分离的镰状折翼，中轴只露出光学传感器和单管炮。
  function escort(g) {
    bothSides(g, q => {
      shell(q, 'M38 8L28 27L-23 74L-68 94L-57 68L-61 46L-30 14Z', 10, 81, cobalt, 2.6);
      shell(q, 'M30 16L21 30L-27 73L-63 90L-44 63L-35 35L-4 16Z', 17, 72, white, 1.9);
      fill(q, 'M19 27L-30 71L-55 83L-21 51Z', '#f6fff9');
      fill(q, 'M-10 28L-39 58L-35 40L-24 28Z', '#305175');
      paint(q, 'M-32 36L-23 33L-47 67L-56 77L-52 55Z', '#30e3cb', seam, 1.5);
      trace(q, 'M24 26L-24 70L-55 85M-32 38L-47 58', '#e7ffff', 1.8);
      bevel(q, 'M-19 63L-23 57L-19 48L-9 44M1 45L-2 39L4 29', 1.1);
      nozzle(q, -64, 21, 1.04, '#58fff5');
      shell(q, 'M27 15L2 30L-40 33L-54 26L-41 12L6 10Z', 10, 22, gunmetal, 2);
      shell(q, 'M6 17L-22 29L-47 24L-33 16Z', 15, 15, mint);
      hinge(q, -17, 21, 7.6, '#fff4b7');
      trace(q, 'M-27 29L-38 28M-44 27L-50 25', '#8bfff4', 1.5);
    });
    shell(g, 'M87-4L94 0L87 4H44V-4Z', -4, 8, gunmetal);
    shell(g, 'M78 0L28-16L-7-18L-48 0L-7 18L28 16Z', -18, 36, white, 2);
    paint(g, 'M54 0L16-12L-14 0L16 12Z', '#152946', '#415976', 1.5);
    canopy(g, 17, 0, 36, 15, mint);
    shell(g, 'M-6 0L-23-7L-41 0L-23 7Z', -7, 14, cobalt);
    trace(g, 'M-16 0H-32M61 0H79', '#82fff4', 2);
  }

  // 炮口热衬在上盖外可见，单炮与双炮使用相同的闭锁和导轨结构。
  function cannon(g, x, y, scale, heat) {
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);
    shell(g, 'M0-9H13L18-6H46V6H18L13 9H0Z', -9, 18, gunmetal, 1.75);
    shell(g, 'M12-7H18L20-6V6L18 7H12Z', -7, 14, silver);
    shell(g, 'M40-8L47-9L54-6V6L47 9L40 8Z', -9, 18, gunmetal);
    paint(g, 'M22-3H40V3H22L19 0Z', '#101121', seam);
    trace(g, 'M23 0H38M51-5V5', heat, 2.7);
    trace(g, 'M21-5H39M42-7L47-8L52-6', '#faf6df', 1.25);
    trace(g, 'M4-6V6M8-6V6M44-6V6', '#192234', 1.2);
    bloom(g, 51, 0, 8, 9, heat + '92');
    g.restore();
  }

  // 低级战机：中线长炮，两侧薄翼向后收成两根尖梢。
  function interceptor(g) {
    nozzle(g, -77, 0, 1.48, '#a9ff67');
    bothSides(g, q => {
      shell(q, 'M40 9L27 31L-14 76L-88 104L-63 73L-51 43L-64 22L-22 5Z', 8, 96, gunmetal, 2.45);
      shell(q, 'M33 19L18 40L-18 75L-84 101L-46 62L-33 30Z', 19, 83, jade, 1.7);
      fill(q, 'M28 26L-19 72L-77 98L-27 69L-5 44Z', '#eaffb2');
      fill(q, 'M-63 84L-31 60L-12 42L-31 40L-38 56Z', '#29705c');
      paint(q, 'M-36 66L-22 58L-31 70L-63 87Z', '#1a3840', '#184146', .87);
      trace(q, 'M-51 79L-32 68L-26 62', '#bbfb62', 1.6);
      trace(q, 'M26 31L-15 74L-79 100', '#f5ffe0', 1.35);
      bevel(q, 'M-1 60L-8 57L-12 49L-26 43M-42 85L-46 79L-38 70M-23 77L-26 73');
      shell(q, 'M17 26L-16 49L-53 54L-76 42L-54 32L-46 17L-2 10Z', 16, 40, gunmetal, 1.9);
      shell(q, 'M5 27L-23 45L-49 50L-69 42L-39 40L-16 24Z', 25, 24, jade);
      fill(q, 'M-64 42L-45 44L-24 40L-48 49Z', '#14635c');
      paint(q, 'M-7 34L-26 37L-19 30L5 24Z', '#effbc3', seam, .85);
      louvres(q, -43, 30, 5, 3.7, 8);
      hinge(q, -9, 29, 9.2, '#eaff83');
      screws(q, [[-26, 51], [-19, 62], [-54, 43], [-39, 61]]);
    });
    cannon(g, 42, 0, 1.1, '#ff7044');
    shell(g, 'M64 0L44-16L20-25L-17-26L-59-18L-68 0L-59 18L-17 26L20 25L44 16Z', -26, 52, gunmetal, 2.1);
    bothSides(g, q => {
      shell(q, 'M62 5L39 21L-7 24L-29 15L-54 17L-63 7L-31 5L8 12L34 9Z', 5, 20, jade, 1.6);
      trace(q, 'M58 7L33 11L6 14L-18 10M-29 14L-41 14', '#f2ffb6', 1.24);
      bevel(q, 'M26 22L13 13M-4 23L-11 13M-44 16L-41 6');
      fill(q, 'M40 17L28 19L24 15L47 11Z', '#fffcb4');
    });
    shell(g, 'M46 0Q27-15 0-14L-34 0L0 14Q27 15 46 0Z', -14, 28, gunmetal, 1.5);
    canopy(g, 12, 0, 47, 21, amber);
    shell(g, 'M-13 0L-40-11L-60 0L-40 11Z', -11, 22, jade);
    trace(g, 'M-25 0H-51', '#caff7e', 2);
    louvres(g, -46, -4, 4, 4, 8);
  }

  // 中级战机：双炮轴线在实战坐标恰好相隔 42，前后装甲避开弹道。
  function destroyer(g) {
    bothSides(g, q => {
      shell(q, 'M32 8L14 64L-8 94L-51 100L-61 89L-55 72L-71 45L-47 12Z', 12, 87, gunmetal, 2.4);
      shell(q, 'M12 51L4 80L-13 93L-53 97L-39 67L-15 55Z', 56, 40, red, 1.55);
      fill(q, 'M-22 67L-31 90L-48 95L-39 71Z', '#8c2240');
      fill(q, 'M0 75L-10 89L-25 92L-13 79Z', '#ff9971');
      shell(q, 'M-60 88L-42 72L-48 92L-56 94Z', 74, 22, gunmetal);
      trace(q, 'M5 74L-10 91L-50 97M-46 81L-55 88', '#ffe9bc', 1.24);
      bevel(q, 'M-16 93L-11 83L-18 76M-34 95L-28 79');
      nozzle(q, -78, 29, 1.33, '#ff945f');
      shell(q, 'M43 17L22 39L-4 48L-60 44L-68 34L-61 14L-25 6Z', 11, 34, red, 1.8);
      fill(q, 'M-63 32L-32 28L-9 33L-12 42L-56 43Z', '#6c253f');
      louvres(q, -54, 21, 6, 4.2, 11);
      shell(q, 'M-45 17L-63 16L-86 11L-72 8L-49 8L-31 11Z', 7, 11, gunmetal);
      trace(q, 'M-80 11L-68 10L-43 11', '#ffe49a', 1.2);
      cannon(q, 30, 52.5, 1.16, '#ff5a39');
      shell(q, 'M56 44L56 60L37 71L-22 73L-51 62L-47 47L-19 33L34 35Z', 34, 39, gunmetal, 2);
      shell(q, 'M46 40L55 47L39 52L-6 54L-20 63L-45 58L-42 47L-17 35L25 35Z', 34, 30, red, 1.6);
      fill(q, 'M38 41L23 37L-13 37L-27 44L-7 42L1 45L30 44Z', '#ffac7c');
      shell(q, 'M42 55L51 54L50 60L35 68L-11 69L7 56Z', 55, 14, red, 1.2);
      fill(q, 'M22 56H29L18 67H11Z M32 56H36L25 67H21Z', '#ffe8ac');
      trace(q, 'M50 44L36 39L24 36H-15L-37 46M4 57L35 55M49 59L36 66', '#ffefc4', 1.2);
      paint(q, 'M3 43L21 42L32 48H8Z', '#31192b', seam);
      trace(q, 'M8 45L21 44L25 46', '#ffea7d', 2.1);
      hinge(q, -22, 52, 11.3, '#ff9357');
      bevel(q, 'M35 39L30 43L36 48M-1 35L-6 41L-2 49M2 62L-3 67');
      screws(q, [[-38, 51], [-35, 56], [-7, 47], [40, 61], [46, 46], [-32, 87]]);
    });
    shell(g, 'M67-8L67 8L43 21L6 29L-28 20L-59 7V-7L-28-20L6-29L43-21Z', -29, 58, gunmetal, 2.3);
    bothSides(g, q => {
      shell(q, 'M63 6L46 18L9 26L-12 21L-36 8L-10 5L14 14L35 10Z', 6, 21, red, 1.35);
      fill(q, 'M44 12L26 21L12 23L19 15Z', '#ff9b73');
      trace(q, 'M60 7L36 11L17 16L-8 8M-21 15L-7 21', '#ffdfaa', 1.4);
      bevel(q, 'M30 12L20 23M-1 12L-5 22');
    });
    paint(g, 'M64-5V5L46 9L35 0L46-9Z', '#161c32', '#ff9a72', .9);
    trace(g, 'M57-4V4M52-5V5', '#ff6948', 1.55);
    canopy(g, 13, 0, 47, 23, amber);
    shell(g, 'M-9 0L-23-10L-56 0L-23 10Z', -10, 20, red);
    louvres(g, -34, -5, 5, 4, 10);
  }

  // 旋风 II：两片向前包覆的弧形装甲护住发射器。八个极靴对应母弹的八条分裂方向。
  function cyclone(g) {
    nozzle(g, -87, 0, 1.72, '#dd9aff');
    bothSides(g, q => {
      shell(q, 'M-53 12L-84 36L-93 73L-64 66L-24 31L36 48L53 22Z', 12, 58, gunmetal, 2);
      shell(q, 'M-42 21L-76 40L-91 70L-60 53L-31 30Z', 22, 48, iris, 1.3);
      trace(q, 'M-41 21L-75 41L-87 63M-61 53L-47 42', '#e8dfff', 1.25);
      shell(q, 'M-61 40Q-44 93 9 102L55 92L88 55L62 59Q23 57 5 26L-16 23Z', 27, 76, gunmetal, 2.45);
      shell(q, 'M-59 40Q-34 91 8 99L45 90L78 62L54 68L24 61L-4 32L-29 28Z', 32, 67, iris, 1.75);
      fill(q, 'M-49 39Q-13 93 39 89L11 97Q-30 92-55 42Z', '#522d89');
      paint(q, 'M-12 50Q27 92 70 68L49 85Q8 99-26 60Z', '#281f51', seam, 1);
      trace(q, 'M-18 58Q24 97 59 76', '#ffadff', 1.9);
      trace(q, 'M-55 45Q-16 116 45 90L76 64', '#f8deff', 1.35);
      shell(q, 'M-10 36L8 37Q41 68 90 45L74 61Q43 77 18 63Z', 38, 30, iris);
      fill(q, 'M11 42Q43 65 86 48L67 57L37 61Z', '#fff1ff');
      bevel(q, 'M-33 77L-26 73L-19 64M-12 91L-4 83L3 80M14 98L15 90M37 55L45 67M48 54L57 66');
      hinge(q, -28, 47, 12, '#ffc7ff');
      screws(q, [[-40, 55], [-31, 64], [4, 94], [22, 91], [62, 60], [67, 56]]);
      shell(q, 'M-57 14L-68 31L-41 44L-11 36L28 32L5 8Z', 9, 33, gunmetal, 1.8);
      louvres(q, -54, 22, 5, 4.4, 11, '#fbb9ff');
      shell(q, 'M82 10L67 28L35 41L-1 34L18 17L49 13Z', 9, 31, iris, 1.9);
      fill(q, 'M78 13L49 19L30 32L54 28Z', '#e9c9ff');
      trace(q, 'M75 16L65 26L39 36M60 25L52 29', '#fff7eb', 1.3);
    });
    cannon(g, 41, 0, .96, '#ff8069');
    shell(g, 'M56 0L23-33L-28-34L-67-19L-76 0L-67 19L-28 34L23 33Z', -35, 70, iris, 1.95);
    trace(g, 'M-71 0L-64-16L-31-31H17M-69 9L-57 19L-36 27', '#fff1fa', 1.5);
    hinge(g, -49, 0, 14, '#e697ff');
    g.save();
    g.translate(4, 0);
    oval(g, 0, 0, 37, 37, V(g, -37, 74, ...gunmetal), seam, 2.5);
    oval(g, 0, 0, 32, 32, '#191b3b', '#bdc3fb', 1.3);
    for (let i = 0; i < 8; i++) {
      shell(g, 'M-10-33L-6-38H6L10-33L6-22H-6Z', -38, 16, iris, 1.2);
      trace(g, 'M-5-35H5M-2-29V-23M2-29V-23', '#ffe7ff', 1.5);
      fill(g, 'M-5-19L0-26L5-19L0-12Z', '#fc94ff');
      g.rotate(Math.PI / 4);
    }
    oval(g, 0, 0, 17, 17, '#671c63', '#ffb5f2', 1.25);
    oval(g, 0, 0, 13.8, 13.8, V(g, -14, 28, '#fffbcc', '#ff7f81', '#bf208d', '#5e207d'), '#360c46', 1.5);
    bloom(g, 0, 0, 25, 25, '#ff9bdaaa');
    fill(g, 'M0-12L3-4L12 0L3 4L0 12L-3 4L-12 0L-3-4Z', '#fffbdc');
    g.restore();
  }

  // 运输机：承重环抱住四个独立的货柜，中心舱用折线箱标，外侧是橙黄装卸卡扣。
  function freighter(g) {
    oval(g, 0, 0, 94, 94, V(g, -94, 188, ...gunmetal), seam, 2.6);
    oval(g, 0, 0, 85, 85, '#132235', '#ffdfa2', 1.35);
    for (let i = 0; i < 8; i++) {
      g.save();
      g.rotate(i * Math.PI / 4);
      shell(g, 'M-30-89L-22-98H22L30-89L24-70L-24-70Z', -98, 28, amber, 1.85);
      fill(g, 'M-29-88H28L22-73H-22Z', '#a86122');
      shell(g, 'M-18-94H18L22-89L17-78H-17L-22-89Z', -94, 16, gunmetal);
      trace(g, 'M-14-86H14', '#fff8a8', 3.8);
      trace(g, 'M-21-96H19M-19-91H19', '#fff9da', 1.25);
      screws(g, [[-24, -87], [24, -87]]);
      g.restore();
    }
    for (let i = 0; i < 4; i++) {
      g.save();
      g.rotate(i * Math.PI / 2);
      shell(g, 'M-50-52L-31-77H31L50-52L27-31H-27Z', -77, 46, gunmetal, 2);
      shell(g, 'M-44-55L-30-73H30L44-55L31-39H-31Z', -73, 34, amber, 1.4);
      fill(g, 'M-38-51L-19-56H29L42-54L30-40H-30Z', '#bc5a1d');
      trace(g, 'M-40-58L-29-71H29L40-58M-27-51H27', '#fffad7', 1.3);
      for (const side of [-1, 1]) {
        const x = side * 23;
        shell(g, `M${x - 3}-74h6v33h-6Z`, -74, 33, gunmetal, .8);
        trace(g, `M${x}-68V-53`, '#d4dcee', .9);
      }
      g.fillStyle = '#36233a';
      g.fillRect(-15, -65, 30, 10);
      AssetLab.stripes(g, -15, -65, 30, 10, '#ffc960', 8);
      hinge(g, 48, -48, 8, '#ffa629');
      g.restore();
    }
    oval(g, 0, 0, 43, 43, V(g, -43, 86, ...amber), seam, 2.6);
    oval(g, 0, 0, 35, 35, V(g, -35, 70, ...gunmetal), seam, 2);
    oval(g, 0, 0, 30, 30, '#192638', '#ffbc51', .85);
    paint(g, 'M0-24L21-12V12L0 24L-21 12V-12Z', '#ffc963', '#fffadc', 1.5);
    fill(g, 'M0 0L21-12V12L0 24Z', '#ee8538');
    fill(g, 'M0 0L-21-12L0-24L21-12Z', '#fff6b3');
    trace(g, 'M-21-12L0 0L21-12M0 0V24M-10-18L11-6V3', '#64371e', 2.5);
  }

  function thousandBlades(g) {
    const edge = ['#fff1db', '#a6c0ce', '#4c667d', '#253449'];
    const plates = ['#ab694f', '#654355', '#383447', '#141d2c'];
    bothSides(g, side => {
      const blade = 'M72 13L38 61L13 83L-82 119L-63 91L-37 48L-40 25Z';
      shell(g, blade, 12, 105, edge, 2.4);
      shell(g, 'M50 23L23 63L-32 90L-49 79L-32 45L-50 20Z', 20, 72, plates);
      fill(g, 'M38 61L13 83L-82 119L-62 102L9 77Z', '#c8e0dc');
      trace(g, 'M32 40L6 64L-51 88M18 68L-66 108M-55 79L-43 53M-41 71L-23 47', '#ffad7e', 1.55);
      shell(g, 'M8 21L-21 62L-74 82L-93 71L-64 44L-73 21Z', 22, 61, gunmetal);
      fill(g, 'M-74 45L-47 34L-51 52L-76 64L-91 65Z', '#111b2e');
      louvres(g, -77, 45, 5, 4, 15, '#a96762');
      hinge(g, -13, 39, 12, '#ffad77');
      screws(g, [[27,43],[7,61],[-33,84],[-58,84],[-58,27]]);
      if (side > 0) fill(g, 'M-59 81L-53 77L-55 84L-61 88Z', '#ffd4a1');
    });
    shell(g, 'M111 0L79-19L48-33L-15-27L-77-35L-104-18V18L-77 35L-15 27L48 33L79 19Z', -37, 74, gunmetal, 2.6);
    bevel(g, 'M106 0L75-16L48-28L12-22M106 0L75 16L48 28L12 22');
    bothSides(g, () => {
      shell(g, 'M56 12L37 23L-20 23L-47 13L-29 10Z', 10, 14, plates);
      trace(g, 'M53 16L36 21H-15L-38 15', '#ff805e', 1.4);
      fill(g, 'M-78 10H-96V20L-82 23Z', '#ed7653');
    });
    paint(g, 'M84 0L56-9L22-8L11 0L22 8L56 9Z', V(g, -9, 18, '#ffc68b', '#f07253', '#462439'), '#ffecde', 1.6);
    hinge(g, -12, 0, 15, '#ff8e66');
    shell(g, 'M-32-9H-71L-87 0L-71 9H-32Z', -10, 20, plates);
    trace(g, 'M-47-5H-64L-72 0L-64 5H-47', '#ffbe85', 1.6);
  }

  const painters = { flight: ray, wing: escort, light: interceptor, medium: destroyer, cyclone, transport: freighter, boss: thousandBlades, mech: assembleMech };

  function makeFrame(mode) {
    const size = Math.round(SIZE * scales[mode]);
    return illustration(SIZE, SIZE, g => {
      g.translate(SIZE / 2, SIZE / 2);
      // 敌机巡航时会转向左侧，反转原稿的纵轴，让舱盖反射仍朝上。
      if (drives[mode]) g.scale(1, -1);
      painters[mode](g);
      if (mode === 'mech') return;
      // 统一上下半翼的入射光，保留各板件独立折面和透明缺口。
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = V(g, -104, 208, '#fff4be24', '#fffcde0b', '#00103a00', '#10205229', '#0419473f');
      g.fillRect(-128, -128, SIZE, SIZE);
    }, size, size);
  }

  function draw(g, x, y, scale, angle = 0, mode = 'flight') {
    frames[mode] ??= makeFrame(mode);
    const size = Math.round(SIZE * scale);
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(frames[mode](size, size), -size / 2, -size / 2, size, size);
    g.restore();
  }

  return { draw, colors, scales, drives };
})();

/* 战斗编队。位姿和特效随当前关卡时间更新，机体原稿由 RayFrame 管理。 */
function createAircraft(stage) {
  const F = LevelOne;
  const { ctx, texture, redux, cyan, glow, circle, line, picture } = stage;
  const { scales, colors, drives } = RayFrame;
  const ready = texture('shield', redux + 'Effects/shield1.png', 11,
    { tint: '#7df6dd', metal: ['#062b2c', '#4ccdbf', '#07262a'] });

  function exhaust(color) {
    return AssetLab.cache(88, 24, g => {
      const haze = AssetLab.H(g, 0, 88, color + '00', color + '49', color + 'e4');
      AssetLab.paint(g, 'M0 12Q56 7 86 3L88 21Q56 17 0 12Z', haze);
      const core = AssetLab.H(g, 23, 65, color + '00', color, '#fffde5');
      AssetLab.paint(g, 'M23 12Q58 11 88 7V17Q58 13 23 12Z', core);
      AssetLab.bloom(g, 82, 12, 19, 10, '#f7ffffbd');
    }, 2);
  }
  const cruiseJet = exhaust('#62e0ff');
  const chargeJet = exhaust('#ff793f');

  function drawDrives(enemy, heading, charging) {
    const { rear, offsets } = drives[enemy.kind];
    const scale = scales[enemy.kind];
    const width = (charging ? 73 : 32) + 3 * Math.sin(enemy.age * 22);
    const height = charging ? 15 : 10;
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    ctx.rotate(heading);
    ctx.globalCompositeOperation = 'screen';
    for (const offset of offsets) {
      const x = -rear * scale;
      const y = offset * scale;
      ctx.drawImage(charging ? chargeJet : cruiseJet, x - width + 1, y - height / 2, width, height);
      AssetLab.halo(ctx, x, y, 13, charging ? '#ff7949' : '#5dd5ff', .66);
    }
    ctx.restore();
  }

  function barrier(g, x, y, radius, t) {
    g.save();
    g.globalCompositeOperation = 'screen';
    g.translate(x, y);
    g.rotate(t * .35);
    g.strokeStyle = '#7df6dd55';
    g.lineWidth = 1;
    for (let ring = 1; ring <= 2; ring++) {
      const r = radius * (.72 + ring * .22);
      g.beginPath();
      for (let i = 0; i <= 6; i++) {
        const a = i * Math.PI / 3;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath(); g.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      g.fillStyle = '#c8fff4';
      g.beginPath(); g.arc(Math.cos(a) * radius, Math.sin(a) * radius, 2.2, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }

  function drawPlayer(game) {
    const { player } = game;
    if (!player.hp) return;
    const flicker = game.combatTime < player.immuneUntil && Math.floor(game.combatTime * 21) % 2;
    ctx.save();
    if (flicker) ctx.globalAlpha = .44;
    RayFrame.draw(ctx, player.x + 5, player.y, scales.flight, player.lean);
    const flash = Math.max(0, (game.nextShot - game.combatTime - .063) / .062);
    if (game.phase === 'battle' && flash > 0) {
      ctx.save();
      ctx.translate(player.x + 5, player.y);
      ctx.rotate(player.lean);
      ctx.globalAlpha *= flash;
      ctx.globalCompositeOperation = 'screen';
      glow(76, 0, 26, '#6df5ffb0');
      line(70, 0, 90 + flash * 8, 0, '#d8ffff', 2);
      ctx.restore();
    }
    if (game.abilities.U.active) {
      const angle = game.combatTime * 2;
      glow(player.x, player.y, 81, '#5aece34b');
      circle(player.x, player.y, F.BARRIER_RADIUS, '#65f7da19', '#89f4f98f', 2);
      ctx.globalCompositeOperation = 'screen';
      picture('shield', player.x, player.y, 109, 92, angle);
      ctx.beginPath();
      ctx.arc(player.x, player.y, F.BARRIER_RADIUS + 5, angle, angle + 1.55);
      ctx.strokeStyle = cyan;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      barrier(ctx, player.x, player.y, F.BARRIER_RADIUS, game.combatTime);
    }
    ctx.restore();
    if (game.abilities.O.active) {
      for (const wing of F.wingPositions(player)) {
        // 让机鼻退到主翼后方，沿原射线接到发射点，边缘处收拢。
        const x = Math.max(21, wing.x - 51);
        glow(x, wing.y, 31, '#4ceacc60');
        line(player.x - 9, player.y, x + 3, wing.y, '#64e8d676');
        if (x + 26 < wing.x + 20) line(x + 26, wing.y, wing.x + 20, wing.y, '#80ffdf70');
        RayFrame.draw(ctx, x, wing.y, scales.wing, 0, 'wing');
      }
    }
  }

  function drawEnemy(game, enemy) {
    if (enemy.kind === 'boss') {
      const escaping = game.phase === 'bossEscape';
      const facing = escaping ? 0 : Math.PI;
      const tint = enemy.fleeing ? '#8ad7ff' : '#ff7654';
      glow(enemy.x, enemy.y, enemy.fleeing ? 145 : 106, `${tint}65`);
      if (escaping) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, game.dialogueAge * 2.4);
        glow(1234, 252, 133, '#78c7ff87');
        for (let ring = 0; ring < 3; ring++) {
          ctx.beginPath();
          ctx.ellipse(1234 - ring * 11, 252, 13 + ring * 12, 90 + ring * 13, -.12, 0, 2 * Math.PI);
          ctx.strokeStyle = ['#d9f7ffd6', '#74c8ffa8', '#6990ed72'][ring];
          ctx.lineWidth = 3 - ring * .6;
          ctx.stroke();
        }
        ctx.restore();
        const streak = ctx.createLinearGradient(enemy.x - 265, 0, enemy.x - 83, 0);
        streak.addColorStop(0, '#69d7ff00');
        streak.addColorStop(1, '#c9f1ff');
        for (const y of [-24, 0, 24]) line(enemy.x - 265, enemy.y + y, enemy.x - 83, enemy.y + y, streak, 3);
      }
      RayFrame.draw(ctx, enemy.x, enemy.y, scales.boss, facing, 'boss');
      if (enemy.fleeing) circle(enemy.x, enemy.y, 118 + Math.sin(game.dialogueAge * 16) * 5, '#55bdf421', '#9bddffb0', 2);
      if (enemy.flashUntil > game.combatTime) glow(enemy.x - 36, enemy.y, 78, '#ffddc29c');
      if (enemy.aim !== null) glow(enemy.x - 76, enemy.y, 55, '#ff6240bb');
      return;
    }
    const transport = enemy.kind === 'transport';
    const color = colors[enemy.kind];
    ctx.save();
    if (transport) {
      if (enemy.fleeing) {
        const exhaust = ctx.createLinearGradient(enemy.x - 79, 0, enemy.x - 28, 0);
        exhaust.addColorStop(0, '#ffa64300');
        exhaust.addColorStop(1, '#ffe19ac0');
        const tail = enemy.x - 32;
        for (const offset of [-13, 0, 13]) {
          const length = offset ? 31 : 47;
          line(tail - length, enemy.y + offset, tail, enemy.y + offset, exhaust, offset ? 1.75 : 3);
        }
      }
      glow(enemy.x, enemy.y, 78, '#dc9d3680');
      circle(enemy.x, enemy.y, 48, null, '#ffe19a90');
      RayFrame.draw(ctx, enemy.x, enemy.y, scales.transport, 0, 'transport');
      const angle = enemy.age * 1.25;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const start = angle + i * Math.PI / 4;
        ctx.moveTo(enemy.x + 40 * Math.cos(start), enemy.y + 40 * Math.sin(start));
        ctx.arc(enemy.x, enemy.y, 40, start, start + .36);
      }
      ctx.strokeStyle = '#ffe8a7c4';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else {
      const charging = enemy.chargeAngle !== null;
      const heading = enemy.chargeAngle ?? Math.PI;
      glow(enemy.x, enemy.y, charging ? 86 : 62, charging ? '#ff593b9a' : `${color}4a`);
      drawDrives(enemy, heading, charging);
      RayFrame.draw(ctx, enemy.x, enemy.y, scales[enemy.kind], heading, enemy.kind);
      if (enemy.kind === 'cyclone') {
        AssetLab.halo(ctx, enemy.x, enemy.y, 16, '#fd71ed', .45 + .3 * Math.sin(enemy.age * 7));
      }
    }
    if (enemy.flashUntil > game.combatTime) {
      glow(enemy.x, enemy.y, 52, '#e9ffffb8');
    }
    ctx.restore();
  }

  return { ready, drawEnemy, drawPlayer };
}
