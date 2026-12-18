import * as THREE from 'three'
import { sin, cos, TAU, tint } from './draft.js'

const sides=[-1,1]
const gold=0xe6a363, bronze=0x754038, amber=0xff9a4a, ivory=0xffe8b2
const violet=0x4a2340, lacquer=0x151625
const pin=[3.431,7.193,2.423]
const reach=16.71

// A single crank at the foot of each lamp. Turn the lantern, reflector
// and shaft together about the trunnion. The two woolly pools of light
// cross above the dial with a small phase offset, like geared stage lamps.
export const crank=/* glsl */`
  vec3 theatrePin(float side){
    return vec3(side*${pin[0]},${pin[1]},${pin[2]});
  }
  mat3 theatreArc(float side){
    float t=.428*clock+.184*side;
    vec2 u=normalize(vec2(side*(.439*cos(t)-.215),1.));
    vec2 v=normalize(vec2(1.,.25));
    return mat3(vec3(u.y,-v*u.x),vec3(u.x,v*u.y),vec3(0.,-v.y,v.x));
  }
`

function yoke(d,s){
  const [x,y,z]=pin
  const u=s*x
  d.block(u,y-.838,z-.132,.817,.129,.639,bronze,'metal',.068)
  d.block(u,y-.711,z-.071,.733,.049,.618,gold,'metal',.061)
  d.block(u,y-.666,z-.071,.745,.127,.638,lacquer,'metal',.054)
  for(const t of sides){
    const a=z+t*.345
    const h=y-t*.08625
    d.rod([u,y-.546,a],[u,h,a],.067,gold,'metal',5)
    d.rod([u,h+.015,a-.061],[u,h-.017,a+.068],.092,bronze,'metal',10,.092,true)
    d.rod([u,y-.852,a],[s*3.009,y-1.49,2.178],.047,bronze,'metal',5)
  }
  d.rod([u,y+.108,z-.432],[u,y-.108,z+.433],.036,bronze,'metal',7,.036,true)
  d.rod([u,y-.102,z+.407],[u,y-.113,z+.452],.053,ivory,'lamp',8,.046,true)
  // Elliptical bracket and a matching collar tie into the sign's rail.
  d.block(s*3.019,y-.971,z-.317,.273,.291,.348,bronze,'metal',.041)
  d.block(s*3.195,y-.827,z-.268,.519,.063,.276,gold,'metal')
}
function projector(face,s){
  const [x,y,z]=pin
  const n=20
  const p=(i,h,r)=>[s*x+r*cos(TAU*i/n),y+h,z+r*sin(TAU*i/n)]
  const sections=[
    [-.354,.117,bronze],[-.331,.136,gold],[-.303,.143,lacquer],
    [-.228,.183,violet],[-.199,.232,bronze],[-.184,.242,gold],
    [-.157,.231,lacquer],[-.116,.247,violet],[.11,.272,bronze],
    [.138,.283,amber],[.156,.274,violet],[.226,.293,bronze],
    [.262,.319,gold],[.291,.311,bronze],[.29,.264,ivory],
    [.233,.231,amber],[.284,.175,ivory],[.297,.049,ivory]
  ]
  for(let i=0;i<n;i++){
    let ring=p(i,...sections[0]),edge=p(i+1,...sections[0])
    face([ring,edge,p(i,-.371,0)],[gold,bronze,violet],0,5)
    for(let j=1;j<sections.length;j++){
      const [h,r,c]=sections[j]
      const a=p(i,h,r),b=p(i+1,h,r)
      const shine=(j>12?1:.484+.301*cos((i-1)*TAU/n))*(j===8&&i%2?.381:1)
      const col=tint(c,shine)
      face([ring,a,b,edge],[col,tint(col,1.41),col,tint(col,.82)],0,5)
      ring=a;edge=b
    }
    face([edge,ring,p(i,.315,0)],Array(3).fill(tint(ivory,2.19)),0,5)
  }
}

// Render the far side of the beam only. The angle against the hull gives
// a soft optical-depth approximation that also works when standing below.
function smoke(ctx,clock){
  const pos=[],norm=[],uv=[],index=[]
  const n=18
  for(const side of sides){
    const start=pos.length/3
    for(let i=0;i<n;i++){
      const x=cos(TAU*i/n),z=sin(TAU*i/n)
      for(const v of [0,1]){
        const r=.212+1.151*v
        pos.push(x*r,.272+v*reach,z*r)
        norm.push(x,-1.151/reach,z)
        uv.push(side,v)
      }
      const a=start+i*2,b=start+((i+1)%n)*2
      index.push(a,a+1,b+1,a,b+1,b)
    }
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  g.setIndex(index)
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,14,4),19)
  const m=new THREE.ShaderMaterial({
    name:'The Royale • arc light',transparent:true,blending:THREE.AdditiveBlending,
    side:THREE.BackSide,depthWrite:false,toneMapped:false,
    uniforms:{clock,grain:{value:ctx.materials.diffuser.userData.veins}},
    vertexShader:`
      uniform float clock;
      varying vec3 world;
      varying vec3 rim;
      varying float section;
      ${crank}
      void main(){
        mat3 swing=theatreArc(uv.x);
        vec3 p=theatrePin(uv.x)+swing*position;
        world=(modelMatrix*vec4(p,1.)).xyz;
        rim=mat3(modelMatrix)*swing*normal;
        section=uv.y;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }
    `,
    fragmentShader:`
      uniform float clock;
      uniform sampler2D grain;
      varying vec3 world;
      varying vec3 rim;
      varying float section;
      void main(){
        vec3 ray=world-cameraPosition;
        float view=length(ray);
        float chord=abs(dot(normalize(ray),normalize(rim)));
        float veilFade=smoothstep(1.,4.5,view);
        float fall=veilFade*(1.-smoothstep(.34,.99,section))*(1.-smoothstep(44.,91.,view));
        float veil=texture2D(grain,(world.xy+world.zz*.188)*.154+clock*vec2(.031,-.012)).b;
        float dust=.737+.596*veil;
        float light=fall*dust*chord*chord/(1.+3.266*section);
        vec3 lamp=mix(vec3(1.,.562,.288),vec3(.348,.694,1.),smoothstep(0.,.338,section));
        gl_FragColor=vec4(lamp,.136*light);
        #include <colorspace_fragment>
      }
    `
  })
  const mesh=new THREE.Mesh(g,m)
  mesh.name='The Royale • twin searchlights'
  ctx.reflectionLimits.push({mesh,x:34,z:34,range:36})
  return mesh
}

export function premiere(ctx,stage,face,clock){
  for(const side of sides){
    yoke(stage,side)
    projector(face,side)
    ctx.glow?.(...stage.world(side*pin[0],pin[1]+.313,pin[2]+.291),0xffb25a,2.68,.252,'plate')
  }
  return smoke(ctx,clock)
}
