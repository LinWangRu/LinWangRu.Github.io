'use strict';
function furnish(r){
 const g=group(world,r.x,0,0),solid=group(g),signs=[];r.g=g;const cabin=r.key==='lift',w=cabin?2.35:7.3,d=cabin?2:6;
 const themes={flat:['#b9a79b','#6b514b'],cafe:['#e3c8a4','#376866'],lobby:['#bdc8c5','#314f5a'],lift:['#848883','#313c49'],studio:['#c5c3a8','#386365'],diner:['#d4b196','#774e4d'],theatre:['#92656c','#422c45']};const [wall,trim]=themes[r.key];
 function fixture(x,z,ww,dd){r.solids.push({x:r.x+x,z,w:ww,depth:dd});}
 function slab(x,y,z,ww,hh,dd,col){return block(solid,x,y,z,ww,hh,dd,col);}
 function plaque(str,x,y,z,width){signs.push([str,x,y,z,width]);}
 function table(x,z,ww=2,dd=1){slab(x,.88,z,ww,.13,dd,'#90674b');for(const s of [-1,1])for(const t of [-1,1])slab(x+s*(ww*.5-.14),.42,z+t*(dd*.5-.13),.1,.84,.1,trim);fixture(x,z,ww,dd);}
 function chair(x,z,col,turn=0){const a=group(solid,x,0,z);a.rotation.y=turn;block(a,0,.46,0,.68,.15,.67,col);block(a,0,.83,-.30,.69,.65,.10,col);for(let s of [-1,1])for(let t of [-1,1])block(a,s*.25,.21,t*.23,.07,.42,.07,trim);fixture(x,z,.67,.66);}
 function shelf(x,z,wide){slab(x,1.36,z,wide,2.7,.61,trim);for(let row=0;row<3;row++){slab(x,.42+.75*row,z+.22,wide+.09,.09,.56,'#bc9b72');for(let n=0;n<floor(wide*4);n++){const xx=x-wide/2+.18+n*.24;slab(xx,.72+.75*row,z+.34,.18,.5+(n%3)*.08,.24,palettes[(row+n)%8]);}}fixture(x,z,wide,.68);}
 function cup(x,y,z){tube(solid,x,y,z,.11,.08,.17,'#ffe6b8');hoop(solid,x+.11,y,z,.058,.014,bronze).rotation.x=0;}
 function pendant(x,z){rod(solid,[x,3.99,z],[x,3.45,z],.023,bronze);tube(solid,x,3.34,z,.16,.44,.28,trim);orb(solid,x,3.19,z,.2,.06,.2,saffron);}
 slab(0,-.105,0,w*2,.19,d*2,'#8c7667');
 for(let i=0;i<Math.ceil(d*2);i++)slab(0,.002,-d+i+.5,w*2,.008,.014,'#695d57');
 slab(0,4.1,0,w*2,.18,d*2,'#e3d1b3');
 for(const s of [-1,1]){slab(s*w,2,0,.17,4.12,d*2,wall);slab(0,2,s*d,w*2,4.12,.17,wall);slab(s*(w-.1),.55,0,.09,1.1,d*2,trim);slab(0,.55,s*(d-.1),w*2,1.1,.09,trim);slab(0,1.12,s*(d-.14),w*2,.07,.1,bronze);}
 if(!cabin){for(let i=-2;i<=2;i++){slab(i*2.75,3.94,0,.12,.18,11.9,trim);}
 for(let i of [-1,1]){pendant(i*3.2,0);slab(i*4,2.31,-5.85,3.4,1.84,.05,trim);slab(i*4,2.31,-5.8,3.16,1.62,.04,'!#9cbbbf');for(let k=-1;k<=1;k++)slab(i*4+k*.95,2.31,-5.75,.055,1.68,.044,trim);slab(i*4,2.33,-5.72,3.16,.063,.05,trim);}
 slab(0,1.3,5.87,1.85,2.6,.13,trim);slab(.6,1.2,5.76,.1,.24,.1,brass);plaque('出口',0,2.96,5.77,1.35);}
 if(r.key==='flat'){
  slab(-4.9,.34,-2.35,2.55,.57,3.48,trim);slab(-4.9,.71,-2.35,2.48,.21,3.45,'#dbbc9b');slab(-4.9,.85,-1.86,2.52,.12,2.37,'#678c8a');slab(-4.9,.9,-3.64,1.87,.19,.62,'#efe3c7');fixture(-4.9,-2.35,2.6,3.5);
  shelf(4.1,-5.15,3.5);table(4.8,1.3,2.6,1.1);slab(4.4,1.02,1.3,.7,.11,.45,'#7f534f');cup(5.5,1.09,1.26);chair(4.75,2.45,trim);plaque('卢米的房间',0,2.82,-5.72,2.8);
 }else if(['cafe','diner'].includes(r.key)){
  const evening=r.key==='diner';slab(-5.68,.55,-1.05,1.63,1.1,4.25,trim);slab(-5.68,1.16,-1.05,1.85,.14,4.48,'#d8b187');fixture(-5.68,-1.05,1.8,4.4);shelf(-4.4,-5.16,3.4);
  for(let i=-2;i<=2;i++){cup(-5.6,1.32,-.9+i*.61);if(!evening)orb(solid,-5.25,1.31,-.9+i*.61,.23,.12,.11,'#d6a252');}
  for(const [x,z] of [[3.9,-2.8],[3.9,2.4],[-2.3,1.9]]){table(x,z,1.6,1.12);chair(x+.05,z-1.02,evening?'#8e4c56':trim);cup(x+.39,1.07,z+.11);tube(solid,x-.27,.986,z,.26,.21,.043,'#e2d6be');if(evening){tube(solid,x,1.18,z,.07,.1,.44,brass);orb(solid,x,1.46,z,.055,.12,.055,saffron);}}
  plaque(evening?'晚灯 · 今夜菜单':'晨间面包与热茶',0,2.8,-5.66,3.5);
  if(!evening){for(let i=0;i<6;i++)slab(-5.7,.12+i*.12,4.4-i*.27,1.59,.23+i*.24,.29,trim);plaque('上楼 · 住家',-5.7,2,3,2);}
 }else if(r.key==='lobby'||r.key==='studio'){
  const office=r.key==='studio';slab(5.6,1.43,-5.5,2.15,2.86,.15,trim);for(let s of [-1,1])slab(5.6+s*.46,1.35,-5.36,.88,2.64,.11,'#a8a998');plaque(office?'3F　↓　电梯':'1F　↑　电梯',5.6,3.05,-5.29,2.25);
  if(office){shelf(-4.1,-5.12,4.4);for(let x of [-4.7,3.9]){table(x,1.7,2.6,1.35);chair(x,2.88,trim);slab(x,1.31,1.5,.96,.59,.13,slate);slab(x,1.32,1.59,.79,.45,.04,'!#82a999');for(let n=0;n<3;n++)slab(x+.76,1.01+n*.034,1.78,.49,.035,.37,'#eedbbb');}plaque('制版室 · 星历第三校',-1,2.8,-5.61,3.9);}
  else{slab(-4.3,.61,-2.7,3.85,1.22,1.34,trim);slab(-4.3,1.26,-2.7,4,.12,1.47,'#c4a887');fixture(-4.3,-2.7,4,1.47);for(let i=0;i<3;i++)chair(-4+i*1.04,2.7,'#688884');plaque('星历印务 · 访客接待',-3.7,2.72,-5.68,3.6);}
 }else if(cabin){
  for(let s of [-1,1]){slab(s*.79,1.5,-1.87,1.54,2.95,.09,'#a4a49b');rod(solid,[s*2.18,.97,-1.4],[s*2.18,.97,1.55],.049,bronze);}
  for(let s of [-1,1]){tube(solid,s*.86,1.37,-1.7,.135,.135,.052,saffron).rotation.x=PI/2;plaque(s<0?'1F 大堂':'3F 制版',s*.86,1.92,-1.69,1.08);}pendant(0,0);
 }else{
  slab(0,.28,-4.76,13.98,.57,2.27,'#93694f');fixture(0,-4.76,13.98,2.27);
  for(const s of [-1,1])for(let n=0;n<7;n++)tube(solid,s*(4.82+n*.31),2.08,-4.46,.26,.32,3.8,n%2?'#912f50':'#68293e');
  for(let row=0;row<3;row++)for(let col of [-5,-3.9,-2.8,3.5,4.6,5.7])chair(col,1.1+row*1.28,'#943f50');plaque('今夜　月下独角戏',0,3.06,-5.65,4.3);
 }
 if(rites[r.key]){const x=0,z=-2.6,k=rites[r.key].kind;slab(x,.46,z,1.26,.92,.89,trim);slab(x,.96,z,1.41,.11,1.01,bronze);fixture(x,z,1.34,1);
  if(r.key==='flat'){
    slab(0,1.42,z,.91,.82,.42,'#633e40');tube(solid,0,1.64,z+.235,.341,.341,.048,linen,24).rotation.x=PI/2;
    for(let n=0;n<12;n++){const a=n*PI/6;slab(.275*sin(a),1.64+.275*cos(a),z+.269,.026,.058,.018,inkBlue).rotation.z=-a;}
    rod(solid,[0,1.64,z+.29],[-.16,1.77,z+.29],.019,inkBlue);rod(solid,[0,1.64,z+.30],[.04,1.88,z+.30],.014,inkBlue);hoop(solid,0,1.64,z+.27,.35,.022,bronze).rotation.x=0;
  }else if(r.key==='diner'){
    slab(0,1.18,z,.83,.34,.57,'#764c49');slab(0,1.53,z-.23,.86,.62,.07,trim).rotation.x=-.25;
    tube(solid,0,1.40,z,.22,.22,.09,bronze,18);for(let n=-2;n<=2;n++)slab(n*.061,1.47,z+.1,.033,.08,.19,brass);
    orb(solid,0,1.64,z,.105,.14,.08,'!#a5f2df');
  }else if(k==='dial'){tube(solid,x,1.14,z,.38,.23,.28,'#ece2b6',24);hoop(solid,x,1.285,z,.33,.025,brass);orb(solid,x,1.33,z,.22,.093,.22,'!#99f6dd');}
  else if(k==='type'){slab(x,1.22,z,.98,.41,.66,slate);for(let row=0;row<2;row++)for(let n=0;n<6;n++)tube(solid,(n-2.5)*.127,1.44,z+(row-.5)*.17,.05,.05,.04,brass);slab(0,1.63,z-.18,.77,.43,.04,'#fff0c8');}
  else{for(let s of [-1,1])orb(solid,s*.28,1.46,z,.21,.33,.13,s<0?'#f6d38e':'#9982c7');}
  if(['cafe','diner','studio','theatre'].includes(r.key)){
    chair(0,-.72,r.key==='theatre'?'#a74956':trim,PI);r.solids.at(-1).seat=true;
    if(r.key==='theatre'){chair(2.65,-.72,'#a74956',PI);r.solids.at(-1).seat=true;}
    if(r.key==='cafe'||r.key==='diner'){table(1.03,-1.6,1.02,.84);tube(solid,1.04,1.0,-1.58,.30,.23,.045,linen);orb(solid,1.02,1.09,-1.57,.21,.09,.12,'#d5974d');cup(1.35,1.07,-1.81);}
  }
  plaque(rites[r.key].title,0,1.75,-3.17,1.88);
 }
 if(r.key==='studio')buildOfficeProps(r);
 if(r.key==='theatre')for(const tag of relayStops.filter(s=>s.room==='theatre')){const x=tag.x-r.x;table(x,tag.z,.85,.65);slab(x,1.01,tag.z,.54,.065,.39,tag.key==='ticket'?bronze:linen);plaque(tag.label,x,1.55,tag.z-.2,1.6);}
 bake(solid);for(const [text,x,y,z,width] of signs)citySign(g,text,x,y,z,width,.53,z>5?PI:0,'#493e4c');g.visible=false;
}
function buildSuites(){if(!rooms.flat.g)for(const r of Object.values(rooms))furnish(r);}
let veilMat;
function drawVeilTile(d,x,y,w){
 c.save();c.beginPath();c.rect(x-w/2+2,y-w/2+2,w-4,w-4);c.clip();box(x-w/2,y-w/2,w,w,'#263545e9');
 for(let i=0;i<8;i++)glow(x+sin(i*4+d.i)*w*.43,y+cos(i*3+d.i)*w*.42,w*.54,w*.24,'#9aaac138');
 c.restore();text('雾区',x,y,15,'#b3c1d0');
}
function districtVeil(chunk){
 if(!chunk.mist){if(!veilMat)veilMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,uniforms:{phase:{value:0}},vertexShader:`varying vec3 p;varying vec3 eye;void main(){p=position;eye=cameraPosition-modelMatrix[3].xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 p;varying vec3 eye;uniform float phase;void main(){vec3 dir=normalize(p-eye);vec3 inv=sign(dir+vec3(.000001))/max(abs(dir),vec3(.00001));vec3 a=(-vec3(48.,23.,48.)-eye)*inv,b=(vec3(48.,23.,48.)-eye)*inv;vec3 nearP=min(a,b);float entry=max(0.,max(nearP.x,max(nearP.y,nearP.z)));float len=max(0.,length(p-eye)-entry);float density=0.;for(int i=0;i<9;i++){vec3 q=eye+dir*(entry+len*(float(i)+.5)/9.);float n=.5+.25*sin(q.x*.14+q.y*.38+phase)+.25*cos(q.z*.19-q.y*.23-phase);density+=(1.-smoothstep(-16.,23.,q.y+n*5.))*(.35+.65*n);}float alpha=1.-exp(-density*len*.016);gl_FragColor=vec4(mix(vec3(.33,.40,.53),vec3(.70,.74,.81),clamp(.45+p.y*.015,0.,1.)),alpha);}`});chunk.mist=mesh(chunk.g,geometry('mist-volume',()=>new T.BoxGeometry(95.96,46,95.96)),veilMat,0,21,0);}
 chunk.mist.visible=!permitted(chunk.d);veilMat.uniforms.phase.value=clock*.22;
}
