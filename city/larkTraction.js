import * as THREE from 'three'
import { HALF, random } from './draft.js'
import { transfer } from './larkFoundry.js'
import { brass, gunmetal, iron, rim } from './larkBrass.js'

// A paired brake reservoir, rolled tank bands, sprung axle boxes and a
// copper train line, visible past the interrupted timber deck from below.
export function runningGear(d){
  for(const s of [-1,1])d.at(0,0,0,s>0?HALF:-HALF,()=>{
    const tube=(x,u,r,c)=>d.rod([x,-.412,1.102],[u,-.412,1.102],r,c,'metal',10,r,true)
    tube(-1.04,1.04,.147,0x275055)
    for(const a of [-1,1]){
      tube(a*.778,a*.842,.164,brass)
      tube(a*1.04,a*1.102,.104,gunmetal)
      d.chain([[a*1.105,-.406,1.102],[a*1.861,-.406,1.102],
        [a*2.035,-.302,1.121],[a*4.568,-.302,1.121]],.029,rim,'metal',6)
      for(const b of [-1,1]){
        const x=3.555*a+.814*b
        d.rod([x,-.433,1.011],[x,-.433,1.119],.127,iron,'metal',10,.143,true)
        d.rod([x,-.433,1.117],[x,-.433,1.162],.09,brass,'metal',8,.077,true)
      }
      transfer(d,'plate',a*1.727,-.588,1.037,.884,.321)
    }
    transfer(d,'arch',0,-.176,1.312,4.726,.153)
    for(const x of [-2.261,-1.13,0,1.13,2.261])
      d.block(x,-.16,1.314,.045,.122,.027,brass,'metal')
  })
}

// Steam traps on the two outer service mains, repeated with the portal.
// The outlet terminates below the girder at the same origin as the jet.
export function traps(d){
  for(const s of [-1,1])d.at(0,0,0,s<0?Math.PI:0,()=>{
    d.chain([[5.172,11.53,.55],[5.172,10.314,.55],[4.939,10.087,.55],
      [4.34,10.087,.55],[4.164,9.914,.55],[4.164,9.72,.55]],.078,0x976047,'metal',8)
    for(const h of [10.452,10.88,11.238])
      d.rod([5.172,h,.55],[5.172,h+.077,.55],.14,rim,'metal',8,.14,true)
    d.rod([4.368,10.087,.55],[4.911,10.087,.55],.162,0x305963,'metal',10,.164,true)
    for(const u of [4.407,4.817])d.rod([u,10.087,.55],[u+.044,10.087,.55],.182,brass,'metal',10,.182,true)
    d.rod([4.164,9.72,.55],[4.164,9.882,.55],.144,gunmetal,'metal',10,.088,true)
  })
}

function condensate(ctx,sites,trains) {
  // A single batch of soft billboards. The approaching coach depresses
  // the pressure relief, then pulls the suspended vapour into its wake.
  const pos=[],tex=[],phase=[],idx=[],rand=random(1809)
  for(const [x,z] of sites)for(const s of [-1,1])for(let j=0;j<13;j++){
    const k=pos.length/3,r=rand(),t=(j+rand())/13
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      pos.push(x+s*4.164,9.718,z+s*.55)
      tex.push(a,b)
      phase.push(r,t,s)
    }
    idx.push(k,k+1,k+2,k,k+2,k+3)
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2))
  g.setAttribute('phase',new THREE.Float32BufferAttribute(phase,3))
  g.setIndex(idx)
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,
    uniforms:{trains:{value:trains},clock:{value:0}},
    vertexShader:`
      attribute vec3 phase;
      uniform vec4 trains;
      uniform float clock;
      varying vec2 disc;
      varying vec4 tint;
      varying vec2 curl;
      void main(){
        vec2 dz=position.zz-trains.xy;
        vec2 influence=1.-smoothstep(vec2(3.),vec2(22.),abs(dz));
        float pull=dot(influence,trains.zw);
        float valve=min(1.,dot(influence,abs(trains.zw)));
        float seed=phase.x, a=fract(phase.y+clock*.56);
        float spin=seed*6.283+4.*a;
        vec3 p=position;
        p.x+=phase.z*(a*a*.83+sin(spin)*a*.28);
        p.y+=a*(-3.73+3.18*a)+cos(spin)*a*.28;
        p.z+=a*(a*1.13+sin(spin)*.33+pull*2.14);
        vec4 eye=viewMatrix*vec4(p,1.);
        eye.xy+=uv*(.116+a*(.78+seed*.49+valve*.42));
        disc=uv;
        curl=vec2(cos(spin),sin(spin));
        float falloff=1.-smoothstep(46.,93.,length(p-cameraPosition));
        float density=.077+.047*sin(2.1*clock+position.z)+.201*valve;
        tint=vec4(mix(vec3(.62,.376,.165),vec3(.148,.207,.334),smoothstep(.05,.71,a)),
          falloff*density*smoothstep(.0,.137,a)*(1.-smoothstep(.24,1.,a)));
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec2 disc;
      varying vec4 tint;
      varying vec2 curl;
      void main(){
        vec2 c=mat2(curl,vec2(-curl.y,curl.x))*disc;
        c+=.092*sin(6.*c.yx+3.*curl)+.052*sin(14.*c.yx);
        float w=max(0.,1.-dot(c,c));
        gl_FragColor=vec4(tint.rgb,w*w*tint.a);
        #include <colorspace_fragment>
      }`
  })
  const mesh=new THREE.Mesh(g,material)
  mesh.name='The Lark • pressure relief'
  ctx.scene.add(mesh)
  ctx.updates.push((dt,t)=>{
    material.uniforms.clock.value=t
    mesh.visible=Math.abs(ctx.camera.position.x+24)<99&&ctx.camera.position.y<105
  })
}

