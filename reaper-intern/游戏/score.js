'use strict';
const score={
  tempo:86,
  bar(step,n,active,t,thud,noise){
    const bar=floor(step/6)%8,k=step%6;
    const bass=[45,40,41,43,38,40,41,40][bar];
    const third=[3,3,4,4,3,3,4,4][bar];
    if(k===0){n(bass,7,.118,'triangle',.045);n(bass+7,9,.052,'sine',.13);}
    if(k%2===0||active){
      const pitch=bass+[12,19,24+third,19,24,12+third][k];
      n(pitch,4,.068);n(pitch+12,1.4,.02);n(pitch+19,.62,.011);
    }
    if(k===1||k===4){
      const melody=[81,76,79,74,72,76,71,67,69,74,72,67,69,72,68,71][bar*2+(k===4?1:0)];
      n(melody,5,.054,'sine',.007);n(melody+12,2,.013,'triangle');
    }
    if(active)noise(step%2?1243:765,.09,.051,{q:3,delay:t});
  },
  effects:{
    turn({metal,thud}){metal(416,.19,.074);metal(580,.13,.053,.07);thud(82,.12,.145,.038);},
    chime({metal,tone}){metal(322,1.75,.135);tone(643,1.5,.087);tone(484,1.87,.089,{delay:.028});},
    bend({tone,noise}){tone(523,.31,.061,{to:657});noise(1050,.17,.1,{to:520});},
    saved({tone,metal}){[659,988,1318].forEach((f,i)=>tone(f,1,.084,{delay:i*.085}));metal(990,.21,.031);},
    kitten({tone}){tone(460,.35,.108,{to:695,wave:'triangle'});tone(695,.51,.11,{to:340,delay:.23});},
    shift({noise,tone}){noise(570,.61,.14,{to:2400});tone(240,.64,.14,{to:720});}
  }
};
