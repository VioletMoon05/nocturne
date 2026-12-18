import { angle, damp, max, min, smooth } from './form.js'
import { art } from '../render/atelier.js'
import { pair } from './social.js'
import { reach } from './reach.js'
import { gap } from './fleet.js'
import { createLookout } from './lookout.js'
import { crowdEvents } from './crowdEvents.js'
import { stripes } from './crowdPaths.js'
import { sideStreets } from './sideStreets.js'
import { residents } from './residents.js'
import { commuters } from './platform.js'
import { inTerminal } from '../city/terminalPlan.js'

const PI=Math.PI, HALF=PI*.5
// Keep a little over half a metre behind the kerb. The waiting line
// clears the walking lane at the door of the hotel and both tram rails.
const north=16.464,south=31.536
const pairs=[
  [-8.92,14.12,.66,'gent',3],[-8.18,14.92,-2.28,'gown',1],
  [3.914,14.04,1.18,'gent',1],[4.781,14.411,-1.837,'gown',4],
  [8.438,14.013,2.928,'walker',2],
  [-4.62,34.12,2.39,'walker',0],[-3.878,33.58,-.639,'flapper',3],
  [10.56,33.57,1.24,'gown',2],[11.454,33.84,-1.832,'gent',0],
  [15.79,34.84,.61,'walker',1],[16.27,35.67,-2.37,'walker',3],
  [-53.5,9.3,.73,'gent',3],[-52.67,10.16,-2.426,'gown',2],[-44,6.5,-1.366,'gent',1],
  [0,4.03,0,'concierge',1],[0,44.7,PI,'waitress',3],[51,44.35,PI,'usher',3],
  [48.669,6.144,-1.989,'barber',2],[7,9.34,1.412,'gown',1],[7.93,9.48,-1.732,'gent',4]
]

// Staff look up when a guest comes through the doors. A returning guest
// must actually leave the room before another greeting starts.
function reception(a) {
  const usher=a.style.role==='usher'
  let ready=true,elapsed=10,attention=0,yaw=0
  a.afterPose=(actor,time)=>{
    if(attention<.001)return
    const {bones,rig}=actor
    const head=bones[rig.head],chest=bones[rig.chest]
    const bow=attention*smooth(1-Math.abs(elapsed-.68)/.49)
    const offer=attention*smooth((elapsed-.51)/.69)*smooth((2.92-elapsed)/.88)
    chest.rotation.y+=yaw*.24*attention
    chest.rotation.x+=bow*.128
    head.rotation.y+=attention*(yaw*.68-head.rotation.y)
    head.rotation.x+=attention*(.018-head.rotation.x)+bow*.171
    if(usher&&offer>0){
      // The eastern stalls door lies on the usher's left.
      reach(actor,-1,[-.594,1.216+.041*Math.sin(4*time),.241],
        [-.472,-1,-.29],[-1.48,-1.163,.32],offer,.143)
    }
  }
  return (dt,player,car)=>{
    const x=player.x-a.position.x,z=player.z-a.position.z
    const d=x*x+z*z
    const turn=angle(a.mesh.rotation.y,Math.atan2(x,z),1)-a.mesh.rotation.y
    const near=!car&&Math.abs(player.y-a.position.y)<1.13&&d<40&&Math.abs(turn)<1.52
    if(near&&d<25&&ready){ready=false;elapsed=0}
    else elapsed+=dt
    if(d>64||player.y>3)ready=true
    attention+=((near?smooth((40-d)/15):0)-attention)*damp(5,dt)
    if(near)yaw+=(turn-yaw)*damp(7,dt)
  }
}

