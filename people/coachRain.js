import { weather } from '../render/squall.js'
import * as THREE from 'three'
import { Form, clamp, cos, sin, smooth } from './form.js'
import { normals } from './coachParts.js'

const spindle=.544,base=.022,rest=.069,travel=1.447
const rubber=0x070912,steel=0x344051,nickel=0xbbc3c7,edge=0x738398

// Coordinates are distances along the glass. Project onto the same two
// triangles as the split screen and the fracture webs, including a displaced
// windscreen after impact. The two sides have opposite handedness.
function plane(side,h,p,i) {
  const rise=(h-1.077)/Math.hypot(h-1.077,.3)
  const corners=p?p.array.subarray(i*3,i*3+12):
    [0,1.077,.76,side*.683,1.061,.714,side*.59,h,.427,0,h+.033,.452]
  const point=j=>new THREE.Vector3().fromArray(corners,3*j)
  const n=point(1).sub(point(0)).add(point(2)).sub(point(3))
    .cross(point(3).sub(point(0)).add(point(2)).sub(point(1))).normalize().multiplyScalar(side).toArray()
  const top=h-1.077,det=.683*top+.59*.016
  function place(x,y,d,a=[],j=0) {
    const v=rise*y
    const bottom=x*top>=v*.59
    const u=bottom?(x*top-v*.59)/det:x/.59
    const w=bottom?(v*.683+x*.016)/det:(v-u*top)/(top+.033)
    const b=bottom?3:6
    for(let k=0;k<3;k++)a[j+k]=corners[k]*(1-u-w)+corners[b+k]*u+corners[b+3+k]*w+d*n[k]
    return a
  }
  return {place,top:top/rise}
}

// The parked blades are part of the ordinary body draw. Only the car in
// use exchanges those vertices for the jointed pair below.
export function atRest(f,panels,side,h) {
  const {place}=plane(side,h)
  const start=f.points.length/3
  const pt=(r,t,d)=>place(spindle-r*cos(rest)+t*sin(rest),base+r*sin(rest)+t*cos(rest),d)
  f.stroke([pt(.059,0,.006),pt(.485,0,.006)],.005,rubber,4)
  f.stroke([pt(.011,0,.023),pt(.061,-.023,.027),pt(.233,-.013,.026),pt(.271,0,.016)],.005,steel,4)
  f.oval(...pt(0,0,.016),.017,.014,.013,nickel,6,3)
  panels.blades??=[]
  panels.blades.push([start,f.points.length/3])
}

function conceal(g,active) {
  const a=g.attributes.nMark
  const spans=g.userData.blades
  if(!spans||a.array[spans[0][0]]===+active)return
  // nMark is the car's private visibility mask. Plate marks occupy
  // separate spans. No changes to the shared shell or door selections.
  for(const [i,j] of spans)a.array.fill(+active,i,j)
  a.needsUpdate=true
}

