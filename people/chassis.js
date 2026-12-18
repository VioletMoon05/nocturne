import { abs, clamp, cos, max, min, sin } from './form.js'
import { settleBody } from './coachSprings.js'
import { wheelRadius } from './coach.js'

// Discs capture the individual wings and rounded metal bumpers against
// the city's signed distances, including lamp posts and staircase rails.
const hull=[
  [0,1.522,.974],[0,-1.522,.974],[0,0,.889],[0,.766,.908],[0,-.766,.908],
  [.659,2.233,.212],[-.659,2.233,.212],[.662,-2.238,.227],[-.662,-2.238,.227]
]

// Two cars use the same rounded rectangles in either order. Each shape
// consists of a smaller box plus the radius of its rounded edge.
const width=.754,length=2.242,edge=.224
export const coachReach=(across,along)=>edge+width*abs(across)+length*abs(along)
function pair(out,x,z,fx,fz,other,kind,time) {
  const bus=kind==='bus',tram=kind==='tram',moving=kind!=='parked'
  const p=other.position
  const back=moving&&other.travel?1-time:0
  const dx=x-p.x+(back?other.travel.x*back:0)
  const dz=z-p.z+(back?other.travel.z*back:0)
  const limit=tram?8.34:bus?6.69:5.39
  if(abs(dx)>limit||abs(dz)>limit)return
  const yaw=tram?Math.PI*.5:other.yaw-(back?other.travel.turn*back:0)
  const a=tram?1:sin(yaw),b=tram?0:cos(yaw)
  const w=tram?1.002:bus?.966:width
  const l=tram?5.24:bus?3.42:length
  const r=tram?.13:bus?.25:edge
  const s=abs(fx*b-fz*a),c=abs(fx*a+fz*b)
  const u=fz*dx-fx*dz,v=fx*dx+fz*dz
  const h=b*dx-a*dz,t=a*dx+b*dz
  const side=abs(u)-width-c*w-s*l, end=abs(v)-length-s*w-c*l
  const flank=abs(h)-w-c*width-s*length, nose=abs(t)-l-s*width-c*length
  const d=max(side,end,flank,nose)
  if(d>=out.distance+edge+r)return
  let nx,nz,extent
  if(d===side){nx=fz;nz=-fx;extent=width}
  else if(d===end){nx=fx;nz=fz;extent=length}
  else if(d===flank){nx=b;nz=-a;extent=c*width+s*length}
  else {nx=a;nz=b;extent=s*width+c*length}
  if(nx*dx+nz*dz<0){nx=-nx;nz=-nz}

  // Project the opposing features onto the common tangent. Use the
  // centre of the overlap for two flat faces. A corner picks out a
  // single lever arm instead of arbitrarily favouring the first bumper.
  const ra=nx*fz-nz*fx,fa=nx*fx+nz*fz,rb=nx*b-nz*a,fb=nx*a+nz*b
  const sa=abs(ra)<1e-6,ea=abs(fa)<1e-6,sb=abs(rb)<1e-6,eb=abs(fb)<1e-6
  const pa=(sa?0:-Math.sign(ra)*width*fa)+(ea?0:Math.sign(fa)*length*ra)
  const pb=nz*-dx+nx*dz+(sb?0:Math.sign(rb)*w*fb)-(eb?0:Math.sign(fb)*l*rb)
  const wa=sa?width:ea?length:0,wb=sb?w:eb?l:0
  const lo=max(pa-wa,pb-wb),hi=min(pa+wa,pb+wb)
  let at=(lo+hi)*.5,depth=d-edge-r
  if(lo>hi&&d>0) {
    const across=(lo-hi)*Math.sign(pa-pb)
    const mag=Math.hypot(d,across)
    depth=mag-edge-r
    if(depth>=out.distance)return
    const tx=nx,tz=nz
    nx=(tx*d+tz*across)/mag
    nz=(tz*d-tx*across)/mag
    at+=across*.5
    out.x=x-tx*extent+tz*at-nx*edge
    out.z=z-tz*extent-tx*at-nz*edge
  }else{
    out.x=x-nx*(extent+edge)+nz*at
    out.z=z-nz*(extent+edge)-nx*at
  }
  out.distance=depth
  out.nx=nx;out.nz=nz
  out.kind=kind;out.other=other
  out.cx=x-dx;out.cz=z-dz;out.yaw=yaw
}

