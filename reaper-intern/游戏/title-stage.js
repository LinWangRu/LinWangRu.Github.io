'use strict';
// The lens uses the game's scene graph and renderer; it has its own camera and preview clock.
const townLens=document.createElement('canvas');townLens.width=townLens.height=704;
const lensContext=townLens.getContext('2d',{alpha:false});
const lensCamera=new T.PerspectiveCamera(49,1,.1,205);
const townFigures=group(world);townFigures.visible=false;
let previewCrowd,previewFrame=-Infinity,previousDive=-1;
const lensLook=new T.Vector3();
function renderTownPreview(dive){
  if(!previewCrowd){
    createCity();setPermitRails();
    previewCrowd=publicLife().map((person,i)=>({person,model:makeActor(person,levels[0].people.length+1+i,townFigures)}));
    for(const o of createItems()){const model=makeActor(o,o.id,townFigures);model.position.set(o.x,0,o.z);}
  }
  if(clock-previewFrame<1/24&&abs(dive-previousDive)<.004)return;
  previewFrame=clock;previousDive=dive;
  const t=75+clock*1.5,home=venues[0],d=districts[home.d];
  const cx=d.x+21+4*sin(clock*.15),cz=d.z+38+3*cos(clock*.14);
  lensCamera.position.set(mix(cx,home.door.x+1.7,dive),mix(27+1.2*cos(clock*.14),4.3,dive),mix(cz,home.door.z+3.7,dive));
  lensLook.set(mix(d.x-5,home.door.x,dive),mix(4.1,3.8,dive),mix(d.z-2,home.door.z-2,dive));lensCamera.lookAt(lensLook);
  dynamic.visible=false;townFigures.visible=true;
  for(const {person,model} of previewCrowd){
    setCivilian(person,t);model.position.set(person.x,0,person.z);model.body.rotation.y=person.angle;
    model.body.position.y=.054*abs(sin(person.walk));model.feet.forEach((leg,j)=>leg.rotation.x=.52*sin(person.walk+PI*j));
  }
  updateDistricts(lensCamera.position,t,true,lensCamera.position);
  // Copy this frame immediately, while WebGL's drawing buffer is still valid.
  renderer.setViewport(315,0,810,810);renderer.setScissor(315,0,810,810);renderer.setScissorTest(true);
  try{renderer.render(world,lensCamera);lensContext.drawImage(stage3,315,0,810,810,0,0,704,704);}
  finally{renderer.setScissorTest(false);renderer.setViewport(0,0,1440,810);}
}

