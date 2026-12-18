import { HALF, TAU, cos, sin, tint } from './draft.js'
import { wheel } from './movement.js'
import { side, coal, brass, ivory, jade, copper, gold, ice, awningBox, bend, cable, circuit, leaf } from './crownWire.js'
import { blinds, boxSign, counters, ribs } from './crownCounter.js'

const hot=0xff5536,peach=0xffbc73,caseBlue=0x12253e,velour=0x591d29
const letters=[
  [[[-.42,1.127],[.457,1.127]],[[.26,1.109],[.26,.301],[.202,.134],[.096,.042],[-.068,0],[-.244,.01],[-.378,.104],[-.429,.252],[-.429,.322]]],
  [[[-.454,0],[-.099,1.1],[.014,1.142],[.107,1.079],[.462,0]],[[-.336,.357],[.335,.357]]],
  [[[-.419,1.119],[.403,1.119],[.425,1.05],[-.425,.058],[-.407,.014],[.434,.014]]]
]

// A high blade hung perpendicular to the record shop. The outline has
// a trip of lamps running up through the J to a small spinning-star lamp.
// The two signs read the same way from opposite ends of the street.
function script(d) {
  for(let i=0;i<4;i++){
    const y=.816+(3-i)*1.551
    const glyph=letters[Math.min(i,2)]
    for(const [j,stroke] of glyph.entries()){
      const line=(r,z)=>stroke.map(([x,v])=>[x*r,v+y,z+j*.017])
      bend(d,line(1.224,.17),.152,coal,'metal',7)
      bend(d,line(1.224,.285),.112,hot,'diffuser',7)
      bend(d,line(1.224,.385),.066,0xff9475,'diffuser',7)
      for(const v of [stroke[0],stroke.at(-1)]){
        const x=v[0]*1.224
        d.ball(x,y+v[1],.309,.101,.089,.112,0xff775f,'diffuser',6)
        d.rod([x,y+v[1],.159],[x,y+v[1],.032],.107,brass,'metal',6)
      }
    }
  }
  for(const s of side){
    const x=s*.98
    d.block(x,.247,.121,.129,6.733,.146,brass,'metal',.027)
    d.panel(x,.321,.207,.074,6.576,ice,'diffuser')
    for(let j=0;j<21;j++){
      const y=.404+j*.316
      const u=x+s*.197
      wheel(d,u,y,.143,.075,.108,brass,'metal',7)
      circuit(d,'wave',j*.46,()=>d.ball(u,y,.156,.049,.054,.039,j%3?gold:ivory,'lamp',5))
    }
  }
  // Eight blue-white reed stops and a crimson bullseye finish the crown.
  const y=7.623
  wheel(d,0,y,.137,.809,.36,coal,'enamel',20)
  cable(d,0,y,.208,.763,.763,0,TAU,.052,peach,'diffuser',22)
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    const p=(r,w,z)=>[r*sin(a)+w*cos(a),y+r*cos(a)-w*sin(a),z]
    const tip=p(i%2?.462:.695,0,.241),m=p(0,0,.315)
    leaf(d,[m,p(.236,-.079,.219),tip],ice,'diffuser')
    leaf(d,[m,p(.236,.098,.207),tip],0x4495ac,'diffuser')
  }
  wheel(d,0,y,.392,.144,.173,brass,'metal',9)
  wheel(d,0,y,.434,.116,.061,hot,'diffuser',10)
}

