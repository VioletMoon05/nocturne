import * as THREE from 'three'
import { apronGLSL, apronDistance, apronDrop } from './aprons.js'
import { WALK } from './navigation.js'

const count=14, tracks=24, life=.591, drying=3.47
const point=()=>({x:0,z:0,fx:0,fz:0,y:0,time:-10,power:0,depth:0,dx:0,dz:0})

// The heel touches the same water as the tyre. Read the two CPU-backed
// height plates once at impact, never a pixel from the reflection buffer.
function read(texture,x,z,channel=0){
  const {data,width:n}=texture.image
  const u=(x-Math.floor(x))*n-.5,v=(z-Math.floor(z))*n-.5
  const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j
  const l=(i+n)%n,r=(i+1)%n,top=(j+n)%n*n,bt=(j+1)%n*n
  const p=(top+l)*4+channel,q=(top+r)*4+channel
  const s=(bt+l)*4+channel,t=(bt+r)*4+channel
  return ((data[p]*(1-a)+data[q]*a)*(1-b)+(data[s]*(1-a)+data[t]*a)*b)/255
}
function depth(marks,hollows,x,z,walk,impact=false){
  const a=x*.0153,b=z*.0153,c=x*.0726,d=z*.0726
  const coarse=x*.00263,fine=z*.00263
  const tide=.61*read(marks,coarse,fine)+.23*read(marks,a,b)+.16*read(marks,c,d,2)
  const blue=read(marks,a,b,2)
  const u=x+.048*(read(marks,a,b,1)-.5)+.473*(read(marks,coarse,fine)-.5)
  const v=z+.048*(blue-.5)+.473*(read(marks,coarse,fine,1)-.5)
  const height=read(hollows,(.829*u-.559*v)*.1973,(.559*u+.829*v)*.1973)
  const eave=Math.abs(x+24)
  const smooth=THREE.MathUtils.smoothstep
  const bed=height-.557+.631*(tide-.5)+.041*(blue-.5)+.066*(read(marks,c,d,1)-.5)
  const water=bed-.082*(1-smooth(eave,2.997,4.422))+.073*(1-smooth(Math.abs(eave-3.735),.04,.697))
  let side=apronDistance(x,z)
  if(side===null){
    const u=Math.abs(x-48*Math.round(x/48)),v=Math.abs(z-48*Math.round(z/48))
    side=Math.hypot(Math.max(0,u-15.2),Math.max(0,v-15.2))-1.8
  }
  const drain=1.-smooth(Math.abs(side-.24),.035,.47)
  const rail=1.-smooth(Math.abs(Math.abs(Math.abs(z-24)-3.3)-.7175),.041,.069)
  const level=water+.093*drain-.156*rail-(walk?.028:0)
  // A hard contact can lift the film from damp grains. A passing shoe
  // needs a deeper pool to throw an arc of water.
  return impact?smooth(level,-.176,.079):smooth(level,-.066,.087)
}

function streetEdge(x,z){
  if(x>161||x< -178||Math.abs(z)>178||Math.abs(x)<2.01&&z>13&&z<17.01)return 0
  return Math.max(Math.abs(x-48*Math.round(x/48)),Math.abs(z-48*Math.round(z/48)))
}

