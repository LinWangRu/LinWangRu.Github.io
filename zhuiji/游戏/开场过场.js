'use strict';

/* 开场过场：互动编年史 → 点火／加速／任务开始 → 战机竖直起飞 →
   镜头由竖直视角转为水平视角，落点对齐第一关玩家出生位置。
   纯 Canvas 2D 绘制，不改动 LevelOne 的规则与数值。 */
function createLaunchSequence(ctx, onCue = () => {}) {
  const W = 1280;
  const H = 720;
  const events = [
    ["186", "聚变远航", ["人类早已靠聚变、轨道船坞与休眠船", "在太阳系各行星间长期往来。"]],
    ["214", "天马航道", ["人类穿过天鹅座裂隙，点亮首条跨星系跃迁航道，", "沿线荒芜岩带被命名为「天马行星带」。"]],
    ["302", "联邦成立", ["跃迁门阵列沿航道铺开，十二座补给站相继建成，", "矿脉、船坞与殖民星连成一体，远星联邦成立。"]],
    ["331", "远征军组建", ["联邦组建远征军，守护外环航道与补给站，", "清剿秩序未稳时滋生的劫掠势力。"]],
    ["471", "裂隙震荡", ["裂隙震荡迫使航道改线，外环补给日渐稀疏，", "联邦收缩边境舰队，退役舰船被弃置于航道边缘。"]],
    ["553", "私掠者", ["失去护航的航线成了私掠者的猎场，", "零散船队靠捡残舰、改武器活下来，互相吞并。"]],
    ["628", "暗影崛起", ["其中最强的一支收编各路船队，自称为「暗影」。", "它不碰联邦主力，只截运输船、断补给，", "再往供电系统植入病毒，让整站断电后拆走设备。"]],
    ["631", "工厂失守", ["暗影占下人马3行星工厂，用产线成批造战机，", "外环殖民星的补给随之中断。"]],
    ["634", "雷影出击", ["远征军重启战备序列，雷影级截击机投入现役，", "只为守住还连着本土的外环补给线。", "边境航道进入非常时期。"]],
  ];
  const DUR = { ignition: .9, accelerate: .9, mission: .9, takeoff: 1.2, rotate: 2.6 };
  const T = { ignition: 0 };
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

  let reading = false, selected = -1, hover = -1, elapsed = 0, opened = 0;
  const seen = new Set();
  const panel = document.createElement('div');
  panel.className = 'overlay';
  panel.id = 'chronicle';
  panel.hidden = true;
  panel.setAttribute('role','group');
  panel.setAttribute('aria-label','天马行星带编年史');
  ctx.canvas.after(panel);
  const points = events.map((_,i) => [92 + i * 137, [313,256,219,262,343,367,312,236,196][i]]);
  const colors = ['#84e6f3','#80eada','#7ee6df','#7ccff9','#ffbd80','#ffac77','#ff887a','#ff9072','#ffda94'];
  function hit(id,label,x,y,width,height,activate) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label',label);
    button.style.cssText = `position:absolute;left:${100*x/W}%;top:${100*y/H}%;width:${100*width/W}%;height:${100*height/H}%;background:transparent;border:0;border-radius:6px;padding:0;touch-action:manipulation`;
    button.addEventListener('pointerenter',()=>hover=id);
    button.addEventListener('pointerleave',()=>hover=-1);
    button.addEventListener('click',()=>{if(reading){onCue('click');activate()}});
    panel.append(button);
    return button;
  }
  function choose(i) {
    selected = i;
    opened = elapsed;
    if(i>=0) seen.add(i);
    buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
    closeCard.hidden = i<0;
  }
  const buttons = events.map(([year,title],i)=>{
    const [x,y]=points[i];
    return hit(i,`${year} 年 · ${title}`,x-61,y-30,122,116,()=>choose(i));
  });
  const closeCard = hit(9,'收起档案',875,471,54,54,()=>choose(-1));
  const launchButton = hit(10,'点火出击',964,563,258,68,()=>{
    reading=false;
    panel.hidden=true;
    document.getElementById('flight-controls').hidden=false;
    time=0;
  });
  panel.addEventListener('keydown',e=>{
    const i=buttons.indexOf(e.target);
    if(e.key==='Escape' && selected>=0){buttons[selected].focus();choose(-1);e.preventDefault()}
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      const n=(Math.max(i,0)+(e.key==='ArrowRight'?1:-1)+events.length)%events.length;
      buttons[n].focus();buttons[n].click();
    }
  });
  function write(str,x,y,size,ink,weight=500,align='left',font='Noto Game') {
    ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=ink;
    ctx.font=`${weight} ${size}px "${font}", "Noto Game", sans-serif`;
    ctx.fillText(str,x,y);
  }
  function dot(x,y,r,color) {
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
  }
  function pathTo(i) {
    const [a,b]=points[i], [x,y]=points[i+1];
    const slope=j=>(points[Math.min(8,j+1)][1]-points[Math.max(0,j-1)][1])/(j===0||j===8?3:6);
    ctx.bezierCurveTo(a+46,b+slope(i),x-46,y-slope(i+1),x,y);
  }
  function drawArchive(reduced) {
    const t=reduced?0:elapsed;
    ctx.save();deepSpace(t*.3);
    ctx.fillStyle=Rgrad(427,236,480,'#1a699639','#05122100');ctx.fillRect(0,0,W,H);
    // The gas giant and its rings sit behind the final years of the route.
    ctx.save();ctx.translate(1007,48);ctx.rotate(-.26);
    ctx.strokeStyle='#dfbc8350';ctx.lineWidth=1;
    for(const r of [188,204,275,281,293]) ellipse(0,0,r,r*.22);
    dot(0,0,128,Rgrad(-72,-72,215,'#ffc784','#081322'));
    ctx.save();ctx.beginPath();ctx.arc(0,0,128,0,2*Math.PI);ctx.clip();
    for(let i=-130;i<130;i+=3){ctx.fillStyle=`rgba(32,27,38,${.12+.09*Math.sin(i*1.63)})`;ctx.fillRect(-132,i,264,2)}
    dot(21,17,131,Rgrad(-37,-84,180,'#603b3140','#061123fa'));ctx.restore();
    for(let r=206;r<275;r+=2){ctx.strokeStyle=`rgba(250,198,138,${.19+.13*Math.sin(r*1.62)})`;ctx.beginPath();ctx.ellipse(0,0,r,r*.22,0,0,Math.PI);ctx.stroke()}
    ctx.restore();
    write('远星联邦    /    远征军历史档案',58,49,16,'#86e3df',650);
    write('天马行星带编年史',55,106,47,'#f0f8ff',850);
    write('星纪元   186  —  634 年',59,157,18,'#a3bcce');
    const route=Hgrad(92,0,1190,0,[[0,'#7de4ff'],[.36,'#6be8db'],[.63,'#ff9970'],[.84,'#fa8370'],[1,'#ffdb8e']]);
    ctx.beginPath();ctx.moveTo(...points[0]);for(let i=0;i<8;i++)pathTo(i);
    ctx.strokeStyle=route;ctx.lineWidth=8;ctx.globalAlpha=.12;ctx.stroke();ctx.globalAlpha=1;ctx.lineWidth=2;ctx.stroke();
    ctx.setLineDash([4,78]);ctx.lineDashOffset=-t*36;ctx.strokeStyle='#ffffffde';ctx.lineWidth=3;ctx.stroke();ctx.setLineDash([]);
    points.forEach(([x,y],i)=>{
      const on=i===selected,hot=hover===i||buttons[i].matches(':focus-visible'),c=colors[i];
      const pulse=1+Math.sin(t*3-i*.6);
      dot(x,y,46,Rgrad(x,y,46,c+(on||hot?'86':'36'),c+'00'));
      ctx.strokeStyle=c;ctx.lineWidth=on?2:1;
      if(on||hot||(!seen.size&&!i))ellipse(x,y,21+pulse*2,21+pulse*2);
      dot(x,y,14,'#071525');ellipse(x,y,14,14);
      if(seen.has(i))dot(x,y,9,c);
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.fillStyle=seen.has(i)?'#0b3542':c;ctx.fillRect(-4,-4,8,8);ctx.restore();
      write(events[i][0],x,y+44,24,on||hot?c:'#f1f8ff',750,'center','Orbitron');
      write(events[i][1],x,y+72,17,seen.has(i)||hot?c:'#bdd1e3',550,'center');
    });
    const i=selected,accent=colors[i]||'#86e6e2';
    ctx.save();const p=reduced?1:Math.min(1,(elapsed-opened)/.24);ctx.translate(0,15*(1-p)**3);ctx.globalAlpha=.4+.6*p;
    ctx.fillStyle=Hgrad(58,0,930,0,[[0,'#122a40'],[1,'#0b192ce0']]);ctx.fillRect(58,476,866,186);
    ctx.fillStyle=accent;ctx.fillRect(58,476,4,186);ctx.fillRect(58,476,80,2);
    ctx.save();ctx.translate(80,495);ctx.scale(.69,.69);
    if(i<0||i===8)illustrateBriefing(2,accent);
    else if(i===6)illustrateBriefing(1,accent);
    else if(i===1||i===2)illustrateBriefing(0,accent);
    else {
      ctx.fillStyle='#081623';ctx.fillRect(0,0,448,216);ctx.strokeStyle=accent;ctx.lineWidth=2;
      ctx.translate(224,108);
      if(i===0){for(let k=0;k<3;k++)ellipse(0,0,116,32,k*Math.PI/3);dot(0,0,14,accent);dot(116,0,6,accent)}
      if(i===3||i===5){for(const j of [-1,1,0])RayFrame.draw(ctx,j? -54:65,j*57,j?.29:.46,i===3?-.08:Math.PI)}
      if(i===4){for(let k=0;k<7;k++)ellipse(0,0,140-k*15,76-k*8,-.23);ctx.fillStyle='#081623';ctx.fillRect(-18,-105,36,210);ctx.beginPath();ctx.moveTo(20,-102);for(const v of [[-28,-18],[12,-24],[-16,99]])ctx.lineTo(...v);ctx.stroke()}
      if(i===7){for(let j=-1;j<=1;j++){ctx.strokeRect(j*92-31,-54,62,108);for(let k=-2;k<=2;k++)segment(j*92-20,k*16,j*92+20,k*16)}ellipse(0,0,176,35,-.27)}
    }
    ctx.restore();
    if(i<0){write('沿航道回望 448 年',416,527,28,accent,750);write('点击曲线上的年份，查看这段历史。',416,582,21,'#f3f8ff');write('可自由回看，或直接点火出击。',416,619,18,'#b6cfdf')}
    else {
      const [year,title,lines]=events[i];write(`${year} 年   /   ${title}`,414,514,25,accent,750);
      write('×',902,498,26,hover===9?'white':'#a5bacd',500,'center');
      lines.forEach((line,j)=>write(line,414,560+(3-lines.length)*16+j*34,19,'#edf4fc'));
    }
    ctx.restore();
    write(`已读档案    ${String(seen.size).padStart(2,'0')}  /  09`,964,503,18,'#c4d5e6',600);
    points.forEach((_,j)=>{ctx.fillStyle=seen.has(j)?colors[j]:'#33475b';ctx.fillRect(964+j*29,531,25,4)});
    ctx.fillStyle=hover===10?'#c4fff7':'#84e5da';ctx.fillRect(964,563,258,68);
    write('点火出击    →',1093,596,24,'#08212c',800,'center');
    write('←  →   切换年份',1093,656,15,'#a4bcce',500,'center');ctx.restore();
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
    if (reading) drawArchive(reducedMotion);
    else if (t < T.accelerate) drawPrompt(t, T.ignition, DUR.ignition, '点火', 'IGNITION');
    else if (t < T.mission) drawPrompt(t, T.accelerate, DUR.accelerate, '加速', 'ACCELERATION');
    else if (t < T.takeoff) drawPrompt(t, T.mission, DUR.mission, '任务开始', 'MISSION START');
    else if (t < T.rotate) drawTakeoff(t);
    else drawRotate(t, drawHorizontalBackground);
  }

  function tick(dt) {
    if (!active) return;
    if (reading) { elapsed += dt; return; }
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
    reading = true;
    elapsed = 0;
    hover = -1;
    seen.clear();
    choose(-1);
    panel.hidden = false;
    document.getElementById('flight-controls').hidden = true;
    buttons[0].focus({preventScroll:true});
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
      if (!reading) return '';
      if (selected < 0) return '天马行星带编年史。请选择年份，或点火出击。';
      const [year,title,lines] = events[selected];
      return `${year} 年，${title}。${lines.join('')}`;
    },
    phases: T,
  };
}
