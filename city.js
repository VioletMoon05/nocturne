import * as THREE from 'three'
import { houseInk } from './city/lithographs.js'
import { finishes } from './city/finishes.js'
import { makeNavigation, ROOF, WALK, AXES } from './city/navigation.js'
import { buildSkyline } from './city/skyline.js'
import { buildSouthRow } from './city/southRow.js'
import { buildSouthWharf } from './city/southWharf.js'
import { buildNorthQuay } from './city/northQuay.js'
import { buildOpalQuarter } from './city/opalQuarter.js'
import { buildWestQuay } from './city/westQuay.js'
import { buildEmpress } from './city/empress.js'
import { buildWestBlock } from './city/westBlock.js'
import { buildThresholds } from './city/thresholds.js'
import { buildHeron } from './city/heron.js'
import { buildSuite } from './city/suite.js'
import { buildLift } from './city/elevator.js'
import { buildBar } from './city/supper.js'
import { furnishSalon } from './city/salon.js'
import { buildBoulevards } from './city/rain.js'
import { buildStreets } from './city/streets.js'
import { dressStorefronts } from './city/shops.js'
import { buildArcades } from './city/arcades.js'
import { buildArcadia } from './city/arcadia.js'
import { buildHerald } from './city/herald.js'
import { buildAster } from './city/aster.js'
import { buildArgent } from './city/argent.js'
import { palmGallery } from './city/palmGallery.js'
import { buildLyric } from './city/lyric.js'
import { buildViaduct } from './city/viaduct.js'
import { buildNacre } from './city/nacre.js'
import { buildLaneways } from './city/laneways.js'
import { buildMadison } from './city/madison.js'
import { buildMeridian } from './city/meridian.js'
import { buildObservatory } from './city/observatory.js'
import { buildBallroom } from './city/ballroom.js'
import { buildClock } from './city/clock.js'
import { chronometer } from './city/movement.js'
import { buildPlans } from './city/directory.js'
import { buildBerth } from './city/berth.js'
import { pigments } from './city/pigment.js'
import { rivergate } from './city/river.js'
import { buildRiverfront } from './city/riverfront.js'
import { art } from './render/atelier.js'

const archive=[
  {title:'Tenor on the terrace',position:[-2,97.36,-6.25],target:[-2.31,97.41,-9],fov:42},
  {title:'Crown district',position:[-1.36,97.6,-11.47],target:[23,95,-122],fov:54},
  {title:'The Opal Room',position:[7.1,97.4,1.46],target:[8.09,97.48,5.4],fov:52},
  {title:'West window',position:[-5.53,97.31,5.51],target:[-118,111,5.5],fov:43},
  {title:'The Grand Lift',position:[0,97.57,6],target:[0,98,15],fov:54},
  {title:'The crossing',position:[14,97.56,-6],target:[48,97.63,-6],fov:58},
  {title:'Star Avenue',position:[0,1.71,32],target:[0,6.16,14],fov:65},
]

const views=art?[
  {title:'Tenor on the terrace',position:[-2.23,97.367,-11.85],target:[-2.375,97.412,-14.18],fov:41.2},
  {title:'Crown district',position:[5.67,97.84,-11.54],target:[6.42,97.689,-15.98],fov:44.3},
  {title:'The Opal Room',position:[7.864,97.486,.2],target:[8.227,97.302,4.423],fov:39.6},
  {title:'West window',position:[-5.69,97.64,5.383],target:[-12.48,98.42,5.49],fov:46},
  ...archive.slice(4)
]:archive

// These weights follow measured construction cost. Only yield between completed
// batches, keeping draw order, seeded geometry, and the offline build identical.
function* portion(first,last,batches) {
  let step=batches.next()
  while(!step.done){
    yield first+(last-first)*step.value
    step=batches.next()
  }
  return step.value
}

function loadingLabel(percent){
  if(percent<24)return 'Building the arcades'
  if(percent<36)return 'Raising the skyline'
  if(percent<54)return 'Furnishing the hotel'
  if(percent<67)return 'Paving the streets'
  if(percent<87)return 'Lighting the avenues'
  return 'Opening the waterfront'
}

export function createCity(options,pause) {
  const sections=citySections(options)
  if(!pause){
    let step=sections.next()
    while(!step.done)step=sections.next()
    return step.value
  }
  return assemble()

  async function assemble(){
    let last=performance.now(),label=''
    for(let step=sections.next();;step=sections.next()){
      if(step.done)return step.value
      const next=loadingLabel(step.value)
      // Cheap neighbouring sections can share a task. The callback gives the
      // browser a chance to process input, decode photos and paint progress.
      if(next===label&&step.value<100&&performance.now()-last<12)continue
      label=next
      await pause(label,step.value/100)
      last=performance.now()
    }
  }
}

