import * as THREE from 'three'

// Shared by the wet road, the paint on the buildings and the motor car.
// x = rainfall, y = flash exposure, zw = azimuth on the horizon.
export const weather={value:new THREE.Vector4(.08,0,.8,.6)}
const smooth=THREE.MathUtils.smoothstep

// Shared apertures for the flash on a coat and the rain heard beneath
// the same roof. The tiled platform sits another floor below the glass.
// Centre XZ, half extents, floor, ceiling, extinguished fraction.
const roofs=[
  [-72,-194.25,10.9,16.48,-7,15.7,.78],   // train shed
  [-72,-196.24,10.9,16.96,-7,-.43,.99],   // platform
  [96,-94.12,12.43,11.58,-1.2,7.22,.91],  // exchange
  [0,-88.07,4.33,5.68,-1.2,7.22,.86],    // clock
  [48,-96,5.37,5.37,-1.2,6.55,.84],      // court and passages
  [48,-96,13.51,3.45,-1.2,4.71,.78],
  [48,-87.32,3.45,4.91,-1.2,4.71,.78],
  [48,-47,11.16,11.64,94,106,.71],        // ballroom
  [0,6.5,14,8.5,94,106,.86]               // hotel
]
function roofCover({x,y,z}){
  let cover=0
  for(const [a,b,w,d,lo,hi,opacity] of roofs){
    const inset=Math.min(w-Math.abs(x-a),d-Math.abs(z-b),y-lo,hi-y)
    cover=Math.max(cover,opacity*smooth(inset,0,1.18))
  }
  return cover
}
export const ROOF_COVER=/* glsl */ `
  float roofCover(vec3 p) {
    float cover=.0;
    ${roofs.map(([x,z,w,d,lo,hi,opacity])=>`{
      vec2 left=vec2(${w.toFixed(3)},${d.toFixed(3)})-abs(p.xz-vec2(${x.toFixed(3)},${z.toFixed(3)}));
      float inset=min(min(left.x,left.y),min(p.y-(${lo.toFixed(3)}),${hi.toFixed(3)}-p.y));
      cover=max(cover,${opacity.toFixed(3)}*smoothstep(.0,1.18,inset));
    }`).join('\n')}
    return cover;
  }
`

// A finite, slowly panning fan projected onto its own view-facing plane.
// Unlike a cone seen from outside, it has no visible rim on the back face.
function arcLamps(scene,clock,noise){
  const g=new THREE.InstancedBufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3))
  g.setIndex([0,1,2,1,3,2])
  const places=[]
  for(const [x,y,z] of [[31,8,30],[81,37,-17],[-16,32,-77],[-128,46,24],[31,39,129]]){
    for(const s of [-1,1])places.push(x+s*.78,y,z-s*.91,s*(places.length/2+1))
  }
  g.instanceCount=places.length/4
  g.setAttribute('lamp',new THREE.InstancedBufferAttribute(new Float32Array(places),4))
  const mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({
    uniforms:{clock,noise:{value:noise},squall:weather},
    transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,
    forceSinglePass:true,toneMapped:false,
    vertexShader:`
      attribute vec4 lamp;
      uniform float clock;
      varying vec4 fan;
      varying vec3 air;
      void main(){
        float t=clock*(.188+.007*abs(lamp.w))+abs(lamp.w)*1.743;
        vec3 up=normalize(vec3(.519*sin(t),1.,-.38*sin(t*.784)+.153*sign(lamp.w)));
        vec3 eye=cameraPosition-lamp.xyz;
        vec3 across=cross(up,eye*inversesqrt(max(.0001,dot(eye,eye))));
        float len=position.y*(abs(lamp.w)<2.?58.:146.);
        float width=.24+len*.081;
        vec3 side=across*inversesqrt(max(.0001,dot(across,across)));
        vec3 p=lamp.xyz+len*up+side*position.x*width;
        // Interpolate metres across the beam and its radius separately.
        // Interpolating a normalised coordinate between a narrow and wide
        // end would bend the bright core along the diagonal of the quad.
        fan=vec4(position.x*width,position.y,smoothstep(.09,.51,length(across))*smoothstep(3.,12.,length(eye)),width);
        air=p;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform sampler2D noise;
      uniform float clock;
      uniform vec4 squall;
      varying vec4 fan;
      varying vec3 air;
      void main(){
        // A moving beam cuts through passing banks of mist. The banks
        // stay in world space, independent of the lamp and the viewer.
        vec2 q=vec2(.021*air.x+.014*air.z,.022*air.y-.009*air.z);
        vec2 wind=clock*vec2(.013,-.007);
        float wide=texture2D(noise,q*.61-wind*.39).r;
        float curl=texture2D(noise,q*2.47-wind+.162*wide).r;
        float mist=smoothstep(.213,.74,.677*wide+.323*curl);
        float across=fan.x/max(.12,fan.w);
        float fade=1.-smoothstep(.6,1.,abs(across));
        float core=exp2(-11.3*across*across);
        float airlight=.177*exp2(-3.1*across*across);
        float power=(core+airlight)*fade*fan.z*smoothstep(.0,.027,fan.y)*
                    (1.-smoothstep(.37,.996,fan.y))/(1.+fan.y*6.54);
        vec3 color=mix(vec3(.166,.188,.276),vec3(.117,.176,.331),fan.y);
        gl_FragColor=vec4(color*power*(.328+mist*.98+.242*squall.x),1.);
      }`
  }))
  mesh.name='Première • carbon arcs'
  mesh.frustumCulled=false
  mesh.renderOrder=3
  scene.add(mesh)
}

