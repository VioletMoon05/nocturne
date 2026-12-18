import { TAU, sin, cos } from './draft.js'

// The axle and the suspended cabins share one clock. During a stop we
// index the nearest approaching cabin, hold it for the passenger to cross,
// then run one revolution and reopen the same vestibule at street level.
export const cars=28,radius=34,axleY=37.34,axleZ=182.15,axleX=24
const pitch=TAU/cars
const cruise=pitch/5.4
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>x*x*(3-2*x)
export function empressDrive(){
  let mode='turning',angle=-.047,start=0,stop=0,index=0,clock=0,span=0,speed=cruise
  let accel=0,door=0,quick=false
  const change=next=>{mode=next;clock=0}
  function call(){
    if(mode!=='turning')return false
    index=Math.ceil((angle+.018)/pitch)
    start=angle
    stop=index*pitch
    span=.45+(stop-start)*12.7
    change('docking')
    return true
  }
  function depart(){
    if(mode!=='open')return false
    quick=false
    change('closing')
    return true
  }
  function release(){
    if(mode==='turning')return
    change('returning')
    quick=false
    speed=Math.max(0,speed)
  }
  function tick(dt) {
    const prior=speed
    clock+=dt
    if(mode==='turning'){
      speed=cruise
      angle=(angle+dt*speed)%TAU
    }else if(mode==='docking'){
      const f=clamp(clock/span)
      angle=start+(stop-start)*ease(f)+span*cruise*f*(1-f)**2
      speed=(stop-start)*6*f*(1-f)/span+cruise*(1-4*f+3*f*f)
      if(f===1){angle=stop;change('opening')}
    }else if(mode==='opening'||mode==='arriving'){
      speed=0
      door=ease(clamp(clock/.78))
      if(door===1)change(mode==='opening'?'open':'home')
    }else if(mode==='closing'){
      door=1-ease(clamp(clock/.72))
      if(!door){start=angle;stop=start+TAU;change('riding')}
    }else if(mode==='riding'){
      const top=quick?.373:.194
      // Reserve the exact braking distance so that fast and normal trips
      // both return level, including a speed change in the last quarter.
      const rate=.105,dist=Math.max(0,stop-angle)
      const target=Math.min(top,Math.sqrt(2*rate*dist))
      speed+=Math.max(-rate*dt,Math.min(rate*dt,target-speed))
      angle+=dt*(prior+speed)*.5
      if(angle>=stop){angle=stop;speed=0;change('arriving')}
    }else if(mode==='returning'){
      door=Math.max(0,door-dt/.74)
      speed+=(cruise-speed)*(1-Math.exp(-3.8*dt))
      if(!door)angle+=speed*dt*ease(clamp((clock-.74)/1.1))
      if(!door&&clock>2.53)change('turning')
    }else speed=0
    // A damped acceleration term supplies the swing of the baskets.
    const a=dt?Math.max(-.116,Math.min(.116,(speed-prior)/dt)):0
    accel+=(a-accel)*(1-Math.exp(-dt*5))
  }
  const slot=()=>(((-index)%cars)+cars)%cars
  const phase=()=>angle+slot()*pitch
  function pose(i,obj) {
    const a=angle+i*pitch,c=cos(a),s=sin(a)
    obj.x=axleX+radius*s
    obj.y=axleY-radius*c
    obj.z=axleZ
    // Guide rollers pick up the cars along the bottom tangent, keeping
    // a perfectly level sill throughout boarding, departure and return.
    const loose=ease(clamp((1-c)*35))
    obj.tilt=loose*Math.atan2(radius*(accel*c-speed*speed*s),9.8+radius*(accel*s+speed*speed*c))*.143
    return obj
  }
  return {tick,call,depart,release,pose,slot,phase,
    faster(){if(mode==='riding')quick=true},
    get mode(){return mode},get fast(){return quick},get door(){return door},
    get angle(){return angle},get speed(){return speed}}
}
