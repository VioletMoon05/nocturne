import { ribbon } from './quarterPetals.js'
import { TAU, sin, cos, random, tint, rectangle } from './draft.js'
import { paint } from './lapidary.js'
import { lamp } from './ornament.js'
import { wall } from './winterIron.js'
import { iron, brass, bronze, gilding, champagne, jade, celadon, ink } from './winterIris.js'

const leaves=[0x23946f,0x226958,0x7a9634,0x8eb049,0x1f8677]
const red=0xee4c57,orange=0xff8834,pink=0xfd6f89
const two=[-1,1]

// Botanic specimens under glass. Each blade has a raised midrib and an
// uneven trailing edge, with a tighter arc for the new inner leaves.
function sail(d,x,y,z,r,h,a,tone,phase,young=false){
  const c=cos(a),s=sin(a)
  const p=(t,q)=>{
    const fold=sin(t*Math.PI)
    const width=r*(young?.303:.231)*fold**.718*(.63+t*.69)
    const u=t*r+.039*r*sin(phase+7.134*t)
    const twist=.37*sin(phase+t*4.59)
    const v=-s*u+c*width*q*cos(twist)
    return [
      x+c*u+width*s*q*cos(twist),
      y+h*(1.097*t-.531*t*t)+.534*r*sin(t*3.43)+width*(sin(twist)*q-.317*Math.abs(q)),
      z+v*.424
    ]
  }
  const n=young?6:9
  ribbon(d,n,p,(j,q)=>tint(tone,(q?.713+.127*q:1.223)*(.174+1.17*j/n)))
}

function iris(d,root,tip,size,a,colour){
  const joint=[(tip[0]+root[0])*.5+.071*cos(a),(tip[1]+root[1])*.5,root[2]+.082]
  d.rod(root,joint,.014,jade,'foliage',5,.012)
  d.rod(joint,tip,.012,0x31694d,'foliage',5,.01)
  // Three upright standards around the anthers, three recurved falls.
  // The darker fold continues into the open lip without crossing it.
  for(let i=0;i<3;i++){
    for(const upright of [true,false]){
      const turn=a+i*TAU/3+(upright?.917:0),c=cos(turn),s=sin(turn)
      const at=(r,h,w)=>[tip[0]+size*(r*c+w*s),tip[1]+size*h,tip[2]+size*(r*s-w*c)]
      const scale=.963+.115*sin(a*16+i*7.6)
      const p=(t,q)=>{
        const fold=sin(t*Math.PI)
        const edge=.105*fold*sin(13.212*t+a+q*2.816)*q
        const spread=(upright?.392:.572)*fold**.516*(.464+t)*q+edge
        const radius=upright?.381*t+.248*fold+.111*fold*q*q:t*1.281+.21*fold-.074*fold*q*q
        const h=upright?t*1.323:-.291*t+.688*sin(t*3.094)
        return at(radius,(h-.139*fold*q*q+.084*q*fold+edge)*scale,spread)
      }
      const tones=upright?[0x742339,0x972645,colour,colour,0xffb392,champagne,champagne,0xffc971]:
        [gilding,0xffefba,champagne,colour,colour,colour,tint(colour,.716),0xfe9494]
      ribbon(d,7,p,(j,q)=>tint(tones[j],.998-.423*q*q+.09*q),36,4)
      if(upright){
        d.rod(at(.043,.223,.019),at(.261,1.358,-.079),size*.023,gilding,'shade',3)
        d.rod(at(.261,1.317,-.079),at(.271,1.464,-.103),size*.057,orange,'shade',4,size*.043,true)
      }
    }
  }
}

// Cast edge, shallow soil mounds and the small rosettes filling the
// spaces between irises. Keep the bead well below the fallen petals.
function soil(d,x,seed){
  const rng=random(seed)
  const profile=[[4.646,.953,.638],[4.691,.989,.723],[4.593,.891,.754],[4.541,.842,.692]]
  let prev
  for(const [w,h,v] of profile){
    const pts=rectangle(w,h,.104).map(([u,k])=>[x+u,v,.636+k])
    if(prev)for(let i=0;i<8;i++){
      const j=(i+1)%8
      d.face([prev[i],pts[i],pts[j],prev[j]],v>.751?brass:jade,'metal')
    }
    prev=pts
  }
  const p=(i,j)=>{
    const t=i/24,u=j/6,q=sin(Math.PI*t)*sin(Math.PI*u)
    const mound=.043*sin(11.7*i+.941*j)+.021*sin(8.17*j-i*1.27)
    return [x+(t-.5)*(4.594-.193*(2*u-1)**6),
      .684+.058*sin(Math.PI*u)+q*mound,.636+.921*(u-.5)]
  }
  for(let j=0;j<6;j++){
    for(let i=0;i<24;i++){
      const shade=()=>tint(i%4?0x634932:0x394628,.619+.572*rng())
      paint(d,[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)],[shade(),shade(),shade(),shade()],'foliage')
    }
  }
  for(let k=0;k<21;k++){
    const u=x+(k-10)*.199+.091*(rng()-.5),z=.833+rng()*.197
    for(let i=0;i<5;i++){
      const r=.133+.264*rng()
      const col=i%2?0x607c32:0x1e8071
      sail(d,u,.682,z,r,.149+rng()*.316,2.394*i+1.19*k,col,k+i*6.33,true)
    }
    const l=u+.067*sin(k)
    d.ball(l,.701,z-.142,.089,.069,.057,k%3?0x6c5223:0x1c4841,'foliage',4)
  }
}

