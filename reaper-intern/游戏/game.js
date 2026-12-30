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
  text('跟随名单上的人。看清他身旁还有谁。',363,558,22,skin.light);
  mainButtons(130,617);
}
function inCase(){return screenMode==='play'&&night&&!night.end;}
function wantsPlan(){return mapPinned;}
function smallButton(x,y,w,label,fn,enabled=true,active=false){
  const hover=enabled&&hit(x,y,w,47,fn);
  const color=active?mint:hover?ivory:enabled?brass:'#858395';
  box(x,y,w,47,active?'#1c484d':hover?'#44324e':'#11172aeb',color,10,1.25);
  text(label,x+w/2,y+24,19,color,'center',family,600,w-12);
}
const labelLayout=new Map();
let touchDevice=matchMedia('(pointer:coarse)').matches;
function setBook(){
  panel=panel==='book'?null:'book';pointerAction=null;notePage=0;placeItem=null;if(panel)releaseLook();else resumeLook();snd('tap');
}
function toggleMap(){
  mapPinned=!mapPinned;planView=mapPinned;pointerAction=null;focusItem=null;placeItem=null;if(mapPinned)releaseLook();else resumeLook();snd('turn');
}
function forwardClock(){
  speed=speed===3?6:speed===6?12:speed===12?1:3;
  night.playing=true;
}
function dayGate(){
  if(night.day!==1||night.end)return;
  if(!notes.sites.some(entry=>entry.target)||!notes.checked.length){logEvent('走近目标，再点击一件道具查验时段。',brass);return;}
  panel='tomorrow';pointerAction=null;releaseLook();
}
function key(code){
  if(code==='Space'&&!night.end){panel=null;toggleMap();return;}
  if(code==='KeyB'||code==='Tab'){setBook();return;}
  if(panel){
    if(panel==='tomorrow'&&code==='Enter')nextDay();
    return;
  }
  if(code==='KeyZ'){rewind();return;}
  if(night.end)return;
  if(code==='KeyX')toggleTime();
  if(code==='KeyV')setCursorMode();
  if(code==='KeyT')forwardClock();
  if(code==='KeyN')dayGate();
  if(code==='KeyL')lightLantern();
  if(code==='KeyF')faceTarget();
  if(code==='KeyH'){tipOpen=!tipOpen;night.helped=true;}
  if(code==='KeyE'&&!planView){
    if(useNearest())return;
    const o=pick({x:720,y:405})||focusItem;
    if(o)inspectCard(o);
  }
  if(night.day===1){
    if(code==='BracketRight')seek(night.time+10);
    if(code==='BracketLeft')seek(night.time-10);
  }
}
function faceTarget(){
  const p=night.people.find(m=>m.target&&!m.dead),g=cameraState.guide;
  if(!p)return;
  if(night.day===2&&!visibleResident(p)){logEvent('视野内没有目标，可查手账确认上次目击地点',brass);return;}
  cameraState.angle=Math.atan2(p.x-g.x,g.z-p.z);cameraState.pitch=-.095;
}
function moveGuide(dx,dz){
  const g=cameraState.guide,x=g.x,z=g.z;
  if(walkable(x+dx,z))g.x+=dx;
  if(walkable(g.x,z+dz))g.z+=dz;
  const before=floor(g.step/1.72);
  g.step+=hypot(g.x-x,g.z-z);
  if(floor(g.step/1.72)>before)snd('stride');
}
function locomotion(dt){
  const g=cameraState.guide;
  let a=Number(holding('KeyD'))-Number(holding('KeyA'));
  let b=Number(holding('KeyW'))-Number(holding('KeyS'));
  if(pointerAction?.stick){a=pointerAction.vx;b=-pointerAction.vy;}
  if(!planView){
    cameraState.angle+=dt*1.78*(Number(holding('ArrowRight'))-Number(holding('ArrowLeft')));
    cameraState.pitch=limit(cameraState.pitch+dt*1.24*(Number(holding('ArrowUp'))-Number(holding('ArrowDown'))),-1.27,1.21);
  }
  if(a||b){
    transit=null;
    const k=walkSpeed*(holding('ShiftLeft','ShiftRight')?sprintFactor:1)*dt/max(1,hypot(a,b));
    const angle=planView?0:cameraState.angle;
    moveGuide(k*(a*cos(angle)+b*sin(angle)),k*(a*sin(angle)-b*cos(angle)));
  }else if(transit){
    let remaining=dt*walkSpeed*(holding('ShiftLeft','ShiftRight')?sprintFactor:1);
    while(remaining>0&&transit.length){
      const dest=transit[0],length=distance(g,dest);
      if(length<.0001){transit.shift();continue;}
      const amount=min(length,remaining),dx=dest.x-g.x,dz=dest.z-g.z;
      cameraState.angle=Math.atan2(dx,-dz);
      const old=g.step;
      moveGuide(dx*amount/length,dz*amount/length);
      if(g.step-old<amount-.0001){transit=null;logEvent('前方有障碍，请步行回到街口。',brass);return;}
      remaining-=amount;
    }
    if(!transit.length){transit=null;cameraState.pitch=-.19;}
  }
}
function update(dt){
  if(panel||placeItem)return;
  if(cameraState.ride){const trip=cameraState.ride;trip.elapsed+=dt;if(trip.elapsed>=1.45){cameraState.ride=null;enterSuite(trip.to,trip.position);snd('chime');}return;}
  if(night.day===1&&night.end){night.end-=dt;if(night.end<=0)resolve();return;}
  if(!pointerAction)planView=wantsPlan();
  if(!night.end)locomotion(dt);
  if(night.day===1){
    if(night.playing){
      syncObservation(night.time+dt*speed,dt*speed);
      if(night.time>=dayLength){night.playing=false;logEvent('观察结束 · 可以拖回时间，或按 N 进入第二天',brass);}
    }
    observe();return;
  }
  if(!night.playing||pointerAction?.o)return;
  night.acc+=dt*speed;
  while(night.acc>=1/120&&night.playing&&screenMode==='play'){
    simulate(1/120);night.acc-=1/120;
  }
}
function dragPreview(o){
  const a=pointerAction;
  return a?.o===o&&a.moving&&night.day===2?a.point:null;
}
function objHeight(o){
  return {spool:1.53,peel:.58,cart:2.1,cat:1.38,fish:.42,pumpkin:1.4,record:2.05,powder:1.37,barrier:1.04,cord:1.2,spring:.91,bell:5.52}[o.kind];
}
function pick(pos){
  if(planView||panel||!inCase())return null;
  let best=Infinity,chosen=null;
  for(const [o,pt] of labelLayout){
    if(o.tag){
      if(distance(o,cameraState.guide)>3.5)continue;
      if(abs(pt.x-pos.x)<pt.w/2+5&&abs(pt.y-pos.y)<22)return o;
      const mark=project(o,1.45),offset=hypot(mark.x-pos.x,mark.y-pos.y);
      if(mark.visible&&offset<65&&offset<best){chosen=o;best=offset;}
      continue;
    }
    if(!o.kind||!withinReach(o))continue;
    const center=project(o,o.kind==='bell'?4.43:objHeight(o)*.51);
    const dist=hypot(pos.x-center.x,pos.y-center.y);
    if(abs(pt.x-pos.x)<pt.w/2+4&&abs(pt.y-pos.y)<17)return o;
    if(center.visible&&dist<best&&dist<limit(360/distance(o,cameraState.guide),25,74)){
      chosen=o;best=dist;
    }
  }
  return chosen;
}
function seekPointer(){seek(round((cursor.x-224)/948*dayLength));}
function down(e){
  if(!inCase()||pointerAction||panel)return;
  if(placeItem){const point=floorPoint(cursor);if(canPlace(placeItem,point)){const o=placeItem;placeItem=null;interact(o,point);resumeLook();}else logEvent('请选择广场里的空地，右键取消',brass);return;}
  if(night.day===2&&inside(215,676,966,47)){
    if(night.actions){logEvent('干预已开始，使用 T 加速观察后续',brass);return;}
    const t=limit(round((cursor.x-224)/948*dayLength),0,dayLength-1);
    if(t<night.time){logEvent('现世只能向后等待',brass);return;}
    syncObservation(t);night.acc=0;night.playing=false;logEvent(`等到了 ${timeLabel(t)}`,mint);return;
  }
  if(night.day===1&&inside(215,676,966,47)){
    pointerAction={id:e.pointerId,timeline:true};seekPointer();return;
  }
  if(cursor.y<84||cursor.y>731)return;
  if(planView){
    const p=atlasWorld(cursor);
    if(roomAt(cameraState.guide))logEvent('从出口回街道后可以导航',brass);else if(inPatrol(p.x,p.z))navigateTo(districtAt(p));else logEvent('雾区属于其他辖区',brass);
    return;
  }
  const o=e.button===0?pick(looking()?{x:720,y:405}:cursor):null;
  if(o?.tag){useSuite(o);return;}
  if(looking()){if(o)inspectCard(o);return;}
  if(!o&&e.pointerType==='mouse'&&!freeCursor)resumeLook();
  const stick=!o&&e.pointerType==='touch'&&cursor.x<360&&cursor.y>336;
  pointerAction={id:e.pointerId,start:cursor,o,moving:false,stick,vx:0,vy:0,point:null,angle:cameraState.angle,pitch:cameraState.pitch};
  tipOpen=false;
}
function drag(e){
  const a=pointerAction;
  if(!a||a.id!==e.pointerId)return;
  if(a.timeline){seekPointer();return;}
  const dx=cursor.x-a.start.x,dy=cursor.y-a.start.y;
  if(a.stick){a.vx=limit(dx/56,-1,1);a.vy=limit(dy/56,-1,1);return;}
  if(!a.moving&&hypot(dx,dy)<5)return;
  a.moving=true;
  if(a.o&&night.day===2&&movable(a.o)&&available(a.o)){
    a.point=floorPoint(cursor);
    if(a.point){
      const d=propSite(a.o);
      for(const other of night.items){
        if(other.home!==d.i||other===a.o||other.spent)continue;
        if(abs(other.x-a.point.x)<.23)a.point.x=other.x;
        if(abs(other.z-a.point.z)<.23)a.point.z=other.z;
      }
    }
  }else if(e.pointerType==='touch'){
    cameraState.angle=a.angle+dx*.0047;
    cameraState.pitch=limit(a.pitch-dy*.0039,-1.27,1.21);
  }
}
function up(e,type){
  const a=pointerAction;
  if(!a||a.id!==e.pointerId)return;
  pointerAction=null;
  if(type!=='pointerup'||!inCase()||a.timeline||a.stick)return;
  if(a.o){
    if(a.moving&&!a.point)return;
    if(a.moving)interact(a.o,a.point);else inspectCard(a.o);
  }else if(!a.moving){
    focusItem=null;
    if(e.pointerType==='touch'){
      const target=floorPoint(coords(e));
      if(target&&distance(cameraState.guide,target)<32)transit=[target];
    }
  }
}
function zoom(delta){
  if(!planView&&!panel&&inCase())cameraState.pitch=limit(cameraState.pitch-delta*.00085,-1.27,1.21);
}
function circle3(o,r,color,fill,thickness=1.8){
  c.beginPath();
  for(let j=0;j<=40;j++){
    const a=TAU*j/40;
    const p=project({x:o.x+cos(a)*r,z:o.z+sin(a)*r},.045);
    if(!p.visible)return;
    if(j===0)c.moveTo(p.x,p.y);else c.lineTo(p.x,p.y);
  }
  if(fill){c.fillStyle=fill;c.fill();}
  c.strokeStyle=color;c.lineWidth=thickness;c.stroke();
}
function line3(a,b,color){
  const p=project(a,.082),q=project(b,.082);
  if(!p.visible||!q.visible)return;
  c.save();c.setLineDash([8,7]);c.lineDashOffset=-night.time*28;
  segment(p.x,p.y,q.x,q.y,color,2.6);c.restore();
  local(q.x,q.y,()=>path('M0 0L-14 -6L-12 0L-14 6Z',color),1,1,Math.atan2(q.y-p.y,q.x-p.x));
}
function labelPositions(){
  labelLayout.clear();
  const g=cameraState.guide,occupied=[{x:156,y:171,w:287,h:167}];
  function place(o,point,h,label){
    if(distance(g,point)>26||!sight(g,point))return;
    const pt=project(point,h);
    if(!pt.visible||pt.x<12||pt.x>1428||pt.y<75||pt.y>722)return;
    const w=label.length*17+22;
    const x=limit(pt.x,w/2+10,1430-w/2),y=limit(pt.y-24,108,650);
    for(const dy of [0,-35,35,-70,70,-105,105]){
      if(y+dy<95||y+dy>663||occupied.some(r=>abs(x-r.x)<(r.w+w)/2+5&&abs(y+dy-r.y)<(r.h+29)/2+3))continue;
      const loc={x,y:y+dy,w,h:29,label};
      labelLayout.set(o,loc);occupied.push(loc);
      if(dy||abs(pt.y-y)>32)segment(x,y+dy,pt.x,pt.y,'#ffebbfc0',1.5);
      return;
    }
  }
  for(const s of suiteOptions())place(s,s,1.45,(distance(s,g)<=3.5?'E · ':'')+s.label);
  for(const p of night.people)if(!p.dead&&!p.civilian)place(p,p,2.55,(p.target?'◆ ':'')+p.name+(p.carrier?' · '+(collecting(p)?'收件中':p.load):p.music?' ♪':''));
  for(const o of night.items){
    if(o.spent||o.kind==='pumpkin'||(o.kind==='spool'&&o.on))continue;
    const anchor=dragPreview(o)||o;
    place(o,anchor,objHeight(o),o.timer?`${o.timer.toFixed(1)}s`:goods[o.kind].label);
  }
}
function worldUi(){
  const g=cameraState.guide;
  for(const lamp of lampPoints){
    if(distance(g,lamp)>32||!sight(g,lamp))continue;
    const p=project(lamp,3.57);
    if(p.visible)glow(p.x,p.y,74,72,'#ffa93754');
  }
  labelPositions();
  const hover=pick(cursor);
  for(const [o,pt] of labelLayout){
    const chosen=o===hover||o===focusItem;
    let color=o.kind?goods[o.kind].color:o.target?redInk:mint;
    if(o.kind){
      const at=dragPreview(o)||o;
      if(at!==o&&!canPlace(o,at))color=redInk;
      if(!withinReach(o))color=dim;
      if(movable(o))circle3(at,.78,color,chosen?color+'2f':null,chosen?3:1.5);
      if(o.kind==='bell')circle3(o,bellRadius,brass,'#ffc86433');
      if(o.kind==='powder'&&(chosen||o.timer||at!==o))circle3(at,blastRadius,o.timer?redInk:brass,'#eb724537');
      if(o.kind==='fish'&&at!==o){
        const cat=item('cat',o.home),cart=item('cart',o.home);
        line3(cat,at,brass);
        const d=distance(at,cat)||1,dx=(at.x-cat.x)/d,dz=(at.z-cat.z)/d;
        const near=(cart.x-cat.x)*dx+(cart.z-cat.z)*dz;
        if(!cart.spent&&near>0&&near<d+.6&&hypot(cat.x+near*dx-cart.x,cat.z+near*dz-cart.z)<.96){
          line3(cart,{x:cart.x+dx*14,z:cart.z+dz*14},'#ff9f69');
        }
      }
      if(o.kind==='spring')line3(at,{x:at.x,z:at.z+1.83*o.flip},mint);
      if(o.kind==='spool')line3(at,{x:at.x+2,z:at.z},'#8fe2ff');
      if(o.kind==='cord')line3(o,item('bell',o.home),brass);
    }
    box(pt.x-pt.w/2,pt.y-15,pt.w,30,chosen?color:o.target?'#90283d':'#102238ed',color,o.kind?6:15,1.4);
    text(pt.label,pt.x,pt.y+1,17,chosen?coal:o.target?ivory:color,'center',family,700);
  }
  if(night.light?.until>night.time)circle3(night.light,lampRadius,mint,'#75ffe94d');
  for(const e of night.effects){
    const t=night.time-e.at,pt=project(e,.85);
    if(!pt.visible)continue;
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
        for(let j=0;j<28;j++)star(pt.x+cos(j*2.4)*t*74*r,pt.y+sin(j*2.4)*t*64*r-69*sin(4.6*t),4+(j%3)*3,j%2?ivory:e.color);
      });
    }
  }
}
function header(){
  const first=night.day===1;
  box(0,0,W,93,vgrad(0,93,'#081522ff','#0a152de9','#0d173000'));
  plate(22,17,256,56,'#0d182cec',first?mint:brass);
  text(first?(level===0?'第一天  ·  见习执勤':'第一天  ·  冥界观察'):'第二天  ·  现世执行',150,46,24,first?mint:brass,'center',art);
  text(timeLabel(night.time),335,45,31,ivory,'center',roman,700);
  text(night.playing?`${speed}×`:'暂停',410,46,17,mint);
  text(`${stageNo(level)}   ${levels[level].name}    /    ${locationName(cameraState.guide)}`,486,46,22,ivory,'left',family,600,455);
  smallButton(977,21,117,'手账  B',setBook,true,panel==='book');
  smallButton(1106,21,132,'地图 空格',toggleMap,true,planView);
}
function timeRail(){
  box(0,673,W,137,vgrad(673,137,'#091528cb','#0b152aff','#090f1fff'));
  const first=night.day===1;
  text(first?'拖动时间回看':night.actions?'今日进度':'点击等待至…',114,701,18,first?mint:brass);
  const x=224+948*min(1,night.time/dayLength);
  segment(224,697,1172,697,'#878ba4',3);segment(224,697,x,697,first?mint:brass,4);
  for(let j=0;j<=floor(dayLength/60);j++){
    const u=224+j*60*948/dayLength;
    segment(u,692,u,702,ivory,1.3);
    if(j%2===0)text(timeLabel(j*60),u,717,14,dim);
  }
  if(focusItem){
    for(const [a,b] of windows(focusItem))
    segment(224+a*948/dayLength,688,224+b*948/dayLength,688,brass,4);
  }
  diamond(x,697,8,ivory,coal,1.6);
  text(level===0?`已干预 ${night.actions} 次`:first?`已查验 ${notes.checked.length} 件`:`干预 ${night.actions} / ${levels[level].par} 次`,1306,701,17,ivory);
  smallButton(25,743,156,night.playing?'停时  X':'开始  X',toggleTime,true,night.playing);
  smallButton(193,743,115,`${speed}×  T`,forwardClock);
  smallButton(320,743,159,first&&!historyStack.length?'回看 10 分':'撤回  Z',rewind,first||historyStack.length>0);
  smallButton(491,743,128,'朝向目标 F',faceTarget);
  smallButton(631,743,106,'重开 R',restartDay);
  smallButton(749,743,118,'提示 H',()=>key('KeyH'),true,tipOpen);
  if(first)smallButton(879,743,181,'进入第二天 N',dayGate,true,notes.checked.length>0&&notes.sites.some(entry=>entry.target));
  else smallButton(879,743,181,night.light?'提灯已用':'点灯  L',lightLantern,!night.light);
  text(touchDevice?'左侧滑动走路 · 拖空地转向':'鼠标转头 · Shift 跑 · V 切换光标',1242,768,16,dim,'center',family,400,340);
}
function visibleResident(p){return distance(p,cameraState.guide)<=26&&sight(cameraState.guide,p);}
function fieldHud(){
  const l=levels[level],first=night.day===1;
  const target=night.people.find(p=>p.target&&!p.dead);
  const me=cameraState.guide;
  const bottom=149+l.targets*44;
  plate(23,93,268,bottom-68,'#0e192dea','#bc9b6b');
  text('死亡名单',43,122,23,brass,'left',art);
  for(let i=0;i<l.targets;i++){
    const p=night.people[i],y=160+44*i;
    text((p.dead?'✓ ':'◆ ')+p.name,43,y,19,p.dead?mint:redInk,'left',family,700);
    text(p.dead?'已死':`${roomAt(p)!==roomAt(me)?locationName(onChart(p))+' · ':first||visibleResident(p)?floor(distance(p,me))+' m · ':''}${p.role}`,270,y,16,ivory,'right');
  }
  text(first?`目击 ${notes.sites.length} 条`:'保护全部路人',42,bottom-2,16,mint,'left');
  if(target&&roomAt(target)===roomAt(me)&&(first||visibleResident(target))){
    const a=Math.atan2(target.x-me.x,me.z-target.z)-cameraState.angle;
    const pt=labelLayout.get(target);
    if(!pt){
      const where=Math.atan2(sin(a),cos(a));
      const x=where<0?46:1394;
      local(x,346,()=>path('M0 -15L10 12L0 7L-10 12Z',redInk,coal,2),1,1,a);
      text(target.name,x,380,18,ivory);
    }else if(first){
      box(313,97,416,40,'#0b192bd9',null,8);
      text(`${target.name}  ·  ${target.activity}   /   ${locationName(target)}`,330,118,18,ivory,'left',family,500,380);
    }
  }
  drawRegalia(me.step);
  const selected=pointerAction?.o||placeItem||(focusItem&&!focusItem.spent&&withinReach(focusItem)?focusItem:null);
  const last=night.messages.filter(v=>clock-v.stamp<5.2).slice(0,2);
  for(let i=0;i<last.length;i++){
    const {message,color}=last[i];
    box(231,527-i*36,27+message.length*17,32,'#0e1b2eeb',null,6);
    text(message,244,543-i*36,17,color,'left');
  }
  const card=level===0?'按 E 进门、乘梯或查看灵界道具。拖动时间轴观察；第一天可直接完成名单。':first?'左键查验物件，右键关闭。留意推车的收件时段，按 B 查看目击记录。':'首次干预前可点时间轴等待。留意附近行人，Z 可撤回上次干预。';
  const condition=selected?(first?'查验':available(selected)?'可干预':'时段外'):'';
  const roomKey=roomAt(me)?.key;
  const relay=level===0&&relays[roomKey];
  const title=relay?`${rooms[roomKey].title}　·　已干预 ${night.relays[roomKey].length} / 3　·　${relay.map(s=>s.name).join(' → ')}`:selected?`${goods[selected.kind].label}  ·  ${condition}    ${windowText(selected)}`:briefings[level];
  const body=tipOpen?l.hint:selected?goods[selected.kind].hint:card;
  plate(211,577,871,83,'#0c1a2de9',selected?goods[selected.kind].color:'#af9266');
  text(title,234,602,20,brass,'left',family,600,836);
  text(body,234,635,18,ivory,'left',family,500,842);
  if(!touchDevice){ring(720,405,5,'#fff9dec9',1.5);ellipse(720,405,1.2,1.2,ivory);}
  else if(pointerAction?.stick){
    const {start,vx,vy}=pointerAction;ellipse(start.x,start.y,62,62,'#ffffff22',mint,1.5);ellipse(start.x+vx*39,start.y+vy*39,22,22,'#ffffff93');
  }
  if(placeItem){plate(441,170,558,45,'#13283bef',brass);text('左键选择 '+goods[placeItem.kind].label+' 的落点  ·  右键取消',720,193,20,brass);}

}
function draw(){
  if(planView)atlas();
  else{
    drawMarket();
    box(0,0,W,H,hgrad(0,W,'#17132e78','#13122b00','#13122b00','#13122b00','#17132e78'));
    worldUi();fieldHud();
  }
  header();timeRail();
  if(cameraState.ride){box(440,294,560,104,'#101c2fe9',brass,12);text('电梯运行中　·　'+(cameraState.ride.to==='studio'?'向上　3F':'向下　1F'),720,349,29,mint);}
  if(level===0&&!panel&&!planView){const next=suiteOptions().filter(o=>distance(o,cameraState.guide)<=3.5).sort((a,b)=>distance(a,cameraState.guide)-distance(b,cameraState.guide))[0];if(next)smallButton(515,476,410,'E　'+next.label,()=>useSuite(next));}
  if(panel){
    buttons=[];
    if(panel==='book')handBook();
    if(panel==='inspect')inspectionSheet();
    if(panel==='rite')ritualSheet();
    if(panel==='tomorrow'){
      box(0,0,W,H,'#071021c9');plate(325,202,790,380,'#142336',brass,18);
      text('封存第一天',720,276,46,ivory,'center',art);
      text(`你目击了 ${notes.sites.length} 条行踪，查验了 ${notes.checked.length} 件物品。`,720,352,23,mint);
      text('明早 06:00 重现今天的行程。手账保留，干预后行程会改变。',720,403,19,dim);
      button(402,473,270,62,'继续观察',()=>panel=null);
      button(723,473,305,62,'进入第二天  ↵',nextDay,true);
    }
  }
}
const game={init:initCase,update,key,draw,title:cover,down,up,drag,zoom,
  cancel(){pointerAction=null;},
  pointer(){if(!inCase()||panel)return 'default';if(pointerAction)return 'grabbing';return pick(cursor)||planView?'pointer':'crosshair';}
};
