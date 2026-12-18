import * as THREE from 'three'
import { HALF, sin } from './draft.js'
import { chair, rack } from './shine.js'
import { booth } from './callbox.js'
import { signs } from './tradePrint.js'
import { apronIron } from './apronIron.js'

// Work in the frame of the pavement. The long axis is along the kerb,
// the open front always faces the walk, away from traffic.
export const placements=[
  ['phone',-52.81,16.24,2*HALF],
  ['phone',64.28,44.09,-HALF],
  ['phone',-64.25,-92.21,HALF],
  ['phone',-160.24,4.88,HALF],
  ['shine',-53,31.8,0],
  ['shine',91.11,79.7,0],
  ['shine',4.835,-79.74,2*HALF],
  ['paper',-16.257,-4.63,HALF],
  ['paper',91,31.74,0],
  ['paper',-100.72,-31.76,2*HALF]
].map(([kind,x,z,yaw],index)=>({kind,x,z,yaw,index}))

export function furnishings(ctx) {
  if(!ctx.art)return
  signs(ctx)
  apronIron(ctx)
  const root=new THREE.Group()
  root.name='Street • trades'
  ctx.scene.add(root)
  const lots=root.lots=[]
  for(const spot of placements) {
    const {x,z,yaw,kind}=spot
    const body=new THREE.Group()
    body.position.set(x,.12,z)
    body.rotation.y=yaw
    body.name='Street • '+kind
    root.add(body)
    const lot={...spot,body}
    lots.push(lot)
    const side=Math.abs(sin(yaw))>.5
    if(kind==='phone')booth(ctx,lot,body)
    else if(kind==='shine')chair(ctx,lot,body)
    else rack(ctx,lot,body)
    const w=kind==='phone'?1.437:kind==='paper'?1.803:2.219,d=kind==='paper'?.809:1.121
    ctx.nav.wall(x,.119,z,side?d:w,kind==='phone'?2.529:1.809,side?w:d)
    ctx.reflectionLimits.push({mesh:body,x,z,range:37.4})
  }
  ctx.updates.push(()=>{
    const eye=ctx.camera.position
    root.visible=eye.y<49
    if(!root.visible)return
    for(const a of lots) {
      const d=(eye.x-a.x)**2+(eye.z-a.z)**2
      a.body.visible=d<97*97
      if(a.detail)a.detail.visible=d<16.73*16.73
    }
  })
}