// Additional storm sheets use the same awning mask as the pavement drops.
// The falling volume wraps on world coordinates, without following head turns.
export function stormRain(ctx,clock,mask){
  const g=new THREE.InstancedBufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3))
  g.setIndex([0,1,2,1,3,2])
  const count=11000, seeds=new Float32Array(count*4)
  let state=184
  for(let i=0;i<seeds.length;i++)seeds[i]=(state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296
  g.setAttribute('drop',new THREE.InstancedBufferAttribute(seeds,4))
  const mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({
    uniforms:{clock,canopy:{value:mask},squall:weather},
    transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,
    vertexShader:`
      uniform sampler2D canopy;
      uniform vec4 squall;
      uniform float clock;
      attribute vec4 drop;
      varying vec2 trail;
      varying vec3 gleam;
      void main(){
        trail=position.xy;
        gl_Position=vec4(2.,2.,2.,1.);
        gleam=vec3(0.);
        vec3 box=vec3(36.,18.,36.);
        float gust=sin(clock*.72+drop.w*.65);
        vec3 speed=vec3(1.89+.81*gust,-6.9-2.3*drop.w,.64);
        vec3 p=mod(drop.xyz*box+vec3(1.89*clock-1.125*cos(clock*.72+drop.w*.65),speed.yz*clock)-cameraPosition+.5*box,box)-.5*box;
        vec3 v=mat3(viewMatrix)*p;
        float d=-v.z;
        if(d<.89||length(p)>17.98)return;
        p+=cameraPosition;
        if(p.y<.12)return;
        vec3 site=textureLod(canopy,p.xz/384.+.5,0.).rgb;
        float open=smoothstep(.68,.99,site.r);
        if(p.y>86.){
          open=1.;
          if(p.y<106. && ((abs(p.x)<14. && p.z> -2. && p.z<15.) ||
             (abs(p.x-48.)<11. && abs(p.z+47.)<11.5)))return;
        }else if(p.x>189.)open=1.;
        if(open<.01)return;
        float f=smoothstep(1.,2.7,d)*(1.-smoothstep(11.,18.,length(v)))*(1.-smoothstep(6.,9.,abs(p.y-cameraPosition.y)));
        vec3 dir=mat3(viewMatrix)*speed;
        vec2 flow=dir.xy+dir.z*v.xy/d;
        vec2 side=vec2(flow.y,-flow.x)/max(.01,length(flow));
        v.xy+=side*position.x*(.0023+.00054*d)+flow*position.y*(.007+.006*drop.w);
        gl_Position=projectionMatrix*vec4(v,1.);
        vec3 hue=mix(vec3(.053,.091,.169),vec3(.241,.11,.051),site.b);
        gleam=(vec3(.029,.043,.077)+hue*site.g+squall.y*.22)*open*f*(.46+.74*drop.w)*min(1.,squall.x*4.);
      }`,
    fragmentShader:`
      varying vec2 trail;
      varying vec3 gleam;
      void main(){
        float w=(1.-smoothstep(.02,.99,abs(trail.x)))*(1.-smoothstep(.24,1.,abs(trail.y)));
        gl_FragColor=vec4(w*gleam,1.);
      }`
  }))
  mesh.frustumCulled=false
  mesh.name='Avenue • wind shear'
  mesh.renderOrder=5
  ctx.scene.add(mesh)
  ctx.ink.roadWater.hide(mesh)
  ctx.updates.push(()=>{
    g.instanceCount=Math.floor(count*weather.value.x)
    mesh.visible=!!mask.image&&g.instanceCount>0
  })
}

