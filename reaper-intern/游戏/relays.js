'use strict';
const officeObjects={
  trolley:{title:'空纸箱推车',clue:'推车停在内侧收件口旁。靠窗有一个贴着同色胶带的车位。'},
  ticket:{title:'寄存票夹',clue:'黄铜夹里收着尚未认领的存根。'},
  cast:{title:'前厅签领簿',clue:'值班场务把已核对的票号记在这一栏。'},
  receipt:{title:'回收交接单',clue:'清运员每天上午十点收旧校样。单上有内侧和外侧两个交接栏。'}
};
const relayStops=[['studio','trolley',2.1,-1.8],['studio','receipt',-4.7,1.7],['theatre','ticket',-3.6,-2.2],['theatre','cast',4.3,-2.45]].map(([room,key,x,z])=>({...roomPoint(room,x,z),room,key,label:officeObjects[key].title,tag:'rite'}));
const roundsAt=240;
function insideCollection(){return night.office.movedAt!==null&&night.office.movedAt<roundsAt;}
function officeCleaner(){
  const start=roomPoint('studio',5,4);
  return {...start,name:'陈师傅',role:'清运员',target:false,walk:0,angle:0,journey:[{...start,room:'studio',t:0,activity:'在回收间整理纸箱'}]};
}
function officePosition(p,t){
  if(p.name!=='陈师傅'&&p.name!=='小墨')return null;
  const cleaner=p.name==='陈师傅',begin=cleaner?roundsAt:roundsAt+6;
  if(t<begin||t>=begin+20)return null;
  const x=insideCollection()?1.2:-2.2;
  const route=cleaner?[[0,5,4,'推车出发'],[4,x,4,'沿空过道走'],[8,x,.4,'收走废校样'],[11,x,.4,'签交接单'],[15,x,4,'带纸箱回去'],[20,5,4,'回收间交班']]:[[0,2.7,-.3,'拿取校样'],[3,2.8,.65,'到交接处'],[7,x,.65,'带样稿核对签单'],[11,x,.65,'登记本批页数'],[15,2.8,.65,'沿桌边返回'],[20,2.7,-.3,'回到岗位']];
  const journey=route.map(([dt,x,z,activity])=>({...roomPoint('studio',x,z),room:'studio',t:begin+dt,activity}));
  return scheduled({journey},t);
}
function officeCard(key){
  const moved=night.office.movedAt!==null,inner=insideCollection();
  if(key==='trolley'){
    text(moved?'车轮卡在窗边车位里。':'车架侧面印着「用后归位」。',365,386,21,brass,'left');
    if(!moved)smallButton(590,461,277,'把推车推回车位',()=>{
      checkpoint();night.office.movedAt=night.time;night.actions++;night.lastRelay=night.time;
      panel=null;night.puzzle=null;snd('roll');logEvent('空纸箱推车已归位',brass);resumeLook();
    });
  }else if(key==='receipt'||key==='studio'){
    const signed=night.time>=roundsAt+17,arrived=night.time>=roundsAt+11;
    text(signed?(inner?'内侧收件口':'外侧收件口')+'　陈师傅、小墨已签字':arrived?'清运员已签字，校样员还在核对。':'今天的交接栏尚未签字。',365,386,21,brass,'left');
    if(inner&&signed&&night.time<648){
      if(key==='receipt'&&!night.office.copied)actionButton('夹入复核联',()=>{night.office.copied=night.time;},'复核联已夹在校样上');
      if(key==='studio'&&night.office.copied&&night.time>=night.office.copied+2&&roomAt(night.people[0])?.key==='studio')actionButton('把校样交给卢米',()=>queueScene('studio'),'卢米签收返工校样');
    }
  }
}
function buildOfficeProps(room){
  const g=group(room.g);room.paperCart=g;
  block(g,0,.24,0,.78,.10,1.05,'#546466');
  for(const x of [-.29,.29])for(const z of [-.4,.4])tube(g,x,.13,z,.115,.115,.085,'#33383b').rotation.z=PI/2;
  for(const x of [-.31,.31])rod(g,[x,.25,-.43],[x,1.05,-.43],.028,bronze);
  rod(g,[-.31,1.05,-.43],[.31,1.05,-.43],.033,bronze);
  for(let i=0;i<3;i++)block(g,.02,.32+.075*i,.04,.65,.064,.74,'#bb9d79');
  const sheet=group(room.g,-4.7,1.01,1.7);block(sheet,0,0,0,.58,.035,.76,'#f1e3c6');
  for(let i=0;i<6;i++)block(sheet,0,.022,-.23+i*.095,.43,.006,.009,'#596565');
  const space=room.cartFootprint={...roomPoint('studio',2.1,-1.8),w:.78,depth:1.05};room.solids.push(space);
  bake(g);bake(sheet);
}
function syncOfficeCart(){
  const room=rooms.studio;if(!room.paperCart)return;
  const moved=night.office.movedAt!==null,x=moved?4:2.1,z=moved?-4.2:-1.8;
  room.paperCart.position.set(x,0,z);Object.assign(room.cartFootprint,roomPoint('studio',x,z));
  Object.assign(relayStops[0],roomPoint('studio',x,z));
}
function drawOfficeProps(room){if(room?.key==='studio')syncOfficeCart();}

