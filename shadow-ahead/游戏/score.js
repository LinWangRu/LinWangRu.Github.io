'use strict';
const score={
  tempo:95,
  bar(step,n,active,t,thud,noise){
    const base=[38,41,36,43,34,38,36,33][floor(step/8)%8];
    const k=step%8;
    if(k===0){
      n(base,12,.142,'sine',.12);n(base+7,12,.077,'triangle',.25);
      n(base+24,8,.045,'sine',.5);n(base+26,8,.025,'sine',.53);
    }
    if([0,3,5,6].includes(k)){
      const melody=[74,77,81,79, 77,72,69,72, 67,69,72,79, 74,72,69,67, 65,69,72,77, 81,86,81,79, 77,72,67,69, 72,69,64,62];
      const p=melody[floor(step/8)%8*4+[0,3,5,6].indexOf(k)];
      n(p,4,.103,'triangle',.014);n(p+12,1.7,.015);n(p,4,.042,'sine',.045,.264);
    }
    if(active){
      if([0,3,4].includes(k))thud(70,.31,.115,t);
      if(k%2)noise(1860,.16,.032,{delay:t,to:1100});
      if(k===1||k===7)n(base+19,2,.064,'triangle');
    }
  },
  effects:{
    step({thud,noise}){thud(115,.118,.068);noise(900,.12,.077,{to:440});},
    leap({noise,tone}){noise(1200,.34,.195,{to:320});tone(278,.38,.095,{to:559});},
    echo({tone,noise}){tone(463,.52,.088,{to:703});noise(660,.27,.107,{to:1780});},
    land({thud}){thud(78,.29,.155);},
    collect({metal,tone}){metal(880,.75,.048);tone(1318,.61,.072,{delay:.083});},
    gate({tone,noise}){noise(420,.84,.17,{to:1600});[293,440,587,880].forEach((f,i)=>tone(f,.91,.099,{delay:i*.067}));},
    seal({thud,metal}){thud(58,.4,.24);metal(196,.54,.12);},
    fall({tone,noise}){tone(342,.82,.13,{to:84,wave:'triangle'});noise(675,.56,.16,{to:127});}
  }
};