// Wet air and a low rolling return. All sources share Nocturne's mute,
// pause, capture and master level. Each strike excites three delayed echoes.
function soundscape(bus){
  const ctx=bus.context
  const roof=ctx.createBiquadFilter()
  roof.type='lowpass'
  roof.frequency.value=15700
  roof.Q.value=-3
  roof.connect(bus)
  const buffer=ctx.createBuffer(2,ctx.sampleRate*3,ctx.sampleRate)
  let state=517
  for(let c=0;c<2;c++){
    const ch=buffer.getChannelData(c)
    for(let i=0;i<ch.length;i++)ch[i]=(state=(Math.imul(state,1664525)+1013904223)>>>0)/2147483648-1
  }
  function layer(type,hz){
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
    src.buffer=buffer
    src.loop=true
    filter.type=type
    filter.frequency.value=hz
    gain.gain.value=0
    src.connect(filter).connect(gain).connect(roof)
    return {src,filter,gain:gain.gain}
  }
  const bed=layer('bandpass',1250)
  bed.src.start()
  let last=-1,priorCover=-1
  return (amount,boom,cover)=>{
    const now=ctx.currentTime
    if(Math.abs(priorCover-cover)>.016){
      roof.frequency.setTargetAtTime(263+15437*(1-cover)**2,now,.143)
      priorCover=cover
    }
    const rainfall=amount*(1-.927*cover)
    if(Math.abs(last-rainfall)>.01){
      bed.gain.setTargetAtTime(rainfall*.044,now,.31)
      last=rainfall
    }
    if(!boom)return
    for(const [delay,hz,level,tail] of [[0,790,.39,1.14],[.108,160,1.16,3.23],[.522,91,.94,5.87]]){
      const {src,filter,gain}=layer('lowpass',hz)
      const t=now+delay
      src.playbackRate.value=.87-delay*.32
      src.start(t,delay)
      filter.frequency.exponentialRampToValueAtTime(61,t+tail*.47)
      gain.setValueAtTime(0,t)
      gain.linearRampToValueAtTime(level*amount*(1.-.781*cover),t+.023+delay*.27)
      gain.exponentialRampToValueAtTime(.0001,t+tail)
      src.stop(t+tail)
    }
  }
}

export function squall(scene,clock,noise){
  arcLamps(scene,clock,noise)
  let manual=null
  let soundFx,last=-1,next=3.17,lit=-99,thunder=Infinity,number=0
  const v=weather.value
  return {
    get weather(){return v.x},
    setWeather(value){manual=Number.isFinite(value)?THREE.MathUtils.clamp(value,0,1):null},
    update(t,camera,sound,p){
      const phase=t%113
      v.x=manual??(.071+.91*smooth(phase,12,42)*(1-smooth(phase,65,102))+.018*Math.sin(t*.43))
      if(t<last){next=t+3.17;lit=-99;thunder=Infinity}
      last=t
      if(t>=next&&v.x>.62){
        lit=t
        const angle=number++*2.399+.52
        v.z=Math.cos(angle)
        v.w=Math.sin(angle)
        next=t+7.24+4.2*(1+v.w)
        thunder=t+1.53+.72*v.z
      }
      const age=t-lit
      v.y=age<2.1?(.81*Math.exp(-age*8)+.36*Math.exp(-Math.abs(age-.201)*15)+.13*Math.exp(-age*2.4))*v.x:0
      const boom=t>=thunder
      if(boom)thunder=Infinity
      if(!camera||sound?.state!=='playing'||!sound.effectsBus)return
      soundFx??=soundscape(sound.effectsBus)
      const cabin=p?.dancing||p?.tramRide||p?.elevated||p?.driving
      soundFx(v.x,boom,Math.max(roofCover(camera.position),cabin?.71:0))
    }
  }
}
