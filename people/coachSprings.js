import { abs, clamp, max, min } from './form.js'

// Vertical, pitch and roll modes of the sprung body. Wheel centres follow the
// paving independently. Body height is relative to the new wheel plane, so a
// rising wheel first compresses the spring instead of lifting the car twice.
// [heave, pitch, roll] angular frequencies, damping ratio and travel. These
// are tuned for the four models, with the shortest travel on the roadster.
const springs=[
  [10.9, 9.7,11.4,.45,.065],
  [10.1, 9.1,10.2,.41,.071],
  [13.4,12.1,13.3,.56,.054],
  [11.7,10.8,11.8,.47,.069]
]
export function settleBody(car,dt,instant,pitch,roll,change,impact,side) {
  const mode=springs[car.variant]||springs[0]
  const rot=car.body.rotation
  const s=car.coachResponse??={nod:0,lean:0,strike:0,side:0,travel:0,stroke:0,sweep:0}
  if(instant) {
    rot.x=pitch;rot.z=roll
    car.body.position.y=car.lift=car.compression=0
    s.nod=s.lean=s.strike=s.side=s.travel=s.stroke=s.sweep=0
    return
  }
  if(dt<=0)return
  // Follow the slope continuously even with a low frame rate. A fraction
  // of road velocity reaches the body via the dampers. Bump stops prevent
  // bodywork from dropping through the tyres on a diagonal kerb strike.
  const n=max(1,Math.ceil(dt*240)),h=dt/n
  const [y,x,z,d,travel]=mode
  let v=car.compression, lift=car.lift
  const step=change/n
  for(let i=0;i<n;i++){
    lift-=step
    v+= (y*y*-lift-2*y*d*v)*h+step*2*y*d*.66
    lift+=h*v
    if(abs(lift)>travel) {
      lift=clamp(lift,-travel,travel)
      if(v*lift>0)v*=.12
    }
    s.nod+=h*x*(x*(pitch-rot.x)-(2*d+.09)*s.nod)
    s.lean+=h*z*(z*(roll-rot.z)-(2*d+.13)*s.lean)
    rot.x=clamp(rot.x+s.nod*h,-.104,.104)
    rot.z=clamp(rot.z+s.lean*h,-.138,.138)
  }
  car.body.position.y=car.lift=lift
  car.compression=v
  // The sound mixer samples less often than the physics. Keep the strongest
  // recent compression for a moment so a one-frame wheel strike isn't lost.
  const strength=min(1,impact/max(.008,dt)*.38)
  s.strike*=Math.exp(-dt*17)
  if(strength>s.strike){s.strike=strength;s.side=side}
  s.travel=lift/travel
  s.stroke=Math.min(1,abs(v)+.72*abs(s.lean)+.45*abs(s.nod))
  s.sweep=car.body.userData?.bladeSpeed||0
}
