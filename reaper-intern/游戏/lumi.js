'use strict';
// Rooms occupy separate local coordinate spaces. The same portal is used by the atlas,
// the walking player and the timetable; projections never mix different floors.
const venues=[
  {name:'银杏公寓 · 早餐店',d:0,x:-19,z:-20,front:1,entry:'cafe'},
  {name:'星历印务公司',d:0,x:19,z:-20,front:1,entry:'lobby'},
  {name:'晚灯餐馆',d:0,x:19,z:20,front:-1,entry:'diner'},
  {name:'蔷薇剧院',d:1,x:19,z:-20,front:1,entry:'theatre'}
];
const rooms={};
for(const [key,title,building] of [['flat','银杏公寓 · 二楼住家',0],['cafe','银杏公寓 · 一楼早餐店',0],['lobby','星历印务 · 一层大堂',1],['lift','星历印务 · 电梯轿厢',1],['studio','星历印务 · 三层制版室',1],['diner','晚灯餐馆 · 临窗餐厅',2],['theatre','蔷薇剧院 · 镜幕厅',3]]){
  rooms[key]={key,title,building,x:1000+Object.keys(rooms).length*260,z:0,solids:[],g:null};
}
for(const v of venues){const b=districts[v.d].buildings.find(b=>b.x===districts[v.d].x+v.x&&b.z===districts[v.d].z+v.z);b.name=v.name;v.door=atDistrict(districts[v.d],v.x,v.z+v.front*(b.depth/2+1.3));}
function roomAt(p){if(p.x<900)return null;return Object.values(rooms).find(r=>abs(p.x-r.x)<13&&abs(p.z)<12)||null;}
function roomPoint(key,x,z){return {x:rooms[key].x+x,z};}
function onChart(p){const r=roomAt(p);return r?venues[r.building].door:p;}
function locationName(p){return roomAt(p)?.title||districtAt(p).name;}
const suitePorts=[];
function doorLink(room,x,z,label,to,position,tag='door'){
  const at=room?roomPoint(room,x,z):{x,z};suitePorts.push({...at,label,to,position,tag});
}
for(const v of venues){doorLink(null,v.door.x,v.door.z,'进入'+v.name,v.entry,roomPoint(v.entry,0,4.7));doorLink(v.entry,0,5.4,'回到街道',null,v.door);}
doorLink('cafe',-5.6,3.9,'上楼 · 卢米的家','flat',roomPoint('flat',0,4.5));doorLink('flat',0,5.4,'下楼 · 早餐店','cafe',roomPoint('cafe',-4.6,3.9));
for(const floor of ['lobby','studio'])doorLink(floor,5.6,-3.8,'呼叫电梯','lift',roomPoint('lift',0,1.05),'board');
doorLink('lift',-.85,-1.1,'一层 · 大堂','lobby',roomPoint('lobby',4.7,-3.1),'ride');doorLink('lift',.85,-1.1,'三层 · 制版室','studio',roomPoint('studio',4.7,-3.1),'ride');
const rites={
 flat:{title:'倒走的星钟',kind:'dial',clue:'星钟缺少一枚弯月。将星盘拨到弯月，再敲响梦钟。',chain:['逆转星盘','梦钟','收魂']},
 cafe:{title:'月相瓷盏',kind:'dial',clue:'杯碟刻着弯月。将杯中的倒影转成同一月相，让茶雾唤来冥蝶。',chain:['杯中弯月','冥蝶','收魂']},
 studio:{title:'幽灵复写机',kind:'type',clue:'铜版的空格从左至右是星、月。排妥两枚活字，再压印影子。',chain:['星月铅字','影印游魂','收魂']},
 diner:{title:'月影八音盒',kind:'dial',clue:'谱盖上是弯月。对齐月相，再让无声的乐盒演奏。',chain:['月相乐盒','影子圆舞曲','收魂']},
 theatre:{title:'镜幕提词器',kind:'stage',clue:'海报写着「独角戏」。先收起合唱影幕，再点亮独角灯，让镜幕带走主角的影子。',chain:['独角灯','镜幕谢场','收魂']}
};
function chapterSpots(){return Object.entries(rites).map(([room,r])=>({...roomPoint(room,0,-2.6),label:r.title,tag:'rite',room}));}
const ritualSpots=chapterSpots();
function timelineOf(name){
  const nodes=[];
  function inside(t,room,x,z,activity){nodes.push({t,...roomPoint(room,x,z),room,activity});}
  function street(t,d,x,z,activity){nodes.push({t,...atDistrict(districts[d],x,z),room:null,activity});}
  function entry(t,v,activity){nodes.push({t,...venues[v].door,room:null,activity});}
  if(name==='杰米'){
    street(0,1,-7,2,'去排练厅');street(45,1,6,1,'看排练表');entry(90,3,'拿演出票');inside(91,'theatre',3,4,'在前厅帮忙');inside(520,'theatre',3,4,'清点节目单');inside(660,'theatre',2,4,'去找卢米');entry(663,3,'离开剧院');street(694,1,17,1,'沿步行街西行');street(729,0,41,1,'靠街等朋友');street(765,0,3,.9,'等候卢米');
  }else{
    inside(0,'flat',-3.7,-.8,'起床');inside(12,'flat',-.4,-.8,'整理手账');inside(49,'flat',-.4,-.8,'穿外套');inside(60,'flat',0,4.7,'出发下楼');inside(61,'cafe',-5.2,4,'下楼取晨报');inside(78,'cafe',-5.2,2.5,'看报等早餐');inside(90,'cafe',0,-.8,'吃早餐');inside(100,'cafe',0,-.8,'收起晨报');inside(102,'cafe',0,5.2,'去公司');entry(103,0,'出门上班');street(106,0,-16,0,'穿过市集');street(111,0,16,0,'去星历印务');entry(114,1,'到公司门口');inside(115,'lobby',0,4.6,'进入大堂');inside(117,'lobby',5.6,-3.8,'等电梯');inside(118,'lift',0,0,'乘电梯上三楼');inside(120,'studio',4.9,-3.6,'上班打卡');inside(132,'studio',0,-.8,'校对星历');inside(268,'studio',0,-.8,'收取校样');inside(280,'studio',-3,1.1,'整理样张');inside(312,'studio',0,-.8,'排版');inside(480,'studio',0,-.8,'核对星图');inside(490,'studio',3,1.2,'送出校样');inside(515,'studio',0,-.8,'校对终稿');inside(657,'studio',0,-.8,'收拾桌面');inside(660,'studio',5,-3.7,'下班回家');inside(661,'lift',0,0,'乘电梯下楼');inside(663,'lobby',5,-3.6,'穿过大堂');inside(666,'lobby',0,4.7,'离开公司');entry(667,1,'步行回家');street(672,0,16,0,'沿街回家');street(683,0,-16,0,'走向公寓');entry(687,0,'回到公寓');inside(688,'cafe',-5.2,4,'上楼');inside(689,'flat',0,4.6,'回家换衣');inside(693,'flat',-2,1,'在家休息');inside(704,'flat',0,4.7,'出门吃晚餐');inside(705,'cafe',-5.2,4,'下楼');inside(707,'cafe',0,5.2,'走出公寓');entry(708,0,'去晚灯餐馆');street(711,0,-16,0,'穿过步行街');street(717,0,16,0,'去餐馆');entry(719,2,'到餐馆门口');inside(720,'diner',0,4.7,'进餐馆');inside(723,'diner',0,-.8,'吃晚饭');inside(777,'diner',0,-.8,'付账');inside(780,'diner',0,5.3,'晚餐结束');entry(781,2,'离店回家');street(785,0,16,0,'走在回家路上');street(795,0,3,0,'遇见杰米');
  }
  const lane=name==='杰米'?1.25:0;
  street(800,0,4,lane,'约好一起看戏');street(813,0,39,lane,'走向剧院');street(820,0,51,lane,'过月桂路');street(836,1,16,lane,'到达戏院街口');entry(839,3,'检票');inside(840,'theatre',lane,4.6,'入场');inside(845,'theatre',lane?2.65:0,-.8,'观看演出');inside(985,'theatre',lane?2.65:0,-.8,'等候谢幕');inside(989.8,'theatre',lane,5.3,'散场出门');entry(990,3,'散场回家');street(994,1,16,lane,'离开剧院');street(1001,0,51,lane,'走过月桂路');street(1009,0,-9,lane,'回到社区');
  if(name==='杰米'){street(1020,0,-33,3,'回到住处');}else{entry(1017,0,'到达公寓');inside(1018,'cafe',-5.2,4,'上楼');inside(1020,'flat',0,4.6,'回到家');inside(1024,'flat',-3.7,-.8,'就寝');}return nodes;
}
function residentJourney(p,i){return level===0&&['卢米','杰米'].includes(p.name)?timelineOf(p.name):trip(p,i);}
function useSuite(point){
  if(!point||distance(point,cameraState.guide)>3.5||night.end||screenMode!=='play')return;
  if(point.tag==='rite'){if(night.day===1&&!notes.checked.includes(point.room))notes.checked.push(point.room);night.puzzle={room:point.room,dial:0,letters:'',solo:false,lamp:false,msg:''};panel='rite';releaseLook();return;}
  if(point.tag==='ride'){
    cameraState.ride={to:point.to,position:point.position,elapsed:0};snd('chime');return;
  }
  enterSuite(point.to,point.position);
}
function enterSuite(key,pos){const previousRoom=roomAt(cameraState.guide);Object.assign(cameraState.guide,pos);cameraState.angle=!key&&previousRoom&&venues[previousRoom.building].front===1?PI:0;cameraState.pitch=-.10;focusItem=null;pointerAction=null;placeItem=null;transit=null;panel=null;logEvent(key?rooms[key].title:'回到街道',brass);}
function suiteOptions(){if(level!==0)return [];const p=cameraState.guide;return [...suitePorts,...ritualSpots].filter(s=>distance(s,p)<16&&sight(s,p));}
function useNearest(){const a=suiteOptions().filter(s=>distance(s,cameraState.guide)<=3.5).sort((a,b)=>distance(a,cameraState.guide)-distance(b,cameraState.guide));if(a.length){useSuite(a[0]);return true;}return false;}
function ritualSheet(){
  const q=night.puzzle,r=rites[q.room];box(0,0,W,H,'#070e20cb');plate(318,134,804,495,'#192537',brass,18);text(rooms[q.room].title,365,186,20,mint,'left');text(r.title,365,249,43,ivory,'left',art);text(r.clue,365,309,20,ivory,'left',family,500,700);
  let valid=false;
  if(r.kind==='dial'){const phases=['新月','弯月','满月','残月'];text('月相刻度　'+phases[q.dial],720,394,28,brass);smallButton(382,461,197,'转动月盘',()=>q.dial=(q.dial+1)%4);valid=q.dial===1;}
  if(r.kind==='type'){text('影版　'+(q.letters||'□□'),720,394,28,brass);for(const [i,s] of ['星','月'].entries())smallButton(370+i*109,461,95,s+' 字',()=>q.letters=(q.letters+s).slice(-2));valid=q.letters==='星月';}
  if(r.kind==='stage'){text((q.solo?'独角幕':'合唱幕')+'　 /　'+(q.lamp?'灯亮':'灯暗'),720,394,28,brass);smallButton(360,461,135,'换幕',()=>{q.solo=!q.solo;q.lamp=false;});smallButton(509,461,135,'点独角灯',()=>q.lamp=q.solo);valid=q.solo&&q.lamp;}
  smallButton(704,461,170,'启动灵界回路',()=>{
    if(!valid){q.msg='符号没有对齐。';snd('turn');return;}
    const anchor=ritualSpots.find(s=>s.room===q.room);const caught=night.people.filter(p=>!p.dead&&distance(p,anchor)<2.55);
    if(!caught.length){q.msg='阵纹内没有影子。观察人物的位置，再选时刻。';return;}
    checkpoint();night.actions++;for(const p of caught)kill(p,{chain:r.chain});panel=null;night.puzzle=null;night.end=1.25;night.playing=true;snd('lantern');resumeLook();
  });smallButton(895,461,159,'关闭 · 右键',dismiss);text(q.msg||'阵纹只会收走圈内的影子。',720,563,19,mint);
}
function floorStaff(){return [['cafe','柯拉','糕点师'],['studio','小墨','学徒'],['diner','白露','侍者'],['theatre','罗茜','舞者']].map(([room,name,role],i)=>{
 const journey=[];for(let t=0;t<=dayLength+60;t+=60){for(const [n,x,z,activity] of [[0,2.7,-.3,'整理当班物件'],[14,2.7,-.3,'查验回收台'],[18,.65,-.7,'经过阵纹'],[23,.65,-.7,'离开回收台'],[29,2.7,-.3,'回到岗位']])journey.push({t:t+n,...roomPoint(room,x,z),room,activity});}
 return {name,role,target:false,journey,x:journey[0].x,z:journey[0].z,walk:0,angle:0};});}
