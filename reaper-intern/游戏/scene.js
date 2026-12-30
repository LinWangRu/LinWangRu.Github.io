'use strict';
const brass='#e3b46f', mint='#83ffe3', coal='#0b1624';
function cog(x,y,r,angle,color){
  local(x,y,()=>{
    for(let j=0;j<22;j++)local(0,0,()=>path('M-10 -85L-8 -103H8L10 -85Z',color,coal,1.5),1,1,j*TAU/22);
    for(let i=0;i<6;i++)local(0,0,()=>path('M-9 -85L-5 0H5L9 -85Z',color,coal,2),1,1,i*PI/3);
    ring(0,0,81,color,17);ring(0,0,86,'#ffecaf61',2);ring(0,0,20,color,11);ring(0,0,71,coal,3);
    for(let i=0;i<6;i++)ellipse(81*cos(i*PI/3),81*sin(i*PI/3),4,4,coal,brass,1);
  },r/100,r/100,angle);
}
function clockFace(x,y,r){
  local(x,y,()=>{
    ellipse(0,0,313,313,'#1a2531','#51393a',15);
    ellipse(0,0,293,293,vgrad(-290,580,'#437071','#163544','#172138','#452e47'),brass,4);
    glow(0,-50,336,320,'#55efd366');
    for(let i=0;i<60;i++)local(0,0,()=>{
      segment(0,-280,0,i%5===0?-262:-272,brass,i%5===0?4:1.7);
      if(i%5===0){
        text(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-235,39,'#fbe1a3','center',roman);
        path('M0 -195L-18 -114L0 -26L18 -114Z','#62b9a423','#f9cb8570',2);
        diamond(0,-194,8,brass);
      }
    },1,1,i*PI/30);
    for(let r of [306,286,206,185,146,68,52])ring(0,0,r,brass+'91',r===206?4:1.5);
    for(let i=0;i<80;i++)ellipse(175*cos(i*TAU/80),175*sin(i*TAU/80),1.6,1.6,'#fff2b3');
    path('M0 -61L13 -23L223 -89L27 -6L66 12L-2 17L-170 -134L-25 -19Z','#181427',brass,3);
    ellipse(0,0,23,23,brass,coal,4);star(0,0,21,ivory);
  },r/310);
}
function district(){
  const r=rng(461);
  box(0,0,W,H,vgrad(0,H,'#100f25','#1f4759','#336063','#a7826b','#331f35'));
  glow(750,380,733,542,'#6edbc448');
  for(let i=0;i<430;i++){
    const x=r()*W,y=r()*H;star(x,y,r()**5*7+1,'#fff1cb9e');
  }
  for(let k=0;k<3;k++){
    const color=['#264054','#22293e','#14192c'][k];
    for(let i=-1;i<36;i++){
      const x=i*46,y=490+k*122-r()**2*200,w=48+floor(r()*26);
      box(x,y,w,H-y,color);
      const spire=28+r()**2*137;
      path(`M${x-6} ${y}l${w/2+6} ${-spire}l${w/2+6} ${spire}Z`,color);
      segment(x+w/2,y-spire,x+w/2,y-spire-26,color,2);
      for(let a=0;a<4;a++)for(let b=0;b<3;b++)if(r()<.52)box(x+11+b*14,y+11+a*25,6,13,r()<.23?'#ffce79':'#68948c',null,3);
    }
    box(0,402+k*110,W,410,vgrad(402+k*110,410,'#0d172800','#0d1728'));
  }
  for(let x of [45,340,1169,1376]){
    for(let i=0;i<38;i++)ellipse(x,22*i,i%2?5:11,15,'#10142244','#110f20',5);
    segment(x-1,0,x-1,H,'#c1976477',2);
  }
  grain(W,H,452,.085);
}
const town=surface(W,H,district,1.4);
const dial=surface(700,700,()=>clockFace(350,350,314),1.5);
const wheels=['#453044','#8c6048','#d39d5c'].map(color=>surface(248,248,()=>cog(124,124,115,0,color),2));
function wheel(x,y,r,s,i){local(x,y,()=>c.drawImage(wheels[i],-r,-r,2*r,2*r),1,1,clock*s);}
function tower(cover=false){
  c.drawImage(town,0,0,W,H);
  const cx=cover?999:163;
  c.drawImage(dial,cx-416,-75,832,832);
  wheel(cx-320,625,242,.071,1);wheel(cx+318,577,216,-.1,1);wheel(cx+365,27,177,.115,0);
  wheel(15,16,174,-.09,1);wheel(54,766,229,.07,0);wheel(1382,763,160,.14,2);
  box(0,0,W,H,vgrad(0,H,'#0c112658','#1114240f','#0b132787'));
  const r=rng(17);
  for(let i=0;i<56;i++){
    const y=mod(r()*840-clock*(11+r()*25),840),x=r()*W+sin(i+clock)*28;
    fade(.58+.39*sin(i+clock*2),()=>{glow(x,y,11,13,'#74ffd758');star(x,y,r()*6+1,mint);});
  }
}
