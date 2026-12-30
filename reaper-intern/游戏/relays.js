'use strict';
// Each station changes another object's state in the room. Only committed changes count.
const relays={
  studio:[
    {x:-4.7,z:1.7,name:'折纸台',verb:'放飞送版纸鹤',event:'纸鹤送空版',clue:'纸沿盖着一枚星历印务的邮戳。'},
    {x:3.9,z:1.7,name:'月纹滚筒',verb:'滚印月纹',event:'滚筒印出月纹底片',clue:'铜滚筒边缘沾着银墨。'},
    {x:0,z:-2.6,name:'幽灵复写机',verb:'合上复写框',event:'复写框收影',clue:'框下的玻璃映着校样台。'}
  ],
  theatre:[
    {x:-5.5,z:-1.7,name:'返场铃',verb:'敲演员返场铃',event:'返场铃响',clue:'木柄上系着演员的红丝带。'},
    {x:5.2,z:-2.65,name:'侧台回声镜',verb:'将回声转向主幕',event:'侧台镜接住应词',clue:'镜框在台词响起时会轻轻颤动。'},
    {x:0,z:-2.6,name:'镜幕提词器',verb:'落下独角影幕',event:'影幕凭回声收影',clue:'墨色的幕布垂在提词窗里。'}
  ]
};
const relayStops=Object.entries(relays).flatMap(([room,stations])=>stations.map((s,step)=>({...roomPoint(room,s.x,s.z),room,step,label:s.name,tag:'rite'})));
function relayRadius(room){return room==='theatre'?3.4:2.55;}
function jamieCue(p,t){
  const cue=night.relays.theatre[0];
  if(!cue||p.name!=='杰米'||t<cue.at||t>=989.8)return null;
  const mark=roomPoint('theatre',4.45,-1.62);
  const fraction=sat((t-cue.at)/3);
  if(t>=985){const home=roomPoint('theatre',1.25,5.3),f=sat((t-985)/4.8);return {x:mix(mark.x,home.x,f),z:mix(mark.z,home.z,f),activity:'应词后赶去散场',heading:Math.atan2(home.x-mark.x,home.z-mark.z)};}
  return {x:mix(cue.x,mark.x,fraction),z:mix(cue.z,mark.z,fraction),activity:fraction<1?'听见返场铃，走向侧台':'在侧台念返场词',heading:fraction<1?Math.atan2(mark.x-cue.x,mark.z-cue.z):null};
}
function relayBlock(room,step){
  const trail=night.relays[room],s=relays[room];
  if(step<trail.length)return '这次干预已经生效。';
  if(step>trail.length)return '装置尚未响应。';
  if(room==='studio'){
    if(step===1&&night.time<trail[0].at+3)return '纸鹤还在途中。';
    if(step===2&&night.time<trail[1].at+2)return '底片正在滑入复写框。';
  }else{
    const friend=night.people.find(p=>p.name==='杰米');
    if(night.time<845||night.time>=985||!friend||roomAt(friend)?.key!=='theatre')return '后台没有回应。';
    if(step===1&&(night.time<trail[0].at+3||distance(friend,roomPoint(room,4.45,-1.62))>1.15))return '镜面没有回声。';
    if(step===2&&night.time<trail[1].at+2)return '尾音还没有传到主幕。';
  }
  return '';
}
function relaySheet(q){
  const {room,step}=q,stations=relays[room],station=stations[step],trail=night.relays[room],blocked=relayBlock(room,step);
  box(0,0,W,H,'#070e20cb');plate(318,134,804,495,'#192537',brass,18);
  text(rooms[room].title,365,184,21,mint,'left');text(station.name,365,247,42,ivory,'left',art);
  text(station.clue,365,306,21,ivory,'left',family,500,700);
  text(trail[step]?'已操作　'+timeLabel(trail[step].at):'当前状态　'+(blocked?'静止':'可操作'),365,392,23,brass,'left');
  smallButton(620,461,252,station.verb,()=>commitRelay(q),!blocked);
  smallButton(895,461,159,'关闭 · 右键',dismiss);
  text(q.msg||blocked||'',720,563,19,mint);
}
function commitRelay(q){
  const {room,step}=q;if(relayBlock(room,step))return;
  const station=relays[room][step],trail=night.relays[room];
  const anchor=roomPoint(room,station.x,station.z);
  const caught=step===2?night.people.filter(p=>!p.dead&&distance(p,anchor)<relayRadius(room)):[];
  if(step===2&&!caught.length){q.msg='阵纹内没有人影。';return;}
  checkpoint();
  const entry={at:night.time,event:station.event};
  if(room==='theatre'&&step===0){const friend=night.people.find(p=>p.name==='杰米');entry.x=friend.x;entry.z=friend.z;}
  trail.push(entry);night.actions++;night.lastRelay=night.time;
  night.puzzle=null;panel=null;night.playing=true;
  snd(step===2?'lantern':room==='studio'?'wood':'chime');
  if(step===2){
    const chain=trail.map(e=>e.event);
    if(room==='theatre')chain.splice(1,0,'杰米离席应词');
    night.ritualPar=3;for(const p of caught)kill(p,{chain});night.end=1.25;
  }else logEvent(station.event,mint);
  resumeLook();
}
function buildRelayProps(r){
  const g=r.g,studio=r.key==='studio',st=relays[r.key];
  for(let i=0;i<2;i++){
    const {x,z,name}=st[i],base=group(g,x,0,z);
    if(!studio){tube(base,0,.53,0,.16,.29,1.05,bronze);tube(base,0,.08,0,.43,.49,.16,slate);r.solids.push({...roomPoint(r.key,x,z),w:.72,depth:.72});}
    if(studio&&i===0){block(base,0,1.08,0,.85,.12,.68,bronze);for(let n=0;n<4;n++)block(base,.06,1.18+n*.025,0,.60,.018,.44,linen);}
    if(studio&&i===1){for(let n=-1;n<=1;n++){tube(base,0,1.28,n*.22,.12,.12,.88,bronze).rotation.z=PI/2;}for(const sign of [-1,1])block(base,sign*.47,1.18,0,.08,.45,.76,slate);}
    if(!studio&&i===0){tube(base,0,1.42,0,.13,.39,.49,brass);orb(base,0,1.17,0,.09,.11,.09,bronze);}
    if(!studio&&i===1){orb(base,0,1.76,0,.42,.61,.08,bronze);orb(base,0,1.76,.07,.35,.53,.055,'!#aeded6');}
    bake(base);citySign(g,name,x,2.32,z,1.6,.38,0,'#493e4c');
  }
  const token=group(g);r.relayToken=token;
  if(studio){for(const sign of [-1,1]){const wing=block(token,sign*.23,0,0,.53,.035,.32,linen);wing.rotation.z=sign*.45;}poly(token,0,-.03,-.16,.12,.11,.28,brass);}
  else{for(let i=0;i<3;i++)hoop(token,0,0,i*.12,.18-i*.034,.016,'!#bdeeed').rotation.x=0;}
  const film=group(g);r.relayFilm=film;block(film,0,0,0,.79,.048,.53,'!#a5e5dd');hoop(film,0,.031,0,.17,.016,bronze);film.visible=false;
}
function drawRelayProps(room){
  if(!room?.relayToken||level!==0)return;
  const key=room.key,trail=night.relays[key],s=relays[key];
  const studio=key==='studio',token=room.relayToken,film=room.relayFilm;
  const start=trail[0],second=trail[1];token.visible=studio?!second:!!second&&!trail[2];film.visible=studio&&!!second&&!trail[2];
  const obj=studio&&second?film:token;
  const from=second?s[1]:s[0],to=second?s[2]:s[1],f=second?sat((night.time-second.at)/2):start?sat((night.time-start.at)/3):0;
  obj.position.set(mix(from.x,to.x,f),1.42+sin(PI*f)*(studio ? .73 : 1.12),mix(from.z,to.z,f));
  obj.rotation.y=Math.atan2(to.x-from.x,to.z-from.z);obj.rotation.z=.12*sin(2*PI*f);
}
