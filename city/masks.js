import * as THREE from 'three'
import { HAZE_GLSL } from '../render/ink.js'

// Comedy and Tragedy. The local relief starts in the bevel of the old
// corner pier. Normals, extended-source occlusion and finish identifiers
// are packed by tools/lighting/lostwax.py together with the indices.
function unpack(buffer){
  if(String.fromCharCode(...new Uint8Array(buffer,0,8))!=='OPALMSK2')throw Error('Mask format')
  let offset=8
  function take(T,n){
    const a=new T(buffer,offset,n)
    offset+=a.byteLength
    return a
  }
  function cast(){
    const [n,indices,street,avenue]=take(Uint32Array,4)
    if(!(n>100&&n<=65535&&indices<=n*9&&street<indices&&avenue<street&&
         [indices,street,avenue].every(v=>v>0&&v%3===0)))throw Error('Mask size')
    const geo=new THREE.BufferGeometry()
    geo.setAttribute('position',new THREE.BufferAttribute(take(Int16Array,n*3),3,true))
    geo.setAttribute('metal',new THREE.BufferAttribute(take(Int8Array,n*4),4))
    geo.setAttribute('uv',new THREE.BufferAttribute(take(Uint16Array,n*2),2,true))
    geo.setAttribute('visibility',new THREE.BufferAttribute(take(Uint8Array,n*4),4,true))
    geo.setIndex(new THREE.BufferAttribute(take(Uint16Array,indices+street+avenue),1))
    geo.userData.levels=[[0,indices],[indices,street],[indices+street,avenue]]
    geo.setDrawRange(0,indices)
    offset=(offset+3)&~3
    geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,-.196,.22),2.013)
    return geo
  }
  const casts=[cast(),cast()]
  if(offset!==buffer.byteLength)throw Error('Mask length')
  return casts
}

