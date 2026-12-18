import * as THREE from 'three'
import { breakGlass, resetGlass } from './fracture.js'
import { lampTargets } from './streetImpact.js'
import { tubeFailure } from './tubeFailure.js'
import { liveFittings } from './liveFittings.js'
import { floralGlass } from './plazaGlass.js'
import { castStandard, opalShade, enamel } from './opalPost.js'

// Index only actual shop quads. Walk-through entrances, stone reveals and
// arcade columns must stay solid even when adjacent glazing takes a hit.
function shopPanes(scene){
  const faces=[]
  scene.traverse(o=>{
    if(!o.name.startsWith('Avenue storefronts '))return
    const {position:p,course:c,uv}=o.geometry.attributes
    for(let i=0;i+3<c.count;i++){
      if(c.getZ(i)<13||c.getX(i)<2||uv.getX(i)!==0||uv.getY(i)!==0)continue
      const dx=p.getX(i+3)-p.getX(i),dz=p.getZ(i+3)-p.getZ(i)
      const span=Math.hypot(dx,dz)
      if(span<3||p.getY(i)>.4)continue
      faces.push({x:p.getX(i),z:p.getZ(i),u:dx/span,v:dz/span,span,
        bays:c.getX(i),style:Math.round((c.getZ(i)%1)*8)})
      i+=3
    }
  })
  return faces
}

function paneHit(faces,hit,dir,crash){
  for(const f of faces){
    // Outward normal is (v,0,-u); navigation hits the stone sill about
    // 38 cm ahead of the plate, so continue the original ray to the pane.
    const across=(hit.x-f.x)*f.v-(hit.z-f.z)*f.u
    if(across<-.12||across>(crash?1.55:1.04))continue
    const approach=dir.x*f.v-dir.z*f.u
    if(!crash&&approach>=-.07)continue
    const t=crash?0:-across/approach
    const along=(hit.x-f.x+t*dir.x)*f.u+(hit.z-f.z+t*dir.z)*f.v
    if(along<0||along>=f.span)continue
    const width=f.span/f.bays,mid=(Math.floor(along/width)+.5)*width
    const y=crash?1.43:hit.y+t*dir.y
    const d=Math.abs(along-mid)
    if(!crash&&(y<(f.style===3?.947:.559)||(f.style===0?
      Math.hypot(d,Math.max(0,y-2.923))>1.107:
      d>(f.style===1?1.247:1.171)||y>(f.style===1?4.024:3.883))))continue
    const a=crash?mid:along
    return {x:f.x+f.u*a,y,z:f.z+f.v*a,nx:f.v,nz:-f.u}
  }
}

// A glass flake turns from a dark face to a narrow cut edge in the light.
// Keep the five tiny bevels in the same instance draw as the plate.
function splinter(){
  const vertices=[],colour=[]
  const edge=[[-.53,-.11],[-.14,-.22],[.48,-.075],[.13,.26],[-.23,.148]]
  function vertex([x,z],outer,tone){
    vertices.push(x*(outer?1:.842),outer?0:.024,z*(outer?1:.83))
    colour.push(tone*.936,tone,tone*1.036)
  }
  for(let i=0;i<edge.length;i++){
    const a=edge[i],b=edge[(i+1)%edge.length]
    const rim=i%2?1.9:.79
    vertex(a,true,rim);vertex(b,true,rim);vertex(a,false,rim)
    vertex(a,false,rim);vertex(b,true,rim);vertex(b,false,rim)
    if(i>0&&i<edge.length-1){
      const f=.27+.17*i
      vertex(edge[0],false,f);vertex(a,false,f);vertex(b,false,f)
    }
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new THREE.Float32BufferAttribute(colour,3))
  return g
}