function* citySections({scene,camera,renderer,ink,glow,lights,lightPoints,palette,seed,onPause,sound,midnight,water,onSkyline,onStaticBatch}) {
  const group=new THREE.Group()
  group.name='Nocturne • city after dark'
  scene.add(group)
  const nav=makeNavigation(art)
  const ctx={scene:group,camera,renderer,ink,glow,lights,lightPoints,palette,seed,nav,onPause,sound,midnight,art,water,rivergate,onStaticBatch,
    materials:finishes(ink), clock:chronometer(midnight),updates:[],furniture:[],rooms:new Map(),reflectionLimits:[]}
  if(art)Object.assign(ctx.materials,pigments(),houseInk(ink))
  else ctx.materials.paint=ctx.materials.shade
  yield 3
  yield* portion(3,8,buildArcades(ctx))
  yield 8
  if(art)buildArcadia(ctx)
  yield 9
  if(art)yield* portion(9,15,buildLaneways(ctx))
  yield 15
  if(art)buildMadison(ctx)
  yield 16
  if(art)buildHerald(ctx)
  yield 17
  if(art)buildNacre(ctx)
  yield 19
  if(art)buildViaduct(ctx)
  yield 20
  if(art)buildAster(ctx)
  yield 21
  if(art)buildArgent(ctx)
  yield 24
  if(art)(ctx.openFronts??=new Set()).add('-1,2,0')
  yield* portion(24,34,buildSkyline(ctx))
  onSkyline?.()
  yield 36
  if(art)buildHeron(ctx)
  yield 37
  buildSuite(ctx)
  yield 40
  buildPlans(ctx)
  yield 41
  const setDock=buildBerth(ctx)
  yield 42
  const garden=yield* portion(42,46,buildMeridian(ctx))
  yield 46
  yield* portion(46,48,buildObservatory(ctx,garden))
  yield 48
  buildBallroom(ctx)
  yield 50
  buildClock(ctx)
  yield 52
  buildBar(ctx)
  yield 53
  furnishSalon(ctx)
  yield 54
  buildBoulevards(ctx)
  yield 56
  yield* portion(56,63,buildStreets(ctx))
  yield 63
  yield* portion(63,67,dressStorefronts(ctx))
  yield 67
  if(art)buildWestBlock(ctx)
  yield 70
  if(art)yield* portion(70,73,buildSouthRow(ctx))
  yield 73
  if(art)buildSouthWharf(ctx)
  yield 76
  if(art)buildNorthQuay(ctx)
  yield 78
  if(art)buildOpalQuarter(ctx)
  yield 80
  if(art)buildWestQuay(ctx)
  yield 81
  if(art)palmGallery(ctx)
  if(art)buildLyric(ctx)
  yield 83
  const wheel=art?buildEmpress(ctx):null
  yield 86
  if(art)buildThresholds(ctx)
  yield 87
  if(rivergate)yield* portion(87,99,buildRiverfront(ctx))
  yield 99
  const setLift=buildLift(ctx)
  yield 100
  return {
    group, views, wheel, streets:AXES, roofY:ROOF, streetY:WALK, showroomWindows:nav.showroomWindows,
    strike(hit) {
      for(const group of ctx.furniture){
        const struck=group.strike(hit)
        if(struck)return struck
      }
    },
    splash(x,z,fx,fz,power){return ink.roadWater?.impact?.(x,z,fx,fz,power)},
    restoreStreet(){for(const group of ctx.furniture)group.reset()},
    canWalk:nav.canWalk, canDrive:nav.canDrive, driveRoom:nav.driveRoom, roadSurface:nav.roadSurface, cameraClear:nav.cameraClear,
    towerClear:nav.towerClear, setDock, canSail:nav.canSail,
    get bridgeAngle(){return nav.bridgeAngle},
    get localTrain(){return ctx.localTrain||null},
    get elevated(){return ctx.elevated||null},
    get elevatedTrain(){return ctx.elevatedTrain||null},
    floor:nav.floor, setLift, get liftY(){return nav.liftY},
    get clockTime(){return ctx.clock.elapsed},
    get surfaceGrain(){return ctx.materials.slate?.map},
    get posterSheet(){return ctx.materials.advert?.map?.image},
    update(dt,time,people) {
      ctx.clock.update(time)
      for(const animate of ctx.updates) animate(dt,time,people)
    }
  }
}
