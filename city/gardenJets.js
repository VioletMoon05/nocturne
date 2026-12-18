import * as THREE from 'three'
import { TAU, sin, cos, tint } from './draft.js'
import { HAZE_GLSL } from '../render/ink.js'
import { enamel } from './opalGlass.js'

// One second of the hydraulic response plus room for the longest arc.
// All twelve pumps use the same signal with a different musical phase.
const pumpHz=12
const spoutVertex=/* glsl */`
  uniform float clock;
  uniform float phase;
  uniform float pressureLog[16];
  varying vec3 world;
  varying vec3 detail;
  varying vec3 glint;
  varying float mask;
  const float g=9.81;
  const float stepAngle=.5235987756;
  float boost(float age){
    float lag=clamp(age*${pumpHz}.+1.-phase,0.,14.999);
    int k=int(lag);
    return mix(pressureLog[k],pressureLog[k+1],fract(lag));
  }
  float pressure(float a,float t,float strength){
    float wave=.5+.5*sin(1.846*t-2.*a+.56*sin(1.1*t+a));
    return .476+.518*wave+.529*strength;
  }
  float duration(float vy,float y0){
    return (vy+sqrt(vy*vy+2.*g*(y0-.429)))/g;
  }
  void main(){
    // position.x is the station, y is age along the flight, z is side.
    // uv.x selects streams, mist or impact droplets. All share one draw.
    float i=position.x;
    bool low=i>=12.;
    float a=stepAngle*(mod(i,12.)+(low?.5:0.));
    vec2 axis=vec2(cos(a),sin(a)),crossAxis=vec2(-axis.y,axis.x);
    float t=position.y,side=position.z,kind=uv.x,seed=uv.y;
    float rate=low?1.897:1.296;
    float id=fract(seed*36.185);
    vec2 offset=vec2(0.);
    mask=1.;
    if(kind>0.){
      t=fract(clock*(rate+.491*id)+seed);
      offset=vec2(side,position.y);
    }
    // The pressure is sampled at launch, not on arrival. The drop under
    // gravity is solved for a fixed receiver, even during the midnight cue.
    float origin=low?3.456:1.18,end=low?2.12:2.752;
    float y0=low?.552:.597;
    float lag=.813*t;
    if(!low){
      float vy0=sqrt(2.*g*pressure(a,clock-lag,boost(lag)));
      lag=t*duration(vy0,y0);
    }
    float surge=boost(lag);
    float height=low?.282:pressure(a,clock-lag,surge);
    float vy=sqrt(2.*g*height);
    float flight=duration(vy,y0);
    float time=t*flight;
    float y=y0+time*(vy-.5*g*time);
    float r=mix(origin,end,t);
    float lateral=0.;
    float advect=clock-time;
    float turbulence=sin(advect*42.574+3.*a)+.426*cos(advect*78.1+a*4.);
    float onset=smoothstep(.253,.946,t);
    float spark=.5+.5*sin(advect*54.7+a*3.14);
    float size=(low?.017:.028)*(1.+.81*onset+.148*turbulence);
    lateral+=.021*turbulence*onset;
    y+=.015*onset*sin(advect*53.723-a);
    if(kind>.5&&kind<1.5){
      float spread=t*t*(low?.053:.137);
      r+=spread*sin(seed*317.194);
      y+=spread*cos(seed*181.53);
      lateral+=spread*(sin(seed*162.159)-.051);
      size=(.004+.013*id)*(.673+.574*spark);
      mask=smoothstep(.13,.67,t)*(1.-smoothstep(.916,1.,t));
    }else if(kind>=1.5){
      float fall=.72+1.282*id;
      float age=t*(2.*fall/g);
      y=.434+age*(fall-.5*g*age);
      r=end+(.073+.237*id)*t*sin(seed*391.111);
      lateral=(.082+.336*id)*t*cos(seed*391.111);
      size=.004+.019*fract(seed*79.13);
      mask=1.-smoothstep(.631,1.,t);
    }
    vec2 ground=axis*r+crossAxis*lateral;
    vec3 point=vec3(ground.x,y,ground.y);
    vec3 eye=cameraPosition-(modelMatrix*vec4(point,1.)).xyz;
    float dist=max(.001,length(eye));
    eye/=dist;
    vec3 velocity=vec3(axis.x*(end-origin),flight*(vy-g*time),axis.y*(end-origin));
    vec3 tangent=normalize(velocity);
    vec3 edge=cross(tangent,eye);
    edge*=inversesqrt(max(.000001,dot(edge,edge)));
    float minRadius=dist*.00055;
    mask*=min(1.,size/minRadius);
    size=max(size,minRadius);
    if(kind<.5) {
      point+=side*edge*size;
      mask*=1.-.374*onset;
    }else{
      vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
      vec3 up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
      vec2 flow=kind>1.5?vec2(0.,1.):vec2(dot(tangent,right),dot(tangent,up));
      float stretch=length(flow);
      flow=stretch>.001?flow/stretch:vec2(0.,1.);
      vec2 trail=vec2(flow.y,-flow.x)*offset.x+(1.+.67*stretch)*flow*offset.y;
      point+=size*(right*trail.x+up*trail.y);
    }
    world=(modelMatrix*vec4(point,1.)).xyz;
    vec3 halfV=normalize(eye+normalize(vec3(-ground.x,3.763-y,-ground.y)));
    float flare=pow(max(0.,1.-abs(dot(halfV,tangent))),14.);
    glint=vec3(spark,flare,min(1.,(low?.93:.15)+.251*surge));
    detail=vec3(side,kind<.5?t:offset.y,kind);
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }
`
const spoutFragment=/* glsl */`
  ${HAZE_GLSL}
  varying vec3 world;
  varying vec3 detail;
  varying vec3 glint;
  varying float mask;
  void main(){
    float side=detail.x;
    float age=detail.y;
    float flux=.54+.46*glint.x;
    vec3 color=mix(vec3(.142,.628,.869),vec3(.98,.731,.399),glint.z);
    float alpha=mask;
    if(detail.z<.5) {
      float core=exp(-14.5*(side+.412)*(side+.412));
      float edge=exp(-28.*(side-.69)*(side-.69));
      float fade=smoothstep(.328,.948,age);
      color*=.22+1.133*core+.592*edge;
      color+=vec3(.624,.89,.931)*flux*(.333*core+glint.y);
      color+=vec3(.331,.751,.91)*fade*flux;
      alpha*=.47+.224*glint.x+.19*core;
      alpha*=1.-smoothstep(.731,1.,abs(side));
    }else{
      alpha*=1.-smoothstep(.121,.95,dot(detail.xy,detail.xy));
      color+=vec3(.793,.743,.59)*flux*flux;
    }
    gl_FragColor=vec4(haze(color,world,.28),alpha);
    #include <colorspace_fragment>
  }
`

