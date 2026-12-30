'use strict';
let mapScale=1.445,originX=0,originZ=0;
function mapExtent(){const [cols,rows]=[5,4];mapScale=min(690/(blockSize*cols),545/(blockSize*rows));originX=-bounds.x+cols*blockSize/2;originZ=-bounds.z+rows*blockSize/2;}
const atlasX=822,atlasY=371;
function atlasPoint(p){p=onChart(p);return {x:atlasX+(p.x-originX)*mapScale,y:atlasY+(p.z-originZ)*mapScale};}
function atlasWorld(pt){return {x:originX+(pt.x-atlasX)/mapScale,z:originZ+(pt.y-atlasY)/mapScale};}
let mapLayer,mapLevel=-1;
function drawGrid(){
  box(0,0,W,H,'#0c1727');
  for(let i=0;i<90;i++)segment(i*18,0,i*18,H,'#bbf4ff08');
  for(let i=0;i<45;i++)segment(0,i*18,W,i*18,'#bbf4ff08');
  const w=blockSize*mapScale;
  const [cols,rows]=[5,4],left=atlasX-cols*w/2,top=atlasY-rows*w/2;
  box(left-6,top-6,cols*w+12,rows*w+12,'#625e59',brass,7);
  for(const d of districts){
    const {x,y}=atlasPoint(d);
    box(x-w/2+7,y-w/2+7,w-14,w-14,[7,17].includes(d.i)?'#235454':'#233649','#4a6161',4);
    for(const b of d.buildings){
      const p=atlasPoint(b);
      box(p.x-b.w*mapScale/2,p.y-b.depth*mapScale/2,b.w*mapScale,b.depth*mapScale,b.style<0?'#475464':d.color,'#aab6b549',2);
    }
    if(!permitted(d)){drawVeilTile(d,x,y,w);continue;}
    text(d.name,x,y-29,16,ivory,'center',family,600);
    c.save();c.setLineDash([5,6]);
    segment(x-w/2,y-w/2,x+w/2,y-w/2,'#e5c17992');
    segment(x-w/2,y-w/2,x-w/2,y+w/2,'#e5c17992');c.restore();
  }
  for(let i=0;i<=rows;i++)text(avenues[i],448,top+i*w,14,brass,'right');
  for(let i=0;i<=cols;i++)text(streets[i],left+i*w,top+rows*w+18,14,brass);
  segment(left,top+w/2,left+cols*w,top+w/2,'#c4b58e52',2);text('灯市步行街',left+w*.75,top+w/2+20,14,brass);
  text('北',1276,145,25,skin.light,'center',art);
  path('M1276 165L1260 214L1276 201L1292 214Z',brass);
  text('暮钟城',1276,259,32,ivory,'center',art);
  segment(1277-15*mapScale,303,1277+15*mapScale,303,mint,2);text('30 m',1277,326,16,mint);
}
function atlas(){
  if(mapLevel!==level){mapExtent();mapLayer=surface(W,H,drawGrid,1.3);mapLevel=level;}
  c.drawImage(mapLayer,0,0,W,H);
  const me=atlasPoint(cameraState.guide);
  const route=routeForLevel();
  for(const car of traffic){
    const pos=trafficAt(car,night.time);if(!inPatrol(pos.x,pos.z))continue;const p=atlasPoint(pos);
    box(p.x-1.6,p.y-1.6,car.horizontal?6:3,car.horizontal?3:6,'#ffc971');
  }
  for(const o of night.items){
    if(o.spent||!movable(o))continue;
    const p=atlasPoint(o);
    diamond(p.x,p.y,3,notes.checked.includes(o.id)?brass:'#8395a1');
  }
  for(const p of night.people){
    if(p.dead||(night.day===2&&!visibleResident(p)))continue;
    const loc=atlasPoint(p);
    if(p.target){ring(loc.x,loc.y,9,redInk,2);diamond(loc.x,loc.y,5,'#fd465e');}
    else ellipse(loc.x,loc.y,p.civilian?1.65:3,p.civilian?1.65:3,p.civilian?'#8ddab797':mint);
  }
  const meD=districtAt(cameraState.guide),spot=atlasPoint(meD);
  const half=blockSize*mapScale/2-9;box(spot.x-half,spot.y-half,half*2,half*2,null,mint,5,2);
  if(transit){
    c.save();c.setLineDash([6,6]);let last=me;
    for(const node of transit){
      const next=atlasPoint(node);segment(last.x,last.y,next.x,next.y,brass,2);last=next;
    }
    c.restore();ring(last.x,last.y,7,brass,2);
  }
  local(me.x,me.y,()=>{
    path('M0 0L-16 -29Q0 -37 16 -29Z','#98fffa50');
    path('M0 -11L8 8L0 5L-8 8Z',ivory,coal,2);
  },1,1,cameraState.angle);
  text('街区全图',48,143,37,ivory,'left',art);
  text(`所在街区   ${meD.name}`,48,193,20,mint,'left');
  text(`已步行   ${floor(cameraState.guide.step)} 米`,48,230,18,skin.light,'left');
  text('亮区归你管理，雾区暂未移交。',48,294,19,ivory,'left');
  text('WASD 自行移动，打断导航。',48,329,19,ivory,'left');
  text('白箭头  自己     红菱形  目标',48,392,18,redInk,'left');
  text('青色点  路人     橙色点  车辆',48,427,18,mint,'left');
  text('金菱形  已查验的道具',48,462,18,brass,'left');
  if(level===0){text('建筑入口',48,509,22,brass,'left');venues.forEach((v,i)=>smallButton(48+(i%2)*165,532+floor(i/2)*55,157,v.name,()=>walkToVenue(v)));}
  if(level!==0){text('本次巡区',48,541,25,ivory,'left',art);
  text(level===0?'苹果市集与蔷薇剧院':'随委托逐步开放新社区',48,580,18,dim,'left');
  text(`${patrolStreets().length} 条街  ·  ${patrolDistricts().length} 个社区`,48,615,18,brass,'left');}
  const target=night.people.find(p=>p.target&&!p.dead);
  if(target){
    text('名单方位',1277,429,22,redInk);
    for(const [i,p] of night.people.slice(0,levels[level].targets).entries()){
      text(p.name+'  '+(p.dead?'已死':night.day===1||visibleResident(p)?locationName(p):(notes.sites.filter(s=>s.name===p.name).at(-1)?.place||'未知')+' · 昨见'),1312,469+i*31,16,ivory,'center',family,500,215);
    }
  }
  const seen=notes.sites.map(s=>s.place);
  for(const d of route)if(seen.includes(d.name)){
    const p=atlasPoint(d);diamond(p.x-55,p.y-54,4,mint);
  }
}
function navigateTo(d){
  if(!permitted(d)){logEvent('此社区尚未开放',brass);return;}
  const p=cameraState.guide,start=districtAt(p);
  const path=[];
  const offsetX=abs(p.x-start.x),offsetZ=abs(p.z-start.z);
  if(offsetX>10&&offsetZ>10){
    if(offsetX>39)path.push({x:p.x,z:start.z});
    else if(offsetZ>39)path.push({x:start.x,z:p.z});
    else {logEvent('请先走到街口，再点地图导航',brass);return;}
  }else if(offsetX>offsetZ)path.push({x:p.x,z:start.z});
  else path.push({x:start.x,z:p.z});
  path.push({x:start.x,z:start.z},{x:d.x,z:start.z},{x:d.x,z:d.z});
  transit=path;mapPinned=false;planView=false;resumeLook();
  logEvent(`步行前往${d.name} · WASD 可中断`,mint);
}
function handBook(){
  box(0,0,W,H,'#060e1bd9');
  plate(168,105,1104,566,'#152537',brass,20);
  text('冥界手账',222,161,38,ivory,'left',art);
  text('记录目击时刻、名单与路人动向，以及查验过的物件',473,162,20,dim,'left');
  segment(222,200,1218,200,'#c4ac7880');
  text('行踪  /  目击时间',222,237,21,redInk,'left');
  text('物件  /  可干预时段',727,237,21,brass,'left');
  const rows=7,lines=notes.sites.slice().reverse(),items=notes.checked.slice().reverse();
  for(let i=0;i<rows;i++){
    const index=i+rows*notePage,y=281+i*42;
    const row=lines[index];
    if(row)text(`${timeLabel(row.t)}   ${row.name} · ${row.place}   ${row.action}`,222,y,18,ivory,'left',family,500,468);
    const o=night.items[items[index]];
    if(officeObjects[items[index]])text(rooms[relayStops.find(s=>s.key===items[index]).room].title+' · '+officeObjects[items[index]].title,727,y,18,brass,'left',family,500,465);
    if(rites[items[index]])text(`${rooms[items[index]].title} · ${rites[items[index]].title}`,727,y,18,brass,'left',family,500,465);
    if(o)text(`${windowText(o)}    ${propSite(o).name} · ${goods[o.kind].label}`,727,y,18,skin.light,'left',family,500,465);
  }
  if(!lines.length)text('走近并面向人物，记下他们在做什么。',222,288,19,dim,'left');
  if(!items.length)text('在第一天点击道具，查验时段。',727,288,19,dim,'left');
  const count=max(1,Math.ceil(max(items.length,lines.length)/rows));
  smallButton(220,586,134,'上一页',()=>notePage--,notePage>0);
  text(`${notePage+1} / ${count}`,405,610,19,ivory);
  smallButton(457,586,134,'下一页',()=>notePage++,notePage+1<count);
  if(night.day===2)smallButton(730,586,226,'回到第一天重新观察',()=>prepareDay(1));
  smallButton(991,586,219,'合上手账   B',()=>panel=null);
}
