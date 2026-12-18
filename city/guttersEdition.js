import * as THREE from 'three'
import { LAMP_BANK_GLSL } from '../render/ink.js'
import { WALK } from './navigation.js'
import { galley, streetProof } from './guttersPress.js'

const title='Star Avenue • the late edition'
// A wet strip stays against the ground. From that fold to the loose
// edge the sheet turns through a circular arc, preserving its length.
const vertexShader=/* glsl */ `
  attribute vec4 paper;
  attribute vec4 fold;
  attribute vec3 fixture;
  attribute vec2 reverse;
  uniform vec4 gust;
  uniform float clock;
  ${LAMP_BANK_GLSL}
  varying vec4 fibre;
  varying vec4 dye;
  varying float soften;
  void main() {
    vec3 p=position;
    float u=paper.x,v=paper.y;
    bool shadow=paper.w<.0;
    bool dirt=paper.w==.0;
    vec2 along=fold.xy;
    vec2 across=vec2(along.y,-along.x);
    float rag=fract(fold.z*49.3);
    float wind=paper.z<.0?.0:gust[int(max(.0,paper.z))];
    float whip=.894+.143*sin(clock*14.3+5.4*u+rag)+.074*sin(clock*22.3-3.7*u);
    float swing=wind*whip;
    float corner=mix(u,1.-u,step(.551,rag));
    float turn=fold.w*(.126+.943*corner*corner)+swing*(.878+.957*corner);
    float grip=.29-.107*corner;
    float loose=max(.0,v-grip);
    float angle=max(.001,turn*loose/(1.-grip));
    float c=cos(angle),s=sin(angle);
    float lengthToFold=loose*fold.z;
    float crease=.044*abs(u-.47)+.0075*(1.+sin(13.46*u+7.*v+rag*8.));
    float height=.0034+fold.z*crease+lengthToFold*(1.-c)/angle;
    p.xz+=along*(lengthToFold*(s/angle-1.));
    p.y+=dirt?.0019:height;
    float fade=1.-smoothstep(10.,18.4,distance(cameraPosition,p));
    fibre=vec4(uv,reverse);
    soften=.0;
    if(shadow) {
      // Each triangle casts the same torn, perforated silhouette. Clip
      // projected edges at the riser so no corner hovers over the street.
      p.xz+=(p.xz-fixture.xz)*(height/max(.2,fixture.y-p.y));
      if(position.y>.01)p.z=position.z<24.?min(16.998,p.z):max(31.002,p.z);
      else p.z=clamp(p.z,17.002,30.998);
      p.y=position.y+.0022;
      soften=min(3.2,height*19.);
      dye=vec4(.002,.002,.008,fade*(.688-.557*smoothstep(.0,.23,height)));
    } else if(dirt) {
      dye=vec4(color,fade*.71);
    } else {
      vec2 tilt=-along*s-across*(.059*sign(u-.47)+(.09+.111*wind)*s);
      vec3 n=normalize(vec3(tilt.x,c,tilt.y));
      vec3 light=vec3(.412,.402,.473);
      vec3 ray=normalize(cameraPosition-p);
      float sheen=.0;
      for(int i=0;i<nLit;i++) {
        vec3 d=nLight[i].xyz-p;
        float q=max(.01,dot(d,d));
        float f=1.-q*nLight[i].w;
        if(f<=0.)continue;
        vec3 key=d*inversesqrt(q);
        vec3 power=nPower[i]*f*f;
        light+=power*(.072+.531*max(.0,dot(n,key)));
        sheen+=power.r*smoothstep(.94,.999,dot(n,normalize(key+ray)))*.117;
      }
      float face=dot(n,normalize(fixture-p));
      light*=.754+.376*max(.0,face);
      dye=vec4(color*(light+sheen)*(.851+.149*smoothstep(.0,.038,height)),fade);
    }
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }
`
const fragmentShader=/* glsl */ `
  uniform sampler2D press;
  varying vec4 fibre;
  varying vec4 dye;
  varying float soften;
  void main() {
    vec4 paperInk=texture2D(press,fibre.xy,soften);
    if(!gl_FrontFacing)paperInk.rgb=mix(paperInk.rgb,texture2D(press,fibre.zw).rgb,.853);
    gl_FragColor=vec4(dye.rgb*paperInk.rgb,dye.a*paperInk.a);
    #include <colorspace_fragment>
  }
`

