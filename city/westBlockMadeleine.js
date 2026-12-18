import { TAU, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { smallprint, title } from './lithographs.js'
import { gilt, ivory, antique, copper, chrome, jet, sides, stamp, piping,
  star, cut, oval, arc, stud } from './westBlockMetal.js'
import { cloche } from './westBlockCloche.js'
import { gown } from './westBlockGown.js'

const pomegranate=0x911731,teal=0x234251,pearl=0xffecbf,peach=0xffab7c
const bordeaux=0x431423

function mirror(d){
  for(let i=0;i<3;i++){
    const radius=i===0?4.233:i===1?4.061:3.84
    const y=11.164,z=.655+.173*i
    stamp(d,oval(0,y,radius,radius*1.227,48),z,.479,i===0?0x9c5238:i===1?jet:teal,i===1?'shell':'inlay')
    arc(d,0,y,z+.044,radius,radius*1.227,i===0?.107:.061,0,TAU,i===1?peach:ivory,'inlay',48)
  }
  for(let j=0;j<48;j++){
    const q=j*TAU/48
    if(j>24)continue
    const at=(r,t=q,h=0)=>[(r+.349*h)*cos(t),11.164+r*1.227*sin(t),1.079+.098*h]
    patch(d,[at(1.818,q-.027),at(3.566,q-.077),at(3.321,q,1),at(1.603,q,1)],
      [copper,teal,chrome,0x397b89],'silkGlass')
    d.rod(at(1.974),at(3.46,q,1),.019,gilt,'inlay',4)
    if(j%3===0)d.ball(...at(3.369,q,.793),.062,.068,.069,pearl,'shade',6)
  }
  for(const u of [-.441,.441]){
    d.rod([u,12.03,.177],[u,12.026,2.119],.161,copper,'brass',8)
    d.rod([u,10.488,.177],[u,10.631,2.148],.106,antique,'brass',7)
  }
}

function garland(d,x,y,z,scale){
  const n=scale<.6?4:7
  const at=(q,r,h)=>[x+r*scale*cos(q),y+r*scale*sin(q),z+h*scale]
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const a=i*TAU/5+.496*j
    const r=1-.258*j,h=.196*j
    const p=t=>{
      const b=a+(t-.5)*1.731,k=sin(Math.PI*t)
      return [at(b-.342,r*.212,h+.034),at(b-.188,r*(.632+.127*k),h+.092+.228*k),
        at(b,r*(.734+.257*k),h+.125+.227*k+.238*t)]
    }
    const color=(i+j)%2?0xb02643:0xd74053
    let prev=p(0)
    for(let k=1;k<=n;k++){
      const next=p(k/n)
      patch(d,[prev[0],prev[1],next[1],next[0]],[0x80213a,color,0xe8464e,0x671727],'silkGlass')
      patch(d,[prev[1],prev[2],next[2],next[1]],[color,peach,0xffd295,color],'silkGlass')
      if(scale>.6)d.rod(prev[2],next[2],.017*scale,gilt,'inlay',4)
      prev=next
    }
  }
  d.ball(x,y,z+.818*scale,.107*scale,.114*scale,.107*scale,pearl,'shade',7)
  for(let j=0;j<6;j++){
    const a=j*TAU/6
    d.ball(...at(a,.154,.721+.037*(j%2)),.038*scale,.041*scale,.038*scale,gilt,'shade',5)
  }
}

