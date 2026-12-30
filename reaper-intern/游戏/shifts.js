'use strict';
const deliveries=[['柚子','果市分拣员','回收散落的南瓜','藤筐','#b65e38',1]];
function attendant(){
  const [name,role,task,load,color,line]=deliveries[level];
  const d=districts[homeIds[level]],t=firstVisits[level];
  const stops=[[0,-30,-3,'从值班室出发'],[t-18,-14,-3,'前往收件台'],[t+9,-2,-5,'推车进场'],[t+18,-2,line,task],[t+29,-2,line,'送往寄存处'],[t+37,-2,6,'送往寄存处'],[t+49,-20,6,'整理寄存件']];
  const journey=stops.map(([minute,x,z,activity])=>({t:minute,...atDistrict(d,x,z),activity}));
  // After the morning shift, walk a depot round every hour.
  for(let minute=t+64;minute<=dayLength;minute+=30){const outbound=journey.length%2===1;journey.push({t:minute,...atDistrict(d,outbound?-36:-20,6),activity:outbound?'查验收据':'沿街送件'});}
  return {name,role,task,load,color,line,journey,carrier:true,target:false,x:journey[0].x,z:journey[0].z,walk:0,angle:0,delay:0};
}
function collecting(p){return p.carrier&&!p.dead&&p.activity===p.task;}
function interception(ball){
  const courier=night.people[levels[level].people.length];
  if(!collecting(courier)||distance(ball,courier)>1.34)return false;
  ball.spent=true;courier.collected=ball.kind;
  const object=ball.kind==='spool'?'发条车':'南瓜';
  effect(courier,'parcel',mint);snd('parcel');logEvent(`${courier.name}把${object}收进${courier.load}，连锁中断`,mint);
  return true;
}
