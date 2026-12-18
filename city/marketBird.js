import { TAU, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { bend } from './crownWire.js'
import { bronze, straw, honey, milk, pair } from './marketGlass.js'

const blue=0x16598a, sky=0x3e9ed7, nile=0x1cb297, coal=0x11111b
const mosaic=[0x1c5b70,0x358da0,0x217d7c,0x15716a,0x257f71]
function sample(line,rate=4){
  const p=[]
  for(let k=1;k<line.length;k++){
    const A=line[Math.max(0,k-2)],B=line[k-1],C=line[k],D=line[Math.min(line.length-1,k+1)]
    for(let i=0;i<rate;i++)p.push(B.map((b,j)=>{
      const a=A[j],c=C[j],d=D[j],t=i/rate
      return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
    }))
  }
  p.push(line.at(-1))
  return p
}

// A single sculpted S curve. Keep the neck and breast in the same
// coordinate system so the bronze line follows their common silhouette.
function breast(d){
  const nodes=sample([
    [-1.606,9.589,.161],[-1.254,9.631,.419],[-.681,9.707,.681],[.043,9.831,.796],
    [.621,10.073,.606],[.824,10.474,.411],[.471,10.916,.329],[.002,11.234,.287],
    [-.173,11.641,.258],[-.038,12.02,.231],[.278,12.227,.209],[.692,12.247,.136]
  ])
  const p=(i,t)=>{
    const [x,y,r]=nodes[i],a=nodes[Math.max(0,i-1)],b=nodes[Math.min(nodes.length-1,i+1)]
    const u=Math.atan2(b[1]-a[1],b[0]-a[0]),l=r*cos(t)
    const dist=1.451+.069*sin(i*.142)
    return [x-l*sin(u),y+l*cos(u),dist+r*.447*sin(t)]
  }
  const col=(i,t)=>{
    const value=.374+.73*sin(t)+.213*cos(t+.217*i)+.368*cos(2*t-.981)
    return tint(i>19?sky:blue,value)
  }
  const n=18
  for(let j=0;j<n;j++){
    const t=j*Math.PI/n,u=(j+1)*Math.PI/n
    for(let k=1;k<nodes.length;k++){
      const i=k-1
      patch(d,[p(i,t),p(k,t),p(k,u),p(i,u)],[col(i,t),col(k,t),col(k,u),col(i,u)],'nacre')
    }
  }
  for(const s of [0,Math.PI]){
    const points=nodes.map((_,i)=>p(i,s))
    bend(d,points,.046,straw,'hammered',7)
    const inner=nodes.map((_,i)=>p(i,s?.89*Math.PI:.11*Math.PI))
    bend(d,inner,.018,honey,'diffuser',6)
  }
  // Cut a plumage of scalloped overlapping mail from the same curved form.
  for(let i=7;i<36;i+=2){
    const a=1+i%4*.25
    for(let j=1;j<6;j++){
      const t=(j+a-.76)/6.814*Math.PI
      const p0=(n,u,h)=>{
        const [x,y,z]=p(i+n,t+.227*u)
        return [x,y,z+h]
      }
      const A=p0(0,0,.046),B=p0(1,-1,.038),C=p0(2,0,.039),D=p0(1,1,.041)
      const m=p0(1,0,.081),k=j*.252+i*.714
      const c=tint(j%2?sky:nile,.877+.371*sin(k))
      patch(d,[A,B,m],[0x254875,0x388697,c],'nacre')
      patch(d,[A,m,D],[0x254875,c,0x287daa],'nacre')
      patch(d,[B,C,D,m],[0x163e6a,0x0e345f,0x2b6196,c],'nacre')
      d.chain([B,A,D],i<22?.009:.006,j%2?straw:honey,'hammered',4)
    }
  }
}

// Primary flight feathers with rolled edges, clipped tips and a second
// set of short shingled coverts. They curve over the casting at the root.
function wing(d){
  for(let i=0;i<10;i++){
    const n=14
    const p=(t,k,h=0)=>{
      const hump=sin(Math.PI*t),width=.073*hump**.57+.023*(1-t)
      const x=.429-t*(1.992+.101*i)+.032*k
      const y=9.96+.068*i-t*(.971-.062*i)+.294*hump+k*width
      const z=1.917-.557*t+.241*hump-.007*i+h
      return [x,y,z]
    }
    const base=mosaic[i%5]
    for(let q=0;q<n;q++){
      const t=q/n,u=(q+1)/n
      const m=p(t,0,.027),k=p(u,0,.027)
      for(const s of pair){
        const a=p(t,s),b=p(u,s),c=tint(base,s===1?1.37:.569)
        patch(d,[m,k,b,a],[nile,tint(c,1.238),c,base],'nacre')
      }
      if(i===9)d.rod(p(t,1),p(u,1),.031,straw,'hammered',7)
      d.rod(m,k,.016,i%2?bronze:straw,'hammered',5)
    }
  }
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const x=.517-.388*j-.033*i
    const y=9.742+.203*i-.086*j
    const z=1.987-.034*j-.009*i
    const plate=(t,k)=>[x-.709*t,y+.113*t+.124*sin(3*t)+k*.232*Math.pow(sin(Math.PI*t),.733),z+.032*sin(Math.PI*t)-.011*k]
    const pigment=mosaic[(j*3+i)%5]
    for(let k=0;k<7;k++){
      const a=k/7,b=(k+1)/7,A=plate(a,0),B=plate(b,0)
      for(const sign of pair){
        const D=plate(a,sign),C=plate(b,sign)
        const c=sign>0?pigment:tint(pigment,.433)
        patch(d,k===0?[A,B,C]:k===6?[A,B,D]:[A,B,C,D],[tint(c,2.153),c,tint(c,.457),c],'nacre')
        if(sign>0)d.rod(D,C,.014,straw,'hammered',4)
      }
    }
  }
}

