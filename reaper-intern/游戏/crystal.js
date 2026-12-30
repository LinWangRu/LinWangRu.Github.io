'use strict';
const crystal={x:720,y:321,r:244};
let glassPrint;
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
function crystalButton(){
  const over=hit(596,688,248,60,advance);
  local(720,718,()=>{
    path('M-98 -21L106 -25L96 -18L115 -17L104 -11L100 17L-105 23L-99 16L-115 16L-101 9Z',over?'#f5e1a9':'#a9ccaf');
    ink('M-92 26L88 21','#72938b',1);text('开始游戏',-9,0,23,'#152829','center',family,800);ink('M55 0h18m-7 -6l7 6 -7 6','#182d2e',2);
  });
}
const shortEntry=matchMedia('(prefers-reduced-motion: reduce)');
function crystalCover(visible,progress=0){
  glassPrint??=surface(512,512,()=>local(256,256,printGlass),2);
  const u=sat(progress),dive=shortEntry.matches?0:smooth(sat((u-.12)/.76));
  const zoom=1+3*dive*dive;
  const reveal=smooth(sat((u-(shortEntry.matches ? .12 : .72))/(shortEntry.matches ? .88 : .28)));
  const y=mix(crystal.y+1.7*sin(clock*.68),405,dive);
  if(!entryPrepared)renderTownPreview(dive);
  c.save();c.globalAlpha=1-reveal;
  drawCurtainStage(shortEntry.matches?0:clock);
  local(crystal.x,y,()=>{
    glow(-9,-15,306,298,'#73c9bc27');glow(36,71,305,225,'#ba897019');
    c.save();c.beginPath();c.arc(0,0,crystal.r,0,TAU);c.clip();
    c.drawImage(townLens,-244,-244,488,488);
    const rim=c.createRadialGradient(-20,-23,135,0,0,245);rim.addColorStop(0,'#11232c00');rim.addColorStop(.76,'#0d25311c');rim.addColorStop(1,'#10282ddd');
    box(-245,-245,490,490,rim);c.restore();c.drawImage(glassPrint,-256,-256,512,512);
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
  if(!entryPrepared&&t>(shortEntry.matches ? .12 : .72)){
    dynamic.visible=true;townFigures.visible=false;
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
