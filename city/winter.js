import * as THREE from 'three'
import { Draft } from './draft.js'
import { WALK } from './navigation.js'
import { gardenInks } from './winterInk.js'
import { groundShadow } from './winterPatina.js'
import { shell, metalwork, lanternRoof } from './winterIron.js'
import { furnishings, paving, teaHeight } from './winterCourt.js'
import { planting, moonOrchid } from './winterBotany.js'
import { sunburst } from './winterIris.js'
import { petals, garlands } from './winterWisteria.js'
import { jardiniere } from './winterBeds.js'
import { heavens } from './winterHeavens.js'
import { domeJewels } from './winterCrown.js'
import { cameos, sideGallery } from './winterCameos.js'

const clamp=t=>Math.max(0,Math.min(1,t))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
const near=(q,a,b)=>1-smooth((q-a)/(b-a))

// Vander and North Quay share this entire parcel. The two entrances face
// one another across the pool. Each side of the pool is a through route.
export function winter(ctx,b,ground,roofs,i,j) {
  const X=i*48,Z=j*48,key=i+','+j+','
  const faces=ctx.openFronts??=new Set()
  for(let k=0;k<4;k++)faces.add(key+k)
  const rise=(x,z)=>teaHeight(x-X,z-Z)
  ctx.nav.passage(X,Z,rise,null,true)
  const air=(y,h,w,depth=w)=>{
    ctx.nav.air(X,y,Z,w,h,depth)
    if(y+h>8)ctx.nav.tower(X,y,Z,w,h,depth,0)
  }
  air(0,7.988,26.22)
  air(7.91,3.469,14.55,26.22)
  air(11.27,4.614,14.154)
  air(15.82,3.291,11.243)
  air(19.04,4.159,3.931)
  const root=new THREE.Group()
  root.name='Vander Winter Garden'
  root.userData.bloom=0
  ctx.scene.add(root)
  const inks=gardenInks(ctx),shadows=[]
  inks.floret=petals(inks.glasshouse.uniforms.seconds)
  const batch=(name,draw)=>{
    const d=new Draft(inks,'Vander • '+name)
    d.shadows=shadows
    d.at(X,WALK,Z,0,()=>draw(ctx,d))
    return d.finish(root)
  }
  const outline=batch('sky lantern',lanternRoof)
  const house=batch('palm house',shell)
  const fine=batch('fanlight and finials',(ctx,d)=>{
    metalwork(ctx,d)
    for(const s of [1,-1])sideGallery(ctx,d,s)
  })
  const tile=batch('inlaid paths',paving)
  const room=batch('Stardust tea terrace',furnishings)
  const canopy=batch('palms and fans',planting)
  const crown=batch('leaded iris',(ctx,d)=>{sunburst(ctx,d);heavens(ctx,d);domeJewels(d)})
  const gardens=[1,-1,2,-2].map(side=>batch('wisteria '+side,(ctx,d)=>{
    garlands(ctx,d,Math.sign(side),Math.abs(side)>1)
    if(Math.abs(side)===1){
      jardiniere(ctx,d,side>0)
      cameos(ctx,d,side>0)
    }
  }))
  for(const mesh of [crown,...gardens])ctx.reflectionLimits.push({mesh,x:X,z:Z,range:41})
  inks.paving.uniforms.shade.value=groundShadow(shadows)
  const flower=moonOrchid(ctx,root,inks,X,WALK,Z)
  for(const mesh of [tile,room,fine])ctx.reflectionLimits.push({mesh,x:X,z:Z,range:29})
  for(const mesh of house.children)if(mesh.name.endsWith(' • glasshouse'))mesh.renderOrder=1
  let bloom=0
  ctx.updates.push((dt,t,people)=>{
    const p=ctx.camera.position
    const x=p.x-X,z=p.z-Z,r=x*x+z*z
    const high=p.y>53,nearby=r<83**2&&p.y<46
    outline.visible=r>114**2||p.y>69
    house.visible=!outline.visible
    fine.visible=nearby
    tile.visible=room.visible=nearby&&r<48**2&&p.y<24
    canopy.visible=!high&&r<84**2
    crown.visible=nearby
    gardens[0].visible=nearby&&z> -8
    gardens[1].visible=nearby&&z<8
    gardens[2].visible=nearby&&x> -8
    gardens[3].visible=nearby&&x<8
    if(!nearby){
      flower.visible=false
      root.userData.bloom=bloom=0
      return
    }
    const guest=people?.hero?.position??p
    const glass=inks.glasshouse.uniforms
    if(!glass.streetLit.value&&ctx.streetPlate?.district?.value&&ctx.streetPlate.rain?.value){
      glass.district=ctx.streetPlate.district
      glass.rain=ctx.streetPlate.rain
      glass.streetLit.value=1
    }
    if(!glass.theatre.value&&ctx.lyricPlate?.map){
      glass.lyric.value=ctx.lyricPlate.map
      glass.theatre.value=1
    }
    const u=guest.x-X,v=guest.z-Z
    const depth=Math.hypot(u,v)
    const approach=guest.y<5?near(depth,7,24.6):0
    bloom+=(approach-bloom)*(1-Math.exp(-dt*(approach>bloom?2.35:1.36)))
    root.userData.bloom=bloom
    inks.glasshouse.uniforms.seconds.value=t
    inks.mirror.uniforms.seconds.value=t
    flower.visible=true
    flower.userData.turn(t,bloom)
  })
}
