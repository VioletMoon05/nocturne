import * as THREE from 'three'
import { Draft } from './draft.js'
import { WALK } from './navigation.js'
import { mosaics } from './nacreMosaic.js'
import { wetGlazes } from './nacreWater.js'
import { facadeBaths } from './nacreFront.js'
import { interior } from './nacreHall.js'
import { swimmers } from './nacreCarp.js'
import { highTide } from './nacreRelief.js'
import { scabbard, lanternFair } from './nacreMedusa.js'
import { lagoon } from './nacreLagoon.js'
import { quarterSurface } from './quarterSurface.js'

export function buildNacre(ctx){
  const root=new THREE.Group()
  root.name='Nacre • mineral baths'
  ctx.scene.add(root)
  const fronts=ctx.openFronts??=new Set()
  fronts.add('3,-2,2')
  fronts.add('3,-2,3')
  ctx.nav.passage(144,-96,null,(x,z,r,y)=>
    y+r<6.212 && x<156.014-r && z< -83.984-r && z> -108.519+r &&
    (x>131.481+r||Math.abs(z+96)<1.599-r))
  ctx.nav.wall(130.617,0,-109.378,2.768,9.906,2.768,true)
  ctx.nav.wall(130,3.307,-96,2.734,1.01,4.891)
  ctx.nav.air(130.389,.117,-109.613,2.437,9.942,2.437)
  ctx.nav.tower(130.389,.117,-109.613,2.437,9.942,2.437,.32)
  const mats={...ctx.materials,...quarterSurface(ctx),...wetGlazes(ctx),...lagoon(ctx),
    nacre:mosaics(ctx.ink,ctx.materials.slab?.userData?.veins)}
  const assemble=(name,make)=>{
    const d=new Draft(mats,'Nacre • '+name)
    d.at(144,WALK,-96,0,()=>make(ctx,d))
    return d.finish(root)
  }
  const shell=assemble('Vander and Montrose',facadeBaths)
  const relief=assemble('The red carp',highTide)
  ctx.reflectionLimits.push({mesh:relief,x:129,z:-96,range:48})
  const frontage=assemble('Sea glass', (scene,d)=>{
    d.at(-13,0,0,-Math.PI/2,()=>scabbard(scene,d))
    d.at(0,0,-13,Math.PI,()=>scabbard(scene,d))
  })
  const lamps=assemble('Hanging garden',lanternFair)
  ctx.scene.add(lamps)
  ctx.reflectionLimits.push({mesh:frontage,x:133,z:-103,range:32},{mesh:lamps,x:120,z:-87,range:54})
  const hall=assemble('The tide pool',interior)
  ctx.updates.push(()=>{
    const p=ctx.camera.position,dx=p.x-144,dz=p.z+96
    const range2=dx*dx+dz*dz
    root.visible=range2<20736 && p.y<62 && (dx<12.4||dz< -13.1) && (dz<12.4||dx< -13.1)
    relief.visible=dx< -9 && range2<124*124
    lamps.visible=(dx+24)**2+(dz-9)**2 < 107**2 && p.y<52
    frontage.visible=range2<63**2&&p.y<25
    hall.visible=root.visible && range2<5776 && p.y<23
  })
  swimmers(ctx,hall,mats)
  for(const m of shell.children){
    if(m.material===mats.metal||m.material===mats.glass)ctx.reflectionLimits.push({mesh:m,x:135,z:-105,range:34})
  }
  for(const m of hall.children)if(m.material===mats.vapor)m.geometry.boundingSphere.radius+=4
  ctx.reflectionLimits.push({mesh:hall})
}
