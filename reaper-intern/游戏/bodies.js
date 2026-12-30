'use strict';
const actorRate=1.25,bodyHistory=new WeakMap();
function pushFromBox(p,b,r){
 const dx=p.x-b.x,dz=p.z-b.z,hx=b.w/2,hz=b.depth/2;
 if(abs(dx)>=hx+r||abs(dz)>=hz+r)return;
 const a=dx-limit(dx,-hx,hx),c=dz-limit(dz,-hz,hz),len=hypot(a,c);
 if(len>0){if(len<r){p.x+=a*(r/len-1);p.z+=c*(r/len-1);}return;}
 const xx=hx+r-abs(dx),zz=hz+r-abs(dz);if(xx<zz)p.x+=(dx<0?-1:1)*xx;else p.z+=(dz<0?-1:1)*zz;
}
let roadSample=-Infinity,roadSolids=[];
function vehiclesFor(t){const sample=floor(t*24);if(sample!==roadSample){roadSample=sample;roadSolids=traffic.map(car=>{const length=car.variant===3?6.6:3.84;return {...trafficAt(car,sample/24),w:car.horizontal?length:1.77,depth:car.horizontal?1.77:length};});}return roadSolids;}
function solveBodies(dt=0){
 const bodies=night.people.filter(p=>!p.dead);for(const o of night.items)if(o.kind==='cat'&&!o.spent)bodies.push(o);
 const vehicles=vehiclesFor(night.time),states=[];
 for(const p of bodies){const r=p.kind==='cat' ? .29 : .445,room=roomAt(p),prev=bodyHistory.get(p),x=p.x,z=p.z;
  const walls=room?room.solids:districtAt(p).solids;
  const near=walls.filter(b=>(!b.seat||!seated(p))&&abs(x-b.x)<b.w/2+5&&abs(z-b.z)<b.depth/2+5);
  if(!room&&((abs(mod(x+bounds.x,96)-48)>39)||(abs(mod(z+bounds.z,96)-48)>39)))for(const car of vehicles)if(abs(x-car.x)<8&&abs(z-car.z)<8)near.push(car);
  const hold=()=>{for(const b of near)pushFromBox(p,b,r);if(room){const w=room.key==='lift'?2.35:7.3,d=room.key==='lift'?2:6;p.x=limit(p.x,room.x-w+r,room.x+w-r);p.z=limit(p.z,-d+r,d-r);}else{const [cols,rows]=permits[level];p.x=limit(p.x,-bounds.x+r,-bounds.x+96*cols-r);p.z=limit(p.z,-bounds.z+r,-bounds.z+96*rows-r);}};
  if(dt>0&&prev&&prev.room===room?.key){const dx=x-prev.x,dz=z-prev.z,dist=hypot(dx,dz),stride=min(dist,dt*(p.kind==='cat'?6:5.8)),n=max(1,Math.ceil(stride/.23));p.x=prev.x;p.z=prev.z;for(let j=0;j<n&&dist>.00001;j++){p.x+=dx/dist*stride/n;p.z+=dz/dist*stride/n;hold();}}
  hold();states.push({p,r,hold,room:room?.key});
 }
 // Positional impulses enforce a hard circular footprint. Static fixtures take priority.
 for(let pass=0;pass<5;pass++){
  const grid=new Map();let overlap=false;
  for(const a of states){const x=floor(a.p.x/1.2),z=floor(a.p.z/1.2);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const cell=grid.get((x+i)*4096+z+j);if(!cell)continue;
   for(const b of cell){const dx=a.p.x-b.p.x,dz=a.p.z-b.p.z,d2=dx*dx+dz*dz,diam=a.r+b.r;if(d2>=(diam-.00005)**2)continue;
    const len=Math.sqrt(d2),f=(diam-len+.00002)/2,ux=len?dx/len:1,uz=len?dz/len:0;
    a.p.x+=ux*f;a.p.z+=uz*f;b.p.x-=ux*f;b.p.z-=uz*f;a.hold();b.hold();overlap=true;}
  }const key=x*4096+z;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(a);}
  if(!overlap)break;
 }
 for(const a of states)bodyHistory.set(a.p,{x:a.p.x,z:a.p.z,room:a.room});
}
