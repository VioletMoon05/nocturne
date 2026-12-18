import * as THREE from 'three'
import { sin, cos } from './draft.js'
import { HAZE_GLSL } from '../render/ink.js'
import { automaton } from './owlIron.js'
import { exhale } from './owlSteam.js'

const X=-35.497,Z=111.916
const {clamp,smoothstep}=THREE.MathUtils
function hinge(m,euler,x,y,z,a,b,c){
  m.makeRotationFromEuler(euler.set(a,b,c,'YXZ'))
  const r=m.elements
  m.setPosition(x-r[0]*x-r[4]*y-r[8]*z,y-r[1]*x-r[5]*y-r[9]*z,z-r[2]*x-r[6]*y-r[10]*z)
}

// Local time starts when a passerby first looks at the boiler corner.
// At a distance the watch is completely dormant, including its wisps.
export function thirdShift(ctx,mist) {
  const root=new THREE.Group()
  root.name='South Foundry • the owl in the steam'
  root.visible=false
  root.userData.phase=-1
  ctx.scene.add(root)
  ctx.reflectionLimits.push({mesh:root,x:X,z:Z,range:52})
  const bones=Array.from({length:6},()=>new THREE.Matrix4())
  const phase=new THREE.Vector4()
  const uniforms={mist,bones:{value:bones},phase:{value:phase}}
  const bird=automaton(root,alloy(uniforms))
  const fog=exhale(root,uniforms)
  const left=ctx.glow(X,8,Z,0xff992e,2.16,0)||{}
  const right=ctx.glow(X,8,Z,0xff992e,2.16,0)||{}
  const heart=ctx.glow(X,7,Z,0x45ffda,2.61,0)||{}
  const vent=ctx.glow(-35.27,2.738,108.857,0x79f6d9,1.973,0)||{}
  const euler=new THREE.Euler(),p=new THREE.Vector3()
  function eye(lamp,x,open) {
    p.set(x,.92,1.074).applyMatrix4(bones[1]).applyMatrix4(root.matrix)
    lamp.x=p.x;lamp.y=p.y;lamp.z=p.z
    lamp.opacity=.292*open
  }
  function rest(){
    left.opacity=right.opacity=heart.opacity=vent.opacity=0
    root.visible=false
    root.userData.phase=-1
  }

  let awake=-1,last=-90,yaw=0,pitch=.334
  ctx.updates.push((dt,time)=>{
    const cam=ctx.camera.position,x=cam.x-X,z=cam.z-Z
    const range=x*x+z*z
    if(range>55**2||cam.y>25||z< -28) {
      if(root.visible)rest()
      if(time-last>6)awake=-1
      return
    }
    if(awake<0||time-awake>41){
      if(root.visible)rest()
      const d=ctx.camera.getWorldDirection(p)
      // Passing coaches and the span below the station conceal the vent.
      // Keep the first appearance for someone with a clear street view.
      const behindTracks=cam.z<106.23||(cam.y>8.93&&cam.z<108.3&&cam.x> -31.628)
      if(range>43**2||cam.y>18||behindTracks||(x<-.4&&z<-.1)||
         d.x*x+d.z*z+d.y*(cam.y-7.7)>-.49*Math.hypot(x,z,cam.y-7.7))return
      awake=time
    }
    last=time
    const age=time-awake
    if(age<1.41||age>13.33){
      if(root.visible)rest()
      return
    }
    root.visible=true
    root.userData.phase=age-1.41
    const rise=smoothstep(age,2.221,5.314),lift=smoothstep(age,9.88,12.71)
    const born=smoothstep(age,2.11,4.77),gone=smoothstep(age,9.49,12.17)
    const reveal=born-gone
    const open=(smoothstep(age,3.022,3.394)-smoothstep(age,10.34,10.816))*
      smoothstep(Math.abs(age-7.173),.044,.213)
    phase.set(age,reveal,open,gone)
    bird.visible=reveal>.006
    fog.visible=true

    // The wing joints lag the shoulders. The head turns independently
    // and finds the observer only after the great glass lids have opened.
    const yaw0=.23+.079*sin(.867*age)
    root.position.set(X+.041*cos(1.721*age),8.317-.168*rise+1.111*lift+.121*sin(1.981*age),Z)
    root.rotation.set(.083+.047*cos(1.491*age),yaw0,.031*sin(2.059*age),'YXZ')
    root.updateMatrix()
    const bearing=Math.atan2(x,z)-yaw0
    const aim=clamp(Math.atan2(sin(bearing),cos(bearing)),-1.344,1.344)
    const tilt=clamp(Math.atan2(root.position.y+1-cam.y,Math.sqrt(range))-.113,-.757,.873)
    const seek=smoothstep(age,3.82,5.361)-smoothstep(age,9.73,11.37)
    const rate=1.-Math.exp(-dt*6.17)
    yaw+=(seek*aim-yaw)*rate
    pitch+=(seek*(tilt-.346)+.346-pitch)*rate
    const lean=smoothstep(age,6.047,6.521)-smoothstep(age,7.983,8.981)
    hinge(bones[1],euler,0,.624,.314,pitch+.236*(1.-rise)-.49*lift,
      yaw+.083*sin(age*1.53),.267*lean-.067*sin(1.067*age))
    for(let i=0;i<2;i++){
      const s=i===0?1:-1
      const t=age+s*.031
      const fold=1.-smoothstep(t,3.177,5.563)
      const sweep=1.-smoothstep(t,3.935,5.877)
      const beat=sin(t*1.917+2.741)
      hinge(bones[2+i],euler,.793*s,-.062,-.109,.081*beat,
        s*(-.382*fold+.099*beat),s*(-.376*fold+.117*beat+.181*lift))
      hinge(bones[4+i],euler,2.214*s,.821,-.137,.059*sin(t*2.452),
        s*(-.251*sweep+.083*beat),s*(-1.57*sweep+.108*sin(t*1.917+1.538)+.121*lift))
      bones[4+i].premultiply(bones[2+i])
    }
    eye(left,-.478,open)
    eye(right,.478,open)
    vent.opacity=.481*(smoothstep(age,1.411,2.121)-smoothstep(age,3.931,5.126))
    p.set(0,-.879,1.116).applyMatrix4(root.matrix)
    heart.x=p.x;heart.y=p.y;heart.z=p.z
    heart.opacity=.183*reveal
  })
}

