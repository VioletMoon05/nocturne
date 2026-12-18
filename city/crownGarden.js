import { HALF, TAU, cos, sin } from './draft.js'
import { wheel } from './movement.js'
import { side, coal, brass, gold, copper, ivory, ice, jade, bend, leaf, circuit } from './crownWire.js'
import { boxSign, counters, ribs } from './crownCounter.js'

const ruby=0xc82a63, lilac=0xf698b5, turquoise=0x5ad0c9, plum=0x57314a
const curve=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))

// A bird in cloisonné enamel flies a letter over the Air Mail depot.
// Long narrow primary feathers and the turning tail catch the light
// independently, even looking down the street along the wall.
function plume(d,a,b,width,bright,dark){
  const x=b[0]-a[0],y=b[1]-a[1],r=width/Math.hypot(x,y)
  const p=(t,v,w)=>[a[0]+x*t+y*r*v,a[1]+y*t-x*r*v,a[2]*(1-t)+b[2]*t+w]
  const m=p(.42,.144,.175),l=p(.671,.174,.112)
  for(const s of side){
    const k=p(.393,.109+s,.028),q=p(.806,.13+.624*s,.016)
    const c=s<0?bright:dark
    leaf(d,[a,k,m],c,'diffuser',[.312,.572,.958])
    leaf(d,[k,m,l,q],c,'diffuser',[.547,1.018,.632,.462])
    leaf(d,[l,q,b],c,'diffuser',[.632,.477,1.291])
    d.chain([k,q,b],.027,brass,'metal',5)
  }
  d.chain([a,m,l,b],.021,bright,'diffuser',5)
}

// A collar at each end of the bronze stand-off hides the fixing. The
// longest cantilevers are stayed at the junction with the feather.
function stay(d,a,r,brace=0){
  const p=t=>[a[0],a[1],a[2]-(a[2]+2.782)*t]
  d.rod(a,p(1),r,coal,'metal',7,1.27*r)
  for(const c of [.05,.74]){
    d.rod(p(c),p(c+.127),1.63*r,copper,'metal',7,1.27*r)
    d.rod(p(c-.015),p(c+.011),1.84*r,brass,'metal',7)
    d.rod(p(c+.093),p(c+.116),1.42*r,gold,'diffuser',7)
  }
  if(brace!==0){
    const q=p(.991)
    q[1]+=brace
    d.rod(q,p(.269),.681*r,brass,'metal',6)
  }
}

