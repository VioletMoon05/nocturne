import * as THREE from 'three'
import { TAU, sin, cos, tint } from './draft.js'
import { HAZE_GLSL } from '../render/ink.js'
import { workshop, overglaze } from './royaleWorkshop.js'

const lacquer=0xffb556, rim=0xffd784, cup=0xb45d2a, red=0xb72741
const black=0x341620, cherry=0xe12449, caramel=0x94502e, pearl=0xffebce
const vec=(x,y,z)=>new THREE.Vector3(x,y,z)

// A two-storey tenor, not a cutout. The normals of the conical sections
// follow the flare, so that reflected signs move over the bow and into
// the bell as the player crosses the intersection.
export function gilding(ctx,clock,notes){
  return new THREE.ShaderMaterial({
    name:'Starlight • gilded brass',vertexColors:true,toneMapped:false,side:THREE.DoubleSide,
    uniforms:{clock,notes,...workshop(ctx)},
    vertexShader:`
      uniform float clock;
      uniform vec4 notes;
      uniform float voltage[19];
      varying vec3 body, n, world;
      varying vec2 samplePoint;
      varying float ink;
      void main(){
        vec3 p=position;
        float bank=uv.y;
        float phase=uv.x;
        float lamp=1.;
        if(bank>6.5){
          lamp=mix(.013,1.,voltage[int(phase+.5)]);
        }else if(bank>4.5){
          // The soloist, bassist and pianist cast different moving shadows.
          float h=max(p.y-6.01,0.);
          float a=(notes.x*.5+phase)*3.14159;
          p.x+=h*(.038*sin(a)+.013*cos(clock*1.8+phase));
          p.y-=.023*h*(.5+.5*cos(2.*a));
          if(bank>5.5)p.y+=.073*(phase<1.?notes.z:notes.w);
        }else if(bank>3.5){
          float note=max(0.,1.-abs(phase-notes.y)*.48);
          lamp=.74+.39*notes.z+.86*note*notes.w;
        }else if(bank>2.5){
          float roll=max(0.,cos(phase*1.53-notes.x*1.571));
          float key=phase<0.?notes.z:notes.w;
          lamp=.69+.43*roll*roll+.91*key;
        }
        body=color*lamp;
        ink=step(1.5,bank);
        n=mat3(modelMatrix)*normal;
        world=(modelMatrix*vec4(p,1.)).xyz;
        // Mount the finish on the unanimated local instrument.
        samplePoint=vec2(position.x-.73*position.z,position.y+.16*position.z);
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      ${HAZE_GLSL}
      ${overglaze}
      varying vec3 body, n, world;
      varying vec2 samplePoint;
      varying float ink;
      void main(){
        vec3 v=normalize(cameraPosition-world);
        vec3 N=normalize(n);
        float luster;
        vec3 wear=chasing(N,world,samplePoint,mix(.174,.78,ink),luster);
        vec3 ray=reflect(-v,N);
        float a=dot(ray,normalize(vec3(1.,.19,-.47)));
        float edge=pow(max(0.,1.-abs(dot(v,N))),3.);
        // Horizontal footlights, narrow bright windows and blue evening
        // fill. Broken reflections make the lacquer look hand-burnished.
        float bands=smoothstep(.19,.71,cos(ray.y*7.6+a*.71));
        float strip=pow(max(0.,1.-abs(ray.y+.51+.105*a)),14.+15.*luster)*luster;
        float windows=pow(max(0.,cos(ray.x*9.+ray.z*14.+ray.y*1.6)),6.+5.*luster)*luster;
        float key=max(0.,dot(ray,normalize(vec3(.62,-.49,.72))));
        float sheen=.217+.369*bands+.17*max(N.y,0.)+strip*1.41;
        sheen+=windows*(.41+.27*bands)+pow(key,7.)*(.61+.87*luster);
        vec3 warm=body*sheen+.87*body*body*body*strip;
        vec3 cool=vec3(.42,.57,.93)*(.64*edge+.37*windows)*smoothstep(.19,.8,ray.y);
        vec3 lit=mix((warm+cool)*wear,body*mix(vec3(1.),wear,.267),ink);
        gl_FragColor=vec4(haze(lit,world,1.),1.);
        #include <colorspace_fragment>
      }`
  })
}

