'use strict';
const ember='#ffc672', blood='#ee4136', abyss='#150d1c';
function lancet(x,y,w,h){
  local(x,y,()=>{
    const outline='M-50 350V105Q-50 48 0 0Q50 48 50 105V350Z';
    path(outline,vgrad(0,340,'#230f26','#a83237','#f3793b','#58172d'),'#120d1c',14);
    ink(outline,'#b35846',2);
    for(let i=0;i<5;i++){
      local(-40+i*20,0,()=>{
        for(let k=0;k<8;k++)diamond(0,100+k*31+(i%2)*15,9,k%2?'#ffb95788':'#7c1d37af','#4d152a');
      });
    }
    ink('M0 340V120Q0 90 42 69M0 120Q0 90 -42 69M-50 240H50M-50 150H50','#331329',6);
    ring(0,62,23,'#491428',5);star(0,62,25,'#ffdc9c');
  },w/100,h/350);
}
function rose(x,y,r){
  local(x,y,()=>{
    ellipse(0,0,196,196,vgrad(-180,360,'#430e28','#c93231','#ffad4a'),'#160e20',20);
    for(const radius of [207,198,177,162,91,54])ring(0,0,radius,'#c27a4a',2);
    for(let i=0;i<24;i++)local(0,0,()=>{
      path('M0 -52Q-32 -105 0 -161Q32 -105 0 -52',i%2?'#f85935':'#ffab52','#330e20',5);
      path('M0 -68L-6 -112L0 -135L6 -112Z','#ffdb74');
      diamond(0,-179,15,'#8c2333','#311021',4);diamond(0,-179,7,ember);
      star(0,-207,7,'#ffb970');
    },1,1,i*PI/12);
    for(let i=0;i<8;i++)local(0,0,()=>path('M0 0L-13 -34L0 -52L13 -34Z',ember,'#461729',4),1,1,i*PI/4);
    ellipse(0,0,18,18,'#ffe694');glow(0,0,180,180,'#ff711662');
  },r/200);
}
function cathedral(){
  const rand=rng(535);
  box(0,0,W,H,vgrad(0,H,'#160d1e','#6d1c2b','#e24424','#351326','#0e0a17'));
  for(let i=0;i<14;i++)lancet(6+i*110,40+sin(i)*34,83,458);
  for(let i=0;i<3;i++)rose(245+i*470,224,174);
  for(let i=0;i<5;i++)local(15+i*470,0,()=>{
    twin(()=>{
      path('M0 310Q0 84 246 -24H0Z','#211023','#100b15',9);
      ink('M22 306Q25 102 249 -6M39 302Q51 111 251 6','#9a4233',5);
      for(let j=0;j<7;j++)diamond(42+j*29,149-j*23,7,'#bb4939');
    });
    box(-39,0,78,568,hgrad(-39,78,'#0c0916','#421a29','#170c19','#5b2130','#160f20'));
    for(let i=-2;i<=2;i++)box(i*15-4,0,9,564,hgrad(i*15-4,9,'#110c19','#703134','#170e1d'));
    for(let y of [104,288,450,523]){
      path(`M-56 ${y}h112l-21 31h-70Z`,'#211422','#9d4a36',2);
      box(-53,y,106,6,'#451c28','#a04833');diamond(0,y+12,9,blood,ember);
    }
  });
  box(0,369,W,204,vgrad(369,204,'#230f2200','#310d20','#fb5127'));
  for(let i=0;i<200;i++){
    const x=rand()*W,h=rand()**3*132;
    path(`M${x-15} 559l15 ${-h} 18 ${h}Z`,'#270e20','#ff7f4444');
  }
  for(let i=0;i<5;i++){
    const y=520+i*9;
    box(0,y,W,10,'#1a1021','#8b3327');segment(0,y+1,W,y+1,'#ff844c68',2);
  }
  box(0,566,W,244,vgrad(566,244,'#603137','#301627','#100d19','#0f0b14'));
  for(let i=-16;i<=16;i++)segment(720+68*i,567,720+176*i,H,'#120c1a',4);
  for(let y of [574,591,621,680,761]){segment(0,y,W,y,'#130f19',3);segment(0,y+2,W,y+2,'#ff805037');}
  for(let r of [270,292,348,357])ellipse(720,607,r,r*.15,'#80192c22','#ed74487a',2);
  for(let i=0;i<70;i++){
    const x=rand()*W,y=575+rand()*80;segment(x,y,x+rand()*47,y,'#ea79474a',1);
  }
  for(let x of [122,503,939,1318])local(x,510,()=>{
    path('M-8 20L-5 -44L-35 -59L-42 -80L-12 -67H12L42 -80L35 -59L5 -44L8 20L26 30H-26Z','#160d1d','#aa5340',2);
    for(let y of [-44,-21,7,18])box(-14,y,28,6,'#4c1c26','#ae5733');
    diamond(0,-57,8,ember);glow(0,-92,117,132,'#ff4c218c');
  });
  for(let s of [0,1])local(s*W,0,()=>{
    path('M0 0H330Q165 132 121 375L59 329L21 384L0 365Z',hgrad(0,235,'#260917','#791422','#360c22','#b62228'),'#c65936',3);
    for(let i=0;i<6;i++)ink(`M${30+i*52} 0Q${9+i*22} 110 ${i*20} 343`,'#19091c80',10);
    for(let i=0;i<34;i++)ellipse(13+i*11,5+sin(i*.082)*116,9,i%2?4:7,'#08071390','#110b1a',4,i*.06-1.27);
  },s?-1:1,1);
  box(0,0,W,H,vgrad(0,H,'#0a0713ae','#0d091628','#0e0a1636','#0e0716ba'));
  grain(W,H,424,.09);
}
const hall=surface(W,H,cathedral,1.35);
function fire(x,y,s=1){
  local(x,y,()=>{
    glow(0,-34,74,110,'#ff42199a');
    for(let i=0;i<6;i++){
      const dx=sin(clock*5+i*9)*13,dy=cos(clock*8+i)*9;
      local((i-2.5)*7,0,()=>path(`M0 0Q-24 -20 ${dx} -38Q${dx+8} -50 ${dx} ${-77+dy}Q29 -30 10 -8Z`,vgrad(-75,70,'#ec232b','#ff7c16','#fff497')),1,.7+.35*cos(i+clock*6));
    }
    ellipse(0,-8,16,10,'#fff5b0');
  },s);
}
function palace(){
  c.drawImage(hall,0,0,W,H);
  for(const x of [122,503,939,1318])fire(x,444,.82);
  const r=rng(9);
  for(let i=0;i<95;i++){
    const y=mod(r()*700-clock*(25+r()*66),700);
    const x=r()*W+sin(clock*2+i)*14;
    fade(sin(y*PI/700),()=>ellipse(x,y,r()*2+.5,1+r()*4,i%3?ember:blood,null,0,.48));
  }
}
