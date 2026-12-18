import * as THREE from 'three'
import { Draft, TAU, tint, cos, sin } from './draft.js'

// The same metal plate, granitic stone and two marbles as the city, with
// a wider specular lobe on handled brass, glazed dado and iron cladding.
// Reuse the loaded scans and lighting shader. UV frequency is in metres.
const baked=new WeakMap()
export function railFinishes(ctx) {
  let palette=baked.get(ctx)
  // Each later district installs its own letter atlases or signal
  // surfaces. Cache scan overrides only, retaining those late additions.
  if(palette)return {...ctx.materials,...palette}
  const base=ctx.materials
  const finish=(source,profile,lit,rim,metal,emissive=0)=>{
    const scan=base[source]?.userData?.veins
    return scan?ctx.ink(0xffffff,{vertexColors:true,lit,rim,metal,emissive,scan,profile}):base[source]
  }
  palette={...cabinetFinishes(ctx),
    metal:finish('metal',[1.341,1.016,.493,1.789],.681,.164,.373),
    stone:finish('stone',[.818,1.521,.671,2.294],.681,.12,.027),
    marble:finish('marble',[.737,1.192,.433,1.965],.709,.136,.224),
    ashlar:finish('ashlar',[.634,2.391,.587,2.511],.699,.106,.057),
    slab:finish('slab',[1.014,1.019,.393,1.766],.684,.126,.204),
    diffuser:finish('diffuser',[.437,.59,.446,.856],.319,.063,.049,.876)
  }
  baked.set(ctx,palette)
  return {...base,...palette}
}

// Reading desks and steamer trunks share the coach's walnut and leather
// plate. The blue and green channels are the original scanned relief.
// Derive the slope in the appropriate sheet at texel spacing while
// preserving the ink renderer's lamps, exposure, fog and sampling frame.
function cabinetFinishes(ctx) {
  if(!ctx.materials.metal?.userData?.veins||typeof document==='undefined')
    return {walnut:ctx.materials.metal,hide:ctx.materials.marble}
  const scan=new THREE.TextureLoader().load(new URL('../people/tramGrain.webp',import.meta.url).href)
  scan.name='Grand Central • walnut and leather'
  scan.wrapS=scan.wrapT=THREE.RepeatWrapping
  scan.anisotropy=4
  function make(hide){
    const stock=ctx.ink(0xffffff,{vertexColors:true,lit:.677,rim:.154,metal:hide?.076:.148,scan,
      profile:hide?[3.412,.832,.584,2.276]:[1.581,.851,.432,2.239]})
    const prepare=stock.onBeforeCompile
    stock.customProgramCacheKey=()=> 'nocturne:rail:joinery'
    stock.onBeforeCompile=shader=>{
      prepare(shader)
      shader.fragmentShader=shader.fragmentShader.replace('vec4 sampleData=texture2D(nScan,st);',`
        vec2 pick=nScale.z>.512?vec2(1.,0.):vec2(0.,1.);
        vec2 uvStep=vec2(.001953125,0.);
        if(nScale.z<.512)st*=vec2(.68,1.179);
        float grain=dot(texture2D(nScan,st).gb,pick);
        vec2 bump=vec2(dot(texture2D(nScan,st+uvStep).gb,pick),
                       dot(texture2D(nScan,st+uvStep.yx).gb,pick));
        vec4 sampleData=vec4(.502+(bump-grain)*.714,.416+(grain-.49)*.831,.617+(grain-.5)*.176);
      `)
    }
    return stock
  }
  return {walnut:make(false),hide:make(true)}
}

const axis=new THREE.Vector3(),u=new THREE.Vector3(),v=new THREE.Vector3()
const profile=new Set(['metal','marble','diffuser','slab','walnut','hide'])

// On the locomotive the smokebox, boiler, hubs and copper pipework span
// several orders of magnitude. The barrel unwraps at its real circumference
// and length. Separate planar ends take independent UVs and flat normals,
// so that a steel wheel face neither pinches nor shines like a rubber ball.
export class RailDraft extends Draft {
  rod(a,b,r,col,kind='metal',n=6,rt=r,caps=false) {
    if(!profile.has(kind)||Math.max(r,rt)<.037)
      return super.rod(a,b,r,col,kind,n,rt,caps)
    axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const length=axis.length()
    if(length<1e-7)return
    axis.multiplyScalar(1/length)
    if(Math.abs(axis.y)>.95)u.set(1,0,0)
    else u.set(0,1,0)
    u.cross(axis).normalize()
    v.crossVectors(u,axis)
    const batch=this.batch(kind),first=batch.p.length/3
    const slope=(r-rt)/length,k=1/Math.sqrt(1+slope*slope)
    const width=.24*(r+rt),left=.454*a[0]+.185*a[2],top=.344*a[1]-.221*a[2]
    const rgb=tint(col,1)
    const capA=[],capB=[],uvA=[],uvB=[]
    for(let j=0;j<=n;j++){
      const angle=TAU*j/n,c=cos(angle),s=sin(angle)
      const x=c*u.x+s*v.x,y=c*u.y+s*v.y,z=c*u.z+s*v.z
      const nx=(x+axis.x*slope)*k,ny=(y+axis.y*slope)*k,nz=(z+axis.z*slope)*k
      const q=left+angle*width
      this.vertex(batch,a[0]+r*x,a[1]+r*y,a[2]+r*z,nx,ny,nz,rgb,q,top)
      this.vertex(batch,b[0]+rt*x,b[1]+rt*y,b[2]+rt*z,nx,ny,nz,rgb,q,top+length*.48)
      if(j<n){
        const o=first+j*2
        batch.i.push(o,o+1,o+3,o,o+3,o+2)
        if(caps){
          capA.push([a[0]+r*x,a[1]+r*y,a[2]+r*z])
          capB.push([b[0]+rt*x,b[1]+rt*y,b[2]+rt*z])
          uvA.push([left+.48*r*c,top+.48*r*s])
          uvB.push([left+.48*rt*c,top+.48*rt*s])
        }
      }
    }
    if(caps){
      this.face(capA,col,kind,uvA)
      this.face(capB.reverse(),col,kind,uvB.reverse())
    }
  }
}