export function makeChassis(city,parked) {
  const q={},hit={}
  const road=city?.roadSurface||(()=>0)
  function contact(car,x,z,yaw,traffic,out=hit,time=1) {
    const fx=sin(yaw),fz=cos(yaw)
    out.distance=2
    out.kind=out.other=null
    for(let i=0;i<hull.length;i++) {
      const [h,t,r]=hull[i]
      const a=x+fz*h+fx*t,b=z-fx*h+fz*t
      const d=city.driveRoom?city.driveRoom(a,b,q)-r:city.canDrive(a,b,r)?2:-.02
      if(d>=out.distance)continue
      const nx=city.driveRoom?q.nx:-fx,nz=city.driveRoom?q.nz:-fz
      out.nx=nx;out.nz=nz
      out.x=a-nx*r;out.z=b-nz*r
      out.kind=city.driveRoom?q.kind:'wall'
      out.distance=d
    }
    for(const other of parked)if(other!==car)pair(out,x,z,fx,fz,other,'parked',1)
    if(traffic) {
      for(const other of traffic.cars??[])pair(out,x,z,fx,fz,other,other.bus?'bus':'traffic',time)
      for(const other of traffic.trams?.cars??[])pair(out,x,z,fx,fz,other,'tram',time)
      if(!traffic.cars&&traffic.clear&&!traffic.clear(x,z,.99)&&out.distance>-.02){
        out.nx=-fx;out.nz=-fz
        out.x=x+fx*.99;out.z=z+fz*.99
        out.kind='traffic';out.other=null;out.distance=-.02
      }
    }
    return out.distance
  }
  function settle(car,dt,brake=0,instant=false,cue=null) {
    const p=car.position,a=sin(car.yaw),b=cos(car.yaw)
    let height=0,right=0,front=0,impact=0,side=0
    for(const wheel of car.wheels) {
      const h=road(p.x+wheel.s*.811*b+wheel.h*a,p.z-wheel.s*.811*a+wheel.h*b)
      height+=h*.25
      right+=h*wheel.s
      front+=h*Math.sign(wheel.h)
      const delta=abs(h-(wheel.road??h))
      if(delta>impact){impact=delta;side=wheel.s}
      wheel.road=h
    }
    const change=height-car.ride
    if(!instant&&impact>max(.005,dt*.51)&&abs(car.speed)>1.4){
      if(!car.rumble&&cue){cue('kerb');car.rumble=.237}
    }
    car.ride=height
    p.y=height
    for(const w of car.wheels)w.axle.position.y=wheelRadius+w.road-height
    const inclination=-front/6.126,bank=right/3.244
    if(car.contact)car.contact.rotation.set(inclination,0,bank)
    // Weight transfers while braking or cornering, then rocks back on
    // the springs. The road holds the wheels independently of the body.
    const pitch=clamp(brake*.099,-.028,.046)+inclination-car.recoil*.095
    const roll=clamp((car.lateral||0)*.0052,-.063,.063)+bank+car.sway*.093
    settleBody(car,dt,instant,pitch,roll,change,impact,side)
    car.shock*=Math.exp(-dt*5.1)
    car.recoil*=Math.exp(-dt*9.7)
    car.sway*=Math.exp(-dt*8.3)
    car.rumble=max(0,car.rumble-dt)
    if(car.impact)car.impact.clock+=dt
  }
  return {contact,settle,strike:city?.strike,restoreStreet:city?.restoreStreet}
}