// Keep the moving penumbra on the asphalt. A soft, broken amber ribbon
// projects the window train just outside each edge of the shadow.
function pool(ctx,train,cars){
  const half=cars*5.51
  const g=new THREE.PlaneGeometry(9,half*2+8)
  g.rotateX(-HALF)
  const m=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    uniforms:{extent:{value:half}},toneMapped:false,
    vertexShader:`
      varying vec2 lane;
      void main(){
        lane=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 lane;
      uniform float extent;
      void main(){
        float x=abs(lane.x), z=lane.y+lane.x*.33;
        float mask=1.-smoothstep(extent-1.,extent+2.,abs(z));
        float shadow=.41*(1.-smoothstep(1.36,3.06,x));
        float seat=abs(mod(z+extent,11.02)-5.51);
        float bars=1.-smoothstep(.38,.78,abs(mod(seat+.745,1.49)-.745));
        float spill=.133*bars*(1.-smoothstep(2.84,4.27,seat))*(1.-smoothstep(.04,1.24,abs(x-2.99)));
        gl_FragColor=vec4(mix(vec3(.005,.007,.018),vec3(.92,.396,.093),spill/(shadow+spill+.0001)),mask*(shadow+spill));
        #include <colorspace_fragment>
      }`
  })
  const mesh=new THREE.Mesh(g,m)
  mesh.name='The Lark • passing shade'
  ctx.scene.add(mesh)
  ctx.updates.push(()=>{
    mesh.position.set(train.x,.002,train.z)
    mesh.visible=Math.abs(train.z)<177+half&&mesh.position.distanceToSquared(ctx.camera.position)<110*110
  })
}

// The outside collector shoes flick at expansion joints. Release each
// shower in world space so the incandescent chips trail the departing car.
function arcing(ctx,services) {
  const g=new THREE.BufferGeometry()
  const n=2*2*27
  const pos=new THREE.BufferAttribute(new Float32Array(n*6),3).setUsage(THREE.DynamicDrawUsage)
  const colors=new THREE.BufferAttribute(new Float32Array(n*6),3).setUsage(THREE.DynamicDrawUsage)
  g.setAttribute('position',pos)
  g.setAttribute('color',colors)
  const m=new THREE.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
    toneMapped:false,blending:THREE.AdditiveBlending})
  const arcs=new THREE.LineSegments(g,m)
  arcs.name='The Lark • collector flashes'
  arcs.frustumCulled=false
  ctx.scene.add(arcs)
  const rand=random(268475)
  const emitters=services.flatMap(([train,cars,side])=>[-1,1].map(sign=>({
    train, side, offset:sign*((cars-1)*5.51+3.55),last:null,
    chips:Array.from({length:27},()=>({
      vx:side*(2.42+rand()*5.32),vy:rand()*4.55-.64,vz:rand()*.63-.19,
      life:.29+rand()*.64,delay:rand()*.087
    }))
  })))
  ctx.updates.push(dt=>{
    let i=0
    for(const e of emitters){
      const {train,side,offset}=e
      const z=train.z+offset
      const joint=24*Math.round(z/24)
      if(e.last!=null&&Math.abs(joint)<170&&Math.abs(e.last-z)<5&&train.speed>5&&
        (e.last-joint)*train.dir<0&&(z-joint)*train.dir>=0){
        e.z=joint
        e.age=Math.abs(z-joint)/train.speed
        e.v=train.speed*train.dir
      }else if(e.age!=null)e.age+=dt
      e.last=z
      if(e.age==null||e.age>1.06||Math.abs(ctx.camera.position.z-e.z)>84)continue
      for(const chip of e.chips){
        const age=e.age-chip.delay
        if(age<0||age>=chip.life)continue
        const x=train.x+side*1.12
        const light=1-age/chip.life
        for(let j=0;j<2;j++){
          const t=Math.max(0,age-j*.028)
          const l=light*(j?.19:1)
          pos.setXYZ(i,x+chip.vx*t,12.136+chip.vy*t-6.7*t*t,e.z+e.v*(chip.delay+chip.vz*t))
          colors.setXYZ(i,l*2.31,l*(.42+light*.63),l*(age<.062?1.51:.073))
          i++
        }
      }
    }
    arcs.visible=!!i
    g.setDrawRange(0,i)
    if(i)pos.needsUpdate=colors.needsUpdate=true
  })
}

export function traction(ctx,train,regional,sites){
  const trains=new THREE.Vector4()
  ctx.updates.push(()=>trains.set(train.z,regional.z,train.dir*train.speed/16,regional.dir*regional.speed/16))
  condensate(ctx,sites,trains)
  pool(ctx,train,2)
  pool(ctx,regional,3)
  arcing(ctx,[[train,2,-1],[regional,3,1]])
}
