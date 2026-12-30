'use strict';
const plum='#342543', rim='#151326';
function scythe(){
  path('M-225 288L181 -239L199 -221L-211 299Z',hgrad(-223,402,'#dda457','#633b43','#d4a369'),rim,6);
  ink('M-220 290L184 -232','#f8d98a',3);
  path('M157 -189Q85 -299 -107 -263Q-218 -239 -284 -100Q-219 -323 7 -328Q159 -324 202 -224Z',vgrad(-336,220,'#fff8bf','#a6e6d9','#305a76','#1c2236'),rim,6);
  path('M182 -208Q86 -319 -68 -291Q-212 -269 -284 -100Q-210 -231 -99 -245Q51 -270 139 -163Z',vgrad(-298,150,'#2a4261','#6ae2cd','#eaffda'),rim,4);
  ink('M-265 -135Q-107 -367 139 -174','#ecffde',5);
  for(let i=0;i<9;i++)diamond(-124+i*32,-289-23*sin(i*.43)+i*i*.82,5,brass,rim);
  path('M163 -185L165 -260L193 -244L236 -268L215 -220L232 -184L186 -193L145 -140Z',plum,brass,4);
  ellipse(184,-219,23,23,'#118d88',brass,5);star(184,-219,23,ivory);glow(184,-219,60,60,'#62ffcf86');
  for(let i=0;i<9;i++)ellipse(-238,-167+i*13,5,9,'#0000',brass,2);
  star(-238,-44,28,brass);star(-238,-44,18,mint);glow(-238,-44,42,42,'#60ffc75e');
}
function hood(){
  path('M-123 36Q-177 -133 -72 -168Q10 -206 128 -86L96 -92Q193 0 92 52L15 97Z',vgrad(-189,268,'#78608a','#654369','#372b52','#241b38'),rim,7);
  path('M-156 56Q-175 -52 -116 -105Q-62 -157 3 -188Q79 -169 123 -91Q174 -1 119 51Q14 126 -156 56Z',vgrad(-176,252,'#665179','#473a62','#241834','#101124'),rim,6);
  path('M-128 41Q-147 -87 -21 -128Q77 -121 103 -52Q129 15 72 47Q-32 99 -128 41Z','#100f20',brass,4);
  ink('M-149 7Q-139 -107 -26 -147Q32 -138 69 -110M54 -140Q128 -89 131 -22','#a6849e',3);
  path('M-131 -61Q-80 -158 3 -186L-10 -147Q-72 -132 -131 -61','#b29ab233');
  for(let i=0;i<8;i++)segment(-111+i*10,-112-i*6,-106+i*10,-102-i*6,'#ffd893af',2);
  path('M-96 0Q-123 -66 -58 -89Q15 -114 57 -61Q93 1 41 20L20 30L13 51L-53 57L-64 31Q-89 28 -96 0Z',vgrad(-95,155,'#c9bcae','#fff4cc','#fff6df','#bb9b8e'),rim,5);
  for(let x of [-61,18]){
    ellipse(x,-17,24,31,rim,null,0,.13);
    ellipse(x-4,-16,8,15,'#51dcca');glow(x-4,-16,23,28,'#60ffe1b6');star(x-5,-21,8,ivory);
  }
  path('M-23 1L-33 15L-14 14Z',rim);ink('M-52 47L-51 35M-34 51L-33 37M-16 50L-16 36M1 48L1 34',rim,3);
  path('M57 -103L101 -143L131 -127L118 -91L140 -60L91 -71Z','#403456',brass,3);
  ellipse(96,-102,25,26,'#f4d497',rim,4);ellipse(102,-110,22,21,'#403456');star(103,-110,15,ivory);
  for(let i=0;i<3;i++)diamond(113+i*4,-52+i*17,6,brass);
  star(123,6,19,brass);
}
function robe(){
  path('M-96 55Q-96 165 -215 196Q-177 208 -139 202L-181 244Q-110 252 -72 229L-84 261Q-25 251 28 214L123 249L97 214L218 238Q142 182 97 42Z',vgrad(39,218,'#785482','#38254e','#19162d','#644568'),rim,7);
  path('M-42 79L-111 211L-50 190L-27 224L21 184L96 213L26 83Z',vgrad(75,140,'#5ba9a1','#174456','#0d2339'),rim,4);
  ink('M-190 198Q-77 182 -68 79M85 72Q103 195 194 224M-52 91L-49 171L-23 212L-7 149L-14 94',brass,3);
  for(let x of [-132,-83,58,96,147])star(x,197-26*sin(x*.04),10,brass);
  path('M-143 43Q-63 76 97 32L123 57L52 109L-38 128L-123 91Z','#3b2c53',rim,6);
  ink('M-138 56Q-29 104 110 48M-110 89L-45 116L62 92',brass,4);
  ellipse(-37,101,20,20,'#1c2936',brass,5);star(-37,101,21,mint);
  path('M40 102L116 55L156 122L76 194L26 154Z',plum,rim,6);
  ink('M54 175L130 100',brass,5);
  local(71,102,()=>{
    box(-46,-41,94,105,'#40283c',rim,8,6);box(-43,-46,89,96,'#f7d5a5',rim,5,4);box(-43,-49,89,92,'#813f4c',brass,5,3);
    box(-34,-41,72,76,null,brass,4,2);diamond(3,-4,25,plum,brass,2);star(3,-4,17,brass);
    for(let i=0;i<3;i++)box(13+i*8,25-i*3,11,28,'#ffe5bf',rim,7,3);
  },1,1,.3);
  path('M-74 102L-103 73L-169 94L-182 150L-112 173Z',plum,rim,5);ink('M-166 94L-144 160',brass,4);
  for(let i=0;i<3;i++)box(-174+i*11,91+sin(i)*4,14,26,'#f9ddae',rim,8,3);
}
const apprentice=surface(632,714,()=>local(321,362,()=>{scythe();robe();hood();}),2);
function lamp(){
  ink('M-13 -42Q0 -78 13 -42',brass,4);
  path('M-26 -32L-19 29H19L26 -32Z',vgrad(-32,64,'#278179','#8bffdd','#e5fff2'),rim,5);
  for(const s of [-1,1])segment(s*13,-33,s*10,27,'#44324d',3);
  path('M-33 -30L-12 -47L0 -55L12 -47L33 -30ZM-24 26H24L29 35L0 47L-29 35Z',plum,brass,3);
  glow(0,0,90,108,'#46ffd889');star(0,-4,25,ivory);
}
function reaper(x,y,s){
  local(x,y+sin(clock*2)*6,()=>{
    glow(0,-13,310,310,'#a17adb55');
    c.drawImage(apprentice,-321,-362,632,714);
    local(-167,113,()=>{segment(0,0,0,37,brass,3);local(0,93,lamp);},1,1,.13*sin(clock*2));
  },s);
}
function spirit(x,y,type,active){
  local(x,y+3*sin(x+clock*3),()=>{
    const color=type?mint:'#ffd7ac';
    if(active)glow(0,0,78,76,type?'#4bffd7aa':'#fb4040ac');
    path('M-28 23V-9Q-25 -34 0 -31Q26 -32 28 -6L31 27L14 19L2 30L-12 20Z',vgrad(-31,62,ivory,color,type?'#308f8d':'#b76960'),rim,3);
    if(!type)twin(()=>path('M8 -25L23 -41L26 -9Z',color,rim,2));
    for(const s of [-1,1])ellipse(s*10,-5,3.7,6,rim);
    ink('M-5 6Q0 11 5 6',rim,2);if(type){ring(0,-38,11,brass,2);star(0,-38,8,brass);}
    if(active&&type)star(0,17,11,ivory);
  });
}
