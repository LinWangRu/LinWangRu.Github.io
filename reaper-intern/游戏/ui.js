'use strict';
function ornament(x,y,w,color=skin.gold){
  local(x,y,()=>{
    twin(()=>{
      segment(14,0,w/2,0,hgrad(12,w/2,color,color+'00'));
      diamond(21,0,3,color);diamond(31,0,2,color);
    });star(0,0,11,color);diamond(0,0,9,null,color);
  });
}
function plate(x,y,w,h,fill,edge,r=9){
  local(x,y,()=>path(`M${r} 0H${w-r}L${w} ${r}V${h-r}L${w-r} ${h}H${r}L0 ${h-r}V${r}Z`,fill,edge,1.4));
}
function button(x,y,w,h,label,fn,primary=false){
  const hover=hit(x,y,w,h,()=>{snd('tap');fn();});
  const color=primary?skin.dark:skin.gold;
  if(hover)glow(x+w/2,y+h/2,w*.85,h*1.6,skin.gold+'59');
  plate(x,y,w,h,primary?vgrad(y,h,hover?ivory:skin.light,skin.gold):hover?skin.panel:skin.dark+'e6',hover?ivory:skin.gold);
  if(primary)plate(x+4,y+4,w-8,h-8,null,skin.dark+'70',6);
  for(const i of [x+19,x+w-19])diamond(i,y+h/2,3,color);
  text(label,x+w/2,y+h/2+1,primary?27:23,color,'center',family,primary?700:500,w-52);
}
function mainButtons(x,y){
  button(x,y,266,66,best.length&&best.length<levels.length?skin.resume:skin.start,advance,true);
  button(x+284,y,162,66,skin.select,()=>switchTo('select'));
  if(best.length)text(`${best.length} / ${levels.length}  已完成      ✦  ${sumStars()} / ${levels.length*skin.stars}`,x+223,y+101,19,skin.light);
}
function cycleSound(){
  const values=[0,25,45,65,85,100];
  AudioDesk.adjust(values[(values.indexOf(AudioDesk.volume)+1)%values.length]);snd('tap');
}
function tools(){
  const play=screenMode==='play';
  const x=play?1261:1332;
  const hover=hit(x,22,86,52,cycleSound);
  box(x,22,86,52,skin.dark+'cf',hover?ivory:skin.gold+'90',26);
  local(x+23,48,()=>{
    path('M-10 -4H-5L2 -10V10L-5 4H-10Z',skin.light);
    ink(AudioDesk.volume?'M6 -5Q11 0 6 5M10 -8Q17 0 10 8':'M6 -4L14 4M6 4L14 -4',skin.light,1.9);
  });
  text(AudioDesk.volume||'关',x+60,49,18,ivory);
  if(play){
    const over=hit(1358,20,60,56,pauseGame);
    ellipse(1388,48,26,26,skin.dark+'cf',over?ivory:skin.gold+'90',1);
    for(const i of [1380,1391])box(i,39,5,18,skin.light,null,1);
  }
}
function stars(cx,y,count,spacing){
  for(let j=0;j<skin.stars;j++){
    const x=cx+(j-(skin.stars-1)/2)*spacing;
    if(j<count)glow(x,y,spacing*.8,spacing*.8,skin.gold+'55');
    star(x,y,spacing*.43,j<count?skin.gold:'#555668',.94);
  }
}
function overlay(){
  box(0,0,W,H,skin.dark+'b9');
  const select=screenMode==='select';
  const width=select?1000:774;
  const left=(W-width)/2;
  plate(left,104,width,602,vgrad(104,602,skin.panel,skin.dark),skin.gold,24);
  plate(left+9,113,width-18,584,null,skin.gold+'66',18);
  ornament(720,148,420);
  const heading=str=>text(str,720,216,54,skin.light,'center',art);
  const menu=(label,action)=>button(585,578,270,61,label,action,true);
  if(select){
    heading(skin.chapter);
    levels.forEach((l,i)=>{
      const x=left+54+i%3*303, y=280+floor(i/3)*134, enabled=i<=unlocked();
      const hover=enabled&&hit(x,y,286,116,()=>start(i));
      plate(x,y,286,116,hover?skin.gold+'34':skin.dark+'bd',enabled?skin.gold+'a0':'#444454');
      text(`${stageNo(i)}   ${l.name}`,x+143,y+38,24,enabled?ivory:'#807d8a');
      if(best[i])stars(x+143,y+80,best[i],25);
      else text(enabled?'进入':'尚未解锁',x+143,y+81,18,enabled?skin.gold:'#807d8a');
    });
    menu('返回标题',()=>switchTo('title'));
  }else if(screenMode==='pause'){
    heading('暂 停');
    text(`${stageNo(level)}    ${levels[level].name}`,720,284,24,skin.gold);
    button(541,338,358,69,'继续游戏',advance,true);
    button(541,428,358,62,'重开当天   R',restartDay);
    button(541,512,358,62,skin.select,()=>switchTo('select'));
    text('Esc  继续      ·      M  调节音量',720,636,19,dim);
  }else if(screenMode==='result'){
    const o=outcome;heading(o.title);
    if(o.stars)stars(720,278,min(o.stars,floor(age*7)+1),63);
    else ornament(720,277,286,'#d98072');
    text(o.detail,720,337,26,ivory,'center',family,600,690);
    const chains=new Map();
    for(const p of night.death?[night.death]:night.people.filter(p=>p.dead)){
      const chain=p.chain.join(' → ');
      if(!chains.has(chain))chains.set(chain,[]);
      chains.get(chain).push(p.name);
    }
    let row=411-(chains.size-1)*16;
    for(const [chain,names] of chains){
      text(`${chain} → ${names.join('、')}`,720,row,21,o.stars?mint:redInk,'center',family,500,680);
      row+=34;
    }
    text(o.tip,720,479,19,skin.light,'center',family,400,686);
    if(age>.28){
      button(443,512,260,66,o.stars?(level===levels.length-1?'查看结局':skin.next):'再试一次',advance,true);
      button(736,512,260,66,o.stars?'重玩本关':historyStack.length?'撤回上一步':'重新观察',()=>o.stars||!historyStack.length?start(level):rewind());
      const hover=hit(600,604,240,50,()=>switchTo('title'));
      text('返回标题',720,630,21,hover?ivory:dim);
    }
  }else{
    heading(skin.finale);
    text(`${sumStars()}   /   ${skin.stars*levels.length}`,720,302,46,skin.gold,'center',roman);
    skin.epilogue.forEach((line,i)=>text(line,720,385+i*53,24,ivory,'center',family,500,682));
    menu('回顾旅程',advance);
  }
}