function bird(d){
  for(let i=0;i<5;i++){
    const u=[.427+.282*i,.463-.039*i,.292]
    const t=[-.424+1.114*i,4.051-.276*i,.317+.029*i]
    plume(d,u,t,.413,i%2?0xb397be:ice,0x296186)
  }
  for(let j=0;j<5;j++){
    const a=[1.093+j*.218,-1.199,.595]
    const b=[3.895+j*.808,-3.12+j*.522,.456]
    plume(d,a,b,.367,j%2?turquoise:ice,j%2?jade:0x42507b)
  }
  // The body is centered on a curved keel. Short tapered breast scales
  // meet the periwinkle fan of the far wing behind the jade shoulder.
  const keel=[
    [-1.143,.271,.159],[-.827,.405,.544],[-.422,.287,.767],[.127,.136,.864],
    [.624,-.286,.938],[1.315,-.725,.636],[2.243,-1.107,.411],[2.977,-1.346,.097]
  ]
  const q=(j,k)=>{
    const [x,y,r]=keel[j],a=k*TAU/12
    return [x,y+r*cos(a),.743+r*sin(a)]
  }
  for(let j=1;j<keel.length;j++){
    for(let k=0;k<12;k++){
      const col=k<3?turquoise:k<4?0x227e8f:j<5?ruby:0x748393
      const a=q(j-1,k),b=q(j,k),v=q(j,k+1),u=q(j-1,k+1)
      if(k<6){
        leaf(d,[a,b,v],col,'diffuser',[.801,.782,1.293])
        leaf(d,[a,v,u],col,'diffuser',[.712,.944,.449])
      }else d.face([a,u,v,b],jade,'enamel')
    }
  }
  for(const k of [0,5])bend(d,keel.map((_,j)=>q(j,k)),.029,gold,'metal',5)
  const eyeX=-.626
  wheel(d,eyeX,.501,1.508,.261,.463,brass,'metal',14)
  wheel(d,eyeX,.501,1.532,.175,.063,coal,'enamel',12)
  d.ball(eyeX-.066,.562,1.542,.051,.059,.052,ivory,'diffuser',7)
  const beak=[[-.931,.241,.824],[-2.318,-.115,.957],[-3.396,-.547,.869]]
  for(let i=1;i<3;i++){
    d.rod(beak[i-1],beak[i],i===1?.136:.063,brass,'metal',7,i===1?.074:.006,true)
    const rim=p=>[p[0],p[1]+.045,p[2]+.084]
    d.rod(rim(beak[i-1]),rim(beak[i]),.025,gold,'diffuser',6)
  }
  for(let j=0;j<9;j++){
    const a=[.541+.137*j,-.314-.074*j,1.837-.067*j]
    const b=[2.162+.669*j,4.486-.433*j,.932+.083*cos(j*.811)]
    const v=j%3===1
    plume(d,a,b,.318+j*.019,v?ice:turquoise,v?0x204e75:0x1b6776)
    if(j%3===0)stay(d,b,.054,-1.211)
  }
  for(let j=0;j<5;j++){
    const a=[.476+.148*j,-.297-.117*j,1.853-.03*j],b=[1.346+.321*j,1.264-.246*j,1.987-.081*j]
    plume(d,a,b,.359,0x7ad8ba,0x155456)
  }
  const n=curve(14,t=>[-.622+1.519*t,-.02-.945*t+.121*sin(TAU*t),1.449-.128*t])
  bend(d,n,.04,brass,'metal',6)
  for(let i=1;i<n.length;i+=2){
    const a=n[i]
    circuit(d,'heat',i*.186,()=>d.ball(...a,.058,.063,.061,lilac,'lamp',6))
  }
  for(const v of [[-.512,.292,.931],[1.954,-.771,1.14],[5.445,-1.385,.509]])stay(d,v,.099,.996)
}