function hardware() {
  const f=new Form()
  for(let i=0;i<2;i++) {
    // Folded blade channel, rubber insert and spring bridge.
    const lip=[[-.0028,.0014],[-.0045,.007],[-.003,.011],[.003,.011],[.0045,.007],[.0028,.0014]]
    f.grid(6,8,(a,j,k)=>[.058+.0535*j,...lip[k]],(a,j,k)=>k===2?edge:k===3?steel:rubber,true,true)
    f.sweep([[.113,0,.01,.002],[.147,0,.015,.0035],[.259,0,.021,.004],
      [.289,0,.021,.004],[.408,0,.015,.003],[.439,0,.01,.002]],.003,steel,4)
    f.sweep([[0,0,.024,.009],[.039,-.014,.028,.006],[.103,-.025,.032,.005],
      [.239,-.011,.029,.004],[.272,0,.024,.005]],.005,steel,5)
    f.stroke([[.039,-.01,.026],[.102,-.021,.03],[.239,-.008,.027]],.0013,nickel,4)
    f.stroke([[.062,.0036,.005],[.271,.0036,.006],[.479,.0036,.005]],.0011,edge,4)
    f.oval(.272,0,.022,.012,.009,.007,nickel,7,4)
    f.oval(.273,.002,.016,.004,.005,.004,0xb78e5b,6,3)
    // Splined hub, dark washer and polished spindle nut.
    const ring=[[.018,.005],[.018,.013],[.014,.016],[.013,.026],[.009,.03],[.009,.034],[.001,.036]]
    f.grid(10,ring.length-1,(a,j)=>[ring[j][0]*cos(a),ring[j][0]*sin(a),ring[j][1]],
      (a,j)=>[rubber,edge,nickel,steel,nickel,edge,nickel][j])
  }
  const g=f.surface()
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1.34,.61),1.12)
  const {position:p,normal:n}=g.attributes,orig=p.array.slice()
  p.setUsage(THREE.DynamicDrawUsage)
  n.setUsage(THREE.DynamicDrawUsage)
  function swing(planes,t) {
    const width=orig.length/2
    for(let k=0;k<2;k++) {
      const {place}=planes[k]
      const start=t-k*.028
      const a=Math.PI*clamp(start/.487),b=Math.PI*clamp((start-.526)/.56)
      const theta=rest+travel*.5*(cos(b)-cos(a))
      const u=cos(theta),v=sin(theta),drag=.0022*(sin(b)-sin(a))
      for(let i=k*width;i<(k+1)*width;i+=3) {
        const r=orig[i],d=orig[i+2],y=orig[i+1]+(d<.012&&r>.05?drag:0)
        place(spindle-r*u+y*v,base+r*v+y*u,d,p.array,i)
      }
    }
    normals(p.array,g.index.array,n.array)
    p.needsUpdate=n.needsUpdate=true
  }
  return {g,swing}
}

