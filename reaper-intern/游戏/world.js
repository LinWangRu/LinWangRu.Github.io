'use strict';
const T=THREE;
const stage3=document.createElement('canvas');
canvas.before(stage3);
const renderer=new T.WebGLRenderer({canvas:stage3,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setSize(1440,810,false);
const world=new T.Scene();
const camera=new T.PerspectiveCamera(38,16/9,.1,130);
const overhead=new T.OrthographicCamera(-16,16,9,-9,.1,80);
overhead.position.set(0,35,.0001);overhead.lookAt(0,0,0);
let view=camera;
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
plane(world,0,0,0,28,15.75,new T.MeshLambertMaterial({map:roadTexture}));
world.background=new T.Color('#192443');world.fog=new T.FogExp2('#211c40',.013);
const skyLight=new T.HemisphereLight(0xfff1dd,0xb294cf,1.79);
world.add(skyLight);
const sun3=new T.DirectionalLight(0xffe1bd,2.06);sun3.position.set(-5,10,5);world.add(sun3);
const moon3=new T.DirectionalLight(0x82cbff,1.26);moon3.position.set(6,5,-7);world.add(moon3);
const architecture=group(world),border=group(world);
const fronts=[];
function house(x,z,w,h,color,turn=0){
  const g=group(architecture,x,0,z);g.rotation.y=turn;
  fronts.push(g);
  block(g,0,h*.5,0,w,h,3,color);
  for(const y of [.16,h*.5,h]){
    block(g,0,y,0,w+.18,.22,3.19,slate);
    block(g,0,y+.14,1.57,w+.21,.06,.15,bronze);
  }
  for(const side of [-1,1]){
    block(g,side*(w/2-.12),h*.5,1.55,.23,h,.24,timber);
    block(g,0,h+.54,side*.99,w+.4,.18,2.55,slate).rotation.x=side*.55;
    for(let j=0;j<5;j++)block(g,0,h+1.13-j*.26,side*j*.43,w+.44,.13,.24,j%2?'#42344e':'#493a58').rotation.x=side*.56;
  }
  for(let j=0;j<2;j++)for(let i=-1;i<=1;i++){
    const u=i*w*.299,y=h*(.25+j*.5);
    block(g,u,y,1.55,.84,1.48,.18,slate);
    for(let a of [-1,1])for(let b of [-1,1])block(g,u+.17*a,y+.28*b,1.66,.265,.465,.07,b<0?'!#ffb055':saffron);
    block(g,u,y-.75,1.66,1.05,.14,.31,timber);
    if(!j)block(g,u,y+.84,1.91,1.33,.16,.99,color).rotation.x=.26;
  }
  block(g,w*.24,h+.88,-.55,.64,2.47,.65,timber);block(g,w*.24,h+2.09,-.55,.79,.22,.83,slate);
}
function stall(x,z,color){
  const g=group(architecture,x,0,z);
  block(g,0,.56,0,3,1.1,1.18,timber);block(g,0,1.1,0,3.2,.18,1.38,bronze);
  for(let i of [-1,1])block(g,1.38*i,1.34,-.39,.1,2.67,.1,bronze);
  for(let j=-4;j<=4;j++){
    const tint=j%2?'#ffe4b8':color;
    block(g,j*.376,2.55,0,.385,.115,2.06,tint).rotation.x=.21;
    block(g,j*.376,2.19,1,.38,.34,.085,tint);
    orb(g,j*.376,2.05,1,.19,.14,.053,tint);
    for(let a=-1;a<2;a++)poly(g,j*.31,1.33,a*.35,.2,.21,.19,['#eabd3b','#ab3544','#72a36a'][a+1]);
  }
}
function tree(x,z,r){
  const g=group(architecture,x,0,z);
  tube(g,0,1.4,0,.19,.32,2.8,timber,7);
  for(let i=0;i<11;i++){
    const a=i*2.4,k=.43+r()*.86;
    poly(g,cos(a)*k,2.2+r()*1.6,sin(a)*k,.82,.88,.85,['#1c645e','#36806a','#51916e','#194e50'][i%4]);
  }
}
const lampPoints=[];
function lamppost(x,z){
  lampPoints.push({x,z});
  const g=group(architecture,x,0,z);
  tube(g,0,1.26,0,.065,.115,2.52,slate);tube(g,0,.26,0,.18,.3,.55,slate);
  tube(g,0,2.54,0,.31,.22,.56,saffron,6);
  tube(g,0,2.97,0,.04,.46,.32,slate,6);orb(g,0,3.15,0,.09,.16,.09,bronze);
  for(let i=0;i<6;i++)rod(g,[.225*cos(i*PI/3),2.24,.225*sin(i*PI/3)],[.32*cos(i*PI/3),2.88,.32*sin(i*PI/3)],.023,slate);
}
function buildSquare(){
  const r=rng(970);
  for(let j=0;j<7;j++)house(-15+j*5,-11.3,4.95,5.5+r()*3,['#675166','#694259','#2c5161','#794646'][j%4]);
  for(const s of [-1,1]){
    for(let j=0;j<5;j++)house(s*16.1,j*5-7.3,4.98,4.4+r()*3,'#484663',-s*PI/2);
    for(let z of [-5,1,6.8])tree(13.47*s,z,r);
    for(let z of [-4.4,4.4])lamppost(11.54*s,z);
    for(let i=-6;i<=6;i++){
      block(border,s*13.8,.14,i*1.2,.37,.27,1.16,'#55435a');
      block(border,i*2.08,.11,s*7.78,2.04,.2,.25,'#43394d');
    }
  }
  for(let i=-2;i<=2;i++){
    stall(i*5,-7.54,['#bb4246','#338589','#c94b48','#307486','#d59239'][i+2]);
    lamppost(i*5+1.99,-6.6);
  }
  for(let j=0;j<34;j++){
    const x=-14+j*.85,y=3.8+.4*cos(j*.53);
    rod(architecture,[x,y,-7.7],[x+.85,3.8+.4*cos((j+1)*.53),-7.7],.023,slate);
    if(j%2)orb(architecture,x,y-.17,-7.7,.15,.2,.15,j%4===1?saffron:'!#ff7457');
    else tube(architecture,x,y-.26,-7.7,.22,.01,.49,j%4?'#e16357':'#279692',4);
  }
  for(let j=0;j<138;j++){
    const x=r()*24-12,z=r()*14-7;
    if(abs(x)>10||abs(z)>5.68)poly(border,x,.04,z,.1,.036,.164,r()<.5?'#d89349':'#873637').rotation.y=r()*6;
  }
  for(const x of [-8.23,-2.83,2.5,7.48]){
    for(let j=0;j<4;j++){
      const u=x+(j%2)*.5,v=-6.62-floor(j/2)*.48;
      const h=j===3?.77:.26;
      tube(architecture,u,h,v,.29,.242,.51,timber,10);
      for(const y of [-.15,.16])tube(architecture,u,h+y,v,.303,.301,.048,bronze,10);
      for(let k=0;k<6;k++)poly(architecture,u+cos(k)*.147,h+.296,v+sin(k)*.14,.12,.14,.106,j%2?'#f36833':'#b3434a');
    }
  }
  for(const x of [-11.7,11.7])for(let z of [-2.7,1.28]){
    block(architecture,x,.34,z,.67,.66,2.22,timber);
    for(let j=0;j<11;j++){
      poly(architecture,x,.813,z-1+j*.19,.373,.302,.32,'#256051');
      poly(architecture,x+.15*sin(j*3),1.05,z-1+j*.19,.14,.117,.11,j%2?'#e04b63':'#ffc445');
    }
  }
  for(const building of fronts){architecture.remove(building);world.add(building);bake(building);}
  bake(architecture);bake(border);
}
buildSquare();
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
function littleReaper(g){
  const purple='#503662';
  const gold='#f4c477',bone='#fff0cb';
  tube(g,0,.49,0,.225,.47,.8,purple);tube(g,0,.19,0,.435,.464,.061,gold);
  for(let j=0;j<10;j++){
    const angle=j*PI/5;
    const fold=group(g);fold.rotation.y=angle;
    tube(fold,0,.29,.356,.125,.02,.49,j%2?'#3b2754':'#674584',4).rotation.x=-.48;
    orb(fold,0,.114,.479,.027,.053,.03,gold);
  }
  orb(g,0,1.22,0,.61,.644,.61,purple);
  orb(g,0,1.22,.259,.567,.54,.409,gold);
  orb(g,0,1.22,.274,.537,.51,.415,slate);
  orb(g,0,1.203,.485,.445,.367,.261,bone);
  block(g,0,.945,.659,.401,.151,.116,bone);
  for(let i=-1;i<=1;i++)block(g,i*.089,.895,.724,.015,.063,.018,slate);
  tube(g,0,1.069,.735,.01,.051,.077,slate,3);
  orb(g,.414,1.566,.39,.156,.156,.094,gold);
  orb(g,.452,1.612,.414,.127,.129,.083,purple);
  orb(g,.51,1.57,.486,.047,.068,.035,saffron);
  orb(g,0,.69,.466,.114,.114,.07,gold);
  orb(g,0,.695,.51,.08,.083,.05,'!#82ffdb');
  for(let s of [-1,1]){
    orb(g,s*.176,1.231,.722,.106,.145,.049,slate);
    orb(g,s*.176,1.232,.767,.044,.08,.017,'!#74ffdd');
    rod(g,[.243*s,.69,.107],[.495*s,.569,.392],.133,purple);
    orb(g,.514*s,.587,.433,.094,.086,.098,bone);
  }
  block(g,.32,.48,.481,.38,.437,.089,gold).rotation.z=.19;
  block(g,.32,.48,.529,.319,.377,.03,'#8a3447').rotation.z=.19;
  block(g,.32,.48,.549,.13,.13,.024,gold).rotation.z=.96;
  rod(g,[-.62,.04,-.14],[.8,2.156,-.27],.054,bronze);
  const blade=new T.Shape();
  blade.moveTo(.8,2.027);
  blade.quadraticCurveTo(-.014,2.455,-.94,1.676);
  blade.quadraticCurveTo(-.287,2.732,.8,2.19);
  const steel=geometry('crescent',()=>new T.ExtrudeGeometry(blade,{depth:.063,bevelThickness:.018,bevelSize:.015,bevelSegments:1}));
  mesh(g,steel,'#bcf9ff',0,0,-.27);
  orb(g,.763,2.107,-.23,.134,.134,.114,gold);
  orb(g,.766,2.105,-.127,.08,.081,.054,'!#7fffe0');
  rod(g,[-.515,.589,.423],[-.597,.435,.557],.031,gold);
  tube(g,-.596,.282,.568,.136,.123,.274,'!#70ffda',6);
  for(const y of [.145,.422])tube(g,-.596,y,.568,.121,.168,.061,gold,6);
}
const dynamic=group(world);
let citizens=[],objects=[],guide3;
function makeActor(o,i){
  const g=group(dynamic),body=group(g);
  if(o.name){
    body.add(template(`person-${i}-${o.target}`,part=>citizen(part,i,o.target)));
    g.feet=[-1,1].map(s=>{
      const leg=group(body,.17*s,.49,0);
      block(leg,0,-.219,0,.195,.448,.213,slate);orb(leg,0,-.409,.063,.147,.116,.209,'#3c2b36');return leg;
    });
    hoop(g,0,.035,0,.595,.047,o.target?'!#ff475f':'!#66ece6');
  }else body.add(template(o.kind,propBuilders[o.kind]));
  shadow3(g,0,0,2.32,1.98);g.body=body;return g;
}
function buildMarket(){
  dynamic.clear();objects=[];citizens=night.people.map(makeActor);
  guide3=group(dynamic);guide3.add(template('guide',littleReaper));shadow3(guide3,0,0,1.94,1.63);
  guide3.scale.setScalar(1.14);
  const tone=[0xffefdf,0xf9e7ff,0xffd7ba,0xcee7ff,0xfdd6f2,0xe2eeff][level];
  skyLight.color.set(tone);
}
function drawMarket(){
  const state=cameraState,cam=state.guide;
  for(const house of fronts){
    const x=house.position.x-state.x,z=house.position.z-state.z;
    house.visible=!planView&&(x*sin(state.angle)+z*cos(state.angle)<5.6);
  }
  // Avoid foreground walls when the camera orbits past the shop fronts.
  architecture.visible=!planView&&(cos(state.angle)>-.35||state.pitch>1.04);
  view=planView?overhead:camera;
  if(!planView){
    const d=27.1/state.zoom,a=state.angle,t=state.pitch;
    camera.position.set(state.x+d*cos(t)*sin(a),d*sin(t),state.z+d*cos(t)*cos(a));
    camera.lookAt(state.x,0,state.z);
  }
  guide3.position.set(cam.x,.29+sin(clock*3)*.089,cam.z);guide3.rotation.y=cam.angle??.26;
  night.people.forEach((p,i)=>{
    const g=citizens[i];g.visible=!p.dead;
    if(p.dead)return;
    g.position.set(p.x,0,p.z);g.body.rotation.y=p.dance?sin(night.time*6):p.angle;
    g.body.rotation.x=p.slip?-.63:0;
    g.body.position.y=p.dance?.17*abs(sin(night.time*8)):.054*abs(sin(p.walk));
    g.feet.forEach((leg,j)=>leg.rotation.x=.52*sin(p.walk+PI*j));
  });
  objects.forEach(g=>g.visible=false);
  night.items.forEach((o,i)=>{
    const g=objects[i]??=makeActor(o,i),b=g.body;
    g.visible=!o.spent||['cart','bell','cord'].includes(o.kind);
    if(o.kind==='bell'&&planView&&!o.spent)g.visible=false;
    const pt=pointerAction?.o===o&&pointerAction.moving?pointerAction.point:o;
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
    if(o.kind==='bell')b.position.y=o.spent?.04:o.timer?3.8*(1-(1-o.timer/.76)**2):3.8;
    if(o.kind==='record'&&o.on)b.rotation.y=.21*sin(night.time*5);
    if(o.kind==='powder'&&o.timer)b.rotation.z=.099*sin(night.time*31);
    if(pt!==o)b.position.y+=.32;
  });
  renderer.render(world,view);
}
function project(p,height=0){
  const a=new T.Vector3(p.x,height,p.z).project(view);
  return {x:(1+a.x)*720,y:(1-a.y)*405};
}
const ray=new T.Raycaster(),groundPlane=new T.Plane(new T.Vector3(0,1,0),0);
function floorPoint(point){
  ray.setFromCamera(new T.Vector2(point.x/720-1,1-point.y/405),view);
  const p=ray.ray.intersectPlane(groundPlane,new T.Vector3());
  return p?{x:limit(p.x,-15,15),z:limit(p.z,-10,10)}:{x:0,z:0};
}
