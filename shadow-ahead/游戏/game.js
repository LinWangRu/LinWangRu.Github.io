'use strict';
const skin={gold:'#ffcb7e',light:'#fff2cf',dark:'#07132a',panel:'#193657',stars:3,start:'踏 月 而 行',resume:'续行',select:'归途',chapter:'月下六渡',next:'前往下一渡',finale:'天光照影',epilogue:['山门外，少年终于追上自己的影子。','那条比风更快的围巾，此刻安静地落在肩上。','第一缕阳光越过了山脊。']};
// Terrain uses left edge, right edge and top. Seals are x, y, barrier x, floor y.
const levels=[
  {name:'初影',land:[[0,582,602],[695,1440,602]],stars:[[311,544],[640,405]],
    tip:'按住 D 或 → 向右，空格跳过断桥。蓝影先行，金身慢三秒。'},
  {name:'门后灯',land:[[0,431,611],[526,873,556],[993,1440,605]],stars:[[477,403],[935,364]],seal:[718,509,330,611],
    tip:'蓝影能穿过光墙。先碰青色符印，为三秒后的金身开门。'},
  {name:'云上阶',land:[[0,352,630],[430,692,547],[784,1055,470],[1182,1440,531]],stars:[[386,439],[1110,285]],seal:[739,349,591,547],
    tip:'跳上石阶，在空中触碰符印。两人都要进山门，星芒可以选收。'},
  {name:'石灯笼',land:[[0,671,620],[783,1021,556],[1143,1440,590]],stars:[[355,557],[1080,355]],crate:[316,530,620],
    tip:'蓝影穿过石灯，金身沿地面把它推到金座。过早起跳会漏掉机关。'},
  {name:'荆棘桥',land:[[0,526,621],[621,906,547],[1007,1440,607]],stars:[[272,425],[1214,414]],seal:[770,498,382,621],spikes:[[240,305,621],[1185,1241,607]],
    tip:'跳过赤色荆棘，落地后再起跳。蓝影和金身都碰不得尖刺。'},
  {name:'朝日',land:[[0,451,638],[548,777,572],[873,1089,496],[1192,1440,568]],stars:[[505,440],[1147,298]],seal:[826,380,404,638],crate:[180,333,638],
    tip:'先推灯，再连跳三次取印。蓝影抵达后，等待金身走完归途。'}
];
let run;
const hz=120,delay=3*hz,step=1/hz,speed=269;
function begin(){
  const l=levels[level];
  const runner=ghost=>({x:98,y:l.land[0][2],vy:0,grounded:true,grace:.09,queued:0,dir:1,ghost,done:false,walk:0,nextStep:0});
  run={shadow:runner(true),body:runner(false),time:0,ticks:0,queue:Array(delay),acc:0,jump:false,started:false,failed:'',end:0,
    taken:new Set(),open:!l.seal,stone:l.crate?.[0],pushed:!l.crate,traces:[],
    ground:surface(W,H,()=>l.land.forEach(([x,u,y],i)=>rockDeck(x,y,u-x,170+i)),1.3)};
}
function fail(message,p){
  if(run.failed)return;
  run.failed=message;run.end=.62;snd('fall');impact(p.x,min(p.y,710),'#ff7463');
}
function move(p,input){
  if(!input||p.done)return;
  const l=levels[level],dx=input.dir*speed*step;
  if(dx)p.dir=input.dir;
  const from=p.x,prev=p.y;
  p.x=max(24,min(1399,p.x+dx));p.walk=abs(input.dir);
  if(input.jump)p.queued=.125;
  if(p.queued>0&&p.grace>0){
    p.vy=-746;p.queued=0;p.grace=0;p.grounded=false;
    snd(p.ghost?'echo':'leap',p.x/1100-.65);burst(p.x,p.y,p.ghost?ice:sun,9,88);
  }
  p.queued=max(0,p.queued-step);
  if(!p.ghost&&l.seal&&!run.open&&p.x>=l.seal[2]-19)p.x=l.seal[2]-19;
  if(!p.ghost&&l.crate&&!run.pushed){
    const [,base,y]=l.crate;
    if(p.y>y-47&&abs(p.x-run.stone)<38){
      if(from<run.stone){
        run.stone=p.x+38;
        if(run.stone>=base){run.pushed=true;burst(base,y-22,sun,30);snd('seal');}
      }else p.x=run.stone+38;
    }
  }
  const wasGrounded=p.grounded;
  p.vy+=1830*step;p.y+=p.vy*step;p.grounded=false;
  for(const [x,u,y] of l.land){
    if(p.x<x-10||p.x>u+10)continue;
    if(prev<=y+.01&&p.y>=y&&p.vy>=0){
      p.y=y;p.vy=0;p.grounded=true;p.grace=.095;
      if(!wasGrounded){snd('land',p.x/1100-.65);burst(p.x,y,p.ghost?ice:sun,10,69);}
    }else if(prev>y+1&&p.y>y&&from<x-10)p.x=x-10.1;
  }
  if(!p.grounded)p.grace=max(0,p.grace-step);
  if(p.walk&&p.grounded&&run.time>p.nextStep){snd('step',p.x/1100-.65);p.nextStep=run.time+.247;}
  if(p.y>759)return fail(p.ghost?'影子坠入云海':'金身坠入云海',p);
  for(const [x,u,y] of l.spikes||[])if(p.x>x-7&&p.x<u+7&&p.y>y-25)return fail('荆棘划破了围巾',p);
  if(p.ghost){
    l.stars.forEach(([x,y],i)=>{
      if(!run.taken.has(i)&&hypot(p.x-x,p.y-46-y)<51){run.taken.add(i);snd('collect');burst(x,y,sun,18);}
    });
    if(!run.open&&hypot(p.x-l.seal[0],p.y-46-l.seal[1])<57){
      run.open=true;burst(l.seal[0],l.seal[1],ice,28);burst(l.seal[2],l.seal[3]-92,ice,36,174);snd('gate');
    }
  }
  if(p.x>=1326&&p.grounded){
    if(!run.open)return fail('青色符印尚未触发',p);
    if(!p.ghost&&!run.pushed)return fail('石灯没有归位',p);
    p.done=true;p.x=1332;p.walk=0;snd('gate');burst(p.x,p.y-47,p.ghost?ice:sun,32,157,-100);
    if(!p.ghost)run.end=.8;
  }
}
function physics(){
  if(run.end>0){
    run.end-=step;
    if(run.end<=0){
      if(run.failed)finish(0,run.failed,'再来一次，影子会记住新的脚步。',levels[level].tip);
      else finish(1+run.taken.size,'人影重逢',`拾取星芒   ${run.taken.size} / 2    ·    用时   ${run.time.toFixed(2)} 秒`,'蓝影先行三秒，金身平安抵达。');
    }
    return;
  }
  const dir=Number(holding('KeyD','ArrowRight'))-Number(holding('KeyA','ArrowLeft'));
  if(!run.started&&!dir&&!run.jump)return;
  run.started=true;
  const input={dir,jump:run.jump};run.jump=false;
  const slot=run.ticks%delay;
  const past=run.queue[slot];run.queue[slot]=input;
  move(run.shadow,input);if(!run.failed)move(run.body,past);
  run.ticks++;run.time=run.ticks/hz;
  if(run.ticks%6===0){
    run.traces.push({...run.shadow});if(run.traces.length>5)run.traces.shift();
  }
}
function update(dt){
  run.acc+=dt;
  while(run.acc>=step&&screenMode==='play'){physics();run.acc-=step;}
}
function obstacles(l){
  for(const [x,u,y] of l.spikes||[]){
    glow((x+u)/2,y-11,63,41,'#e3233c99');
    for(let i=x;i<u;i+=17)path(`M${i-2} ${y}l10 -38 12 38Z`,vgrad(y-34,34,'#ffbf80','#ef3345','#6b182d'),black,2);
  }
  if(l.seal&&!run.open){
    const [x,y,g,b]=l.seal;
    glow(g,b-120,58,174,'#4edffd87');
    box(g-13,b-237,26,237,vgrad(b-237,237,'#7bffff00','#159bbd99','#6bffff'));segment(g,b,g,b-213,ice,3);
    for(let j=0;j<6;j++)diamond(g,b-mod(clock*80+j*40,235),5,ivory);
    local(x,y,()=>{
      glow(0,0,75,75,'#77ffffcc');ring(0,0,29,ice,2.5);diamond(0,0,24,night,ivory,2);text('印',0,2,27,ice,'center',art);
    });
  }
  if(l.crate){
    const [,base,y]=l.crate;
    ellipse(base,y-4,43,9,run.pushed?sun:'#64332c',sun,2);
    glow(base,y-8,61,53,'#ffb52494');
    if(!run.pushed)local(run.stone,y-27,()=>{
      box(-26,-26,52,52,'#28314a',sun,5,3);diamond(0,0,20,'#3d2337',sun,1.5);star(0,0,16,sun);
    });
  }
  l.stars.forEach(([x,y],i)=>{
    if(run.taken.has(i))return;
    const dy=y+sin(clock*2+i)*5;
    glow(x,dy,54,54,'#ffbd47ac');diamond(x,dy,20,null,sun,1.4);star(x,dy,23,ivory);
  });
}
function touchControl(x,y,k,jump=false){
  const held=holding(k);
  const hover=hit(x-54,y-49,108,98,()=>{if(jump)run.jump=true;},k);
  ellipse(x,y,42,42,held?'#416887':hover?'#213d59':'#0d1933c9',jump?sun:ice,2);
  local(x,y,()=>ink('M-13 -15L5 0L-13 15M4 0H-18',jump?sun:ice,5),1,1,jump?-PI/2:k==='KeyA'?PI:0);
}
function timeline(){
  plate(308,688,824,91,'#061329ed','#5989a3');
  text('本体',359,719,20,sun);text('蓝影',1082,719,20,ice);
  const x=411,y=723;
  segment(x,y,x+618,y,'#486683',3);
  for(let i=0;i<=6;i++)segment(x+103*i,y-6,x+103*i,y+7,'#6e94ab',1);
  const count=min(delay,run.ticks);
  for(let i=delay-count;i<delay;i++){
    const input=run.queue[(run.ticks+i)%delay];
    if(!input)continue;
    const xx=x+618*i/delay;
    if(input.dir)box(xx,y-3,2,6,input.dir>0?ice:sun);
    if(input.jump)diamond(xx,y,10,sun,ivory,1.5);
  }
  diamond(x,y,7,sun);diamond(x+618,y,7,ice);
  const message=run.shadow.done?'等待金身抵达':run.time<3?`金身将在 ${(3-run.time).toFixed(1)} 秒后跟随`:'输入回放   ·   延迟 3.0 秒';
  text(message,720,755,19,ivory);
}
// Blend the completed silhouette once, so the scarf and armor stay opaque internally.
const echoLayer=AssetLab.sheet(864,604);
function echo(x,y,scale,opacity,pace,jump,dir=1){
  const screen=c;
  c=echoLayer.getContext('2d');
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,864,604);
  c.lineJoin='round';c.lineCap='round';c.scale(4,4);
  wanderer(dir===1?161:55,143,1,true,pace,jump,dir);
  c=screen;
  fade(opacity,()=>c.drawImage(echoLayer,x-(dir===1?161:55)*scale,y-143*scale,216*scale,151*scale));
}
function draw(){
  const l=levels[level];sky();
  box(0,0,W,H,['#00000000','#14657919','#33177921','#9a42332b','#38165442','#ff973238'][level]);
  torii(1332,l.land.at(-1)[2],.94,run.shadow.done);
  c.drawImage(run.ground,0,0,W,H);obstacles(l);
  for(let i=0;i<run.traces.length;i++){
    const p=run.traces[i];if(p.walk&&!p.done)fade(i*.027,()=>wanderer(p.x,p.y,.71,true,p.walk,!p.grounded,p.dir));
  }
  for(const p of [run.body,run.shadow]){
    if(p.done)continue;
    const overlap=abs(run.body.x-run.shadow.x)<38&&p.ghost;
    const x=p.x+(overlap?26:0);
    glow(x,p.y-41,63,72,p.ghost?'#51edff66':'#ffb1253e');
    if(p.ghost)echo(x,p.y,.71,overlap?.52:.87,p.walk,!p.grounded,p.dir);
    else wanderer(x,p.y,.71,false,p.walk,!p.grounded,p.dir);
  }
  box(0,0,W,122,vgrad(0,122,'#060e24ed','#07102796','#07102700'));
  text(`${stageNo(level)}   ${l.name}`,37,50,37,ivory,'left',art);
  text(l.tip,733,49,22,ivory,'center',family,500,840);
  for(let i=0;i<2;i++)star(1175+i*36,47,17,run.taken.has(i)?sun:'#66809c');
  timeline();touchControl(77,733,'KeyA');touchControl(199,733,'KeyD');touchControl(1345,731,'Space',true);
}
function cover(visible){
  sky();torii(1276,587,1.22,true);rockDeck(580,630,865,116);
  glow(953,453,323,268,'#9ceafda3');
  echo(1061,506,2.28,.82,.55,true);wanderer(841,623,2.83,false,.12,false);
  box(0,0,839,H,hgrad(0,839,'#061227ee','#081833c7','#09153000'));
  if(!visible)return;
  ornament(318,154,430);text('T H R E E    S E C O N D S    A H E A D',320,203,17,skin.light,'center',roman);
  text('影子比我',321,319,132,ivory,'center',art);
  text('快一步',420,446,151,vgrad(370,151,'#f2ffff','#7ee2ff'),'center',art);
  text('你向前的每一步，都会在三秒后重演。',332,547,22,ivory);
  mainButtons(108,609);
}
const game={init:begin,draw,update,title:cover,key(code){if(['Space','ArrowUp','KeyW'].includes(code))run.jump=true;}};