// The carrier takes the very corner of a folded air-letter in its beak.
// The ivory panels meet at two thin bronze seams, under a red wax seal.
// Wires behind it continue the arcs of a cancellation mark at full scale.
function letter(d){
  const navy=0x193155, red=0xd52830, paper=0xffcf9f
  const p=(u,v,z)=>[-3.316-.96*u-.276*v,-.496+.276*u-.96*v,.923+.067*u+.105*v+z]
  const w=4.729,h=2.638
  const a=p(0,0,0),b=p(w,0,0),c=p(w,h,0),e=p(0,h,0)
  const l=p(w*.5,h*.534,.166),k=p(w*.5,h*.598,.235)
  leaf(d,[a,e,l],paper,'diffuser',[.716,.487,.72])
  leaf(d,[b,c,l],paper,'diffuser',[.932,.746,.594])
  leaf(d,[c,e,l],ivory,'diffuser',[.771,.559,.571])
  leaf(d,[a,b,k],paper,'diffuser',[.957,.872,1.067])
  d.chain([c,l,e],.028,brass,'metal',5)
  d.chain([a,k,b],.053,navy,'enamel',6)
  d.chain([a,b,c,e,a],.081,brass,'metal',6)
  for(const v of [0,h])for(let j=0;j<13;j++){
    const u=j*(w/13),t=v===0?1:-1
    const block=[p(u+.034,v,.086),p(u+.234,v,.086),p(u+.329,v+t*.165,.101),p(u+.126,v+t*.165,.101)]
    leaf(d,block,j%2?navy:red,j%2?'enamel':'diffuser')
  }
  wheel(d,k[0],k[1],k[2]+.104,.45,.272,red,'enamel',18)
  wheel(d,k[0],k[1],k[2]+.132,.389,.082,red,'diffuser',18)
  wheel(d,k[0],k[1],k[2]+.162,.282,.074,ruby,'enamel',12)
  for(let j=0;j<8;j++){
    const a=j*TAU/8,b=a+.39
    const q=(r,t,z)=>[k[0]+r*cos(t),k[1]+r*sin(t),k[2]+z]
    const m=q(0,0,.291),tip=q(j%2?.184:.323,a,.182)
    leaf(d,[m,tip,q(.097,b,.186)],ivory,'diffuser')
    leaf(d,[m,tip,q(.097,a-.39,.186)],brass)
  }
  for(const v of [b,c,e])stay(d,v,.069)
  for(let j=0;j<4;j++){
    const points=curve(16,t=>[-7.077-(4.29-.451*j)*t,.66-j*.623+.373*sin(6.612*t+.372),.535+.134*cos(TAU*t)])
    bend(d,points,.118,navy,'enamel',6)
    bend(d,points.map(([x,y,z])=>[x,y,z+.116]),.043,j%2?lilac:ice)
    // Carry the cancellation round the west end in one bend so the
    // approaching player sees the motif before the letter comes into view.
    const [x,y,z]=points.at(-1),r=.338
    const arc=curve(6,t=>[x-r*sin(HALF*t),y+.329*t,z-r*(1-cos(HALF*t))])
    d.chain(arc,.087,copper,'metal',6)
    d.chain(arc.map(([u,v,w],k)=>{
      const a=HALF*k/6
      return [u-.089*sin(a),v,w+.089*cos(a)]
    }),.036,j%2?lilac:ice,'diffuser',5)
    d.at(x-r,0,0,-HALF,()=>{
      const turn=curve(12,t=>[z-r-(z-r+2.731)*t,y+.329+.254*sin(5.912*t),0])
      bend(d,turn,.087,copper,'metal',6)
      bend(d,turn.map(([u,v])=>[u,v,.089]),.036,j%2?lilac:ice)
    })
    if(j===0||j===3)stay(d,points[7],.052)
  }
}
export function airmail(ctx,d,fine){
  if(fine){
    for(const s of side)counters(d,'airmail',0,s)
    return
  }
  // Clear the original oriel and the iron balcony at the second floor.
  d.at(0,9.667,2.674,0,()=>{
    letter(d)
    bird(d)
  })
  ribs(ctx,d,-7.794,4.004,7.973,1.918,0xffae76,5)
  for(const s of side){
    const x=s*7.584
    boxSign(d,'airmail',s,x,4.889,5.182,.939,.748,2)
    for(let j=1;j<=3;j++){
      const u=s*(j+.5)*3.017
      const curveTop=curve(18,t=>[u+1.245*cos(Math.PI*t),2.978+1.11*sin(Math.PI*t),.349])
      bend(d,curveTop,.029,brass,'metal',5)
      for(let k=-2;k<=2;k++){
        const a=HALF*k/3
        const p=(r,t)=>[u+r*sin(a)+t*cos(a),2.998+r*cos(a)-t*sin(a),.347]
        const m=p(.477,.011)
        leaf(d,[p(.109,0),p(.406,-.075),m,p(.781,0)],plum,'enamel')
        leaf(d,[p(.109,0),p(.406,.081),m],lilac,'diffuser')
        d.rod(p(.146,0),p(.896,0),.013,brass,'metal',5)
      }
    }
    for(const a of [4.431,6.294]){
      d.block(x,a,.452,8.501,.122,.916,jade,'enamel',.049)
      d.panel(x,a+.032,.918,8.221,.034,lilac,'diffuser')
      for(let j=-5;j<=5;j++)d.ball(x+.705*j,a+.086,.941,.036,.039,.025,ivory,'diffuser',5)
    }
  }
  ctx.nav.air(...d.world(0,4.337,.454),23.749,2.238,1.095)
  ctx.nav.air(...d.world(-1.49,6.434,1.941),20.821,7.872,3.957)
  ctx.nav.air(...d.world(-.542,7.134,3.909),8.353,6.473,1.724)
  ctx.nav.air(...d.world(-6.241,6.481,3.786),4.732,4.346,1.353)
}
