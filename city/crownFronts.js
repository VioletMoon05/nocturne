import { Draft, HALF } from './draft.js'
import { streetSightlines } from './streetSightlines.js'
import { counterInk } from './crownType.js'
import { switchboard } from './crownWire.js'
import { house } from './crownRow.js'
import { exchange, exchangeGlass } from './crownDial.js'

// The eye and its mirror see the same horizontal footprint. Reject a
// parcel only when a whole cross-section of that cone fits inside the
// solid core of a western block. A protruding corner keeps the sign.
function solidLots(ctx){
  const closed=new Set()
  for(const i of [-3,-2])for(const j of [-1,0,1]){
    const id=i+','+j
    if(ctx.rooms?.has(id)||[0,1,2,3].some(k=>ctx.openFronts?.has(id+','+k)))continue
    closed.add(i*32+j)
  }
  return closed
}
function betweenLots(box,p,closed){
  const a=box.min,b=box.max
  for(let t=.16;t<.969;t+=.097){
    const u=p.x*(1-t),v=p.z*(1-t)
    const x=u+t*a.x,i=Math.round(x/48)
    if(i< -3||i> -2||x<i*48-9.18||u+t*b.x>i*48+9.18)continue
    const z=v+t*a.z,j=Math.round(z/48)
    if(j< -1||j>1||z<j*48-9.18||v+t*b.z>j*48+9.18)continue
    if(closed.has(i*32+j))return false
  }
  return true
}

// Long sightlines and the mirrored pavement share one indexed set per
// material. The high relief is always visible from the next crossroads.
// Tiny hinges and price cards only need to be submitted from the street.
export function crownFronts(ctx) {
  counterInk(ctx)
  const d=new Draft(ctx.materials,'Crown Street • the wireless district')
  const cuts=new Map()
  const building=(x,z,a,draw,height=0,range=137)=>{
    d.at(x,height,z,a,()=>draw(ctx,d))
    for(const [key,batch] of d.data){
      if(!batch.i.length)continue
      let ranges=cuts.get(key)
      if(!ranges){ranges={ends:[],sites:[]};cuts.set(key,ranges)}
      if(ranges.ends.at(-1)===batch.i.length)continue
      ranges.ends.push(batch.i.length)
      ranges.sites.push({x,z,range})
    }
  }
  for(const [x,z,a,key]of [
    [-109,-48,-HALF,'hall'],[-109,0,-HALF,'savoy'],[-131,0,HALF,'day'],
    [-144,-13,Math.PI,'disc'],[-179,-48,HALF,'book'],[-179,0,HALF,'star'],
    [-96,-61,Math.PI,'atlas'],[-96,-35,0,'flowers'],[-96,-13,Math.PI,'arbour'],
    [-96,35,Math.PI,'jazz'],[-144,35,Math.PI,'club'],[-144,13,0,'express'],
    [-109,48,-HALF,'aurore'],[-131,48,HALF,'fleurs'],
    [-179,48,HALF,'regent'],[-96,61,0,'airmail'],[-83,48,HALF,'radio']
  ]){
    building(x,z,a,()=>house(ctx,d,key,false))
    building(x,z,a,()=>house(ctx,d,key,true),0,63)
  }
  building(-178.793,-24,HALF,exchange,.12,192)
  building(-178.793,-24,HALF,exchangeGlass,.12,59)
  const group=d.finish(ctx.scene)
  let closed
  const install=streetSightlines(ctx,(box,p,site)=>{
    const dx=p.x-site.x,dz=p.z-site.z
    if(dx*dx+dz*dz>site.range**2||p.y>66||p.y< -2)return false
    if(p.y>16||p.y<.14)return true
    // Wait for the last of the open venues to register its entrances.
    closed??=solidLots(ctx)
    return betweenLots(box,p,closed)
  })
  for(const o of group.children){
    const {ends,sites}=cuts.get(o.name.split(' • ').at(-1))
    install(o,ends,null,sites)
  }
  switchboard(ctx,d,group)
  ctx.reflectionLimits.push({mesh:group,x:-143,z:-24,range:148})
}