function fabric(d){
  // Three widths of bias ribbon drape from each satin garland and cross
  // over under the mirror. The rear web is blue where it rolls over.
  for(const s of sides){
    const f=s>0
    const flower=(x,y,z,r)=>garland(d,x*s,y,z,r)
    flower(7.641,f?10.521:12.311,1.834,1.759)
    flower(9.343,f?11.936:10.572,1.484,1.049)
    flower(6.311,f?11.716:10.411,1.491,.903)
    for(const [u,y,t] of [[7.641,f?10.521:12.311,1.834],[9.343,f?11.936:10.572,1.484],[6.311,f?11.716:10.411,1.491]]){
      d.rod([u*s,y,.048],[u*s,y,t+.122],.107,antique,'brass',6)
      d.chain([[s*6.813,8.748,1.391],[s*(u-.422),y-.716,t],[s*u,y,t+.122]],.054,teal,'inlay',5)
      const p=[u*s,y,t-.092]
      const tip=[(u-1.337)*s,y+.961,t-.313]
      const mid=[(u-.786)*s,y+.631,t+.143]
      for(const side of sides){
        const q=[mid[0]+s*side*.396,mid[1]+side*.211,t-.19]
        patch(d,[p,q,mid],[0x1b3335,0x2e9996,0xb3d9c1],'inlay')
        patch(d,[mid,q,tip],[0x86cdba,0x236261,0x539585],'inlay')
      }
      d.chain([p,mid,tip],.028,gilt,'inlay',5)
    }
    for(let j=0;j<3;j++){
      const at=t=>{
        const a=1.763*t
        const q=sin(Math.PI*t)
        return [s*(1.183+10.318*t),12.041-(f?2.145:2.913)*q-.538*j+2.092*t*t,
          .977+.153*j+.53*cos(a)+.42*(1-t)]
      }
      const edge=(t,u)=>{
        const [x,y,z]=at(t),v=u*(.668-.082*j)
        const beta=t*5.293+.547*j
        return [x,y+v*cos(beta),z+v*sin(beta)]
      }
      for(let i=0;i<28;i++){
        const a=i/28,b=(i+1)/28
        const c=j===1?0x21596c:pomegranate
        patch(d,[edge(a,-1),edge(a,1),edge(b,1),edge(b,-1)],
          [c,tint(c,1.95),j===1?0x4e9a9a:0xe45851,bordeaux],'silkGlass')
        for(const k of sides)d.rod(edge(a,k),edge(b,k),.025,k>0?gilt:peach,'inlay',5)
      }
      const tip=at(1)
      d.rod(tip,[tip[0],tip[1],.117],.094,copper,'brass',7)
      star(d,...tip,.259,.372,pearl,4)
    }
    for(const [x,y,r] of [[4.163,15.133,.311],[5.411,14.796,.199],[6.788,14.145,.341],
      [8.823,14.166,.306],[9.554,8.611,.199],[10.893,9.597,.147]])
      star(d,x*s,y,1.04,r,r*1.719,pearl)
  }
}

function marquee(d){
  const sign=cut(0,4.024,7.494,1.649,.252)
  stamp(d,sign,1.163,1.096,bordeaux)
  piping(d,sign,1.189,.054,gilt,'inlay')
  piping(d,cut(0,4.102,7.289,1.478,.219),1.211,.017,pearl,'shade')
  title(d,0,2,0,4.214,1.241,6.771,1.293,pearl)
  for(const s of sides){
    const x=s*7.507
    for(const y of [4.496,5.267,6.067]){
      d.block(s*7.816,y,.713,8.487,.049,.537,copper,'inlay',.019)
      d.panel(s*7.816,y+.016,.991,8.388,.019,pearl,'shade')
    }
    const panel=cut(x,4.701,2.677,1.032,.19)
    stamp(d,panel,1.063,.922,teal,'inlay')
    piping(d,panel,1.098,.046,gilt,'inlay')
    smallprint(d,0,s>0?2:0,x,4.821,1.129,2.457,.851,pearl)
    for(const x of [4.793*s,10.487*s]){
      d.rod([x,5.173,.113],[x,5.173,1.117],.128,copper,'brass',7)
      garland(d,x,5.173,1.038,.558)
    }
    for(const x of [3.015,6.031,9.047]){
      for(const k of sides)d.panel(s*x+k*.047,.249,.392,.023,2.173,gilt,'inlay')
      for(let i=0;i<4;i++)stud(d,s*x,.476+i*.183,.407,.038,ivory)
    }
  }
}

export function madeleine(d){
  mirror(d)
  fabric(d)
  d.at(0,7.161,2.683,0,()=>gown(d))
  marquee(d)
  d.at(7.542,.602,0,0,()=>cloche(d))
}