// A sparse mesh of tiny caps and short arcs on the real pane. Their local
// coordinates do not move when the player turns their head. Only a few of
// the larger beads creep downhill. The clear field inside each arc is empty.
function rainGlass(clock,lights) {
  const count=1128,g=new THREE.BufferGeometry()
  const p=new THREE.BufferAttribute(new Float32Array(count*12),3)
  const caps=new THREE.BufferAttribute(new Float32Array(count*16),4)
  const index=new Uint16Array(count*6)
  for(let i=0,j=0;i<count;i++,j+=4)index.set([j,j+1,j+2,j,j+2,j+3],i*6)
  g.setAttribute('position',p)
  g.setAttribute('cap',caps)
  g.setIndex(new THREE.BufferAttribute(index,1))
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1.34,.61),1.12)
  const swept=[]
  function fit(planes) {
    swept.length=0
    let seed=7642733,i=0
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
    for(const {place,top} of planes) {
      function pt(x,y,u,v,amount,run){
        place(x,y,.001,p.array,i*3)
        caps.setXYZW(i++,u,v,amount,run)
      }
      function pearl(x,y,r,gain,run=0) {
        const v=run?6:1,h=r*(.948+.351*rand())
        pt(x-r,y-v*h,-1,-v,gain,run)
        pt(x+r,y-v*h,1,-v,gain,run)
        pt(x+r,y+h,1,1,gain,run)
        pt(x-r,y+h,-1,1,gain,run)
      }
      // Fresh beads land between strokes. Store blade angle and arrival time
      // for each cap, so a passing arm only removes water where it touches.
      for(let j=0;j<280;j++){
        const theta=rest+.038+(travel-.065)*rand(),r=Math.sqrt(.007+.225*rand())
        const size=.00083+.0035*rand()**3
        swept.push({i,theta,side:planes[0].place===place?0:1,dry:0,delay:.08+4.1*rand(),gain:.39+.56*rand()})
        pearl(spindle-r*cos(theta),base+r*sin(theta),size,0)
      }
      let left=186
      for(let j=0;j<1330&&left;j++) {
        const y=.068+(top-.122)*rand(),x=.035+(.601-.096*y/top)*rand()
        if(x<spindle+.009&&Math.hypot(spindle-x,y-base)<.521)continue
        const z=rand(),r=.00112+.00414*z**4
        pearl(x,y,r,.45+.54*rand(),z>.928&&y>.164?.02+.96*rand():0)
        left--
      }
      // The return stroke leaves small crescents and coalesced drops
      // just beyond the reach of the blade.
      for(let j=0;j<34;j++) {
        const a=.121+1.34*rand(),r=.492+.013*rand()**2
        pearl(spindle-r*cos(a),base+r*sin(a),.00121+.00214*rand()**2,.44+.53*rand())
      }
      for(let j=0;j<17;j++) {
        const r=.117+.334*rand(),a=rest+travel+.032
        pearl(spindle-r*cos(a)+.004*rand(),base+r*sin(a),.00121+.00173*rand()**2,.45+.46*rand())
      }
      for(let j=0;j<40;j++) {
        const a=.123+.033*j,b=a+.033
        const h=.49+.00047*sin(17*a),k=.49+.00047*sin(17*b)
        const edge=(t,r,u,v)=>pt(spindle-r*cos(t),base+r*sin(t),u,v,.44+.41*sin(23*t),-1)
        edge(a,h,-1,-1);edge(b,k,1,-1);edge(b,k+.0021,1,1);edge(a,h+.0021,-1,1)
      }
    }
    g.setDrawRange(0,i*1.5)
    p.needsUpdate=caps.needsUpdate=true
  }
  function wash(t,dt,rain){
    const angle=start=>rest+travel*.5*(cos(Math.PI*clamp((start-.526)/.56))-cos(Math.PI*clamp(start/.487)))
    const left=angle(t),right=angle(t-.028)
    for(const drop of swept){
      const theta=drop.side?right:left
      if((drop.theta-theta)*(drop.theta-(drop.last??rest))<=0)drop.dry=0
      else drop.dry+=dt*(.38+rain*1.85)
      drop.last=theta
      const gain=drop.gain*smooth((drop.dry-drop.delay)/.17)
      for(let i=drop.i;i<drop.i+4;i++)caps.setZ(i,gain)
    }
    caps.needsUpdate=true
  }
  const sky=new THREE.Vector4()
  const material=new THREE.ShaderMaterial({
    name:'Beads at the edge of the sweep',transparent:true,premultipliedAlpha:true,
    side:THREE.DoubleSide,depthWrite:false,forceSinglePass:true,
    uniforms:{sky:{value:sky},clock},
    vertexShader:`
      attribute vec4 cap;
      varying vec4 lens;
      void main(){
        lens=cap;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform vec4 sky;
      uniform float clock;
      varying vec4 lens;
      void main(){
        vec2 p=lens.xy;
        float w=lens.z;
        if(lens.w<0.){
          float a=w*(1.-abs(p.y));
          gl_FragColor=vec4(sky.rgb*a*.221,.152*a);
          return;
        }
        float trace=0.;
        if(lens.w>0.){
          float t=fract(clock*(.097+.062*lens.w)+lens.w);
          p.y+=4.72*smoothstep(.25,.58,t);
          w*=smoothstep(0.,.15,t)*(1.-smoothstep(.81,1.,t));
          trace=max(0.,1.-abs(p.x)*3.4)*smoothstep(.6,1.1,p.y)*(1.-smoothstep(1.,4.4,p.y));
        }
        float r=dot(p,p);
        float cap=1.-smoothstep(.54,1.,r);
        float rim=smoothstep(.09,.68,r);
        vec2 d=p-vec2(sky.w,.426);
        float head=1.-smoothstep(.011,.309,dot(d,d));
        float foot=rim*smoothstep(.085,.68,-p.y);
        float wet=.158*trace+cap*(.142+.299*rim);
        vec3 glint=sky.rgb*(head*1.08+foot*.36+.063*rim)*cap+trace*sky.rgb*.074;
        gl_FragColor=vec4(glint*w,wet*w);
      }`
  })
  function light(root) {
    let r=.125,g=.173,b=.246,a=-.294,total=1
    if(lights) {
      const {nLight,nPower}=lights,c=cos(root.rotation.y),s=sin(root.rotation.y)
      for(let i=0;i<nLight.value.length;i++) {
        const q=nLight.value[i],v=nPower.value[i]
        const x=q.x-root.position.x,z=q.z-root.position.z,y=q.y-1.32
        const f=1-(x*x+y*y+z*z)*q.w
        if(f<=0)continue
        const w=f*f
        r+=w*v.r*.079;g+=w*v.g*.079;b+=w*v.b*.079
        const power=w*(v.r+v.g+v.b)
        a+=power*clamp((x*c-z*s)*.16,-.51,.51)
        total+=power
      }
    }
    sky.set(Math.min(.41,r),Math.min(.381,g),Math.min(.43,b),a/total)
  }
  const mesh=new THREE.Mesh(g,material)
  mesh.name='Water on the split screen'
  mesh.renderOrder=3
  return {mesh,fit,light,wash,dispose(){material.dispose();g.dispose()}}
}

