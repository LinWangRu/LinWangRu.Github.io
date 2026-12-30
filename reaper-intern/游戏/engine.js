'use strict';
const canvas = document.querySelector('canvas');
let c = canvas.getContext('2d', {alpha:true});
const {sin,cos,PI,min,max,abs,floor,hypot,round} = Math;
const {rng, mix, sat, smooth, TAU, mod} = AssetLab;
const W=1440, H=810, ivory='#fff6de', dim='#c1bed0';
const family='"Microsoft YaHei", "PingFang SC", sans-serif';
const art='Art, STKaiti, serif';
const roman='Georgia, "Times New Roman", serif';
const snd = AudioDesk.cue;
let screenMode='title', age=0, clock=0, level=0, outcome=null;
let lastPress=null;
let buttons=[], cursor={x:-1,y:-1}, shakes=0, flare=0;
const pressed=new Set(), touches=new Map(), motes=[];
const saveKey=document.title+'.lumi.v1';
let best=[];
try {const saved=JSON.parse(localStorage.getItem(saveKey)); if (Array.isArray(saved)&&saved.length<=1&&saved.every(v=>Number.isInteger(v)&&v>=1&&v<=3)) best=saved;} catch {}
const unlocked=()=>min(levels.length-1,best.length);
const sumStars=()=>best.reduce((a,b)=>a+b,0);
const stageNo=i=>String(i+1).padStart(2,'0');
function surface(w,h,draw,scale=1.5) {
  const previous=c;
  const image=AssetLab.cache(w,h,ctx=>{
    c=ctx; c.lineJoin='round'; c.lineCap='round';
    draw();
  },scale);
  c=previous;
  return image;
}
function local(x,y,draw,sx=1,sy=sx,rotation=0){
  c.save(); c.translate(x,y); c.rotate(rotation); c.scale(sx,sy); draw(); c.restore();
}
function twin(draw){for(const side of [-1,1]) local(0,0,()=>draw(side),side,1);}
function fade(alpha,draw){c.save(); c.globalAlpha*=sat(alpha); draw(); c.restore();}
const path=(shape,fill,stroke,width)=>AssetLab.paint(c,shape,fill,stroke,width);
const ink=(shape,stroke,width)=>AssetLab.line(c,shape,stroke,width);
const ellipse=(x,y,w,h,fill,stroke,width,angle)=>AssetLab.oval(c,x,y,w,h,fill,stroke,width,angle);
const vgrad=(y,length,...colors)=>AssetLab.V(c,y,length,...colors);
const hgrad=(x,length,...colors)=>AssetLab.H(c,x,length,...colors);
const glow=(x,y,rx,ry,color)=>AssetLab.bloom(c,x,y,rx,ry,color);
function box(x,y,w,h,fill,stroke,radius=0,weight=1){
  c.beginPath(); c.roundRect(x,y,w,h,radius);
  if(fill){c.fillStyle=fill;c.fill();}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke();}
}
function segment(x,y,u,v,color,width=1){
  c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.strokeStyle=color; c.lineWidth=width; c.stroke();
}
function ring(x,y,r,color,width=1,start=0,end=TAU){
  c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function diamond(x,y,r,fill,stroke,width){path(`M${x} ${y-r}l${r} ${r} -${r} ${r} -${r} -${r}Z`,fill,stroke,width);}
function star(x,y,r,color,ratio=.65){local(x,y,()=>path('M0 -10Q.9 -.9 10 0Q.9 .9 0 10Q-.9 .9 -10 0Q-.9 -.9 0 -10',color),r/10*ratio,r/10);}
function text(str,x,y,size,color=ivory,align='center',font=family,weight=500,maxWidth=1440){
  c.font=`${weight} ${size}px ${font}`;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(str,x,y,maxWidth);
}
function grain(w,h,seed,amount=.075){
  const pixels=AssetLab.field(round(w/2),round(h/2),seed,(x,y,n,r)=>{
    const val=r()<.51?255:0;return [val,val,val,r()*amount*255];
  });
  c.drawImage(pixels,0,0,w,h);
}
function burst(x,y,color,count=16,power=135,gravity=70){
  for(let i=0;i<count;i++){
    const a=Math.random()*TAU, speed=power*(.2+Math.random()), life=.32+Math.random()*.66;
    motes.push({x,y,vx:speed*cos(a),vy:speed*sin(a),color,gravity,life,max:life,size:2+Math.random()*6});
  }
}
function impact(x,y,color,strength=5){shakes=strength;flare=.14;burst(x,y,color,28,200);}
function drawMotes(dt){
  for(let i=motes.length-1;i>=0;i--){
    const p=motes[i];p.life-=dt;
    if(p.life<=0){motes.splice(i,1);continue;}
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.gravity*dt;
    const size=p.size*p.life/p.max;
    star(p.x,p.y,size,p.color);segment(p.x,p.y,p.x-p.vx*.03,p.y-p.vy*.03,p.color,size*.35);
  }
}
function inside(x,y,w,h,p=cursor){return p.x>=x&&p.y>=y&&p.x<x+w&&p.y<y+h;}
function hit(x,y,w,h,fn,hold){buttons.push({x,y,w,h,fn,hold});return inside(x,y,w,h);}
function at(p){return buttons.findLast(b=>inside(b.x,b.y,b.w,b.h,p)&&(!b.contains||b.contains(p)));}
function coords(e){
  const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  return r.width<r.height?{x:W*y,y:H*(1-x)}:{x:W*x,y:H*y};
}
function holding(...codes){return codes.some(k=>pressed.has(k)||[...touches.values()].includes(k));}
function switchTo(mode){
  game.cancel();screenMode=mode;age=0;buttons=[];pressed.clear();touches.clear();
  if(mode==='play')resumeLook();else releaseLook();
  AudioDesk.pause(mode==='pause');
}
function start(i){
  if(i!==0)return;
  if(screenMode==='title'||screenMode==='select'){switchTo('entry');snd('crystalIn');return;}
  level=0;motes.length=0;shakes=flare=0;outcome=null;game.init();switchTo('play');snd('open');
}
function finish(stars,title,detail,tip){
  if(screenMode!=='play')return;
  if(stars){best[level]=max(best[level]||0,stars);try{localStorage.setItem(saveKey,JSON.stringify(best));}catch{}}
  outcome={stars,title,detail,tip};switchTo('result');snd(stars?'win':'lose');
}
function advance(){
  if(screenMode==='title')start(best.length===levels.length?0:unlocked());
  else if(screenMode==='pause')switchTo('play');
  else if(screenMode==='result'&&age>.28){
    if(!outcome.stars)restartDay();
    else if(level+1<levels.length)start(level+1);
    else switchTo('ending');
  }else if(screenMode==='ending')switchTo('select');
}
function pauseGame(){if(screenMode==='play')switchTo('pause');else if(screenMode==='pause')switchTo('play');}
function boot(){
  canvas.addEventListener('pointermove',e=>{touchDevice=e.pointerType==='touch';const pt=coords(e);mouseView(e,pt);cursor=looking()?{x:720,y:405}:pt;game.drag(e);});
  canvas.addEventListener('pointerleave',()=>{cursor={x:-1,y:-1};});
  canvas.addEventListener('pointerdown',e=>{
    lastPress={...coords(e),when:performance.now()};e.preventDefault();touchDevice=e.pointerType==='touch';
    if(e.button===2){if(screenMode==='play')dismiss();return;}
    if(e.button!==0)return;
    if(!looking())canvas.setPointerCapture(e.pointerId);cursor=looking()?{x:720,y:405}:coords(e);
    const b=at(cursor);
    if(b){if(b.hold)touches.set(e.pointerId,b.hold);b.fn();}
    else game.down(e);
  });
  for(const type of ['pointerup','lostpointercapture','pointercancel']) canvas.addEventListener(type,e=>{
    game.up(e,type);touches.delete(e.pointerId);if(e.pointerType!=='mouse')cursor={x:-1,y:-1};
  });
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('wheel',e=>{e.preventDefault();game.zoom(e.deltaY);},{passive:false});
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(screenMode==='play'&&e.code==='Tab')e.preventDefault();
    if(['Space','ArrowUp','ArrowLeft','ArrowRight','ArrowDown'].includes(e.code))e.preventDefault();
    if(e.repeat||screenMode==='entry')return;
    if(screenMode==='play'&&panel==='dispatch'){if(['Enter','Space','Escape'].includes(e.code)){panel=null;resolve();}return;}
    pressed.add(e.code);
    if(e.code==='KeyZ'&&screenMode==='result'&&!outcome.stars&&historyStack.length)rewind();
    else if(e.code==='Escape'||e.code==='KeyP'){
      if(screenMode==='play'&&(panel||mapPinned||placeItem)){dismiss();return;}
      if(screenMode==='select'||screenMode==='ending')switchTo('title');else pauseGame();
    }else if(e.code==='KeyR'&&['play','pause','result'].includes(screenMode))restartDay();
    else if(e.code==='KeyM')cycleSound();
    else if(screenMode==='play')game.key(e.code);
    else if(e.code==='Enter'||e.code==='Space')advance();
  });
  window.addEventListener('keyup',e=>pressed.delete(e.code));
  const suspend=()=>{pressed.clear();touches.clear();if(screenMode==='play')pauseGame();};
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
  document.fonts.load('80px Art');
  let last=performance.now();
  function frame(now){
    const dt=min(.18,max(0,(now-last)/1000));last=now;
    if(screenMode!=='pause')clock+=dt;
    age+=dt;buttons=[];
    c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.lineJoin='round';c.lineCap='round';
    c.clearRect(0,0,W,H);
    if(screenMode==='entry')drawCrystalEntry();
    if(screenMode==='play')game.update(dt);
    if(['title','select','ending'].includes(screenMode)){
      game.title(screenMode==='title');
    }else if(screenMode!=='entry'){
      const active=screenMode==='play';
      c.save();
      if(shakes>0&&active)c.translate(shakes*sin(clock*147),shakes*cos(clock*163));
      game.draw(); drawMotes(active?dt:0); c.restore();
      if(flare>0)fade(flare,()=>box(0,0,W,H,ivory));
      if(active){shakes=max(0,shakes-dt*32);flare=max(0,flare-dt);}
    }
    if(!['title','play','entry'].includes(screenMode)){buttons=[];overlay();}
    if(!['title','entry','pause'].includes(screenMode))tools();
    if(freeCursor&&screenMode==='play'&&!touchDevice&&cursor.x>=0){
      local(cursor.x,cursor.y,()=>path('M0 0L0 17L4.2 12.5L8.4 18.8L11 17L7 10.6L14.1 10Z','#e6fff6','#28453e',1.2));
      const elapsed=lastPress?(performance.now()-lastPress.when)/420:1;if(elapsed<1)fade(1-elapsed,()=>ring(lastPress.x,lastPress.y,7+elapsed*14,mint,1.5));
    }
    canvas.style.cursor=freeCursor&&screenMode==='play'?'none':at(cursor)?'pointer':game.pointer();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

