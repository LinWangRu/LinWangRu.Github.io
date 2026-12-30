'use strict';
const gold='#e09a52', shade='#110919';
function darkSteel(y,h){return vgrad(y,h,'#b26a65','#4e3348','#261932','#0f0a1b','#531c30');}
function gild(y,h){return vgrad(y,h,'#fff2ae','#eea654','#863625','#ffc773');}
function wing(){
  path('M80 -172Q106 -330 316 -400L267 -343Q295 -303 354 -289Q310 -279 291 -253L372 -113Q299 -158 281 -130L301 -76Q241 -135 192 -85L170 -18Z',vgrad(-390,356,'#160e23','#69172b','#ef3829','#4b1127','#120d1c'),shade,6);
  for(let i=0;i<6;i++){
    const x=335-26*i,y=-139+sin(i)*37;
    path(`M244 -325Q${x-45} -253 ${x} ${y}Q${x-13} -214 244 -325`,i%2?'#8d1c32':'#350f27');
  }
  path('M72 -170Q103 -336 326 -411L257 -348Q276 -315 371 -284Q322 -289 293 -253Q327 -226 381 -104L343 -140Q319 -225 260 -241L303 -291L242 -314Q175 -265 169 -151Z',darkSteel(-410,278),shade,5);
  ink('M90 -237Q146 -352 313 -402L245 -346Q265 -311 348 -287M277 -244Q326 -214 367 -126','#fa8849',3);
  for(let i=0;i<4;i++)path(`M${158+i*24} ${-313-i*16}l${15+i*5} -38l-4 34`,darkSteel(-380,80),gold,1.2);
}
function helm(){
  twin(()=>{
    path('M36 -5Q153 -34 103 -160Q99 -100 74 -94L72 -130Q55 -79 22 -63Z',gild(-156,143),shade,6);
    path('M44 -21Q146 -67 103 -154Q118 -77 54 -70L32 -54Z',darkSteel(-136,108),gold,2);
    for(let i=0;i<6;i++)local(55+i*10,-43-i*i*1.7,()=>ink('M-6 -19Q10 -3 -3 13','#110916',3),1,1,-.19*i);
    path('M62 -23L113 -48L85 -15L98 -22L58 15Z','#25132a',gold,3);
  });
  path('M0 -88L61 -56L55 -8L68 7L32 63L0 87L-32 63L-68 7L-55 -8L-61 -56Z',darkSteel(-81,164),shade,5);
  path('M0 14L-57 -24L-39 39L0 73L39 39L57 -24Z','#0d0614');
  twin(()=>{
    path('M0 -56L25 -116L30 -58L56 -88L49 -41L72 -47L50 -16L12 1Z',gild(-111,125),shade,3.4);
    path('M11 -43L24 -83L26 -47L42 -59L26 -30L13 -17Z','#482036');
    path('M0 -24L71 -39L44 -2L14 13Z',darkSteel(-39,52),gold,2.2);
    path('M6 11L46 -10Q38 19 15 19Z','#ff1e12');
    path('M12 10L42 -6Q29 14 15 14Z','#fff0a2');glow(26,7,44,19,'#ff4922bc');
    path('M58 -8L79 -8L45 53L42 31L14 55L18 32L47 13Z',darkSteel(-12,64),gold,2);
    path('M5 40L25 23L14 60Z','#e5b085');
    for(let i=0;i<3;i++)path(`M${6+i*10} 47l7 -5l-5 14Z`,ember);
  });
  path('M0 -134L16 -62L11 -12L0 32L-11 -12L-16 -62Z',gild(-130,155),shade,3);
  path('M0 -77L10 -48L0 -29L-10 -48Z','#d51929','#ffe489',2);
  star(0,-47,10,ivory);glow(0,-47,30,31,'#ff38148a');
  path('M-22 58L0 65L22 58L0 91Z',gild(56,34),shade,3);
}
function armor(){
  path('M-94 -226Q-191 -126 -224 14L-124 -12L-135 21L-48 -6L0 26L61 -3L124 19L120 -15L221 12L110 -222Z',vgrad(-170,191,'#77172b','#b7242b','#3b0f26','#100a19'),shade,7);
  twin(()=>{
    for(let i=0;i<5;i++)path(`M${40+i*10} -165L${58+i*36} ${-9+i*3}L${40+i*32} -17Z`,'#210c22a8');
    path('M10 -125L79 -150L91 -72L138 -18L138 -4H39L22 -56Z',darkSteel(-136,132),shade,6);
    for(let i=0;i<3;i++)local(0,i*22,()=>path('M31 -101L95 -118L106 -97L43 -71Z',darkSteel(-115,43),gold,2));
    path('M0 -196L86 -246L143 -181L103 -133L127 -68L47 -99L0 -87Z',darkSteel(-240,160),shade,5);
    for(let i=0;i<3;i++)local(0,i*23,()=>path('M0 -158L92 -195L77 -157L0 -122Z',darkSteel(-195,73),gold,2.6));
    path('M0 -168L84 -243L134 -215L99 -172L10 -129Z',darkSteel(-236,100),gold,3);
    ink('M18 -164L78 -220L101 -215L84 -193L34 -166','#eb6640',4);
    path('M73 -220L91 -273L109 -238L178 -303L159 -244L210 -256L189 -218L234 -189L175 -179L145 -151L112 -185Z',darkSteel(-285,137),shade,6);
    path('M74 -220L105 -225L167 -285L138 -224L193 -241L156 -207L214 -191L175 -188L142 -167L99 -203Z',gild(-270,102),shade,2);
    path('M91 -219L151 -231L135 -211L172 -194L143 -175Z',darkSteel(-231,50),shade,2);
    diamond(139,-201,10,blood,ember,2);
    for(let i=0;i<3;i++)local(7*i,22*i,()=>path('M122 -151L184 -189L205 -144L162 -115Z',darkSteel(-188,74),gold,2));
    path('M142 -85L219 -134L227 -61L177 -37Z',darkSteel(-129,89),shade,5);
    for(let i=0;i<4;i++)local(149+i*19,-72-i*5,()=>{
      path('M0 -10L17 -15L24 13L10 33L-2 17Z',darkSteel(-14,44),gold,1.7);
      path('M0 14L15 17L9 44Z',gild(12,33),shade,1.5);
    });
  });
  path('M0 -220L31 -168L0 -104L-31 -168Z',gild(-197,89),shade,4);
  path('M0 -204L19 -167L0 -129L-19 -167Z',vgrad(-204,75,'#ffba47','#e4131d','#6b1534'),'#fff1ac',2);
  glow(0,-165,52,71,'#ff3b168e');star(0,-168,25,ivory);
  local(0,-259,helm);
}
const batWings=surface(782,440,()=>local(391,422,()=>twin(wing)),2);
const lord=surface(528,488,()=>local(264,448,armor),2.4);
function demon(x,y,size,lean=0){
  local(x,y,()=>{
    ellipse(0,0,215,25,'#0b0614bb');
    const breathe=sin(clock*2.4)*4;
    glow(0,-216,354,305,'#ff5e2770');
    c.drawImage(batWings,-391,-422+breathe*2,782,440);
    c.drawImage(lord,-264,-448+breathe,528,488);
    for(let s of [-1,1]){glow(s*28,-252+breathe,64,9,'#ff392682');star(s*29,-252+breathe,6,ivory,2);}
  },size,size,lean);
}
function knight(x,y,size,attack,cloak){
  local(x,y,()=>{
    const silver=vgrad(-133,132,'#fffedd','#789cb7','#3c4267','#e3faff','#504e72');
    path(`M-19 -88Q-89 ${-51+sin(clock*5)*10} -111 -63L-81 -37L-100 -22Q-51 -15 4 -37Z`,cloak,shade,4);
    ink('M-90 -28Q-43 -29 -11 -61','#ffffff71',3);
    for(let s of [-1,1])local(s*19,-6,()=>{
      path('M-15 -36H10L21 1H-23Z',silver,shade,4);box(-22,-9,43,9,gold,shade,4);
    },s,1);
    path('M-35 -76L18 -86L35 -50L16 -19H-26Z',silver,shade,5);
    path('M-32 -46L17 -39L40 -53L27 -30L-28 -27Z','#663436',shade,3);diamond(15,-36,8,gold);
    path('M-14 -121Q-26 -183 -92 -136Q-54 -147 -79 -110Q-46 -140 -22 -107Z',cloak,shade,4);
    path('M-43 -82Q-61 -118 -25 -140Q19 -155 38 -122L47 -83L15 -63L-26 -68Z',silver,shade,4);
    path('M-10 -116L44 -122L50 -87L15 -71L-9 -84Z','#1c1930',shade,3);
    ink('M0 -104L12 -100M32 -101L42 -105','#70ffff',5);
    path('M-39 -122L40 -130L50 -116L-44 -110Z',gold,shade,3);
    path('M5 -141L22 -152L19 -106L7 -113Z',silver,shade,2);
    for(let i=0;i<4;i++)segment(3+i*10,-86,5+i*10,-79-i,ember,3);
    ellipse(-29,-99,13,13,gold,shade,3);star(-29,-99,10,ivory);
    path('M-34 -79L17 -66L43 -78L28 -58L-14 -59Z',cloak,shade,2);
    if(level===5){
      path('M-39 -136L-56 -169L-23 -152L-10 -183L4 -153L39 -175L26 -138Z',gild(-183,48),shade,3);
      diamond(-10,-150,8,blood,ivory);
    }
    if(level===2)twin(()=>path('M35 -110Q69 -111 66 -151Q87 -90 37 -93Z',gild(-146,52),shade,3));
    if(level===3){
      path('M-105 -114L-55 -136L-83 -186Q-9 -183 16 -132L68 -119Q16 -103 -105 -114',cloak,shade,4);
      ink('M-61 -137L7 -143',gold,7);star(-27,-139,13,ivory);
    }
    if(level===4)for(let i=0;i<3;i++)path(`M-29 ${-129+i*11}l-52 -24l20 28Z`,'#dbfcff',shade,3);
    local(33,-49,()=>{
      if(level===2){
        box(-5,-132,10,142,gold,shade,1,3);
        twin(()=>path('M2 -117Q27 -107 49 -132Q64 -97 44 -70Q22 -99 2 -91Z',silver,shade,4));
      }else if(level===3){
        box(-5,-118,10,117,gold,shade,4,3);ellipse(0,-109,22,22,cloak,ember,4);star(0,-109,21,ivory);
      }else path('M-12 -19L-9 -105L0 -128L10 -108L12 -19Z',hgrad(-12,24,'#94e8fe','#fff','#6c99c1'),shade,3);
      path('M-31 -34L0 -24L30 -34L23 -14H-23Z',gold,shade,3);
      ellipse(0,-1,14,15,silver,shade,3);diamond(0,-24,8,cloak,ivory);
    },1,1,.67+attack);
    if(level===1){
      path('M-86 -84L-34 -104L17 -84L14 -23L-33 2L-84 -24Z',silver,gold,5);
      path('M-76 -76L-34 -91L7 -76L5 -32L-33 -7L-75 -30Z',cloak,shade,3);
    }
    path('M-60 -66L-36 -78L-9 -66L-13 -30L-34 -14L-57 -34Z',cloak,ember,4);star(-34,-47,22,ivory);
  },size);
}
function skillIcon(i,x,y){
  local(x,y,()=>{
    const a=[ember,'#dfa4ff','#74ddff','#a2f1b0'][i];
    ellipse(0,0,29,29,shade,a,1.6);glow(0,0,35,35,a+'55');
    if(i===0){path('M0 20Q-23 15 -13 -9L-6 -2Q0 -9 -4 -23Q18 -6 11 -2L17 -7Q22 14 0 20',blood,a,2);path('M-4 16Q-12 7 2 -4Q0 4 8 7Q9 17 -4 16',ivory);}
    if(i===1)twin(()=>{path('M0 1L21 -16L15 6L6 17L0 13',a);path('M3 2L12 0L8 7Z',shade);});
    if(i===2){ink('M-20 13Q-2 -19 21 -8M-19 20Q-2 -10 16 -5',a,3);star(9,1,16,ivory);}
    if(i===3){path('M-6 -17H6V-8Q29 12 0 19Q-29 12 -6 -8Z',a,ivory,2);box(-9,-20,18,6,gold);ink('M0 -2V12M-7 5H7','#21554b',4);}
  });
}