function cone(d){
  const stops=[
    [-2.45,6.24,1.62,.079],[-1.82,6.63,1.53,.103],[-1.39,6.67,1.51,.118],
    [-.976,6.39,1.51,.134],[-.82,5.79,1.51,.151],[-.56,4.19,1.51,.213],
    [-.31,2.63,1.51,.286],[-.097,1.33,1.51,.34],[.086,.892,1.51,.356],
    [.558,.638,1.51,.384],[1.069,.754,1.51,.404],[1.38,1.142,1.51,.422],
    [1.431,1.636,1.51,.44],[1.357,2.182,1.532,.455],[1.234,2.808,1.61,.469],
    [1.208,3.174,1.73,.504],[1.276,3.43,1.91,.622],[1.443,3.686,2.18,.853],
    [1.613,3.844,2.445,1.145],[1.699,3.92,2.578,1.376]
  ]
  const curve=new THREE.CatmullRomCurve3(stops.map(([x,y,z])=>vec(x,y,z)))
  const n=57,m=26
  const rows=[]
  for(let j=0;j<=n;j++){
    const i=Math.min(Math.floor(j/3),stops.length-2)
    const t=j/n,pt=curve.getPoint(t),axis=curve.getTangent(t)
    const u=j===0?vec(0,0,1):rows[j-1].u.clone()
    const v=vec().crossVectors(axis,u).normalize()
    u.crossVectors(v,axis).normalize()
    const r=stops[i][3]+(stops[i+1][3]-stops[i][3])*(j/3-i)
    rows.push({pt,axis,u,v,r})
  }
  function shell(first,inset){
    const b=d.batch('gilt'),base=b.p.length/3
    for(let j=first;j<=n;j++){
      const {pt,axis,u,v,r}=rows[j]
      const a=rows[Math.max(0,j-1)],c=rows[Math.min(n,j+1)]
      const flare=(c.r-a.r)/c.pt.distanceTo(a.pt)
      for(let i=0;i<m;i++){
        const k=i*TAU/m
        const rad=u.clone().multiplyScalar(cos(k)).addScaledVector(v,sin(k))
        const pos=pt.clone().addScaledVector(rad,r-inset)
        const normal=rad.addScaledVector(axis,-flare).normalize()
        if(inset)normal.negate()
        const color=inset?tint(cup,.04+2.37*((j-first)/(n-first))**2):tint(lacquer,1.18)
        d.vertex(b,...pos.toArray(),...normal.toArray(),color,i/m,j/n)
        if(j>first){
          const h=base+(j-first)*m,aa=h+i,bb=h+(i+1)%m
          if(inset)b.i.push(aa-m,aa,bb,aa-m,bb,bb-m)
          else b.i.push(aa-m,bb-m,bb,aa-m,bb,aa)
        }
      }
    }
  }
  shell(0,0)
  shell(n-14,.036)
  function hoop(row,radius,metal,tube){
    const {pt,u,v,r}=rows[row]
    const path=[]
    for(let i=0;i<=m;i++)path.push(pt.clone().addScaledVector(u,(r+radius)*cos(i*TAU/m)).addScaledVector(v,(r+radius)*sin(i*TAU/m)).toArray())
    d.chain(path,tube,metal,'gilt',5)
  }
  for(const j of [4,12,23,37,49,55,57])hoop(j,0,rim,j===57?.052:.025)
  d.rod([-2.85,5.963,1.672],[-2.139,6.451,1.577],.048,black,'gilt',9,.137,true)
  d.rod([-2.42,6.261,1.621],[-2.22,6.412,1.596],.127,rim,'gilt',9,.143)
}

