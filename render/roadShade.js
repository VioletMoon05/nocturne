import * as THREE from 'three'

// Pneumatic tyres interrupt a puddle, and a covered coupé intercepts
// spill light above and to the side of its footprint. Record those two
// occlusions independently so that a reflected shop sign can survive the
// latter. The lamps move with the axles, all distances are in metres.
const count=36,span=37.5,resolution=600
export const ROAD_SHADE=/* glsl */ `
  uniform sampler2D slip;
  uniform vec3 slipBounds;
  vec3 roadShadow(vec3 c,vec3 p,float d,float land) {
    if(slipBounds.z==0.||p.y<-.14||p.y>1.73||d>19.1)return c;
    vec2 st=(p.xz-slipBounds.xy)*slipBounds.z;
    float radius=dot(st,st);
    if(radius>=.247)return c;
    vec4 q=textureLod(slip,st+.5,.0);
    float air=1.-smoothstep(.159,.241,radius);
    // Both wheel courses rise through the arcade, reaching .378 m
    // at the high point. Follow their slope up to the raised walkway.
    float deck=land*(1.-smoothstep(.451,.516,p.y));
    float foot=deck*air;
    float reflected=1.-.379*smoothstep(.02,.16,p.y);
    float high=smoothstep(.131,.853,max(c.r,max(c.g,c.b)));
    // The underbody filters both the eaves and the direct shop light.
    float occlusion=q.r*foot;
    float reach=q.g*foot;
    vec3 shadow=vec3(.346,.328,.297)*reach*(1.-high*.657);
    shadow+=vec3(.855,.831,.736)*occlusion*(1.-high*.28);
    c*=max(vec3(.062,.068,.092),1.-shadow);
    float shine=.613+.387*smoothstep(.008,.168,c.r+c.b);
    vec3 beam=vec3(.261,.128,.046)*q.b;
    vec3 tail=vec3(.258,.012,.004)*q.a;
    c+=(beam+tail)*foot*reflected*shine*(1.-occlusion);
    // Passing cars throw a travelling amber edge across the hem of a
    // coat and along the curb. The rear lamp reaches less far up a wall.
    float cloth=air*smoothstep(.079,.412,p.y)*(1.-smoothstep(.719,1.723,p.y));
    float head=1.-smoothstep(.62,1.115,p.y);
    vec3 lamp=beam*(.571+.429*head)+tail*head;
    c+=cloth*lamp*(vec3(.193)+2.73*min(c,vec3(.141)))*(1.-high*.78);
    return c;
  }
`
const vertex=/* glsl */ `
  attribute vec4 wheelbase;
  attribute vec4 carriage;
  attribute vec4 projected;
  uniform vec3 slipBounds;
  varying vec4 axis;
  varying vec2 vMetres;
  varying vec4 vBody;
  varying vec4 vShadow;
  void main(){
    vec2 normal=vec2(wheelbase.w,-wheelbase.z);
    vMetres=position.xy*vec2(carriage.x+3.26,carriage.y+6.21)+vec2(.0,1.53);
    vec2 p=wheelbase.xy+normal*vMetres.x+wheelbase.zw*vMetres.y;
    axis=wheelbase;
    vBody=carriage;
    vShadow=projected;
    gl_Position=vec4((p-slipBounds.xy)*slipBounds.z*2.,0.,1.);
  }
`
const passShade=nSoles=>/* glsl */ `
  varying vec4 axis;
  uniform int footCount;
  uniform vec4 soles[${nSoles}];
  varying vec2 vMetres;
  varying vec4 vBody;
  varying vec4 vShadow;
  float outline(vec2 p,vec2 size,float corner){
    vec2 q=abs(p)-size+corner;
    return length(max(q,.0))+min(.0,max(q.x,q.y))-corner;
  }
  void main() {
    vec2 q=vMetres;
    vec2 size=vBody.xy;
    float w=size.x,h=size.y;
    bool rail=h>4.4;
    bool bus=h>3.1&&!rail;
    vec2 edge=abs(q)-size;
    float shade=.0;
    float tyre=.0;
    if(edge.y<4.63&&edge.x<3.18) {
      // The tyres and nearest axle nearly touch the asphalt. The chassis
      // casts a wider, less defined shadow, especially near the overhang.
      float dx=abs(q.x)-(rail?.786:bus?1.067:.811);
      float dz=rail ? abs(abs(q.y)-3.13)-.59 : (bus?min(abs(q.y+1.69),abs(q.y-2.249)):abs(q.y)-1.531);
      float treadDist=length(vec2(dx*1.062,dz*.754));
      float rubber=1.-smoothstep(.083,.232,treadDist);
      float rim=1.-smoothstep(.122,.501,treadDist);
      float body=outline(q+vec2(.0,.112),size*vec2(.808,.985),.266);
      float hem=1.-smoothstep(-.328,.554,body);
      // The rear valance shades the pavement beyond the axle shadow.
      float frame=outline(q+vec2(.0,.067),size*vec2(.97,1.027),.459);
      float lightwell=1.-smoothstep(-.48,.679,frame);
      tyre=clamp(.438*hem+.235*lightwell+.712*rubber+.477*rim,.0,1.);
      vec2 throwBy=vShadow.xy;
      vec2 road=q-throwBy*.409;
      float bodyEdge=outline(road,size*vec2(.919,.89),.55);
      float frameShade=1.-smoothstep(-.174,.394,bodyEdge);
      vec2 shift=throwBy*vShadow.w;
      vec2 cabin=q-shift+vec2(.0,.092*h);
      float cabinEdge=outline(cabin,size*vec2(.876,rail||bus?.941:.476),.323);
      float canopy=1.-smoothstep(-.368,.542,cabinEdge);
      float raised=outline(q-throwBy*.171,size*vec2(.967,.718),.32);
      float axle=1.-smoothstep(-.141,.262,raised);
      shade=clamp(max(frameShade,canopy*.929)+axle*.127,.0,1.)*vShadow.z;
    }
    float amber=.0,tail=.0;
    if(vBody.z>.0&&q.y>h-.72) {
      float along=q.y-h;
      float x=abs(q.x)-(rail?.0:w*.576);
      float aperture=.254+.219*max(.0,along);
      float spot=exp2(-1.869*x*x/(aperture*aperture));
      float neck=smoothstep(-.42,.723,along);
      float lampFalloff=1.-smoothstep(1.1,7.62,along);
      amber=vBody.z*spot*neck*lampFalloff*(.176+.447*exp2(-.81*along));
      // As a leg crosses an oncoming light, the heel stays sharp and
      // the penumbra spreads away from it. Left and right soles have
      // separate positions through the run cycle.
      if(amber>.003&&along>.061&&footCount>0) {
        float origin=(rail?.0:sign(q.x)*w*.576);
        float occlusion=.0;
        for(int i=0;i<${nSoles/2};i++){
          if(i>=footCount)break;
          vec4 toe=soles[2*i],heel=soles[2*i+1];
          vec2 foot=.32*toe.xz+.68*heel.xz-axis.xy;
          float distanceTo=dot(foot,axis.zw)-h;
          float depth=along-distanceTo;
          if(distanceTo<.044||depth<.076||depth>4.7||heel.w>.347)continue;
          float lateral=dot(foot,vec2(axis.w,-axis.z));
          float contour=origin+(q.x-origin)*distanceTo/max(.082,along);
          float off=abs(lateral-contour);
          float spread=.043+.108*depth;
          float path=(1.-smoothstep(.052,.092+spread,off))*smoothstep(.071,.241,depth);
          float height=max(.0,min(toe.y,heel.y)-heel.w);
          path*=smoothstep(height-.068,height+.034,depth*.68/max(.111,along));
          path*=1.-smoothstep(2.65,4.66,depth);
          occlusion=max(occlusion,path);
        }
        amber*=1.-.861*occlusion;
        shade=max(shade,.428*occlusion*smoothstep(.003,.16,spot*neck*lampFalloff));
      }
    }
    if(vBody.w>.0&&q.y<-h+.93) {
      float x=abs(q.x)-(rail?.0:w*.806);
      float dz=q.y+h+.368;
      tail=vBody.w*exp2(-4.81*x*x-1.322*dz*dz);
    }
    gl_FragColor=vec4(tyre,shade,amber,tail);
  }
`