const vertex=/* glsl */ `
  uniform mat4 mirror;
  attribute vec4 strike;
  attribute vec4 bias;
  attribute vec2 incline;
  varying vec4 signal;
  varying vec4 glass;
  varying vec3 ground;
  void main(){
    vec2 q=position.xy,dir=bias.xy,side=vec2(dir.y,-dir.x);
    float power=bias.z,depth=bias.w,t=strike.w;
    float kind=position.z;
    vec3 p=strike.xyz;
    signal=vec4(q,t,depth);
    ground=vec3(p.x,p.z,p.y);
    if(depth<.0){
      // A transferred print reuses the same ring quad and has no spray.
      if(kind>.5){
        gl_Position=vec4(2.,2.,2.,1.);
        glass=vec4(.0);
        return;
      }
      vec2 spread=side*q.x*.081*sign(power)+dir*q.y*.167;
      p.xz+=spread;
      p.y+=.0027+dot(incline,spread);
      ground.xy=p.xz;
      signal.w=-depth;
      power=-abs(power);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }else if(kind<.5){
      vec2 spread=side*q.x*(.224+.141*power)+dir*(q.y*(.272+.17*power)+t*.091*power);
      p.xz+=spread;
      p.y+=.0038+dot(incline,spread);
      ground.xy=p.xz;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }else{
      // Short ballistic arc, brightest as the bead clears the toe.
      vec3 seed=fract(vec3(p.xz,kind)*vec3(.1031,.103,.0973));
      seed+=dot(seed,seed.yzx+33.33);
      vec3 chip=fract((seed.xxy+seed.yzz)*seed.zyx);
      float angle=(.487+1.871*chip.x)*(mod(kind,2.)*2.-1.);
      vec2 fan=sin(angle)*side+cos(angle)*dir;
      float age=t*.591-.028*chip.y;
      float vy=(.328+.901*power)*(.73+.837*chip.z);
      float rise=age*(vy-4.905*age);
      if(rise<.0){
        gl_Position=vec4(2.,2.,2.,1.);
        glass=vec4(.0);
        return;
      }
      float speed=(.52+.987*power)*(.48+.658*chip.y);
      p.xz+=fan*(.068+age*speed);
      p.y+=rise;
      vec4 eye=viewMatrix*vec4(p,1.);
      vec3 travel=mat3(viewMatrix)*vec3(fan.x*speed,vy-9.81*age,fan.y*speed);
      vec2 arc=travel.xy+travel.z*eye.xy/max(.021,-eye.z);
      vec2 longAxis=normalize(arc+vec2(.0001));
      float rad=.0031+.0034*chip.z+.0044*power;
      eye.xy+=rad*(q.x*.817*vec2(-longAxis.y,longAxis.x)+
        q.y*longAxis*(1.+.764*min(2.,length(arc))));
      gl_Position=projectionMatrix*eye;
      signal.w=-depth*(.446+.643*chip.x)*smoothstep(.0,.019,rise);
    }
    vec4 coord=mirror*vec4(p.x,-.74*ground.z,p.z,1.);
    glass=vec4(coord.xy,coord.w,power);
  }
`
const fragment=/* glsl */ `
  uniform sampler2D reflection;
  uniform sampler2D marks;
  uniform float wet;
  varying vec4 signal;
  varying vec4 glass;
  varying vec3 ground;
  ${apronGLSL}
  vec4 transfer(vec2 q,vec2 uv,vec2 p,float age){
    // The rounded toe and square heel take most of the water. A thinner
    // outer edge joins them. Fine heel grooves leave dry slivers of stone.
    vec2 grain=texture2D(marks,p*.411).ga-.5;
    vec2 front=(q-vec2(.047+.097*q.y,.362))/vec2(.687,.547);
    float toe=(length(front)-1.)*.56;
    vec2 back=abs(q-vec2(-.061,-.536))-vec2(.299,.138);
    float heel=length(max(back,.0))-.209;
    vec2 bridge=(q-vec2(-.391,-.169))/vec2(.173,.38);
    float arch=(length(bridge)-1.)*.213;
    float d=min(min(toe,heel),arch)+.133*grain.x+.116*grain.y;
    float aa=clamp(.613*fwidth(d),.021,.276);
    float pad=1.-smoothstep(-aa,aa,d);
    float rim=1.-smoothstep(.031,.089+aa,abs(d+.076));
    float tread=abs(fract(q.y*7.3+.314*abs(q.x))-.5);
    float groove=(1.-smoothstep(.029,.113+aa,tread))*(1.-smoothstep(.081,.213,aa));
    float grip=clamp(.738+.696*grain.x+.38*grain.y+.406*rim-.42*groove,.0,1.);
    float dry=smoothstep(.0,.069,age)*(1.-smoothstep(.21,1.,age));
    vec3 image=texture2D(reflection,uv+grain*vec2(.002,.008)).rgb;
    vec3 colour=vec3(.004,.006,.016)+image*(.042+.232*rim);
    return vec4(colour,pad*grip*dry);
  }
  void main(){
    vec2 uv=glass.xy/max(.001,glass.z)*.5+.5;
    vec2 margin=min(uv,1.-uv);
    float mask=wet*smoothstep(.0,.026,min(margin.x,margin.y));
    float power=glass.w,depth=signal.w,t=signal.z;
    vec3 color;
    float alpha;
    if(depth<.0){
      float r=dot(signal.xy,signal.xy);
      float bead=1.-smoothstep(.12,1.,r);
      vec3 glint=texture2D(reflection,uv).rgb;
      color=vec3(.377,.46,.643)+1.234*glint;
      alpha=-depth*mask*bead*(.52+.48*power);
    }else if(power<.0){
      vec2 p=ground.xy;
      vec2 corner=abs(mod(p+24.,48.)-24.);
      if(apronEdge(p,corner)*(ground.z>.018?1.:-1.)<.0)discard;
      vec4 sole=transfer(signal.xy,uv,p,t);
      color=sole.rgb;
      alpha=mask*sole.a*depth*(.504-.216*power);
    }else{
      vec2 p=ground.xy;
      vec2 corner=abs(mod(p+24.,48.)-24.);
      float wetSide=apronEdge(p,corner)*(ground.z>.018?1.:-1.);
      if(wetSide<.0)discard;
      float rough=texture2D(marks,p*.211).b-.5;
      float radius=length(signal.xy);
      float crest=radius-(.131+t*(1.36-.573*t))+.104*rough;
      float width=.033+.047*t+.521*fwidth(radius);
      float k=crest/width;
      float m=k+2.71;
      float ridge=exp2(-k*k)+.391*exp2(-m*m);
      float wave=k*exp2(-k*k*.46)+.46*m*exp2(-m*m*.484);
      vec2 gradient=normalize(vec2(dFdx(radius),dFdy(radius))+.00001);
      vec3 sheen=texture2D(reflection,uv+wave*gradient*vec2(.031,.088)).rgb;
      color=sheen*(.56+1.84*ridge)+vec3(.012,.021,.033)+ridge*vec3(.125,.132,.174);
      float foam=clamp(.804+1.36*rough,.124,1.);
      float age=1.-smoothstep(.097,.957,t);
      alpha=mask*age*foam*depth*(.359+.634*power)*(.923*ridge+.598*abs(wave));
    }
    gl_FragColor=vec4(color,alpha);
    #include <colorspace_fragment>
  }
`

