import { spanClear, spanAir } from './larkSpans.js'

// The Lark. The local uses the west rail in both directions. The east
// through service vanishes inside the two terminal sheds at the city limit.
const abs=Math.abs
const platform=12.93
// Use the bench-end pole directly for the passenger's grip, including
// the two vestibules at the far ends of the coupled cars.
export const carriageSize={pitch:11.02,vestibule:3.17,poleZ:2.091,poleX:.748,carpet:.006}
const stops=[
  {name:'Larkspur',z:-48},
  {name:'South Foundry',z:96}
]
const first=-32.14, second=-30.264, half=.859
const lip=-27.042, side=second+half, base=.12, middle=6.525
const high=9.504, low=-1.104, turn=-2.94, end=11.28
const steps=18, tread=.263, rise=(middle-base)/(2*steps)
const flight=tread*steps, run=high-low, landing=run-2*flight
// Match the post centres and enamel panels in larkStation.js.
const postX=side-.124, rib=3.682, panelEnd=2*4.283+1.189
const endPost=second-half+.13
export const larkStreet={axis:-25.713,span:-5.213,arches:[-11.42,-38.5,-57.5]}
export const geometry={platform,stops,first,second,half,lip,side,base,middle,
  high,low,turn,end,steps,tread,rise,flight,run,landing,postX,endPost}

// Hang the landing register over the guarded return, off the axis of
// the stair. The view behind a player arriving on the last step stays open.
const ledge={x:-31.811,y:14.644,z:11.559}
const headway={x:-28.249,y:15.628,z:4.122}
export const registers={ledge,headway}

const local=z=>z-(z<24?-48:96)
const ascending=u=>rise*(Math.max(0,Math.min(steps,(u+.5*tread)/tread))+
  Math.max(0,Math.min(steps,(u-flight-landing+.5*tread)/tread)))
const within=(x,center,r)=>abs(x-center)<=half-r-.065
const gate=(x,s,r)=>abs(s-high-.084)<.168+r&&abs(abs(x-first)-(half-.065))<.147+r

