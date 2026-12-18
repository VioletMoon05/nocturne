import * as THREE from 'three'
import { sin, cos, max, clamp } from './form.js'

// The radiator keeps venting briefly after a hard front impact. Each
// wisp leaves the grille in world space and sheds the velocity of the
// moving car, so a driver backing away leaves a plume hanging in the air.
export function radiator({scene,city,lights,glow}) {
  const grain=city?.surfaceGrain
  if(!grain)return null
  const count=96
  const g=new THREE.InstancedBufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(
    [-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
  g.setIndex([0,1,2,0,2,3])
  const points=new THREE.InstancedBufferAttribute(new Float32Array(count*4),4)
  const tint=new THREE.InstancedBufferAttribute(new Float32Array(count*4),4)
  points.setUsage(THREE.DynamicDrawUsage)
  tint.setUsage(THREE.DynamicDrawUsage)
  g.setAttribute('vent',points)
  g.setAttribute('hue',tint)
  const material=new THREE.ShaderMaterial({
    name:'Radiator pressure',transparent:true,depthWrite:false,toneMapped:false,
    uniforms:{surface:{value:grain}},
    vertexShader:`
      attribute vec4 vent,hue;
      varying vec4 vapour;
      varying vec2 coords,seed;
      void main(){
        vec4 view=viewMatrix*vec4(vent.xyz,1.);
        float near=smoothstep(.33,1.61,-view.z);
        float angle=hue.y+1.51*hue.x;
        mat2 gust=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));
        view.xy+=position.xy*vent.w*vec2(1.,1.074);
        gl_Position=projectionMatrix*view;
        coords=gust*position.xy;
        seed=vec2(.19*hue.y,hue.w-.218*hue.x);
        vec3 fog=mix(vec3(.22,.251,.304),vec3(.61,.368,.19),.89*hue.w*max(0.,1.-2.8*hue.x));
        vapour=vec4(fog,hue.z*near);
      }`,
    fragmentShader:`
      uniform sampler2D surface;
      varying vec4 vapour;
      varying vec2 coords,seed;
      void main(){
        float edge=max(0.,1.-dot(coords,coords));
        float a=texture2D(surface,seed+.168*coords).g;
        float b=texture2D(surface,.537*seed+coords*.349+.742*a).b;
        float t=smoothstep(.245,.512,5.131*a+5.981*b);
        float alpha=clamp(1.253*t+.089,0.,1.)*edge*edge*vapour.a;
        gl_FragColor=vec4(vapour.rgb,alpha);
        #include <colorspace_fragment>
      }`
  })
  const steam=new THREE.Mesh(g,material)
  steam.frustumCulled=false
  steam.visible=false
  steam.name='Brief cloud of vapour at the grille'
  steam.renderOrder=7
  scene.add(steam)
  const light={x:0,y:.61,z:0,radius:4.47,color:0xff9b50,strength:0}
  const flare=glow(0,.61,0,0xffaa56,1.68,0)
  lights.push(light)
  let flash=0,seed=710
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const mist=[],jets=[]
  const vent=new THREE.Vector3()
  function seam(car,h) {
    const g=car.body.userData.intact||car.body.geometry
    const bonnet=g.userData.parts.find(p=>p.name==='hull')
    const v=g.attributes.position
    let best=Infinity,index=0
    const u=clamp(h*.68,-.346,.346)
    for(let i=bonnet.first;i<bonnet.end;i++) {
      const d=(v.getX(i)-u)**2+(v.getY(i)-1.056)**2+(v.getZ(i)-1.993)**2
      if(d<best){best=d;index=i}
    }
    return index
  }
  function burst(car,hit,power,sign=1) {
    const amount=clamp((power-3.81)/12.71)
    if(!(amount>0))return
    const nx=sign*hit.nx,nz=sign*hit.nz
    if(sign>0){
      light.x=flare.x=hit.x+nx*.216
      light.y=flare.y=.501+car.position.y
      light.z=flare.z=hit.z+nz*.216
      flash=amount
    }
    const a=sin(car.yaw),b=cos(car.yaw)
    const dx=hit.x-car.position.x,dz=hit.z-car.position.z
    const h=clamp(dx*b-dz*a,-.627,.627)
    const front=dx*a+dz*b>1.53
    const seconds=front?1.618+9.25*amount:.19+.235*amount
    // Short, low fan of road mist at the contact patch, independent
    // of the slower, buoyant coolant plume trailing the moving car.
    for(let k=0;k<Math.floor(13*amount);k++) {
      if(mist.length>=count)mist.shift()
      const fan=(random()-.5)*12,away=random()*3.4
      mist.push({x:hit.x+nx*.17,y:car.position.y+.18,z:hit.z+nz*.17,
        dx:nz*fan+nx*away,dz:-nx*fan+nz*away,dy:.55+.78*random(),
        t:0,life:.46+.41*random(),angle:random()*6.28,energy:.69*amount,span:.48+.35*random()})
    }
    // Contacts are scratch objects in the simulation. Capture the
    // origin before the next substep can move the jet to another car.
    const anchor=front?seam(car,h):null
    jets.push({car,x:hit.x+nx*.14,y:car.position.y+.39,z:hit.z+nz*.14,anchor,amount,front,seconds,t:0,next:0})
    if(jets.length>3)jets.shift()
  }
  function tick(dt) {
    if(flash||flare.opacity){
      flare.opacity=flash*.76
      light.strength=flash*1.064
      flash=max(0,flash-7.2*dt)
    }
    if(!mist.length&&!jets.length){steam.visible=false;return}
    for(let n=jets.length-1;n>=0;n--) {
      const jet=jets[n],{car,amount,anchor,front,seconds}=jet
      jet.t+=dt
      if(jet.t>seconds){jets.splice(n,1);continue}
      const a=sin(car.yaw),b=cos(car.yaw)
      if(front) {
        // Emit from the same rivet through every subsequent fold and
        // suspension stroke. Only released steam drifts in world space.
        vent.fromBufferAttribute(car.body.geometry.attributes.position,anchor)
          .applyQuaternion(car.body.quaternion).add(car.body.position)
        jet.x=car.position.x+a*vent.z+b*vent.x
        jet.z=car.position.z+b*vent.z-a*vent.x
        jet.y=car.position.y+vent.y
      }
      for(;jet.next<jet.t;jet.next+=.037+jet.t*.016) {
        if(mist.length>=count)mist.shift()
        const across=(random()-.5)*(.847+amount)
        const u=front?across*.103:0
        const x=jet.x+b*u,z=jet.z-a*u
        const life=front?.927+1.51*random():.681+.487*random()
        const pulse=.828+.172*cos(11.61*jet.t+car.speed*.22)
        const strength=pulse*(1-jet.t/seconds)*(1-jet.t/seconds*.19)*Math.sqrt(amount)
        const wind=car.speed*.47+(random()-.5)*.81
        const pressure=front?amount*Math.exp(-jet.t*2.35):0
        mist.push({x,z,y:jet.y,
          dx:a*wind+b*across,dz:b*wind-a*across,dy:1.069+random()*.391+1.33*strength+1.8*pressure,
          t:0,life,angle:random()*6.28,energy:strength,span:.591+.498*random()})
      }
    }
    const bleed=Math.exp(-1.486*dt)
    let i=0
    for(let k=mist.length-1;k>=0;k--){
      const m=mist[k]
      m.t+=dt
      if(m.t>=m.life){mist.splice(k,1);continue}
      m.x+=(m.dx+.375)*dt;m.z+=m.dz*dt;m.y+=m.dy*dt
      m.dx*=bleed;m.dz*=bleed;m.dy*=.76+.24*bleed
      const f=m.t/m.life
      points.setXYZW(i,m.x,m.y,m.z,(.463+1.437*f)*m.span)
      tint.setXYZW(i,f,m.angle,.493*m.energy*(1-f)*(1-.451*f)*clamp(f*13+.235),m.energy)
      i++
    }
    g.instanceCount=i
    points.needsUpdate=tint.needsUpdate=true
    steam.visible=i>0
  }
  function reset() {
    jets.length=mist.length=0
    flash=light.strength=flare.opacity=0
    steam.visible=false
  }
  function dispose() {
    reset()
    scene.remove(steam)
    const i=lights.indexOf(light)
    if(i>=0)lights.splice(i,1)
    g.dispose();material.dispose()
  }
  return {burst,tick,reset,dispose}
}
