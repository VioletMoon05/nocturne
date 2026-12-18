import * as THREE from 'three'
import { random, TAU, Draft } from './draft.js'
import { swim } from './soundingSkin.js'

export function flash(parent,material) {
  // All the pilot fish share one draw. The extra attribute holds a shoal
  // station plus a phase. The shader fans them out ahead of the launch.
  const d=new Draft({scale:material},'The Sounding • silver pilots')
  const anchor=[],rng=random(18972),n=98
  for(let i=0;i<n;i++){
    const side=i%2?1:-1
    const x=side*(4.03+rng()*4.461)
    const y=rng()*.911-.491
    const z=8.61-32.47*rng()
    const phase=rng(),green=i%6!==0
    const shine=green?[.094,1.617,1.017]:[1.319,.688,.213]
    const nose=[0,.013,.584],back=[0,0,-.394]
    const lo=[0,-.144,.124],hi=[0,.142,.011]
    for(const s of [-1,1]){
      const rib=[s*.116,.008,.081]
      d.face([nose,rib,hi],0x72bec2,'scale')
      d.face([nose,lo,rib],shine,'scale')
      d.face([hi,rib,back],green?0x78d7b2:0xc2a069,'scale')
      d.face([lo,back,rib],shine,'scale')
    }
    d.face([back,[0,.153,-.636],[0,-.111,-.603]],shine,'scale')
    const count=d.batch('scale').p.length/3
    while(anchor.length<count*4)anchor.push(x,y,z,phase)
  }
  const fish=d.finish(parent).children[0]
  fish.geometry.setAttribute('shoal',new THREE.Float32BufferAttribute(anchor,4))
  return fish
}

const vertexShader=swim+/* glsl */ `
  varying vec3 wash;
  varying float alpha;
  uniform float screen;
  void main(){
    float a=position.x, b=position.y, k=position.z;
    float s=sin(a*43.)>0.?1.:-1.;
    vec3 p;
    float size;
    if(k<.805){
      // Inward and outward splashes are tied to the same two points at
      // which the keel passes through the waterline.
      float along=-12.341+24.651*a;
      float t=(k<.414?-1.321:1.367)+.612*(b-.421);
      float dt=run.z+along/speed-t;
      float elapsed=clamp(dt,0.,1.428);
      float jet=2.11+3.716*b;
      p=keel(t*speed,s*(.623+1.24*b));
      p.y=sea+.024+jet*elapsed-4.905*elapsed*elapsed-dive;
      p.x+=s*elapsed*(1.274+2.721*k);
      p.z+=run.w*elapsed*(3.874+4.631*a);
      alpha=smoothstep(.0,.073,dt)*(1.-smoothstep(.0,1.224,dt));
      wash=mix(vec3(.082,.477,.459),vec3(.847,1.24,1.072),b*b);
      size=.049+.158*fract(a*74.)+.183*elapsed;
    } else {
      // A short plume trails behind the caged lamp. Warm at the valves,
      // it thins to a pale green cloud as the cold night air catches it.
      float at=-.72+.656*b;
      float dt=run.z-at;
      float age=clamp(dt,.0,1.842);
      vec3 n=up;
      p=place(vec3(.283*s,2.233,6.918),n);
      p.x+=cos(17.*a)*age*2.814+.821*age;
      p.z+=run.w*(sin(17.*a)*age*2.114-age*6.847);
      p.y+=(6.815-2.063*b)*age-1.661*age*age;
      alpha=.069*smoothstep(.0,.119,dt)*(1.-smoothstep(.252,1.741,dt));
      wash=mix(vec3(.426,.284,.163),vec3(.119,.328,.309),smoothstep(.06,.863,dt));
      size=.378+(1.262+1.97*k)*age;
    }
    alpha*=1.-smoothstep(.022,2.26,dive);
    vec4 eye=viewMatrix*vec4(p,1.);
    gl_PointSize=min(182.,max(1.,screen*size*projectionMatrix[1][1]/max(1.,-eye.z)));
    gl_Position=alpha<.0005?vec4(2.,2.,2.,1.):projectionMatrix*eye;
  }
`
const fragmentShader=/* glsl */ `
  varying vec3 wash;
  varying float alpha;
  void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float r=max(.0,1.-dot(p,p));
    gl_FragColor=vec4(wash,r*r*alpha);
  }
`

export function spray(group,uniforms) {
  const rng=random(217.941),drops=new Float32Array(2640)
  for(let j=0;j<drops.length;j++)drops[j]=rng()
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.BufferAttribute(drops,3))
  const m=new THREE.ShaderMaterial({vertexShader,fragmentShader,uniforms,
    toneMapped:false,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})
  const mist=new THREE.Points(geo,m)
  mist.name='The Sounding • blow and breakers'
  mist.frustumCulled=false
  group.add(mist)
  return mist
}