export function createBreakables(context,cue){
  const {scene,city,camera}=context
  const faces=shopPanes(scene)
  const circuits=tubeFailure(context)
  const petals=floralGlass.get(city.group)
  const windows=city.showroomWindows
  function shatter(w,shot=false){
    w.open=true
    w.group.visible=false
    for(let i=-3;i<=3;i++)for(const y of [.5,1.4,2.55]){
      burst(w.x+i*.57,y,w.z,0,-1,14,.23)
    }
    if(shot)cue('cabinGlass',w.x,1.2,w.z,1)
    else{
      cue('fleck',w.x,1.2,w.z,1)
      cue('crash',w.x,.9,w.z,.7)
    }
  }
  function approach(car,dt){
    if(car.position.z>17.5||car.position.z<13||car.vz>=-4)return
    const extent=2.24*Math.abs(Math.cos(car.yaw))+.754*Math.abs(Math.sin(car.yaw))+.225
    for(const w of windows){
      if(w.open||Math.abs(car.position.x-w.x)>w.half-.52)continue
      if(car.position.z-extent+car.vz*dt>w.z+.16)continue
      shatter(w)
      car.vx*=.85;car.vz*=.85;car.speed*=.85
      car.shock=Math.max(car.shock,.46)
    }
  }
  const lamps=lampTargets.get(city.group)
  const fittings=liveFittings(context,lamps?.signal,burst,cue)
  function popBulb(index,dx,dz){
    const {x,y,z}=lamps.heads[index].source
    lamps.breakAt(index)
    burst(x,y,z,dx,dz,62,.088)
    cue('lampHit',x,y,z,.5)
  }
  const posts=[]
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(const side of [-1,1]){
    for(const axis of [0,1]){
      const along=side*(axis?10.85:-10.85),edge=side*16.66
      const x=i*48+(axis?edge:along),z=j*48+(axis?along:edge)
      if(!city.cameraClear(x,.51,z,.34)||!city.cameraClear(x,1.18,z,.34))continue
      posts.push({x,z,y:city.floor(x,1,z),broken:false,age:-1})
    }
  }
  function batch(g,n,name){
    const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),Math.max(1,n))
    m.name=name
    m.count=0
    m.frustumCulled=false
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    scene.add(m)
    return m
  }
  const stands=batch(castStandard(),posts.length,'Avenue • enamel traffic standards')
  const glass=batch(opalShade(),posts.length,'Avenue • opal lenses')
  enamel(stands.material)
  enamel(glass.material)
  const chips=batch(splinter(),384,'Glass • splinters')
  const bits=[],obj=new THREE.Object3D(),colour=new THREE.Color()
  let lastImpact=null
  function burst(x,y,z,nx,nz,n,size){
    for(let i=0;i<n;i++){
      const r=Math.random,lateral=(r()-.5)*6.6,speed=.46+r()*3.2
      const scale=size*(.173+r()**1.4*.847)
      bits.push({x:x+nx*.04,y:y+(r()-.5)*size,z:z+nz*.04,
        dx:nx*speed+nz*lateral,dz:nz*speed-nx*lateral,dy:r()*4.4-.65,
        roll:r()*6,spin:5+r()*19,scale,width:.42+r()*1.013,age:0,hue:r()<.3?0xffd2a4:0x9ac8ee})
    }
    if(bits.length>384)bits.splice(0,bits.length-384)
  }
  function fracture(hit,dir,crash){
    const p=paneHit(faces,hit,dir,crash)
    if(!p)return
    if(!breakGlass(p.x,p.y,p.z,crash?1.9:.44))return 'spent'
    if(crash)cue('fleck',p.x,p.y,p.z,.91)
    burst(p.x+p.nx*.042,p.y,p.z+p.nz*.042,p.nx,p.nz,crash?147:39,crash?.235:.096)
    return true
  }
  function extinguish(p,dx,dz){
    if(p.broken)return
    p.broken=true
    burst(p.x,p.y+1.04,p.z,dx,dz,38,.105)
  }
  const ray=new THREE.Ray(),orb=new THREE.Sphere(),crossing=new THREE.Vector3()
  // Both the sight line and the physical shoulder line use exactly this
  // query. Do not shatter anything until the nearer of both is confirmed.
  function cast(origin,direction,limit,hardStop=limit){
    ray.set(origin,direction)
    let near=limit,target=null
    for(const w of windows){
      if(w.open||Math.abs(ray.direction.z)<.001)continue
      const t=(w.z-ray.origin.z)/ray.direction.z
      if(t<0||t>Math.min(hardStop+.00001,near+(target?0:.35)))continue
      ray.at(t,crossing)
      if(Math.abs(crossing.x-w.x)>w.half||crossing.y<.14||crossing.y>3.41)continue
      near=t;target={kind:'pane',pane:w,distance:t}
    }
    for(const p of posts){
      if(p.broken)continue
      orb.center.set(p.x,p.y+1.063,p.z)
      orb.radius=.172
      if(!ray.intersectSphere(orb,crossing))continue
      const dist=crossing.distanceTo(ray.origin)
      if(dist<near){target={kind:'post',post:p,distance:dist};near=dist}
    }
    if(lamps)for(let i=0;i<lamps.heads.length;i++){
      if(lamps.dark.has(i))continue
      orb.center.copy(lamps.heads[i].source)
      orb.radius=.205
      if(!ray.intersectSphere(orb,crossing))continue
      const dist=crossing.distanceTo(ray.origin)
      if(dist<near){target={kind:'lamp',index:i,distance:dist};near=dist}
    }
    const sign=circuits.cast(ray,near,target?near:hardStop)
    if(sign){near=sign.distance;target=sign}
    target=fittings.cast(ray,near,target?near:hardStop)||target
    return petals?.cast(ray,target?.distance??near)||target
  }
  function shot(result){
    const {direction,point,fixture}=result
    if(result.water){
      cue('waterStrike',point.x,point.y,point.z)
      return
    }
    if(!fixture){
      const plate=result.contact&&!result.person&&!result.vehicle&&fracture(point,direction,false)
      if(plate){
        result.fractured=true
        if(plate!=='spent')cue('cabinGlass',point.x,point.y,point.z,.83)
      }
      return
    }
    if(fixture.kind==='pane'){
      result.fractured=true
      shatter(fixture.pane,true)
    }
    else if(fixture.kind==='lamp'||fixture.kind==='post'){
      result.electric=direction.clone().negate()
      if(fixture.kind==='lamp')popBulb(fixture.index,direction.x,direction.z)
      else{
        extinguish(fixture.post,direction.x,direction.z)
        cue('lampHit',point.x,point.y,point.z,.63)
      }
    }
    else if(fixture.kind==='flower'){
      if(petals.hit(fixture.part)){
        const n=fixture.normal
        result.electric=n
        burst(point.x,point.y,point.z,n.x,n.z,41,.073)
        cue('tubeShort',point.x,point.y,point.z)
      }
    }
    else if(fixture.kind==='tube'){
      const n=fixture.panel.normal
      if(circuits.hit(fixture.panel,point)){
        result.electric=n
        burst(point.x,point.y,point.z,n.x,n.z,41,.079)
        cue('tubeShort',point.x,point.y,point.z)
      }
    }
    else fittings.shot(result)
  }
  function update(dt,car){
    circuits.update(dt)
    petals?.update(dt)
    fittings.update(dt)
    if(car?.impact&&car.impact!==lastImpact){
      lastImpact=car.impact
      if(lastImpact.fixture==='lamp'&&lamps&&lastImpact.power>5){
        const h=lastImpact
        const index=lamps.sites.findIndex(([x,z])=>(x-h.x)**2+(z-h.z)**2<.05)
        if(index!==-1&&!lamps.dark.has(index))popBulb(index,-h.nx,-h.nz)
      }else if(lastImpact.power>3.7)fracture(lastImpact,{x:0,z:0},true)
    }
    const eye=camera.position
    stands.count=glass.count=0
    obj.scale.setScalar(1)
    for(const p of posts){
      if(car&&p.age<0&&Math.abs(car.speed)>2.8){
        const ax=Math.sin(car.yaw),az=Math.cos(car.yaw),dx=p.x-car.position.x,dz=p.z-car.position.z
        if(Math.abs(dx*ax+dz*az)<2.52&&Math.abs(dx*az-dz*ax)<1.02){
          const sign=Math.sign(car.speed)
          extinguish(p,ax*sign,az*sign)
          p.age=0
          p.bearing=Math.atan2(sign*ax,sign*az)
          cue('lampHit',p.x,p.y,p.z,.64)
        }
      }
      if(p.age>=0)p.age=Math.min(.38,p.age+dt)
      if(eye.y>34||(eye.x-p.x)**2+(eye.z-p.z)**2>48**2)continue
      const lean=p.age<0?0:1.57*Math.min(1,p.age/.29)-.093*Math.max(0,Math.sin((p.age-.29)*34.9))*(p.age>.29?1:0)
      obj.position.set(p.x,p.y+.143*Math.sin(lean),p.z)
      obj.rotation.set(lean,p.bearing||0,0,'YXZ')
      obj.updateMatrix()
      stands.setMatrixAt(stands.count++,obj.matrix)
      if(!p.broken)glass.setMatrixAt(glass.count++,obj.matrix)
    }
    for(const m of [stands,glass]){
      m.visible=!!m.count
      if(m.count)m.instanceMatrix.needsUpdate=true
    }
    chips.count=0
    for(let i=bits.length-1;i>=0;i--){
      const b=bits[i]
      b.age+=dt
      if(b.age>6){bits.splice(i,1);continue}
      if(!b.settled){
        b.dy-=13*dt
        b.x+=b.dx*dt;b.z+=b.dz*dt;b.y+=b.dy*dt
        if(b.y<.23){
          const floor=city.floor(b.x,1,b.z)+.009
          if(b.y<=floor){
            b.y=floor;b.dy=b.dy<-.85?-b.dy*.3:0
            b.dx*=.54;b.dz*=.54
            b.settled=!b.dy
          }
        }
      }
      const spin=b.age*b.spin,size=b.scale*Math.min(1,6-b.age)
      obj.position.set(b.x,b.y,b.z)
      obj.scale.set(size,size,size*b.width)
      obj.rotation.set(b.settled?0:spin,b.roll,b.settled?0:spin*.73)
      obj.updateMatrix()
      chips.setMatrixAt(chips.count,obj.matrix)
      chips.setColorAt(chips.count++,colour.set(b.hue).multiplyScalar(b.settled?.26:.29+2.22*Math.pow(Math.cos(spin),8)))
    }
    chips.visible=!!chips.count
    if(chips.count){chips.instanceMatrix.needsUpdate=true;chips.instanceColor.needsUpdate=true}
  }
  function reset(){
    for(const w of windows){w.open=false;w.group.visible=true}
    resetGlass()
    circuits.reset()
    petals?.reset()
    fittings.reset()
    lamps?.mend()
    bits.length=0
    chips.count=0
    chips.visible=false
    lastImpact=null
    for(const p of posts){p.age=-1;p.broken=false;p.bearing=0}
  }
  function dispose(){
    reset()
    fittings.dispose()
    for(const m of [stands,glass,chips]){
      m.removeFromParent();m.geometry.dispose();m.material.dispose();m.dispose()
    }
  }
  return {update,cast,shot,reset,dispose,approach,traced:!!petals}
}
