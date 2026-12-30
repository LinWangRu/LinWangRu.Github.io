'use strict';
const skin={gold:'#edb776',light:'#fff0bd',dark:'#140b19',panel:'#462032',stars:5,start:'开 门 迎 战',resume:'继续值班',select:'勇者名册',chapter:'今日预约',next:'下一位勇者',finale:'年度优秀魔王',epilogue:['六封感谢信压在了王座的扶手上。','“谢谢你让我知道，原来我也能成为勇者。”','魔王把明天的闹钟，又拨早了五分钟。']};
const levels=[
  {name:'见习骑士',moves:'击击击击击击',color:'#288fc7',limit:30,line:'“这次，我一定能走出这座城堡！”'},
  {name:'重盾卫士',moves:'守击守击守击击',color:'#449f86',limit:26,line:'“盾牌借来的，别打坏了。”'},
  {name:'狂战士',moves:'击怒击怒击',color:'#ee503b',limit:24,line:'“来吧！接我这一斧！”'},
  {name:'药剂师',moves:'击药守击药击击',color:'#bf76df',limit:22,line:'“药水还有两瓶。应该够了吧？”'},
  {name:'疾风剑客',moves:'闪击守闪怒击闪击',color:'#489abc',limit:18,line:'“你的火，我都看得清。”'},
  {name:'王都监察长',moves:'守怒闪药守击怒闪',color:'#db913f',limit:15,line:'“我可是专门来查放水的。”'}
];
const skills=['狱火弹','夜蝠群','擦身斩','藏血瓶'];
const intents={击:'直击 · 正常受伤',守:'架盾 · 火伤减半',闪:'翻滚 · 闪避狱火',怒:'狂暴 · 受伤加半',药:'饮药 · 命中后回 16'};

