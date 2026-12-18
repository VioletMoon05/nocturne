import {abs,angle,atan2,clamp,cos,damp,max,min,mix,sin,smooth} from './form.js'
import {gap} from './fleet.js'

const sides=[0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8]
const PI=Math.PI
const directions=[0,1,-1,2,-2,3,-3,4]
const onStreet=[0,.62,-.62,1.39,-1.39]
const atWall=[0,.59,-.59,1.071,-1.071,1.48,-1.48,PI]
const alongBody=[-.759,-.39,.427,.769]
const distance=(x,z,p)=>(x-p.x)**2+(z-p.z)**2
const turn=(x,y)=>atan2(sin(y-x),cos(y-x))
export const stripes=[0,.88,-.88,1.63,-1.63,2.374,-2.374,3.167,-3.167]

export function crowdPaths(city,traffic,fleet,fixed,targets,active,watch,station=null){
  const floor=station?.floor??city.floor,canWalk=city.canWalk
  let foot,down
  function step(player,car,focus){
    const level=station?.actor.position.y??.12
    foot=!car&&abs(player.y-level)<1.59?player:null
    down=focus
  }
  function site(x,z,r=.242){
    if(station){
      const level=station.actor.position.y
      const y=city.floor(x,level,z)
      if(station.actor.platform&&y> -5.99)return false
      return abs(y-level)<.56&&canWalk(x,y,z,r)
    }
    const y=city.floor(x,.12,z)
    return y<.491&&y>-.068&&canWalk(x,y,z,r)
  }
  function clear(x,z,r,vehicle) {
    if(station)return true // No road traffic below the arched entrance.
    return watch.wing(x,z,r)&&fleet.clear(x,z,r,vehicle)&&traffic.clear(x,z,r,r,vehicle)
  }
  function space(a,x,z,before){
    function room(p,d){return abs(a.position.y-p.y)>1.23||distance(x,z,p)>=min(d,before?distance(before.x,before.z,p):d)}
    if(foot&&!room(foot,.409))return false
    if(down&&!room(down,.411))return false
    for(const b of fixed)if(b!==a&&b.active&&!room(b.position,b.passingRoomSq??.295))return false
    for(const b of targets)if(b!==a&&b.active&&!room(b.position,.296))return false
    for(const r of active){
      if(r.actor===a||!r.actor.down)continue
      const p=r.actor.position
      if(abs(a.position.y-p.y)>1.23)continue
      if(!room(p,.371))return false
      if(r.age>.32){
        const x0=sin(r.yaw)*.512,z0=cos(r.yaw)*.512
        for(let sign=-1;sign<=1;sign+=2){
          const dx=p.x+sign*x0,dz=p.z+sign*z0
          const limit=before?min(.272,(before.x-dx)**2+(before.z-dz)**2):.272
          if((x-dx)**2+(z-dz)**2<limit)return false
        }
      }
    }
    return true
  }
  // Keep the shoulder, hips and ankles inside one navigable strip.
  // Prefer the available side of a moving wing over the middle of the lane.
  function landing(r,dx,dz,vehicle){
    const a=r.actor,p=a.position,body=a.mesh.rotation.y
    const incoming=atan2(dx,dz),v=vehicle?.speed||0
    const side=r.edge||r.side
    const skirt=vehicle&&r.endOn
    const x=vehicle?.position.x,z=vehicle?.position.z
    const w=vehicle?.yaw
    // A nudge at a walking pace calls for a short sideways stumble,
    // while a moving wing can carry the body past the full width.
    const urgency=a.defeated?1:smooth((abs(v)-.41)/2.28)
    const margin=(vehicle?.bus?1.99:1.82)*mix(.295,1,urgency)
    const carry=a.defeated?1:smooth((abs(v)-1.67)/3.655)
    const along=skirt?max(.274,min(3.68,abs(v)*mix(.413,.211,carry)+mix(.231,.273,carry))):0
    const cross=skirt?(p.x-x)*cos(w)-(p.z-z)*sin(w):0
    const pick=skirt?side*max(.129,margin-side*cross):0
    // A forward fall has to travel past the planted knee. A backward
    // one sits just behind the last heel. Leave room for a short catch
    // step without turning a standing reaction into a long skid.
    const reach=(cos(body-incoming)>0?.717:.487)+.137*r.variation
    const stride=skirt?along:a.defeated?vehicle?.94+.251*r.variation:reach*a.mesh.scale.y:.234
    const vx=dx*stride+(skirt?pick*cos(w):0),vz=dz*stride-(skirt?pick*sin(w):0)
    const base=atan2(vx,vz),length=Math.hypot(vx,vz)
    const narrow=!vehicle&&a.defeated&&!site(p.x,p.z,.372)
    r.clearance=narrow&&!site(p.x,p.z,.207)?.059:.207
    const blocked=!vehicle&&a.defeated&&!site(p.x+dx*.47,p.z+dz*.47,.275)
    r.awayX=r.awayZ=0
    if(blocked&&narrow){
      // A shoulder already at a jamb recoils into free space before
      // rotating. Estimate the open side from the local walkable arc.
      let ax=0,az=0
      for(let i=0;i<16;i++){
        const u=sin(i*PI/8),v=cos(i*PI/8)
        if(site(p.x+u*.33,p.z+v*.33,.154)){ax+=u;az+=v}
      }
      const d=Math.hypot(ax,az)
      if(d>1&&site(p.x+ax*.291/d,p.z+az*.291/d,.199)){
        r.awayX=ax*.298/d
        r.awayZ=az*.298/d
      }
    }
    let best=-Infinity,tx=p.x,tz=p.z,bearing=incoming
    const lengths=[length,max(.34,length*.56),.079]
    for(const k of skirt?sides:directions){
      const yaw=base+k*PI*(skirt?.125:.25)
      for(const d of lengths){
        const px=p.x+sin(yaw)*d,pz=p.z+cos(yaw)*d
        if(!a.defeated&&r.route?.underpass&&!r.route.line.footway(px,pz))continue
        if(!site(px,pz,.255)||!space(a,px,pz,p))continue
        if(!clear(px,pz,.293,vehicle))continue
        let free=true
        for(let along=.247;along<d;along+=.242){
          const u=p.x+sin(yaw)*along,v=p.z+cos(yaw)*along
          if(!site(u,v,.209)||!clear(u,v,.194,vehicle)){free=false;break}
        }
        if(!free)continue
        for(const bias of blocked?atWall:onStreet){
          const direction=incoming+bias
          let score=2*cos(yaw-base)-.46*abs(length-d)-.677*abs(bias)
          if(blocked){
            // At a shop window turn into the free strip along the wall,
            // allowing the arm and shoulder to clear before the knees go.
            const facing=direction+(cos(body-direction)>0?0:PI)
            const aim=angle(body,facing,.51)
            const mx=mix(p.x,px,.44),mz=mix(p.z,pz,.44)
            if(!site(mx+.44*sin(aim),mz+.44*cos(aim),.235))score-=1.84
            if(!site(px+sin(direction)*.788,pz+cos(direction)*.788,.283))score-=1.781
          }
          if(skirt){
            // At low speed first clear the toe cap, then take a step to
            // the side. Favour a forward escape if a wall cuts off one side.
            score-=2.178*max(0,along*.73-(px-p.x)*dx-(pz-p.z)*dz)
            const local=(px-x)*cos(w)-(pz-z)*sin(w)
            score-=max(0,margin+.041-side*local)*5.74
          }
          if(score<=best)continue
          for(const t of alongBody){
            const ex=px+sin(direction)*t,ez=pz+cos(direction)*t
            if(!site(ex,ez,.193)||!clear(ex,ez,.223,vehicle))score-=4.9
            if(!space(a,ex,ez,null))score-=1.83
            // A crosswise fall on the stairs keeps the whole torso
            // supported by adjacent treads, away from the drop to the hall.
            score-=abs(floor(ex,.12,ez)-floor(px,.12,pz))*(station?8.17:1.61)
          }
          if(a.defeated&&score>best){
            const u=sin(direction+r.side*.033),v=cos(direction+r.side*.033)
            const forward=cos(body-direction)>0
            // Before a forward brace, each hand sweeps past the knee
            // of a companion who may still be turning out of the way.
            if(forward&&!vehicle){
              const yaw=angle(body,direction,.728)
              const ax=mix(p.x,px,.447)+sin(yaw)*.502*a.mesh.scale.z
              const az=mix(p.z,pz,.447)+cos(yaw)*.502*a.mesh.scale.z
              const x=cos(yaw)*.359*a.mesh.scale.x,z=sin(yaw)*.359*a.mesh.scale.x
              if(!space(a,ax+x,az-z,null)||!space(a,ax-x,az+z,null))score-=2.14
            }
            // Occupy the swept elbow and palm, not just a line between
            // the ankles and the head. Prefer turning off a kerb edge.
            for(let side=-1;side<=1;side+=2){
              const across=side*(forward?.452:.552)*a.mesh.scale.x
              const toward=(forward?.563:.328)*a.mesh.scale.z
              const ex=px+u*toward+v*across,ez=pz+v*toward-u*across
              if(!site(ex,ez,.125)||!clear(ex,ez,.123,vehicle))score-=2.71
              if(!space(a,ex,ez,null))score-=.74
              score-=abs(floor(ex,.12,ez)-floor(px,.12,pz))*1.23
              // The near shoe can turn into a jamb while the centreline
              // remains free. Test its sweep on both sides of the hips.
              const extent=side*(forward?.245:.289)*a.mesh.scale.x
              const behind=(forward?.834:.756)*a.mesh.scale.z
              const fx=px-u*behind+v*extent,fz=pz-v*behind-u*extent
              if(!site(fx,fz,.149)||!clear(fx,fz,.132,vehicle))score-=3.32
            }
          }
          if(score>best){best=score;tx=px;tz=pz;bearing=direction}
        }
      }
      if(best>1.899)break
    }
    r.front=cos(body-bearing)>0
    r.blocked=blocked
    r.yaw=bearing+(r.front?0:PI)+r.side*.033
    r.tx=tx;r.tz=tz
    r.sx=p.x;r.sz=p.z
    r.facing=body
    r.cap=skirt?Math.sign((p.x-x)*sin(w)+(p.z-z)*cos(w)):0
    const route=Math.hypot(tx-p.x,tz-p.z)
    const speed=Math.hypot(v*.73,2.419)
    r.glide=skirt?clamp(.826*r.duration*speed/max(.21,route),1.174,mix(1.224,2.42,carry)):1.92
    r.lift=vehicle ? .433*carry : 0
    r.pressure=r.time=0
    r.limit=max(3.792,abs(v)+1.541)
  }
  function flight(r,dt){
    const a=r.actor,p=a.position
    const t=r.age/r.duration,s=clamp(t/.826)
    const planted=!r.vehicle&&a.defeated
    const f=planted?smooth(t/(r.front?.857:.711)):1-(1-s)**r.glide
    if(t<1){
      let x=mix(r.sx,r.tx,f),z=mix(r.sz,r.tz,f)
      if(r.awayX||r.awayZ){
        const turn=smooth(t/.237)*(1-smooth((t-.281)/.376))
        x+=r.awayX*turn;z+=r.awayZ*turn
      }
      if(r.cap&&t<.826){
        // A side path around a bollard may finish behind the initial
        // contact. Follow the moving wing until clear, then settle onto
        // that path. Do not sweep a foot backwards through the car.
        const c=r.vehicle,ax=sin(c.yaw),az=cos(c.yaw)
        const u=x-c.position.x,v=z-c.position.z
        const across=abs(u*az-v*ax)
        const push=(c.bus?3.757:2.551)-r.cap*(u*ax+v*az)
        const width=c.bus?1.216:.973
        // Release that support over several steps, so a shoulder does
        // not spring backwards at the instant a wing slides past.
        const contact=clamp(push,0,.904)*smooth((width+.441-across)/.625)
        r.pressure=max(contact,r.pressure-(t-r.time)*3.27)
        r.time=t
        if(r.pressure>.001){
          const pressure=r.cap*r.pressure*smooth((.826-t)/.159)
          const ex=x+ax*pressure,ez=z+az*pressure
          if(site(ex,ez,.209)&&clear(ex,ez,.205,c)){x=ex;z=ez}
        }
      }
      if(r.cap){
        const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
        const reach=r.limit*dt
        if(d>reach){
          x=p.x+dx*reach/d;z=p.z+dz*reach/d
        }
      }
      const width=mix(r.clearance,.207,smooth(f/.379))
      if(site(x,z,width)&&clear(x,z,.201,r.vehicle)) {
        p.set(x,floor(x,.12,z),z)
      }
      a.mesh.rotation.y=angle(r.facing,r.yaw,planted?smooth((t-.059)/(r.blocked?.438:.577)):smooth(t/.674))
    }
    r.loft=0
    if(r.vehicle&&t<1.51){
      // A short brush folds the legs. A faster contact can carry the hip
      // above a wing, but only until the body has passed its far shoulder.
      const d=gap(p.x,p.z,r.vehicle)
      if(d<.321&&t<.81)r.loft=smooth((.321-d)/.321)*smooth(t/.177)*smooth((.81-t)/.229)*r.lift
    }
  }

  // A witness can accelerate along a clear path, but should not sprint
  // out of a shop, across a car bonnet or through a companion.
  function possible(a,p,x,z) {
    // A sheltered doorway can be narrower at the original resting spot.
    const h=a.warning?.alcove
    const radius=h?min(.242,.142+distance(x,z,h)*.651):.242
    if(a.promenade?.underpass&&!a.promenade.line.footway(x,z))return false
    if(!site(x,z,radius)||!space(a,x,z,p)||!clear(x,z,.341))return false
    return p.y<.076||floor(x,.12,z)>.085
  }
  function plan(r,returning){
    const a=r.actor,p=a.position
    const path=r.cross
    let tx=p.x-r.alarmX,tz=p.z-r.alarmZ
    if(returning){
      tx=r.tx-p.x;tz=r.tz-p.z
    }else if(path?.travel&&p.y<.086){
      tx=clamp(path.x-p.x,-.391,.391);tz=path.dir
    }else if(!station&&p.y<.086){
      // Released passengers leave a stopped vehicle toward the nearest
      // pavement. If the near door faces traffic, go around the wing.
      const x=48*Math.round(p.x/48),z=48*Math.round(p.z/48)
      tx=clamp(x-p.x,-16,16)+p.x-x
      tz=clamp(z-p.z,-16,16)+p.z-z
      tx=-tx;tz=-tz
    }
    const heading=atan2(tx,tz)
    const previous=r.heading??heading
    const reach=returning?min(.873,Math.hypot(tx,tz)):1.39
    let result=-Infinity,direction=heading,maxSpeed=0
    for(const k of sides){
      const yaw=heading+k*PI/8,u=sin(yaw),v=cos(yaw)
      let length=0
      for(let i=.103;i<reach+.31;i+=.307){
        const d=min(i,reach)
        if(!possible(a,p,p.x+d*u,p.z+d*v))break
        length=d
        if(d===reach)break
      }
      if(length===0)continue
      const gain=cos(yaw-heading)
      if(returning&&gain<-.404)continue
      const score=(returning?2.91:1.12)*gain+length*.934+
        cos(yaw-previous)*(returning?.19:.68)+.061*sin(yaw*a.seed)
      if(score>result){
        result=score;direction=yaw
        maxSpeed=returning?min(1.53,length*5.62):min(r.pace,length*3.54)
      }
      if(!k&&length>=reach&&(returning||cos(heading-previous)>.95))break
    }
    r.heading=direction;r.desired=maxSpeed
    r.think=.14+.026*sin(r.actor.seed*4.61)
  }
  function move(r,dt,returning){
    const a=r.actor,p=a.position,bearing=a.mesh.rotation.y
    r.think-=dt
    if(r.think<=0)plan(r,returning)
    const offset=turn(bearing,r.heading)
    const yaw=bearing+clamp(offset,-dt*5.93,dt*5.93)
    a.mesh.rotation.y=yaw
    // Decelerate over the last few strides before looking back. Someone
    // still on the rails keeps running until they reach the pavement.
    const ease=returning||!station&&p.y<.076?1:smooth((r.run-r.age)/.67)
    const cap=r.desired*ease*smooth((1.983-abs(offset))/1.42)
    r.speed=mix(r.speed,cap,damp(cap>r.speed?5.73:11.04,dt))
    const d=returning?min(Math.hypot(r.tx-p.x,r.tz-p.z),dt*r.speed):dt*r.speed
    const x=p.x+sin(yaw)*d,z=p.z+cos(yaw)*d
    if(d>.00001&&possible(a,p,x,z)){
      p.set(x,floor(x,.12,z),z)
      a.speed=d/dt
    }else{
      if(d>.001){r.think=0;r.speed*=.385}
      a.speed=0
    }
    if(!returning&&r.trail){
      const trace=r.trail,n=trace.length
      if(!n||(p.x-trace[n-2])**2+(p.z-trace[n-1])**2>.205)trace.push(p.x,p.z)
    }
  }
  const available=(x,z,r)=>site(x,z,r)&&clear(x,z,r)
  return {step,landing,flight,move,available,possible}
}