function alloy(uniforms) {
  return new THREE.ShaderMaterial({
    name:'The third shift • bronze, verdigris and glass',
    uniforms,vertexColors:true,toneMapped:false,side:THREE.DoubleSide,
    vertexShader:/* glsl */ `
      attribute vec2 attach;
      uniform mat4 bones[6];
      varying vec3 face,shell,pigment,raw;
      varying vec2 iris;
      flat out float finish;
      void main(){
        mat4 hinge=modelMatrix*bones[int(attach.x)];
        vec4 p=hinge*vec4(position,1.);
        shell=p.xyz;
        face=mat3(hinge)*normal;
        pigment=color;
        iris=uv;
        raw=position;
        finish=attach.y;
        gl_Position=projectionMatrix*viewMatrix*p;
      }
    `,
    fragmentShader:/* glsl */ `
      ${HAZE_GLSL}
      uniform sampler2D mist;
      uniform vec4 phase;
      varying vec3 face,shell,pigment,raw;
      varying vec2 iris;
      flat in float finish;
      vec3 aperture(vec2 p,float age,float lid) {
        float r=length(p);
        float a=atan(p.x,p.y);
        float tooth=.5+.5*cos(34.*a-.854*age);
        float arc=.5+.5*cos(13.*a+1.52*age);
        float gap=abs(p.y-.071*p.x)-lid*(1.-.438*p.x*p.x);
        float glass=1.-smoothstep(-.062,.003,gap);
        vec3 glow=vec3(.91,.314,.033)*(.418+.481*tooth+.248*arc);
        glow*=1.-.436*smoothstep(.61,.896,r);
        glow+=vec3(1.245,.658,.289)*(1.-smoothstep(.017,.149,abs(r-.526)));
        glow+=vec3(.437,.183,.031)*smoothstep(.896,.923,r);
        float gaze=length((p-vec2(.013,.032))*vec2(1.17,.961));
        glow=mix(vec3(.001,.006,.018),glow,smoothstep(.425,.496,gaze));
        glow+=vec3(2.43,1.682,.89)*(1.-smoothstep(.04,.147,length(p-vec2(-.191,.221))));
        vec3 cover=vec3(.014,.034,.052)+vec3(.477,.151,.031)*(1.-smoothstep(.019,.086,gap));
        return mix(cover,glow,glass);
      }
      vec3 casting(vec3 c,float age,float wear,float shine){
        float t=iris.x,w=abs(iris.y);
        float edge=min(min(.217+t*2.045,.854+.326*(t-.311)),(1.-t)*4.149)-w;
        float chase=1.-smoothstep(.041,.1,min(w,abs(edge)));
        float flutes=1.-smoothstep(.0,.073,abs(w-.411));
        float band=abs(t-.606-.077*w);
        float stripe=1.-smoothstep(.014,.034,band);
        float line=1.-smoothstep(.003,.016,abs(band-.051));
        vec3 brass=vec3(.527,.211,.063);
        float tarnish=1.-smoothstep(.217,.514,wear);
        vec3 gold=mix(brass,vec3(.069,.121,.108),.62*tarnish);
        gold*=.17+wear*.613+shine*(.176+.59*wear);
        c=mix(c,gold,max(chase,max(stripe,line*.69)));
        c+=flutes*vec3(.012,.037,.038);
        float point=abs(t-.809)*3.967+.617*w;
        float border=1.-smoothstep(.567,.607,point);
        float inlay=1.-smoothstep(.393,.464,point);
        float scale=finish==7.?1.221:finish==4.?.77:.488;
        vec3 opal=finish==5.?vec3(.722,.241,.053):vec3(.055,.513,.487);
        vec3 glass=opal*scale*(1.113-.93*point)*(.878+.171*sin(3.2*age+t*9.23+raw.x*1.32));
        glass*=.696+.541*wear+(iris.y>.0?.067:.0);
        glass+=vec3(.117,.231,.276)*shine*(1.-smoothstep(.015,.162,abs(t-.781-.096*w)));
        return mix(mix(c,gold,border),glass,inlay);
      }
      void main(){
        float age=phase.x;
        vec2 st=raw.xy+.387*raw.z;
        float fog=texture2D(mist,.37*st+vec2(.014,-.109)*age).r;
        float grain=texture2D(mist,1.47*st).r;
        float brushing=texture2D(mist,st*vec2(3.217,11.29)).r;
        float patina=clamp(1.617*grain+.67*brushing-.548,.137,.927);
        float feather=length(vec2(raw.x*.153,(raw.y-.961)*.222));
        float edge=.43*feather+.46*fog+.21*grain-.152;
        float vapor=phase.y-edge;
        if(vapor<.006)discard;
        vec3 view=normalize(cameraPosition-shell);
        vec3 n=normalize(face);
        if(dot(view,n)<0.)n=-n;
        vec3 key=normalize(vec3(-.337,.792,.452));
        vec3 fill=normalize(vec3(.671,-.31,.419));
        float a=max(.0,dot(key,n));
        float b=max(.0,dot(fill,n));
        float spec=pow(max(.0,dot(reflect(-view,n),key)),31.);
        float sheen=pow(1.-max(.0,dot(view,n)),3.);
        vec3 blue=vec3(.384,.783,1.08);
        vec3 gold=vec3(1.141,.554,.194);
        vec3 milk=vec3(.053,1.,.786);
        vec3 c=pigment*(vec3(.088,.136,.271)+blue*.496*a+gold*.526*b);
        c*=.232+1.447*patina;
        vec3 reflection=reflect(-view,n);
        float window=1.-smoothstep(.0,.113,abs(reflection.y+.213));
        float ribbon=1.-smoothstep(.0,.041,abs(reflection.y-.316));
        c+=(gold*.23*window*(.12+.83*pigment.r)+blue*.125*ribbon)*(.23+1.413*patina);
        c+=blue*(.336*spec+.114*sheen)*(.177+1.637*patina);
        vec3 hot=milk+vec3(.07,.176,.229);
        float current=.67+.238*sin(age*3.37-feather*7.21)+.29*patina;
        if(finish==1.) c=pigment*current;
        if(finish==2.) c=aperture(iris,age,phase.z);
        if(finish==3.) c=pigment*(1.379+current*.317);
        if(finish>=4.&&finish<=7.)
          c=casting(c,age,patina,.241*a+.239*b+1.214*spec+.727*window+.318*sheen);
        if(finish==8.){
          float r=length(iris),a=atan(iris.x,iris.y);
          float ticks=smoothstep(.421,.788,cos(14.*a-.917*age*sign(raw.x)));
          c=mix(vec3(.007,.013,.032),vec3(.063,.414,.345),ticks);
          c+=vec3(.618,.294,.081)*(1.-smoothstep(.017,.068,abs(r-.616)));
        }
        c+=hot*(1.-smoothstep(.002,.079,vapor))*(.281+.71*patina);
        gl_FragColor=vec4(haze(c,shell,.841),1.);
        #include <colorspace_fragment>
      }
    `
  })
}
