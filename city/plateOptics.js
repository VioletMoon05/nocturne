import * as THREE from 'three'
import { random } from './draft.js'
import { lampTargets } from './streetImpact.js'

// A small patch of rolled plate measured in millimetres, tiled in the pane's
// own axes. Bake the slopes once so small droplets filter out in the mip chain
// instead of sparkling across a moving camera.
export function wetPlate(){
  const width=512,height=768,n=width*height,rand=random(376951)
  const elevation=new Float32Array(n),trail=new Float32Array(n)
  const wrap=(x,y)=>((x+width)%width)+((y+height)%height)*width
  function bead(x,y,r,stretch,k){
    const h=r*stretch
    for(let v=Math.floor(y-h);v<=y+h;v++){
      const b=(v-y)/h
      for(let u=Math.floor(x-r);u<=x+r;u++){
        const a=(u-x)/r
        // The advancing edge of a sliding bead bulges more than the tail.
        const t=1.-a*a*(1.+Math.max(0,b)*(stretch-1))-b*b
        if(t<=0)continue
        const i=wrap(u,v)
        elevation[i]=Math.max(elevation[i],k*Math.sqrt(t))
      }
    }
  }
  for(let i=0;i<1450;i++){
    const s=rand()**4
    bead(rand()*width,rand()*height,.48+1.39*s,1+rand()*.81*s,.33+.53*s)
  }
  for(let i=0;i<46;i++){
    let x=rand()*width
    const y=rand()*height,h=13+rand()**2*185,phase=rand()*6.28
    const f=.27+.64*rand(),r=.93+1.54*f
    bead(x,y,r,1.24+.84*f,f)
    let drift=0
    for(let j=1;j<h;j++){
      drift=.842*drift+.123*(rand()-.5)
      x+=.064*Math.cos(j*.083+phase)+drift
      const t=f*(1-j/h)
      for(let u=Math.floor(x-2);u<=x+2;u++){
        const a=Math.abs(u-x),idx=wrap(u,Math.floor(y+j))
        trail[idx]=Math.max(trail[idx],t*Math.max(0,1-a*.54))
      }
      if(rand()<.081)bead(x,y+j,.48+rand()*.67,1.28,.53*t)
    }
  }
  const data=new Uint8Array(n*4)
  for(let i=0;i<n;i++){
    data[i*4+2]=Math.round(255*elevation[i])
    data[i*4+3]=Math.round(255*trail[i])
    elevation[i]+=.154*trail[i]
  }
  for(let y=0;y<height;y++){
    const above=y? -width:n-width,below=y<height-1?width:width-n
    for(let x=0;x<width;x++){
      const i=x+y*width
      data[i*4]=128+Math.round(99*(elevation[x?i-1:i+width-1]-elevation[x<width-1?i+1:i-width+1]))
      data[i*4+1]=128+Math.round(99*(elevation[i+above]-elevation[i+below]))
    }
  }
  const map=new THREE.DataTexture(data,width,height)
  map.name='Window • rain relief'
  map.magFilter=THREE.LinearFilter
  map.minFilter=THREE.LinearMipmapLinearFilter
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.generateMipmaps=true
  map.anisotropy=4
  map.needsUpdate=true
  return map
}

// The nearest street standards arrive after the shops are built. Use their
// live light sources, including bent posts and broken bulbs. Project each
// virtual image onto its real pane, in metres, independently of traffic.
export function reflectedStandards(ctx,mesh){
  const attr=new THREE.InstancedBufferAttribute(new Float32Array(mesh.instanceMatrix.count*4),4)
  attr.setUsage(THREE.DynamicDrawUsage)
  mesh.geometry.setAttribute('standard',attr)
  const nearby=[]
  return ()=>{
    if(!mesh.visible)return
    const heads=lampTargets.get(ctx.scene)?.heads
    if(!heads)return
    const eye=ctx.camera.position
    nearby.length=0
    for(const {source:l} of heads){
      if(l.strength<=.01||(l.x-eye.x)**2+(l.z-eye.z)**2>35*35)continue
      nearby.push(l)
    }
    const a=mesh.instanceMatrix.array
    let changed=false
    for(let i=0;i<mesh.count;i++){
      const j=i*16,x=a[j+12],y=a[j+13],z=a[j+14],s=a[j+8],c=a[j+10]
      const depth=(eye.x-x)*s+(eye.z-z)*c
      let right=0,up=0,radius=0,power=0
      if(depth>.021&&depth<26){
        const w=.5*Math.hypot(a[j],a[j+2]),h=.5*a[j+5]
        const u=(eye.x-x)*c-(eye.z-z)*s
        for(const l of nearby){
          const normal=(l.x-x)*s+(l.z-z)*c
          if(normal<.42||normal>19.74)continue
          const k=depth/(depth+normal)
          const ax=u+k*((l.x-eye.x)*c-(l.z-eye.z)*s)
          const ay=eye.y-y+k*(l.y-eye.y)
          const gap=Math.max(0,Math.abs(ax)-w,Math.abs(ay)-h)
          if(gap>.366)continue
          const distance=(eye.x-l.x)**2+(eye.z-l.z)**2+4*depth*normal
          const gain=l.strength*.61*Math.min(1,k*8.1)*Math.min(1,(35*35-distance)/631)*
            Math.min(1,(26-depth)/9)*(1-2.7*gap)
          if(gain<=power)continue
          power=gain
          right=ax;up=ay;radius=.121*k
        }
      }
      if(power>0||attr.getW(i)>0){
        attr.setXYZW(i,right,up,radius,power)
        changed=true
      }
    }
    if(changed){
      attr.clearUpdateRanges()
      attr.addUpdateRange(0,mesh.count*4)
      attr.needsUpdate=true
    }
  }
}
