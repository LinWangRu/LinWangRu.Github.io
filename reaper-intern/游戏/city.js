'use strict';
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const limit=(value,low,high)=>max(low,min(value,high));
const blockSize=96, walkSpeed=3.04;
let dayLength=840;
const bounds={x:240,z:192};
const quarterNames=[
  '苹果市集','蔷薇剧院','风帆货栈','大钟广场','星光音乐厅',
  '西岸书局','电车总站','长青公园','邮政总局','月桂旅店',
  '天文学院','百合医院','中央车站','松林学舍','东街画廊',
  '落日船厂','蜂蜜面包房','玻璃花园','灯塔会馆','黄昏商埠'
];
const palettes=['#ae554a','#705480','#426883','#976247','#417374','#525590','#7a484f','#47856b'];
const shopNames=['早餐铺','照相馆','旧书屋','手作坊','琴行','甜品屋','花店','茶室','旅社','钟表行','邮局','商会'];
const avenues=['北环路','梧桐大道','中央大道','落日大道','南港路'];
const streets=['西环路','月桂路','蓝桥路','林荫路','晚钟路','东环路'];
const districts=quarterNames.map((name,i)=>({name,i,x:(i%5-2)*blockSize,z:(floor(i/5)-1.5)*blockSize,
  color:palettes[i%palettes.length],buildings:[],solids:[]}));
