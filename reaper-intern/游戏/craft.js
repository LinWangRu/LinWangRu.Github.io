'use strict';
const linen='#f5dec0',jade='#497f71',inkBlue='#31485b',wicker='#c69762';
function wagonWheel(g,x,y,z,r){
  const rim=hoop(g,x,y,z,r,.046,slate);rim.rotation.set(0,PI/2,0);
  for(let i=0;i<6;i++){const a=PI*i/6;rod(g,[x,y+r*cos(a),z+r*sin(a)],[x,y-r*cos(a),z-r*sin(a)],.013,bronze);}
  tube(g,x,y,z,.075,.075,.12,bronze).rotation.z=PI/2;
}
function blossoms(g,x,y,z,s){
  const bouquet=group(g,x,y,z);bouquet.scale.setScalar(s);
  for(let i=0;i<7;i++){const a=i*2.4,r=.2+(i%2)*.12,xx=cos(a)*r,zz=sin(a)*r,yy=.5+(i%3)*.12;
    rod(bouquet,[0,.04,0],[xx,yy,zz],.02,jade);
    for(let j=0;j<5;j++)orb(bouquet,xx+.073*cos(j*1.257),yy,zz+.073*sin(j*1.257),.087,.055,.075,i%2?'#c8576b':'#efd9a2');
    orb(bouquet,xx,yy+.035,zz,.06,.045,.06,saffron);
  }
}
function parcelWagon(g,p){
  const col=p.color;
  for(const x of [-.43,.43]){
    for(const z of [.44,1.16])wagonWheel(g,x,.26,z,.24);
    rod(g,[x,.42,1.25],[x,.78,.18],.045,bronze);rod(g,[x,.78,.18],[x,.78,.04],.058,slate);
  }
  block(g,0,.49,.82,1.02,.21,1.12,timber);
  for(const s of [-1,1]){
    block(g,s*.48,.82,.82,.09,.56,1.1,col);
    block(g,0,.82,.82+s*.51,.94,.56,.085,col);
    for(let j=0;j<4;j++)block(g,s*.535,.81,.4+j*.28,.026,.5,.033,brass);
    for(const y of [.57,1.09])block(g,0,y,.82+s*.55,1.03,.055,.07,wicker);
  }
  block(g,0,.61,.82,.86,.055,.91,inkBlue);
  const badge=group(g,0,.83,1.39);tube(badge,0,0,0,.165,.165,.04,linen,8).rotation.x=PI/2;
  block(badge,0,0,.028,.12,.035,.03,col);block(badge,0,0,.028,.035,.12,.03,col);
  for(let i=-1;i<2;i++){const f=group(g,i*.27,.74,.87);
    if(p.load==='藤筐')orb(f,0,.14,0,.16,.16,.15,'#e29343');
    else if(p.load==='齿轮箱')hoop(f,0,.19,0,.15,.033,bronze).rotation.x=.38;
    else {block(f,0,.15,0,.21,.3,.39,i%2?linen:col);block(f,0,.31,0,.042,.015,.4,bronze);}
  }
}
function uniform(g,p){
  const r=p.role;
  orb(g,0,1.362,.441,.066,.055,.059,'#df956c');
  rod(g,[-.052,1.268,.424],[.048,1.271,.425],.012,'#995d56');
  for(const s of [-1,1]){
    rod(g,[s*.096,1.525,.438],[s*.226,1.54,.402],.019,'#714a42');
    const lapel=block(g,s*.145,.928,.264,.135,.196,.056,linen);lapel.rotation.z=-s*.56;
    orb(g,s*.423,.674,.034,.125,.048,.124,linen);
  }
  if(p.carrier||['邮差','旅客','报童','管家'].includes(r)){
    const color=p.color||'#926849';rod(g,[-.25,.96,.20],[.31,.52,.24],.049,linen);
    block(g,.33,.60,.11,.34,.36,.28,color);block(g,.34,.69,.27,.37,.17,.055,wicker);block(g,.34,.64,.303,.055,.09,.025,bronze);
    if(p.carrier){block(g,-.2,.86,.255,.18,.24,.045,linen);block(g,-.2,.87,.29,.106,.047,.017,color);}
    else if(r==='报童')tube(g,-.43,.64,.24,.086,.086,.52,linen,8).rotation.z=.63;
  }else if(['花匠','画家'].includes(r)){
    block(g,0,.69,.326,.45,.46,.056,r==='花匠'?jade:linen);
    if(r==='花匠')blossoms(g,.42,.57,.2,.75);
    else {orb(g,.42,.62,.21,.25,.058,.17,wicker);for(let j=0;j<4;j++)orb(g,.29+j*.075,.68,.21,.031,.018,.034,['#d06052','#356e88','#eab555',jade][j]);}
  }else if(['裁缝','学徒','侍者','糕点师'].includes(r)){
    block(g,0,.69,.31,.45,.51,.077,linen);rod(g,[-.19,.96,.25],[-.14,.78,.36],.026,bronze);
    if(r==='裁缝')for(let j=0;j<2;j++)tube(g,.39,.68,.14+j*.13,.082,.082,.59,j?rose:jade).rotation.z=.63;
    if(r==='侍者'){tube(g,.47,.73,.18,.24,.24,.045,bronze);tube(g,.48,.83,.18,.09,.065,.14,linen);}
    if(r==='糕点师'){for(let i=0;i<5;i++)orb(g,.31*cos(i*1.257),2.03,.28*sin(i*1.257),.25,.24,.24,linen);}
  }else if(['舞者','歌手','琴师','鼓手','贵妇'].includes(r)){
    const silk=p.target?'#9c384e':'#316c80';tube(g,0,.53,0,.31,.51,.33,silk,16);
    for(let i=-3;i<=3;i++)orb(g,i*.078,.94+.024*i*i,.303-.015*i*i,.042,.044,.039,linen);
    if(r==='鼓手'){tube(g,0,.62,.47,.235,.235,.24,rose);tube(g,0,.752,.47,.24,.24,.023,linen);}
    else {for(const s of [-1,1])orb(g,s*.28,.66,-.23,.19,.43,.095,silk).rotation.z=-s*.32;}
  }else{
    rod(g,[-.24,.91,.24],[0,.74,.341],.025,bronze);rod(g,[0,.74,.341],[.15,.88,.29],.025,bronze);
    tube(g,.14,.84,.32,.085,.085,.035,linen,14).rotation.x=PI/2;
    if(r==='守钟人'||r==='钟表商')hoop(g,.17,1.419,.48,.123,.021,bronze).rotation.x=0;
  }
}
const boothKinds=['花铺','书摊','行李','布行','乐器','车票'];
function stallFor(id,x){const pair=[['果铺','花铺'],['布行','乐器'],['行李','车票'],['钟表','书摊'],['乐器','布行']];return (id<5?pair[id]:[boothKinds[id%6],boothKinds[(id+2)%6]])[x<0?0:1];}
function districtBooth(g,kind,color){
  if(kind==='果铺'){fruitStand(g,color);return;}
  block(g,0,.53,0,2.97,1.05,1.28,color);block(g,0,1.1,0,3.2,.14,1.46,wicker);
  for(const s of [-1,1]){block(g,s*1.41,1.36,-.49,.09,2.7,.11,bronze);block(g,s*1.41,.55,.68,.09,.98,.06,bronze);}
  block(g,0,2.64,-.02,3.24,.14,1.84,color).rotation.x=.13;
  for(let k=-4;k<=4;k++)block(g,k*.35,2.48,.85,.343,.21,.065,k%2?color:linen);
  if(kind==='花铺'){
    for(let j=-2;j<=2;j++){tube(g,j*.53,1.34,.05,.2,.14,.34,j%2?jade:wicker);blossoms(g,j*.53,1.43,.05,.8);}
  }else if(kind==='书摊'||kind==='布行'){
    for(let j=-6;j<=6;j++){const c=palettes[mod(j,8)],x=j*.199,h=.43+.13*cos(j*2);
      if(kind==='布行')tube(g,x,1.42,.03,.112,.112,.86,c).rotation.x=1.1;
      else {block(g,x,1.17+h*.5,.03,.176,h,.37,c).rotation.z=.045*sin(j);block(g,x,1.27,.227,.126,.045,.021,linen);}
    }
  }else if(kind==='乐器'||kind==='钟表'){
    for(let i=-1;i<=1;i++){const x=i*.88;
      if(kind==='乐器'){orb(g,x,1.51,0,.24,.31,.12,wicker);orb(g,x,1.68,0,.19,.19,.12,wicker);rod(g,[x,1.67,0],[x+.09,2.26,0],.046,timber);orb(g,x,1.6,.12,.067,.07,.015,slate);}
      else{block(g,x,1.48,.04,.60,.62,.26,timber);tube(g,x,1.5,.19,.24,.24,.025,linen).rotation.x=PI/2;rod(g,[x,1.5,.23],[x+.13,1.62,.23],.018,slate);}
    }
  }else for(let j=-2;j<=2;j++){const x=j*.52;block(g,x,1.4,.02,.44,.43,.6,palettes[mod(j,8)]);for(const s of [-1,1])block(g,x+s*.14,1.41,.024,.047,.45,.61,wicker);}
}
function landmark(g,id,h){
  const z=7.4;
  if(id===10){
    const instrument=group(g,0,h+4.6,0);instrument.rotation.z=-.48;
    tube(instrument,0,1.13,0,.46,.32,3.95,inkBlue);for(const y of [-.63,.28,1.75,3.07])tube(instrument,0,y,0,.46,.46,.115,bronze);
    orb(instrument,0,3.15,0,.43,.059,.43,'!#8dbccf');
  }
  if(id===11){for(const [w,hh] of [[2.4,.73],[.73,2.4]])block(g,0,h+1,z,w,hh,.27,'!#c25452');}
  if(id===8){for(const s of [-1,1]){tube(g,s*4.82,.89,z+.37,.44,.5,1.7,jade);orb(g,s*4.82,1.73,z+.37,.48,.22,.48,jade);block(g,s*4.82,1.46,z+.82,.48,.1,.07,slate);}}
  if([5,13].includes(id)){for(let k=-3;k<=3;k++){const x=k*1.35;block(g,x,1.55,z+.18,1.23,2.83,.35,timber);
    for(let j=0;j<3;j++){for(let i=0;i<6;i++)block(g,x+(i-2.5)*.176,.59+j*.81,z+.39,.139,.59+.09*sin(k+j+i),.17,palettes[mod(i+j+k,8)]);block(g,x,.23+j*.81,z+.35,1.25,.075,.4,wicker);}}}
  if(id===16){for(let i=-3;i<=3;i++){const x=i*.36;orb(g,x,5.9+.13*cos(i*.72),z+.11,.41,.34,.12,'#d28c4d');block(g,x,5.99,z+.23,.035,.26,.028,linen).rotation.z=-.47;}}
  if([2,15,19].includes(id)){
    for(const s of [-1,1]){block(g,s*5.4,h/2,z,.41,h,.51,slate);rod(g,[s*5.4,7,z],[s*3,10,z],.12,bronze);}
    block(g,0,10,z,11,.39,.51,timber);const c=group(g,3.4,10,z);hoop(c,0,-.29,0,.41,.08,bronze).rotation.x=0;rod(c,[.37,-.37,0],[.37,-2.5,0],.025,slate);hoop(c,.37,-2.56,0,.18,.044,bronze).rotation.x=0;
  }else if([1,4,14].includes(id)){
    block(g,0,5.63,7.96,9.8,.33,2.5,'#713747');for(let j=-10;j<=10;j++)orb(g,j*.43,5.63,9.23,.069,.069,.058,saffron);
    for(const s of [-1,1]){block(g,s*4.1,2.22,z,.99,2.46,.13,bronze);block(g,s*4.1,2.22,z+.08,.83,2.30,.06,'#673955');orb(g,s*4.1,2.56,z+.16,.29,.46,.05,linen);}
  }else if([6,12].includes(id)){
    for(const s of [-1,1]){tube(g,s*5.5,2.36,9,.1,.14,4.7,jade);rod(g,[s*5.5,3.5,9],[s*4,4.8,9],.065,bronze);}
    block(g,0,4.88,8.01,12.6,.24,3.6,jade);for(let i=-5;i<=5;i++)block(g,i,5,8,.059,.13,3.65,linen);
  }else if([7,17].includes(id)){
    const glass='#7faea8';for(let j=-3;j<=3;j++){block(g,j*1.71,h+1,0,1.66,2,5.1,glass);for(const s of [-1,1])rod(g,[j*1.71,h+1.8,s*2.8],[j*1.71,h+3.8,0],.081,linen);}block(g,0,h+3.8,0,11.4,.14,.15,jade);
  }else if([3,8,10,18].includes(id)){
    const y=id===3?h+4.3:h+1.8,face=id===3?2.69:z;
    if(id!==3){tube(g,0,y,face,1.46,1.46,.18,inkBlue,28).rotation.x=PI/2;hoop(g,0,y,face+.12,1.4,.075,bronze).rotation.x=0;}
    for(let n=0;n<12;n++){const a=n*PI/6,R=id===3?1.58:1.17;block(g,R*sin(a),y+R*cos(a),face+.15,.08,.23,.035,id===3?slate:linen).rotation.z=-a;}
  }else if(id===0){
    const t=group(g,0,h+2.2,2);t.scale.setScalar(2.3);giantFruit(t);
    for(const s of [-1,1]){rod(g,[s*4.5,5.2,z],[s*4.5,7.6,z],.08,bronze);block(g,s*4.5,6.24,z+.12,.95,1.89,.06,'#af4c4a');}
  }else{for(const s of [-1,1]){block(g,s*4.4,3.3,z+.07,.73,4.8,.17,jade);for(let n=0;n<4;n++)block(g,s*4.4,2+n*.72,z+.18,.45,.12,.036,linen);}}
}
