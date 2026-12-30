'use strict';
const T=THREE;
const stage3=document.createElement('canvas');
canvas.before(stage3);
const renderer=new T.WebGLRenderer({canvas:stage3,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setSize(1440,810,false);
const world=new T.Scene();
const camera=new T.PerspectiveCamera(68,16/9,.055,196);
const mats=new Map(),shapes=new Map();
function group(parent,x=0,y=0,z=0){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
}
function geometry(key,fn){if(!shapes.has(key))shapes.set(key,fn());return shapes.get(key);}
function shade3(col){
  if(typeof col!=='string')return col;
  if(!mats.has(col))mats.set(col,col.startsWith('!')?new T.MeshBasicMaterial({color:col.slice(1)}):new T.MeshLambertMaterial({color:col,flatShading:true}));
  return mats.get(col);
}
function mesh(g,geo,color,x,y,z){
  const o=new T.Mesh(geo,shade3(color));o.position.set(x,y,z);g.add(o);return o;
}
function block(g,x,y,z,a,b,d,color){
  const o=mesh(g,geometry('cube',()=>new T.BoxGeometry()),color,x,y,z);o.scale.set(a,b,d);return o;
}
function orb(g,x,y,z,a,b,d,color){
  const o=mesh(g,geometry('orb',()=>new T.SphereGeometry(1,12,9)),color,x,y,z);o.scale.set(a,b,d);return o;
}
function poly(g,x,y,z,a,b,d,color){
  const o=mesh(g,geometry('stone',()=>new T.DodecahedronGeometry(1)),color,x,y,z);o.scale.set(a,b,d);return o;
}
function tube(g,x,y,z,top,btm,h,color,n=14){
  const geo=geometry(`c${top},${btm},${n}`,()=>new T.CylinderGeometry(top,btm,1,n));
  const o=mesh(g,geo,color,x,y,z);o.scale.y=h;return o;
}
function hoop(g,x,y,z,r,thick,color){
  const o=mesh(g,geometry(`hoop${r},${thick}`,()=>new T.TorusGeometry(r,thick,6,24)),color,x,y,z);o.rotation.x=PI/2;return o;
}
function rod(g,a,b,r,color){
  const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);
  const center=p.lerp(q,.5);
  const o=tube(g,center.x,center.y,center.z,r,r,v.length(),color,7);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;
}
// Bake rigid faceted pieces into a single draw call per material family.
const litBatch=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
const brightBatch=new T.MeshBasicMaterial({vertexColors:true});
function bake(g){
  const buffers=[[],[]];g.updateWorldMatrix(true,true);
  const inv=g.matrixWorld.clone().invert(),v=new T.Vector3();
  g.traverse(obj=>{
    if(!obj.isMesh)return;
    const b=buffers[obj.material.isMeshBasicMaterial?1:0];
    const mat=new T.Matrix4().multiplyMatrices(inv,obj.matrixWorld),p=obj.geometry.attributes.position;
    const idx=obj.geometry.index,col=obj.material.color;
    for(let i=0;i<(idx?idx.count:p.count);i++){
      v.fromBufferAttribute(p,idx?idx.getX(i):i).applyMatrix4(mat);
      b.push(v.x,v.y,v.z,col.r,col.g,col.b);
    }
  });
  g.clear();
  buffers.forEach((data,i)=>{
    if(!data.length)return;
    const geo=new T.BufferGeometry(),buf=new T.InterleavedBuffer(new Float32Array(data),6);
    geo.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0));geo.setAttribute('color',new T.InterleavedBufferAttribute(buf,3,3));
    if(!i)geo.computeVertexNormals();
    geo.userData.baked=true;mesh(g,geo,i?brightBatch:litBatch,0,0,0);
  });
}
const timber='#663946',bronze='#c7824b',saffron='!#ffd077',slate='#1c223a',rose='#b53547';
function canvasMap(draw,w=512,h=512){
  const map=new T.CanvasTexture(surface(w,h,draw,1));map.colorSpace=T.SRGBColorSpace;return map;
}
const contactMap=canvasMap(()=>glow(64,64,64,64,'#100e28eb'),128,128);
const contact=new T.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false});
function plane(parent,x,y,z,w,h,material){
  const m=mesh(parent,geometry('plane',()=>new T.PlaneGeometry()),material,x,y,z);m.rotation.x=-PI/2;m.scale.set(w,h,1);return m;
}
function shadow3(g,x,z,w,h){return plane(g,x,.016,z,w,h,contact);}
function bricks(){
  const r=rng(165);
  box(0,0,2048,1152,'#433946');
  for(let j=0;j<24;j++)for(let i=-1;i<32;i++){
    const x=i*64+(j%2)*32,y=j*48;
    const col=['#877880','#89797b','#928384','#87757a','#817582','#92807e'][floor(r()*6)];
    box(x+1,y+1,62,46,col,null,6);
    box(x+3,y+2,58,2,'#e5bf9c56',null,1);box(x+4,y+43,55,3,'#32264259');
    for(let k=0;k<4;k++)ellipse(x+8+r()*46,y+7+r()*33,2+r()*4,1.1,'#46364134');
    if(r()<.17)ink(`M${x+1} ${y+21}l10 4 3 -5 9 2`,'#44374479',1.2);
  }
  for(const y of [142,1008]){
    box(0,y-15,2048,30,'#504354','#c7905d');
    for(let i=0;i<64;i++)diamond(16+i*32,y,7,'#9c7161','#ffdb8c');
  }
  for(const x of [244,1804]){
    box(x-15,0,30,1152,'#504354','#c7905d');
    for(let i=0;i<36;i++)diamond(x,i*32+16,7,'#ad7c65');
  }
  for(let radius of [172,190,207])ring(1024,576,radius,'#f9d59047',4);
  for(let i=0;i<16;i++)local(1024,576,()=>{path('M0 -175L16 -66L0 -23L-16 -66Z','#fbe0a223','#ffebb243',2);diamond(0,-198,5,'#ffe6a18a');},1,1,i*PI/8);
  glow(1024,567,966,590,'#ffbf6248');
  for(let x of [89,485,976,1530,1910])for(let y of [107,1094])glow(x,y,238,228,'#ff922691');
  box(0,0,2048,1152,vgrad(0,1152,'#17152fd6','#19152d00','#19152d00','#19152d00','#17152fa9'));
  grain(2048,1152,37,.075);
}
const roadTexture=canvasMap(bricks,2048,1152);
const skyLight=new T.HemisphereLight(0xfff1dd,0xb294cf,1.79);
world.add(skyLight);
const sun3=new T.DirectionalLight(0xffe1bd,2.06);sun3.position.set(-5,10,5);world.add(sun3);
const moon3=new T.DirectionalLight(0x82cbff,1.26);moon3.position.set(6,5,-7);world.add(moon3);
const models=new Map();
function template(name,draw){
  if(!models.has(name)){
    const master=new T.Group();draw(master);bake(master);models.set(name,master);
  }
  return models.get(name).clone();
}
function giantFruit(g){
  for(let j=0;j<10;j++){
    const a=j*PI/5;
    orb(g,.32*cos(a),0,.32*sin(a),.394,.65,.394,j%2?'#ea6820':'#fd901e');
  }
  tube(g,0,.67,0,.073,.115,.34,'#537443',7).rotation.z=-.35;
  orb(g,.15,.677,.06,.24,.052,.13,'#67933a').rotation.y=-.4;
}
const propBuilders={
  seal(g){
    tube(g,0,.13,0,.58,.76,.26,bronze,24);tube(g,0,.30,0,.68,.46,.09,'#b6b095',24);
    hoop(g,0,.36,0,.52,.03,'!#8cd9bc');rod(g,[.65,.034,0],[1.55,.034,0],.025,bronze);
    hoop(g,4,.033,0,2.45,.033,'!#9ad5bf');
  },
  peel(g){
    for(let j=0;j<4;j++){
      const tip=group(g);tip.rotation.y=j*PI/2+.29;
      rod(tip,[0,.26,0],[.37,.07,.04],.097,'#f2ac16');
      rod(tip,[.37,.07,.04],[.52,.12,.04],.064,'#ffe53b');
      orb(tip,.55,.13,.04,.055,.055,.048,timber);
    }
    tube(g,0,.315,0,.048,.195,.47,'#ffdd32',8).rotation.z=-.26;
    orb(g,.066,.55,0,.077,.077,.068,timber);
  },
  spool(g){
    block(g,0,.421,0,.8,.46,1.23,'#467b94');block(g,0,.715,-.21,.74,.37,.63,'#c55232');
    block(g,0,.736,.12,.58,.225,.042,'#97e6fb');
    for(const s of [-1,1]){
      orb(g,.223*s,.445,.622,.092,.093,.045,saffron);
      for(let j of [-1,1]){
        tube(g,.42*s,.241,.36*j,.24,.24,.183,slate).rotation.z=PI/2;
        tube(g,.51*s,.241,.36*j,.117,.117,.041,bronze).rotation.z=PI/2;
      }
    }
    rod(g,[0,.75,-.31],[0,1.31,-.31],.033,bronze);
    for(let s of [-1,1])hoop(g,.139*s,1.39,-.31,.141,.038,bronze).rotation.x=0;
    rod(g,[.13,.7,.426],[.13,1.34,.426],.022,slate);
    block(g,.13,1.235,.626,.04,.26,.432,'#f46735');
  },
  fish(g){
    tube(g,0,.09,0,.56,.4,.14,'#fff6c8',22);hoop(g,0,.16,0,.49,.035,bronze);
    orb(g,.06,.235,0,.32,.11,.17,'#369fbe');orb(g,.08,.31,.02,.26,.042,.106,'#81dcf0');
    tube(g,-.3,.24,0,.03,.17,.24,'#1683ab',3).rotation.z=-PI/2;
    orb(g,.23,.331,.025,.047,.027,.047,slate);
    for(let z of [-.3,.29])tube(g,0,.19,z,.12,.12,.06,'#ffb124');
  },
  cat(g){
    const fur='#292141';
    orb(g,0,.38,-.17,.32,.36,.47,fur);orb(g,0,.77,.25,.43,.408,.4,fur);
    tube(g,0,.54,.18,.32,.31,.11,rose);orb(g,0,.53,.53,.09,.09,.088,saffron);
    for(let s of [-1,1]){
      tube(g,s*.27,1.112,.22,.012,.208,.43,fur,4).rotation.z=-s*.29;
      tube(g,s*.27,1.11,.33,.01,.118,.27,'#cf6683',3).rotation.z=-s*.26;
      orb(g,s*.172,.799,.606,.085,.119,.038,'!#ffe255');orb(g,s*.168,.792,.644,.023,.084,.015,slate);
      orb(g,s*.083,.671,.624,.101,.054,.023,'#ffdeb2');
      for(let z of [-.422,.11])orb(g,s*.21,.145,z,.098,.143,.11,fur);
    }
    rod(g,[-.08,.28,-.47],[-.24,.84,-.82],.072,fur);rod(g,[-.24,.84,-.82],[-.42,1.06,-.7],.074,fur);
  },
  cart(g){
    block(g,0,.415,0,1.88,.15,1.29,timber);
    for(let s of [-1,1]){
      block(g,0,.65,.594*s,1.88,.4,.12,bronze);block(g,s*.863,.67,0,.12,.4,1.22,bronze);
      for(let i of [-1,1]){
        const w=group(g,s*.62,.37,i*.73);w.rotation.x=PI/2;
        tube(w,0,0,0,.37,.37,.14,timber);tube(w,0,.081*i,0,.22,.22,.05,bronze);tube(w,0,.118*i,0,.09,.09,.062,slate);
      }
    }
    if(!g.empty){const f=group(g,0,1.37,0);giantFruit(f);}
    for(let s of [-1,1]){const p=group(g,s*.68,.98,.23);p.scale.setScalar(.41);giantFruit(p);}
  },
  pumpkin:giantFruit,
  record(g){
    block(g,0,.33,0,1.1,.67,.85,timber);block(g,0,.67,0,1.22,.12,.92,bronze);
    tube(g,0,.756,0,.414,.414,.06,slate,24);tube(g,0,.805,0,.123,.123,.04,'#e55561');
    rod(g,[-.4,.6,-.29],[-.4,1.21,-.3],.085,bronze);
    const horn=group(g,-.4,1.21,-.28);horn.rotation.z=-.84;horn.rotation.x=.48;
    tube(horn,0,.31,0,.45,.12,.71,'#eea62e');tube(horn,0,.75,0,.64,.45,.25,'#ebb94a');
    tube(horn,0,.882,0,.558,.558,.025,'#93511f');hoop(horn,0,.908,0,.605,.052,'#ffdf69');
    for(let i=-2;i<=2;i++)block(g,i*.13,.36,.435,.06,.31,.027,'#deb960');
  },
  powder(g){
    block(g,0,.39,0,1,.78,1,'#963040');
    for(let i of [-1,1])for(let j of [-1,1]){
      tube(g,.247*i,.91,.247*j,.22,.22,.52,'#df3638');tube(g,.247*i,1.13,.247*j,.233,.23,.07,'#fff3a6');
      rod(g,[.247*i,1.16,.247*j],[.247*i+.11,1.35,.247*j],.033,slate);
    }
    for(let y of [.125,.71])block(g,0,y,0,1.06,.101,1.06,bronze);
    block(g,0,.425,.523,.305,.31,.031,saffron).rotation.z=PI/4;
  },
  barrier(g){
    for(let s of [-1,1]){
      block(g,0,.39,s*.51,.23,.78,.19,timber);block(g,0,.088,s*.51,.82,.17,.24,slate);
    }
    for(let y of [.46,.86]){
      block(g,0,y,0,.21,.27,1.68,'#ffd57a');
      for(let j=-2;j<=2;j++)block(g,0,y,j*.32,.222,.271,.164,slate).rotation.x=.32;
    }
  },
  spring(g){
    tube(g,0,.16,0,.81,.85,.31,slate,12);hoop(g,0,.32,0,.746,.056,'!#58ffe6');
    block(g,0,.54,0,1.47,.42,.226,bronze);block(g,0,.763,0,1.505,.12,.26,'!#9efff0');
    for(let j of [-1,1])tube(g,.61*j,.585,0,.105,.1,.56,slate);
  },
  cord(g){
    block(g,0,.08,0,1.32,.15,.89,slate);
    for(let i of [-1,1])block(g,.53*i,.57,0,.162,1.09,.3,bronze);
    const pulley=group(g,0,.72,0);pulley.rotation.z=PI/2;
    tube(pulley,0,0,0,.28,.28,.93,timber);for(let i=-3;i<=3;i++)hoop(pulley,0,.13*i,0,.29,.057,'#e7c07b');
    for(let i of [-1,1])tube(pulley,0,.48*i,0,.434,.434,.101,slate);
  },
  bell(g){
    tube(g,0,.72,0,.48,.78,1.17,'#cc8036');orb(g,0,1.29,0,.5,.31,.5,'#ffc566');
    tube(g,0,.158,0,.825,.95,.31,bronze);hoop(g,0,.26,0,.861,.066,'#ffcb65');
    for(let y of [.49,1.004])hoop(g,0,y,0,.825-y*.247,.045,'#f8bc64');
    hoop(g,0,1.61,0,.224,.074,bronze).rotation.x=0;orb(g,0,-.02,0,.205,.22,.205,slate);
  }
};
function citizen(g,i,target){
  const coat=target?['#bf2137','#d42c49','#9e1946'][i%3]:['#307fb1','#217d77','#5543a4','#13658b'][i%4];
  const hair=['#392235','#f3a750','#693131','#773147','#433238','#382949'][i%6];
  const skinTone=['#ffc18c','#ffd2a2','#bf7950','#ffe2aa'][i%4];
  tube(g,0,.731,0,.271,.413,.679,coat);tube(g,0,.457,0,.421,.419,.072,bronze);
  tube(g,0,.974,0,.3,.322,.132,'#fff4d0');
  for(let k=0;k<3;k++)orb(g,0,.861-k*.15,.337,.038,.037,.038,saffron);
  orb(g,0,1.443,0,.476,.487,.455,skinTone);orb(g,0,1.579,-.077,.505,.456,.466,hair);
  for(let s of [-1,1]){
    orb(g,.439*s,1.406,.007,.087,.107,.091,skinTone);
    orb(g,.153*s,1.424,.44,.049,.078,.042,slate);
    orb(g,.158*s,1.46,.478,.014,.018,.013,'!#ffffff');
    orb(g,s*.154,1.739,.31,.207,.12,.115,hair).rotation.z=s*.3;
    orb(g,s*.367,.8,0,.145,.278,.16,coat).rotation.z=s*.34;
    orb(g,s*.44,.6,.04,.121,.134,.118,skinTone);
  }
  if(i%3===0){
    tube(g,0,1.866,0,.6,.58,.078,slate);tube(g,0,2.097,0,.373,.412,.423,slate);tube(g,0,1.982,0,.414,.415,.113,coat);
    orb(g,.28,2.23,.25,.094,.32,.057,saffron).rotation.z=-.51;
  }else if(i%3===1){
    for(let s of [-1,1])orb(g,s*.378,1.866,-.16,.26,.26,.234,hair);
    orb(g,0,1.97,0,.43,.117,.411,coat);orb(g,.34,1.884,.25,.1,.1,.1,'#ffe393');
  }else{
    orb(g,0,1.901,0,.519,.284,.502,coat);orb(g,0,1.839,.363,.49,.065,.226,slate);
    tube(g,0,2.17,0,.096,.103,.131,bronze);
  }
}
const dynamic=group(world);
let citizens=[],objects=[];
function makeActor(o,i,parent=dynamic){
  const g=group(parent),body=group(g);
  if(o.name){
    body.add(template(`person-${i%6}-${o.role}-${o.target}`,part=>{citizen(part,i%6,o.target);uniform(part,o);}));
    if(o.carrier){g.wagon=group(g);g.wagon.add(template('wagon'+o.load,part=>parcelWagon(part,o)));g.aura=hoop(g.wagon,0,1.16,.76,.72,.036,'!#84ffdb');g.cargo=group(g.wagon,0,1.17,.76);}
    g.feet=[-1,1].map(s=>{
      const leg=group(body,.17*s,.49,0);
      block(leg,0,-.219,0,.195,.448,.213,slate);orb(leg,0,-.409,.063,.147,.116,.209,'#3c2b36');return leg;
    });
    hoop(g,0,.035,0,.595,.047,o.target?'!#ff475f':'!#66ece6');
  }else body.add(template(o.kind,propBuilders[o.kind]));
  shadow3(g,0,0,2.32,1.98);g.body=body;return g;
}
function buildMarket(){
  dynamic.clear();objects=[];citizens=[];
}
function drawMarket(){
  const cam=cameraState.guide;
  camera.position.set(cam.x,1.68+.024*sin(cam.step*4.6),cam.z);
  camera.rotation.set(cameraState.pitch,-cameraState.angle,0,'YXZ');
  updateDistricts();
  const here=roomAt(cam);drawOfficeProps(here);for(const room of Object.values(rooms))if(room.g)room.g.visible=room===here;
  night.people.forEach((p,i)=>{
    if(p.dead||distance(cam,p)>53||roomAt(p)!==here){if(citizens[i])citizens[i].visible=false;return;}
    const g=citizens[i]??=makeActor(p,i);
    g.visible=true;

    g.position.set(p.x,0,p.z);g.body.rotation.y=p.dance?sin(night.time*6):p.angle;
    if(p.carrier){g.wagon.rotation.y=p.angle;g.aura.visible=false;g.aura.scale.setScalar(1+.065*sin(night.time*5));
      if(g.cargo.userData.load!==p.collected){g.cargo.clear();g.cargo.userData.load=p.collected;if(p.collected){const cargo=template(p.collected,propBuilders[p.collected]);cargo.scale.setScalar(.57);g.cargo.add(cargo);}}}
    g.body.rotation.x=p.slip?-.63:0;
    g.body.position.y=p.dance?.17*abs(sin(night.time*8)):.054*abs(sin(p.walk));
    g.feet.forEach((leg,j)=>leg.rotation.x=.52*sin(p.walk+PI*j));
    if(seated(p)){g.body.rotation.y=PI;g.body.position.y=.05;g.feet.forEach(leg=>leg.rotation.x=-1.08);}
  });
  objects.forEach(g=>g.visible=false);
  night.items.forEach((o,i)=>{
    if(distance(cam,o)>50)return;
    const g=objects[i]??=makeActor(o,i),b=g.body;
    g.visible=!o.spent||['cart','bell','cord','seal'].includes(o.kind);

    const pt=dragPreview(o)||o;
    g.position.set(pt.x,0,pt.z);b.position.y=0;b.rotation.set(0,0,0);g.rotation.y=0;
    if(o.kind==='cat'){g.rotation.y=o.angle;b.position.y=o.on?.154*abs(sin(o.walk)):.036*sin(clock*3);}
    if(o.kind==='cart'&&b.empty!==o.spent){
      b.empty=o.spent;b.clear();
      b.add(o.spent?template('emptyCart',part=>{part.empty=true;propBuilders.cart(part);}):template('cart',propBuilders.cart));
    }
    if(o.kind==='cart'&&o.spent){
      const tipped=smooth((night.time-o.fell)/.38);
      b.rotation.z=-tipped*1.41;b.position.y=tipped*.84;g.rotation.y=o.angle-PI/2;
      b.scale.setScalar(1-tipped*.28);
    }
    else b.scale.setScalar(1);
    if(o.kind==='pumpkin'){g.rotation.y=o.angle;b.rotation.x=o.spin;b.position.y=.69;}
    if(o.kind==='spool')g.rotation.y=o.on?o.angle:PI/2;
    if(o.kind==='spring')b.rotation.y=-o.flip*PI/4;
    if(o.kind==='cord'&&o.spent)b.rotation.z=.71;
    if(o.kind==='bell'){b.position.y=3.8;b.rotation.z=o.timer?.24*sin(PI*2*o.timer/.76):0;}
    if(o.kind==='record'&&o.on)b.rotation.y=.21*sin(night.time*5);
    if(o.kind==='powder'&&o.timer)b.rotation.z=.099*sin(night.time*31);
    if(pt!==o)b.position.y+=.32;
  });
  stage3.classList.toggle('observation',night.day===1);
  renderer.render(world,camera);
}
function project(p,height=0){
  const a=new T.Vector3(p.x,height,p.z).project(camera);
  return {x:(1+a.x)*720,y:(1-a.y)*405,visible:a.z>0&&a.z<1};
}
const ray=new T.Raycaster(),groundPlane=new T.Plane(new T.Vector3(0,1,0),0);
function floorPoint(point){
  ray.setFromCamera(new T.Vector2(point.x/720-1,1-point.y/405),camera);
  const p=ray.ray.intersectPlane(groundPlane,new T.Vector3());
  return p?{x:p.x,z:p.z}:null;
}
