'use strict';
// Each district's attendant brings a different delivery through its first plaza.
// The canopy is a magical parcel catcher. Its position follows its owner's hands.
const deliveries=[
  ['柚子','果市分拣员','回收散落的南瓜','藤筐','#b65e38',1],
  ['玛索','剧院道具师','清点游行道具','戏箱','#785297',0],
  ['陶陶','港务抄件员','收集漂流邮包','邮车','#307e8a',0],
  ['缇克','钟楼修理员','回收走失的发条','齿轮箱','#966333',2.2],
  ['小葵','乐谱管理员','收起巡演乐器','谱箱','#8b4660',-1],
  ['阿棠','末班车检票员','装运遗失物','票箱','#396c88',1.6]
];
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
const briefings=[
  '卢米今天上早班。四栋建筑可进入，靠近门、楼梯、电梯或灵界道具按 E。',
  '剧院开早场。妮娜听见舞曲会离开原位，道具师正在巡场。',
  '货栈交班。侍者来回送餐，两名客人分别等在过道两侧。',
  '钟楼开门。裁缝赶着送布，修理员会来广场回收发条。',
  '音乐厅排练。两名乐手会响应音乐，画家和巡夜人各走各的路。',
  '商埠末班车待发。三个名字同时到场，舞者、报童与检票员也在赶车。'
];
