import { LoaderUtils } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { unpackWardrobe } from './wardrobe.js'

const streams=new WeakMap()
const sittings=new WeakMap()
const sittingURL=new URL('./tramSittings.glb',import.meta.url).href
const models=new GLTFLoader()

// These GLBs are self-contained and have no per-byte progress UI. Native
// body reads can drain while construction is busy, without running a JS
// stream callback for every network chunk on the city-building thread.
export async function loadCast(file,priority='auto') {
  const response=await fetch(file,{priority})
  if(!response.ok)throw Error('Costume request failed ('+response.status+')')
  const bytes=await unpackWardrobe(await response.arrayBuffer())
  return models.parseAsync(bytes,LoaderUtils.extractUrlBase(file))
}

// The same portrait sheet is visible on the opening tram and in passing
// coaches. Start it while the city is being built and hand ownership to
// the tram when its seats are ready.
export function passengerSheet(scene,take=false) {
  if(!sittings.has(scene)) {
    const load=()=>loadCast(sittingURL)
    sittings.set(scene,take?load():castStream(scene).prime(load))
  }
  const sheet=sittings.get(scene)
  if(take)sittings.delete(scene)
  return sheet
}

export function nearCast(actor,eye) {
  const style=actor.style
  if(style?.role==='hero')return true
  // Reusable promenade slots receive their first route on the next update.
  // Fit them before that hand-off, even though their active flag is still off.
  const walker=style?.street&&style.walking
  if(!walker&&actor.active===false)return false
  return actor.position.distanceToSquared(eye)<(style?.street?28*28:22*22)
}

// Register the fitting, not just its download. A single coat can be worn
// by dozens of actors. Resolving all their geometry work on the same frame
// makes an otherwise cheap cache hit expensive.
export function castStream(scene) {
  if(streams.has(scene))return streams.get(scene)
  const jobs=[]
  let eye,active=0,shown=false,closed=false,timer
  const idle=globalThis.requestIdleCallback
    ?callback=>requestIdleCallback(callback,{timeout:85})
    :callback=>setTimeout(callback,16)

  function next() {
    let best=-1,rank=Infinity
    for(let i=0;i<jobs.length;i++) {
      const {actor,opening,principal}=jobs[i]
      if(!actor)return i
      if(!shown&&!opening)continue
      const distance=eye?actor.position.distanceToSquared(eye):0
      // Keep the active street first. Then dress the principal rooms in
      // time for a direct trip from the map, before distant extras.
      const cost=opening?distance:actor.active===false?1e6:
        principal?Math.min(distance,38*38):distance
      if(cost<rank){rank=cost;best=i}
    }
    return best
  }

  function resume() {
    if(closed||active>=2||!jobs.length||timer!==undefined)return
    if(!shown){pump();return}
    timer=idle(()=>{
      timer=undefined
      pump()
    })
  }
  function pump() {
    while(!closed&&active<2) {
      const index=next()
      if(index<0)return
      const [job]=jobs.splice(index,1)
      active++
      Promise.resolve().then(job.run).then(job.resolve,job.reject).finally(()=>{
        active--
        resume()
      })
      // Once the player can move, start one new fitting per idle slice.
      if(shown){resume();return}
    }
  }
  function fit(actor,run,principal=false) {
    if(closed)return Promise.resolve()
    if(actor?.style?.role==='hero')return run()
    return new Promise((resolve,reject)=>{
      jobs.push({actor,run,principal,resolve,reject,opening:false})
      if(!actor||shown)resume()
    })
  }
  function focus(position) {
    // Keep the live camera position. Walking or travelling from the map
    // changes the order of every remaining fitting without a per-frame sort.
    eye=position
    for(const job of jobs)if(job.actor&&nearCast(job.actor,eye))job.opening=true
    pump()
  }
  function appear() {
    if(shown||closed)return
    shown=true
    resume()
  }
  function dispose() {
    closed=true
    if(timer!==undefined) {
      if(globalThis.cancelIdleCallback)cancelIdleCallback(timer)
      else clearTimeout(timer)
    }
    for(const job of jobs)job.resolve()
    jobs.length=0
    streams.delete(scene)
    sittings.delete(scene)
  }
  const stream={prime:run=>fit(null,run),fit,focus,appear,dispose}
  streams.set(scene,stream)
  return stream
}
