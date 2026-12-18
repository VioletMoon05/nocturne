import * as THREE from 'three'
import {RailDraft,railFinishes} from './terminalFinish.js'
import {CENTRAL as C} from './terminalPlan.js'
import {terminalInk} from './terminalPrint.js'
import {terminalStone,pave,paveMetro} from './terminalFloor.js'
import {buildFront} from './terminalFront.js'
import {district} from './centralVista.js'
import {buildHall} from './terminalHall.js'
import {buildEngine} from './terminalEngine.js'
import {staircase,buildMetro} from './terminalMetro.js'
import {express} from './terminalExpress.js'
import {terminalAir} from './terminalAir.js'
import {stationSound} from './terminalSound.js'

export function buildTerminal(ctx) {
  const local={value:0}
  const finishes={...railFinishes(ctx),
    terminalInk:terminalInk(ctx.ink),terminalStone:terminalStone(ctx,local)}
  function wing(name,range,draw) {
    const group=new THREE.Group()
    group.name='Grand Central • '+name
    const d=new RailDraft(finishes,group.name)
    d.at(C.x,0,C.z,0,()=>draw(d,group))
    d.finish(group)
    ctx.scene.add(group)
    ctx.reflectionLimits.push({mesh:group,x:C.x,z:C.z,range})
    return group
  }
  const street=wing('Meridian clock',104,(d,group)=>buildFront(ctx,d,group))
  const approach=wing('Station Square',71,d=>district(ctx,d))
  const hall=wing('The night mail',66,(d,group)=>{
    buildHall(ctx,d,group)
    pave(d)
    staircase(ctx,d)
  })
  const engine=wing('The Comet',55,d=>buildEngine(ctx,d))
  terminalAir(ctx,engine)
  const lower=wing('South Ferry express',0,(d,group)=>{
    buildMetro(ctx,d)
    paveMetro(d)
    // Resolve the stairwell sightline before ticking the underground
    // carriages so the first frame on a camera cut is phase-correct.
    ctx.updates.push(()=>{
      const p=ctx.camera.position,s=C.z-p.z
      group.visible=Math.abs(p.x-C.x)<15&&s> -21&&s<42&&p.y<12
    })
    express(ctx,finishes,group,local,d)
  })
  // The platform passengers and the reflected light on the terrazzo
  // follow the very same head-of-train position used by the block signals.
  lower.userData.southbound=local
  ctx.nav.air(C.x,0,C.z-15.336,21.92,16.76,34.828)
  ctx.nav.air(C.x,16.542,C.z-1.079,17.82,3.361,4.19)
  ctx.nav.air(C.x,19.54,C.z-1.04,5.94,5.882,3.48)
  stationSound(ctx,local)
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    const x=Math.abs(p.x-C.x),s=C.z-p.z
    const far=x*x+(s-11)**2
    // Both decks remain resident during a descent. The underground train
    // cannot be seen beyond the lip of the stairwell from the street.
    street.visible=far<335**2&&p.y> -5
    approach.visible=p.y> -1.4&&p.y<89&&x*x+(s+11)**2<158**2
    hall.visible=far<155**2&&(p.y> -5.6||s<25)
    engine.visible=far<99**2&&p.y> -3.6&&p.y<26
  })
}