const patrol=districts.map((_,i)=>districts[floor(i/5)*5+(floor(i/5)%2===0?i%5:4-i%5)]);
const circuitLength=patrol.slice(1).reduce((total,d,i)=>total+distance(d,patrol[i]),0);
const homeIds=[0,1,2,3,4,19];
function districtAt(p){
  if(p.x>900){const room=roomAt(p);if(room)return districts[venues[room.building].d];}
  const col=limit(floor((p.x+bounds.x)/blockSize),0,4);
  const row=limit(floor((p.z+bounds.z)/blockSize),0,3);
  return districts[row*5+col];
}
function atDistrict(d,x,z){return {x:d.x+x,z:d.z+z};}
function building(d,x,z,w,h,depth,turn,name,style){
  const b={...atDistrict(d,x,z),w,depth,h,turn,name,style};
  d.buildings.push(b);d.solids.push(b);
}
for(const d of districts){
  const r=rng(321+d.i);
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const main=sx===1&&sz===-1;
    const n=d.i*4+(sx+1)+(sz+1)/2;
    const type=main?d.i:-1;
    const park=[7,17].includes(d.i)&&sz===1;
    if(park)continue;
    building(d,sx*19,sz*20,14,main?13:6+floor(r()*3)*3,14,sz===-1?0:PI,
      main?d.name:shopNames[n%shopNames.length],type);
    building(d,sx*33,sz*20,10,7+floor(r()*4)*3,17,sz===-1?0:PI,shopNames[(n+3)%12],-1);
    building(d,sx*24,sz*34,27,8+floor(r()*3)*3,10,sz===-1?PI:0,shopNames[(n+6)%12],-1);
  }
  for(const x of [-9.5,-5,5,9.5])d.solids.push({...atDistrict(d,x,-10),w:3.4,depth:1.85});
  for(const sx of [-1,1])for(const sz of [-1,1]){
    for(const offset of [18,29,38])d.solids.push({...atDistrict(d,sx*offset,sz*8),w:.65,depth:.65});
  }
}
function walkable(x,z){
  const room=roomAt(cameraState.guide);if(room){const w=room.key==='lift'?2.05:7.05,d=room.key==='lift'?1.7:5.73;return abs(x-room.x)<w&&abs(z)<d;}
  if(!inPatrol(x,z))return false;
  return !districtAt({x,z}).solids.some(b=>abs(b.x-x)<b.w/2+.32&&abs(b.z-z)<b.depth/2+.32);
}
function sight(a,b){
  if(a.x>900||b.x>900)return roomAt(a)===roomAt(b);
  const dx=b.x-a.x,dz=b.z-a.z;
  for(const wall of districtAt(b).buildings){
    const u=(wall.x-a.x-wall.w/2)/(dx||1e-8),v=(wall.x-a.x+wall.w/2)/(dx||1e-8);
    const t=(wall.z-a.z-wall.depth/2)/(dz||1e-8),s=(wall.z-a.z+wall.depth/2)/(dz||1e-8);
    if(max(0,min(u,v),min(t,s))<min(1,max(u,v),max(t,s)))return false;
  }
  return true;
}
function timeLabel(t){
  const mins=360+floor(t+.00001);
  return `${String(floor(mins/60)).padStart(2,'0')}:${String(mins%60).padStart(2,'0')}`;
}
const timetables=[
  [0,1,0,1,0,1,0],[1,6,7,2,1,2,1],[2,7,6,5,6,7,2],
  [3,8,7,12,13,8,3],[4,9,8,13,14,9,4],[19,18,17,16,15,16,17]
];
const errands=[
  ['挑选南瓜','看早场戏','午市取货','剧院送花','在茶摊休息','散场领票','回家'],
  ['校准怀表','等电车','看花展','送修钟表','巡检大钟','结账','散场'],
  ['交接货物','在树下休息','给旅客送行','探望朋友','吃午餐','逛花市','回港'],
  ['值早班','寄信','送钥匙','看展','接孩子','取回执','敲晚钟'],
  ['排练','吃早餐','寄乐谱','公开课','午后演出','庆功','谢幕'],
  ['验货','开例会','订花','取点心','看船出港','晚餐','赴宴']
];
const firstVisits=[45,81,132,171,206,243];
function visitHours(index){
  const first=firstVisits[level];
  if(index===0)return [first,first+60];
  const spacing=(dayLength-first-74)/6;
  const arrive=round(first+60+spacing*index);
  return [arrive,min(dayLength,arrive+max(14,floor(spacing-66)))];
}
const routeForLevel=()=>timetables[level].map(id=>districts[id]);
function trip(p,i){
  const route=routeForLevel();
  if(!p.target){
    const offsets=[[-1,0],[0,1],[1,0],[0,-1]];
    for(let j=1;j<route.length;j++){
      const prev=route[j-1],col=prev.i%5,row=floor(prev.i/5);
      const valid=offsets.filter(([dx,dz])=>col+dx>=0&&col+dx<permits[level][0]&&row+dz>=0&&row+dz<permits[level][1]);
      const [dx,dz]=valid[(i+j+level)%valid.length];route[j]=districts[(row+dz)*5+col+dx];
    }
  }
  const first=route[0],east=i%2===0?1:-1;
  const list=[];
  function add(t,point,activity){list.push({t,...point,activity});}
  const start=firstVisits[level];
  const lane=-3.6+i*1.2;
  const door=atDistrict(first,east*(5+i*.75),lane);
  if(level===0&&p.role==='邮差'){
    add(0,atDistrict(districts[1],-4,lane),'从剧院取早班信');
    add(17,atDistrict(first,53,lane),'到月桂路口');add(21,atDistrict(first,49,lane),'过街送信');
    add(start-9,atDistrict(first,13,lane),'进入市集投递');
  }else{
  add(0,door,'离开公寓');
  add(14,atDistrict(first,east*15,lane),'买早餐');
  if(start>60){
    add(28,atDistrict(first,east*21,lane),'领取报纸');
    add(38,atDistrict(first,east*30,lane),'在长椅旁看报');
    if(start>120){
      add(53,atDistrict(first,east*40,lane),'等候早班车');
      add(start-54,atDistrict(first,east*40,lane),'沿街返回');
    }
    add(start-34,atDistrict(first,east*21,lane),'取回包裹');
  }
  add(start-17,atDistrict(first,east*8,-2+i*.68),'前往'+first.name);
  }
  route.forEach((d,j)=>{
    const [arrive,leave]=visitHours(j);
    const offset=j===0?p.route[0]:p.target?[3.7+(i%3)*.88,0]:[-5+i*2,4.5];
    const point=atDistrict(d,...offset);
    if(j){
      const prev=route[j-1];
      const from=visitHours(j-1)[1],dx=(d.x-prev.x)/blockSize,dz=(d.z-prev.z)/blockSize;
      const lane=(i%4-1.5)*.82;
      const way=s=>atDistrict(prev,dx*s+dz*lane,dz*s+dx*lane);
      add(from+11,way(13),'前往'+d.name);
      add(from+25,way(41),'等候过街');
      add(from+29,way(41),'通过人行横道');
      add(from+37,way(55),'前往'+d.name);
      add(arrive-11,way(83),'抵达'+d.name);
    }
    const task=p.target?errands[level][j]:p.role+'当班';
    add(arrive,point,task);
    if(j===0){
      const a=atDistrict(d,...p.route[1]);
      const duration=distance(point,a)/p.pace;
      if(level===3&&i===1){
        add(arrive+duration,a,'离开钟下');
        add(leave,atDistrict(d,10,-5.3),'等候下班');
      }else{
        let n=1;
        while(arrive+n*duration<leave){add(arrive+n*duration,n%2?a:point,task);n++;}
        add(leave,point,'离开'+d.name);
      }
    }else add(leave,point,'离开'+d.name);
  });
  return list;
}
function scheduled(p,t){
  const a=p.journey;
  let n=0;
  while(n<a.length-1&&a[n+1].t<=t)n++;
  const from=a[n],to=a[n+1]||from;
  const fraction=to===from||from.room!==to.room?0:sat(actorRate*(t-from.t)/(to.t-from.t));
  return {x:mix(from.x,to.x,fraction),z:mix(from.z,to.z,fraction),activity:from.activity,heading:fraction<1&&from.room===to.room&&distance(from,to)>.001?Math.atan2(to.x-from.x,to.z-from.z):null};
}
function updateClockPerson(p,t){
  const q=(level===0&&p.name==='杰米'&&jamieCue(p,t))||scheduled(p,t);
  p.angle=q.heading??0;p.x=q.x;p.z=q.z;p.activity=q.activity;p.walk=q.heading===null?0:t*4.7;
}
function publicLife(){
  const crowd=[];
  for(const d of patrolDistricts()){
    for(let j=0;j<5;j++){
      const side=j%2===0?1:-1;
      const x=side*(j===2?2.4:7.24),z=side*6.6;
      const route=j<3?[[x,-38],[x,38]]:[[-38,z],[38,z]];
      const a=atDistrict(d,...route[0]),b=atDistrict(d,...route[1]);
      crowd.push({name:['旅客','店员','行人','学生','顾客'][j],role:['旅客','花匠','报童','学徒','糕点师'][j],x:a.x,z:a.z,home:d.i,
        commutes:j===3||j===4,start:a,finish:b,pace:(1.1+j*.09)*actorRate,phase:mod(d.i*17+j*31,152),civilian:true,target:false,walk:0,angle:0});
    }
  }
  return crowd;
}
function civilianAt(p,t){
  const depart=firstVisits[level]+64+p.phase%13;
  if(p.commutes&&t>depart){
    const home=districts[p.home],dx=home.i%5+1<permits[level][0]?1:-1;
    const from=civilianAt(p,depart),dest=atDistrict(home,dx*(blockSize+3),from.z-home.z);
    const length=distance(from,dest),span=length/p.pace,cycle=mod(t-depart,2*span+18);
    const f=cycle<span?cycle/span:cycle<span+9?1:max(0,1-(cycle-span-9)/span);
    return {x:mix(from.x,dest.x,f),z:from.z,activity:f===1?'在邻区交接':f===0?'回到社区':'沿灯市步行街通勤'};
  }
  const ft=mod(t*p.pace+p.phase,152);
  let along=(1-abs(ft/76-1))*76-38;
  const edge=abs(along),hold=edge>=35;
  if(edge>20)along=Math.sign(along)*(20+min(1,(edge-20)/15)*18);
  const ratio=(along+38)/76,a=p.start,b=p.finish;
  const vertical=a.x===b.x;
  const detour=vertical&&abs(a.x-districts[p.home].x)>6?1.17*Math.sign(a.x-districts[p.home].x)*sat((4-abs(abs(along)-27))/2):0;
  return {x:mix(a.x,b.x,ratio)+detour,z:mix(a.z,b.z,ratio),activity:hold?({旅客:'查看站牌',花匠:'整理花束',报童:'分拣报纸',学徒:'整理课本',糕点师:'清点点心'}[p.role]):'沿街步行'};
}
function setCivilian(p,t){
  const q=civilianAt(p,t),ahead=civilianAt(p,t+.01);Object.assign(p,q);
  const moving=distance(ahead,q)>.00001;p.angle=moving?Math.atan2(ahead.x-q.x,ahead.z-q.z):0;p.walk=moving?t*p.pace*4:0;
}
const traffic=[];
for(const horizontal of [true,false]){
  const streetsCount=horizontal?5:6;
  for(let k=0;k<streetsCount;k++)for(let direction of [-1,1])for(let n=0;n<4;n++){
    traffic.push({horizontal,direction,k,offset:24*n,variant:(n+k)%4});
  }
}
// Both directions share signal phases. Vehicles hold just before a crossing.
function trafficAt(car,t){
  const {horizontal,k,direction,offset}=car;
  const half=horizontal?bounds.x:bounds.z;
  const phase=t+offset+(horizontal?0:12);
  const cycle=floor(phase/24),within=mod(phase,24);
  const s=cycle*96+min(96,within*8)-7;
  const pos=(mod(s,2*half)-half)*direction;
  const line=k*96-(horizontal?bounds.z:bounds.x)+(horizontal?1:-1)*direction*2.1;
  return horizontal?{x:pos,z:line}:{x:line,z:pos};
}
function windowAt(o,visit){
  const [start,end]=visitHours(visit);
  const early=['powder','barrier','spring','record'].includes(o.kind)?24:3;
  return [max(0,start-early),min(dayLength,end)];
}
function windows(o){return o.visits.map(j=>windowAt(o,j));}
function windowText(o){return windows(o).map(pair=>pair.map(timeLabel).join('–')).join(' / ');}
function available(o){return windows(o).some(([a,b])=>night.time>=a&&night.time<b);}
function propSite(o){return districts[o.home];}
function createItems(){
  const route=routeForLevel();
  const result=[];
  for(const d of patrolDistricts()){
    const visit=route.findIndex(s=>s===d);
    const early=visit===0;
    let items=early?levels[level].items:[['cat',-8,0],['fish',-6,3.8],['cart',-4,0],['barrier',7,4.7]];
    if(!early&&d.i%3===1)items=[['spool',-8,0],['cart',-4,0],['record',4,-4.4],['barrier',7,4.7]];
    if(!early&&d.i%3===2)items=[['spool',-8,2],['spring',1,2],['cord',1,-3],['bell',4.5,0],['barrier',8,4]];
    if(items.some(([k])=>k==='cart')&&!items.some(([k])=>k==='powder')){const cart=items.find(([k])=>k==='cart');items=[...items,['seal',3,cart[2]]];}
    for(const [kind,x,z] of items){
      const o={kind,...atDistrict(d,x,z),home:d.i,visits:visit<0?[1+d.i%5]:route.flatMap((v,j)=>v===d?[j]:[]),angle:0,spent:false,on:false,timer:0,flip:1,id:result.length};
      if(kind==='cat')o.rest={x:o.x,z:o.z};
      result.push(o);
    }
  }
  return result;
}
