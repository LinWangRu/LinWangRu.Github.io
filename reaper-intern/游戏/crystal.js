'use strict';
// The illustration is painted in sphere-local coordinates; the window is also the camera target.
const crystal={x:720,y:321,r:248,windowX:-77,windowY:51};
let townPrint,glassPrint;
function paintTown(){
  const random=rng(71244),paper='#ecdca7',black='#132329',warm='#f7bc79';
  function polygon(points,fill,edge=black,w=2){
    path('M'+points.map(([x,y])=>`${x} ${y}`).join('L')+'Z',fill,edge,w);
  }
  function skyline(x,y,w,h,tone){
    box(x,y-h,w,h,tone);polygon([[x-2,y-h],[x+w*.52,y-h-7-random()*11],[x+w+2,y-h]],tone,null);
    for(let a=x+3;a<x+w-2;a+=5)for(let b=y-h+5;b<y-3;b+=9)if(random()<.42)box(a,b,1,3,'#9ec8ac');
  }
  function building(x,base,w,h,roof,wall,side){
    const top=base-h,depth=w*.24,peak=x+w*.47,crest=top-w*.54;
    polygon([[x,top],[x+w,top],[x+w,base],[x,base]],wall);
    polygon([[x+w,top],[x+w+depth,top-6],[x+w+depth,base-6],[x+w,base]],side);
    polygon([[x-4,top+3],[peak,crest],[x+w+4,top+2]],roof);
    polygon([[peak,crest],[peak+depth,crest-5],[x+w+depth+4,top-4],[x+w+4,top+2]],side);
    segment(x-3,top+4,x+w+2,top+4,paper,1.2);
    const chimney=x+w*.7;box(chimney,crest+2,5,w*.26,black);box(chimney-1,crest,8,3,wall);
    for(let j=0;j<8;j++){const k=(j+1)/10;segment(peak+(x+w-peak)*k,crest+(top-crest)*k,peak+depth+(x+w-peak)*k,crest-4+(top-crest)*k,roof,1);}
    for(let j=0;j<5;j++)segment(x+w+2,top+11+j*9,x+w+depth-2,top+4+j*9,'#6e8b80',.8);
    const cols=w>39?3:2,rows=h>69?3:2;
    for(let col=0;col<cols;col++)for(let row=0;row<rows;row++){
      const a=x+(col+.47)*w/cols-3,b=top+10+row*(h-20)/rows,lit=random()>.34;
      box(a-1,b-1,8,12,black);box(a+.2,b+1,5.5,8.7,lit?warm:'#3b6668');segment(a+3,b,a+3,b+10,black,1);segment(a,b+4,a+6,b+4,black,.9);segment(a-2,b+11,a+8,b+11,black,1.2);
    }
    if(w>30){box(x+4,base-14,9,14,black);segment(x+6,base-11,x+6,base-4,wall,1);}
    for(let j=0;j<h*.16;j++){const a=x+random()*w,b=top+random()*h;segment(a,b,a+2+random()*3,b,side,.8);}
  }
  function tower(x,y){
    polygon([[x-17,y],[x+16,y],[x+13,y-87],[x-13,y-87]],'#c3b37e');
    polygon([[x+9,y],[x+19,y-6],[x+17,y-94],[x+9,y-87]],'#43595a');
    for(const d of [-67,-62,-40,-11])segment(x-16,y+d,x+15,y+d,black,2);
    polygon([[x-17,y-87],[x-9,y-100],[x-3,y-111],[x,y-133],[x+4,y-112],[x+11,y-99],[x+18,y-87]],'#354f52');
    segment(x,y-139,x,y-126,black,2);ellipse(x,y-140,2,2,warm);
    ellipse(x,y-76,9,9,black);ellipse(x,y-76,7,7,paper);
    for(let i=0;i<12;i++){const a=TAU*i/12;segment(x+5.4*sin(a),y-76+5.4*cos(a),x+6.45*sin(a),y-76+6.45*cos(a),black,.8);}
    ink(`M${x-3} ${y-79}l3 3 3 -1`,black,1.3);
    for(const n of [-7,0,7]){box(x+n-1.5,y-52,3,9,black);box(x+n-1.5,y-30,3,12,black);}
  }
  box(-255,-255,510,510,vgrad(-250,500,'#213e4a','#88af99','#dfc78c','#385c5a','#182d34'));
  // Rough edges and one offset ink leave the marks of a two-colour street print.
  ellipse(38,-98,81,81,'#dc8065');ellipse(34,-100,80,80,'#f4bf89');
  for(let j=0;j<520;j++){const x=random()*510-255,y=random()*270-246;if((x-34)**2+(y+100)**2<6200&&random()<.35)continue;c.fillStyle=random()<.5?'#f0ddb065':'#314f5738';c.fillRect(x,y,.5+random()*1.7,.55+random());}
  for(let i=0;i<9;i++){let x=-246+random()*450,y=-135+random()*70;ink(`M${x} ${y}q15 -4 28 -2t30 -3`, '#b6c6a9',1.5);}
  for(let x=-255;x<255;){const w=9+random()*17,y=-27+12*sin(x/68);skyline(x,y,w,14+random()*32,'#517877');x+=w-2;}
  tower(26,3);
  for(let x=-255;x<255;){const w=19+random()*16,base=29+14*cos(x/49);building(x,base,w,24+random()*24,'#557071','#9fae90','#47656a');x+=w+2;}
  polygon([[-256,28],[256,21],[255,255],[-255,255]],'#456363');
  // The tram street converges on the roofs instead of ending at the glass rim.
  polygon([[-16,10],[2,11],[209,247],[-158,247]],'#b5aa86');
  for(const [a,b] of [[-3,-106],[0,-86],[5,101],[7,120]]){segment(a,19,b,253,black,2);segment(a+1,19,b+2,253,paper,1);}
  for(let i=0;i<19;i++){const t=(i/19)**1.8,y=20+t*237,l=-10-t*126,w=23+t*260;for(let j=0;j<8;j++)if(random()>.20)segment(l+j*w/8,y+random()*2,l+(j+.64)*w/8,y-.9,'#4c6866',.6+t*1.4);}
  for(const [x,y,w,h] of [[-49,52,24,40],[29,58,28,44],[-83,82,32,54],[52,85,35,49],[-127,111,40,74],[90,124,43,70],[-184,161,57,101],[143,170,58,97],[-246,208,66,118],[199,204,64,112]]){
    building(x,y,w,h,x<0?'#ac6756':'#617574',x<0?'#d5bd8c':'#c2af88',x<0?'#426263':'#425b60');
  }
  // Corner theatre: a sloped marquee, enamel panels and a hand-lettered wall.
  polygon([[104,5],[142,9],[151,98],[104,108]],'#6e8880');
  polygon([[97,6],[134,-7],[149,4],[108,16]],'#ac6259');
  polygon([[108,16],[149,4],[148,10],[109,21]],'#f3c98c');
  for(const a of [110,122,134]){box(a,27,7,24,black);path(`M${a} 39q3 -15 7 -16v13Z`,'#e6bd87');}
  polygon([[96,62],[141,51],[155,57],[108,72]],'#e6c796');
  polygon([[96,62],[108,72],[155,57],[155,65],[108,82],[96,72]],'#ad6054');
  for(let j=0;j<9;j++)ellipse(111+j*4.9,74-j*1.65,1.15,1.15,'#ffe2a9');
  // Screen-printed tags cling to masonry and follow the angle of the walls.
  local(121,90,()=>{c.transform(1,-.28,0,1,0,0);ink('M-10 5l8 -16 -2 12 9 -9 -4 13 12 -16 -5 13 9 -6 M-9 9l25 -8',black,3.8);ink('M-10 5l8 -16 -2 12 9 -9 -4 13 12 -16 -5 13 9 -6 M-9 9l25 -8','#a8d6bb',1.7);});
  // A covered bakery stall and irregular striped awning front the opposite pavement.
  polygon([[-177,109],[-141,103],[-130,112],[-172,122]],'#ebbd8b');
  for(let j=0;j<4;j++)polygon([[-175+j*8,109-j*1.3],[-171+j*8,108-j*1.3],[-162+j*8,119-j*1.7],[-168+j*8,121-j*1.7]],'#a45651',null);
  segment(-171,121,-171,146,black,2);segment(-132,111,-132,135,black,1.7);
  polygon([[-174,140],[-131,131],[-132,143],[-174,154]],'#915e4d');for(let j=0;j<6;j++)ellipse(-169+j*5.7,138-j*1.15,3.1,2.1,warm,black,.8,-.32);
  // An empty tram rounds the bend; paint and wheel shadows occupy different plates.
  polygon([[0,57],[5,53],[17,56],[18,71],[14,76],[0,73]],'#b56250');
  polygon([[0,56],[5,52],[17,54],[14,58]],paper);polygon([[2,59],[12,60],[12,65],[2,64]],'#b7d5bb');segment(7,59,7,65,black,1);segment(4,74,4,76,black,2);segment(13,75,13,77,black,2);ellipse(7,69,1.4,1.2,'#ffe2a0');
  // The amber upstairs window belongs to Lumi's apartment.
  box(-82,45,10,14,black);box(-80.8,46.2,7.6,11.5,'#ffe1a0');segment(-77,46,-77,58,black,1.2);segment(-81,51,-73,51,black,1);
  for(const side of [-1,1])for(let j=0;j<3;j++){
    const d=.34+j*.3,x=side*(20+94*d*d),y=26+153*d*d,h=12+46*d;
    segment(x,y,x-2,y-h,black,1.9);ink(`M${x-2} ${y-h}q${-side*7} -8 ${-side*14} -4`,black,1.7);ellipse(x-side*13,y-h+1,2.8,3.5,warm,black,1);
  }
  ink('M-242 -31 Q-105 32 8 -4 T247 -42',black,1.4);ink('M-241 -25 Q-107 40 10 1 T249 -36',black,.9);
  for(const [x,y] of [[-51,-103],[-41,-110],[74,-148],[96,-139]])ink(`M${x-4} ${y-2}q3 0 4 3q2 -4 5 -4`,black,1.4);
  // Shadows in dry brush, crossing the border of the miniature city.
  for(let i=0;i<80;i++){const x=random()*500-250,y=120+random()*135;segment(x,y,x+2+random()*11,y-1-random()*5,'#17323866',.6+random()*1.4);}
  const shade=c.createRadialGradient(-38,-49,86,0,0,252);shade.addColorStop(0,'#10232b00');shade.addColorStop(.73,'#10232b17');shade.addColorStop(.92,'#11293275');shade.addColorStop(1,'#07181fea');box(-255,-255,510,510,shade);
}
function printGlass(){
  const random=rng(8871);
  ring(0,0,244,'#72a6a7',1.8);ring(-1,-.5,239,'#9bdbcfa3',1.3,3.11,5.42);
  ring(1,1,239,'#f1a58f',2.4,.28,1.57);ring(-2,-2,246,'#a4e4d4',3,3.55,4.85);
  path('M-210 -82 Q-197 -164 -116 -206 Q-166 -170 -187 -111 Q-201 -89 -210 -82Z','#dfefcf76');
  ink('M-211 -55 Q-204 -100 -182 -129','#e3f5de',2.3);ink('M85 -217 Q122 -208 150 -185','#bfebd5',1.7);
  ink('M208 85 Q196 138 157 166','#e9c0a0',3.1);
  path('M-240 -9C-235 87 -179 173 -103 205C-159 185 -210 144 -234 81Q-249 29 -240 -9Z','#76bfb04e');
  path('M-186 126C-135 197 -58 220 12 214Q-57 238 -133 196Q-166 176 -186 126Z','#acc9a945');
  path('M-152 -180Q-113 -219 -57 -226Q-96 -217 -128 -192Z','#f1eed469');
  ink('M-174 -165q24 -30 50 -43','#e8f4d2',3.3);ink('M-175 -153l-5 12','#f5ebcf',1.3);
  // Dry-brush edges with spray spatters and a few ink runs baked into the glass.
  for(let j=0;j<750;j++){
    const a=3.55+random()*1.03,r=233+random()*21+random()*5,x=cos(a)*r,y=sin(a)*r;
    c.fillStyle=random()<.55?'#b5e2cd92':'#559a9c88';c.fillRect(x,y,.35+random()*2,.5+random()*1.5);
  }
  for(let j=0;j<1950;j++){const a=random()*TAU,r=228+random()*23;const light=cos(a+2.3);c.fillStyle=light>0?'#c1ebcf72':'#dbad9766';c.fillRect(cos(a)*r,sin(a)*r,random()*1.5+.3,.7+random());}
  for(let i=0;i<30;i++){const a=random()*TAU,r=237+random()*7;ring(0,0,r,random()<.5?'#91c6b88c':'#182b35ae',.6+random()*1.1,a,a+.02+random()*.10);}
}
function cacheCrystal(){
  if(townPrint)return;
  townPrint=surface(512,512,()=>local(256,256,()=>{c.save();c.beginPath();c.arc(0,0,244,0,TAU);c.clip();paintTown();c.restore();}),2);
  glassPrint=surface(512,512,()=>local(256,256,printGlass),2);
}
function crystalButton(){
  const over=hit(596,688,248,60,advance);
  local(720,718,()=>{
    path('M-98 -21L106 -25L96 -18L115 -17L104 -11L100 17L-105 23L-99 16L-115 16L-101 9Z',over?'#f5e1a9':'#a9ccaf');
    ink('M-92 26L88 21','#72938b',1);text('开始游戏',-9,0,23,'#152829','center',family,800);ink('M55 0h18m-7 -6l7 6 -7 6','#182d2e',2);
  });
}
const shortEntry=matchMedia('(prefers-reduced-motion: reduce)');
function crystalCover(visible,progress=0){
  cacheCrystal();const u=sat(progress),dive=shortEntry.matches?0:smooth(sat((u-.1)/.84));
  const zoom=Math.exp(3.48*dive),aim=smooth(sat(dive*1.7));
  const reveal=smooth(sat((u-(shortEntry.matches ? .12 : .71))/(shortEntry.matches ? .88 : .29)));
  c.save();c.globalAlpha=1-reveal;box(0,0,W,H,'#050809');
  const y=crystal.y+2.2*sin(clock*.83)*(1-dive),gx=crystal.x-crystal.windowX*zoom*aim,gy=mix(y,405,dive)-crystal.windowY*zoom*aim;
  local(gx,gy,()=>{
    glow(-9,-15,306,298,'#73c9bc2b');glow(36,71,305,225,'#ba89701c');
    c.drawImage(townPrint,-256,-256,512,512);c.drawImage(glassPrint,-256,-256,512,512);
    if(u<.35)glow(-77,51,10,11,'#fbcf8d66');
  },zoom,zoom);
  if(visible&&u<.2){c.save();c.globalAlpha*=1-smooth(u/.2);
    // Offset print registration and a slanted brush underline on the wordmark.
    local(720,621,()=>{c.transform(1,-.025,-.10,1,0,0);text('死神的实习期',2,3,72,'#986e5b','center',art,900);text('死神的实习期',0,0,72,'#eee5cd','center',art,900);path('M-179 43Q-19 27 173 34L124 39Q-40 33 -179 43Z','#ca8b70');});
    if(screenMode==='title'){
      buttons.push({x:crystal.x-248,y:y-248,w:496,h:496,contains:p=>hypot(p.x-crystal.x,p.y-y)<246,fn:advance});
      crystalButton();
    }c.restore();}
  c.restore();
}

let entryPrepared=false;
function drawCrystalEntry(){
  const duration=shortEntry.matches ? .62 : 2.25,t=sat(age/duration);
  if(!entryPrepared&&t>.12){
    level=0;outcome=null;motes.length=0;shakes=flare=0;game.init();drawMarket();entryPrepared=true;
  }
  crystalCover(true,t);
  if(!shortEntry.matches&&t>.19&&t<.84){
    const k=(t-.19)/.65,alpha=.34*sin(PI*k);
    fade(alpha,()=>local(720,405,()=>{
      for(let i=0;i<36;i++){
        const a=i*2.39996+k*.23,r=80+((i*73+550*k)%430);
        const end=r+(18+66*k)*(r/400);
        const x=cos(a)*r,y=sin(a)*r*.76;
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(cos(a+.01)*(r+end)/2,sin(a+.01)*(r+end)*.38,cos(a+.035)*end,sin(a+.035)*end*.76);
        c.strokeStyle=i%5?'#b3d7c2':'#ecbb9b';c.lineWidth=i%4===0?1.55:.8;c.stroke();
      }
    }));
  }
  if(t>=1&&entryPrepared){entryPrepared=false;switchTo('play');}
}
