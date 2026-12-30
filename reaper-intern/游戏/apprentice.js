'use strict';
// The assignment covers the two adjacent neighborhoods in the northwest.
const permits=[[2,1]];
function permitted(d){const [cols,rows]=permits[level];return d.i%5<cols&&floor(d.i/5)<rows;}
function inPatrol(x,z){const [cols,rows]=permits[level];return x>=-bounds.x&&x<=cols*blockSize-bounds.x&&z>=-bounds.z&&z<=rows*blockSize-bounds.z;}
function patrolDistricts(){return districts.filter(permitted);}
function patrolStreets(){const [cols,rows]=permits[level];return [...avenues.slice(0,rows+1),...streets.slice(0,cols+1),'灯市步行街'];}
const normalClock=3,sprintFactor=2.1;
let placeItem=null,freeCursor=false,lockSerial=0,mouseAnchor=null;
const looking=()=>document.pointerLockElement===canvas;
function releaseLook(){lockSerial++;mouseAnchor=null;if(looking())document.exitPointerLock();}
function canLook(){return screenMode==='play'&&!panel&&!mapPinned&&!placeItem&&!freeCursor&&!night.end;}
function resumeLook(){
  mouseAnchor=null;
  if(!canLook()||looking()||!matchMedia('(pointer:fine)').matches||!canvas.requestPointerLock)return;
  const serial=++lockSerial;
  try {const task=canvas.requestPointerLock();task?.then(()=>{if(serial!==lockSerial&&!canLook()&&looking())document.exitPointerLock();}).catch(()=>{});}catch{}
}
function setCursorMode(){freeCursor=!freeCursor;if(freeCursor)releaseLook();else resumeLook();}
function mouseView(e,point){
  if(e.pointerType!=='mouse'||!canLook()||pointerAction){mouseAnchor=null;return;}
  const last=mouseAnchor;mouseAnchor=point;
  if(!looking()&&(!last||point.y<88||point.y>668||last.y<88||last.y>668))return;
  const dx=looking()?e.movementX:point.x-last.x,dy=looking()?e.movementY:point.y-last.y;
  cameraState.angle+=dx*.0027;cameraState.pitch=limit(cameraState.pitch-dy*.00235,-1.27,1.21);
}
function inspectCard(o){inspect(o);panel='inspect';pointerAction=null;releaseLook();snd('tap');}
function dismiss(){
  if(panel==='dispatch'){panel=null;resolve();return;}
  if(panel){panel=null;focusItem=null;}
  else if(placeItem){placeItem=null;focusItem=null;}
  else if(mapPinned){mapPinned=false;planView=false;}
  else{focusItem=null;}
  pointerAction=null;resumeLook();
}
function inspectionSheet(){
  const o=focusItem;if(!o)return;
  const info=goods[o.kind],ready=night.day===2&&available(o)&&movable(o);
  box(0,0,W,H,'#0710229c');plate(385,163,670,437,'#152436',info.color,17);
  text(propSite(o).name+'   /   物件查验',435,214,18,dim,'left');text(info.label,435,277,45,info.color,'left',art);
  segment(435,314,1004,314,'#ccaa7477');text(info.description,435,354,20,ivory,'left',family,500,563);
  text('可干预时段',435,412,17,brass,'left');text(windowText(o),435,447,20,ivory,'left',family,500,557);
  if(ready){
    smallButton(435,495,163,'选择落点',()=>{placeItem=o;panel=null;releaseLook();});
    const action={spool:'发车',spring:'翻转弹板',record:o.on?'停止播放':'播放唱片'}[o.kind];
    if(action)smallButton(612,495,150,action,()=>{panel=null;interact(o,null);resumeLook();});
  }
  smallButton(813,495,186,'关闭  ·  右键',dismiss);
}
function drawRegalia(step){
  const bob=sin(step*2.8)*3+sin(clock*1.8)*1.8;
  c.save();c.beginPath();c.rect(0,80,W,593);c.clip();
  // Keep the crescent and sleeve in the periphery. The grip follows the staff's diagonal.
  local(1260,490+bob,()=>{
    local(7,-24,scythe,.60,.60,-.38);
    path('M208 207Q132 189 70 150L-23 85Q-36 64 -8 34Q17 10 36 28L123 74Q153 95 207 89Z',vgrad(20,183,'#b28beb','#754ba4','#412c69','#231e47'),rim,5);
    path('M-24 79Q-36 58 -9 30Q7 15 26 20L46 34Q17 36 4 65L-1 92Z','#4b3064',brass,3);
    ink('M8 89Q35 58 44 50M35 86Q89 107 163 157M41 102Q101 162 189 178','#bc91db',2.5);
    path('M-18 67Q-32 64 -38 48L-38 32L-28 21L-16 25L-8 19L7 29L11 43L-1 62Z', '#f2e1c8',rim,3);
    for(let i=0;i<3;i++)local(-35+i*5,34+i*7,()=>box(0,0,25,8,'#ead8bc',rim,4,1.3),1,1,-.31);
    local(65,70,()=>{segment(0,-7,0,9,brass,2);box(-27,7,54,29,'#342746',brass,3,2);text('见习',0,22,16,'#ffe8b7','center',family,700);},1,1,-.14);
  });
  local(117,477-bob,()=>{
    path('M-133 205L-134 90Q-88 82 -53 48L-22 28Q-4 13 16 36L30 64Q33 79 12 92L-31 125Q-62 155 -67 204Z',vgrad(20,186,'#a381cd','#654388','#342651'),rim,5);
    path('M-42 48Q-20 17 -4 23Q17 25 31 58L18 80Q-3 50 -36 61Z','#644375',brass,3);
    ink('M-111 126Q-79 103 -61 76M-91 149Q-59 116 -44 97','#bb94d5',3);
    path('M-9 36L-3 18L10 7Q22 6 26 14L16 26L33 24L37 32L26 46L15 52Z','#f0dfc5',rim,3);
    for(let i=0;i<3;i++)box(14+i*5,16+i*4,10,16,'#e5c9a9',rim,4,1.6);
    local(30,95,lamp,.62,.62,.04*sin(step*2));segment(26,43,30,64,brass,2);
  });c.restore();
}
// The glowing customs cordons mark routes that open in a later contract.
let permitRails=null,permitRailLevel=-1;
function setPermitRails(){
  if(permitRailLevel===level)return;
  if(!permitRails)permitRails=group(world);
  permitRails.clear();permitRailLevel=level;
  const add=(d,x,z,yaw)=>{
    const post=group(permitRails,d.x+x,0,d.z+z);post.rotation.y=yaw;
    post.add(template('patrol-boundary',g=>{
      for(let n=-5;n<=5;n++){
        tube(g,n*9.5,.73,0,.082,.15,1.46,'#4c425b',8);orb(g,n*9.5,1.49,0,.14,.17,.14,'!#b6a4ef');
        if(n<5){rod(g,[n*9.5,1.26,0],[n*9.5+4.75,1.04,0],.019,'!#b894df');rod(g,[n*9.5+4.75,1.04,0],[(n+1)*9.5,1.26,0],.019,'!#b894df');}
      }
    }));citySign(post,'巡区边界',0,1.95,0,3.6,.85,0,'#49324f');
  };
  const [cols,rows]=permits[level];for(const d of patrolDistricts()){
    if(d.i%5===cols-1&&cols<5)add(d,47.9,0,-PI/2);
    if(floor(d.i/5)===rows-1&&rows<4)add(d,0,47.9,PI);
  }
}