function blade(ctx,d,x,y){
  const z=2.472
  for(let j=0;j<4;j++){
    const v=j*.164
    d.block(x,y+.063*j,z,1.169-.248*j,6.431+.617*j,1.297+.429*j,caseBlue,'enamel',.049)
    for(const s of side){
      const u=z+s*(.713+j*.212)
      d.block(x,y+.037+v,u,1.196-.249*j,6.316+j*.532,.227,brass,'metal',.049)
      d.panel(x,y+.158+v,u+.12,.978-.248*j,6.041+j*.532, j===0?hot:peach,'diffuser')
    }
  }
  const mid=y+.16
  for(const s of side)d.block(x,mid+5.114,z+.818*s,1.377,2.559,.166,brass,'metal',.036)
  for(const j of [-1,0,1]){
    const h=1.149-.365*Math.abs(j)
    d.block(x,mid+7.95,z+.223*j,1.252,h,.179,j===0?jade:brass,'metal',.022)
  }
  for(const s of side)d.at(x+.641*s,mid,z,s*HALF,()=>{
    d.block(0,.124,0,2.597,6.967,.23,caseBlue,'enamel',.047)
    d.block(0,.181,.072,1.801,6.756,.091,velour,'enamel',.022)
    for(const t of side){
      const u=t*.818
      d.panel(u,5.344,.076,.048,2.308,peach,'diffuser')
    }
    script(d)
    for(const j of [-1,0,1]){
      const h=1.149-.365*Math.abs(j)
      d.panel(.223*j,8.14,-.011,.057,h-.222,ice,'diffuser')
    }
  })
  for(const j of [0,1]){
    const h=y+.501+j*5.571
    d.block(x,h,.694,.629,.246,1.998,coal,'metal',.069)
    d.rod([x,h,.39],[x,h+1.053,1.637],.082,brass,'metal',8)
    for(const s of side){
      const u=x+s*.467
      d.rod([u,h,.509],[u,h+1.174,1.531],.065,copper,'metal',6)
      d.block(u,h-.271,.321,.281,.711,.463,caseBlue,'enamel',.04)
    }
  }
  awningBox(ctx,d,x,y,z-.348,2.312,9.319,3.398)
}

// Take a section halfway between the two neighbouring tangents. The
// return bend has a continuous skin, including its inside radius, and
// the metal grain follows the length of the instrument.
function brassBody(d,path){
  const n=20
  const direction=(a,b)=>{
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],r=Math.hypot(x,y,z)
    return [x/r,y/r,z/r]
  }
  let distance=0
  const sections=path.map((p,j)=>{
    const [x,y,z,r]=p
    const a=path[j-1]??p,b=path[j+1]??p
    if(j)distance+=Math.hypot(x-a[0],y-a[1],z-a[2])
    const h=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const left=direction(a,j?p:b),right=direction(p===b?a:p,b)
    const [u,v,w]=direction([0,0,0],left.map((m,i)=>m+right[i]))
    const k=1/Math.hypot(u,v),slope=(b[3]-a[3])/h
    const point=(i,dr=0)=>{
      const angle=TAU*i/n-Math.PI/2
      const dx=-v*k*cos(angle)-u*w*k*sin(angle),dy=u*k*cos(angle)-v*w*k*sin(angle),dz=sin(angle)/k
      const normal=direction([0,0,0],[dx-slope*u,dy-slope*v,dz-slope*w])
      return [[x+dx*(r+dr),y+dy*(r+dr),z+dz*(r+dr)],normal]
    }
    return {point,r,distance}
  })
  const b=d.batch('metal'),start=b.p.length/3
  for(const [j,ring]of sections.entries()){
    const col=tint(j<2?coal:j>11?gold:brass,1)
    for(let i=0;i<=n;i++){
      const [p,v]=ring.point(i)
      d.vertex(b,...p,...v,col,.48*ring.r*TAU*i/n,.48*ring.distance)
      const k=start+j*(n+1)+i
      if(i&&j)b.i.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
    }
  }
  const point=(j,i,r=0)=>sections[j].point(i,r)[0]
  const end=path.length-1
  for(let i=0;i<n;i++){
    for(const j of [5,11,13,end]){
      const a=point(j,i,.004),b=point(j,i+1,.004)
      d.rod(a,b,j===end?.043:.022,j===end?peach:brass,j===end?'diffuser':'metal',5)
    }
    for(let j=13;j<=end;j++){
      const u=point(j,i,-.027),v=point(j,i+1,-.027)
      d.face([point(j-1,i,-.027),u,v,point(j-1,i+1,-.027)],j===end?0x71312a:coal,'enamel')
    }
  }
  const lip=Array.from({length:n},(_,i)=>point(12,i,-.021))
  d.face(lip,coal,'metal')
  for(const i of [8,12]){
    const line=sections.map(({point})=>point(i,.003)[0])
    bend(d,line,.023,i===8?peach:ivory,'diffuser',5)
  }
}