// Pearl touches, pad cups, long rods, wire key guards and the brace linking
// the bell back to the body. Three mounts take the weight behind the sign.
function keys(d){
  const spine=y=>.121-.1625*y
  const radius=y=>.396-.043*y
  for(const y of [1.392,3.93,5.713]){
    d.rod([spine(y),y,.28],[spine(y),y,1.448],.103,caramel,'gilt')
    d.rod([spine(y),y,.28],[spine(y),y,.47],.21,rim,'gilt',8,.13)
  }
  for(const [x,z] of [[-.37,1.553],[-.24,1.711],[.21,1.719]]){
    const ends=[1.682,5.387].map(y=>[spine(y)+x,y,z])
    d.rod(...ends,.034,rim,'gilt',6)
    for(const p of ends)d.ball(...p,.054,.07,.064,cup,'gilt',6)
  }
  for(let i=0;i<9;i++){
    const y=1.594+i*.401+(i>4?.241:0)
    const x=spine(y),z=1.51+radius(y)
    const r=radius(y)*.532
    d.rod([x,y,z-.101],[x,y,z+.039],r,caramel,'gilt',10,r*1.082,true)
    d.rod([x,y,z+.039],[x,y,z+.087],r*1.16,rim,'gilt',10,r*.857,true)
    d.rod([x-.24,y+.079,1.711],[x+.011,y,z+.09],.036,lacquer,'gilt')
    if(i!==0&&i!==4&&i!==8){
      d.rod([x+.011,y,z+.09],[x+.219,y-.039,z+.186],.032,rim,'gilt')
      d.rod([x+.218,y-.044,z+.157],[x+.216,y-.038,z+.228],.091,pearl,'gilt',9,.074,true)
    }
  }
  d.rod([-.007,2.726,1.501],[1.278,2.683,1.501],.076,rim,'gilt',8)
  for(let i=0;i<3;i++){
    const y=1.414+i*.512,x=1.427-.068*i
    d.rod([x,y,1.86],[x,y,2.023],.21,caramel,'gilt',14,.198,true)
    d.rod([x,y,2.023],[x,y,2.079],.225,rim,'gilt',14,.181,true)
    d.rod([x,y,2.081],[x,y,2.108],.118,cup,'gilt',10,.103,true)
    for(const s of [-1,1])d.chain([[x+s*.331,y-.187,1.71],[x+s*.246,y+.018,2.062],[x,y+.078,2.136]],.036,rim,'gilt',6)
  }
}

export function tenor(d,face){
  // Graduated luminous reeds set in faceted wine-coloured glass. Each is
  // wired to one register of the music already playing in the street.
  for(let i=-8;i<=8;i++){
    const x=i*.388,z=.523-Math.abs(x)*.048
    const h=8.956-Math.abs(i)*.599
    d.block(x,-.217,z-.352,.384,h+.214,.514,i%2?0x1b192b:0x3a1526,'metal',.058)
    d.block(x,-.13,z,.323,h,.25,caramel,'metal',.049)
    const panel=(w,b,t,p,c,bank=2)=>{
      const points=[[x-w,b,z+p],[x+w,b,z+p],[x+w,t,z+p],[x-w,t,z+p]]
      face(points,c,i,bank)
    }
    const level=i%3===1?.716:1.02
    panel(.142,0,h-.201,.129,[black,black,red,red])
    for(const s of [-1,1]){
      const a=x+s*.129,b=x+s*.041
      const u=[a,.013,z+.141],v=[b,.013,z+.199]
      const w=[b,h-.604,z+.199],p=[a,h-.302,z+.141]
      face([u,v,w,p],[tint(red,.27),tint(cherry,.58),tint(cherry,1.37),tint(red,level)],i,3)
      d.rod([x+s*.172,.013,z+.122],[x+s*.172,h-.083,z+.122],.016,rim,'gilt',5)
    }
    face([[x-.122,h-.272,z+.152],[x,h-.689,z+.187],[x+.122,h-.272,z+.152],[x,h+.588,z+.198]],
      [rim,tint(red,1.801),rim,tint(pearl,1.731)],i,3)
    panel(.034,.125,h-.716,.204,[cherry,red,rim,tint(pearl,1.314)],4)
    for(let j=0;j<3;j++)d.block(x,h-.023-.097*j,z-.109,.396,.041,.594,j===1?cup:rim,'metal',.036)
  }
  cone(d)
  keys(d)
}