function walkToVenue(v){
 if(roomAt(cameraState.guide)){logEvent('先从本层出口回街道，再开始引路',brass);return;}
 const d=districts[v.d],from=cameraState.guide,start=districtAt(from),path=[];
 // All four front doors face the central promenade. The approach lanes clear its trees.
 const front=venues.find(u=>distance(from,u.door)<4);
 if(front){const k=front.door.x+2;path.push({x:k,z:from.z},{x:k,z:start.z});}
 else if(abs(from.x-start.x)>10&&abs(from.z-start.z)>10){navigateTo(start);return;}
 else if(abs(from.x-start.x)>10)path.push({x:from.x,z:start.z});else path.push({x:start.x,z:from.z});
 path.push({x:start.x,z:start.z},{x:d.x,z:start.z},{x:d.x,z:d.z},{x:v.door.x+2,z:d.z},{x:v.door.x+2,z:v.door.z},v.door);
 transit=path;mapPinned=planView=false;resumeLook();logEvent('步行前往'+v.name+' · 到门前按 E',brass);
}

function seated(p){if(p.name==='杰米'&&roomAt(p)?.key==='theatre'&&['观看演出','等候谢幕'].includes(p.activity)&&abs(p.x-rooms.theatre.x-2.65)<.68&&abs(p.z+.8)<.6)return true;return p.name==='卢米'&&['吃早餐','收起晨报','校对星历','排版','核对星图','校对终稿','吃晚饭','付账','观看演出','等候谢幕'].includes(p.activity)&&abs(p.z+.8)<.6&&abs(p.x-(roomAt(p)?.x??0))<.7;}