// A saxophone sign in turned brass. Tapered keys, levers, bell lip and
// mouthpiece are modeled separately so the silhouette holds from below.
function alto(d){
  const path=[
    [-1.777,2.125,.164,.047],[-1.336,2.384,.176,.076],[-1.185,2.448,.194,.076],
    [-.991,2.538,.21,.092],[-.722,2.486,.231,.105],[-.437,2.173,.239,.128],
    [.486,-1.593,.623,.233],[.724,-1.922,.664,.266],[1.052,-2.022,.672,.295],
    [1.416,-1.952,.634,.329],[1.699,-1.646,.587,.356],[1.732,-1.309,.545,.37],
    [1.661,-.85,.531,.403],[1.489,-.144,.577,.477],[1.301,.371,.823,.681],
    [1.154,.652,1.211,.995]
  ]
  brassBody(d,path)
  for(let j=0;j<8;j++){
    const t=.163+j*.108
    const a=path[5].slice(0,3).map((v,k)=>v+t*(path[6][k]-v))
    const p=[a[0]-.323,a[1]-.11,a[2]+.233]
    d.rod(a,p,.057,brass,'metal',6)
    wheel(d,p[0],p[1],p[2]+.119,.142,.174,brass,'metal',10)
    wheel(d,p[0],p[1],p[2]+.133,.093,.025,ivory,'diffuser',8)
    if(j%2===0)d.ball(a[0]+.19,a[1]-.065,a[2]+.168,.095,.073,.109,gold,'metal',7)
  }
  d.rod([-.851,1.913,.441],[.016,-1.787,.871],.032,brass,'metal',6)
  for(const p of [path[4],path[8],path[12]])d.rod(p.slice(0,3),[p[0],p[1],-1.8],.114,copper,'metal',7)
}

export function longPlay(ctx,d,fine){
  if(fine){
    for(const s of side)counters(d,'jazz',1,s)
    return
  }
  blade(ctx,d,9.043,5.797)
  blinds(ctx,d,'jazz')
  for(const s of side){
    boxSign(d,'jazz',s,s<0?-7.669:9.071,4.576,s<0?5.212:3.791,.838,.747,s<0?2:0)
    ribs(ctx,d,s*7.927,3.979,6.957,1.864,hot,5,1.117)
  }
  d.at(-.147,8.898,1.456,0,()=>alto(d))
  for(const s of side){
    const r=s>0?3.094:2.19
    for(let j=0;j<7;j++){
      const a=j*.402
      const p=(t,x,y)=>[s*(r+t*(s>0?4.915:8.675)+x),7.466+a+(j-3)*.163*t+y,.718-.131*t]
      const k=p(0,0,0),m=p(1-j*.036,0,0)
      d.rod(k,m,.081,brass,'metal',6)
      d.rod([k[0],k[1],k[2]+.07],[m[0],m[1],m[2]+.07],.034,j%2?gold:hot,'diffuser',5)
      circuit(d,'jazz',j,()=>d.ball(...m,.114,.114,.114,ivory,'lamp',6))
      d.rod(m,[m[0],m[1],-.22],.067,copper,'metal',5)
    }
  }
  ctx.nav.air(...d.world(0,5.858,1.433),23.34,6.574,3.046)
  ctx.nav.air(...d.world(.875,7.783,2.746),3.281,3.226,1.746)
}
