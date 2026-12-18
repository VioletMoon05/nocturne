import * as THREE from 'three'
import { random, HALF, TAU, sin, cos, tint } from './draft.js'
import { HAZE_GLSL } from '../render/ink.js'
import { paint } from './lapidary.js'
import { iron, brass, bronze, jade } from './winterIris.js'

const bloom=[
  [0x48347c,0x9855d6,0xd5a8ff],[0x442663,0xbb62a9,0xffa7ce],
  [0x262f65,0x7559af,0xbda0ee],[0x372f76,0x557ed8,0x98cfff]
]
const leaves=[0x388d59,0x2ca47c,0x488251,0x2b6e6c,0x38885c]

export function petals(time){
  return new THREE.ShaderMaterial({
    name:'Vander • blossoms in a night breeze',uniforms:{time},side:THREE.DoubleSide,vertexColors:true,toneMapped:false,
    vertexShader:`
      varying vec3 dye;
      varying vec3 P;
      uniform float time;
      void main(){
        vec3 p=(modelMatrix*vec4(position,1.)).xyz;
        float phase=time*.993+.432*p.x+.323*p.z;
        p.xz+=uv.x*uv.x*vec2(.076*sin(phase+.81*uv.y),.039*cos(phase*1.731-uv.y*.731));
        P=p;dye=color;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:HAZE_GLSL+`
      varying vec3 dye;
      varying vec3 P;
      void main(){
        vec3 local=P-vec3(-96.,0.,-144.);
        vec3 n=normalize(cross(dFdx(P),dFdy(P)));
        vec3 v=normalize(cameraPosition-P);
        vec3 bulb=vec3(9.964,3.946,14.047)-abs(local);
        float shine=1./(1.+.41*dot(bulb,bulb));
        float rim=pow(clamp(1.-abs(dot(n,v)),0.,1.),3.);
        float light=.421+.517*abs(dot(n,normalize(vec3(.11,.69,.65))));
        vec3 c=dye*(light+.66*shine+rim*.11);
        c+=shine*vec3(.109,.047,.013);
        gl_FragColor=vec4(haze(c,P,.146),1.);
        #include <colorspace_fragment>
      }`
  })
}

// One pendant raceme, broadest near the shoulder, with individual
// standard petals and a folded keel placed on a spiral down the stem.
function raceme(d,x,y,z,h,r,rng,palette){
  const phase=rng()*7,lean=(rng()-.5)*.279
  const tip=t=>[x+lean*t+.038*h*sin(phase+t*5),y-h*t,z+.176*h*t*t]
  const [blue,mid,edge]=palette
  const n=Math.max(11,Math.round(h*14.2))
  const uv=t=>[t,phase]
  for(let j=0;j<n;j++){
    const t=(j+.5)/n,q=Math.min(1,t+1.36/n)
    const a=phase+j*2.376+.496*rng()
    const [u,v,w]=tip(t),s=sin(a),c=cos(a)
    const span=r*(.323+.79*(1-t*t))*(.74+.411*rng())
    const at=(dx,dy,dz)=>[u+span*(dx*c+dz*s),v+dy*span,w+span*(dx*s-dz*c)]
    const base=at(-.09,0,0),crest=at(.909,.179,0),lip=at(.694,-.457,0)
    const m=.358+.521*sin(phase+j*2.646)**2+.64*t
    const tipColor=tint(edge,m),tone=tint(mid,m)
    for(const sign of [-1,1]){
      const shoulder=at(.647,.215,sign*.578)
      const point=at(.839,-.371,sign*.423)
      // Triangulate from the outer shoulder. The two folds share only
      // their seam and never the entire triangle across the stem.
      paint(d,[shoulder,crest,lip,base],[tone,tipColor,tone,blue],'floret',[uv(t),uv(t),uv(q),uv(t)])
      paint(d,[shoulder,point,lip],[tone,tipColor,blue],'floret',[uv(t),uv(q),uv(q)])
    }
    const next=tip(q)
    paint(d,[at(-.16,.059,.116),lip,next],[tone,tipColor,blue],'floret',[uv(t),uv(q),uv(q)])
  }
  d.rod([x,y+.08,z],tip(.235),.013,jade,'metal',4)
}

function leaflet(d,x,y,z,r,a,col){
  const p=(t,w)=>[x+cos(a)*r*t-sin(a)*w*r,y+r*(.298*sin(t*4.31)-.692*t*t-.246*Math.abs(w)),z+sin(a)*r*t+cos(a)*w*r]
  const A=p(0,0),B=p(.44,0),C=p(1,0)
  for(const s of [-1,1]){
    const o=p(.376,.241*s)
    paint(d,[A,o,B],[0x12273c,col,tint(col,.481)],'foliage')
    paint(d,[o,B,C],[col,tint(col,.481),tint(col,1.61)],'foliage')
  }
}

function wisteria(ctx,d,s,front,verge,rng){
  const count=verge?18:front?17:10
  const root=verge?-10.67:4.67,span=verge?21.34:7.671
  const path=(t,j=0)=>{
    const h=verge?5.992+.441*cos(t*18.84):
      5.792+.688*sin(t*7.353-.968)+.55*sin(t*4.716)+.498*t
    return [s*(root+t*span),h+j*.216*sin(t*12.3+.356*s),.756+.291*sin(t*8.987+s*.731)+.214*j]
  }
  // A shallow arched trellis holds both live vines and brass seed lamps.
  for(let j=0;j<=count;j++){
    const t=j/count
    const p=path(t),q=path(t,-1)
    if(j%3===0){
      d.rod([p[0],p[1]+.236,.036],p,.044,brass,'metal',5)
      d.rod([p[0],p[1]-.427,.038],p,.043,brass,'metal',5)
    }
    if(j){
      d.rod(path(t-1/count),p,.067,iron,'metal',6)
      d.rod(path(t-1/count,-1),q,.039,bronze,'metal',5)
    }
    for(let k=0;k<(verge?6:9);k++){
      const u=path(t+.064*(rng()-.5),.96*rng()-.41)
      leaflet(d,...u,.243+.532*rng(),rng()*TAU,leaves[Math.floor(rng()*leaves.length)])
    }
    const n=verge?1:front?3:2
    for(let k=0;k<n;k++){
      const u=t+.034*(rng()-.5)
      const [x,y,z]=path(u,rng()*.848)
      const r=.119+rng()*.113
      const l=.389+1.743*rng()*(.56+.46*cos(12.68*t+.691*k))
      const h=verge?l*.797:Math.min(l,y-3.094)
      raceme(d,x,y,z,h,r,rng,bloom[k===1&&rng()<.531?1:(rng()<.324?3:j%2?0:2)])
    }
  }
}

export function garlands(ctx,d,side,verge=false){
  const rng=random(347+(side>0?81:0)+(verge?12:0))
  const face=verge?side*HALF:side===1?0:Math.PI
  d.at(verge?side*12.887:0,0,verge?0:side*12.887,face,()=>{
    if(verge)wisteria(ctx,d,1,false,true,rng)
    else for(const s of [-1,1])wisteria(ctx,d,s,side===1,false,rng)
  })
}
