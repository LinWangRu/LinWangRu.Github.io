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
    parcel({thud,metal}){thud(118,.17,.1,.02);metal(528,.21,.043,.08);metal(704,.32,.039,.16);},
    stride({noise,thud}){noise(640,.13,.038,{to:220});thud(112,.086,.037,.024);},
    lantern({metal,tone}){
      metal(395,.56,.078);
      tone(595,1.3,.072,{to:602,attack:.12});
      tone(790,1.06,.052,{delay:.14,attack:.18});
    },
    roll({thud,noise}){for(let i=0;i<5;i++){thud(74,.19,.09,i*.13);noise(320,.18,.12,{delay:i*.13,to:150});}},
    wood({thud,noise}){thud(70,.33,.23);for(let i=0;i<4;i++)noise(1360-i*260,.15,.23,{delay:i*.049,to:180});},
    fizz({tone,noise}){noise(2400,1,.15,{to:620,attack:.34});tone(218,.97,.09,{to:881,wave:'triangle',attack:.55});},
    boom({thud,noise,metal}){thud(45,.87,.38);noise(480,.84,.31,{to:85});metal(160,.52,.096,.056);},
    fall({tone,noise}){noise(610,.43,.11);tone(465,.58,.15,{to:92,wave:'triangle'});},
    rewind({tone,noise}){noise(160,.42,.17,{to:1325,attack:.28});tone(150,.5,.112,{to:650});},
    dance({tone}){[659,523,494,440,523,659,784,659].forEach((f,i)=>tone(f,.49,.087,{delay:i*.18,wave:'triangle'}));},
    turn({metal,thud}){metal(416,.19,.074);metal(580,.13,.053,.07);thud(82,.12,.145,.038);},
    chime({metal,tone}){metal(322,1.75,.135);tone(643,1.5,.087);tone(484,1.87,.089,{delay:.028});},
    saved({tone,metal}){[659,988,1318].forEach((f,i)=>tone(f,1,.084,{delay:i*.085}));metal(990,.21,.031);},
    kitten({tone}){tone(460,.35,.108,{to:695,wave:'triangle'});tone(695,.51,.11,{to:340,delay:.23});},
  }
};