export function createRoadShade(renderer,stepLight) {
  const target=new THREE.WebGLRenderTarget(resolution,resolution,{depthBuffer:false})
  target.texture.name='Road light • running gear'
  const geometry=new THREE.InstancedBufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0, 1,-1,0, -1,1,0, 1,1,0],3))
  geometry.setIndex([0,1,2,2,1,3])
  const layer=name=>{
    const buffer=new THREE.InstancedBufferAttribute(new Float32Array(count*4),4)
    geometry.setAttribute(name,buffer.setUsage(THREE.DynamicDrawUsage))
    return buffer
  }
  const frames=layer('wheelbase'),covers=layer('carriage'),casts=layer('projected')
  const bounds={value:new THREE.Vector3()}
  const material=new THREE.ShaderMaterial({name:'Light under the axle',
    uniforms:{slipBounds:bounds,...stepLight},vertexShader:vertex,
    fragmentShader:passShade(stepLight.soles.value.length/4),
    transparent:true,premultipliedAlpha:true,blending:THREE.AdditiveBlending,
    depthTest:false,depthWrite:false,toneMapped:false})
  const sheet=new THREE.Mesh(geometry,material)
  sheet.frustumCulled=false
  const clear=new THREE.Color(),flat=new THREE.Camera()
  const step=span/resolution
  const {abs,max,min,sqrt}=Math
  const bulbs=[]
  let row=null,k=0,x=0,z=0
  function setCompany(people) {
    row=people.roadCast||null
    if(!row)return
    bulbs.length=0
    for(const light of row.lights){
      if(light.y>2.25 && light.y<9.83 && light.radius>2.2)bulbs.push(light)
    }
  }

  function project(c,kind) {
    const p=c.position
    const dx=p.x-x,dz=p.z-z
    if(k>=count||abs(dx)>30.||abs(dz)>30.||dx*dx+dz*dz>902.)return
    const tram=kind===2,bus=!tram&&!!c.bus
    if(tram&&!c.mesh.visible)return
    if(kind===1&&c.service&&abs(p.x)>=187)return
    const a=tram?c.dir:Math.sin(c.yaw),b=tram?0:Math.cos(c.yaw)
    frames.setXYZW(k,p.x,p.z,a,b)
    const w=tram?1.149:bus?1.19:1.011
    const h=tram?5.253:bus?3.62:2.337
    const power=tram?min(1.,c.nose.opacity*1.68):kind===1?(c.lit?1:0):c===row.driving?1:0
    const red=tram?min(.69,c.tail.opacity):power*((kind===1?c.stop:c.braking)?.87:.21)
    covers.setXYZW(k,w,h,power,red)
    // Integrate the nearby shop shades and street standards. The angular
    // centre moves continuously through a junction as successive lamps
    // compete. Opposing directions produce a short diffuse shadow.
    let sx=.0,sz=.0,powerSum=.0
    for(let i=0;i<bulbs.length;i++){
      const bulb=bulbs[i]
      const vx=p.x-bulb.x,vz=p.z-bulb.z
      if(abs(vx)>12||abs(vz)>12)continue
      const vv=vx*vx+vz*vz
      const r=min(11.5,bulb.radius+2.28)
      if(vv>=r*r)continue
      const fade=1.-vv/(r*r)
      const influence=bulb.strength*fade*fade/(1.+.054*(vv+bulb.y*bulb.y))
      sx+=vx*influence/bulb.y
      sz+=vz*influence/bulb.y
      powerSum+=influence
    }
    const reach=1.11/max(.072,powerSum)
    const len=max(1.,sqrt(sx*sx+sz*sz)*reach/1.57)
    const side=(sx*b-sz*a)*reach/len
    const along=(sx*a+sz*b)*reach/len
    const shade=.19+.78*powerSum/(.215+powerSum)
    const peak=tram?1.67:bus?1.53:c.variant===2?.779:1.213
    casts.setXYZW(k,side,along,shade,peak)
    k++
  }
  function render(camera,enabled) {
    const box=bounds.value
    box.z=0
    if(!row||!enabled||camera.position.y>17.)return
    x=Math.round(camera.position.x/step)*step
    z=Math.round(camera.position.z/step)*step
    if(max(abs(x),abs(z))>219)return
    k=0
    for(const t of row.trams)project(t,2)
    for(const a of row.fleet)project(a,0)
    for(const b of row.traffic)project(b,1)
    if(!k)return
    box.set(x,z,1./span)
    geometry.instanceCount=k
    frames.needsUpdate=covers.needsUpdate=casts.needsUpdate=true
    const initial=renderer.getRenderTarget()
    renderer.getClearColor(clear)
    const alpha=renderer.getClearAlpha()
    try{
      renderer.setRenderTarget(target)
      renderer.setClearColor(0,0)
      renderer.render(sheet,flat)
    }finally{
      renderer.setClearColor(clear,alpha)
      renderer.setRenderTarget(initial)
    }
  }
  function prepare(scene) {
    const saved=renderer.getRenderTarget()
    renderer.setRenderTarget(target)
    try{return renderer.compileAsync(sheet,flat,scene)}
    finally{renderer.setRenderTarget(saved)}
  }
  return {uniforms:{slip:{value:target.texture},slipBounds:bounds},render,prepare,setCompany}
}
