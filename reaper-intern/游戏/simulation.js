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
  night={day,relays:{studio:[],theatre:[]},lastRelay:0,time:0,playing:day===1,acc:0,actions:0,shake:0,items:createItems(),people:[],messages:[],effects:[],end:0,death:null,light:null};
  levels[level].people.forEach((person,i)=>{
    const p={...person,target:i<levels[level].targets,walk:0,angle:0,dead:false,delay:0};
    p.journey=residentJourney(p,i);p.x=p.journey[0].x;p.z=p.journey[0].z;
    night.people.push(p);
  });
  night.people.push(attendant(),...publicLife());if(level===0)night.people.push(...floorStaff());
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
  solveBodies(dt);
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
function inLight(p){
  const light=night.light;
  return light&&light.until>night.time&&distance(light,p)<=lampRadius;
}
function lightLantern(){
  if(night.day!==2||night.end||pointerAction||night.light)return;
  checkpoint();
  const {x,z}=cameraState.guide;
  night.light={x,z,until:night.time+lampDuration};
  night.actions++;
  snd('lantern');effect(night.light,'move',mint);
  logEvent('灯下行人驻足 · 仍会被击中',mint);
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
function kill(p,source){
  if(p.dead)return;
  const cause=source.chain.at(-1);
  p.dead=true;p.died=night.time;p.cause=cause;p.chain=source.chain.slice();
  effect(p,'soul',p.target?mint:'#ff7275');snd(p.target?'saved':'fall');
  logEvent(`${cause} · ${p.name}${p.target?' 已死亡':' 误伤'}`,p.target?mint:'#ff8781');
  if(!p.target&&!night.death)night.death=p;
}
function ignite(o,source){
  if(o.spent||o.timer)return;
  o.chain=[...source.chain,'冥火显影'];
  o.timer=1.05;snd('fizz');effect(o,'move','#ffad75');logEvent('引线点燃',brass);
}
function dropBell(o,source){
  if(o.spent)return;
  o.spent=true;
  const bell=item('bell',o.home);
  bell.chain=[...source.chain,'绞盘','钟鸣渡魂'];
  bell.timer=.76;snd('wood');logEvent('绞盘松开，钟舌摆动',brass);
}
function sheltered(origin,p){
  const dx=p.x-origin.x,dz=p.z-origin.z;
  const length=dx*dx+dz*dz;
  if(!length)return false;
  return night.items.some(o=>{
    if(o.kind!=='barrier')return false;
    const ratio=((o.x-origin.x)*dx+(o.z-origin.z)*dz)/length;
    return ratio>0&&ratio<1&&hypot(o.x-origin.x-ratio*dx,o.z-origin.z-ratio*dz)<.87;
  });
}
function releaseCart(cart,dx,dz,source){
  if(cart.spent)return;
  cart.fell=night.time;cart.spent=true;cart.angle=Math.atan2(dx,dz);
  const len=hypot(dx,dz)||1;
  night.items.push({kind:'pumpkin',home:cart.home,x:cart.x,z:cart.z,dx:dx/len,dz:dz/len,angle:cart.angle,spin:0,chain:[...source.chain,'瓜车','滚瓜']});
  effect(cart,'wood',brass);snd('wood');snd('roll');logEvent('瓜车翻倒，南瓜滚出',brass);
}
function explode(o){
  o.spent=true;night.shake=.31;snd('boom');effect(o,'blast','#ffb154');logEvent('冥火映出灵魂',brass);
  for(const p of night.people)if(distance(o,p)<=blastRadius&&!sheltered(o,p))kill(p,o);
  for(const b of night.items){
    if(b===o||b.spent||distance(o,b)>blastRadius||sheltered(o,b))continue;
    if(b.kind==='powder')ignite(b,o);
    if(b.kind==='cord')dropBell(b,o);
    if(b.kind==='cart')releaseCart(b,b.x-o.x,b.z-o.z,o);
  }
}
function advanceBall(ball,dt){
  const toy=ball.kind==='spool',label=toy?'发条车':'南瓜';
  ball.x+=ball.dx*dt*5.1;ball.z+=ball.dz*dt*5.1;ball.spin+=dt*8.1;
  if(interception(ball))return;
  const d=propSite(ball);
  if(abs(ball.x-d.x)>11.1||abs(ball.z-d.z)>6.36){ball.spent=true;logEvent(label+'离开了街口');return;}
  for(const o of night.items){
    if(o.spent||o===ball||distance(o,ball)>.83)continue;
    if(o.kind==='spring'&&!ball.bounced){
      ball.bounced=true;ball.x=o.x;ball.z=o.z;
      ball.chain.push('弹板');
      [ball.dx,ball.dz]=[ball.dz*o.flip,ball.dx*o.flip];ball.angle=Math.atan2(ball.dx,ball.dz);
      effect(o,'wood',mint);snd('turn');logEvent('弹板改变滚动方向',mint);
    }else if(o.kind==='seal'){
      o.spent=true;ball.stopped=true;ball.x=o.x;ball.z=o.z;
      const ring={x:o.x+4,z:o.z};effect(ring,'seal',mint);snd('chime');
      for(const p of night.people)if(!p.dead&&distance(p,ring)<2.45)kill(p,{chain:[...ball.chain,'秤盘下沉','月蚀印收魂']});
      return;
    }else if(['cord','powder','cart','barrier'].includes(o.kind)){
      ball.spent=true;effect(o,'wood',brass);
      if(o.kind==='cord')dropBell(o,ball);
      if(o.kind==='powder')ignite(o,ball);
      if(o.kind==='cart')releaseCart(o,ball.dx,ball.dz,ball);
      if(o.kind==='barrier'){snd('wood');logEvent('路障截住'+label,mint);}
      return;
    }
  }
  if(toy)return;
  if(night.people.some(p=>!p.dead&&distance(ball,p)<.91)){ball.stopped=true;snd('wood');logEvent('行人拦住了滚瓜',mint);}

}
function slide(p,dt){
  if(!p.slip&&!night.hasPeel)return false;
  const peel=item('peel',districtAt(p).i);
  if(peel&&peel.placed&&!peel.spent&&distance(p,peel)<.53){
    const goal=desiredPosition(p,night.people.indexOf(p));
    if(distance(p,goal)>.01)p.angle=Math.atan2(goal.x-p.x,goal.z-p.z);
    p.detoured=true;p.slip=.58;peel.spent=true;peel.chain=['香蕉皮',p.name+'滑行'];effect(p,'wood',brass);snd('fall');
    logEvent(p.name+'踩中香蕉皮，滑了出去',brass);
  }
  if(!p.slip)return false;
  const dx=sin(p.angle),dz=cos(p.angle);
  p.x+=dx*dt*5.6;p.z+=dz*dt*5.6;
  p.slip=max(0,p.slip-dt);
  for(const o of night.items){
    if(o.spent||distance(p,o)>.99)continue;
    if(o.kind==='cart')releaseCart(o,dx,dz,peel);
    else if(o.kind==='powder')ignite(o,peel);
    else if(o.kind==='cord')dropBell(o,peel);
    else if(o.kind!=='barrier')continue;
    p.slip=0;break;
  }
  return true;
}
function resolve(){
  const l=levels[level];
  if(night.death){
    const p=night.death;finish(0,'名单之外',`${p.role}${p.name}被${p.cause}误伤`,'Z 撤回');return;
  }
  if(!night.people.every(p=>!p.target||p.dead)){
    finish(0,'暮钟已响','名单上仍有人存活','重开第二天或重新观察。');return;
  }
  const par=night.ritualPar??l.par;
  const score=2+Number(night.actions<=par);
  finish(score,'名单已清',`目标死亡 ${l.targets} 人   ·   路人零伤亡   ·   干预 ${night.actions} 次`,'');
}
function simulate(dt){
  night.time+=dt;night.shake=max(0,night.shake-dt);
  night.effects=night.effects.filter(e=>night.time-e.at<1.55);
  if(night.end){night.end-=dt;if(night.end<=0)resolve();return;}
  night.people.forEach((p,i)=>{
    if(p.dead||slide(p,dt))return;
    if(inLight(p)){p.dance=false;p.delay=(p.delay||0)+dt;return;}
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
  solveBodies(dt);
  for(const o of night.items){
    if(o.spent)continue;
    if(!o.stopped&&(o.kind==='pumpkin'||(o.kind==='spool'&&o.on)))advanceBall(o,dt);
    if(!o.timer)continue;
    o.timer=max(0,o.timer-dt);
    if(o.timer===0){
      if(o.kind==='powder')explode(o);
      if(o.kind==='bell'){
        o.spent=true;night.shake=.28;effect(o,'wood',brass);snd('chime');logEvent('钟鸣响起',brass);
        for(const p of night.people)if(hypot((p.x-o.x)/bellWidth(),(p.z-o.z)/bellDepth)<=1)kill(p,o);
      }
    }
  }
  const ongoing=night.people.some(p=>p.slip&&!p.dead)||night.items.some(o=>o.timer>0||(!o.spent&&!o.stopped&&(o.kind==='pumpkin'||(o.kind==='spool'&&o.on))));
  const clear=night.people.every(p=>!p.target||p.dead);
  if(night.death||((clear||night.time>=dayLength)&&!ongoing&&!night.items.some(o=>o.kind==='cat'&&o.on)))night.end=1.25;
}



