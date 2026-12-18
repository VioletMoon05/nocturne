import { embankmentGates } from './southWharfPortals.js'
import * as THREE from 'three'
import { Marine, marineAlloy, amber, ice, pearl } from './southWharfAlloy.js'
import { wharfClipper } from './southWharfClipper.js'
import { wharfHoist } from './southWharfScrew.js'
import { wharfDiver } from './southWharfDiver.js'
import { maritimeHouse, signalLine } from './southWharfFronts.js'
import { mercerShops } from './southWharfMercer.js'
import { coveredMarket } from './southWharfMarket.js'
import { wharfCorners } from './southWharfCorners.js'
import { HALF, sin, cos } from './draft.js'

// The main castings are visible from the long avenues. Smaller metalwork
// lives in local batches. Keep the mirrored bounds while the road is wet.
export function buildSouthWharf(ctx){
  const phase={value:0},coat=marineAlloy(ctx,phase)
  const bounds=[],lens=new THREE.Matrix4(),view=new THREE.Frustum()
  ctx.updates.push((_dt,t)=>{phase.value=t})
  function batch(name,x,y,z,w,h,depth,range,make,axis){
    const group=new THREE.Group()
    group.name='South Wharf • '+name
    const d=new Marine(coat,name)
    make(ctx,d,group,coat,phase)
    const mesh=d.finish(group).children[0]
    ctx.scene.add(group)
    const size=new THREE.Vector3(w,h,depth)
    const box=new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x,y,z),size)
    const wet=new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x,-y,z),size)
    bounds.push({group,box,wet,range:range*range,x,z,axis,
      s:d.front?.s||0,c:d.front?.c||0,mesh,
      end:mesh.geometry.index.count,mid:d.front?.mid})
    ctx.reflectionLimits.push({mesh:group,x,z,range:Math.min(96,range)})
  }
  function light(x,y,z,color,radius,strength,size,opacity){
    ctx.lights.push({x,y,z,color,radius,strength})
    if(size)ctx.glow(x,y,z,color,size,opacity)
  }
  batch('the clipper',147.527,12,120,7,19,26,196,wharfClipper,'x')
  batch('east quay cranes',168,13.4,96,27,20,9,183,wharfHoist,'z')
  batch('salvage company',120,9.7,178.43,23.54,21,10.637,196,wharfDiver,'z')
  embankmentGates(batch,light)
  wharfCorners(batch)
  mercerShops(batch)
  batch('Riverside market',72,7.612,178.064,23.453,15.837,3.377,155,coveredMarket,'z')
  const streets=[
    [144,61,0,0,-1,19,1],[144,83,2,1,1,33,0,'launch'],
    [131,96,3,2,1,29,1],[157,96,1,1,-1,32,2],[179,96,3,1,1,19,2,'belt'],
    [144,109,0,0,-1,28,1],[144,131,2,3,1,31,0],
    [131,144,3,2,-1,30,1,'bridge'],[157,144,1,3,1,18,0],[179,144,3,0,-1,34,1,'launch'],
    [144,157,0,3,1,17,0,'belt'],[144,179,2,1,-1,19,1],
    [96,83,2,3,-1,16,0],[83,96,3,2,-1,18,1],[109,96,1,1,1,35,1,'bridge'],[96,109,0,2,1,18,2,'belt'],
    [96,131,2,3,-1,34,2],[83,144,3,1,1,35,2,'launch'],[109,144,1,0,1,17,0,'sword'],
    [96,157,0,1,-1,18,1,'launch'],[96,179,2,2,-1,17,0,'belt']
  ]
  for(const [x,z,side,id,hand,stamp,mode,detail] of streets){
    const angle=side*HALF,odd=side%2
    const i=Math.round((x-13*sin(angle))/48),j=Math.round((z-13*cos(angle))/48)
    if(ctx.rooms?.get(i+','+j)?.turn===side||ctx.openFronts?.has(i+','+j+','+side))continue
    const h=detail==='sword'?18.917:10.334
    batch('maritime shops '+x+' '+z,x,h*.476,z,odd?6.7:25.9,h,odd?25.9:6.7,detail==='sword'?122:91,
      (ctx,d)=>maritimeHouse(ctx,d,x,z,angle,id,hand,stamp,mode,detail))
    ctx.nav.air(x+1.024*sin(angle),5.631,z+1.024*cos(angle),odd?2.479:24.263,h-5.608,odd?24.263:2.479)
  }
  for(const [x,z,tilt] of [[148,72,5.047],[142,168,-4.23]]){
    batch('signal flags '+z,x,9.556,z,14,6,24,117,(_,d)=>signalLine(d,x,z,11.173,tilt))
    for(let k=0;k<8;k++){
      const f=(k-3.5)/4
      ctx.nav.air(x+tilt*f,7.03+1.986*f*f,z+11.173*f,Math.abs(tilt)/4+.56,1.996,2.84)
    }
  }
  for(const x of [111.56,128.44])light(x,4.72,177.387,ice,9.68,2.146,3.761,.363)
  light(120,11.81,173.84,ice,16.371,2.13,6.412,.273)
  light(120,14.627,175.025,amber,13.119,1.277,3.43,.57)
  for(const z of [113.4,120,126.6])light(147.527,5.878,z,pearl,10.65,2.836,3.031,.448)
  for(const x of [145.703,149.373])light(x,9.473,120,ice,14.71,2.296,9.917,.251)
  for(const x of [160.89,175.11])for(const z of [93.57,98.43]){
    light(x,16.094,z,amber,21.9,1.832,3.91,.44)
    ctx.glow(x,6.443,z,amber,2.8,.241)
  }
  for(const z of [90.836,101.212])light(168,9.417,z,amber,15.116,2.017)
  for(const s of [-1,1]){
    // Downlights over Mercer's records and late editions, then the side bays
    // of the covered market. The brass casts catch light above the pavement.
    light(62.532,4.236,96+s*7.993,0xffb578,6.879,1.228,1.66,.223)
    light(62.473,4.538,144+s*8.531,0xffdda9,7.133,1.287,1.717,.244)
    light(72+s*7.594,4.061,176.992,0xffca89,7.847,1.653,2.461,.223)
  }
  light(64.227,8.224,96,0xff986b,12.741,1.83)
  light(63.427,8.719,144,0xc2dffc,11.167,1.628)
  light(72,6.437,175.984,0x9adbbc,10.671,1.81)
  ctx.updates.push(()=>{
    const c=ctx.camera,p=c.position
    c.updateMatrixWorld()
    view.setFromProjectionMatrix(lens.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
    for(const o of bounds){
      const dx=p.x-o.x,dz=p.z-o.z,r2=dx*dx+dz*dz
      // An illuminated crown can still read at the far end of an avenue.
      // Retain that silhouette all the way down its own street, without
      // paying for the other seven when they are hidden by whole blocks.
      const avenue=o.axis!==undefined&&Math.abs(o.axis==='x'?dz:dx)<15.75
      const near=(r2<o.range||avenue)&&dx*o.s+dz*o.c>=-2.7
      o.group.visible=near&&(view.intersectsBox(o.box)||(p.y<16&&view.intersectsBox(o.wet)))
      if(o.mid&&o.group.visible)o.mesh.geometry.drawRange.count=r2<51*51?o.end:o.mid
    }
  })
}