const vertex=/* glsl */ `
  uniform float now;
  attribute vec4 metal;
  attribute vec4 visibility;
  varying vec3 vPoint,vEye,vNormal,vWorld;
  varying vec4 vLight;
  varying vec2 vUv;
  varying float vKind,vFall;
  void main(){
    vec3 p=position*vec3(1.,2.5,1.);
    vKind=metal.a;
    vFall=0.;
    if(vKind>15.5&&vKind<16.5) {
      float cycle=fract(now*.357+step(0.,p.x)*.395);
      float f=smoothstep(.35,.41,cycle);
      float a=clamp((cycle-.421)*13.37,0.,1.);
      vFall=f*(1.-smoothstep(.87,1.,a));
      p.y-=a*a*.157;
      p.z+=a*.046;
    }
    vec4 world=modelMatrix*vec4(p,1.);
    vWorld=world.xyz;
    vPoint=p;
    vEye=(cameraPosition-world.xyz)*mat3(modelMatrix);
    vUv=uv;
    vLight=visibility;
    vNormal=metal.xyz/127.;
    gl_Position=projectionMatrix*viewMatrix*world;
  }
`
const fragment=/* glsl */ `
  varying vec3 vPoint,vEye,vNormal,vWorld;
  varying vec4 vLight;
  varying vec2 vUv;
  varying float vKind,vFall;
  uniform sampler2D etch;
  uniform float now;
  uniform float tragedy;
  uniform vec3 visitor;
  ${HAZE_GLSL}
  float zenith(vec3 n,vec3 l){return max(0.,dot(n,l));}
  vec3 facet(vec3 n,vec3 v,vec3 l,vec3 albedo,float gloss,float brass,float open) {
    float lit=zenith(n,l);
    vec3 h=normalize(v+l+vec3(.0001));
    float micro=1.-zenith(n,h);
    float spec=1./(1.+micro*gloss);
    vec3 f0=mix(vec3(.147),sqrt(albedo)*1.12,brass);
    float fresnel=pow(1.-min(1.,zenith(n,v)),4.);
    return (albedo*lit*mix(.98,.62,brass)+spec*spec*(f0+.203*fresnel)*(1.+.004*gloss))*open;
  }
  void main(){
    vec3 p=vPoint,v=normalize(vEye);
    float kind=floor(vKind+.5);
    vec3 n=normalize(vNormal+vec3(.00001));
    if(!gl_FrontFacing)n=-n;
    float a=vLight.x;
    vec2 st=p.xy+p.z*vec2(.683,-.348);
    vec4 hammer=texture2D(etch,st*1.06);
    vec4 brushed=texture2D(etch,st*vec2(6.39,4.12));
    float age=clamp(.44+1.64*(hammer.b-.5)+.53*(brushed.b-.5),0.,1.);
    float edge=clamp(.38+1.63*(brushed.a-.41),0.,1.);
    float weather=smoothstep(.24,.856,age+.52*(1.-a)-.316*edge);
    float stain=clamp(.48+.72*(age-.53)+.39*(edge-.53),0.,1.);
    vec3 patina=mix(vec3(.026,.064,.063),vec3(.053,.172,.123),edge);
    vec3 gold=vec3(.73,.371,.106);
    vec3 finish=mix(vec3(.461,.272,.134),vec3(.248,.316,.281),tragedy);
    float brass=.52, gloss=73.,light=0.;
    if(kind==1.) {finish=gold;brass=.96;gloss=184.;}
    if(kind==2.) {finish=vec3(.29,.138,.055);brass=.8;gloss=99.;}
    if(kind==3.) {finish=vec3(.037,.033,.029);brass=.51;gloss=42.;}
    if(kind==4.) {finish=vec3(.42,.097,.041);brass=.93;gloss=145.;}
    if(kind==5.) {finish=vec3(.033,.097,.084);brass=.79;gloss=75.;}
    if(kind==6.) {finish=vec3(.017,.011,.024);brass=.42;gloss=178.;}
    if(kind==7.) {finish=vec3(.95,.801,.412);brass=.36;gloss=161.;light=.067;}
    if(kind==8.) {finish=vec3(.427,.397,.331);brass=.8;gloss=143.;}
    if(kind==9.) {finish=vec3(.274,.074,.038);brass=.702;gloss=196.;}
    if(kind==10.) {finish=vec3(.93,.667,.336);brass=.061;gloss=87.;light=.52;}
    if(kind>=11.) {finish=vec3(.019,.033,.039);brass=.18;gloss=261.;}
    if(kind==14.) {finish=vec3(.027,.197,.101);light=.061;}
    vec3 marks=vec3((hammer.rg+brushed.rg-1.)*.083,.0);
    n=normalize(n+marks*mix(1.,.157,step(9.5,kind)));
    finish=mix(finish,patina,weather*brass*.74);
    finish*=.71+.44*stain;
    float polish=gloss*(.4+.74*stain);
    vec3 key=mix(vec3(1.,.482,.203),vec3(1.,.512,.231),tragedy);
    vec3 sky=mix(vec3(.114,.219,.349),vec3(.146,.295,.478),tragedy);
    vec3 bounce=vec3(.39,.119,.042);
    vec3 colour=finish*vec3(.04,.054,.082)*(.363+.786*a);
    colour+=key*facet(n,v,normalize(vec3(-.541,.803,.533)),finish,polish,brass,vLight.y);
    colour+=sky*facet(n,v,normalize(vec3(.812,.168,.667)),finish,polish,brass,vLight.z);
    colour+=bounce*facet(n,v,normalize(vec3(.076,-.79,.43)),finish,polish,brass,vLight.w);
    colour*=.29+.71*a;
    colour+=finish*light;
    // The glass inset is fixed to the aperture. Its foil backing catches
    // the visitor crossing below, independently of camera movements.
    // The curved crystals catch the cinema lamps as the viewer passes.
    vec3 reflected=reflect(-v,n);
    float bar=pow(max(.0,dot(reflected,vec3(-.585,.673,.448))),28.);
    float house=pow(max(.0,dot(reflected,vec3(.778,.368,.509))),61.);
    if(kind==14.) {
      float fibre=clamp(.529+3.1*(hammer.b-.5)+1.3*(brushed.a-.5),0.,1.);
      colour*=.78+.54*fibre;
      colour+=vec3(.891,.571,.316)*bar*.94+vec3(.496,.856,1.)*house*.746;
      colour+=vec3(.009,.193,.151)*(.17+.34*fibre)*pow(1.-min(1.,abs(dot(n,v))),1.45);
    }
    float distanceToFeet=length(visitor.xz);
    float stepIn=(1.-smoothstep(1.4,6.42,distanceToFeet))*smoothstep(-.34,.31,visitor.z);
    float focus=clamp(visitor.x/max(.46,distanceToFeet),-1.,1.)*stepIn;
    if(kind==12.) {
      float pupil=.066-.023*stepIn;
      vec2 q=vUv-vec2(.5+focus*.172,.494-.037*stepIn);
      float r=length(q);
      float feather=max(.004,fwidth(r)*.71);
      float inner=smoothstep(pupil-feather,pupil+feather,r);
      float outer=1.-smoothstep(.119-feather,.133+feather,r);
      float angle=atan(q.y,q.x+.00001);
      float vein=.753+.218*sin(angle*27.+hammer.r*4.)+.126*sin(angle*51.+19.*r);
      float lens=clamp((.454-length((vUv-.5)*vec2(1.,1.659)))*3.26,0.,1.);
      float lid=clamp(.47-1.82*(vUv.y-.49),0.,1.);
      vec3 amber=mix(vec3(.069,.029,.011),vec3(.219,.119,.043),lid);
      vec3 backing=mix(amber,amber*vec3(.886,.996,1.624),tragedy);
      vec3 coat=vec3(.802,.663,.437)*bar*.179+vec3(.386,.838,1.)*house*.202;
      vec3 iris=mix(vec3(1.,.421,.094),vec3(.122,.663,.428),tragedy);
      colour=vec3(.003,.0017,.002)+backing*inner*(1.-outer)*(.47+.53*lens)*(.46+.62*a);
      colour+=iris*inner*outer*vein*(.179+.674*stepIn);
      colour+=coat*mix(.83,.29,outer);
      colour+=vec3(.956,.624,.247)*inner*outer*pow(1.-smoothstep(pupil+.004,pupil+.035,r),2.)*.245;
      float bead=1.-smoothstep(.014,.023+feather,length(q-vec2(.026,.046)+.056*v.xy));
      colour+=bead*vec3(.979,.784,.506)*(.51+.74*stepIn);
    }
    if(kind==13.||kind==15.||kind==16.) {
      if(kind==16.&&vFall<.01)discard;
      float cascade=.5+.5*cos(9.*now-vUv.y*23.);
      float rim=pow(1.-min(1.,abs(dot(v,n))),2.);
      float sharp=pow(max(0.,dot(reflect(-v,n),normalize(vec3(-.37,.48,.861)))),24.);
      colour*=.41;
      colour+=vec3(.312,.681,.836)*(.016+.041*cascade+.907*sharp+.127*rim);
      if(kind==13.) {
        float trail=fract(now*.357+step(0.,p.x)*.395);
        float knot=1.-smoothstep(0.,.082,abs(trail*2.53-vUv.y));
        colour+=vec3(.416,.781,1.)*(knot*(.064+.266*rim)+.035*cascade*cascade);
      }
      if(kind==15.&&p.y<-.718) {
        vec2 offset=p.xz-vec2(sign(p.x)*.121,.167);
        float t=fract(now*.357+step(0.,p.x)*.395-.494);
        float r=length(offset);
        float ripple=(.5+.5*cos(r*143.-t*77.))*(1.-smoothstep(.065,.166,abs(r-t*.553)));
        colour+=vec3(.349,.64,.755)*(.014+.155*ripple*(1.-smoothstep(.054,.56,t)));
      }
      if(kind==16.)colour+=vec3(.331,.577,.669)*vFall;
    }
    if(kind==17.)colour*=.114;
    gl_FragColor=vec4(haze(colour,vWorld,0.),1.);
  }
`

