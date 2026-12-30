'use strict';
const score={
  tempo:112,
  bar(step,n,active,t,thud,noise){
    const beat=step%8, bar=floor(step/8)%8;
    const bass=[38,34,41,33,38,36,31,33][bar];
    const line=[[12,19,24,27],[12,19,24,28],[16,19,24,31],[16,19,25,28]][bar%4];
    if(beat===0){
      n(bass,10,.155,'triangle',.043);n(bass+7,10,.067,'triangle',.17);
      line.slice(0,3).forEach((d,i)=>n(bass+d,9,.042,'sine',.24,i*.055));
    }
    if(step%2===0||active)n(bass+line[[0,1,2,1,3,2,1,2][beat]],2.6,.092,'triangle');
    if([0,3,6].includes(beat)&&active)thud(49,.38,.17,t);
    if(beat===4){noise(820,.28,.08,{delay:t,to:260});n(bass+24,5,.09,'sine',.09);}
    if(bar>=4&&beat%2===0)n([74,72,69,65,67,64,60,64,62,67,70,69,64,61,64,69][floor(step%32/2)],4,.061,'triangle',.05);
  },
  effects:{
    cast({tone,noise,thud}){noise(250,.7,.48,{to:1600,attack:.22});tone(85,.7,.21,{to:350,wave:'triangle'});thud(62,.37,.24);},
    bats({tone,noise}){for(let i=0;i<5;i++){noise(800,.16,.21,{delay:i*.1,to:210});tone(500,.15,.047,{delay:i*.1,to:270});}},
    dodge({noise,tone}){noise(1600,.41,.28,{to:300});tone(750,.25,.08,{to:1350});},
    drink({tone}){[300,450,600,900].forEach((f,i)=>tone(f,.38,.124,{delay:i*.072,to:f*1.3}));},
    hit({thud,noise,metal}){thud(55,.48,.39);noise(690,.42,.35,{to:113});metal(162,.32,.102);},
    slash({thud,noise,metal}){noise(2550,.23,.3,{to:530});metal(541,.39,.116,.055);thud(76,.28,.27,.047);},
    warn({tone}){tone(212,.28,.13,{to:145,wave:'triangle'});}
  }
};