// Keep a stable company of actors near the avenue. In the wider city a small
// reusable cast takes the footpaths of neighbouring blocks as the player moves.
export function createPromenade(cast,city,traffic,fleet) {
  const fixed=[],paths=[]
  const hero=cast.actors?.find(a=>a.style.role==='hero')
  let id=0
  for(const [x,z,yaw,role,variant] of pairs) {
    const size=({concierge:1.049,barber:1.035,waitress:.97,usher:.994})[role]??.921+.019*(id%7)
    id++
    const social=art&&[1,2,8,9,12,13,19,20].includes(id)
    const actor=cast.add({street:true,social,role,variant,hat:role==='usher'||role==='walker'||role==='gent'&&variant%2===1,
      size,build:1.014+.044*(id%4),overcoat:role==='walker'},x,.12,z,yaw)
    fixed.push(actor)
  }
  if(art) {
    pair(fixed[0],fixed[1],1)
    pair(fixed[7],fixed[8],-1)
    pair(fixed[12],fixed[11],1)
    pair(fixed[19],fixed[18],-1)
  }
  const hosts=art?fixed.filter(a=>['concierge','waitress','usher'].includes(a.style.role)).map(reception):[]
  function pedestrian(n) {
    const woman=n%5===1||n%5===4
    const actor=cast.add({street:true,
      role:woman?'flapper':'walker',variant:(n*3+Math.floor(n/4))%6,hat:!woman&&n%6!==0,
      blonde:woman&&n%4===0,overcoat:!woman&&n%3!==0,seed:1.32*n,
      size:(woman?.89:.939)+.017*((n*3)%7),build:.93+.046*(n%5)
    },0,.12,0,0)
    actor.active=false
    return actor
  }
  // Wait at the edge of the pavement until there is time to clear both
  // tram tracks, then reserve a gap between cabs in the middle lane.
  // A second traveller starts only after the previous wave has dispersed.
  id+=19
  for(const [x,t,speed] of [[-13.68,.81,1.361],[3.88,.46,1.314],[13.729,1.519,1.492],[34.74,.716,1.324],[43.83,1.26,1.381]]) {
    const dir=t>=1?-1:1
    paths.push({x,homeX:x,dir,speed,z:dir>0?north:south,actor:pedestrian(++id),travel:false,
      pause:1.41+((t+.57)%1)*6.012,turn:0,permit:0,since:0,seed:t*7.02,age:0})
  }
  const watch=createLookout(city,fleet)
  const neighbours=fixed.slice(0,pairs.length)
  const walks=sideStreets(cast,city,fixed,paths,watch,traffic)
  const platform=commuters(cast,city,neighbours)
  for(const a of fixed.slice(pairs.length))if(a.passingRoomSq)neighbours.push(a)
  watch.bind(fixed,paths,walks)
  const events=crowdEvents(cast.house,city,traffic,fleet,neighbours,paths,walks,fixed,watch)
  let wave=0,playerY=.12
  // Patrons already have seat collisions supplied by the architecture.
  const sit=(x,z,yaw,role,variant,seat,other={})=>{
    cast.add({street:true,role,variant,seat,hat:false,...other},x,.12,z,yaw)
  }
  sit(48,5.879,PI,'customer',3,.757)
  sit(-3.486,37.321,-HALF,'reader',2,.482)
  sit(7.864,37.321,HALF,'supper',3,.482,{glass:true})
  sit(9.773,37.321,-HALF,'supper',1,.482)
  sit(3.852,41.671,.082,'supper',2,.778)
  for(const [x,row] of [[-3.103,0],[2.131,1],[3.103,1],[-2.131,2],[-7.69,3],[6.746,2]]) {
    sit(48+x,51.174+row*1.456,-.057*x,'cinemagoer',row,.529,{detail:false})
  }
  residents(cast,city,walks)
  function room(q) {
    for(const t of traffic.trams.cars) {
      const side=(t.position.z-q.z)*q.dir
      if(side< -1.69)continue
      const ahead=(q.x-t.position.x)*t.dir
      const seconds=(side+1.789)/q.speed+.428
      if(ahead> -6.358&&ahead<6.157+7.57*max(0,seconds-t.wait))return false
    }
    return true
  }
  function reserve(q,x=q.x,delay=0) {
    const t=((24-q.z)*q.dir+1.684)/q.speed+.24+delay
    if(t<=0)return true
    if(traffic.requestWalk){
      if(!traffic.requestWalk(x,t))return false
      q.permit=t
    }else if(traffic.cars) {
      for(const c of traffic.cars){
        const dx=x-c.position.x
        if(c.service&&dx> -3&&dx<3.31+t*8.56)return false
      }
    }
    return true
  }
  // The crossing is a strip of road, not a single reserved point.
  // Keep looking beyond both rails, so a fallen person or an abandoned
  // motor on the opposite kerb doesn't strand every later traveller.
  function blocked(q,x){
    const b=walks.barriers
    for(let i=0;i<b.length;i+=2){
      if(Math.abs(x-b[i])<.692&&Math.abs(b[i+1]-24)<8.115&&(b[i+1]-q.z)*q.dir>-.642)return true
    }
    for(const z of [18.248,29.752]){
      if((z-q.z)*q.dir> -1.167&&!fleet.clear(x,z,.394))return true
    }
    for(let d=0;d<=15;d+=1.5){
      const z=north+d
      if((z-q.z)*q.dir>-.6&&!watch.stationary(x,z,.587))return true
    }
    return false
  }
  function anotherStripe(q,dt,player,car){
    const a=q.actor,p=a.position,z=q.z
    q.check=max(0,(q.check||0)-dt)
    if(q.shift==null){
      if(q.check)return q.hold
      q.hold=false
      q.check=.204
      if(!blocked(q,q.x))return false
      for(const offset of stripes){
        const x=q.homeX+offset
        if(Math.abs(q.x-x)<.3||blocked(q,x))continue
        if(!city.canWalk(x,.12,north,.26)||!city.canWalk(x,.12,south,.26)||
           city.floor(x,.12,north)<.07||city.floor(x,.12,south)<.07)continue
        const n=Math.ceil(Math.abs(x-p.x)/.247)
        let free=true
        for(let i=1;i<=n;i++){
          const u=p.x+(x-p.x)*i/n
          if(!city.canWalk(u,.12,z,.236)||!fleet.clear(u,z,.373)||!traffic.clear(u,z,.387)||
            !walks.clear(u,z,.292)||(!car&&player.y<2&&(u-player.x)**2+(z-player.z)**2<.47)||
            events.occupied(u,z,.265)&&!events.occupied(p.x,z,.265)){free=false;break}
        }
        if(!free||q.travel&&!reserve(q,x,.31+Math.abs(x-p.x)/1.2))continue
        q.shift=x
        break
      }
      if(q.shift==null){a.speed=0;q.hold=true;return true}
    }
    const dx=q.shift-p.x,side=Math.sign(dx)
    a.mesh.rotation.y=angle(a.mesh.rotation.y,side*HALF,damp(9.7,dt))
    const step=min(Math.abs(dx),1.21*dt)
    const x=p.x+side*step
    if(!walks.clear(x,z,.275)||!traffic.clear(x,z,.36)||!fleet.clear(x,z,.348)||
      !car&&player.y<2&&(x-player.x)**2+(z-player.z)**2<.4){
      q.shift=null;q.check=a.speed=0;return true
    }
    a.speed=step/dt
    q.x=x
    p.set(x,city.floor(x,.12,z),z)
    if(step===Math.abs(dx)){q.shift=null;q.check=0}
    return true
  }
  // Keep the reserved crossing centred on q.x. When someone approaches
  // head-on, pass shoulder to shoulder on that same strip. Hold the chosen
  // side until clear, including when the player has stopped between rails.
  function pass(q,dt,player,car,pace) {
    const drift=q.actor.position.x-q.x
    let shoulder=0
    if(!car&&player.y<2&&Math.abs(player.x-q.x)<2.54){
      const forward=q.dir*(player.z-q.z),rate=pace-q.dir*walks.vz
      const meet=forward/max(pace,rate)
      if(forward>-.77&&meet<.834){
        const across=player.x-q.x+walks.vx*max(0,meet)
        // In the centre lane, a waiting eastbound cab may leave less
        // than a step on the west side. Check ahead before committing.
        const taxi=Math.abs(q.z+q.dir*pace*meet-24)<1.946&&!traffic.clear(q.x-.804,24,.37)
        const sign=Math.abs(drift)>.137?Math.sign(drift):across<(taxi?.475:-.06)?1:-1
        const margin=sign*across
        if(margin<1.185&&margin>-.796)shoulder=sign*min(1.114,.796+margin)*
          smooth((.834-meet)/.419)*smooth((forward+.77)/.51)
      }
    }
    return q.x+max(drift-1.562*dt,min(drift+1.562*dt,shoulder))
  }
  function animate(q,dt,player,car,eye) {
    const actor=q.actor,x=q.x,z=q.z
    if(actor.distress){q.shift=null;q.check=0;return}
    if(!q.travel&&(x-eye.x)**2+(z-eye.z)**2>59**2){actor.active=false;q.shift=null;q.check=0;q.x=q.homeX;return}
    q.age+=dt
    q.since+=dt
    q.permit=max(0,q.permit-dt)
    const active=actor.active
    const face=q.dir===1?0:PI
    actor.active=true
    if(!q.travel){
      q.pause=max(0,q.pause-dt)
      q.turn=max(0,q.turn-dt)
      const look=.444*Math.sin(q.age*1.629+q.seed)*min(1,q.pause+.417)
      const angleTo=face-PI*smooth(q.turn/1.14)+look*.41
      if(!active)actor.position.set(x,city.floor(x,.12,z),z)
      if(watch.stand(actor,x,z,angleTo,dt))return
      if(anotherStripe(q,dt,player,car))return
      actor.mesh.rotation.y=active?angle(actor.mesh.rotation.y,angleTo,damp(6.18,dt)):angleTo
      actor.look=look
      actor.speed=0
      actor.position.set(x,city.floor(x,.12,z),z)
      if(q.pause>0||wave>0||q.turn>0||eye.y>24||(x-eye.x)**2+(z-eye.z)**2>47**2)return
      if(!car&&player.y<2&&Math.abs(x-player.x)<1.07&&Math.abs(player.z-24)<7.98)return
      if(!watch.opening(q)||!room(q)||!reserve(q))return
      q.travel=true
      q.since=0
      wave=8.573+1.04*Math.sin(q.age*.419)
    }else if(anotherStripe(q,dt,player,car))return
    watch.crossing(q,dt)
    const pace=q.speed+(actor.warning?.loom||0)*1.58
    let next=z+q.dir*pace*dt
    const ox=actor.position.x
    let px=pass(q,dt,player,car,pace)
    if(px!==x||ox!==x){
      if(!city.canWalk(px,.12,next,.24)||!walks.clear(px,next,.33)||
        !traffic.clear(px,next,.384)||!fleet.clear(px,next,.354))px=ox
    }
    if(!car&&player.y<2){
      const foot=(px-player.x)**2+(next-player.z)**2
      if(foot<.396&&foot<(ox-player.x)**2+(z-player.z)**2){
        next=z
        if(Math.abs(px-player.x)<=Math.abs(ox-player.x))px=ox
      }
    }
    if((px===ox&&next===z)||(car&&gap(px,next,car)<.794&&gap(px,next,car)<=gap(ox,z,car))||
      !traffic.clear(px,next,.338)||!fleet.clear(px,next,.321)) {
      actor.speed=0
      if(q.permit<((24-z)*q.dir+1.62)/q.speed+.09)reserve(q)
      return
    }
    const bearing=ox===px?face:Math.atan2(px-ox,q.dir*max(.78*dt,Math.abs(next-z)))
    actor.mesh.rotation.y=angle(actor.mesh.rotation.y,bearing,damp(9,dt))
    actor.look*=1-damp(5.2,dt)
    q.z=max(north,min(south,next))
    actor.position.set(px,city.floor(px,.12,q.z),q.z)
    actor.speed=px===ox?pace:Math.hypot(px-ox,next-z)/dt
    actor.ground=city.floor
    if(q.z!==next){
      q.dir=-q.dir
      q.travel=false
      q.pause=5.921+2.931*(.5+.5*Math.sin(q.seed+q.age))
      q.turn=1.421
      q.permit=0
    }
  }
  function update(dt,eye,player,car,transfer) {
    playerY=player.y
    walks.downFocus=!car&&playerY<1.34&&playerY>= -1.1&&hero?.collapse>.45?hero.collapseFocus:null
    for(const greet of hosts)greet(dt,player,car)
    events.advance(dt,eye,player,car,transfer)
    platform?.(dt,eye,player,clear)
    watch.start(dt,eye,player,car,transfer)
    if(wave>0&&wave<=dt)paths.sort((a,b)=>b.since-a.since)
    wave=max(0,wave-dt)
    if(eye.y>51){
      for(const q of paths){
        q.actor.active=false
        q.travel=false
        q.z=q.dir>0?north:south
        q.permit=0
      }
    }else for(const q of paths)animate(q,dt,player,car,eye)
    walks.update(dt,eye,player,car,transfer)
    events.collect(eye)
  }
  function clear(x,z,r=.26,except,y=except?.position.y??playerY) {
    const level=inTerminal(x,y,z)?y:.12
    if(events.occupied(x,z,r,except,level))return false
    if(level< -1.1)return true
    for(const a of fixed) if(a!==except&&!a.down&&(x-a.position.x)**2+(z-a.position.z)**2<(r+.214)**2)return false
    for(const q of paths) {
      const a=q.actor
      if(a!==except&&a.active&&!a.down&&(x-a.position.x)**2+(z-a.position.z)**2<(r+.198)**2)return false
    }
    return walks.clear(x,z,r)
  }
  // Emergency footprint and door exit test. Walking collisions keep
  // their original radii, including the slightly slimmer crossing actors.
  function byFoot(x,z,r) {
    if(events.occupied(x,z,r))return true
    const limit=(r+.233)**2
    for(const a of fixed)if(!a.down&&(x-a.position.x)**2+(z-a.position.z)**2<limit)return true
    for(const {actor:a} of paths)if(a.active&&!a.down&&(x-a.position.x)**2+(z-a.position.z)**2<limit)return true
    return !walks.clear(x,z,r+.041)
  }
  const {targets,officers,recoverOfficer,hit,panic,strike,releaseDriver,placeFallenDriver,forgetDriver,footing,reset}=events
  return {update,clear,byFoot,walks,fixed,paths,targets,officers,recoverOfficer,hit,panic,strike,releaseDriver,placeFallenDriver,forgetDriver,footing,reset}
}