let duel;
function preview(i){
  const l=levels[level],intent=l.moves[duel.round];
  const repeats=duel.last===i;
  const dodge=i===2||(i===0&&intent==='闪');
  let n=[24,14,0,-18][i];
  if(intent==='守'&&i===0)n/=2;
  if(intent==='怒'&&n>0)n*=1.5;
  if(dodge)n=0;
  const extra=level===5?7:0;
  const suspicion=max(0,duel.sus+(dodge?(i===2?24:-8):i===3?35:-14)+(repeats?40:0)+extra);
  const hurt=min(100,duel.hp-n);
  const hp=hurt<=0?0:min(100,hurt+(intent==='药'?16:0));
  return {i,hp,n,suspicion,dodge,repeats};
}
function choose(i){
  if(duel.action||duel.round>=levels[level].moves.length)return;
  duel.action=preview(i);duel.t=0;
  snd(['cast','bats','dodge','drink'][i],.53);
}
function updateDuel(dt){
  const a=duel.action,l=levels[level];
  if(!a)return;
  const old=duel.t;duel.t+=dt;
  if(old<.67&&duel.t>=.67){
    duel.hp=a.hp;duel.sus=a.suspicion;duel.last=a.i;
    if(a.dodge){duel.dodges++;snd('dodge',-.56);burst(335,524,'#a0e6ff');}
    else if(a.n>0){impact(338,510,ember);snd('hit',-.5);}
    else{burst(330,461,'#83fac4',25,168,-80);snd('drink',-.5);}
  }
  if(old<1.34&&duel.t>=1.34&&duel.hp>0&&duel.sus<100){
    impact(984,440,'#fff1bc',7);snd('slash',.4);duel.round++;
  }
  if(duel.t<2.07)return;
  duel.action=null;
  if(!duel.hp)return finish(0,'勇者倒下了','“说好是新手友好型魔王呢？”','必须让勇者活着。留意狂暴增伤和血瓶。');
  if(duel.sus>=100)return finish(0,'演砸了','监察记录  ·  放水嫌疑达到 100','避免连续同招，交替使用狱火和夜蝠能降低嫌疑。');
  if(duel.round===l.moves.length){
    const stats=`勇者剩余 ${duel.hp} HP   ·   擦身 ${duel.dodges} 次   ·   嫌疑 ${duel.sus}`;
    if(duel.hp>l.limit)return finish(0,'挑战太轻松',stats,`“下次认真点！”  勇者须剩 1 至 ${l.limit} HP。`);
    const stars=3+(duel.hp<=10)+(duel.dodges>0);
    finish(stars,stars===5?'一战封神':'险胜，好评！',stats,stars===5?'“那一瞬间，我真的以为自己要输了。”':'剩余 10 HP 以内和至少一次擦身各加一星。');
  }
}
function flying(a,t){
  const f=sat(t/.67),x=mix(956,329,f),y=472-sin(PI*f)*162;
  if(t<.67){
    if(a.i===0){
      for(let k=8;k>=0;k--){const u=max(0,f-k*.024);glow(mix(956,329,u),472-sin(PI*u)*162,66-k*3,51-k*3,'#ff531acc');}
      ellipse(x,y,23,23,'#ffb923','#ffffbc',4);star(x,y,31,ivory);
    }else if(a.i===1){
      for(let j=-2;j<=2;j++)local(x+j*32,y+j*26,()=>{
        glow(0,0,67,47,'#ba50ffb0');twin(()=>path('M0 -6Q19 -28 37 -16Q17 -10 20 6Q11 -1 0 14Z',shade,'#d89aff',1.8));diamond(0,1,5,blood);
      },1,cos(clock*24+j)*.65+.79);
    }else if(a.i===2){
      for(let k=0;k<4;k++)ink(`M${x+175} ${y+61+k*9}Q${x} ${y-63} ${x-115} ${y+28}`,'#bcefff',6-k);
    }else skillIcon(3,x,y);
  }else if(t<1.3){
    const color=a.dodge?'#abfaff':a.n<0?'#88ffb2':ember;
    text(a.dodge?'极限闪避':a.n<0?'＋18':`−${a.n}`,326,331-(t-.67)*85,49,color,'center',art);
    if(levels[level].moves[duel.round]==='药'&&duel.hp>0)text('饮药 ＋16',328,376,25,'#94ffc3');
  }else if(t<1.61&&duel.hp&&duel.sus<100){
    fade(1-(t-1.3)/.31,()=>{path('M710 530Q990 475 1167 227Q1033 508 710 530','#fff6b4');glow(937,430,204,117,'#ff942d90');});
  }
}
function duelBar(x,y,w,name,value,ratio,color){
  plate(x,y,w,79,'#110b1be6','#9a6444');text(name,x+23,y+27,24,ivory,'left');text(value,x+w-22,y+28,23,ivory,'right',roman,700);
  const bar=w-44;
  box(x+22,y+50,bar,12,'#392639');if(ratio)box(x+22,y+50,bar*ratio,12,hgrad(x,bar,color,skin.light));
  for(let i=1;i<10;i++)segment(x+22+bar*i/10,y+50,x+22+bar*i/10,y+62,'#1009208a',1.5);
}
function drawDuel(){
  palace();
  box(0,0,W,604,['#00000000','#13765b32','#da2a0b26','#781ec346','#09388f4a','#ff880023'][level]);
  const l=levels[level],a=duel.action,t=duel.t;
  const rush=a&&duel.hp&&duel.sus<100?smooth((t-.89)/.41)*(1-smooth((t-1.42)/.54)):0;
  const hop=a?.dodge?sin(sat((t-.42)/.51)*PI)*121:0;
  const bossY=581+(duel.round===l.moves.length?smooth((t-1.38)/.67)*134:0);
  demon(1051,bossY,1.04,a?sin(min(1,t/.68)*PI)*-.12+max(0,1-abs(t-1.39)*5)*.125:0);
  const x=331+rush*508,y=586-hop-rush*40;
  ellipse(x,587,109,13,'#120b1c9e');knight(x,y+sin(clock*4)*3,1.13,rush*.68,l.color);
  if(a)flying(a,t);
  duelBar(34,25,408,l.name,`${duel.hp} / 100`,duel.hp/100,'#298bbc');
  duelBar(829,25,409,'魔王 · 你',`${l.moves.length-duel.round} / ${l.moves.length}`,1-duel.round/l.moves.length,'#b41a26');
  duelBar(460,25,351,'放水嫌疑',`${duel.sus} / 100`,sat(duel.sus/100),duel.sus>=65?blood:'#b56e36');
  box(0,606,W,204,vgrad(606,204,'#110b19e6','#0b0813'));segment(0,606,W,606,'#a6603a',2);
  text(`第 ${min(l.moves.length,duel.round+1)} / ${l.moves.length} 招   ·   让勇者以 1–${l.limit} HP 击败你`,47,641,24,skin.light,'left',family,600);
  text('每招换勇者一击  ·  同招连用 +40 嫌疑  ·  满 100 穿帮',1388,641,21,'#e3bfa9','right');
  if(!a){
    const moves=l.moves.split('');
    moves.forEach((move,i)=>{
      const tx=327+(i-(moves.length-1)/2)*46;
      const current=i===duel.round;
      plate(tx-20,165,40,44,current?skin.gold:'#180d20',current?ivory:gold,5);
      text(i<duel.round?'✓':move,tx,187,21,current?shade:ivory);
    });
    plate(125,235,402,88,'#130c1bea','#dfad72');
    text(intents[l.moves[duel.round]],326,261,24,skin.light);
    text(duel.round===0?l.line:'“轮到我反击了！”',326,298,19,ivory);
    path('M317 323L326 335L335 323Z',skin.gold);
  }
  for(let j=0;j<4;j++){
    const bx=38+j*344,by=679, view=preview(j);
    const hover=!a&&hit(bx,by,330,104,()=>choose(j));
    const active=a?.i===j||hover;
    const danger=!view.hp||view.suspicion>=100;
    const color=danger?'#ff8377':skin.light;
    plate(bx,by,330,104,active?'#59273a':'#251421',active?skin.light:'#815238');
    skillIcon(j,bx+48,by+52);
    text(`${j+1}   ${skills[j]}`,bx+96,by+31,25,active?ivory:skin.gold,'left',family,700);
    text(a?(active?'施放中…':'等待反击'):`余血 ${view.hp}   嫌疑 ${view.suspicion}`,bx+96,by+72,21,a?dim:color,'left');
  }
}
function cover(visible){
  palace();demon(1050,754,1.57,.015);
  box(0,0,960,H,hgrad(0,960,'#100819fc','#160b19df','#180b1a00'));
  if(!visible)return;
  ornament(345,147,462);
  text('D E M O N    O N    D U T Y',345,189,21,skin.gold,'center',roman);
  c.save();c.shadowColor='#cd2918';c.shadowBlur=22;
  text('魔王今天',330,299,132,ivory,'center',art);
  text('也要放水',391,429,139,vgrad(350,135,'#fffbc0','#ffa85b','#e35b39'),'center',art);
  c.restore();
  text('让勇者残血赢下决斗，还得让他相信自己的实力。',352,535,22,'#f1cdb5');
  mainButtons(123,599);
}
const game={title:cover,draw:drawDuel,update:updateDuel,
  key(code){const m=/^(?:Digit|Numpad)([1-4])$/.exec(code);if(m)choose(Number(m[1])-1);},
  init(){duel={hp:100,sus:0,round:0,last:-1,dodges:0,t:0,action:null};}
};
