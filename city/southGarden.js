import { tint, TAU, cos, sin, random } from './draft.js'
import { patch } from './pigment.js'

const brass=0xe3a256,iron=0x40303a,gold=0xffcb81,opal=0xffe9b2

// Enamel stamps for the bases of the two large Riverside lamps. Each
// merchant repeats a small version of their roof ornament at hand height.
export function cartouche(d,shell=false){
  const teal=0x175050,lip=0x56bb9b,peach=0xe98471
  const p=(i,r,z)=>[.286*r*cos(TAU*i/24),.467*r*sin(TAU*i/24),z]
  for(let j=0;j<24;j++){
    patch(d,[[0,0,.026],p(j,.93,.026),p(j+1,.93,.026)],[teal,0x0b202a,0x0b202a],'shade')
    patch(d,[p(j,.93,.027),p(j,1.044,0),p(j+1,1.044,0),p(j+1,.93,.027)],
      [gold,iron,brass,j%6?brass:opal],'shade')
    d.rod(p(j,1.049,.008),p(j+1,1.049,.008),.012,brass,'metal',5)
    d.rod(p(j,.931,.03),p(j+1,.931,.03),.007,brass,'metal',4)
  }
  for(let j=-2;j<=2;j++){
    const a=j*(shell?.414:.331)
    const w=.079-.009*Math.abs(j)
    const h=shell?.385-.039*Math.abs(j):.346-.084*Math.abs(j)
    const pt=(s,t,z)=>[s*w*cos(a)+t*h*sin(a),(shell?-.097:-.031)+t*h*cos(a)-s*w*sin(a),.034+z]
    for(const s of [-1,1]){
      const base=pt(0,0,.009),tip=pt(0,1,.007)
      const mid=pt(0,.68,.037),side=pt(s,.676,.014)
      const c=s>0?peach:gold
      patch(d,[base,mid,side],[brass,c,0x8b3c35],'shade')
      patch(d,[mid,tip,side],[c,opal,peach],'shade')
      d.rod(base,side,.006,brass,'metal',4)
      d.rod(side,tip,.006,gold,'metal',4)
    }
  }
  if(shell){
    d.ball(0,-.096,.061,.084,.084,.049,opal,'shade',9)
    for(const y of [-.232,-.278]){
      const wave=[]
      for(let i=0;i<=12;i++)wave.push([.14*(i/6-1),y+.018*sin(.739*i),.047])
      d.chain(wave,.011,lip,'shade',5)
    }
  }else{
    d.column(0,-.319,.051,.009,.296,brass,'metal',.012,5)
    for(const s of [-1,1]){
      const base=[0,-.238,.038],tip=[s*.183,-.038,.043],mid=[.114*s,-.157,.063]
      patch(d,[mid,base,[s*.071,-.113,.042],tip],[lip,teal,lip,opal],'shade')
      patch(d,[mid,tip,[s*.149,-.164,.042],base],[teal,brass,teal,iron],'shade')
      d.rod(base,mid,.007,brass,'metal',4)
    }
  }
}
const bower=[0x70a189,0x2a7869,0x548568,0x296663,0x619a72]
const rose=[0xf48a92,0xd48386,0xffc68d,0xf1695b,0xff95a3]
const orchid=[0xb497ef,0xdf98e1,0xf4b0da,0x816ac9,0xffd5cb]

