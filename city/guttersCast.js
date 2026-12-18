import * as THREE from 'three'
import { apronDistance, apronDrop, apronFrame } from './aprons.js'
import { WALK } from './navigation.js'

// A soft penumbra just beyond a passing foot. The strongest lamps can
// project two superposed legs into a single tapering shadow of the coat.
// The hero already has a full moving silhouette in the portrait renderer.
export function pedestrians(ctx) {
  const limit=7, samples=new Float32Array(limit*12)
  const geometry=new THREE.BufferGeometry()
  const pos=new THREE.BufferAttribute(new Float32Array(limit*36*3),3)
  const tint=new THREE.BufferAttribute(new Float32Array(limit*36*4),4)
  for(let i=0;i<tint.count;i++)tint.setXYZW(i,.002,.002,.007,0)
  pos.setUsage(THREE.DynamicDrawUsage)
  tint.setUsage(THREE.DynamicDrawUsage)
  geometry.setAttribute('position',pos)
  geometry.setAttribute('color',tint)
  const index=[]
  for(let i=0;i<limit*36;i+=3) {
    const row=i%36
    if(row===9||row===21||row===33)continue
    index.push(i,i+1,i+3,i+1,i+4,i+3,i+1,i+2,i+4,i+2,i+5,i+4)
  }
  geometry.setIndex(index)
  const material=ctx.ink(0xffffff,{vertexColors:true,transparent:true,depthWrite:false,
    side:THREE.DoubleSide,forceSinglePass:true})
  const mesh=new THREE.Mesh(geometry,material)
  mesh.name='Avenue • raking lamplight'
  mesh.frustumCulled=false
  mesh.visible=false
  ctx.scene.add(mesh)
  ctx.reflectionLimits.push({mesh})
  let cursor=0
  function layer(x,y,z,u,v,opacity) {
    // End each penumbra on the last strip of stone. The asphalt is lower
    // than the sidewalk, so an untrimmed tip could hang above the gutter.
    if(y>.016) {
      let distance=apronDistance(x,z)
      if(distance===null){
        const a=Math.abs(x-48*Math.round(x/48)),b=Math.abs(z-48*Math.round(z/48))
        distance=Math.hypot(Math.max(0,a-15.2),Math.max(0,b-15.2))-1.8
      }
      if(distance>-.43) {
        if(distance>-.022){
          const at=apronFrame(x,z)
          if(at){
            x=at.x-at.nx*.022
            z=at.z-at.nz*.022
          }else{
            const a=x-48*Math.round(x/48),b=z-48*Math.round(z/48)
            const scale=(distance+.022)/(1.8+distance)
            x-=scale*(a-Math.max(-15.2,Math.min(15.2,a)))
            z-=scale*(b-Math.max(-15.2,Math.min(15.2,b)))
          }
        }
        const scale=Math.max(0,Math.min(1,(-.022-distance)/Math.max(.001,Math.hypot(u,v))))
        u*=scale
        v*=scale
        opacity*=scale
      }
      // Match the dropped fan of the drive instead of projecting a
      // level leg into midair when a pedestrian crosses a loading bay.
      y=WALK+.009
      pos.setXYZ(cursor,x+u,y-apronDrop(x+u,z+v),z+v)
      pos.setXYZ(cursor+1,x,y-apronDrop(x,z),z)
      pos.setXYZ(cursor+2,x-u,y-apronDrop(x-u,z-v),z-v)
    }else{
      pos.setXYZ(cursor,x+u,y,z+v)
      pos.setXYZ(cursor+1,x,y,z)
      pos.setXYZ(cursor+2,x-u,y,z-v)
    }
    tint.setW(cursor+1,opacity)
    cursor+=3
  }
  const lamp=ctx.ink.lightUniforms.nLight.value, ink=ctx.ink.lightUniforms.nPower.value
  ctx.updates.push((dt,time,people)=>{
    mesh.visible=false
    const eye=ctx.camera.position
    if(eye.y>6.35||!people?.contacts){
      ctx.ink.roadWater?.steps?.(dt,time,samples,0)
      return
    }
    ctx.camera.updateMatrixWorld()
    const count=people.contacts(samples,limit)
    ctx.ink.roadWater?.steps?.(dt,time,samples,count)
    cursor=0
    for(let i=0;i<count*12;i+=12) {
      const x=(samples[i+3]+samples[i+9])*.5,z=(samples[i+5]+samples[i+11])*.5
      const foot=ctx.nav.floor(x,.12,z)
      const distance=(x-eye.x)**2+(z-eye.z)**2
      if(distance>15**2||foot>.121||Math.abs(samples[i+4]-foot)>.37)continue
      if(foot>0&&Math.abs(foot-WALK+apronDrop(x,z))>.001)continue
      const hero=people.hero?.position
      if(hero&&(x-hero.x)**2+(z-hero.z)**2<.16)continue
      let total=0,u=0,v=0
      for(let j=0;j<lamp.length;j++){
        const source=lamp[j]
        if(source.y<2.03||source.y>8.72)continue
        const a=x-source.x,b=z-source.z
        const fall=1-(a*a+b*b+source.y*source.y*.45)*source.w
        if(fall<=0)continue
        const strength=ink[j].r*fall*fall
        total+=strength
        u+=a*strength/(source.y-.91)
        v+=b*strength/(source.y-.91)
      }
      if(total<.038)continue
      const radius=Math.hypot(u,v)
      if(radius<.061)continue
      const dx=u/radius,dz=v/radius,y=foot+.013
      let length=Math.min(2.471,radius*1.65/total)
      for(let k=0;k<6&&Math.abs(ctx.nav.floor(x+dx*length,.12,z+dz*length)-foot)>.03;k++)length*=.73
      if(length<.37)continue
      const a=Math.min(.5,total*.89)*Math.min(1,(225-distance)/142)
      const ex=x+dx*length*.47,ez=z+dz*length*.47
      for(let j=i;j<=i+6;j+=6){
        const tx=samples[j+3],tz=samples[j+5]
        const w=1.-Math.min(.65,Math.max(0,(samples[j+4]-foot)*3.2))
        layer(tx,y,tz,-dz*.079,dx*.079,0)
        layer(tx*.872+ex*.128,y,tz*.872+ez*.128,-dz*.115,dx*.115,a*w)
        layer(tx*.419+ex*.581,y,tz*.419+ez*.581,-dz*.157,dx*.157,a*.924)
        layer(ex,y,ez,-dz*.196,dx*.196,0)
      }
      layer(x+dx*length*.29,y,z+dz*length*.29,-dz*.13,dx*.13,0)
      layer(ex,y,ez,-dz*.321,dx*.321,a*.913)
      layer(x+dx*length*.782,y,z+dz*length*.782,-dz*.43,dx*.43,a*.642)
      layer(x+dx*length,y,z+dz*length,-dz*.218,dx*.218,0)
    }
    if(!cursor)return
    geometry.setDrawRange(0,cursor*3)
    pos.needsUpdate=tint.needsUpdate=true
    mesh.visible=true
  })
}
