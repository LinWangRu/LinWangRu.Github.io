'use strict';
const black='#080f23';
function scarf(x,y,shadow,run){
  const shade=shadow?'#167290':'#d44b1c',light=shadow?ice:sun;
  local(x,y,()=>{
    const t=clock*5,dy=sin(t)*8-7*run;
    path(`M6 3Q-29 ${2+dy} -59 ${-7+dy}T-118 ${-18-dy}L-99 ${-9-dy}L-123 ${-1-dy}Q-83 ${-4+dy} -62 ${7+dy}Q-39 ${20+dy} -9 14Z`,shade,black,1.6);
    path(`M0 0Q-31 ${dy} -51 ${-8+dy}Q-79 ${-26+dy} -122 ${-15-dy}L-111 ${-11-dy}Q-80 ${-21+dy} -49 ${-2+dy}Q-29 ${9+dy} 0 10Z`,light);
    ink(`M-21 ${9+dy}Q-49 ${13+dy} -78 ${-8+dy}`,light,1.3);
  });
}
function foxMask(){
  const porcelain=vgrad(-37,62,'#fff8da','#ffecc7','#c98256');
  path('M-21 -8L-27 -41L-8 -23Q3 -27 15 -23L31 -41L27 -9L33 0L24 12L15 15L10 23L-3 23L-15 14L-25 5Z',porcelain,black,2.8);
  for(let s of [-1,1])local(4,0,()=>{
    path('M6 -17L24 -35L18 -14L12 -9Z','#af3528');
    path('M2 -1L22 -9L18 -1L6 4Z',black);
    ink('M7 9L19 6L24 0M7 13L18 10','#b63d26',1.7);
    path('M3 -9L11 -18L7 -9Z','#a32d23');diamond(12,-2.6,2.8,'#ffce62');
  },s,1);
  path('M0 12H10L5 17Z',black);diamond(4,-15,4,'#c43c21');star(4,-15,2.5,ivory);
}
function wanderer(x,y,s,shadow,pace=0,jumping=false,dir=1){
  local(x,y,()=>{
    const trim=shadow?ice:sun,dark=shadow?'#083049':black;
    const stride=jumping?.74:sin(clock*17)*pace;
    const bob=jumping?0:abs(stride)*4+sin(clock*3)*1.3;
    for(const side of [-1,1])local(side*6,-46+bob,()=>{
      path('M-11 1L12 -3L11 21L7 28L9 44L21 48L18 51L-7 51L-10 29L-14 16Z',dark,black,2);
      ink('M-7 31L6 35M-7 37L7 40',shadow?'#197690':'#6b5361',2.8);
      ink('M-5 49H17',trim,1.3);
    },1,1,side*stride*.92);
    local(0,-78+bob,()=>{
      path('M-15 -7L12 -5L27 22L18 32L-17 31L-31 19Z','#101a2c',black,2);
      local(-5,0,()=>{
        path('M-71 39L-74 31L57 -47L61 -41Z',black,trim,1);
        for(let i=0;i<5;i++)segment(34+i*4,-29-i*2.4,37+i*4,-24-i*2.4,trim,1.7);
        segment(26,-37,40,-17,trim,3);
      });
      path('M-18 -8L13 -4Q9 21 28 43L4 40L-7 48L-43 41L-56 33L-34 21Z',shadow?'#0b415a':vgrad(0,49,'#253455','#101932','#080d1e'),black,2);
      ink('M-47 35L-26 41L-8 35L-6 14L-23 -6M6 4L-4 24L20 36',trim,1.2);
      path('M-26 18L14 21L15 28L-28 24Z','#87322c',black,1.4);diamond(-8,23,5,trim);
      local(-11,5,()=>{
        path('M0 -9L-11 0L-21 27L-15 36L-4 33L6 10L6 1Z',dark,black,2);
        ink('M-19 20L-6 26M-16 15L-4 20',trim,1.8);
      },1,1,-stride*.86);
      path('M-17 -7Q-42 -29 -24 -45L-30 -51L-16 -49L-22 -57Q-2 -57 6 -51L9 -58L26 -45L31 -27L20 -4Z',dark,black,2);
      path('M-15 -37Q-32 -49 -53 -29L-46 -34L-55 -18Q-25 -24 -21 -36',dark,black,2);
      ink('M-41 -30Q-34 -38 -24 -37M-20 -45L-9 -48','#416086',1.7);
      if(shadow){
        path('M-15 -32L-18 -57L-4 -43L20 -42L32 -58L27 -29L34 -19L13 -5Z',dark,ice,1.6);
        path('M9 -20L29 -26L22 -17Z',ice);glow(20,-21,28,15,'#61efffa9');
      }else local(10,-23,foxMask,.86,.82,.12);
      scarf(-18,-10,shadow,pace);
      path('M-28 -10L5 -3L24 -6L18 6L5 10L-22 1Z',shadow?'#1a9ab1':'#e9731d',black,1.3);
      ink('M-22 -6L2 2L19 -2',trim,3);star(-17,-4,5,ivory);
    },1,1,pace*.09);
  },s*dir,s);
}
function rockDeck(x,y,w,seed){
  const rand=rng(seed);
  local(x,y,()=>{
    const floorColor=vgrad(0,161,'#193354','#0b152a','#060e1c');
    box(0,0,w,810-y,floorColor);
    for(let i=0;i<w;i+=17){
      const r=rand()*96+32;
      path(`M${i} 8l17 0 -2 ${r*.63} -9 ${r*.37}Z`,i%2?'#121f38':'#0a1429');
      if(rand()<.39)ink(`M${i} 18l10 14 -9 ${r*.5}`,'#41648766',1.2);
    }
    box(0,0,w,18,vgrad(0,18,'#6293a3','#264064','#172441'),night,1.6);
    for(let k=18;k<w;k+=44)segment(k,0,k-6,17,black,2);
    segment(1,1,w-1,1,'#bcecf0',2);
    for(let i=0;i<w*.16;i++){
      const px=rand()*w;
      path(`M${px} 1l${rand()*16-6} ${-rand()*16-2}l3 14Z`,'#1a344e');
    }
    for(let edge of [17,w-17]){
      segment(edge,21,edge,79,'#855e37',2);diamond(edge,39,7,sun);star(edge,81,9,sun);
    }
  });
}