// A half-turn stair rises along the sidewalk then comes back above the
// curb lane. The first landing is above the height of all street traffic.
// Keep the pavement below the second flight open to cars and pedestrians.
export function stationFloor(x,y,z,r=0){
  if(x<first-half||x>lip||y>13.81||y<-.09)return null
  const s=local(z)
  if(abs(s)>end)return null
  if(y<3.72&&gate(x,s,r))return null
  let h
  if(y>platform-.644 && s>=-end+r+.052&&s<=end-r-.052&&x<lip-r) {
    // Leave shoulder room at the route panel and the final canopy post.
    if(r>0&&s>high){
      if(abs(x-side+.076)<r+.062&&s<panelEnd+r)return null
      if(Math.hypot(x-endPost,s-3*rib)<r+.134)return null
    }
    if(x>=side+r+.052 || s>=high+r+.052&&x>=first-half+r+.143)
      h=platform
  }
  if(h===undefined&&s>=turn+r+.049&&s<=high+.011){
    if(s<=low-r-.045 && x>=first-half+r+.057&&x<=second+half-r-.057)h=middle
    else if(within(x,first,r))h=base+ascending(high-s)
    else if(within(x,second,r))h=middle+ascending(s-low)
  }
  if(h===undefined&&s>high&&s<=end-r-.052&&within(x,second,r))h=platform
  return abs(y-h)<.642?h:null
}
export function stationPavement(x,z,r) {
  const s=local(z)
  // The free end at the foot of the stair is open, including its approach.
  if(gate(x,s,r))return false
  if(s>=high)return true
  return abs(x-first)>half+r+(s<low?.132:.045)||s<turn-r-.169
}
export function stationCamera(x,y,z,r){
  if(!spanClear(x,y,z,r))return false
  if(y>18.76+r||x< -35-r||x> -13+r)return true
  const s=local(z)
  // An outward orbit from the switchback can reach the suspended sign.
  // Keep the corners between the wings and the chains open to a close lens.
  if(z<-49&&z>-107&&y>5.509-r&&y<11.71+r){
    const u=abs(x-larkStreet.axis),v=abs(s-larkStreet.span)
    if(v<1.184+r){
      if(v<.279+r&&y<=7.194+r&&u<3.11+r)return false
      if(v<.314+r&&y>=7.004-r&&y<8.79+r&&u<3.366+r)return false
      if(v<.573+r&&y>=6.872-r&&y<9.558+r&&u<1.197+r)return false
      if(y>6.897-r&&abs(u-2.365)<.184+r&&(v<.179+r||y>9.54-r))return false
      if(v<.085+r&&y>9.173-r&&abs(u-2.365+.627*(y-9.208))<.081+1.19*r)return false
    }
    if(y>6.04-r){
      const a=s>-24?0:s>-48?1:2
      if(abs(s-larkStreet.arches[a])<.639+r){
        const w=abs(x+24)
        if(w<.637+r||w<7.569+r&&y>9.439-r-2.665*((w+r)/7.197)**3)return false
        if(w>=7.26-r&&w<10.86+r&&y>7.29-1.25*r+.68*(w-7.183))return false
      }
    }
  }
  if(y>9.55-r&&y<11.19+r) {
    const a=abs(z-48*Math.round(z/48))
    if(abs(a-(abs(s)<24?11.42:9.5))<.78+r)return false
  }
  if(x>=-27.452-r&&x<=-20.548+r&&y>10.362-r&&y<13.02+r)return false
  if(abs(s)>end+r+.5)return true
  // A shoulder camera can swing outside the platform aisle at the stair
  // landing. Include the rear roof edge, the seven ribs and their posts.
  if(y>platform-r&&y<17.42+r){
    const off=abs(s-rib*Math.round(s/rib))
    if(x>=second-half-.28-r&&x<=lip+.17+r){
      if(y>=16.009-r||(y>=15.31-r&&off<.24+r))return false
      if(abs(x-(s>2.5*rib?endPost:postX))<.15+r&&off<(y>15.47-r?1.087:.145)+r)return false
    }
    // Route panels overhang the last stretch of the side rail.
    if(abs(x-side+.051)<.154+r&&s<panelEnd+.04+r&&y<platform+2.04+r)return false
    const corner=first-half+.082
    if(y<platform+1.15+r&&s>=high-.083-r&&s<=end+r&&
       x>=corner-.083-r&&x<=second-half+.083+r&&
       (s<high+.083+r||x<corner+.083+r))return false
  }
  // A chase lens may orbit above the end rail or right through the
  // overhead drum even though both signs are clear of every walking path.
  if(abs(y-ledge.y)<.421+r&&abs(x-ledge.x)<1.13+r&&abs(s-ledge.z)<.196+r)return false
  if(y>13.958-r&&y<15.332+r&&abs(abs(x-ledge.x)-.818)<.066+r&&abs(s-ledge.z)<.073+r)return false
  if(abs(y-headway.y)<.421+r&&abs(x-headway.x)<1.13+r&&abs(s-headway.z)<.196+r)return false
  if(x>=first-half-r&&x<=second+half+r){
    if(s>=turn-r&&s<=low+r&&abs(y-middle)<r+.303)return false
    if(s>=turn-r-.173&&s<=low+r&&abs(x-first)<half+r+.137&&y<middle+r)return false
    if(y<3.69+r&&gate(x,s,r))return false
    if(y>2.976-r&&y<4.242+r&&abs(x-first)<.956+r&&abs(s-high-.084)<.179+r)return false
    if(s>=low-r&&s<=high+r){
      if(abs(x-first)<half+r) {
        const h=base+ascending(high-s)
        if(y<h+r+.078 || abs(abs(x-first)-half)<r+.043&&y<h+1.018+r)return false
      }
      if(abs(x-second)<half+r){
        const h=middle+ascending(s-low)
        if(y>=h-.441-r&&y<=h+r+.148)return false
        if(abs(abs(x-second)-half)<r+.088&&y>=h-r&&y<h+1.164+r)return false
      }
    }
  }
  if(x>=(s>high-r?first-half+.082:side-.281)-r&&x<=lip+r){
    if(y>platform-.611-r&&y<platform+.026+r)return false
    if(y>16.284-r&&y<17.42+r)return false
    if(abs(x-side)<r+.11&&y>platform-r&&y<16.73+r&&s<high+r)return false
    if(abs(s)>end-r-.078&&y>platform-r&&y<platform+1.15+r)return false
  }
  if(x>lip-r&&x<-20.684+r&&y>platform-r&&y<16.22+r)return false
  return true
}

