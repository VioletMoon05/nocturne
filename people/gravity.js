import { smooth, clamp, damp, mix, angle } from './form.js'
import { leapPose } from './leap.js'
import { ROOF, WALK } from '../city/navigation.js'

const G=9.81
const {abs,sin,cos,max,min}=Math
// Low balustrades open to the street. Coordinates exclude the corner
// lamps and bridge piers. Glass walls, tram platforms and the lift stay solid.
function parapet(x,z,dx,dz) {
  if(dz<-.68 && z< -14.29 && z> -16.56){
    if(x>3.79 && x<6.52)return [0,-1,-16.56,-11,11]
    if(x> -3.54 && x< -2.28)return [0,-1,-16.33,-11,11]
  }
  if(dz<-.68 && z< -11.15 && z> -12.99) {
    if(x> -1.45 && x<2.79)return [0,-1,-12.86,-1.6,2.9]
    if(x>8.06 && x<11.98)return [0,-1,-12.86,7.93,12]
    if(x>36.1 && x<52.75 && abs(x-47)>1.04)return [0,-1,-12.657,35.95,52.96]
    if(x>57.84 && x<60.12)return [0,-1,-12.657,57.79,60.2]
  }
  if(dx>.74&&x>10.8&&x<12.4&&z< -8.49&&z> -12.1)return [1,0,12.46,-12.25,-8.44]
  if(dx<-.74&&x>35.35&&x<37&&z> -3.47&&z<11.95)return [-1,0,35.366,-3.6,12]
  if(dx>.74&&x>58.97&&x<60.65&&z<3.97&&z> -12)return [1,0,60.634,-12.1,4.1]
  if(x>14.1&&x<33.9&&abs(z+6)<1.89&&abs(dz)>.73&&(z+6)*Math.sign(dz)>.23 &&
    abs(x-24-Math.round((x-24)/5.43)*5.43)>.56)
    return [0,Math.sign(dz),-6+Math.sign(dz)*2,14.06,33.96]
  return null
}