// A small number of printed objects. Distances measured to the centre
// of each piece. The gutters are 0.12 m below the feet of the lamps.
function dress(sheet,grit) {
  sheet('front',-5.491,16.641,2.569,.426,.523,.975,0)
  sheet('oak',-5.854,16.733,.664,.137,.438,.81)
  sheet('fan',-5.221,16.831,-.521,.152,.773,.78)
  grit(-5.724,17.093,.787)
  sheet('transfer',5.305,17.216,.294,.077,.557,.694)
  sheet('fan',5.044,17.131,-.842,.156,.719,.891)
  grit(5.106,17.158,.633)
  // Just beyond the front wheel of the roadster.
  sheet('flyer',10.932,16.624,-1.981,.313,.796,.923,1)
  sheet('oak',11.089,16.824,1.281,.185,.938,.663)
  sheet('fan',10.789,17.147,-.932,.192,.273,.877)
  grit(10.786,17.148,.873)
  sheet('transfer',11.236,29.458,-.872,.071,.774,.752)
  sheet('oak',11.498,29.507,-2.776,.196,.386,.751)
  grit(11.31,29.551,.668)
  // The long break between the posts is the clear crossing.
  sheet('arcadia',36.961,17.243,-2.139,.243,.641,.924)
  sheet('fan',36.728,17.136,-1.654,.157,.476,.89)
  grit(36.851,17.112,.579)
  sheet('oak',36.989,30.823,1.66,.192,1.016,.884)
  sheet('oak',37.169,30.844,2.91,.141,.812,.642)
  grit(37.126,30.877,.766)
  // The streetcar passes under the review of the picture opposite.
  sheet('arts',41.839,30.652,1.334,.436,.789,.972,2)
  sheet('fan',42.046,30.856,-2.701,.124,.699,.883)
  sheet('oak',41.502,30.695,-.481,.177,.92,.68)
  grit(41.819,30.849,.957)
  sheet('left',44.574,31.439,-.478,.084,.434,1.051)
  sheet('right',44.746,31.356,.314,.089,.706,.941)
  sheet('fan',44.972,31.218,1.028,.141,.584,.722)
  sheet('transfer',48.891,30.754,-.168,.087,.522,.872,3)
  sheet('fan',49.116,30.88,-1.776,.154,.833,.894)
  grit(49.191,30.864,.681)
  sheet('oak',58.706,30.283,1.664,.159,.625,.754)
  grit(58.59,30.326,.551)
}

// The nearest practical above each sheet is fixed. Choose it once all
// the street standards and shop lights have been fitted.
function source(x,z,lights) {
  let key=null,peak=.0
  for(const l of lights) {
    if(l.y<2.34||l.y>8.71||l.radius<2.)continue
    const a=x-l.x,b=z-l.z
    if(Math.abs(a)>10||Math.abs(b)>10)continue
    const r=a*a+b*b+l.y*l.y
    const score=(l.strength??1)*Math.max(0.,1.-r/(l.radius*l.radius+26))/(1.+.041*r)
    if(score>peak){peak=score;key=l}
  }
  if(key)return key
  const block=48*Math.round(x/48)
  return {x:block+Math.sign(x-block)*12.1,y:4.754,z:z<24?17.006:30.994}
}

