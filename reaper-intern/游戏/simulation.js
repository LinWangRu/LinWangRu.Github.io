'use strict';
const blastRadius=2.58, bellRadius=1.83, lampRadius=2.25, lampDuration=3.2;
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const limit=(value,low,high)=>max(low,min(value,high));
let night, historyStack, focusItem, tipOpen, planView, pointerAction, mapPinned;
let cameraState;
function item(kind){return night.items.find(obj=>obj.kind===kind);}
function initCase(){
  const l=levels[level];
  night={time:0,playing:false,acc:0,actions:0,helped:false,shake:0,items:[],people:[],messages:[],effects:[],end:0,death:null,light:null};
  for(const [kind,x,z] of l.items)night.items.push({kind,x,z,spent:false,angle:0,flip:1,timer:0,on:false});
  l.people.forEach((p,i)=>night.people.push({...p,x:p.route[0][0],z:p.route[0][1],target:i<l.targets,waypoint:1,angle:0,walk:0,dead:false}));
  cameraState={x:0,z:0,angle:0.20,zoom:1,pitch:.78,guide:{x:-8,z:-3.5,goalX:-8,goalZ:-3.5}};
  historyStack=[];focusItem=null;tipOpen=false;pointerAction=null;planView=false;mapPinned=false;
  buildMarket(l);
}
function logEvent(message,color=ivory){
  night.messages.unshift({message,color});
  if(night.messages.length>4)night.messages.length=4;
}
function effect(o,type,color){night.effects.push({x:o.x,z:o.z,at:night.time,type,color});}
function checkpoint(){
  historyStack.push(structuredClone(night));
  if(historyStack.length>32)historyStack.shift();
}
function rewind(){
  if(!historyStack.length)return;
  const helped=night.helped;
  night=historyStack.pop();night.playing=false;night.helped=helped;night.acc=0;outcome=null;
  motes.length=0;shakes=flare=0;focusItem=null;tipOpen=false;pointerAction=null;
  if(screenMode==='result')switchTo('play');
  snd('rewind');logEvent('已撤回 · 时间暂停，空格继续',mint);
}
function toggleTime(){
  if(night.end||pointerAction)return;
  night.playing=!night.playing;snd(night.playing?'open':'turn');
}
function inLight(p){
  const light=night.light;
  return light&&light.until>night.time&&distance(light,p)<=lampRadius;
}
function lightLantern(){
  if(night.end||pointerAction||night.light)return;
  checkpoint();
  const {x,z}=cameraState.guide;
  night.light={x,z,until:night.time+lampDuration};
  night.actions++;
  snd('lantern');effect(night.light,'move',mint);
  logEvent('灯下行人驻足 · 仍会被击中',mint);
}
function movable(o){return o&&goods[o.kind]?.move&&!o.spent&&!o.timer&&!(o.kind==='spool'&&o.on);}
function canPlace(o,point){
  if(abs(point.x)>market.x||abs(point.z)>market.z)return false;
  return !night.items.some(other=>other!==o&&!other.spent&&other.kind!=='cat'&&other.kind!=='pumpkin'&&distance(point,other)<.83);
}
function interact(o,point){
  if(!movable(o)||night.end)return;
  const moved=point&&distance(point,o)>.16;
  if(!moved&&!['spring','record','spool'].includes(o.kind))return;
  if(moved&&!canPlace(o,point))return;
  checkpoint();night.actions++;
  if(moved){
    o.x=point.x;o.z=point.z;snd('turn');effect(o,'move',brass);
    if(o.kind==='fish'){
      const cat=item('cat');cat.on=true;night.playing=true;
      snd('kitten');logEvent('闻到鱼香，黑猫出发',brass);
    }else if(o.kind==='peel'){
      night.playing=true;logEvent('当心脚下！',brass);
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
  const f=min(1,speed*dt/len);
  p.angle=Math.atan2(dest.x-p.x,dest.z-p.z);
  p.x+=f*(dest.x-p.x);p.z+=f*(dest.z-p.z);p.walk=(p.walk||0)+f*len*4;
  return f===1;
}
function destination(p,i){
  const player=item('record');
  if(p.music&&player?.on){
    const a=i*2.45;
    return {x:limit(player.x+.87*cos(a),-10,10),z:limit(player.z+.87*sin(a),-5.5,5.5)};
  }
  const [x,z]=p.route[p.waypoint];return {x,z};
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
  o.chain=[...source.chain,'焰火'];
  o.timer=1.05;snd('fizz');effect(o,'move','#ffad75');logEvent('引线点燃',brass);
}
function dropBell(o,source){
  if(o.spent)return;
  o.spent=true;
  const bell=item('bell');
  bell.chain=[...source.chain,'绞盘','铜钟'];
  bell.timer=.76;snd('wood');logEvent('绞盘松开，铜钟下坠',brass);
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
  night.items.push({kind:'pumpkin',x:cart.x,z:cart.z,dx:dx/len,dz:dz/len,angle:cart.angle,spin:0,chain:[...source.chain,'瓜车','滚瓜']});
  effect(cart,'wood',brass);snd('wood');snd('roll');logEvent('瓜车翻倒，南瓜滚出',brass);
}
function explode(o){
  o.spent=true;night.shake=.31;snd('boom');effect(o,'blast','#ffb154');logEvent('焰火炸开',brass);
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
  if(abs(ball.x)>11.1||abs(ball.z)>6.36){ball.spent=true;logEvent(label+'离开了街口');return;}
  for(const o of night.items){
    if(o.spent||o===ball||distance(o,ball)>.83)continue;
    if(o.kind==='spring'&&!ball.bounced){
      ball.bounced=true;ball.x=o.x;ball.z=o.z;
      ball.chain.push('弹板');
      [ball.dx,ball.dz]=[ball.dz*o.flip,ball.dx*o.flip];ball.angle=Math.atan2(ball.dx,ball.dz);
      effect(o,'wood',mint);snd('turn');logEvent('弹板改变滚动方向',mint);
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
  for(const p of night.people)if(distance(ball,p)<.91&&!p.dead){
    kill(p,ball);night.shake=.18;snd('wood');
  }
}
function slide(p,dt){
  const peel=item('peel');
  if(peel&&!peel.spent&&distance(p,peel)<.53){
    const goal=destination(p,night.people.indexOf(p));
    if(distance(p,goal)>.01)p.angle=Math.atan2(goal.x-p.x,goal.z-p.z);
    p.slip=.58;peel.spent=true;peel.chain=['香蕉皮',p.name+'滑行'];effect(p,'wood',brass);snd('fall');
    logEvent(p.name+'踩中香蕉皮，滑了出去',brass);
  }
  if(!p.slip)return false;
  const dx=sin(p.angle),dz=cos(p.angle);
  p.x=limit(p.x+dx*dt*5.6,-10.4,10.4);p.z=limit(p.z+dz*dt*5.6,-5.6,5.6);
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
    const p=night.death;finish(0,'名单之外',`${p.role}${p.name}被${p.cause}误伤`,'按 Z 回到上次干预之前，换个时机或路线。');return;
  }
  const score=1+Number(night.actions<=l.par)+Number(!night.helped);
  finish(score,'名单已清',`目标死亡 ${l.targets} 人   ·   路人零伤亡   ·   干预 ${night.actions} 次`,score===3?'':`在 ${l.par} 次干预内完成且不查提示，可获三星。`);
}
function simulate(dt){
  night.time+=dt;night.shake=max(0,night.shake-dt);
  night.effects=night.effects.filter(e=>night.time-e.at<1.55);
  if(night.end){night.end-=dt;if(night.end<=0)resolve();return;}
  const music=item('record')?.on;
  night.people.forEach((p,i)=>{
    if(p.dead||slide(p,dt))return;
    if(inLight(p)){p.dance=false;return;}
    const listening=p.music&&music;
    const arrived=walkTo(p,destination(p,i),listening?2.1:p.pace,dt);
    p.dance=listening&&arrived;
    if(arrived&&!listening)p.waypoint=(p.waypoint+1)%p.route.length;
  });
  const cat=item('cat'),food=item('fish');
  if(cat?.on){
    const dx=food.x-cat.x,dz=food.z-cat.z;
    if(walkTo(cat,food,4.65,dt))cat.on=false;
    for(const cart of night.items)if(cart.kind==='cart'&&!cart.spent&&distance(cart,cat)<.96)releaseCart(cart,dx,dz,{chain:['鱼盘','黑猫']});
  }
  for(const o of night.items){
    if(o.spent)continue;
    if(o.kind==='pumpkin'||(o.kind==='spool'&&o.on))advanceBall(o,dt);
    if(!o.timer)continue;
    o.timer=max(0,o.timer-dt);
    if(o.timer===0){
      if(o.kind==='powder')explode(o);
      if(o.kind==='bell'){
        o.spent=true;night.shake=.28;effect(o,'wood',brass);snd('chime');logEvent('铜钟砸落',brass);
        for(const p of night.people)if(distance(p,o)<=bellRadius)kill(p,o);
      }
    }
  }
  const ongoing=night.people.some(p=>p.slip&&!p.dead)||night.items.some(o=>o.timer>0||(!o.spent&&(o.kind==='pumpkin'||(o.kind==='spool'&&o.on))));
  const clear=night.people.every(p=>!p.target||p.dead);
  if(night.death||(clear&&!ongoing&&!cat?.on))night.end=1.25;
  else if(!ongoing&&!cat?.on&&night.items.filter(o=>['cart','spool','peel'].includes(o.kind)).every(o=>o.spent)){
    night.playing=false;logEvent('连锁结束 · 撤回或重新布置',brass);
  }
}