const wisps=(()=>{const random=rng(19732);return Array.from({length:36},(_,i)=>({side:i%2?-1:1,offset:275+random()*404,height:105+random()*675,r:.6+random()*2.5,phase:random()*TAU,rate:.16+random()*.27}));})();
function backdropSpirit(x,y,size,phase,t){
  const opacity=.025+.27*Math.pow((1+cos(t*.42+phase))*.5,2.6);
  c.save();c.globalAlpha*=opacity;c.translate(x+14*sin(t*.32+phase),y+10*sin(t*.6+phase));c.scale(size,size);
  const cloth=vgrad(-56,179,'#cbdccc','#94a9a6','#61797b80','#4d696500');
  glow(0,20,59,104,'#acd1bd45');
  path('M-23 -34Q-20 -60 -2 -64Q15 -65 24 -40L31 -10Q34 2 47 18Q36 22 28 14Q30 42 44 62Q52 79 45 97Q37 77 24 72Q43 110 21 126Q22 105 3 84Q2 105 -10 114Q-7 93 -22 77Q-39 63 -36 33L-50 48Q-50 25 -35 4Q-24 -12 -23 -34Z',cloth);
  path('M-19 -27Q-15 -53 -2 -55Q13 -54 18 -30Q14 -20 11 -14Q2 -7 -8 -15Q-17 -20 -19 -27Z','#263c42');
  path('M-19 -28Q-18 -54 -2 -58Q11 -59 19 -42Q8 -51 -2 -48Q-12 -45 -19 -28Z','#dde4cd');
  ink('M-12 -30q4 2 8 1m7 -1q3 -3 7 -3','#a0b9b3',1.3);
  ink('M-18 -10Q-28 23 -14 52T0 91M9 -10Q5 21 23 45T38 83','#d1dfcd65',1.5);c.restore();
}
function ghostLights(t,front){
  for(let i=front?2:0;i<wisps.length;i+=front?5:1){
    if(!front&&i%5===2)continue;
    const f=wisps[i],a=f.phase+t*f.rate,x=720+f.side*(f.offset+13*sin(a*1.3)),y=f.height+17*cos(a)+5*sin(2*a);
    const r=f.r*(1+.22*sin(a*3.7)),teal=i%4!==0;
    glow(x,y,r*7,r*8,teal?'#7bdbc16c':'#c09ee65c');
    local(x,y,()=>{path('M0 2Q-2 1 -1 -1Q1 -3 .4 -5Q4 -2 2 1Q1 2 0 2Z',teal?'#a4eed6':'#cdb7e7');ellipse(.55,.3,.55,1,'#e4f5df');},r*.8,r*.8,.28*sin(2*a));
  }
}
function curtainEdge(y,t,mirror){
  const pull=smooth(sat(y/478));
  return 71+334*Math.pow(1-pull,1.18)+55*Math.pow(sat((y-475)/335),1.5)+sin(t*.63+mirror*.9+y*.009)*(6+8*(1-pull))+3*sin(y*.019+t*.36);
}
function curtainPanel(t,mirror){
  c.save();if(mirror){c.translate(W,0);c.scale(-1,1);}
  // Continuous vertical folds follow the gathering point. The two sides do not move in unison.
  const edge=(y)=>curtainEdge(y,t,mirror),steps=32;
  function fold(u,y){const depth=u*(1-u);return -20+(edge(y)+20)*u+depth*(13*sin(y*.012+u*6+t*.48)+9*sin(u*15+y*.005));}
  function seam(u,reverse=false){for(let j=0;j<=steps;j++){const y=-8+(H+16)*(reverse?steps-j:j)/steps,x=fold(u,y);if(!reverse&&j===0)c.moveTo(x,y);else c.lineTo(x,y);}}
  for(let i=0;i<72;i++){
    const u=i/72,v=(i+1)/72,crest=(1+cos(u*31.4+.4+.15*sin(t*.6+mirror)))*.5,lum=Math.pow(crest,1.65);
    c.beginPath();seam(u);seam(v+.002,true);c.closePath();const base=round(33+62*lum),g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgb(${base+6},${9+round(8*lum)},${23+round(10*lum)})`);g.addColorStop(.52,`rgb(${round(base*.78)},9,23)`);g.addColorStop(.62,`rgb(${round(base*.63)},8,18)`);g.addColorStop(1,`rgb(${base},12,27)`);c.fillStyle=g;c.fill();
    if(i%14===0){c.beginPath();seam(v);c.strokeStyle='#c660613a';c.lineWidth=1.1;c.stroke();}
  }
  c.beginPath();seam(1);c.lineWidth=2.7;c.strokeStyle='#a76c597e';c.stroke();
  const tie=edge(476);
  for(let i=0;i<3;i++){c.beginPath();c.moveTo(-6,452+i*3);c.quadraticCurveTo(tie*.5,478+i*3,tie,477+i*3);c.strokeStyle=i===1?'#c99165':'#75513f';c.lineWidth=i===1?1.6:2.4;c.stroke();}
  const tx=tie+8+3*sin(t*.85+mirror);ink(`M${tie} 479Q${tie+8} 502 ${tx} 526`,'#936d50',2);ellipse(tx,526,3.3,4.1,'#bb9361');
  for(let i=-4;i<=4;i++)ink(`M${tx} 530q${i*.8} 6 ${i*1.1} 15`,'#a77958',1.1);c.restore();
}
function drawCurtainStage(t){
  box(0,0,W,H,vgrad(0,H,'#180f1b','#10161e','#0a1217','#140d16'));
  glow(720,305,560,315,'#253e414f');glow(185,122,392,320,'#65242e44');glow(1250,190,332,390,'#63202f42');
  backdropSpirit(330,385,.93,.3,t);backdropSpirit(1138,308,.83,2.7,t);backdropSpirit(1270,540,.56,1.2,t);
  ghostLights(t,false);curtainPanel(t,0);curtainPanel(t,1);ghostLights(t,true);
}