export function lateEdition(ctx) {
  const press=streetProof(ctx)
  const gust=new THREE.Vector4(),clock={value:0}
  const material=new THREE.ShaderMaterial({
    name:title,transparent:true,side:THREE.DoubleSide,depthWrite:false,
    vertexColors:true,forceSinglePass:true,toneMapped:false,vertexShader,fragmentShader,
    uniforms:{...ctx.ink.lightUniforms,press:{value:press},clock,gust:{value:gust}}
  })
  const positions=[],tints=[],uv=[],reverse=[],paper=[],fold=[],sites=[],springs=[]
  const widths={front:.747,arts:.747,flyer:.765,transfer:2.09,left:2.3,right:2.29,arcadia:.467,oak:.529,fan:.676}
  function sheet(id,x,z,a,size,curl,dye,slot=-1,width=0) {
    const soil=width>0,w=soil?width:size*widths[id]
    const back=id==='flyer'?'table':id==='arts'||id==='front'?'notices':null
    const y=z<17||z>31?WALK:0
    const sx=Math.sin(a),cz=Math.cos(a)
    const cols=soil?1:size>.27?7:3,rows=soil?1:size>.27?12:5
    const indices=[],start=positions.length/3
    for(const layer of soil?[0]:[-1,1]){
      const base=positions.length/3
      for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++) {
        const u=i/cols,v=j/rows
        const dx=(u-.5)*w,dz=(v-.5)*size
        positions.push(x+dx*cz+dz*sx,y,z+dz*cz-dx*sx)
        tints.push(dye,.963*dye,.907*dye)
        uv.push(...galley(id,u,v))
        reverse.push(...(back?galley(back,u,1.-v):galley(id,u,v)))
        paper.push(u,v,slot,layer)
        fold.push(sx,cz,size,curl)
        if(i===cols||j===rows)continue
        const k=base+j*(cols+1)+i
        indices.push(k,k+cols+1,k+1,k+1,k+cols+1,k+cols+2)
      }
    }
    sites.push({x,z,indices:new Uint16Array(indices),start,end:positions.length/3})
    if(slot>=0)springs[slot]={x,z,dir:z<24?-1:1,speed:0,lift:0}
  }
  dress(sheet,(x,z,w)=>sheet(x<12?'silt':'chaff',x,z,0,.163,0,.528,-1,w))
  const geometry=new THREE.BufferGeometry()
  const fixtures=new THREE.BufferAttribute(new Float32Array(positions.length),3)
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(tints,3))
  geometry.setAttribute('fixture',fixtures)
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  geometry.setAttribute('reverse',new THREE.Float32BufferAttribute(reverse,2))
  geometry.setAttribute('fold',new THREE.Float32BufferAttribute(fold,4))
  geometry.setAttribute('paper',new THREE.Float32BufferAttribute(paper,4))
  const index=new THREE.BufferAttribute(new Uint16Array(sites.reduce((n,s)=>n+s.indices.length,0)),1)
  index.setUsage(THREE.DynamicDrawUsage)
  geometry.setIndex(index)
  const mesh=new THREE.Mesh(geometry,material)
  mesh.name=title
  mesh.visible=false
  ctx.scene.add(mesh)
  ctx.reflectionLimits.push({mesh})
  let fitted=false
  const last=new THREE.Vector3(0,1e5,0)
  ctx.updates.push((dt,t,people)=>{
    const eye=ctx.camera.position
    if(eye.distanceToSquared(last)>.883){
      let n=0
      if(eye.y<20)for(const s of sites){
        if((s.x-eye.x)**2+(s.z-eye.z)**2+eye.y**2>20**2)continue
        index.array.set(s.indices,n)
        n+=s.indices.length
      }
      if(n) {
        index.clearUpdateRanges()
        index.addUpdateRange(0,n)
        index.needsUpdate=true
      }
      geometry.setDrawRange(0,n)
      if(!n&&mesh.visible){
        for(const s of springs)s.speed=s.lift=0
        gust.set(0,0,0,0)
      }
      mesh.visible=n>0
      last.copy(eye)
    }
    if(!mesh.visible)return
    if(!fitted){
      for(const s of sites){
        const lamp=source(s.x,s.z,ctx.lights)
        for(let k=s.start;k<s.end;k++)fixtures.setXYZ(k,lamp.x,lamp.y,lamp.z)
      }
      fixtures.needsUpdate=true
      fitted=true
    }
    clock.value=t
    // A short bow wave and a weaker pull at the rear platform. The
    // pressure falls to zero while a car is held at a stop.
    const trams=people?.roadCast?.trams||[]
    for(let i=0;i<springs.length;i++){
      const s=springs[i]
      let wind=0
      for(const car of trams) {
        if(car.dir!==s.dir||car.speed<.26)continue
        const x=(car.position.x-s.x)*s.dir
        const nose=Math.max(0.,1.-Math.abs(x+4.681)*.265)
        const tail=Math.max(0.,1.-Math.abs(x-5.693)*.217)
        wind=Math.max(wind,(nose+.841*tail)*Math.min(1.,car.speed/6.3))
      }
      const elapsed=Math.min(.083,dt),count=Math.ceil(elapsed/.013)
      for(let j=0;j<count;j++){
        const step=elapsed/count
        s.speed+=step*(184*(wind-s.lift)-15.53*s.speed)
        s.lift+=step*s.speed
      }
      gust.setComponent(i,Math.max(.0,s.lift))
    }
  })
}
