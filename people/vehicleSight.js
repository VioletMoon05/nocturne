
import * as THREE from 'three'
import { busSeats, carSeats, tramSeats } from './seating.js'
import { rollingMount } from './coachFittings.js'

// Use the same opaque and transparent surfaces as the close render, even
// when a distant coach is drawn with simplified windows. Only inspect the
// few silhouettes intersected by a shot, never cast against the whole scene.
export function vehicleSight(traffic,fleet,models) {
  const raycaster=new THREE.Raycaster(),probe=new THREE.Mesh(undefined,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}))
  const frame=new THREE.Matrix4(),inv=new THREE.Matrix4(),at=new THREE.Matrix4()
  const spin=new THREE.Matrix4()
  const axis=new THREE.Vector3(),aim=new THREE.Vector3(),local=new THREE.Ray()
  const center=new THREE.Vector3(),point=new THREE.Vector3(),joint=new THREE.Vector3()
  const hits=[]
  let limit,best,glass,variant
  function surface(vehicle,geometry,matrix,window=false,door=0) {
    if(!geometry||window!==!!glass)return
    probe.geometry=geometry
    probe.matrixWorld.copy(matrix)
    hits.length=0
    raycaster.far=limit
    probe.raycast(raycaster,hits)
    for(const hit of hits) {
      if(hit.distance>=limit)continue
      if(window) {
        // The transparent tram surface also holds the shadow under the
        // trucks. Avoid triggering glass at rail height.
        if(hit.point.y-vehicle.position.y<.89)continue
        const normal=hit.face.normal.clone().transformDirection(matrix)
        glass.push({vehicle,variant,distance:hit.distance,point:hit.point,normal,door})
      }else {
        limit=hit.distance
        const normal=hit.face.normal.clone().transformDirection(matrix)
        if(normal.dot(raycaster.ray.direction)>0)normal.negate()
        best={distance:limit,vehicle,variant,point:hit.point,person:null,normal,door}
      }
    }
  }

  // An upright ellipsoid around the head and a wider one at the shoulders
  // leave real gaps between occupants. The measured guard drops both
  // targets towards the aisle as people flinch under cover.
  function ellipse(x,y,z,rx,ry,rz) {
    axis.set((local.origin.x-x)/rx,(local.origin.y-y)/ry,(local.origin.z-z)/rz)
    aim.set(local.direction.x/rx,local.direction.y/ry,local.direction.z/rz)
    const a=aim.lengthSq(),b=axis.dot(aim),c=axis.lengthSq()-1
    const h=b*b-a*c
    if(h<0||a<.0001)return Infinity
    const d=(-b-Math.sqrt(h))/a
    return d>.01?d:Infinity
  }
  function seat(vehicle,layout,id) {
    const pose=vehicle.cabin?.seats[id]
    if(pose?.down)return
    const {x,z,eye,turn}=layout
    const u=Math.sin(turn),v=Math.cos(turn)
    const guard=pose?.guard||0
    const sidestep=(pose?.side||1)*.057*guard
    const bend=.129*guard,drop=.054*guard
    const leaving=id===0&&(vehicle.bailing?.actor??(vehicle.officer?.seatedPatrol&&vehicle.officer))
    let measured=pose?.head&&pose.age-pose.measured<.18?pose.head:null
    if(leaving?.active&&leaving.bones?.[leaving.rig?.head]){
      leaving.bones[leaving.rig.head].getWorldPosition(joint).applyMatrix4(inv)
      joint.y+=.093
      measured=joint
    }
    const neckX=measured?.x??x+u*bend-v*sidestep,neckZ=measured?.z??z+v*bend+u*sidestep
    const height=measured?.y??eye-drop
    const head=ellipse(neckX,height-.008,neckZ,.131,.164,.136)
    const shoulder=ellipse(leaving?neckX:(neckX+x)*.5,height-.248,leaving?neckZ:(neckZ+z)*.5,
      .15+.096*Math.abs(v),.233,.151+.096*Math.abs(u))
    const dist=Math.min(head,shoulder)
    if(dist>=limit)return
    limit=dist
    const position=new THREE.Vector3(neckX,height-.096,neckZ).applyMatrix4(frame)
    const person={seated:true,vehicle,seat:id,position,region:head<shoulder?'head':'body'}
    best={distance:dist,vehicle,point:raycaster.ray.at(dist,new THREE.Vector3()),person}
  }

  function test(c,moving,tram=false) {
    const bus=!!c.bus,high=bus||tram
    const r=tram?5.86:bus?4.62:2.94
    center.copy(c.position)
    center.y+=high?1.65:.875
    if(raycaster.ray.distanceSqToPoint(center)>r*r||
      center.distanceToSquared(raycaster.ray.origin)>(limit+r)**2)return
    variant=high?null:moving?traffic.livery(c):c.variant
    if(!moving&&!tram&&c.body) {
      // The sprung body and individual doors can be pitched away from
      // the wheel frame. Glass, survivors and hits stay with that body.
      c.body.updateWorldMatrix(true,false)
      frame.copy(c.body.matrixWorld)
      surface(c,c.body.geometry,frame)
      surface(c,c.windowGlass.geometry,frame,true)
      for(const door of c.panels)if(door.leaf.visible){
        door.leaf.updateWorldMatrix(false,false)
        surface(c,door.shell.geometry,door.leaf.matrixWorld,false,door.side)
        surface(c,door.pane?.geometry,door.leaf.matrixWorld,true,door.side)
      }
    }else{
      frame.makeRotationY(tram?c.dir*Math.PI*.5:c.yaw).setPosition(c.position)
      const model=bus?models.bus:tram?null:models.cars[variant]
      surface(c,tram?c.close:model.shell,frame)
      surface(c,tram?c.windows.geometry:model.glass,frame,true)
    }
    if(glass)return
    if(!high){
      // Street traffic uses instanced fittings. A parked car can have an
      // independently crumpled wing, a banked body and four kerb heights.
      if(c.bezels?.visible)surface(c,c.bezels.geometry,frame)
      else if(moving&&c.closeLamps)surface(c,models.fittings,frame)
      if(!moving&&c.wheels){
        for(const {tire} of c.wheels){
          tire.updateWorldMatrix(true,false)
          surface(c,tire.geometry,tire.matrixWorld)
        }
      }else if(models.wheels){
        const tyre=c.closeWheel?models.wheels.close??models.wheels.geometry:models.wheels.geometry
        for(const z of models.wheels.z)for(const s of [-1,1]) {
          rollingMount(c,s,z,models.wheels.y,frame,at,spin)
          surface(c,tyre,at)
        }
      }
    }
    inv.copy(frame).invert()
    local.copy(raycaster.ray).applyMatrix4(inv)
    const seats=tram?tramSeats:bus?busSeats:carSeats[variant]
    for(let id=0;id<seats.length;id++){
      if(!moving&&!tram&&!(id===0?c.occupied:!!c.fare))continue
      seat(c,seats[id],id)
    }
  }
  function cast(origin,dir,range,throughGlass=null) {
    best=null
    glass=throughGlass
    limit=range
    if(!Number.isFinite(range)||range<=0||!dir.lengthSq())return null
    raycaster.ray.set(origin,point.copy(dir).normalize())
    raycaster.near=.007
    for(const t of traffic.trams.cars)test(t,false,true)
    for(const c of traffic.cars)test(c,true)
    for(const c of fleet.cars)test(c,false)
    return best
  }
  function dispose(){
    probe.material.dispose()
  }
  return {cast,dispose}
}
