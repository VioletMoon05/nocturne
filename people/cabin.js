
import { smooth } from './form.js'
import { tramSeats, carSeats, busSeats } from './seating.js'
import { vehicleSight } from './vehicleSight.js'
import { cabinGlass } from './cabinGlass.js'

export function createCabins(context,traffic,fleet,models) {
  const sight=vehicleSight(traffic,fleet,models)
  const glass=cabinGlass(context)
  const reacting=new Set()
  const stopped=[]
  const panes=[]
  let voice=0
  function prepare(vehicle) {
    if(vehicle.cabin)return vehicle.cabin
    const layout=vehicle.dir!==undefined?tramSeats:vehicle.bus?busSeats:
      carSeats[vehicle.route?traffic.livery(vehicle):vehicle.variant]
    const seats=layout.map((_,id)=>({side:id%2?-1:1,guard:0,fall:0,age:0,down:false}))
    const cabin={seats,disabled:false,alert:0,age:0}
    vehicle.cabin=cabin
    reacting.add(vehicle)
    return cabin
  }
  function alert(vehicle,origin,force) {
    const parked=!vehicle.route&&vehicle.dir===undefined
    if(parked&&!vehicle.occupied&&!vehicle.fare)return
    const cabin=prepare(vehicle)
    const dx=origin.x-vehicle.position.x,dz=origin.z-vehicle.position.z
    const turn=vehicle.yaw??vehicle.dir*Math.PI*.5
    const side=dx*Math.cos(turn)-dz*Math.sin(turn)>0?1:-1
    let awake=false
    for(let i=0;i<cabin.seats.length;i++){
      const q=cabin.seats[i]
      if(q.down||q.removed||(parked&&!(i?vehicle.fare:vehicle.occupied)))continue
      awake=true
      q.side=side
    }
    // A broken pane can still scatter when the last living occupant
    // has left. It cannot speak or reset the off-camera relief clock.
    if(!awake)return
    if(!cabin.alert&&force>.86&&voice<=0&&cabin.seats.length>1){
      context.sound?.play?.('gasp',vehicle.position.x,1.62,vehicle.position.z,.67)
      voice=1.35
    }
    cabin.alert=Math.max(cabin.alert,force)
    cabin.age=0
    cabin.unseen=0
    if(vehicle.route&&!vehicle.bus)
      vehicle.fright=Math.max(vehicle.fright||0,.27+.45*force)
  }
  function hit(person,direction,point) {
    const {vehicle:c,seat:id}=person
    const cabin=prepare(c),q=cabin.seats[id]
    if(!q||q.down)return false
    if(id===0&&c.bailing?.hit(direction)){
      q.down=q.removed=true
      q.age=0
      return true
    }
    if(id===0&&c.police) {
      if(!c.occupied||!c.hitOfficer||c.hitOfficer(point,direction)===false)return false
    }else {
      alert(c,point,1)
      if(id===0){
        cabin.disabled=true
        cabin.bail=false
        c.occupied=false
        context.sound?.play?.(c.dir!==undefined?'tram':'horn',point.x,point.y,point.z,.55)
      }else if(!c.bus&&c.dir===undefined&&!c.police&&!cabin.disabled&&(c.route||c.occupied)){
        cabin.bail=true
      }
    }
    q.down=true
    q.age=0
    const turn=c.yaw??c.dir*Math.PI*.5
    q.side=direction.x*Math.cos(turn)-direction.z*Math.sin(turn)>0?-1:1
    return true
  }
  function fire(origin,dir,point) {
    panes.length=0
    sight.cast(origin,dir,origin.distanceTo(point)+.003,panes)
    panes.sort((a,b)=>a.distance-b.distance)
    for(const pane of panes){
      if(glass.breakPane(pane,dir))alert(pane.vehicle,origin,1)
    }
    // A near miss startles the people in the immediate vicinity. It
    // should not stall an entire line of traffic behind a distant shot.
    for(const group of [traffic.cars,traffic.trams.cars,fleet.cars]){
      for(const c of group) {
        const d=Math.min(c.position.distanceToSquared(point),c.position.distanceToSquared(origin))
        if(d<6.9**2)alert(c,origin,.24+.52*smooth(1-d/6.9**2))
      }
    }
  }
  function transfer(from,to) {
    glass.adopt(from,to)
    context.coachMarks?.transfer(from,to)
    if(!from.cabin)return
    to.cabin=from.cabin
    from.cabin=null
    reacting.delete(from)
    reacting.add(to)
    if(to.cabin.disabled)to.occupied=false
  }
  // A broken-down coach holds the line while the player is there. Once
  // the incident is well behind both the player and the camera, the next
  // service can take over the same slot without moving a single axle.
  function replacement(c,cabin,dt,eye,player) {
    if(!c.bus&&c.dir===undefined)return false
    if(cabin.age<51||c.boarded){cabin.unseen=0;return false}
    const p=c.position,far=p.distanceToSquared(eye)
    const e=context.camera?.matrixWorld?.elements
    const behind=e&&(p.x-eye.x)*e[8]+(p.y+1.66-eye.y)*e[9]+(p.z-eye.z)*e[10]>6.4
    const clear=far>76**2&&p.distanceToSquared(player)>76**2&&(behind||far>(c.bus?103:172)**2)
    cabin.unseen=clear?(cabin.unseen||0)+dt:0
    if(cabin.unseen<3.8)return false
    glass.retire(c)
    context.coachMarks?.retire?.(c)
    return true
  }
  function update(dt,eye,player=eye) {
    voice-=dt
    for(const c of reacting){
      const cabin=c.cabin
      if(!cabin){reacting.delete(c);continue}
      cabin.age+=dt
      let injured=false
      for(let i=0;i<cabin.seats.length;i++){
        const q=cabin.seats[i]
        q.age+=dt
        if(q.down){
          injured=true
          const t=q.age
          q.fall=smooth((t-.032)/.542)+.075*Math.sin((t-.57)*16)*smooth((t-.57)/.09)*(1-smooth((t-.65)/.4))
          q.guard*=Math.max(0,1-10*dt)
          continue
        }
        const t=cabin.age-.037*((i*7)%5)
        const wanted=cabin.alert*smooth(t/.143)*(1-smooth((t-1.15)/1.67))
        q.guard+=(wanted-q.guard)*(1-Math.exp(-dt*(wanted>q.guard?23:8)))
      }
      if(cabin.age>3.6)cabin.alert=0
      // A driverless moving car still follows its wheels while it slows.
      // Once stopped it becomes a real parked, dentable, enterable car.
      if((cabin.disabled||cabin.bail)&&c.route&&!c.bus&&c.speed<=.026)stopped.push(c)
      if(injured?replacement(c,cabin,dt,eye,player):!cabin.alert){
        c.cabin=null
        reacting.delete(c)
      }
    }
    // Adoption changes the reacting set. Defer it so a passenger doesn't
    // advance two frames on the tick their car becomes a parked vehicle.
    for(const c of stopped)fleet.adopt(c,traffic)
    stopped.length=0
    glass.update(dt,eye)
  }
  function reset(){
    for(const c of reacting)c.cabin=null
    reacting.clear()
    glass.reset()
    context.coachMarks?.reset()
    voice=0
  }
  function dispose(){reset();glass.dispose();sight.dispose()}
  return {cast:sight.cast,hit,fire,transfer,update,reset,dispose}
}