// The eyes react to the player beneath them, even in third person.
// Keep this optional ornament out of navigation, collision and CPU tracing.
export function streetMasks(ctx){
  const h=Math.SQRT1_2
  for(const s of [-1,1]){
    // The crest projects just beyond the rounded pier. Include its width
    // and the projecting bowl in character and orbit-camera clearance.
    ctx.nav.wall(35+.599*h,.692,(s===1?13:35)-s*.599*h,1.462,3.708,1.462,true)
  }
  if(typeof document==='undefined'||!ctx.ink.lightUniforms?.nScuff)return
  const etch=ctx.ink.lightUniforms.nScuff
  const castings=ctx.scene.userData.theatreMasks=[]
  const file=new URL('./masks.bin',import.meta.url).href
  // Start linking the relief shader with the rest of the city. A late
  // fetch must not force a synchronous compile on entering the theatre row.
  const masks=[0,1].map(i=>{
      const s=i===0?1:-1
      const material=new THREE.ShaderMaterial({
        vertexShader:vertex,fragmentShader:fragment,toneMapped:false,
        uniforms:{now:{value:0},etch,visitor:{value:new THREE.Vector3(0,0,18)},tragedy:{value:i}},
        side:THREE.DoubleSide
      })
      // Position's presence is part of the Three program key. Keep the
      // same vertex signature as the packed relief, even before fetch.
      const empty=new THREE.BufferGeometry()
      empty.setAttribute('position',new THREE.BufferAttribute(new Int16Array(0),3,true))
      const mesh=new THREE.Mesh(empty,material)
      mesh.visible=false
      mesh.name=i===0?'Vincent • Comedy':'The Royale • Tragedy'
      const x=35+.599*h,z=(i?35:13)-s*.599*h
      mesh.position.set(x,2.72,z)
      mesh.rotation.y=Math.atan2(-1,s)
      ctx.scene.add(mesh)
      return mesh
  })
  fetch(file).then(r=>{
    if(!r.ok)throw Error('No masks')
    return r.arrayBuffer()
  }).then(unpack).then(parts=>{
    parts.forEach((geo,i)=>{
      const s=i===0?1:-1,mesh=masks[i]
      const {x,z}=mesh.position
      const {now,visitor:{value:visitor}}=mesh.material.uniforms
      mesh.geometry=geo
      ctx.reflectionLimits.push({mesh,x,z,range:17})
      const casting={x,z,near:false,last:-1,left:0,right:0}
      castings[i]=casting
      let quality=0,ready=false
      ctx.updates.push((dt,time,people)=>{
        const eye=ctx.camera.position
        const d=mesh.position.distanceToSquared(eye)
        mesh.visible=d<74*74 && (x-eye.x+s*(eye.z-z))>-.89
        if(!mesh.visible){
          casting.near=false
          ready=false
          return
        }
        const scale=Math.tan(ctx.camera.fov*Math.PI/360)/.548
        const range=d*scale*scale
        const full=quality===0?6.81:6.26
        const medium=quality===2?17.7:19.12
        const next=range<full*full?0:range<medium*medium?1:2
        if(next!==quality) {
          quality=next
          geo.setDrawRange(...geo.userData.levels[next])
        }
        now.value=time
        const p=people?.hero?.position
        if(!p)return
        const dx=p.x-x,dz=p.z-z
        const a=ready&&d<88?1-Math.exp(-24.*dt):1
        visitor.x+=((s*dx+dz)*h-visitor.x)*a
        visitor.z+=((-dx+s*dz)*h-visitor.z)*a
        // Emit a strike at the same instant the bead touches its ripple.
        // A pause, jump to another district or camera cut is silent.
        const d2=visitor.x*visitor.x+visitor.z*visitor.z
        const gap=time-casting.last
        casting.near=visitor.z>.12&&d2<(casting.near?19.37:10.42)&&p.y<4.4
        if(i&&ready&&gap>0&&gap<.194&&d2<81) {
          const hit=time*.357-.494,last=casting.last*.357-.494
          if(Math.floor(hit)>Math.floor(last))casting.left++
          if(Math.floor(hit+.395)>Math.floor(last+.395))casting.right++
        }
        casting.last=time
        ready=true
      })
    })
  }).catch(error=>{
    for(const mesh of masks){
      mesh.removeFromParent()
      mesh.material.dispose()
      mesh.geometry.dispose()
    }
    console.warn('Theatre reliefs unavailable',error.message)
  })
}