// Each shoot bends over the cill and turns down under the weight of
// its last pair of flowers. The two leaf faces tilt to either side.
export function cascade(d,x,y,z,length,seed,blue=false) {
  const r=random(6893+seed*361)
  const contact=(t,k)=>[
    x+.122*sin(seed+t*4.713)+k*t,
    y+.031-.293*t*t-(length-.293)*t,
    z+.214*Math.sqrt(t)+.072*cos(.513+seed+6*t)
  ]
  const offset=(r()-.5)*.244
  const count=Math.max(4,Math.round(length*8))
  for(let i=0;i<count;i++){
    const t=i/count
    const A=contact(t,offset),B=contact(t+1/count,offset)
    d.rod(A,B,.009*(1-.5*t),0x42533c,'metal',3)
    for(let j=0;j<2;j++){
      const [X,Y,Z]=contact(t+.038*j,offset)
      const a=r()*1.417+(j?Math.PI-.5:-.51)
      const h=(.127+.121*r())*(1-.419*t)
      const c=bower[Math.floor(r()*5)]
      const p=(n,k)=>[X+h*(n*cos(a)-k*sin(a)),Y+h*(n*sin(a)+k*cos(a)-n*n*.435),Z+h*(n*.267+k*.37)]
      const mid=p(.573,0)
      const b=[mid[0],mid[1],mid[2]+.049]
      const tip=p(1,0)
      for(const s of [-1,1]){
        const wither=s<0?.672:1.05
        const side=p(.59,s*.291)
        patch(d,[[X,Y,Z],b,side],[tint(c,.193),tint(c,wither),tint(c,.474)],'shade')
        patch(d,[b,tip,side],[tint(c,wither),tint(c,.932),tint(c,.474)],'shade')
      }
    }
    if(r()>.52&&i<count-2)continue
    const [u,v,w]=B
    const c=(blue?orchid:rose)[Math.floor(r()*5)]
    const h=.034+r()*.045,X=u+.041*cos(i),Z=w+.051
    for(let j=0;j<5;j++) {
      const p=(a,k,l)=>[X+h*k*cos(a),v+h*k*sin(a),Z+h*(l+.31*cos(a))]
      const angle=TAU*j/5+t
      patch(d,[[X,v,Z],p(angle-.59,.793,.57),p(angle,1,.742),p(angle+.59,.793,.57)],
        [tint(c,.45),tint(c,1.047),tint(c,1.34),tint(c,.86)],'shade')
    }
    patch(d,[[X-h*.23,v,Z+h*.43],[X+h*.17,v-h*.23,Z+h*.43],[X,v+h*.28,Z+h*.41]],
      [opal,gold,gold],'shade')
  }
}

// Ribbed opaline silk lantern, a tassel under the brass stem and
// an acorn crown. Its top point meets the soffit at the given height.
export function pendant(ctx,d,x,y,z,size=1,tone=opal,light=0) {
  const r=size*.198,ring=(height,radius)=>[x,y-height*size,z,radius*r]
  const cage=[ring(.201,.41),ring(.296,.99),ring(.591,.83),ring(.733,.32)]
  const p=(i,j)=>{
    const [x,y,z,r]=cage[j],a=i*TAU/8
    return [x+r*cos(a),y,z+r*sin(a)]
  }
  d.column(x,y-.238*size,z,.024*size,.238*size,brass,'metal',.029*size,6)
  d.column(x,y-.218*size,z,.125*size,.061*size,brass,'metal',.06*size,8)
  for(let i=0;i<8;i++) {
    const k=.944+.104*sin(i*TAU/8)
    for(let j=0;j<3;j++){
      const low=tint(tone,k*[.971,2.139,1.543][j]),high=tint(tone,k*[2.139,1.543,.816][j])
      patch(d,[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],[low,low,high,high],'shade')
      if(i%2===0)d.rod(p(i,j),p(i,j+1),.013*size,iron,'metal',4)
    }
    for(const j of [1,2])d.rod(p(i,j),p(i+1,j),size*.012,brass,'metal',4)
  }
  d.column(x,y-.791*size,z,.047*size,.081*size,brass,'metal',.092*size,8)
  d.column(x,y-.931*size,z,.033*size,.145*size,brass,'metal',.018*size,5)
  if(light){
    const [a,b,c]=d.world(x,y-.411*size,z+.046*size)
    ctx.glow(a,b,c,0xffbd7e,2.483*size,.242*light,'porch')
    ctx.lights.push({x:a,y:b,z:c,color:0xffb873,radius:3.128*size,strength:light})
  }
}
