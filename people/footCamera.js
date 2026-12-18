import { Vector3 } from 'three'
import { abs, angle, clamp, cos, damp, max, min, mix, sin, smooth } from './form.js'

// Work in the passenger's frame. The same boom spans a glass cabin, its
// landing and the pavement. There is no camera cut at either end of the lift.
export function cabinWeight(p) {
  return (1-smooth((abs(p.x)-1.47)/2.09))*(1-smooth((abs(p.z-15)-1.68)/3.84))
}

export function createFootCamera(city,vehicleClear,getTraffic) {
  const last=new Vector3(),sample=new Vector3(),future=new Vector3(),target=new Vector3()
  let live=false, heading=0, pitch=0, shoulder=0, reach=0, ridingTime=0
  let wall=0, flow=0, cabin=0, clearance=0, sideLimit=0, door=0, vx=0, vz=0, rotation=0, steer=0
  let speed=0, anchor=1.465, high=1.465, chin=0, dive=0, descentAngle=0, exposed=false
  let streetStop=0,lastLength=0
  const forecast=passingTraffic()
  let fixedHit=false

  // This ray starts at the chest, not at a point displaced to one side
  // of a door. Reserve room for the lens towards the end of the boom.
  function clear(p,dx,dy,dz,t,margin,sight,ahead) {
    const x=p.x+dx*t,y=p.y+anchor+dy*t,z=p.z+dz*t
    if(cabin && (abs(x)>sideLimit || abs(z-15)>(ahead?door:clearance) || y>p.y+3.05 || y<p.y+.21))return false
    fixedHit=!city.cameraClear(x,y,z,margin,sight)
    if(fixedHit)return false
    if(y>3.79)return true
    return (!ahead||forecast.clear(x,y,z))&&vehicleClear(sample.set(x,y,z))
  }
  function cast(p,end,ahead=false,solid=false,zooming=false,fan=0) {
    const dx=end.x-p.x,dy=end.y-p.y-anchor,dz=end.z-p.z
    const length=Math.sqrt(dx*dx+dy*dy+dz*dz)
    const n=Math.ceil(length/(ahead?.249:.163))
    // A retracting camera can meet a signpost before the orbit reaches
    // it. Reserve extra space according to the current inward velocity.
    const sightEnd=ahead?min(.625*length,max(.63,reach-.995+min(0,.116*speed))):length-.48
    for(let i=1;i<=n;i++) {
      const t=i/n
      const margin=ahead?.146+(zooming?.116:.058)*smooth((t*length-.34)/.76)+fan*smooth(t*length/.81):.146
      const sight=!solid&&t*length<sightEnd
      if(clear(p,dx,dy,dz,t,margin,sight,ahead))continue
      let a=(i-1)/n,b=t
      if(!ahead||t*length<1.3)for(let j=0;j<4;j++) {
        const mid=(a+b)*.5
        if(clear(p,dx,dy,dz,mid,margin,sight,ahead))a=mid
        else b=mid
      }
      return a
    }
    return 1
  }
  function orbit(p,turn,height,arm,side) {
    // A soft stop keeps a low skyline composition above the kerb. As
    // the tilt steepens, shorten the arm too so the coat stays in view.
    let y=p.y+height+sin(pitch)*arm
    if(streetStop&&y<.572&&pitch<-.042) {
      const lift=streetStop*(y<.368?.47-y:(.572-y)**2/.408)
      const scale=1-smooth((-pitch-.257)/.661)*min(.764,lift/max(.004,-sin(pitch)*arm))
      arm*=scale
      side*=scale
      y+=lift
    }
    const back=cos(pitch)*arm
    return target.set(p.x-sin(turn)*back-cos(turn)*side,y,
      p.z-cos(turn)*back+sin(turn)*side)
  }
  function reset() {
    live=false
    ridingTime=0
  }
  function free(x,y,z) {
    return city.cameraClear(x,y,z,.247)&&(y>3.79||vehicleClear(sample.set(x,y,z)))
  }
  // The map may return to a street after traffic has moved. Rate a safe
  // opening beside the pin without changing the live orbit or moving cars.
  function arrivalSpace(x,y,z,turn,tilt,crowdClear,aspect) {
    forecast.prepare(getTraffic?.(),future.set(x,y,z),.82)
    if(!forecast.clear(x,y+.9,z))return -1
    const wide=Number(y<1&&z>17.35)
    const length=3.12+.781*wide
    const side=min(.826+.191*wide,(.51+.072*wide)*aspect)/length
    const dx=-sin(turn)*cos(tilt)-cos(turn)*side
    const dz=-cos(turn)*cos(tilt)+sin(turn)*side
    const dy=sin(tilt)
    for(let d=.2;d<2.63;d+=.2) {
      const u=x+dx*d,v=y+1.465+dy*d,w=z+dz*d
      if(!city.cameraClear(u,v,w,.157)||!vehicleClear(sample.set(u,v,w))||!forecast.clear(u,v,w))return d-.2
    }
    // The shoulder offsets our optical axis from the chest ray. A slim
    // lamppost can miss the boom entirely and cover the centre of the
    // image. Inspect the first metre of the actual opening composition.
    if(y<.5) {
      const u=x+dx*length,v=y+1.186+.308*wide+dy*length,w=z+dz*length
      for(let d=.09;d<1.18;d+=.29) {
        const a=u+sin(turn)*cos(tilt)*d,b=w+cos(turn)*cos(tilt)*d
        if(!city.cameraClear(a,v-dy*d,b,.166+.336*d))return 1.18
        if(crowdClear&&!crowdClear(a,b,.606))return 1.13
      }
    }
    return 2.6
  }
  function follow(goal,p,turn,tilt,height,length,bias,draw,riding,dt,snap,flight,vy) {
    const tracking=live&&!snap
    const frame=max(.001,dt)
    const alpha=tracking?damp(19+12*draw,dt):1
    pitch=mix(pitch,tilt,alpha)
    streetStop=smooth((p.y+.92)/.88)*smooth((2.14-p.y)/1.32)*(1-smooth(draw/.716))
    const delta=tracking?angle(heading,turn,alpha)-heading:0
    heading=tracking?heading+delta:turn
    vx=tracking?clamp((p.x-last.x)/frame,-5,5):0
    vz=tracking?clamp((p.z-last.z)/frame,-5,5):0
    rotation=tracking?clamp(delta/frame,-5,5):0
    last.copy(p)
    live=true
    // The doors stay open during the walk into the car. Ease inside as
    // the passenger crosses the sill, before the doors start to close.
    ridingTime=riding?ridingTime+dt:0
    cabin=riding
    sideLimit=1.678+2.91*(1-smooth(ridingTime/.43))
    clearance=1.704+4.08*(1-smooth(ridingTime/.61))
    door=1.704+4.08*(1-smooth((ridingTime+.176)/.61))

    // A collision can put the passenger's chest inside a fender for a
    // moment. Find the first free line above it instead of resetting the
    // camera to a point inside the vehicle.
    anchor=1.465
    if(p.y<2.33) {
      while(p.y+anchor<=3.79&&!vehicleClear(sample.set(p.x,p.y+anchor,p.z)))anchor+=.116
      if(anchor>1.465)anchor+=.084
    }
    // High lamp finials on a rising balustrade can cross a chest ray
    // from either side. Ease the origin to eye level on that flight.
    if(flight?.rail) {
      const along=(p.x-flight.x)*flight.u+(p.z-flight.z)*flight.v
      const rise=smooth((along+1.06)/.86)*smooth((flight.len+1.06-along)/.86)
      anchor=max(anchor,mix(1.465,flight.rail+.288,rise))
      height=max(height,mix(height,flight.rail+.33,rise))
    }
    high=tracking?max(anchor,mix(high,anchor,damp(6.4,dt))):anchor
    if(high>1.468)height=max(height,high)

    // Choose one shoulder line, including the centre line for narrow
    // passages. A reversal is never a teleport to the other shoulder.
    let wanted=bias
    const room=cast(p,orbit(p,heading,height,length,bias))
    if(room<.997) {
      let best=room*length-(tracking?.23*abs(shoulder-bias):0)
      for(const offset of [0,-bias]){
        const cost=.31*abs(offset-bias)+(tracking?.23*abs(offset-shoulder):0)
        if(length-cost<=best+.032)continue
        const gap=cast(p,orbit(p,heading,height,length,offset))*length-cost
        if(gap>best+.032) {
          wanted=offset
          best=gap
        }
      }
    }
    shoulder=tracking?mix(shoulder,wanted,damp(7.8+6*draw,dt)):wanted
    if(wanted===bias&&abs(shoulder-bias)<.0006)shoulder=bias
    const safe=shoulder===bias?room:cast(p,orbit(p,heading,height,length,shoulder))
    const scale=shoulder/length

    // Anticipate the next corner from the player's motion and the orbit,
    // including a moving tram crossing behind an otherwise still player.
    const extended=smooth((reach-3.84)/1.63)
    let forecastReach=safe,rate=11.8
    // Zoom also moves the shoulder ray sideways past pavement signs.
    // Anticipate slender posts even when both feet are planted.
    if(streetStop>.75&&tracking&&abs(length-lastLength)>.46*dt)
      forecastReach=min(forecastReach,cast(p,orbit(p,heading,height,length,shoulder),true,false,true))
    lastLength=length
    const seconds=.419
    const dropping=vy<-.11&&p.y>1.6
    const nearStreet=p.y+min(0,vy||0)*seconds<4.1
    const mobile=forecast.prepare(nearStreet?getTraffic?.():null,p,seconds)
    if(dropping || mobile || vx*vx+vz*vz>.011 || abs(rotation)>.06 || (riding&&ridingTime<.65)) {
      const motion=Math.sqrt(vx*vx+vz*vz)+abs(rotation)*length
      // Near maximum zoom the tip can cover metres between two probes.
      // Widen the forecast through a fast turn without changing the real
      // camera radius, so it sees a street corner before clearing it.
      const sweep=.55*streetStop*smooth((abs(rotation)-.46)/1.15)*smooth((length-3.74)/1.67)
      // A player steering through an arcade may straighten out well before
      // the predicted wall contact. Let a forward run ease into a gentle
      // bend. Keep the full margin for traffic, stairs and sharp reversals.
      const spin=abs(rotation)
      const bend=!flight&&!riding&&streetStop>.8&&safe>.72&&spin>.32&&spin<1.9?
        smooth((vx*sin(heading)+vz*cos(heading)-3.112)/.923)*
        smooth((safe-.72)/.235)*smooth((spin-.32)/.54)*
        (1-smooth((spin-1.42)/.48))*(1-smooth((length-5.18)/.7)):0
      const n=dropping?6:min(4,max(1,Math.ceil(motion*seconds/.53)))
      // Follow the gradient only to its actual landing. Projecting a
      // constant vertical speed beyond the final stair hits the canopy.
      const step=flight?(p.x-flight.x)*flight.u+(p.z-flight.z)*flight.v:0
      const along=flight?vx*flight.u+vz*flight.v:0
      for(let i=1;i<=n;i++) {
        const t=seconds*i/n
        // The velocity measured over the last frame is centred half a
        // frame ago. Add that duration to the gravity correction.
        const h=dropping?max(-p.y,t*(vy-4.905*(t+dt))):
          flight?(clamp(step+t*along,0,flight.len)-clamp(step,0,flight.len))*flight.riser/flight.tread:0
        future.set(p.x+vx*t,p.y+h,p.z+vz*t)
        // The elevator carries the passenger even when they are pushing
        // into its rail. Predict a slide along it, never a step outside.
        if(riding) {
          future.x=clamp(future.x,min(-1.41,p.x),max(1.41,p.x))
          future.z=clamp(future.z,min(13.5,p.z),max(16.5,p.z))
        }
        // Walking diagonally into a jamb means sliding along it. Casting
        // from inside the masonry would incorrectly collapse the entire arm.
        if((vx||vz)&&!free(future.x,future.y+anchor,future.z)) {
          if(free(p.x,future.y+anchor,future.z))future.x=p.x
          else if(free(future.x,future.y+anchor,p.z))future.z=p.z
          else future.copy(p)
        }
        const ahead=orbit(future,heading+rotation*t,height,length,shoulder)
        const gap=cast(future,ahead,true,false,false,sweep*smooth(t/.372))
        // Leave the last tenth of a second to settle. The instantaneous
        // limit below is always applied in full.
        const travel=fixedHit&&bend&&gap<1 ? 7.825*bend*max(0,t-.091)*smooth((gap-.244)/.178) : 0
        forecastReach=min(forecastReach,gap+travel/length)
        // Turning and running together can close the remaining gap in
        // less than one easing time. Reserve a little travel for braking.
        if(abs(rotation)>.1) {
          // A grazing orbit around a convex corner can lose almost all
          // its reach at once. Reserve time for the spring to slow down.
          const reserve=gap<.193&&safe>.65&&abs(rotation)>.57?.131:.033
          rate=max(rate,min(18.8+1.2*extended,(reach-length*gap)/max(.01,t-reserve)))
        }
      }
      if(abs(rotation)>.16&&vx*vx+vz*vz>.2)
        forecastReach=min(forecastReach,cast(future,orbit(future,heading,height,length,shoulder),true))
    }
    const limit=length*safe
    const predicted=length*forecastReach
    // Never spend the last few inches on an anticipated collision. Keep
    // the brim in shot until the wall actually reaches the camera.
    const request=max(min(limit,.231),predicted-.145*smooth((limit-predicted)/.32))
    if(!tracking){reach=limit;speed=0}
    else {
      const desired=clamp((request-reach)*(request<reach?11.8:4.65),-rate,4.45)
      speed=mix(speed,desired,damp(desired<0?38+21*extended:19,dt))
      reach=clamp(reach+speed*dt,0,limit)
      if(reach===limit)speed=min(0,speed)
    }
    // If the camera is forced almost against the back of the hat, glide
    // over the brim. Keep a real forward vector even at zero extension.
    const pinch=smooth((min(1.51,length)-reach)/max(.23,min(1.51,length)-.44))
    wall=tracking?mix(wall,pinch,damp(pinch>wall?14.2:6.9,dt)):pinch
    flow=tracking?mix(flow,wall,damp(5.83,dt)):pinch
    const up=max(wall,smooth((1.34-reach)/.91))
    // A steep look up from a cabin corner can otherwise leave the hat
    // entirely below the image. Keep the viewing angle and lower the
    // eye slightly while there is still space behind the crown.
    const sky=smooth((-pitch-.186)/.322)*smooth((.718-reach)/.39)*smooth((reach-.096)/.103)*smooth((.53-draw)/.43)
    const brim=.049*streetStop*smooth((.38-reach)/.22)*(1-sky)
    const top=2.044-.123*sky-brim-min(0,sin(pitch)*reach)
    let lift=max(high>1.468?high:0,mix(height,top,up))
    let lateral=reach*scale,back=reach
    // With the weapon raised, going over the brim puts both hands below
    // the frame. Ease sideways before lowering the lens beside the hat.
    // Probe the shortened arm as well, so a sloping wall can slide the
    // eye forward without changing the direction of the sight.
    const close=1.09+.276*smooth((-pitch-.047)/.336)
    const assist=smooth((close-reach)/.477)*smooth((draw-.08)/.863)
    if(assist) {
      const span=smooth((bias-.346)/.221)
      const side=.232+.026*span+(.082+.19*span)*reach
      const low=max(high>1.468?high:0,1.622+.137*reach)
      const gap=cast(p,orbit(p,heading,low,reach,side))
      const slide=1-smooth((gap-.57)/.419)
      back*=1-assist*.972*slide
      const open=slide?cast(p,orbit(p,heading,low,back,side)):gap
      const lean=assist*smooth((open*side-.168)/.062)
      lateral=mix(lateral,side,smooth(lean*1.63))
      lift=mix(lift,low,smooth((lean-.198)/.802))
      goal.fov+=lean*6.2
    }
    // On a long fall a setback can take away two metres of boom in a
    // fraction of a second. Trade that space for height before reaching
    // the facade, opening the view to the landing just below the shoes.
    const descending=vy< -14&&abs(pitch)<.436&&!draw
    const drop=descending?smooth((2.9-min(reach,predicted))/1.66)*smooth((-vy-14)/12):0
    dive=tracking?mix(dive,drop,damp(drop>dive?8.11:4.3,dt)):0
    lift=mix(lift,2.396,dive)
    const eye=orbit(p,heading,lift,back,lateral)
    let ratio=cast(p,eye)
    if(ratio<1) {
      // A thin pole can be transparent to the line of sight but must
      // remain solid if a second obstacle retracts the eye onto it.
      const x=mix(p.x,eye.x,ratio),y=mix(p.y+anchor,eye.y,ratio),z=mix(p.z,eye.z,ratio)
      if(!city.cameraClear(x,y,z,.132))ratio=cast(p,eye,false,true)
    }
    if(ratio<1) {
      eye.x=mix(p.x,eye.x,ratio)
      eye.z=mix(p.z,eye.z,ratio)
      // In a recess, keep the lens above the hat if the shorter,
      // steeper sight line clears the lintel.
      if(draw>.01||reach>.69||cast(p,eye,false,true)<1)eye.y=mix(p.y+anchor,eye.y,ratio)
      reach*=ratio
    }
    goal.eye.copy(eye)
    // Clearance above or beside the head keeps the original arm rig
    // visible instead of toggling into first-person hands for a few frames.
    exposed=eye.y-p.y>1.919||assist>0&&lateral*ratio>.213
    const roomLeft=min(request,reach)
    const chinLimit=.247+.384*streetStop*smooth((.189-roomLeft)/.15)
    const pinchAngle=chinLimit*smooth((.322-roomLeft)/.219)*smooth((.66-abs(pitch))/.378)
    chin=tracking?chin+clamp((pinchAngle-chin)*damp(9.4,dt),-1.086*dt,1.086*dt):pinchAngle
    let follow=pitch+(1-draw)*wall*(clamp(.389-pitch,0,.336+.166*flow)+chin)
    if(dive>.0001||abs(descentAngle)>.0001) {
      const correction=smooth(dive/.356)*(Math.atan2(eye.y-p.y-1.17,max(.52,back*cos(pitch)))-follow)
      descentAngle=tracking?descentAngle+clamp((correction-descentAngle)*damp(19.7,dt),-2.12*dt,2.38*dt):0
      follow+=descentAngle
      goal.fov+=dive*8.46
    }
    const sway=clamp(scale,-.31,.31)
    const aim=clamp(bias/length,0,.25)
    steer=mix(steer,sway-clamp(sway,-aim,aim),alpha)
    const adjust=steer*(1-draw)
    goal.aim.set(eye.x+sin(heading)*cos(follow)+cos(heading)*adjust,eye.y-sin(follow),
      eye.z+cos(heading)*cos(follow)-sin(heading)*adjust)
    goal.fov+=flow*7.6*(1-draw)
    return reach
  }
  return {follow,reset,arrivalSpace,get exposed(){return exposed}}
}

