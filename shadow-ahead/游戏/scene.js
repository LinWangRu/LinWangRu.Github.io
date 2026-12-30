'use strict';
const ice='#8cf2fc', sun='#ffca72', night='#07132b';
function pagoda(x,y,size,layers,col,lights){
  local(x,y,()=>{
    box(-19,-44*layers,38,44*layers+56,col);
    for(let k=0;k<layers;k++)local(0,-k*44,()=>{
      box(-36,-32,72,39,col);
      for(let j=-3;j<=3;j++)box(j*9-2,-24,4,13,lights);
      box(-49,0,98,6,col);box(-48,-8,96,2,col);
      for(let j=-6;j<=6;j++)box(7.4*j,-12,1.5,13,col);
      path('M-86 -48Q-68 -30 -23 -57L0 -81L23 -57Q68 -30 86 -48Q75 -29 37 -26H-37Q-76 -29 -86 -48',col);
      ink('M-82 -43Q-64 -28 -15 -56M82 -43Q64 -28 15 -56',lights,1.2);
      for(let s of [-1,1]){segment(s*73,-37,s*73,-20,col,1.5);ellipse(s*73,-18,2,4,lights);}
    },1-k*.08,1);
    const top=-44*layers-36;
    segment(0,top,0,top-67,col,3);
    for(let k=0;k<6;k++)ellipse(0,top-k*7,10-k,3,col);
    star(0,top-67,6,lights);
  },size);
}
function cliff(points,fill){
  c.beginPath();c.moveTo(0,H);
  for(const [x,y] of points)c.lineTo(x,y);
  c.lineTo(W,H);c.closePath();c.fillStyle=fill;c.fill();
}
function pine(x,y,h,color){
  local(x,y,()=>{
    path('M-3 2L0 -100L4 3Z',color);
    for(let j=0;j<6;j++)local(0,-j*12,()=>path('M0 -36Q-19 -7 -28 -8L-15 -1L-22 0L-5 4L0 0L13 4L10 -2L28 -3Q14 -9 0 -36',color),1-j*.14,1);
  },h/100);
}
function maple(x,y,scale,seed){
  const rand=rng(seed);
  function b(depth,len){
    const a=rand()*.4-.2;
    const dx=len*(.65+rand()*.4),dy=len*(-.4+a);
    path(`M0 ${depth*2}Q${dx*.5} 0 ${dx} ${dy}L${dx} ${dy-depth*2}Q${dx*.46} -3 0 ${-depth*3}Z`,'#100e21');
    if(depth>0){
      for(let i of [-1,1])local(dx,dy,()=>b(depth-1,len*(.56+rand()*.41)),1,1,i*(rand()*.63+.17));
    }else{
      for(let i=0;i<64;i++){
        const x=dx+rand()*80-40,y=dy+rand()*43-24;
        const color=['#450f2a','#8a1936','#b33135','#d23d33','#f07039'][floor(rand()*3)+(y>dy?2:0)];
        local(x,y,()=>path('M0 0L-8 -6L-3 -5L-2 -10L2 -5L7 -7L4 -1Z',color),.65+rand()*.7,1,rand()*3);
      }
    }
  }
  local(x,y,()=>b(5,114),scale,abs(scale));
}
function celestial(){
  const rand=rng(10020);
  box(0,0,W,H,vgrad(0,H,'#071536','#123165','#275f8f','#6bb4c9','#c3d4cb','#6fa9c2','#162751'));
  for(let i=0;i<720;i++){
    const x=rand()*W,y=rand()*488;star(x,y,rand()**6*5+.8,'#f7f5dcac');
  }
  const mx=903,my=254,r=169;
  glow(mx,my,505,505,'#8cdafe77');glow(mx,my,281,276,'#d8fff5a8');
  ellipse(mx,my,r,r,vgrad(my-r,2*r,'#fcffe5','#d3f5ef','#9cdbeb'));
  c.save();c.clip();
  const rock=AssetLab.field(350,350,2028,(x,y,n)=>[68,153,193,max(0,(n(x*.023,y*.023,6)-.46)*335)]);
  c.drawImage(rock,mx-r,my-r,r*2,r*2);c.restore();
  for(let i=0;i<118;i++){
    const x=rand()*W,y=rand()*360+80;
    glow(x,y,38+rand()*240,rand()*14+1,'#d2ffff32');
  }
  for(let k=0;k<4;k++){
    const y=365+k*92;
    const color=['#6297b0','#376389','#1d416d','#102747'][k];
    const n=AssetLab.noise(94+k*37),pts=[];
    for(let x=0;x<=W;x+=3){
      const height=y+114-n(x*.0035,17,6)*278+sin(x*.009+k*2)*39;
      pts.push([x,height]);
      if(k>1&&rand()<.41)pine(x,height+8,rand()**3*97+14,color);
    }
    cliff(pts,color);
    if(k===0)pagoda(797,438,.47,4,color,'#ffdc9f');
    if(k===1){pagoda(1105,423,.71,4,color,'#ffd79e');pagoda(500,432,.42,3,color,'#f7d291');}
    if(k===2)pagoda(199,484,.82,5,color,'#ffd98c');
    box(0,y-90,W,317,vgrad(y-90,317,'#a6e4f000','#b2e3e986','#36639350'));
  }
  for(let k=0;k<2;k++){
    const y=643+k*56;
    ink(`M-45 ${y-155}Q565 ${y+217} 1483 ${y-168}`,'#0d1d34',4);
    for(let i=0;i<40;i++){
      const t=i/39,x=-45+1220*t+308*t*t,yy=y-155+744*t-757*t*t;
      segment(x,yy,x,yy+87,'#112442',4);
      if(i%4===0)glow(x,yy,18,18,'#ffd79489');
    }
  }
  box(0,550,W,260,vgrad(550,260,'#0b1b3500','#070f20'));
  maple(1483,206,-1.27,771);maple(-77,150,1.04,236);
  for(let i=0;i<9;i++){
    const x=535+i*33,y=171+sin(i*.78)*17-i*5;
    local(x,y,()=>path('M-15 -4Q-3 -4 0 2Q4 -2 12 -2Q3 0 0 6Q-7 -2 -15 -4','#132341'),.4+rand()*.7);
  }
  grain(W,H,88,.085);
}
const mountains=surface(W,H,celestial,1.33);
function lantern(x,y,s=1){
  local(x,y,()=>{
    glow(0,0,58,69,'#ff971c8c');ellipse(0,0,14,20,vgrad(-20,40,'#fa532b','#ffe878','#ff5024'),night,2);
    for(let i of [-1,1])box(-9,i*19-2,18,5,night);
    for(let i=-2;i<=2;i++)segment(-12,i*5,12,i*5,'#60212882',1);
    segment(0,22,0,38,'#9c3427',2);star(0,35,5,sun);
  },s);
}
function torii(x,y,s,active){
  local(x,y,()=>{
    const tint=active?sun:ice;
    glow(0,-81,142,183,active?'#ffc36770':'#8cfeff7a');
    for(const j of [-1,1]){
      box(j*57-8,-176,16,178,hgrad(j*57-8,16,'#140e1d','#9c2733','#230e20'),night,2,3);
      box(j*57-12,-32,24,33,night);box(j*57-12,-33,24,5,tint);
      segment(j*83,-162,j*83,-121,night,2);lantern(j*83,-111,.64);
    }
    path('M-108 -191Q0 -173 108 -191L93 -169H-93Z',night,'#290e23',2);
    ink('M-100 -183Q0 -168 100 -183',sun,2);
    box(-83,-166,166,9,'#932131',night,0,3);box(-78,-140,156,8,'#672433',night,0,3);
    box(-15,-167,30,41,night,sun,2,2);text('归',0,-146,21,sun,'center',art);
    ink('M-55 -129Q0 -91 55 -129','#cc9b67',3);
    for(let i=-2;i<=2;i++)local(i*18,-109-i*i*2.6,()=>path('M-3 0H4L0 9L4 9L0 20L-6 20L-2 11L-6 11Z',ivory));
    ellipse(0,-49,36,48,'#85f1ff26',tint,1);star(0,-49,23+sin(clock*3)*6,tint);
  },s);
}
function sky(){
  c.drawImage(mountains,0,0,W,H);
  const r=rng(11);
  for(let i=0;i<64;i++){
    const x=mod(r()*W-clock*(31+r()*82),W),y=mod(r()*H+clock*(9+r()*47),H);
    if(i%3===0)star(x,y,3+sin(clock*2+i)*2,'#fff9bf');
    else local(x+sin(clock+i)*17,y,()=>path('M-7 -2L0 -5L7 0L1 3Z',i%2?'#ec572e':'#bd2f38'),1,sin(i+clock*3),clock+i);
  }
}
