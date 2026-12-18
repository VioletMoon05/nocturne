import * as THREE from 'three'
import { clamp, min, max, cos, sin } from './form.js'
import { waterLevel } from '../city/river.js'

// Two sight lines. The visitor sees the centre of the view, but the avatar
// still has to be able to reach it from the other side of a doorway or car.
export function streetRay(camera,hero,city,crowd,vehicleClear,context) {
  const answer={person:null,contact:false,vehicle:null,point:new THREE.Vector3(),direction:new THREE.Vector3(),origin:new THREE.Vector3()}
  const {point,direction,origin:from}=answer
  const cursor=new THREE.Vector3(),heading=new THREE.Vector3(),sightStart=new THREE.Vector3()
  function clear(v){
    if(!city.cameraClear(v.x,v.y,v.z,.047,false,false,context?.breakables?.traced))return false
    // Out in the channel the navigation floor is a walking datum. The
    // quay camera tests the actual level of the water and the pier feet.
    if(v.y<.66&&!(context?.water&&v.x>212)&&v.y<city.floor(v.x,v.y,v.z)+.021)return false
    // The camera collider encloses the entire cabin, including open windows.
    // Use its exact glass, metal and passenger geometry where available.
    return !!context?.cabin||vehicleClear(v)
  }
  function obstruction(a,dir,maxLength) {
    // Consecutive 47 mm probes must overlap. A larger step leaves
    // narrow dividers between samples, especially at the muzzle.
    if(maxLength<=0||!clear(a))return 0
    const n=Math.ceil(maxLength/.09)
    for(let i=1;i<=n;i++) {
      const d=i*maxLength/n
      cursor.copy(a).addScaledVector(dir,d)
      if(clear(cursor))continue
      let lo=(i-1)*maxLength/n,hi=d
      for(let j=0;j<4;j++){
        const t=(lo+hi)*.5
        if(clear(cursor.copy(a).addScaledVector(dir,t)))lo=t
        else hi=t
      }
      return lo
    }
    return maxLength
  }
  function nearest(eye,dir,limit,sight,pass=false){
    const body=pass?eye:hero.position,flat=max(.0001,dir.x**2+dir.z**2)
    let person=null
    for(const actor of crowd?.targets||[]){
      if(actor.defeated||actor.down||actor.seatedPatrol||!actor.active)continue
      const p=actor.position
      if((p.x-body.x)*dir.x+(p.z-body.z)*dir.z<.08)continue
      const dx=p.x-eye.x,dz=p.z-eye.z
      const along=dx*dir.x+dz*dir.z
      if(along<0)continue
      const size=actor.style?.size||actor.mesh?.scale.y||1
      // Test the cap as well as the vertical span so steep, close overhead
      // views and a walker at the foot of a stair use the same hit rule.
      const y=clamp(eye.y+along*dir.y/flat,p.y+.23*size,p.y+1.556*size)
      const dy=y-eye.y
      const closest=along+dy*dir.y
      if(closest<.08||closest>limit+.48)continue
      const width=(.252+(sight?min(.156,.0081*closest):0))*size
      const gap=width*width-(dx*dx+dy*dy+dz*dz-closest*closest)
      if(gap<=0)continue
      const d=max(.02,closest-Math.sqrt(gap))
      if(d<limit){person=actor;limit=d}
    }
    const coach=context?.cabin?.cast(eye,dir,limit)
    let contact=!!person,vehicle=null
    if(coach&&coach.distance<limit){
      limit=coach.distance
      person=coach.person??null
      vehicle=coach.vehicle
      contact=true
    }
    let range=obstruction(eye,dir,limit)
    const fixture=context?.breakables?.cast(eye,dir,range,limit)
    if(range<limit){person=null;vehicle=null;contact=true}
    if(fixture){
      range=fixture.distance
      person=null
      vehicle=null
      contact=true
    }
    // A second cast ending exactly at the visible surface can legitimately
    // return no new contact. Preserve the first result in that case.
    if(sight||pass||contact){
      answer.person=person
      answer.contact=contact
      answer.vehicle=vehicle
      answer.coach=vehicle?coach:null
      answer.fixture=fixture
      answer.electric=null
      answer.fractured=false
      answer.water=!!(context?.water&&contact&&!person&&!vehicle&&!fixture&&
        eye.x+range*dir.x>212&&eye.y+range*dir.y<waterLevel+.112)
    }
    return range
  }
  function cast(){
    const eye=camera.position,body=hero.position,yaw=hero.mesh.rotation.y
    heading.set(0,0,-1).applyQuaternion(camera.quaternion)
    from.set(body.x-.135*cos(yaw),body.y+1.442,body.z+.135*sin(yaw))
    // A fender between the third-person lens and the coat must not turn
    // the shot backwards. Start at the shoulder plane on the same pixel.
    const near=clamp(sightStart.subVectors(from,eye).dot(heading)+.012,0,11)
    sightStart.copy(eye).addScaledVector(heading,near)
    const range=nearest(sightStart,heading,52-near,true)
    point.copy(sightStart).addScaledVector(heading,range)
    direction.subVectors(point,from)
    const reach=direction.length()
    direction.divideScalar(max(.0001,reach))
    const path=nearest(from,direction,reach,false)
    if(path<reach)point.copy(from).addScaledVector(direction,path)
    return answer
  }
  // A missed service shot already has an approved line. Only intersect
  // its remaining segment and never snap its trajectory to a passer-by.
  cast.through=(start,heading,distance)=>{
    from.copy(start)
    direction.copy(heading)
    const reach=nearest(from,direction,distance,false,true)
    point.copy(from).addScaledVector(direction,reach)
    return answer
  }
  return cast
}