// One pair of arms is shared by the fleet. The road's clock follows the
// game's pause state. No animation updates while the wipers are parked.
export function coachRain(ink,park) {
  const water=ink.roadWater,clock=water?.uniforms.clock
  if(!clock)return {drive(){},dispose(){}}
  const finish=ink(0xffffff,{lit:.87,rim:.466,metal:.637,vertexColors:true,side:THREE.DoubleSide})
  const {g,swing}=hardware(),arms=new THREE.Mesh(g,finish)
  const glass=rainGlass(clock,ink.lightUniforms)
  arms.name='Twin windscreen wipers'
  arms.visible=glass.mesh.visible=false
  park.add(arms,glass.mesh)
  water.hide?.(glass.mesh)
  let host=null,planes,previous=null,version=-1,previousTime=0,phase=0,moving=false
  function stop() {
    if(host) {
      host.userData.bladeSpeed=0
      conceal(host.geometry,false)
      if(host.userData.intact)conceal(host.userData.intact,false)
    }
    arms.visible=glass.mesh.visible=false
    host=previous=null
  }
  function drive(body,windows,running,first) {
    if(!running) {
      if(host===body)stop()
      return
    }
    if(host!==body) {
      stop()
      host=body
      body.add(arms,glass.mesh)
      previousTime=clock.value;phase=-.932
    }
    const screen=windows.geometry
    const p=screen.attributes.position
    const ref=windows.userData.intact?.attributes.position||p
    const changed=previous!==p||version!==p.version
    if(changed) {
      previous=p;version=p.version
      planes=screen.userData.panes.filter(a=>a.name==='screen')
        .map(({side,first:i})=>plane(side,ref.getY(i+2),p,i))
      glass.fit(planes)
      conceal(body.geometry,true)
    }
    const dt=clamp(clock.value-previousTime,0,.15)
    previousTime=clock.value
    const rain=weather.value.x
    phase+=dt
    // Vary the parked interval only. Never jump across a moving stroke.
    if(phase>1.122)phase-=1.38+5.12*(1-rain)**2
    const t=phase
    if(first)glass.wash(t,dt,rain)
    const sweep=t>0&&t<1.115
    // Signed speed of the linkage, in lockstep with swing() above.
    const u=t-.014
    body.userData.bladeSpeed=sweep?
      sin(Math.PI*clamp(u/.487))-.87*sin(Math.PI*clamp((u-.526)/.56)):0
    if(changed||sweep||moving)swing(planes,t)
    moving=sweep
    arms.visible=true
    glass.mesh.visible=first
    if(first)glass.light(body.parent)
  }
  function dispose() {
    stop()
    arms.removeFromParent();glass.mesh.removeFromParent()
    g.dispose();glass.dispose()
  }
  return {drive,dispose}
}