export function createGravity(city,hero,velocity,cue) {
  const p=hero.position
  let air=null,landed=null,landing=0,impact=0
  function reset(){
    air=landed=null;landing=impact=0
    hero.airborne=false
    hero.longJump=false
    hero.touchdown=null
  }
  // The open section of a parapet can be narrower than the terrace
  // behind it. Check the actual high masonry on the path over the rail,
  // so neither the prompt nor the jump can launch into a return wall.
  function openRail(x,z) {
    const rail=parapet(p.x,p.z,x,z)
    if(!rail)return null
    const [nx,nz,edge]=rail
    const span=(edge-(nx?p.x:p.z))*(nx||nz)+.35
    for(let d=.1;d<=span;d+=.16){
      if(!city.cameraClear(p.x+nx*d,p.y+2.33,p.z+nz*d,.294))return null
    }
    return rail
  }
  function jump(input,yaw) {
    if(air||landing>.125||abs(p.y-city.floor(p.x,p.y,p.z))>.22)return
    const n=max(1,Math.hypot(input.x,input.z))
    const x=(sin(yaw)*input.z-cos(yaw)*input.x)/n
    const z=(cos(yaw)*input.z+sin(yaw)*input.x)/n
    const still=abs(x)+abs(z)<.05
    const rail=p.y>=ROOF-.1?openRail(still?sin(yaw):x,still?cos(yaw):z):null
    if(rail) {
      const [a,b]=rail
      velocity.set(a*4.1,b*4.1)
    }
    const run=rail?1:smooth(Math.max(velocity.length(),still?0:input.run?4:1.45)/4)
    const launch=rail?5.05:mix(2.28,2.74,run)
    // Take off from the forward shoe, carrying the other knee through.
    const flight=!rail&&hero.steps?.gallery&&hero.stairRun
    const diff=flight?hero.steps[1].wasZ-hero.steps[-1].wasZ:hero.steps?.[1]?.v-hero.steps?.[-1]?.v
    const planted=rail&&hero.steps?.[1]?.fixed!==hero.steps?.[-1]?.fixed
    const lead=planted?(hero.steps[1].fixed?-1:1):hero.speed>.35&&Number.isFinite(diff)
      ? (diff>0?-1:1) : ((hero.walk+.117)%1+1)%1<.5?-1:1
    let load=rail?.133:mix(.286,.174,run)
    const support=hero.steps?.[-lead]
    const depth=(flight?support?.wasZ:support?.v)??0
    if(!rail&&support?.fixed&&hero.speed>1.8) {
      // A runner whose weight is already over the toe can leave the
      // ground sooner. Never slide that foot ahead just to wait out
      // a fixed wind-up animation.
      const reach=depth+.517
      load=clamp(reach/(hero.speed*(still?.58:1)),.102,load)
    }
    air={rail,flight,base:p.y,surface:p.y,time:-load,load,vy:launch,lead,run,
      duration:2*launch/G,distance:0,push:depth,heading:rail?Math.atan2(rail[0],rail[1]):null}
    hero.longJump=!!rail
    // Save actual sole marks before the stride advances. They are the
    // origins of the push, including a jump made partway through a stop.
    if(hero.steps){
      air.still=!rail&&still&&velocity.length()<.18
      air.stance={}
      const a=sin(hero.mesh.rotation.y),b=cos(hero.mesh.rotation.y)
      for(const side of [-1,1]){
        const step=hero.steps[side]
        // On a flight the toe may be held back by the riser. Use
        // that measured contact throughout the takeoff compression.
        const px=flight?step.stoneX-flight.u*step.clearLip:step.x
        const pz=flight?step.stoneZ-flight.v*step.clearLip:step.z
        if(!Number.isFinite(px)||!Number.isFinite(pz))continue
        const heading=flight?hero.mesh.rotation.y+step.wasYaw:step.yaw
        const mark=air.stance[side]={x:px,z:pz,yaw:heading,ground:step.road??p.y,
          dx:px-p.x,dz:pz-p.z}
        // A free leading foot can still be partway through a swing.
        // Give it a reachable landing ahead of the final push.
        if(rail){
          // The last step on a cornice has no more pavement ahead.
          // Push against this mark without sliding the shoe forward.
          mark.pitch=step.pitch
          mark.toe=mix(Math.max(.57,step.pitch),.074,smooth((step.v-.077)/.212))
          if(!step.fixed&&step.up>.072){
            const set=clamp(step.v,-.139,.17)
            mark.x=p.x+side*.118*b+set*a
            mark.z=p.z-side*.118*a+set*b
            mark.yaw=hero.mesh.rotation.y+side*.087
          }
        }else if(!air.still&&side===-lead){
          if(!step.fixed) {
            mark.approach=true
            // Integrate the same velocity blend used below so a change
            // of direction on takeoff places the shoe inside the bend.
            const time=load*.56,coast=damp(12,time)/12
            const drive=(time-coast)*(input.run?4.32:1.53)
            mark.x=p.x+side*.104*b+velocity.x*coast+x*drive
            mark.z=p.z-side*.104*a+velocity.y*coast+z*drive
            mark.yaw=hero.mesh.rotation.y+side*.105
            mark.ground=city.floor(mark.x,p.y,mark.z)
          }
        }
      }
    }
    hero.airborne=false
    landing=0
  }
  function floorAt(x,z){return city.floor(x,WALK,z)}
  function canLand(x,z,free) {
    const h=floorAt(x,z)
    return h>=0 && h<.55 && free(x,z,h)
  }
  function landingSite(free) {
    // If a passing tram or a crowd fills the foot of the drop, steer
    // toward the nearest free spot before contact instead of snapping up.
    if(canLand(p.x,p.z,free))return
    for(let i=1;i<=20;i++)for(let k=0;k<16;k++){
      const x=p.x+cos(k*Math.PI/8)*i*.38,z=p.z+sin(k*Math.PI/8)*i*.38
      if(canLand(x,z,free))return {x,z}
    }
  }
  function advance(dt,vx,vz,free){
    landing=max(0,landing-dt)
    const a=air
    if(!a)return false
    const steps=max(1,Math.ceil(dt*90)),h=dt/steps
    for(let i=0;i<steps;i++){
      a.time+=h
      if(a.rail&&!a.drop){
        // A backwards takeoff can require a half turn. Complete it on
        // the way up rather than wrenching the planted knee on frame one.
        const yaw=hero.mesh.rotation.y
        const turn=angle(yaw,a.heading,damp(33,h))-yaw
        const limit=h*(10.7+6.4*smooth(a.time/.081))
        hero.mesh.rotation.y+=clamp(turn,-limit,limit)
      }
      if(a.time<0){
        if(!a.rail){
          velocity.x=mix(velocity.x,vx,damp(12,h))
          velocity.y=mix(velocity.y,vz,damp(12,h))
          if(velocity.lengthSq()>.15){
            const yaw=hero.mesh.rotation.y
            const turn=angle(yaw,Math.atan2(velocity.x,velocity.y),damp(18,h))-yaw
            hero.mesh.rotation.y+=clamp(turn,-10.4*h,10.4*h)
          }
          const x=p.x+velocity.x*h,z=p.z+velocity.y*h
          if(free(x,z,a.surface)){
            a.distance+=Math.hypot(x-p.x,z-p.z)
            if(a.distance>.026)a.still=false
            p.x=x;p.z=z
            const grade=city.floor(p.x,a.surface,p.z)
            // Keep the same easing as the walking approach on a
            // stepped surface while the supporting knee compresses.
            if(a.flight)a.surface=grade
            p.y=a.flight?mix(p.y,grade,damp(28,h)):grade
          }
          a.run=mix(a.run,smooth(velocity.length()/4),damp(13,h))
        }
        continue
      }
      if(!hero.airborne){
        hero.airborne=true
        if(!a.rail){
          a.base=p.y
          if(!a.flight)a.surface=p.y
        }
        cue('footstep',p.x,p.y,p.z,.52)
      }
      // Short hops conserve forward momentum even when the key is
      // released. Long drops allow more time for steering corrections.
      const k=damp(a.drop?1.28:.58,h)
      const dx=velocity.x=mix(velocity.x,vx,k)
      const dz=velocity.y=mix(velocity.y,vz,k)
      if(!a.rail&&!a.still&&dx*dx+dz*dz>.74){
        // Complete the turn through the flight rather than winding up
        // the body in a single frame just before or after the launch.
        const yaw=hero.mesh.rotation.y
        const turn=angle(yaw,Math.atan2(dx,dz),damp(8.7,h))-yaw
        hero.mesh.rotation.y+=clamp(turn,-7.6*h,7.6*h)
      }
      if(a.rail&&!a.drop){
        const [nx,nz,edge]=a.rail
        if(a.time>.173)a.stance=null
        // Clear the cap on the rising part of the arc. Let the knees
        // tuck first even if takeoff starts pressed against the railing.
        if(a.time>.126){
          p.x+=nx*h*4.1;p.z+=nz*h*4.1
        }
        if(nx*p.x+nz*p.z>(nx||nz)*edge+.52){
          a.drop=true
          velocity.set(nx*3.8,nz*3.8)
        }
      }else if(a.drop){
        const [nx,nz,edge,left,right]=a.rail
        // Carry beyond cornices before permitting a reversal.
        const separation=((nx?p.x:p.z)-edge)*(nx||nz)
        const inside=(x,z)=>{
          const along=nx?z:x
          const distance=(nx?x-edge:z-edge)*(nx||nz)
          return distance>=min(separation,3.35) && distance<11 && along>left && along<right
        }
        if(p.y>1.6){
          const mx=(nx&&separation<3.35?nx*3.8:dx)*h
          const mz=(nz&&separation<3.35?nz*3.8:dz)*h
          if(inside(p.x+mx,p.z))p.x+=mx
          if(inside(p.x,p.z+mz))p.z+=mz
        }
        if(p.y<12&&i===0){
          const spot=landingSite(free)
          if(spot){
            const blend=min(1,dt*max(1,-a.vy)/max(.3,p.y-.5))
            p.x=mix(p.x,spot.x,blend);p.z=mix(p.z,spot.z,blend)
          }
        }
      }else{
        // A staircase can rise or fall several treads during one
        // leap. Test each short move against the last legal tread,
        // keeping the airborne body independent of the floor probe.
        if(free(p.x+dx*h,p.z,a.surface))p.x+=dx*h
        if(free(p.x,p.z+dz*h,a.surface))p.z+=dz*h
      }
      const flightStep=min(a.time,h),previousY=p.y
      p.y+=(a.vy-.5*G*flightStep)*flightStep
      a.vy-=G*flightStep
      const ground=a.drop?floorAt(p.x,p.z):city.floor(p.x,a.surface,p.z)
      if(a.flight)a.surface=ground
      if(!a.rail){
        // Anticipate contact on curbs and steps using the current descent,
        // keeping time to contact smooth across small surface changes.
        const predicted=(a.vy+Math.sqrt(max(0,a.vy*a.vy+2*G*(p.y-ground))))/G
        a.duration=mix(a.duration,a.time+max(0,predicted),damp(21,h))
      }
      if(a.vy<0&&p.y<=ground){
        if(a.drop){
          const spot=landingSite(free)
          if(spot){p.x=spot.x;p.z=spot.z}
          velocity.multiplyScalar(.14)
          city.setLift(WALK)
        }
        // A leading shoe can arrive on a higher tread during the
        // descent. Absorb that rise at the knee and let the walking
        // controller settle the hips over the next few frames.
        p.y=a.drop?floorAt(p.x,p.z):a.flight?min(previousY,ground):ground
        impact=clamp(-a.vy/15,.35,1)
        landing=a.drop ? .64 : mix(.51,.33,a.run)
        landed=a
        a.recovery=landing
        a.x=p.x;a.z=p.z
        if(a.drop){
          // A long fall finishes on both feet. Carry these contacts
          // through compression and into the first recovery step.
          const yaw=hero.mesh.rotation.y,s=sin(yaw),c=cos(yaw)
          a.stance={}
          for(const side of [-1,1]){
            const width=side*.144,depth=side===a.lead?.143:-.091
            const x=p.x+width*c+depth*s,z=p.z-width*s+depth*c
            a.stance[side]={x,z,yaw:yaw+side*.092,ground:floorAt(x,z)}
          }
          hero.touchdown={stance:a.stance}
        }else if(a.still&&a.stance){
          // Starting to run halfway through a hop still lands on the
          // same two soles. Use both marks for the first walking frame.
          for(const side of [-1,1]){
            const foot=a.stance[side]
            if(foot){foot.x=p.x+foot.dx;foot.z=p.z+foot.dz}
          }
          hero.touchdown={stance:a.stance}
        }else if(!a.rail){
          const yaw=hero.mesh.rotation.y,s=sin(yaw),c=cos(yaw)
          const lead=a.lead*.119,reach=.047+.23*a.run
          a.strike={x:p.x+lead*c+reach*s,z:p.z-lead*s+reach*c,yaw:yaw+.046*a.lead,ground,side:a.lead}
          hero.touchdown=a.strike
        }
        // Start the next running step from the shoe taking the weight.
        // A vertical hop returns to the same treads. Keep their toe
        // offsets so the first frame back cannot pick a higher step.
        if(!(a.still&&a.flight&&a.flight===hero.stairRun)){
          const phase=(a.lead===1?0:.5)+.027
          hero.walk=Math.round(hero.walk-phase)+phase
          hero.steps=undefined
        }
        hero.airborne=false
        hero.longJump=false
        air=null
        cue('footstep',p.x,p.y,p.z,1+impact)
        break
      }
    }
    return true
  }
  function pose(){
    if(air||landing)leapPose(hero,air||landed,landing)
    hero.touchdown=null
  }
  const atRail=yaw=>p.y>=ROOF-.1&&!!openRail(sin(yaw),cos(yaw))
  return {advance,pose,reset,jump,atRail,get active(){return !!air},get quiet(){return !!landing&&landed.recovery-landing<.13}}
}
