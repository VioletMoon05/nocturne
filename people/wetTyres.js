import * as THREE from 'three'
import { abs, clamp, cos, min, sin, smooth } from './form.js'
import { hubs } from './coach.js'
import { busAxles } from './busService.js'

const count=4, length=15, life=.498, period=1/30
const vertexShader=/* glsl */`
  uniform mat4 mirror;
  attribute vec4 trail;
  varying vec4 wake;
  varying vec3 plate;
  varying vec2 road;
  void main(){
    wake=trail;
    road=position.xz;
    plate=(mirror*vec4(position.x,.0,position.z,1.)).xyw;
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }
`
const fragmentShader=/* glsl */`
  uniform sampler2D reflection;
  uniform sampler2D marks;
  #ifdef HOLLOW
    uniform sampler2D hollows;
  #endif
  uniform float wet;
  varying vec4 wake;
  varying vec3 plate;
  varying vec2 road;
  void main(){
    vec2 p=road;
    vec3 gravel=texture2D(marks,p*.0726).rgb;
    vec3 patches=texture2D(marks,p*.00263).rgb;
    vec3 wetness=texture2D(marks,p*.0153).rgb;
    float tide=.61*patches.r+.23*wetness.r+.16*gravel.b;
    float water=smoothstep(.346,.582,tide);
    #ifdef HOLLOW
      // Match the hollows and the roof shelter of the wet boulevard.
      vec2 warp=.048*(wetness.yz-.5)+.473*(patches.xy-.5);
      float height=texture2D(hollows,mat2(.829,.559,-.559,.829)*(p+warp)*.1973).r;
      float lark=abs(p.x+24.);
      float rails=1.-smoothstep(.041,.069,abs(abs(abs(p.y-24.)-3.3)-.7175));
      float lake=height-.557+.631*(tide-.5)+.041*(wetness.b-.5)+.066*(gravel.g-.5);
      lake+=.073*(1.-smoothstep(.04,.697,abs(lark-3.735)))-.082*(1.-smoothstep(2.997,4.422,lark))-.156*rails;
      float aa=clamp(.53*fwidth(lake),.004,.058);
      water=.261*water+.739*smoothstep(-aa-.024,aa+.031,lake);
    #endif
    vec2 uv=plate.xy/max(.0001,plate.z)*.5+.5;
    float edge=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
    float blend=wet*smoothstep(.0,.043,edge)*step(.01,plate.z);
    float t=wake.y;
    float visibility=wake.z*blend;
    vec3 colour;
    float opacity;
    if(wake.w>0.) {
      // Short arcs of thrown water take their colour from the street.
      vec3 sheen=texture2D(reflection,uv).rgb;
      colour=vec3(.371,.452,.583)+1.92*sheen;
      float angle=abs(wake.x)/max(.001,1.-wake.y);
      float bead=(1.-smoothstep(.17,.96,angle))*smoothstep(.0,.248,wake.y);
      opacity=visibility*(.247+.714*water)*bead*(1.-smoothstep(.382,.957,wake.y));
    } else {
      // A moving lip throws a reflected line outwards on both sides.
      // The tyre squeezes a comparatively quiet strip down the middle.
      float x=abs(wake.x);
      float grain=texture2D(marks,p*.719).y-.5;
      float ripple=x-.074-t*.916+grain*(.083+.222*t);
      float width=max(.024+.072*t,1.13*fwidth(x));
      float m=ripple/width;
      float n=m+2.92;
      float crest=exp2(-m*m)+.38*exp2(-n*n);
      float groove=1.-smoothstep(.054,.137,x);
      float wave=m*exp2(-m*m*.438)+.31*n*exp2(-n*n*.431);
      vec2 slope=normalize(vec2(dFdx(x),dFdy(x))+.00001);
      vec2 tilt=wave*slope*vec2(.012,.067)+vec2(.009,.032)*(grain+.041);
      vec3 sheen=texture2D(reflection,uv+tilt).rgb;
      colour=sheen*(.43+crest*1.66)+vec3(.015,.024,.042)+crest*vec3(.119,.145,.202);
      float fringe=1.-smoothstep(.054,.099,ripple);
      float broken=clamp(.792+2.59*grain+.58*(gravel.x-.5),.184,1.);
      float fade=(1.-smoothstep(.113,.497,t))*fringe*broken;
      opacity=visibility*fade*(.238+.762*water)*(.572*crest+.141*groove+.24*abs(wave));
    }
    gl_FragColor=vec4(colour,opacity);
    #include <colorspace_fragment>
  }
`