function actionButton(label,apply,message){
  if(night.scene)return;
  smallButton(590,461,277,label,()=>{
    checkpoint();apply();night.actions++;night.lastRelay=night.time;night.puzzle=null;panel=null;
    night.playing=true;logEvent(message,brass);snd('turn');resumeLook();
  });
}
function otherCard(room,key){
  const t=night.time,target=night.people[0],friend=night.people.find(p=>p.name==='杰米');
  if(room==='diner'&&t>=723&&t<776&&roomAt(target)?.key==='diner'){
    actionButton('递回遗落的寄存单',()=>queueScene('diner'),'卢米收下寄存单，向服务台询问');
  }
  if(room!=='theatre')return;
  const trail=night.theatre;
  if(key==='ticket'&&!trail.ticket&&t>=840&&t<974&&roomAt(friend)?.key==='theatre'){
    actionButton('把存根放进待领夹',()=>{trail.ticket=t;},'杰米看见存根，去前厅问询');
  }else if(key==='cast'&&trail.ticket&&!trail.signed&&t>=trail.ticket+4&&distance(friend,roomPoint(room,3.1,-1.8))<1.5){
    actionButton('翻到今晚的签领页',()=>{trail.signed=t;},'杰米核对票号，在签领页上签名');
  }else if(key==='theatre'&&trail.signed&&t>=trail.signed+2&&t<985&&roomAt(target)?.key==='theatre'){
    actionButton('把副联还给卢米',()=>queueScene('theatre'),'卢米收起签过字的副联');
  }
}
const incidentScenes={
  studio:{lead:'卢米接下了这批返工件，留在车间交班。',chain:['推车归位','清运交接改道','校样复核','卢米接班']},
  diner:{lead:'为了认领寄存物，卢米在晚灯餐馆多留了一会儿。',chain:['寄存单归还','卢米留下认领']},
  theatre:{lead:'卢米带副联去前厅办理领取，杰米回座位等他。',chain:['存根入夹','杰米离席','核签票号','卢米领单']}
};
function queueScene(key){night.scene={key,at:night.time,closed:false};}
function checkScene(){
  const scene=night.scene;if(!scene||scene.closed||night.time<scene.at+3)return;
  scene.closed=true;const lumi=night.people[0];lumi.dead=true;lumi.died=night.time;lumi.chain=[...incidentScenes[scene.key].chain,'现场意外'];
  night.playing=false;panel='dispatch';releaseLook();snd('chime');
}
function dispatchCard(){
  const scene=incidentScenes[night.scene.key];
  box(0,0,W,H,'#10161bea');plate(315,188,810,416,'#192731',brass,14);
  text('当班来电',370,244,36,ivory,'left',art);text(timeLabel(night.time),1068,244,24,brass,'right');
  text(scene.lead,370,332,22,ivory,'left',family,500,705);
  text('现场发生意外。急救人员随后确认卢米身亡，其他人平安。',370,402,21,dim,'left',family,500,705);
  smallButton(816,487,238,'签收记录',()=>{panel=null;resolve();});
}