export function passingFeet(ctx,water){
  const geometry=new THREE.InstancedBufferGeometry(),vertexList=[],triangles=[]
  for(let j=0;j<10;j++){
    const i=4*j
    vertexList.push(-1,-1,j,1,-1,j,-1,1,j,1,1,j)
    triangles.push(i,i+1,i+2,i+2,i+1,i+3)
  }
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertexList,3))
  geometry.setIndex(triangles)
  function field(name,width=4){
    const attr=new THREE.InstancedBufferAttribute(new Float32Array(width*(count+tracks)),width)
    attr.setUsage(THREE.DynamicDrawUsage)
    geometry.setAttribute(name,attr)
    return attr
  }
  const strike=field('strike'),bias=field('bias'),incline=field('incline',2)
  const {wet,mirror,reflection,marks,hollows,curbLines}=water.uniforms
  const paint=new THREE.ShaderMaterial({
    vertexShader:vertex,fragmentShader:fragment,
    uniforms:{wet,mirror,reflection,marks,curbLines},
    transparent:true,side:THREE.DoubleSide,forceSinglePass:true,depthWrite:false,toneMapped:false
  })
  const mesh=new THREE.Mesh(geometry,paint)
  mesh.name='Rain • passing feet'
  mesh.frustumCulled=mesh.visible=false
  mesh.renderOrder=2
  ctx.scene.add(mesh)
  water.hide(mesh)
  const history=Array.from({length:count+tracks},point)
  const memory=()=>Array.from({length:7},()=>({x:0,z:0,raised:0,used:false,film:[0,0]}))
  let past=memory(),now=memory(),last=0,cursor=0,trail=0
  function stamp(x,y,z,edge,fx,fz,power,film,time){
    const a=film<0?history[count+trail]:history[cursor]
    if(film<0)trail=(trail+1)%tracks
    else cursor=(cursor+1)%count
    a.x=x;a.y=y;a.z=z;a.fx=fx;a.fz=fz
    a.time=time;a.power=power;a.depth=film
    if(y>0&&edge>15){
      a.y=WALK-apronDrop(x,z)
      a.dx=(apronDrop(x-.126,z)-apronDrop(x+.126,z))/.252
      a.dz=(apronDrop(x,z-.126)-apronDrop(x,z+.126))/.252
    }else a.dx=a.dz=0
  }
  // A hand, heel or other single impact shares the same travelling
  // crest and droplets. Only the walking cycle transfers a rubber sole.
  water.impact=(x,z,fx,fz,power=1)=>{
    if(wet.value<=.001||power<=0||!Number.isFinite(x+z+fx+fz+power))return false
    const edge=streetEdge(x,z)
    if(edge<13.084)return false
    const y=ctx.nav.floor(x,WALK,z)
    if(y<0||y>WALK||y>0&&Math.abs(y-WALK+apronDrop(x,z))>.001)return false
    // A palm can straddle a dry rail and its wet flange. Sample the
    // other edges of the same contact without shifting the splash.
    const layer=(u,v)=>depth(marks.value,hollows.value,u,v,y>0,true)
    const centre=layer(x,z)
    const film=centre>.65?centre:Math.max(centre,.625*Math.max(
      layer(x-.066,z),layer(x+.066,z),layer(x,z-.066),layer(x,z+.066)))
    if(film<.085)return false
    const length=Math.hypot(fx,fz)
    if(length<.001){fx=0;fz=1}
    else {fx/=length;fz/=length}
    stamp(x,y,z,edge,fx,fz,Math.min(1,power),film,water.uniforms.clock.value)
    return true
  }
  return (dt,time,samples,n)=>{
    mesh.visible=false
    const eye=ctx.camera.position
    if(time<=0||dt<=0||eye.y>6.35||eye.y<.1||eye.x>174){
      if(eye.y>6.35||eye.x>174)last=0
      return
    }
    for(let i=0;i<n;i++){
      const k=i*12,q=now[i]
      q.x=(samples[k+3]+samples[k+9])*.5
      q.z=(samples[k+5]+samples[k+11])*.5
      q.used=false
      q.raised=0
      q.film[0]=q.film[1]=0
      if((q.x-eye.x)**2+(q.z-eye.z)**2>10.5**2)continue
      let nearest=.762**2,prior=null
      for(let j=0;j<last;j++){
        const b=past[j]
        if(b.used)continue
        const d=(b.x-q.x)**2+(b.z-q.z)**2
        if(d<nearest){nearest=d;prior=b}
      }
      if(!prior)continue
      prior.used=true
      const speed=Math.sqrt(nearest)/dt
      const power=Math.min(1,.112+.171*speed)
      for(let foot=0;foot<2;foot++){
        const j=k+foot*6,bit=1<<foot
        const x=samples[j+3],z=samples[j+5],y=ctx.nav.floor(x,samples[j+4],z)
        if(y<0||y>WALK||y>0&&Math.abs(y-WALK+apronDrop(x,z))>.001)continue
        q.film[foot]=prior.film[foot]*Math.max(0,1-.391*dt)
        const gap=Math.min(samples[j+1],samples[j+4])-y
        if(gap>.042||(prior.raised&bit)&&gap>.021){q.raised|=bit;continue}
        if(!(prior.raised&bit)||speed<.27||gap<-.041)continue
        const u=samples[j]-x,v=samples[j+2]-z
        const scale=1/Math.max(.048,Math.hypot(u,v))
        const px=x+.452*u,pz=z+.452*v
        const edge=streetEdge(px,pz)
        if(edge<13.084)continue
        const film=depth(marks.value,hollows.value,px,pz,y>0)
        // Water carried by this particular sole transfers on the next
        // dry stone. Never paint footprints on a deep standing pool.
        const carry=q.film[foot]
        const deposit=Math.min(1,carry+.43*film)*(1.-film*.968)
        q.film[foot]=Math.max(film,carry*.483)
        if(film>=.085)stamp(px,y,pz,edge,u*scale,v*scale,power,film,time)
        if(deposit>=.096)stamp(px,y,pz,edge,u*scale,v*scale,foot?power:-power,-deposit,time)
      }
    }
    last=n
    const saved=past
    past=now;now=saved
    let active=0
    for(const a of history){
      const age=(time-a.time)/(a.depth<0?drying:life)
      if(age>=1||age<0)continue
      if((a.x-eye.x)**2+(a.z-eye.z)**2>11.5**2)continue
      strike.setXYZW(active,a.x,a.y,a.z,age)
      bias.setXYZW(active,a.fx,a.fz,a.power,a.depth)
      incline.setXY(active,a.dx,a.dz)
      active++
    }
    geometry.instanceCount=active
    if(!active)return
    strike.needsUpdate=bias.needsUpdate=incline.needsUpdate=true
    mesh.visible=true
  }
}