export function gardenJets(ctx,group,clock) {
  const positions=[],uv=[],indices=[]
  const row=(i,t,kind,seed)=>{
    const k=positions.length/3
    positions.push(i,t,-1,i,t,1)
    uv.push(kind,seed,kind,seed)
    if(t>0)indices.push(k-2,k-1,k,k-1,k+1,k)
  }
  for(let i=0;i<24;i++){
    for(let j=0;j<=40;j++)row(i,j/40,0,0)
    for(let j=0;j<48;j++){
      const seed=i*1.301399+j*.71379
      const kind=j<28?1:2
      for(const s of [-1,1])row(i,s,kind,seed)
    }
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),3.829)
  const history=new Float32Array(16),phase={value:0}
  const mat=new THREE.ShaderMaterial({
    uniforms:{clock,phase,pressureLog:{value:history}},vertexShader:spoutVertex,fragmentShader:spoutFragment,
    transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false
  })
  const water=new THREE.Mesh(g,mat)
  water.name='Meridian • illuminated fountain jets'
  water.position.set(49,96,1.5)
  group.add(water)
  const night=ctx.midnight
  if(night)ctx.updates.push((dt)=>{
    // A burst of fireworks opens the valve. Pressure ripples up the jets
    // and decays through their tails as the last volley ends.
    const target=night.active?Math.min(1,night.energy*.861+.21):0
    phase.value+=Math.min(1.25,dt)*pumpHz
    while(phase.value>=1){
      phase.value--
      history.copyWithin(1,0)
      history[0]+=(target-history[0])*.363
    }
  })
}

const gold=0xcc8c56,brass=0x825039

// Nozzles, bronze lamp shoes and the enamel ribbon around the existing
// lapis basin. The illuminated slots are recessed into the raised band.
export function fountainJewels(d){
  for(let j=0;j<12;j++)d.at(0,0,0,TAU*j/12,()=>{
    const r=1.18
    d.column(0,.391,r,.127,.074,brass,'metal',.119,10)
    d.column(0,.462,r,.113,.087,0x173342,'metal',.067,10)
    d.column(0,.55,r,.069,.045,gold,'metal',.054,10)
    d.disc(0,.596,r,.031,.031,0x5adaeb,'shade',9)
    const edge=3.505
    d.column(0,.526,edge,.201,.031,brass,'metal',.186,10)
    d.column(0,.556,edge,.19,.028,gold,'metal',.151,10)
    for(let i=0;i<6;i++){
      const p=(k,s,h)=>[s*sin(TAU*k/6),h,edge+s*cos(TAU*k/6)]
      const a=p(i,.158,.544),b=p(i+.5,.162,.686),m=p(i+1,.158,.544),q=p(i+.5,.188,.582)
      enamel(d,[a,b,q],[0x753225,0xd7944b,0x3e2d33])
      enamel(d,[q,b,m],[0xd8964a,0xffbe73,0x996237])
      d.rod(a,b,.011,brass,'metal',4)
    }
    for(let i=0;i<8;i++){
      const theta=(i+.5)*TAU/96
      const p=(k,y,r)=>[r*sin(theta+k*TAU/96),y,r*cos(theta+k*TAU/96)]
      const a=p(-.5,.092,3.612),b=p(.5,.092,3.612),m=p(0,.286,3.652)
      const q=p(0,.183,3.691)
      enamel(d,[a,q,m],[0x102335,0x496165,0xae724c])
      enamel(d,[q,m,b],[0x131a23,0x214851,0x362335])
      d.rod(a,m,.009,brass,'metal',4)
      d.rod(m,b,.008,gold,'metal',4)
      if(i%2!==1)continue
      d.rod(p(0,.259,3.665),p(0,.168,3.707),.009,tint(0x8be9fe,.52),'shade',4,.017)
    }
  })
  for(const [r,y] of [[3.613,.092],[3.65,.292],[.755,.596],[.54,1.113]])d.ring(0,y,0,r,.022,brass,'metal',r>3?72:24)
}
