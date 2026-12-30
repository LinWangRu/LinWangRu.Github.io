'use strict';
const skin={gold:'#d8b16e',light:'#fff1c7',dark:'#101624',panel:'#283949',stars:3,start:'领取委托',resume:'继续当班',select:'档案室',chapter:'轮班档案',next:'下一份委托',finale:'转正通知书',epilogue:['最后一缕魂火亮起时，钟楼敲响了黎明。','“实习考核合格，猫咪们一致同意你留任。”','落款处印着六枚小小的爪印。']};
// Each pair is column, row. A slash sends an eastbound light north.
const levels=[
  {name:'初响',source:'03',souls:['61'],cats:['63','34'],mirrors:{33:'\\',31:'\\'},par:2,
    guide:['点金镜切换斜面，','引导左侧魂火转弯。','让魂火抵达白色幽灵，','别碰到猫。'],hint:'先让光向上，再向右。'},
  {name:'逆行的钟',source:'02',souls:['00'],cats:['62','21','64'],mirrors:{22:'/',24:'/',54:'\\',50:'/',41:'/'},par:4,
    guide:['魂火沿直线前进。','碰到金镜时，','照着镜面的角度','转过一个直角。'],hint:'绕到最下方再折回顶层。'},
  {name:'双生灯',source:'02',souls:['60','64'],cats:['62','34','10'],mirrors:{32:'\\',30:'\\',52:'/',54:'/',14:'/'},split:['32'],par:4,
    guide:['青色双棱镜会分光，','一束直行，一束转弯。','同一次敲钟里，','要接齐所有幽灵。'],hint:'分光向上，直行光再向下。'},
  {name:'齿轮契约',source:'04',souls:['03'],cats:['20','61','54'],mirrors:{24:'\\',21:'\\',51:'/',53:'\\',11:'/',40:'/'},linked:['24','51'],par:3,
    guide:['带有链环的两面镜子','共用一个转轴。','转动其中一个，','另一个也会翻面。'],hint:'经过两面链镜，从右向左归来。'},
  {name:'午夜换班',source:'03',souls:['04'],cats:['60','33','31'],mirrors:{23:'\\',20:'\\',50:'/',54:'\\',12:'/',41:'/'},bell:'22',violet:'20',par:3,
    guide:['紫镜无法手动调整。','光穿过紫色铃铛时，','它会立刻翻面。','留意经过的先后。'],hint:'铃铛正上方的紫镜会变成 ／。'},
  {name:'第十三声',source:'02',souls:['60','61','04'],cats:['23','62','31'],mirrors:{22:'\\',20:'\\',50:'/',51:'/',42:'/',44:'\\',33:'\\',10:'/'},split:['22','50'],linked:['20','42'],bell:'21',violet:'44',par:4,
    guide:['最后一份委托。','分光、链镜和铃铛','将在一次钟声里运作。','三盏灯都要点亮。'],hint:'先用上路敲铃，下路才能向左。'}
];
const pos=id=>[513+139*Number(id[0]),187+117*Number(id[1])];
const directions=[[1,0],[0,1],[-1,0],[0,-1]];
let job;
function resetChain(){
  const l=levels[level];
  Object.assign(job,{live:false,lit:new Set(),segments:[],flipped:false,pulses:[],tick:0,steps:0,cat:null,rest:0});
  job.pulses.push({at:l.source,d:0});
}
function turn(id){
  if(job.live)return;
  const l=levels[level];
  for(const key of l.linked?.includes(id)?l.linked:[id]){
    job.mirrors[key]=job.mirrors[key]==='/'?'\\':'/';job.rotations[key]=clock;
  }
  job.moves++;snd('turn',Number(id[0])/5-.6);
}
function fireClock(){
  if(job.live)return;
  resetChain();job.live=true;snd('chime');
}
function mirrorAt(id){
  const m=job.mirrors[id];
  return id===levels[level].violet&&job.flipped?(m==='/'?'\\':'/'):m;
}
function propagate(){
  const l=levels[level],arrivals=[];
  job.steps++;
  for(const p of job.pulses){
    const [dx,dy]=directions[p.d];
    const col=Number(p.at[0])+dx,row=Number(p.at[1])+dy;
    const [x,y]=pos(p.at);
    const inside=col>=0&&col<7&&row>=0&&row<5;
    job.segments.push([x,y,x+dx*(inside?139:58),y+dy*(inside?117:54)]);
    if(inside)arrivals.push({at:`${col}${row}`,d:p.d});
  }
  job.pulses=[];
  if(arrivals.some(p=>p.at===l.bell)){
    job.flipped=!job.flipped;snd('shift');burst(...pos(l.violet),'#e5afff');
  }
  const seen=new Set();
  function next(at,d){
    const key=at+d;
    if(!seen.has(key))job.pulses.push({at,d});seen.add(key);
  }
  for(const {at,d} of arrivals){
    const [x,y]=pos(at);
    if(l.cats.includes(at)){
      job.cat=at;snd('kitten');impact(x,y,'#ed7962');
    }else if(l.souls.includes(at)){
      job.lit.add(at);snd('saved');burst(x,y,mint,31,134,-74);
    }else if(job.mirrors[at]){
      if(l.split?.includes(at))next(at,d);
      next(at,mirrorAt(at)==='/'?3-d:d^1);
      burst(x,y,brass,9,64);snd('bend',x/W-.5);
    }else next(at,d);
  }
  if(!job.pulses.length||job.cat||job.steps>=44){job.pulses=[];job.rest=.91;}
}
function update(dt){
  if(!job.live)return;
  const l=levels[level];
  if(job.rest){
    job.rest-=dt;
    if(job.rest<=0){
      const success=job.lit.size===l.souls.length&&!job.cat&&job.steps<44;
      if(success){
        const stars=1+Number(job.moves<=l.par)+Number(!job.help);
        finish(stars,'委托完成',`接引 ${job.lit.size} 位幽灵  ·  转镜 ${job.moves} 次  ·  猫咪平安`,stars===3?'“这位实习生，今天也准时下班了。”':`${l.par} 次内完成且不查提示，可获三星。`);
      }else{
        job.live=false;job.failed=true;
        job.reason=job.cat?'猫咪受惊了！':job.steps>=44?'魂火陷入循环':'魂火错过了幽灵';
        snd('lose');
      }
    }
    return;
  }
  job.tick+=dt/.253;
  if(job.tick>=1){job.tick-=1;propagate();}
}
function mirror(id,x,y){
  const l=levels[level],locked=id===l.violet,split=l.split?.includes(id),linked=l.linked?.includes(id);
  const color=locked?'#de9cff':split?mint:brass;
  const hover=!job.live&&!locked&&hit(x-54,y-52,108,104,()=>{if(job.failed){resetChain();job.failed=false;}turn(id);});
  if(hover)glow(x,y,75,75,color+'7a');
  local(x,y,()=>{
    ellipse(0,0,43,43,'#1b2434',hover?ivory:color,2.4);
    for(let i=0;i<12;i++)local(0,0,()=>box(-2,-39,4,6,color),1,1,i*PI/6);
    ring(0,0,30,color+'99',1.4);
    const anim=1-smooth((clock-(job.rotations[id]??-1))/.19);
    local(0,0,()=>{
      box(-48,-9,96,18,vgrad(-9,18,'#fff6df',color,'#895d56'),rim,8,2.5);
      if(split)box(-41,-2,82,5,'#124459',null,3);
      for(let x of [-40,40])ellipse(x,0,4,4,rim);
    },1,1,(mirrorAt(id)==='/'?-1:1)*PI/4*(1-2*anim));
    if(linked){
      for(let i of [-1,1])ellipse(32+i*5,-31-i*5,6,11,'#2c1c2d','#ffb473',3,.73);
    }
    if(locked)star(0,-32,11,ivory);
  });
}
function beam(x,y,u,v){
  segment(x,y,u,v,'#40ffcd26',18);segment(x,y,u,v,'#42facb99',8);segment(x,y,u,v,'#e9fff8',3);
}
function drawBoard(){
  const l=levels[level];tower();
  plate(428,109,992,622,'#0e1b28f5','#af875e',25);
  plate(436,117,976,606,null,'#907c5d7a',20);
  for(let i=0;i<7;i++)segment(513+i*139,153,513+i*139,689,'#4656637a',1.5);
  for(let i=0;i<5;i++)segment(476,187+i*117,1383,187+i*117,'#4656637a',1.5);
  for(let i=0;i<7;i++)for(let j=0;j<5;j++){
    const id=`${i}${j}`,[x,y]=pos(id);
    diamond(x,y,4,'#997550');ring(x,y,14,'#71645143');
    if(job.mirrors[id])mirror(id,x,y);
    if(id===l.bell)local(x,y,()=>{
      glow(0,0,65,65,'#c683fd6b');ellipse(0,25,9,10,brass);ring(0,-30,9,brass,3);
      path('M-31 21Q-21 14 -21 -8Q-20 -31 0 -29Q20 -31 21 -8Q21 14 31 21Z',vgrad(-29,53,'#eed3ff','#974acf'),brass,3);star(0,-6,14,ivory);
    },1,1,job.flipped?sin(clock*10)*.25:0);
    if(l.cats.includes(id)||l.souls.includes(id))spirit(x,y,l.souls.includes(id),job.lit.has(id)||job.cat===id);
  }
  const [sx,sy]=pos(l.source);
  local(sx,sy,lamp,.72);ink(`M${sx+36} ${sy-10}l12 10 -12 10`,mint,4);
  for(const p of job.segments)beam(...p);
  if(job.live)for(const p of job.pulses){
    const [x,y]=pos(p.at),[dx,dy]=directions[p.d];
    const u=max(455,min(1404,x+dx*139*job.tick)),v=max(132,min(708,y+dy*117*job.tick));
    beam(x,y,u,v);glow(u,v,41,41,'#64ffdcb0');star(u,v,21,ivory);
  }
  plate(33,23,372,76,'#111927dc',brass);
  text(`${stageNo(level)}   ${l.name}`,219,63,34,ivory,'center',art);
  text(`接引   ${job.lit.size} / ${l.souls.length}`,478,61,25,mint,'left');
  text(`转镜   ${job.moves} 次    ·    三星 ${l.par} 次内且不用提示`,1209,61,22,skin.light,'right');
  reaper(230,298,.56);
  plate(31,449,374,281,'#111827f7',brass);
  text(job.failed?job.reason:job.live?'钟声响起…':'实习手册',218,490,29,job.failed?'#ff9c7d':brass,'center',art);
  const guide=job.failed?['点镜子继续调整，','或按 R 重新布置。','观察刚才的光路，','让所有猫咪安睡。']:l.guide;
  guide.forEach((s,i)=>text(s,218,545+i*42,23,ivory));
  if(job.help)text(l.hint,906,768,23,mint);
  else text('白色幽灵需要接引    ·    橙色猫咪禁止触碰',920,769,22,ivory);
  if(!job.live){
    button(31,746,215,52,job.failed?'再次敲钟':'敲 响 钟 楼',fireClock,true);
    button(258,746,147,52,job.help?'重置':'提示',()=>{if(job.help)start(level);else job.help=true;});
    const hover=hit(1261,741,150,56,()=>start(level));text('重置   R',1334,770,22,hover?mint:brass);
  }
}
function cover(visible){
  tower(true);reaper(1003,446,1.13);
  box(0,0,787,H,hgrad(0,787,'#0c1326fc','#121b31eb','#0b102300'));
  if(!visible)return;
  ornament(359,163,455);
  text('T H E    L A S T    B E L L',359,207,21,brass,'center',roman);
  text('死神的',283,318,127,ivory,'center',art);
  text('实习期',439,456,139,vgrad(379,129,'#fffacc','#8ef9dd'),'center',art);
  text('午夜钟声将至，把迷途的灵魂送回星河。',354,558,23,skin.light);
  mainButtons(130,617);
}
const game={title:cover,update,draw:drawBoard,
  init(){job={mirrors:{...levels[level].mirrors},rotations:{},help:false,moves:0,failed:false};resetChain();},
  key(k){if(k==='Space'||k==='Enter')fireClock();if(k==='KeyH'&&!job.live)job.help=true;}
};




