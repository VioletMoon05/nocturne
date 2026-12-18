import { TAU, sin, cos, tint } from './draft.js'
import { paint } from './lapidary.js'
import { sweep } from './quarterMould.js'

const both=[-1,1]
const ink=0x111528,teal=0x166361,sea=0x2f807a,mint=0x79c1a1,
  brass=0x925132,gold=0xea9c4a,wine=0x90213e,rouge=0xda3b5e,
  pearl=0xfcd798,rose=0xfe9079,cream=0xffefbc

// A folded leaf in blackened copper, with a fine vein of gilt. Each
// blade curves away from the stalk and bends back towards its tip.
function blade(d,a,b,k,span,deep=false){
  const p=(t,q)=>{
    const r=span*sin(Math.PI*t)
    return [a[0]+(b[0]-a[0])*t+r*(k*.449+q),
      a[1]+(b[1]-a[1])*t-k*q*r*.519,
      a[2]+(b[2]-a[2])*t+r*(.387+.312*q-.713*Math.abs(q))]
  }
  for(const s of both){
    const a=p(0,0),b=p(1,0),c=p(.41,s),e=p(.746,s),
      u=p(.41,0),v=p(.746,0)
    const dark=deep?brass:teal,frost=deep?gold:mint,mid=deep?gold:sea
    paint(d,[a,u,c],[ink,frost,dark],'brass')
    paint(d,[c,u,v,e],[dark,frost,mid,ink],'brass')
    paint(d,[e,v,b],[ink,mid,frost],'brass')
  }
  sweep(d,[p(0,0),p(.41,0),p(.746,0),p(1,0)],.013,gold,'inlay',4)
}

export function cornerReeds(d,s){
  const x=11.919*s
  const main=[x,7.202,1.395]
  for(const k of both){
    const root=[x+k*.148,5.326,.638]
    const ear=[x+k*.301,7.311,1.339]
    const p=t=>[root[0]+k*(.109*t+.484*sin(Math.PI*t)),root[1]+1.718*t,root[2]+.353*t+.102*sin(t*4.7)]
    const arch=Array.from({length:9},(_,i)=>p(i/8))
    sweep(d,[...arch,main],.041,brass,'brass',5)
    blade(d,p(.359),[x+k*.936,6.914,1.222],k,.177)
    blade(d,p(.136),[x+k*.876,6.217,.734],k,.141,true)
    blade(d,main,ear,k,.071,true)
    const b=p(.779)
    d.ball(...b,.078,.092,.087,rose,'shade',7)
    d.rod([x,5.277,.956],p(.48),.037,brass,'brass',5)
  }
}

// At trim height the original valance is nineteen full drops wide.
// Hang one scallop per drop, pipe the shade's seams and give every
// third rib a small serrated brass tassel.
export function pelmet(d,s){
  const center=s*7.5,z=2.026,dx=8.462/19
  for(let i=0;i<19;i++){
    const x=center+(i-9)*dx
    const fabric=i%2?wine:teal,fold=i%2?rouge:sea
    const aft=[x-dx/2,4.174,.141],fore=[x-dx/2,3.222,2.008]
    if(i>0){
      d.rod(aft,fore,.012,i%3?brass:gold,'inlay',4)
      if(i%3===0){
        d.rod([x-dx/2,4.123,.234],[x-dx/2,3.108,1.961],.023,brass,'brass',5)
        d.rod([x-dx/2,2.764,.231],[x-dx/2,3.013,1.962],.024,brass,'brass',5)
      }
    }
    const p=(j,k)=>{
      const t=j/6,arch=sin(Math.PI*t)
      return [x+dx*(t-.5),k?3.17:3.001-.137*arch,z+.038*arch+(k?.008:0)]
    }
    const seam=[]
    for(let j=0;j<6;j++){
      const sh=j===0||j===5?.786:1
      const lo=tint(fold,sh),hi=tint(fabric,sh)
      paint(d,[p(j,0),p(j+1,0),p(j+1,1),p(j,1)],[lo,lo,hi,hi],'inlay')
      seam.push(p(j,0))
    }
    seam.push(p(6,0))
    sweep(d,seam,.011,gold,'inlay',4)
    const ruby=i%3===0
    const color=ruby?rose:pearl
    const drop=k=>[x+k*.057,3.063,2.087]
    const a=[x,2.91,2.094],b=[x,3.123,2.083],c=[x,3.033,2.113]
    for(const k of both){
      paint(d,[a,c,drop(k)],[brass,color,fold],'shade')
      paint(d,[c,b,drop(k)],[color,cream,fabric],'inlay')
    }
    if(ruby){
      d.column(x,2.798,2.071,.023,.077,brass,'brass',.015,6)
      d.column(x,2.746,2.071,.039,.061,gold,'inlay',.012,6)
    }
  }
  d.block(center,3.156,2.037,8.476,.049,.088,brass,'brass',.028)
  d.block(center,3.222,1.981,8.48,.024,.039,0xeda453,'shade')
  d.block(center,3.118,1.941,8.487,.071,.083,ink,'brass')
}

// The return of the boxed sign is what the player sees from the east
// or west. An enamel medallion lies between its two brass handrails.
export function returns(d,s){
  d.at(3.071*s,4.48,1.208,s*Math.PI*.5,()=>{
    d.block(0,-.383,-.022,1.13,.764,.061,teal,'shell',.021)
    for(const h of [-.393,-.353,.351,.397]){
      const w=1.147-.093*(Math.abs(h)>.376)
      d.block(0,h,.017,w,.019,.038,gold,'inlay')
    }
    for(const q of both){
      const l=[0,0,.059],r=[q*.556,0,.077]
      for(const k of both){
        paint(d,[l,r,[q*.307,.107*k,.021]],[gold,wine,rose],'inlay')
        d.rod([q*.602,k*.303,.021],[q*.495,k*.17,.031],.013,brass,'brass',4)
      }
    }
    d.ball(0,0,.059,.208,.248,.076,brass,'inlay',12)
    for(let j=0;j<8;j++){
      const a=j*TAU/8
      const p=(r,b,z)=>[.189*r*cos(a+b),.224*r*sin(a+b),z]
      for(const k of both)paint(d,[p(.091,0,.15),p(.986,0,.121),p(.681,k*.391,.147)],
        [pearl,j%2?rose:gold,teal],'shade')
    }
    d.ball(0,0,.162,.084,.087,.06,pearl,'shade',9)
  })
}

export function northBlade(d){
  const x=-6.534
  for(const s of both){
    for(const z of [1.049,2.102]){
      const a=x+.119*s
      d.rod([a,5.632,z],[a,9.341,z],.021,gold,'inlay',5)
      for(let k=0;k<11;k++)d.ball(a,5.783+k*.341,z,.029,.038,.037,k%4?pearl:rose,'shade',5)
    }
    const p=t=>[x+s*(.056+.357*t*t),9.342+.76*t,1.861-.729*t*t]
    sweep(d,Array.from({length:6},(_,j)=>p(j/5)),.037,brass,'brass',6)
    blade(d,p(.271),[x+.528*s,10.129,1.933],s,.146)
    d.rod(p(1),[x+.437*s,9.527,.014],.032,brass,'brass',5)
  }
  d.ball(x,9.527,1.753,.141,.215,.154,rose,'shade',9)
}
