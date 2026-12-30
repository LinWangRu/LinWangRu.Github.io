'use strict';
// The atlas and the first person scene read the same street and building footprints.
const cityChunks=[],signMaterials=new Map(),vehicleModels=[],lampPoints=[];
function citySign(parent,name,x,y,z,width,height,turn=0,tint='#183442'){
  const key=name+tint;
  if(!signMaterials.has(key)){
    const map=canvasMap(()=>{
      box(0,0,512,128,tint);
      box(6,6,500,116,null,'#ffcf81',5,4);
      diamond(33,64,8,brass);diamond(479,64,8,brass);
      text(name,256,65,70,'#ffedb5','center',family,700,396);
    },512,128);
    signMaterials.set(key,new T.MeshBasicMaterial({map}));
  }
  const board=mesh(parent,geometry('plane',()=>new T.PlaneGeometry()),signMaterials.get(key),x,y,z);
  board.scale.set(width,height,1);board.rotation.y=turn;
}
function facade(g,b){
  const w=b.w,h=b.h,z=b.depth*.5;
  const plaster=['#e1b995','#e6ccac','#abb7ab','#c6b4bc','#e6c49e','#b3c4cf'][mod(round(w+h),6)];
  const color=b.color;
  block(g,0,h/2,0,w,h,b.depth,plaster);
  block(g,0,.32,0,w+.08,.64,b.depth+.08,'#5e5360');
  for(let y=3.9;y<h;y+=3.1)block(g,0,y,0,w+.29,.18,b.depth+.23,'#a08a79');
  for(const s of [-1,1]){
    block(g,s*(w/2-.19),h/2,z+.06,.34,h,.22,color);
    block(g,0,h+.89,s*b.depth*.25,w+.7,.36,b.depth*.54,'#423e53').rotation.x=s*.24;
    for(let j=-1;j<=1;j++)for(let y=2.07;y<h-.6;y+=3.1){
      block(g,s*(w/2+.012),y,j*b.depth*.28,.07,1.74,1.41,'#56536a');
      block(g,s*(w/2+.062),y,j*b.depth*.28,.05,1.52,1.16,(j+floor(y))%3?'#395769':saffron);
      block(g,s*(w/2+.12),y-.9,j*b.depth*.28,.24,.12,1.56,'#f2cfaa');
    }
  }
  block(g,0,h-.08,0,w+.55,.36,b.depth+.62,color);
  block(g,0,h+1.6,0,w+.2,.27,.58,'#574453');
  block(g,w*.3,h+1.03,1,.95,2.77,.85,'#775152');block(g,w*.3,h+2.49,1,1.16,.3,1.09,slate);
  const bays=floor(w/2.6);
  for(let j=0;j<bays;j++){
    const x=(j-(bays-1)/2)*w/(bays+.12);
    for(let y=5.5;y<h-.3;y+=3.1){
      block(g,x,y,z+.063,1.64,2.13,.14,color);
      block(g,x,y,z+.147,1.34,1.87,.036,(j+floor(y))%4?'#314962':'!#ffce80');
      block(g,x,y,z+.182,.058,1.95,.066,'#e4d0b9');
      block(g,x,y+.29,z+.179,1.47,.083,.06,'#dbc2ad');
      block(g,x,y-1.1,z+.24,1.97,.149,.47,'#f6dda9');
      if(j%2===0){
        block(g,x,y-.87,z+.35,1.38,.38,.31,timber);
        for(let n=-2;n<=2;n++)poly(g,x+n*.269,y-.61,z+.35,.18,.16,.2,n%2?'#b54a53':'#54784f');
      }
    }
  }
  for(const s of [-1,1]){
    const w2=w*.5-1.73,center=s*(w/4+.51);
    block(g,center,1.635,z+.08,w2,2.68,.17,color);
    block(g,center,1.63,z+.185,w2-.32,2.31,.085,'#304657');
    block(g,center,2.17,z+.247,w2-.24,.075,.1,bronze);
    for(let i=0;i<4;i++){
      const x=center+(i-1.5)*(w2-.24)/4;
      block(g,x,2.5,z+.245,(w2-.32)/4-.06,.51,.034,'!#ffcd84');
      block(g,x,1.37,z+.243,.068,1.79,.08,bronze);
      block(g,x+.15,.83,z+.264,.14,.52+.27*(i%2),.11,'#ba8664');
    }
  }
  block(g,0,1.52,z+.108,2.09,3.04,.21,timber);
  for(let s of [-1,1]){
    block(g,s*.465,1.57,z+.226,.81,2.66,.08,color);
    block(g,s*.465,1.95,z+.271,.63,1.38,.036,'#273c51');
    orb(g,s*.162,1.31,z+.342,.07,.07,.076,saffron);
  }
  const strips=round(w/.61);
  for(let j=0;j<strips;j++){
    const x=(j+.5)*w/strips-w/2,tint=j%2?'#ffe0a2':color;
    block(g,x,3.42,z+.71,w/strips+.01,.11,1.64,tint).rotation.x=.28;
    block(g,x,3.05,z+1.48,w/strips+.01,.34,.079,tint);
  }
  if(b.style===3){
    block(g,0,h+3,0,5,8,5,color);tube(g,0,h+9,0,.09,4,5,slate,4).rotation.y=PI/4;
    const dial=group(g,0,h+4.3,2.54);
    tube(dial,0,0,0,1.91,1.91,.13,saffron,28).rotation.x=PI/2;
    rod(dial,[0,0,.11],[.99,.27,.11],.09,slate);rod(dial,[0,0,.11],[0,1.5,.11],.067,slate);
  }else if([1,4,10,18].includes(b.style)){
    for(let i=-2;i<=2;i++)tube(g,i*2.66,8.12,z+.23,.28,.39,8,'#f1d6ab');
    orb(g,0,h+.25,0,5.36,4,5.36,'#34676c');tube(g,0,h+4.43,0,.017,.18,2.7,bronze);
  }else if([2,15,19].includes(b.style)){
    for(let i=-1;i<=1;i++)tube(g,i*3.4,h+2.5,-3,.62,.92,7,timber);
  }
}
function fruitStand(g,color){
  block(g,0,.56,0,3,1.1,1.18,timber);block(g,0,1.1,0,3.2,.18,1.38,bronze);
  for(let i of [-1,1])block(g,1.38*i,1.34,-.39,.1,2.67,.1,bronze);
  for(let j=-4;j<=4;j++){
    const tint=j%2?'#ffe4b8':color;
    block(g,j*.376,2.55,0,.385,.115,2.06,tint).rotation.x=.21;
    block(g,j*.376,2.19,1,.38,.34,.085,tint);
    for(let a=-1;a<2;a++)poly(g,j*.31,1.33,a*.35,.2,.21,.19,['#eabd3b','#ab3544','#72a36a'][a+1]);
  }
}
function treeModel(g,tint){
  tube(g,0,1.8,0,.168,.265,3.6,timber,7);
  for(let j=0;j<7;j++){
    const a=j*2.41;
    poly(g,cos(a)*1.01,3.48+.57*sin(a*3),sin(a)*1.01,1.27,1.68,1.35,j%2?tint:'#287369');
  }
  poly(g,0,4.86,0,1.51,1.53,1.56,tint);
}
function streetLamp(g){
  tube(g,0,1.65,0,.064,.106,3.3,slate);tube(g,0,.33,0,.178,.24,.66,slate);
  tube(g,0,3.56,0,.32,.24,.62,saffron,6);tube(g,0,4.025,0,.067,.42,.35,slate,6);
  for(let i=0;i<6;i++)rod(g,[.23*cos(i*PI/3),3.25,.23*sin(i*PI/3)],[.32*cos(i*PI/3),3.86,.32*sin(i*PI/3)],.022,slate);
}
function placeModel(parent,name,fn,x,z,angle=0){
  const model=template(name,fn);parent.add(model);model.position.set(x,0,z);model.rotation.y=angle;return model;
}
const paving=canvasMap(()=>{
  box(0,0,512,512,'#685d63');
  const r=rng(840);
  for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
    const x=i*64+32*(j%2),y=j*32;
    box(x+1,y+1,62,30,['#948682','#a59790','#9a8e8c','#a1948d'][floor(r()*4)],null,1);
    box(x+2,y+2,60,1,'#ffdda876');
  }
  grain(512,512,51,.12);
});
paving.wrapS=paving.wrapT=T.RepeatWrapping;paving.repeat.set(11,11);paving.anisotropy=4;
const sidewalk=new T.MeshLambertMaterial({map:paving});
const squareSurface=new T.MeshLambertMaterial({map:roadTexture});
const asphalt=canvasMap(()=>{
  box(0,0,512,512,'#3a4152');grain(512,512,914,.19);
});
asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping;asphalt.repeat.set(48,38.4);
plane(world,0,-.06,0,484,388,new T.MeshLambertMaterial({map:asphalt}));
function dressBlock(d){
  const g=group(world,d.x,0,d.z),detail=group(g),batch=group(detail);
  cityChunks.push({g,d,detail});
  plane(g,0,0,0,86,86,sidewalk);plane(g,0,.012,0,28,15.75,squareSurface);
  for(const b of d.buildings){
    const x=b.x-d.x,z=b.z-d.z;
    const color=b.style>=0?d.color:palettes[mod(d.i+round(x+z),8)];
    const key=[b.w,b.h,b.style,color].join('/');
    placeModel(g,key,part=>facade(part,{...b,color}),x,z,b.turn);
    if(b.style>=0)placeModel(g,'landmark'+d.i,part=>landmark(part,d.i,b.h),x,z,b.turn);
    const front=z+cos(b.turn)*(b.depth/2+.47);
    citySign(detail,b.name,x,4.45,front,b.style>=0?6:4.55,1.15,b.turn,color);
  }
  for(const x of [-9.5,-5,5,9.5]){
    const color=x<0?'#bc4b4d':d.color;
    const stall=stallFor(d.i,x);placeModel(detail,'booth'+stall+color,part=>districtBooth(part,stall,color),x,-10);
  }
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      for(const i of [18,29,38]){
        const tint=i===29?'#df8b42':'#58975e';
        placeModel(detail,'tree'+tint,part=>treeModel(part,tint),i*s,8*t);
      }
      for(const [x,z] of [[12,7],[6,20],[6,40]]){
        placeModel(detail,'lamp',streetLamp,s*x,t*z);
        lampPoints.push(atDistrict(d,s*x,t*z));
      }
      const bench=group(batch,7*s,0,t*27);
      for(let j=-1;j<=1;j++)block(bench,j*.18,.52,0,.15,.1,2.41,timber);
      for(let j of [-1,1])block(bench,0,.27,j*.89,.55,.54,.099,slate);
      for(const y of [.76,.98])block(bench,s*.27,y,0,.08,.16,2.42,timber);
    }
    for(let j=-11;j<12;j++){
      block(batch,j*3.61,-.001,s*42.93,3.59,.094,.19,'#d5c4a8');
      block(batch,s*42.93,-.001,j*3.61,.19,.094,3.59,'#d5c4a8');
      if(abs(j)>1){
        block(batch,j*3.6,-.049,s*47.96,1.95,.016,.082,'#ffd27c');
        block(batch,s*47.96,-.049,j*3.6,.082,.016,1.95,'#ffd27c');
      }
    }
    for(let j=0;j<6;j++){
      block(batch,0,-.048,s*(43.42+j*.81),5.4,.019,.43,'#ecdebf');
      block(batch,s*(43.42+j*.81),-.048,0,.43,.019,5.4,'#ecdebf');
    }
    for(let k of [-1,1]){
      const post=group(batch,s*42,0,k*42);
      tube(post,0,1.9,0,.073,.114,3.8,slate,8);block(post,0,3.45,0,.55,1.52,.58,slate);
      for(let j=0;j<3;j++){
        const y=3.91-j*.47;
        orb(post,0,y,k*.294,.173,.173,.064,'#433840');orb(post,s*.294,y,0,.064,.173,.173,'#433840');
      }
    }
    citySign(detail,avenues[floor(d.i/5)+(s>0?1:0)],-3.77,2.6,s*41,3.5,.91,s>0?PI:0);
    citySign(detail,streets[d.i%5+(s>0?1:0)],s*41,2.6,3.77,3.5,.91,s>0?-PI/2:PI/2);
    for(const [x,z] of [[-3.77,41*s],[41*s,3.77]])tube(batch,x,1.3,z,.06,.07,2.6,slate,7);
  }
  if([7,17].includes(d.i))for(const side of [-1,1]){
    block(batch,side*24,.015,24,27,.03,27,'#468362');
    for(let j=0;j<14;j++)placeModel(detail,'tree#58975e',part=>treeModel(part,'#58975e'),side*(14+(j%4)*7),14+floor(j/4)*7);
  }
  // A named gateway marks the north exit of each pedestrian square.
  for(let s of [-1,1]){
    block(batch,s*3.13,2.42,-9.45,.25,4.84,.25,timber);
    block(batch,s*3.13,.38,-9.45,.44,.76,.44,slate);
    rod(batch,[s*3.13,3.24,-9.45],[s*2,4.51,-9.45],.083,bronze);
  }
  block(batch,0,4.63,-9.45,7.19,.27,.49,slate);
  citySign(detail,d.name,0,4.17,-9.27,5.12,1.2,0,'#1a494c');
  for(let k=-14;k<14;k++){
    const y=5.22-.63*cos(k*.43);
    rod(batch,[k,y,-8],[k+1,5.22-.63*cos((k+1)*.43),-8],.018,slate);
    if(k%2)orb(batch,k,y-.13,-8,.128,.177,.128,k%3?saffron:'!#ff8266');
    else tube(batch,k,y-.25,-8,.231,.012,.46,k%4?'#e25d4a':'#299583',4);
  }
  bake(batch);
}
function carBody(g,n){
  const col=['#b84c46','#ddab59','#37637c','#397262'][n],bus=n===3;
  const len=bus?6.6:3.84;
  block(g,0,.625,0,1.77,.84,len,col);block(g,0,1.333,-.1,1.591,bus?1.41:.76,bus?6.38:2.17,col);
  block(g,0,bus?2.055:1.742,-.1,1.65,.116,bus?6.52:2.31,'#efd8ae');
  block(g,0,1.36,bus?3.109:1.01,1.42,bus?.98:.51,.059,'#273d54');
  for(const s of [-1,1]){
    for(let k=0;k<(bus?5:2);k++)block(g,s*.806,bus?1.449:1.364,k*1.05-(bus?2.2:.64),.049,bus?.96:.48,.88,'#273d54');
    for(const t of [-1,1]){
      tube(g,s*.842,.363,t*(len*.32),.39,.39,.23,slate).rotation.z=PI/2;
      tube(g,s*.97,.363,t*(len*.32),.218,.218,.045,bronze).rotation.z=PI/2;
      block(g,s*.585,.776,t*(len*.5),.33,.176,.1,t>0?'!#ffed9f':'!#ff453d');
    }
  }
}
const signalBulbs=[];
function createCity(){
  if(cityChunks.length)return;
  for(const d of districts){
    dressBlock(d);
    for(const s of [-1,1])for(const t of [-1,1])for(const horiz of [true,false]){
      const x=d.x+s*(horiz?42.32:42),z=d.z+t*(horiz?42:42.32);
      const bulb=orb(world,x,3.91,z,.16,.16,.16,'!#fd685a');
      signalBulbs.push({bulb,horiz});
    }
  }
  for(const car of traffic)vehicleModels.push(placeModel(world,'car'+car.variant,g=>carBody(g,car.variant),0,0));
  const trim=group(world);
  for(const s of [-1,1]){
    block(trim,0,.49,s*193,488,.98,.31,slate);block(trim,s*241,.49,0,.31,.98,386,slate);
    for(let i=-11;i<=11;i++){
      poly(trim,i*30,-8,s*242,54,32+18*sin(i*4),38,'#465972');
      poly(trim,s*297,-8,i*31,50,48+24*cos(i*2),48,'#465972');
    }
  }
  bake(trim);
}
const sky=mesh(world,geometry('sky',()=>new T.SphereGeometry(168,32,16)),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{tone:{value:0}},
  vertexShader:'varying vec3 unit;void main(){unit=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 unit;uniform float tone;void main(){
    vec3 n=normalize(unit);float y=smoothstep(-.13,.82,n.y);
    vec3 day=mix(vec3(.99,.76,.53),vec3(.16,.58,.77),y);
    vec3 ghost=mix(vec3(.65,.59,.78),vec3(.055,.14,.31),y);
    vec3 col=mix(ghost,day,tone);float dist=length(n-normalize(vec3(-.2,.44,-1.)));
    col+=vec3(1.,.866,.55)*(.57*exp(-dist*11.)+.84*(1.-smoothstep(.05,.054,dist)));
    gl_FragColor=vec4(col,1.);}`
}),0,0,0);
sky.renderOrder=-10;
world.fog=new T.FogExp2('#807999',.012);
function updateDistricts(){
  const p=cameraState.guide,t=night.time;
  const sun=sin(t/dayLength*PI),day=night.day===2;
  sky.position.copy(camera.position);sky.material.uniforms.tone.value=day?.53+.47*sun:.09+.23*sun;
  world.fog.color.set(day?'#efc799':'#8587ad');
  skyLight.intensity=day?1.74:1.49;skyLight.color.set(day?0xffe6c8:0xbbd8ff);
  sun3.position.set(9*cos(t/840*PI),4+9*sun,5);sun3.intensity=day?2.33:1.6;
  moon3.intensity=day?.89:1.32;
  for(const {g,d,detail} of cityChunks){
    const dist=distance(p,d);g.visible=dist<188;detail.visible=dist<110&&permitted(d);districtVeil(cityChunks[d.i]);
  }
  traffic.forEach((car,i)=>{
    const pos=trafficAt(car,t),model=vehicleModels[i];model.visible=distance(pos,p)<113;
    if(!model.visible)return;
    model.position.set(pos.x,-.04,pos.z);model.rotation.y=car.horizontal?car.direction*PI/2:car.direction<0?PI:0;
  });
  for(const {bulb,horiz} of signalBulbs){
    bulb.visible=distance(bulb.position,p)<80;
    if(!bulb.visible)continue;
    const green=mod(t,24)<12===horiz;
    bulb.position.y=green?2.97:3.91;bulb.material=shade3(green?'!#7ffeba':'!#ff6859');
  }
}