function head(d){
  d.ball(.547,12.271,1.452,.437,.329,.296,0x1f8daa,'nacre',24)
  // Fine cheek plumage rolls round the chin. A returning highlight
  // under the bill keeps the dark eye clear of the bronze eye of the fan.
  const cheekbone=(t,w)=>{
    const a=-1.067+1.483*t
    const b=-1.319+.644*t+w
    return [.547+.442*sin(a)*cos(b),12.271+.335*sin(b),1.452+.314*cos(a)*cos(b)]
  }
  for(let i=0;i<6;i++){
    const b=i*.139
    const points=Array.from({length:11},(_,j)=>cheekbone(j/10,b))
    bend(d,points,i%3===0?.012:.008,i%3===0?honey:0x258e8e,i%3===0?'diffuser':'hammered',5)
  }
  const brow=sample([[.101,12.286,1.594],[.311,12.432,1.651],[.573,12.443,1.703],[.837,12.387,1.641],[.987,12.286,1.587]])
  bend(d,brow,.036,milk,'diffuser',6)
  const cheek=sample([[.213,12.086,1.623],[.369,12.174,1.707],[.617,12.173,1.746],[.942,12.253,1.584]])
  bend(d,cheek,.038,honey,'hammered',7)
  d.ball(.683,12.298,1.727,.13,.116,.054,honey,'diffuser',14)
  d.ball(.683,12.298,1.763,.093,.091,.042,coal,'nacre',14)
  d.ball(.714,12.333,1.8,.032,.032,.014,tint(milk,1.864),'lamp',10)
  const A=[.88,12.311,1.553],B=[1.117,12.287,1.561],C=[1.586,12.088,1.462]
  const D=[.945,12.107,1.532],E=[.918,12.198,1.659]
  patch(d,[A,B,E],[straw,milk,bronze],'hammered')
  patch(d,[B,C,E],[milk,honey,straw],'hammered')
  patch(d,[E,C,D],[0x974622,straw,0x5d301c],'hammered')
  d.rod(E,C,.023,0x411626,'hammered',6,.006)
  d.rod(B,C,.021,honey,'diffuser',5,.007)
  // Fanned crown of five articulated drops.
  for(let i=-2;i<=2;i++){
    const a=i*.369-.418,r=.992+.089*cos(i*2.928)
    const stem=t=>[.417+sin(a)*t*r,12.496+t*cos(a)*r,1.426+.119*sin(t*Math.PI)]
    bend(d,Array.from({length:9},(_,j)=>stem(j/8)),.027,straw,'hammered',5)
    const [x,y,z]=stem(1)
    d.ball(x,y,z,.138,.158,.074,bronze,'hammered',11)
    d.ball(x,y,z+.057,.101,.116,.039,i%2?nile:0x84e4da,'nacre',10)
    d.ball(x+.048,y+.045,z+.09,.032,.032,.018,milk,'diffuser',7)
  }
}

// Behind the neck, a low relief of hammered gold interrupts the central
// feather, backlighting the blue profile against an amber sun.
function sun(d){
  const halo=(t,r,z)=>[.178+1.373*r*cos(t),12.053+1.374*r*sin(t),z]
  const steps=56
  for(let j=0;j<steps;j++){
    const a=TAU*j/steps,b=TAU*(j+1)/steps
    const glint=.713+.171*sin(a+.447)+.136*(j%2)
    const A=halo(a,.874,1.172),B=halo(b,.874,1.172)
    const color=tint(0xc0783c,glint)
    patch(d,[A,B,halo(a,0,1.233)],[color,tint(color,.767),0x7b352e],'cloisons')
    patch(d,[A,halo(a,.973,1.126),halo(b,.973,1.126),B],[0x7f3f27,honey,straw,0x6b2421],'hammered')
    if(j%2===0)d.rod(A,halo(a,.573,1.229),.012,straw,'hammered',6,.004)
  }
  for(const [r,z,w,c,k]of [[.973,1.142,.036,bronze,'hammered'],[.913,1.189,.014,honey,'diffuser'],[.87,1.18,.017,straw,'hammered']])
    bend(d,Array.from({length:steps+1},(_,j)=>halo(j*TAU/steps,r,z)),w,c,k,6)
}

export function bird(ctx,d){
  sun(d)
  breast(d)
  wing(d)
  head(d)
  for(const s of pair){
    const h=9.032+(s+1)*.178
    d.chain([[s*.513,9.371,1.471],[s*.419,h,1.473],[s*.648,8.943,1.486]],.056,bronze,'hammered',7)
    d.rod([s*.641,8.948,1.467],[s*.865,8.956,1.53],.057,straw,'hammered',6,.018)
  }
  ctx.glow(...d.world(.447,9.79,1.959),0xffbc6b,6.994,.146,'porch')
}