// A short swept footprint for nearby moving traffic only. The final cast
// still uses the game's precise current body and roof volumes.
function passingTraffic() {
  const boxes=[]
  let count=0
  function prepare(traffic,p,time) {
    count=0
    if(!traffic)return false
    for(const group of traffic)for(const c of group) {
      if(!(abs(c.speed)>.08) || abs(c.position.x-p.x)>17 || abs(c.position.z-p.z)>17)continue
      const b=boxes[count++]??={}
      b.x=c.position.x
      b.z=c.position.z
      const forward=c.speed>0?1:-1
      b.fx=c.dir||forward*sin(c.yaw)
      b.fz=c.dir?0:forward*cos(c.yaw)
      b.w=c.dir?1.286:c.bus?1.36:1.157
      b.l=c.dir?5.51:c.bus?3.79:2.59
      b.h=c.dir?3.79:c.bus?3.15:2.035
      b.front=b.l+abs(c.speed)*time
    }
    return count>0
  }
  function clear(x,y,z) {
    for(let i=0;i<count;i++) {
      const b=boxes[i]
      if(y>b.h)continue
      const dx=x-b.x,dz=z-b.z
      if(abs(dx*b.fz-dz*b.fx)>b.w)continue
      const along=dx*b.fx+dz*b.fz
      if(along>=-b.l&&along<=b.front)return false
    }
    return true
  }
  return {prepare,clear}
}