const ramp=t=>{const a=Math.min(1,Math.max(0,t));return a*a*(3-2*a)}
const duration=13.5, dwell=8.5, blend=4.11
const maximum=(stops[1].z-stops[0].z)/(duration-blend)
const horizon=254, throughSpeed=16.11
export function buildLark(ctx) {
  let last, elapsed=0, moving=0
  const regional={x:-22.365,y:platform,z:183,speed:throughSpeed,dir:-1,open:0}
  const train={available:true,x:-25.635,y:platform,z:stops[0].z,speed:0,dir:1,
    open:1,stop:0,wait:dwell,destination:1,stops,doors:[-8.68,-2.34,2.34,8.68],prepare,call,seconds,registers}
  // A pair of physical indicators share this escapement. At the platform
  // they read to departure. Anywhere else they read to the next arrival,
  // with the scheduled layover at the far end until someone rings for us.
  function seconds(index,booked=false) {
    if(train.stop===index)return train.wait
    if(train.stop!==-1)return duration+(booked?Math.min(train.wait,Math.max(held,shortStop)):train.wait)
    return duration-moving+(train.destination===index?0:duration+(booked?shortStop:dwell))
  }
  const sounding=[0,0,0,0]
  ctx.elevated=train
  const move=(dt)=>{
    if(train.stop!==-1){
      train.wait=Math.max(0,train.wait-dt)
      train.open=Math.min(Math.min(1,train.open+dt*1.618),ramp((train.wait-.225)/.67))
      if(train.wait>0)return
      train.open=0
      train.stop=-1
      moving=0
    }
    moving=Math.min(duration,moving+dt)
    const t=Math.min(moving,duration-moving)
    const leg=moving>duration*.5?train.destination:1-train.destination
    const forward=moving>duration*.5?-train.dir:train.dir
    const distance=maximum*(t<blend?.5*t*t/blend:t-.5*blend)
    train.z=stops[leg].z+distance*forward
    train.speed=maximum*Math.min(1,t/blend)
    if(moving>=duration){
      train.stop=train.destination
      train.destination=1-train.stop
      train.dir=train.stop===0?1:-1
      train.wait=dwell
      train.speed=0
    }
  }
  // A call at a stopped local holds the leaves while the passenger crosses.
  // Calls from the other platform shorten a layover, never move the train.
  let held=0
  const shortStop=1.678
  function call(index){
    if(index!==0&&index!==1)return false
    if(index===train.stop){
      held=4.13
      train.wait=Math.max(train.wait,held)
      return true
    }
    if(train.stop>=0)train.wait=Math.min(train.wait,Math.max(held,shortStop))
    return false
  }
  function prepare(dt,time){
    // The controller asks for this frame's coach position before placing
    // its camera. The ordinary city update catches unoccupied frames.
    if(time!==undefined&&last===time)return
    last=time
    held=Math.max(0,held-dt)
    elapsed+=dt
    move(dt)
    const d=horizon*2/throughSpeed, cycle=d+3.97
    const phase=(elapsed+2.983)%(2*cycle)
    regional.dir=phase>cycle?1:-1
    regional.z=regional.dir*(Math.min(d,phase%cycle)*throughSpeed-horizon)
    regional.speed=phase%cycle<d?throughSpeed:0
  }
  ctx.updates.push((dt,time)=>{
    prepare(dt,time)
    const eye=ctx.camera.position
    const nearest=abs(train.z-eye.z)<abs(regional.z-eye.z)+2?train:regional
    sounding[0]=nearest.x
    sounding[1]=nearest.y
    sounding[2]=nearest.z
    sounding[3]=nearest.speed*nearest.dir
    ctx.elevatedTrain=sounding
  })
  ctx.nav.air(-24,10.25,0,7.36,6.154,430)
  spanAir(ctx.nav)
  for(const stop of stops)ctx.nav.air(-30,6.16,stop.z,6.78,11.1,24.76)
  return {train,regional}
}
