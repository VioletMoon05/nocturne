import * as THREE from 'three'
import {beat} from './score.js'
import {createFireworks} from './fireworks.js'

// A single clock for the mechanical key, the dancers, the skyline and
// the musicians. The world keeps running after the observer turns away.
export function createMidnight({scene,camera,atmosphere}) {
  const duration=56*beat
  const fireworks=createFireworks({scene,atmosphere})
  const clock={
    duration, active:false, time:0, energy:0, edition:0,
    glow:new THREE.Color(0), origin:new THREE.Vector3(-129,184,-76),
    begin(t=0) {
      clock.active=true
      clock.edition++
      clock.time=typeof t==='number'?THREE.MathUtils.clamp(t,0,duration):0
      clock.energy=0
      clock.glow.setRGB(0,0,0)
      fireworks.update(clock)
    },
    stop() {
      clock.active=false
      clock.time=clock.energy=0
      clock.glow.setRGB(0,0,0)
      fireworks.update(clock)
    },
    update(dt) {
      if(!clock.active)return
      clock.time+=Math.max(0,dt)
      if(clock.time>=duration)clock.stop()
      else fireworks.update(clock)
    },
    report() {
      return {active:clock.active,time:+clock.time.toFixed(4),duration,edition:clock.edition,
        energy:+clock.energy.toFixed(4)}
    }
  }
  return clock
}
