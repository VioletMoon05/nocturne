import * as THREE from 'three'
import { clamp,smooth,sin,cos } from './form.js'

// A single instanced mesh for both the brief airborne beads and the
// wet contact marks. No canvas, buffers or draw until the first impact.
export function pavementDrops(house,active){
  const capacity=512,matrix=new THREE.Matrix4(),scale=new THREE.Vector3()
  let marks,count=0
  function seed(r,dx,dz){
    const {position:p,seed}=r.actor
    r.stain=Array.from({length:24},(_,i)=>{
      const n=i*11.721+seed*2.68
      const a=sin(n)*1.84,f=.21+.93*(.5+.5*cos(n*3.71))
      const u=(dx*cos(a)-dz*sin(a))*f,v=(dz*cos(a)+dx*sin(a))*f
      const rise=.27+.96*sin(n*1.43)
      const h=p.y+1.12+.14*cos(n),floor=r.floor(p.x+u*.5,.12,p.z+v*.5)
      const t=(rise+Math.sqrt(Math.max(0,rise*rise+19.62*(h-floor))))/9.81
      const x=p.x+u*t,z=p.z+v*t
      return {x,z,y:r.floor(x,.12,z),h,u,v,t,rise,size:.007+.005*sin(n*4.44),angle:Math.atan2(u,v)}
    })
  }
  function stamp(x,y,z,w,h,d,angle){
    if(count>=capacity||w<.0005)return
    matrix.makeRotationY(angle).scale(scale.set(w,h,d)).setPosition(x,y,z)
    marks.setMatrixAt(count++,matrix)
  }
  function update(eye){
    count=0
    if(eye)for(const r of active){
      const p=r.actor.position
      if(!r.stain||!r.actor.down||p.distanceToSquared(eye)>25**2)continue
      if(!marks){
        marks=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,6),
          new THREE.MeshBasicMaterial({color:0x81192a,transparent:true,opacity:.83,depthWrite:false}),capacity)
        marks.name='Street • garnet drops'
        marks.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
        marks.frustumCulled=false
        house.scene.add(marks)
        house.release.push(()=>{
          house.scene.remove(marks)
          marks.geometry.dispose();marks.material.dispose();marks.dispose()
        })
      }
      const time=r.age
      for(const b of r.stain){
        const t=Math.min(time,b.t),v=b.size
        if(time<b.t){
          stamp(b.x+b.u*(t-b.t),b.h+b.rise*t-4.905*t*t,b.z+b.v*(t-b.t),v,v*1.27,v*1.52,b.angle)
        }else if(b.y<.3){
          const k=1+.49*smooth((time-t)/.18)
          stamp(b.x,b.y+.005,b.z,v*k,.002,v*k*1.42,b.angle)
        }
      }
      if(time<r.duration||!r.ends)continue
      const head=r.ends[0].at
      const cx=p.x+(head.x-p.x)*.51,cz=p.z+(head.z-p.z)*.51
      const k=Math.sqrt(clamp((time-r.duration)/5))
      for(let i=0;i<10;i++){
        const a=i*2.4+r.actor.seed,h=.16+.035*sin(19*a)
        const x=cx+cos(a)*h*k,z=cz+sin(a)*h*k
        const floor=r.floor(x,.12,z)
        if(floor<.3)stamp(x,floor+.004,z,.093*k,.002,h*k,a)
      }
    }
    if(!marks)return
    marks.visible=!!count
    marks.count=count
    if(count)marks.instanceMatrix.needsUpdate=true
  }
  return {seed,update}
}
