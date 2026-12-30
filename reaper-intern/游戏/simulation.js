'use strict';
function bellWidth(){return level===3?2.95:1.83;}
const bellDepth=1.83;
const blastRadius=2.58, lampRadius=2.25, lampDuration=3.2;
let night, historyStack, focusItem, planView, pointerAction, mapPinned;
let cameraState, notes, panel, speed, selectedTime, transit, notePage;
function item(kind,home=homeIds[level]){return night.items.find(o=>o.kind===kind&&o.home===home);}
function initCase(){
  dayLength=level===0?1050:840;createCity();setPermitRails();if(level===0)buildSuites();
  notes={sites:[],observed:[],checked:[]};
  prepareDay(1);
}
function prepareDay(day){
  const d=districts[homeIds[level]];
  night={day,office:{movedAt:null,copied:null},theatre:{ticket:null,signed:null},scene:null,lastRelay:0,time:0,playing:day===1,acc:0,actions:0,shake:0,items:createItems(),people:[],messages:[],effects:[],end:0,death:null,light:null};
  levels[level].people.forEach((person,i)=>{
    const p={...person,target:i<levels[level].targets,walk:0,angle:0,dead:false,delay:0};
    p.journey=residentJourney(p,i);p.x=p.journey[0].x;p.z=p.journey[0].z;
    night.people.push(p);
  });
  night.people.push(attendant(),...publicLife());if(level===0)night.people.push(...floorStaff(),officeCleaner());
  cameraState={angle:0,pitch:-.105,guide:{...(level===0?roomPoint('flat',0,3.1):atDistrict(d,-1.25,9)),step:0}};
  historyStack=[];focusItem=null;pointerAction=null;planView=false;mapPinned=false;
  placeItem=null;panel=null;notePage=0;speed=normalClock;transit=null;selectedTime=0;outcome=null;
  buildMarket();syncObservation(0);
  logEvent(day===1?(level===0?'06:00 · 卢米起床。门前按 E，空格查看管区。':'第一天 · 点击物件查时机，跟随红名观察行程'):'第二天 · 时间已停，按 X 开走，可提前移动到现场',day===1?mint:brass);
}
function restartDay(){
  const day=night.day;
  prepareDay(day);switchTo('play');snd('rewind');
}
function nextDay(){
  if(night.day!==1||!notes.sites.some(entry=>entry.target)||!notes.checked.length){
    logEvent('先观察一名目标，再查验一件带金标的道具',brass);return;
  }
  prepareDay(2);resumeLook();snd('chime');
}
function syncObservation(t,dt=0){
  night.time=limit(t,0,dayLength);
  for(const p of night.people){
    if(p.civilian){setCivilian(p,night.time);continue;}
    updateClockPerson(p,night.time);
  }
  for(const cat of night.items){
    if(cat.kind!=='cat'||cat.fed||cat.on)continue;
    if(dt>0)walkTo(cat,cat.rest,1.1,dt);
    else Object.assign(cat,cat.rest);
  }
  syncOfficeCart();solveBodies(dt);checkScene();
}
function seek(t){
  if(night.day!==1)return;
  night.playing=false;night.acc=0;night.effects=[];
  if(t<night.lastRelay){t=night.lastRelay;logEvent('已回到上次干预时刻。按 Z 撤回可继续往前观察。',brass);}
  syncObservation(t);observe();
}
function observe(){
  if(night.day!==1)return;
  const me=cameraState.guide;
  for(const p of night.people){
    if(p.civilian||distance(me,p)>23||!sight(me,p))continue;
    const bearing=Math.atan2(p.x-me.x,me.z-p.z)-cameraState.angle;
    if(cos(bearing)<.56)continue;
    const d=districtAt(p);
    const key=`${p.name}-${d.i}-${p.activity}`;
    if(!notes.observed.includes(key)){
      notes.observed.push(key);
      notes.sites.push({t:night.time,name:p.name,target:p.target,place:locationName(p),action:p.carrier?`${p.role} · ${p.activity}`:p.activity});
    }
  }
}
function inspect(o){
  focusItem=o;
  if(night.day===1&&!notes.checked.includes(o.id)){
    notes.checked.push(o.id);snd('tap');
    logEvent(`${goods[o.kind].label}  ${windowText(o)}  ·  已记入手账`,brass);
  }
}
function logEvent(message,color=ivory){
  night.messages.unshift({message,color,stamp:clock});
  if(night.messages.length>4)night.messages.length=4;
}
function effect(o,type,color){night.effects.push({x:o.x,z:o.z,at:night.time,type,color});}
function checkpoint(){
  historyStack.push({state:structuredClone(night),view:structuredClone(cameraState)});
  if(historyStack.length>32)historyStack.shift();
}
function rewind(){
  if(night.day===1&&!historyStack.length){seek(night.time-10);return;}
  if(!historyStack.length)return;
  const snap=historyStack.pop();night=snap.state;cameraState=snap.view;
  night.puzzle=null;night.playing=false;night.acc=0;outcome=null;speed=normalClock;
  motes.length=0;shakes=flare=0;focusItem=null;placeItem=null;pointerAction=null;panel=null;transit=null;
  if(screenMode==='result')switchTo('play');
  buildMarket();snd('rewind');logEvent('已撤回 · 时间暂停，按 X 继续',mint);
}
function toggleTime(){
  if(night.end||pointerAction||panel)return;
  if(night.day===1&&night.time>=dayLength)seek(0);
  night.playing=!night.playing;snd(night.playing?'open':'turn');
}
function movable(o){return o&&goods[o.kind]?.move&&!o.spent&&!o.timer&&!(o.kind==='spool'&&o.on);}
function withinReach(o){return distance(o,cameraState.guide)<=19&&sight(cameraState.guide,o);}
function canPlace(o,point){
  if(!point||!withinReach(point))return false;
  const d=propSite(o);
  if(abs(point.x-d.x)>10.3||abs(point.z-d.z)>5.4)return false;
  return !night.items.some(other=>other!==o&&!other.spent&&other.kind!=='cat'&&other.kind!=='pumpkin'&&distance(point,other)<.83);
}
function interact(o,point){
  if(!o||night.end||!withinReach(o))return;
  inspect(o);
  if(night.day!==2||!movable(o))return;
  if(!available(o)){logEvent('还不能动它 · 可干预 '+windowText(o),brass);return;}
  const moved=point&&distance(point,o)>.16;
  if(!moved&&!['spring','record','spool'].includes(o.kind))return;
  if(moved&&!canPlace(o,point)){logEvent('请放到同一块广场的空地上',redInk);return;}
  checkpoint();night.actions++;
  if(moved){
    o.x=point.x;o.z=point.z;snd('turn');effect(o,'move',brass);
    if(o.kind==='fish'){
      const cat=item('cat',o.home);cat.on=true;night.playing=true;
      snd('kitten');logEvent('闻到鱼香，黑猫出发',brass);
    }else if(o.kind==='peel'){
      night.hasPeel=true;o.placed=true;night.playing=true;logEvent('当心脚下！',brass);
    }else logEvent('移动了'+goods[o.kind].label);
  }else if(o.kind==='spool'){
    Object.assign(o,{on:true,dx:1,dz:0,spin:0,angle:PI/2,chain:['发条车']});night.playing=true;
    logEvent('发条车启动',mint);snd('roll');
  }else if(o.kind==='spring'){
    o.flip*=-1;snd('turn');logEvent('弹板已翻面',mint);
  }else if(o.kind==='record'){
    o.on=!o.on;snd(o.on?'dance':'turn');logEvent(o.on?'舞曲响起，听众改变路线':'音乐停了，听众回到原路','#f4b1ff');
    if(o.on)night.playing=true;
  }
}
function walkTo(p,dest,speed,dt){
  const len=distance(p,dest);
  if(len<.001)return true;
  const f=min(1,actorRate*speed*dt/len);
  p.angle=Math.atan2(dest.x-p.x,dest.z-p.z);
  p.x+=f*(dest.x-p.x);p.z+=f*(dest.z-p.z);p.walk=(p.walk||0)+f*len*4;
  return f===1;
}
function desiredPosition(p,i){
  const player=p.music&&item('record',districtAt(p).i);
  if(player?.on&&distance(p,player)<14){
    const a=i*2.45;
    return {x:player.x+.87*cos(a),z:player.z+.87*sin(a),activity:'循声起舞',music:true};
  }
  const t=night.time-(p.delay||0);
  return p.civilian?civilianAt(p,t):scheduled(p,t);
}
function releaseCart(cart,dx,dz,source){
  if(cart.spent)return;
  cart.fell=night.time;cart.spent=true;cart.angle=Math.atan2(dx,dz);
  const len=hypot(dx,dz)||1;
  night.items.push({kind:'pumpkin',home:cart.home,x:cart.x,z:cart.z,dx:dx/len,dz:dz/len,angle:cart.angle,spin:0,chain:[...source.chain,'瓜车','滚瓜']});
  effect(cart,'wood',brass);snd('wood');snd('roll');logEvent('瓜车翻倒，南瓜滚出',brass);
}
function advanceBall(ball,dt){
  const toy=ball.kind==='spool',label=toy?'发条车':'南瓜';
  ball.x+=ball.dx*dt*5.1;ball.z+=ball.dz*dt*5.1;ball.spin+=dt*8.1;
  if(interception(ball))return;
  const d=propSite(ball);
  if(abs(ball.x-d.x)>11.1||abs(ball.z-d.z)>6.36){ball.spent=true;logEvent(label+'离开了街口');return;}
  for(const o of night.items){
    if(o.spent||o===ball||distance(o,ball)>.83)continue;
    if(o.kind==='cart'||o.kind==='barrier'){
      ball.stopped=true;
      if(o.kind==='cart')releaseCart(o,ball.dx,ball.dz,ball);
      else{snd('wood');logEvent('路障截住'+label,mint);}
      return;
    }
  }
  if(toy)return;
  if(night.people.some(p=>!p.dead&&distance(ball,p)<.91)){ball.stopped=true;snd('wood');logEvent('行人拦住了滚瓜',mint);}

}
function resolve(){
  if(night.scene?.closed){
    finish(night.people.some(p=>!p.target&&p.dead)?0:3,'当班记录','卢米在意外中身亡。其余在场人员平安。','');
  }else finish(0,'值班结束','卢米按原定行程回到了家。','');
}
function simulate(dt){
  night.time+=dt;night.shake=max(0,night.shake-dt);
  night.effects=night.effects.filter(e=>night.time-e.at<1.55);
  if(night.end){night.end-=dt;if(night.end<=0)resolve();return;}
  night.people.forEach((p,i)=>{
    if(p.dead)return;
    const player=p.music&&item('record',districtAt(p).i);
    if(!p.detoured&&!(player?.on&&distance(p,player)<14)){
      if(p.civilian)setCivilian(p,night.time-(p.delay||0));else updateClockPerson(p,night.time-(p.delay||0));
      p.dance=false;return;
    }
    const q=desiredPosition(p,i);
    let arrived=true;
    if(q.music||p.detoured){arrived=walkTo(p,q,q.music?2.1:2.45,dt);p.detoured=!!q.music||!arrived;}
    else if(p.civilian)setCivilian(p,night.time-(p.delay||0));
    else updateClockPerson(p,night.time-(p.delay||0));
    p.dance=!!q.music&&arrived;p.activity=q.activity;
  });
  for(const cat of night.items){
    if(cat.kind!=='cat')continue;
    if(!cat.on){if(!cat.fed)walkTo(cat,cat.rest,1.1,dt);continue;}
    const food=item('fish',cat.home),cart=item('cart',cat.home);
    const dx=food.x-cat.x,dz=food.z-cat.z;
    if(walkTo(cat,food,4.65,dt)){cat.on=false;cat.fed=true;}
    if(cart&&!cart.spent&&distance(cart,cat)<.96)releaseCart(cart,dx,dz,{chain:['鱼盘','黑猫']});
  }
  syncOfficeCart();solveBodies(dt);checkScene();
  for(const o of night.items){
    if(o.spent)continue;
    if(!o.stopped&&(o.kind==='pumpkin'||(o.kind==='spool'&&o.on)))advanceBall(o,dt);
  }
  if(!night.end&&night.time>=dayLength)night.end=1.25;
}

