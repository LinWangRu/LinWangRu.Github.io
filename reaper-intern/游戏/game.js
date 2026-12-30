'use strict';
const redInk='#ff7e7e';
function cover(visible){
  tower(true);reaper(1003,446,1.13);
  box(0,0,787,H,hgrad(0,787,'#0c1326fc','#121b31eb','#0b102300'));
  if(!visible)return;
  ornament(359,163,455);
  text('T H E    L A S T    B E L L',359,207,21,brass,'center',roman);
  text('死神的',283,318,127,ivory,'center',art);
  text('实习期',439,456,139,vgrad(379,129,'#fffacc','#8ef9dd'),'center',art);
  text('拨弄夜市里的小物件，让意外只找上名单里的人。',363,558,22,skin.light);
  mainButtons(130,617);
}
function inCase(){return screenMode==='play'&&night&&!night.end;}
function wantsPlan(){return mapPinned||holding('ShiftLeft','ShiftRight');}
function update(dt){
  if(!pointerAction)planView=wantsPlan();
  const s=cameraState,guide=s.guide;
  const dx=Number(holding('KeyD','ArrowRight'))-Number(holding('KeyA','ArrowLeft'));
  const dz=Number(holding('KeyS','ArrowDown'))-Number(holding('KeyW','ArrowUp'));
  if(!planView&&!pointerAction)s.angle+=dt*1.56*(Number(holding('KeyE'))-Number(holding('KeyQ')));
  if(dx||dz){
    const angle=planView?0:s.angle;
    const a=dt*7.05/hypot(dx,dz);
    guide.goalX=limit(guide.x+a*(dx*cos(angle)+dz*sin(angle)),-10.3,10.3);
    guide.goalZ=limit(guide.z+a*(dz*cos(angle)-dx*sin(angle)),-5.5,5.5);
  }
  if(distance(guide,{x:guide.goalX,z:guide.goalZ})>.001){
    walkTo(guide,{x:guide.goalX,z:guide.goalZ},7.3,dt);
    if(!planView&&s.zoom>1.03){s.x=guide.x*.8;s.z=guide.z*.8;}
  }
  if(!night.playing||pointerAction?.o)return;
  night.acc+=dt;
  while(night.acc>=1/120&&night.playing&&screenMode==='play'){
    simulate(1/120);night.acc-=1/120;
  }
}
function key(code){
  if(code==='Space'||code==='Enter')toggleTime();
  if(code==='KeyZ')rewind();
  if(code==='KeyH')hint();
  if(code==='KeyF')resetCamera();
  if(code==='KeyL')lightLantern();
}
function resetCamera(){
  Object.assign(cameraState,{x:0,z:0,zoom:1,pitch:.78,angle:.20});
  snd('turn');
}
function hint(){
  tipOpen=!tipOpen;night.helped=true;snd('tap');
}
function objHeight(o){
  if(o.kind==='bell')return o.spent?1.41:5.2;
  return {spool:1.52,peel:.54,cart:2.17,cat:1.31,fish:.55,pumpkin:1.49,record:2.05,powder:1.37,barrier:1.04,cord:1.2,spring:.91}[o.kind];
}
function labelOf(o){
  const h=planView?0:objHeight(o);
  const p=project(o,h);return {x:p.x,y:p.y-(planView?(o.kind==='bell'?83:39):18)};
}
const labelLayout=new Map();
function layoutLabels(){
  labelLayout.clear();
  const occupied=[{x:120,y:159,w:205,h:96+levels[level].targets*34}];
  function place(o,anchor,w){
    if(anchor.x<-20||anchor.x>1460||anchor.y<-55||anchor.y>770)return;
    const x=limit(anchor.x,12+w/2,W-12-w/2),y=limit(anchor.y,107,660);
    const offsets=[[0,0],[0,-34],[0,34],[-w,0],[w,0],[0,-68],[0,68],[-w,-34],[w,-34]];
    for(const [dx,dy] of offsets){
      const px=x+dx,py=y+dy;
      if(px-w/2<0||px+w/2>W||py<88||py>665)continue;
      if(occupied.some(r=>abs(r.x-px)<(r.w+w)/2+5&&abs(r.y-py)<(r.h+28)/2+3))continue;
      occupied.push({x:px,y:py,w,h:28});
      labelLayout.set(o,{x:px,y:py});
      if(dx||dy)segment(px,py,anchor.x,anchor.y+9,'#fff1b89e',1.4);
      return;
    }
    labelLayout.set(o,{x,y});
  }
  for(const p of night.people){
    if(p.dead)continue;
    const pt=project(p,planView?0:2.44);
    place(p,{x:pt.x,y:pt.y-(planView?38:16)},(p.name.length+(p.music?2:0)+(p.target?2:0)+(inLight(p)?2:0))*17+11);
  }
  for(const o of night.items){
    if(o.spent||o.kind==='cat'||o.kind==='pumpkin'||(o.kind==='spool'&&o.on))continue;
    const moving=pointerAction?.o===o&&pointerAction.moving;
    place(o,labelOf(moving?{...o,...pointerAction.point}:o),goods[o.kind].label.length*17+25);
  }
}
function pick(pos){
  if(!inCase())return null;
  let best=Infinity,picked=null;
  for(const o of night.items){
    if(o.spent||o.kind==='pumpkin'||o.kind==='cat'||(o.kind==='spool'&&o.on))continue;
    const label=labelLayout.get(o)||labelOf(o),center=project(o,objHeight(o)*.53);
    const d=min(hypot(pos.x-center.x,pos.y-center.y),hypot(pos.x-label.x,pos.y-label.y)*1.15);
    if(d<best&&d<(planView?36:44)){picked=o;best=d;}
  }
  return picked;
}
function down(e){
  if(!inCase()||pointerAction||cursor.y>687||cursor.y<86)return;
  const o=e.button===0?pick(cursor):null;
  pointerAction={id:e.pointerId,o,start:cursor,point:floorPoint(cursor),moving:false,orbit:e.button===2,cam:{...cameraState}};
  focusItem=o;tipOpen=false;
}
function drag(e){
  const a=pointerAction;
  if(!a||a.id!==e.pointerId)return;
  const dx=cursor.x-a.start.x,dy=cursor.y-a.start.y;
  if(!a.moving&&hypot(dx,dy)<5)return;
  a.moving=true;
  const s=cameraState;
  if(a.o){
    if(!movable(a.o)){a.moving=false;return;}
    a.point=floorPoint(cursor);
    for(const obj of night.items){
      if(obj===a.o||obj.spent)continue;
      if(abs(obj.x-a.point.x)<.17)a.point.x=obj.x;
      if(abs(obj.z-a.point.z)<.17)a.point.z=obj.z;
    }
  }else if(planView){
    const p=floorPoint(cursor);s.guide.goalX=limit(p.x,-10.3,10.3);s.guide.goalZ=limit(p.z,-5.4,5.4);
  }else if(a.orbit){
    s.angle=a.cam.angle-dx*.005;s.pitch=limit(a.cam.pitch+dy*.004,.44,1.36);
  }else{
    const h=dx*.02/s.zoom,v=dy*.027/s.zoom;
    s.x=limit(a.cam.x-h*cos(s.angle)-v*sin(s.angle),-10,10);
    s.z=limit(a.cam.z-v*cos(s.angle)+h*sin(s.angle),-5.6,5.6);
  }
}
function up(e,type){
  const a=pointerAction;
  if(!a||a.id!==e.pointerId)return;
  pointerAction=null;
  if(type!=='pointerup'||!inCase())return;
  if(a.o){
    if(a.moving&&!canPlace(a.o,a.point)){snd('turn');logEvent('这里放不下，换个位置',redInk);return;}
    interact(a.o,a.moving?a.point:null);
  }else if(!a.moving&&!a.orbit){
    const p=floorPoint(coords(e)),g=cameraState.guide;
    g.goalX=limit(p.x,-10.3,10.3);g.goalZ=limit(p.z,-5.4,5.4);
  }
}
function zoom(delta){
  if(!inCase()||planView||pointerAction)return;
  cameraState.zoom=limit(cameraState.zoom*Math.exp(-delta*.0013),.87,2.45);
}
function circle3(o,r,color,fill,thickness=1.8){
  c.beginPath();
  for(let j=0;j<=40;j++){
    const a=TAU*j/40;
    const p=project({x:o.x+cos(a)*r,z:o.z+sin(a)*r},.032);
    if(j===0)c.moveTo(p.x,p.y);else c.lineTo(p.x,p.y);
  }
  if(fill){c.fillStyle=fill;c.fill();}
  c.strokeStyle=color;c.lineWidth=thickness;c.stroke();
}
function line3(a,b,color,arrows=true){
  const p=project(a,.081),q=project(b,.081);
  c.save();c.setLineDash([8,7]);c.lineDashOffset=-night.time*28;
  segment(p.x,p.y,q.x,q.y,color,2.6);c.restore();
  if(arrows)local(q.x,q.y,()=>path('M0 0L-14 -6L-12 0L-14 6Z',color),1,1,Math.atan2(q.y-p.y,q.x-p.x));
}
function preview(o){
  const target=pointerAction?.o===o&&pointerAction.moving?pointerAction.point:o;
  if(o.kind==='bell'&&!o.spent){
    circle3(o,bellRadius,brass+'cd','#f7a33e1c');
    if(planView)circle3(o,.92,brass+'ad',null);
  }
  if(o.kind==='powder'&&!o.spent&&(o.timer||planView||o===focusItem||o===pick(cursor))){
    circle3(target,blastRadius,o.timer?redInk:brass,o.timer?'#f7352766':'#ffcf6525');
  }
  if(o.kind==='record'&&o.on){
    const pt=project(o,1.7);text('♪',pt.x+32,pt.y+sin(clock*3)*7,32,'#ffdafa');
  }
  if(o.kind==='cord'&&!o.spent)line3(o,item('bell'),brass,false);
  if(o.kind==='spool'&&!o.on&&!o.spent)line3(target,{x:target.x+1.91,z:target.z},'#8fe2ff');
  if(o.kind==='spring'){
    const out={x:target.x,z:target.z+o.flip*1.4};line3(target,out,mint);
  }
  if(o.kind==='fish'&&(target!==o||item('cat').on)){
    const cat=item('cat');line3(cat,target,brass);
    const cart=item('cart');
    if(cart.spent)return;
    const d=distance(cat,target)||.001,dx=(target.x-cat.x)/d,dz=(target.z-cat.z)/d;
    const t=(cart.x-cat.x)*dx+(cart.z-cat.z)*dz;
    const miss=hypot(cat.x+t*dx-cart.x,cat.z+t*dz-cart.z);
    if(miss<.96&&t>0&&t<d+.65){
      let end={x:cart.x,z:cart.z};
      for(let j=0;j<240;j++){
        end.x+=dx*.1;end.z+=dz*.1;
        if(abs(end.x)>10.55||abs(end.z)>5.68)break;
        if(night.items.some(k=>['barrier','spring','powder','cord'].includes(k.kind)&&distance(k,end)<.81))break;
      }
      line3(cart,end,'#ffaf68');
    }
  }
}
function worldUi(){
  layoutLabels();
  const hover=pick(cursor);
  const light=night.light;
  const guide=cameraState.guide;
  if(light&&light.until>night.time){
    const remaining=light.until-night.time;
    circle3(light,lampRadius,mint,'#56ead635',2.6);
    circle3(light,lampRadius*remaining/lampDuration,'#adfbf990',null,1.5);
    const pt=project(light);
    glow(pt.x,pt.y,64,56,'#62ffdc84');
    text(`${remaining.toFixed(1)}s`,pt.x,pt.y+26,17,mint,'center',family,700);
  }else if(!light&&(planView||level===3||inside(838,747,125,47))){
    c.save();c.setLineDash([4,6]);
    circle3(guide,lampRadius,'#99ffe3bd','#56ead615');
    c.restore();
  }
  if(distance(guide,{x:guide.goalX,z:guide.goalZ})>.25){
    circle3({x:guide.goalX,z:guide.goalZ},.44,mint,'#66ffd638');
  }
  for(const o of night.items)preview(o);
  if(planView){
    night.people.forEach((p,i)=>{
      if(!p.dead&&!inLight(p))line3(p,destination(p,i),p.target?'#ff9095':mint);
    });
  }
  for(const o of night.items){
    if(o.spent||o.kind==='pumpkin'||o.kind==='cat'||(o.kind==='spool'&&o.on))continue;
    const chosen=o===hover||o===focusItem;
    const moving=pointerAction?.o===o&&pointerAction.moving;
    const pt=moving?pointerAction.point:o;
    const style=goods[o.kind],color=moving&&!canPlace(o,pt)?redInk:style.color;
    if(movable(o))circle3(pt,.795,color,moving?color+'49':null,chosen?3.4:1.6);
    const loc=labelLayout.get(o);if(!loc)continue;
    const label=o.timer?`${o.timer.toFixed(1)}s`:style.label+(o.on?' ♪':'');
    const w=label.length*17+22;
    box(loc.x-w/2,loc.y-14,w,28,chosen?color:'#16162bee',color,7,1.2);
    text(label,loc.x,loc.y+1,17,chosen?coal:color,'center',family,600);
  }
  for(const p of night.people){
    if(p.dead)continue;
    const pt=labelLayout.get(p);if(!pt)continue;
    const y=pt.y,color=p.target?'#ff606b':'#8defd6';
    const label=(p.target?'◆ ':'')+p.name+(p.music?' ♪':'')+(inLight(p)?' Ⅱ':'');
    const w=label.length*17+11;
    box(pt.x-w/2,y-14,w,28,p.target?'#921d37':'#133039ee',color,14,1.6);
    text(label,pt.x,y,17,p.target?ivory:color,'center',family,700);
    path(`M${pt.x-6} ${y+14}l6 6 6 -6Z`,color);
  }
  for(const e of night.effects){
    const t=night.time-e.at;
    const pt=project(e,.6);
    if(e.type==='soul'){
      const top=project(e,1.2+t*2.89);
      fade(1-sat((t-.84)/.7),()=>{
        glow(top.x,top.y,64,71,e.color+'c4');
        local(top.x,top.y,()=>{path('M-16 15V-5Q-16 -22 0 -22Q16 -22 16 -5V15L8 9L0 17L-9 9Z',ivory,e.color,2);for(let s of [-1,1])ellipse(s*6,-4,2,4,slate);});
      });
    }else if(t<.68){
      fade(1-t/.68,()=>{
        const r=e.type==='blast'?blastRadius:1.14;
        circle3(e,r*smooth(t/.58),e.color,e.color+'35',4);
        glow(pt.x,pt.y,r*49,r*43,e.color+'9a');
        for(let j=0;j<28;j++){
          const a=j*2.4;
          star(pt.x+cos(a)*t*74*r,pt.y+sin(a)*t*64*r-69*sin(4.6*t),4+(j%3)*3,j%2?ivory:e.color);
        }
      });
    }
  }
}
function smallButton(x,y,w,label,fn,enabled=true,active=false){
  const hover=enabled&&hit(x,y,w,47,fn);
  const color=active?mint:hover?ivory:enabled?brass:'#858395';
  box(x,y,w,47,active?'#1c484d':hover?'#44324e':'#11172aeb',color,10,1.25);
  text(label,x+w/2,y+24,19,color,'center',family,600,w-12);
}
function hud(){
  const l=levels[level],all=night.people.filter(p=>p.target);
  const lives=night.people.filter(p=>!p.dead&&!p.target).length;
  box(0,0,W,100,vgrad(0,100,'#0c1024f9','#0c1024b4','#10142500'));
  plate(22,20,252,67,'#12182ff2',brass);
  text(`${stageNo(level)}    ${l.name}`,148,55,30,skin.light,'center',art);
  text(l.story,301,49,21,ivory,'left',family,600,665);
  text(`${night.time.toFixed(1)} 秒`,1068,49,21,skin.light,'center',family,600);
  smallButton(1145,24,98,'提示  H',hint,true,tipOpen);
  const bottom=166+all.length*41;
  plate(22,102,197,bottom-81,'#0a1129eb','#ae8a5d');
  text('死亡名单',42,132,23,brass,'left',art);
  all.forEach((p,i)=>{
    const y=172+i*41;
    diamond(45,y,6,p.dead?mint:redInk);text(p.name,60,y,21,p.dead?mint:ivory,'left',family,600);
    text(p.dead?'已死':p.role,198,y,16,p.dead?mint:'#fdb6a6','right');
    if(p.dead)segment(56,y,107,y,mint,2);
  });
  text(`路人平安   ${lives} / ${night.people.length-l.targets}`,41,bottom-3,18,night.death?redInk:mint,'left');
  const last=night.messages.slice(0,3);
  last.forEach(({message,color},i)=>{
    const w=message.length*17+26;
    const y=659-i*36;
    fade(1-i*.18,()=>{box(27,y-16,w,32,'#10152beb',null,6);text(message,40,y,17,color,'left');});
  });
  if(planView){
    text('俯视全图',1322,124,25,mint,'center',art);
    text('虚线为行人去向',1322,154,16,ivory);
  }
  const selected=pointerAction?.o||pick(cursor)||(focusItem?.spent?null:focusItem);
  const baseTip=['拖鱼盘放猫','点击留声机开关','拖香蕉皮让人滑倒','点击发条车启动','三种起因可选','三种起因可选'][level];
  const lampTip='点击地面移动死神，按 L 点灯。圈内行人停步 3.2 秒，依然会受伤。每关一次。';
  let details=`拖动物品布置意外  ·  红名必须死亡，绿名必须平安  ·  ${baseTip}`;
  if(level===3&&!night.light)details=lampTip;
  if(selected)details=goods[selected.kind].hint;
  if(inside(838,747,125,47))details=lampTip;
  if(tipOpen)details=l.hint;
  box(0,687,W,123,vgrad(687,123,'#11152be8','#090e1ffd'));
  segment(0,687,W,687,'#c69965',1.25);
  text(details,36,716,20,tipOpen?skin.gold:ivory,'left',family,600,938);
  text(`干预 ${night.actions} 次   ·   三星 ${l.par} 次内且不用提示`,1400,716,18,skin.light,'right');
  smallButton(33,747,179,night.playing?'停住时间  空格':'时间流动  空格',toggleTime,true,night.playing);
  smallButton(224,747,136,'撤回  Z',rewind,historyStack.length>0);
  smallButton(372,747,125,'重来  R',()=>start(level));
  smallButton(509,747,166,mapPinned?'回到街市':'全图  Shift',()=>{mapPinned=!mapPinned;snd('turn');},true,planView);
  smallButton(687,747,137,'复位  F',resetCamera);
  smallButton(838,747,125,night.light?'已点灯':'点灯  L',lightLantern,!night.light);
  text('WASD 移动   ·   右拖旋转   ·   滚轮缩放   ·   左拖平移',1403,771,17,'#c6c7da','right',family,400,421);
}
function draw(){
  drawMarket();
  if(!planView){
    for(const loc of lampPoints){
      const pt=project(loc,2.55);
      glow(pt.x,pt.y,64,67,'#ffad3b50');glow(pt.x,pt.y,27,29,'#ffb73571');
    }
    const r=rng(584);
    for(let j=0;j<68;j++){
      const p=project({x:mod(r()*26+clock*.32,26)-13,z:r()*14-7},mod(r()*6+clock*.2,6));
      fade(.36+.34*sin(j+clock),()=>star(p.x,p.y,3+r()*3,'#fff3af'));
    }
    box(0,45,W,650,hgrad(0,W,'#0f102f72','#15122300','#15122300','#15122300','#1013316b'));
  }
  worldUi();
  if(night.shake>0){
    const dx=night.shake*13*sin(clock*128),dy=night.shake*12*cos(clock*135);
    stage3.style.marginLeft=`${dx}px`;stage3.style.marginTop=`${dy}px`;
  }else{stage3.style.marginLeft='';stage3.style.marginTop='';}
  hud();
}
const game={init:initCase,update,key,draw,title:cover,down,up,drag,zoom,
  cancel(){pointerAction=null;},
  pointer(){if(!inCase())return 'default';if(pointerAction)return 'grabbing';return pick(cursor)?'grab':'crosshair';}
};