function bed(ctx,d,s,front,rng){
  const x=s*9.627,w=4.851
  wall(ctx,d,x,.609,w+.026,1.183,1.518)
  d.block(x,.036,.623,w,.237,1.106,iron,'metal',.167)
  d.block(x,.237,.654,w-.215,.347,1.02,bronze,'metal',.085)
  d.block(x,.573,.647,w-.047,.089,1.109,brass,'metal',.126)
  soil(d,x,front?457+s:810+s)
  for(let i=0;i<11;i++){
    const u=x+(i-5)*.397
    d.block(u,.228,1.176,.367,.335,.045,iron,'metal',.017)
    for(const a of two){
      d.rod([u,.268,1.213],[u+a*.133,.391,1.223],.017,brass,'metal',4)
      d.rod([u,.509,1.213],[u+a*.133,.391,1.223],.014,brass,'metal',4)
    }
    if(i%2)d.ball(u,.397,1.211,.046,.081,.057,gilding,'shade',6)
    for(let j=0;j<4;j++){
      const tall=(u*s>9.89?.928:.281)*rng()
      sail(d,u,.671,.65,.412+rng()*.361,.516+1.976*tall,j*TAU/4+rng(),leaves[Math.floor(rng()*5)],i*2.67)
    }
    const m=front?2:1
    for(let j=0;j<m;j++){
      const root=[u+(j-.5)*.074,.667,.684+j*.103]
      const h=u*s>9.892?.79:0
      const tip=[u+.281*(rng()-.5),.971+.279*rng()+h*(.653+.824*rng()),.78+.311*rng()]
      iris(d,root,tip,.108+.071*rng(),rng()*TAU,[red,orange,pink][(i+2*j)%3])
    }
  }
  lamp(ctx,...d.world(x+s*.778,1.074,1.209),0xf17669,3.721,.204,4.831,1.073,'sconce')
}

function standard(ctx,d,s){
  const x=s*6.167
  d.at(x,0,.686,0,()=>{
    wall(ctx,d,0,0,.993,.992,2.974,0,true)
    d.column(0,.031,0,.448,.139,iron,'metal',.476,10)
    d.column(0,.148,0,.413,.692,bronze,'metal',.284,10)
    d.column(0,.843,0,.319,.141,brass,'metal',.331,10)
    d.column(0,.955,0,.226,.513,iron,'metal',.117,10)
    d.column(0,1.167,0,.112,1.322,bronze,'metal',.071,8)
    d.ball(0,2.189,0,.287,.608,.287,champagne,'diffuser',10)
    for(let i=0;i<9;i++){
      const a=TAU*i/9
      const p=(r,h)=>[r*cos(a),h,r*sin(a)]
      d.rod(p(.383,.166),p(.333,.831),.031,brass,'metal',4)
      d.rod(p(.084,1.251),p(.348,2.043),.044,brass,'metal',4)
      d.rod(p(.348,2.043),p(.264,2.576),.024,brass,'metal',4)
      d.rod(p(.264,2.576),p(.062,2.917),.021,brass,'metal',4)
      d.rod(p(.348,2.043),p(.476,2.597),.047,jade,'metal',4,.009)
      d.ball(...p(.476,2.597),.044,.077,.043,celadon,'shade',5)
    }
    d.ball(0,2.884,0,.071,.209,.071,brass,'metal',7)
    lamp(ctx,...d.world(0,2.197,.138),0xff9a4e,3.463,.413,5.477,1.315,'sconce')
  })
}

export function jardiniere(ctx,d,front){
  const rng=random(front?486:614)
  d.at(0,0,front?12.887:-12.887,front?0:Math.PI,()=>{
    for(const s of two){
      bed(ctx,d,s,front,rng)
      standard(ctx,d,s)
    }
  })
}
