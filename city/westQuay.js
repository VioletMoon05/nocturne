import { opalPolish } from './opalPolish.js'
import { Draft, HALF } from './draft.js'
import { streetSightlines } from './streetSightlines.js'
import { installFilaments } from './quayCurrent.js'
import { westPrint } from './quayLitho.js'
import { aurore } from './quayAurore.js'
import { fleurs, etoile } from './quayArc.js'
import { gallery } from './quayArcade.js'
import { balconies } from './quayBalconies.js'
import { laylights } from './quayLaylight.js'
import { savoy } from './quaySavoy.js'
import { vander } from './quayVander.js'

// The main view and its puddle reflection have the same plan. At a
// fixed fraction along the sight lines to all eight corners, the cross
// section is an axis-aligned rectangle. Reject it only when wholly inside
// the solid core of a closed city block. Room and passage blocks are open.
function alongStreet(ctx){
  const closed=new Uint8Array(81)
  for(let i=-4;i<=1;i++)for(let j=-4;j<=3;j++){
    if(ctx.rooms?.has(i+','+j))continue
    let open=false
    for(let k=0;k<4;k++)if(ctx.openFronts?.has(i+','+j+','+k))open=true
    if(!open)closed[(i+4)*9+j+4]=1
  }
  return (box,p)=>{
    if(p.y>23)return true
    const cx=(box.max.x+box.min.x)*.5,cz=(box.max.z+box.min.z)*.5
    const dx= cx-p.x,dz=cz-p.z
    const w=box.max.x-cx,h=box.max.z-cz
    const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/13.53)
    for(let j=n-1;j>0;j--){
      const k=j/n
      const x=p.x+k*dx,z=p.z+k*dz
      const u=Math.round(x/48),v=Math.round(z/48)
      if(u>1||v>3||u<-4||v<-4)continue
      if(closed[(u+4)*9+v+4]&&Math.abs(x-u*48)+k*w<10.03&&Math.abs(z-v*48)+k*h<10.03)return false
    }
    return true
  }
}

// Each frontage contributes a contiguous run per material. We retain
// the much smaller wet-road image alongside the forward view and stop
// submitting handles, finials and other fine ironwork past walking range.
function streets(ctx,detail,clear){
  const d=new Draft(opalPolish(ctx,detail?'street':'crest'),'West Quay • '+(detail?'goldsmiths':'the west galleries'))
  const stops=new Map()
  const at=(x,z,angle,make)=>{
    d.at(x,0,z,angle,()=>make(ctx,d,detail))
    for(const [id,b] of d.data){
      let list=stops.get(id)
      if(!list){list=[];stops.set(id,list)}
      if(b.i.length&&b.i.length!==list.at(-1))list.push(b.i.length)
    }
  }
  const finish=()=>{
    const group=d.finish(ctx.scene)
    const retain=streetSightlines(ctx,(box,p)=>{
      const u=Math.max(0,box.min.x-p.x,p.x-box.max.x)
      const v=Math.max(0,box.min.z-p.z,p.z-box.max.z)
      const z=Math.max(0,p.y-box.max.y)
      const range=detail?(ctx.camera.userData.ultra?79:51):219
      return u*u+v*v+z*z<range*range&&clear(box,p)
    })
    for(const part of group.children){
      const name=part.name.split(' • ').at(-1)
      retain(part,stops.get(name))
      if(name==='shade')installFilaments(ctx,d,part)
    }
    if(detail)ctx.reflectionLimits.push({mesh:group})
  }
  return {at,finish}
}

export function buildWestQuay(ctx){
  if(!ctx.art)return
  westPrint(ctx)
  const clear=alongStreet(ctx)
  for(const detail of [false,true]){
    const {at,finish}=streets(ctx,detail,clear)
    // Group each building's finish ranges together to cull the entire
    // frontage. Only the ground storey of Maison Aurore faces the street.
    for(const [x,z,a,house,landmark] of [
      [-157,-144,-HALF,'savoy',savoy],
      [-144,-120,HALF,'vander',vander],
      [-144,-109,Math.PI,'fleurs',fleurs],
      [-144,-131,0,'etoile',etoile],
      [-131,-48,HALF,'aurore',aurore],
      [-144,-157,Math.PI,'market'],[-131,-144,HALF,'paper'],[-131,-96,HALF,'pen'],
      [-144,-61,Math.PI,'verne'],[-157,-96,-HALF,'marlowe'],[-144,-83,0,'laMode'],
      [-157,-48,-HALF,'violetta'],[-144,-35,0,'records']
    ])at(x,z,a,(ctx,d,detail)=>{
      if(landmark)landmark(ctx,d,detail)
      if(!landmark||house==='aurore')gallery(ctx,d,detail,house)
      if(detail&&house!=='vander')laylights(d,house)
      if(!detail)balconies(ctx,d,house)
    })
    finish()
  }
}