function mark() {
  return {x:0,z:0,fx:0,fz:0,t:-1,power:0,sign:0}
}
function track() {
  return {car:null,score:Infinity,latest:mark(),rows:Array.from({length},mark),head:0,used:0}
}

// Four fixed histories cover the driver and the nearest passing cabs. All
// four wheels walk back along the same saved transforms, including turns,
// so a departing car leaves its wake behind on the actual asphalt.
export function createTyreWake({ink,glow,scene}) {
  const water=ink.roadWater
  if(!water)return
  const slots=Array.from({length:count},track)
  const wind=glow?.motorWind
  const geometry=new THREE.BufferGeometry()
  const budget=count*4*(length+1)
  const data=new Float32Array(budget*5*7),faces=new Uint16Array(budget*9)
  const stream=new THREE.InterleavedBuffer(data,7).setUsage(THREE.DynamicDrawUsage)
  const indices=new THREE.BufferAttribute(faces,1).setUsage(THREE.DynamicDrawUsage)
  geometry.setAttribute('position',new THREE.InterleavedBufferAttribute(stream,3,0))
  geometry.setAttribute('trail',new THREE.InterleavedBufferAttribute(stream,4,3))
  geometry.setIndex(indices)
  const {wet,reflection,mirror,marks,hollows}=water.uniforms
  const material=new THREE.ShaderMaterial({
    vertexShader,fragmentShader,
    uniforms:{wet,reflection,mirror,marks,hollows},
    defines:hollows?{HOLLOW:1}:{},
    transparent:true,side:THREE.DoubleSide,depthWrite:false,toneMapped:false
  })
  material.forceSinglePass=true
  const mesh=new THREE.Mesh(geometry,material)
  mesh.name='Tyre wash on wet asphalt'
  mesh.frustumCulled=mesh.visible=false
  mesh.renderOrder=1
  scene.add(mesh)
  water.hide(mesh)

  let elapsed=0,driver,index,offset
  function advance(dt,car) {
    elapsed+=dt
    driver=car
  }
  function vertex(x,y,z,u,t,amount,spray=0) {
    data[offset++]=x;data[offset++]=y;data[offset++]=z
    data[offset++]=u;data[offset++]=t
    data[offset++]=amount;data[offset++]=spray
  }
  function triangle(a,b,c) {
    faces[index++]=a;faces[index++]=b;faces[index++]=c
  }
  function score(car,eye) {
    return car.position.distanceToSquared(eye)
  }
  function consider(car,eye) {
    if(!car||abs(car.speed)<.73||car.position.y>1)return
    const d=score(car,eye)
    if(d>=25*25)return
    let worst=slots[0]
    for(const s of slots) {
      if(s.car===car)return
      if(s.score>worst.score)worst=s
    }
    if(car!==driver&&d>=worst.score)return
    worst.score=car===driver?-1:d
    worst.car=car
    worst.used=0
  }
  function sample(s) {
    const car=s.car,p=car.position,q=s.latest
    const speed=car.speed
    if(s.used&&((p.x-q.x)**2+(p.z-q.z)**2>5.76||elapsed-q.t>life))s.used=0
    q.t=elapsed
    q.x=p.x;q.z=p.z
    q.fx=sin(car.yaw);q.fz=cos(car.yaw)
    q.power=clamp((abs(speed)-.65)/7.8)
    q.sign=speed<0?-1:1
    if(!s.used||elapsed-s.rows[s.head].t>=period-.0001) {
      s.head=(s.head+1)%length
      Object.assign(s.rows[s.head],q)
      s.used=min(length,s.used+1)
    }
  }
  function strip(s,h,side,fade) {
    const track=s.car.bus?h>0?.817:.938:.811
    let prev=-1
    for(let i=-1;i<s.used;i++) {
      const q=i===-1?s.latest:s.rows[(s.head+length-i)%length]
      const t=elapsed-q.t
      if(t>life)break
      if(i===0&&t<.0001)continue
      const fx=q.fx,fz=q.fz
      const x=q.x+h*fx+side*track*fz,z=q.z+h*fz-side*track*fx
      const width=.204+t*.982,power=fade*q.power
      const k=offset/7
      const wash=h*q.sign>0?.62*power:power
      vertex(x-width*fz,.019,z+width*fx,-width,t,wash)
      vertex(x+width*fz,.019,z-width*fx, width,t,wash)
      if(prev>=0) {
        triangle(prev,prev+1,k)
        triangle(prev+1,k+1,k)
      }
      prev=k
      if(i<0||power<.21||t>.316)continue
      // The same sample that made the disturbance gives a single bead
      // its initial vertical and outward velocities. Gravity ends the arc.
      const noise=.5+.5*sin(q.t*276.19+h*12.7+side*1.33)
      const vy=.41+q.power*(.932+.92*noise)
      const y=t*(vy-4.905*t)
      if(y<.011)continue
      const lateral=side*(.617+noise*1.147),aft=-q.sign*(.411+q.power*1.051)
      const across=side*.061+t*lateral
      const along=-q.sign*.083+t*aft
      const dx=x+across*fz+along*fx,dz=z-across*fx+along*fz
      const w=.012+.009*noise
      const amount=power*smooth(y/.073)
      vertex(dx-w*fz,y+.024,dz+w*fx,-1,0,amount,1)
      vertex(dx+w*fz,y+.024,dz-w*fx,1,0,amount,1)
      const dt=min(.046,.831*t),tail=(t-dt)*(vy-4.905*(t-dt))
      vertex(dx-dt*(lateral*fz+aft*fx),tail+.024,dz+dt*(lateral*fx-aft*fz),0,1,amount,1)
      triangle(k+2,k+3,k+4)
    }
  }
  function draw(eye,cars) {
    index=offset=0
    for(const s of slots) {
      if(s.car&&(eye.y>9||score(s.car,eye)>26*26||
        abs(s.car.speed)<.73&&elapsed-s.latest.t>life))s.car=null
      s.score=s.car?(s.car===driver?-1:score(s.car,eye)*.756):Infinity
    }
    if(eye.y<9) {
      consider(driver,eye)
      for(const car of cars)consider(car,eye)
    }
    for(let i=0;i<count;i++) {
      const s=slots[i],car=s.car
      if(wind)wind[i].set(0,0,0,0)
      if(!car)continue
      if(abs(car.speed)>=.73)sample(s)
      const q=s.latest
      const fade=1-smooth((score(car,eye)-12*12)/(25*25-12*12))
      if(wind)wind[i].set(q.x,q.z,q.fx*car.speed*fade,q.fz*car.speed*fade)
      if(fade<.01||!s.used)continue
      for(const h of car.bus?busAxles:hubs) {
        strip(s,h,1,fade)
        strip(s,h,-1,fade)
      }
    }
    mesh.visible=index>0
    if(!mesh.visible)return
    geometry.setDrawRange(0,index)
    stream.clearUpdateRanges();stream.addUpdateRange(0,offset);stream.needsUpdate=true
    indices.clearUpdateRanges();indices.addUpdateRange(0,index);indices.needsUpdate=true
  }
  function dispose() {
    if(wind)for(const q of wind)q.set(0,0,0,0)
    scene.remove(mesh)
    geometry.dispose()
    material.dispose()
  }
  return {advance,draw,dispose}
}
