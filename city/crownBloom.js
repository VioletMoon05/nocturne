import { HALF, TAU, cos, sin, random, rounded } from './draft.js'
import { wheel } from './movement.js'
import { side, brass, gold, copper, ivory, ice, jade, awningBox, bend, leaf } from './crownWire.js'
import { boxSign, counters } from './crownCounter.js'

const sap=0x356550,fern=0x55764d,ochre=0xffb740,green=0x377969,ruby=0xe34949

// Rolled glass petals with a brass throat. The back layer turns one
// half-petal between the higher folds, exposing the darker joint lines.
export function petals(d,x,y,z,r,t,amber=false){
  for(let j=0;j<2;j++){
    const n=amber?10:6
    const layer=j===1?.721:1
    for(let k=0;k<n;k++){
      const angle=(k+.5*j)*TAU/n+t
      const p=(a,b,c)=>[x+r*layer*(a*sin(angle)+b*cos(angle)),y+r*layer*(a*cos(angle)-b*sin(angle)),z+r*(c+j*.135)]
      const shoulder=amber?.544:.625
      const a=p(.085,0,.02),m=p(shoulder,0,.166),tip=p(1,0,.122)
      for(const s of side){
        const b=p(.66,s*(amber?.194:.33),.022),u=p(.917,s*(amber?.125:.228),.076)
        const color=amber?(j?ochre:0xd46127):(j?0xffc1a6:ruby)
        leaf(d,[a,m,b],color,'diffuser',[.23,1.112,.43])
        leaf(d,[b,m,tip,u],color,'diffuser',[.36,1.24,1.49,.862])
        if(r>.48)d.chain([b,u,tip],.024*r,brass,'metal',5)
      }
    }
  }
  wheel(d,x,y,z+r*.316,r*.262,r*.213,copper,'metal',10)
  d.ball(x,y,z+r*.298,r*.176,r*.174,r*.107,ivory,'diffuser',6)
}

export function frond(d,a,b,w,c){
  const mid=a.map((x,i)=>(x+b[i])*.5)
  mid[2]+=.049
  const s=(b[1]-a[1]),t=(a[0]-b[0]),r=w/Math.hypot(s,t)
  for(const u of side){
    const p=[mid[0]+s*r*u,mid[1]+t*r*u,mid[2]-.086]
    leaf(d,[a,p,mid],c,'enamel',[.55,1.338,2.416])
    leaf(d,[mid,p,b],c,'enamel',[1.621,1.403,2.321])
  }
}

// The great rose above the door is faceted opaline, shaped in three
// layers. A raised vein divides each petal. Two folded edges gather at
// the tip and a wire carries the last bead of light along each crease.
function wildRose(d){
  for(let row=0;row<3;row++){
    const count=row===0?8:row===1?7:5
    const scale=[2.169,1.569,1.064][row]
    const radius=[.511,.558,.596][row]
    for(let i=0;i<count;i++){
      const a=TAU*(i+(row===1?.49:.147))/count+.037*sin(i*1.91)
      const h=scale*(1+.031*sin(i*4.811+row))
      const x=sin(a),y=cos(a)
      const p=(t,r)=>{
        const u=(.156+t*.786+.049*cos(t*Math.PI)+.12*t*t*(1-r*r))*h
        const v=r*radius*h*(.158+.504*sin(t*Math.PI)+.189*t)
        const twist=.059*t*sin(i*TAU/count)+.029*sin(2*t*Math.PI+r)
        const z=.055+.206*row+.377*t*t+.228*Math.sin(t*Math.PI)*(1-r*r)+twist
        return [x*u+y*v,y*u-x*v,z]
      }
      const c=row===0?0xd43437:row===1?0xf97068:0xffb579
      const v=(t,r)=>.183+(.41+.94*t)*(1-.566*r*r)+.166*cos(t*3.018+i)
      for(let j=0;j<7;j++){
        const t=j/7,u=(j+1)/7
        for(let k=-2;k<2;k++){
          const w=k*.5,b=w+.5
          leaf(d,[p(t,w),p(t,b),p(u,b),p(u,w)],c,'diffuser',[v(t,w),v(t,b),v(u,b),v(u,w)])
        }
        for(const r of [-1,0,1]){
          const tube=m=>{const a=p(m,r);a[2]+=.015;return a}
          d.rod(tube(t),tube(u),r===0?.014:.028,r===0?(row===0?0xff9564:0xffc597):brass,r===0?'diffuser':'metal',5)
        }
      }
      for(let j=-2;j<2;j++)d.rod(p(1,j*.5),p(1,(j+1)*.5),.021,gold,'metal',4)
    }
  }
  wheel(d,0,0,.881,.351,.434,0x643326,'metal',16)
  for(let i=0;i<13;i++){
    const a=TAU*i/13
    const x=.351*cos(a),y=.351*sin(a),p=[x,y,1.157+.087*cos(a*6)]
    d.rod([x*.76,y*.76,.819],p,.023,brass,'metal',5)
    d.ball(...p,.066,.073,.079,i%2?gold:ivory,'diffuser',6)
  }
  d.ball(0,0,1.047,.213,.204,.227,0xffda73,'diffuser',11)
}

function rosePorch(ctx,d){
  // A narrow, swept brass tongue over the entrance. No uprights intrude
  // on the pavement or obscure the little existing wall lamps.
  const h=4.129
  for(const [z,w,b,k,c]of [[.798,5.632,1.771,.168,green],[.849,5.711,1.851,.051,brass],[.849,5.39,1.605,.057,0xe6986c]]){
    d.solid(0,h+(k===.051?.145:k===.057?-.034:0),z,rounded(w,b,.512,6),k,c,k===.057?'diffuser':k===.051?'metal':'enamel')
  }
  for(let j=-7;j<=7;j++){
    const u=j*.349,span=1.534-.343*(Math.abs(j)===7)
    d.block(u,h-.057,.839,.042,.038,span,copper,'metal')
    if(Math.abs(j)<7)d.ball(u,h+.065,1.694,.036,.036,.029,j%3?gold:ivory,'diffuser',6)
  }
  for(const s of side){
    const u=2.302*s
    d.rod([u,4.301,1.576],[u,4.739,.131],.036,brass,'metal',6)
    d.rod([u,4.263,1.382],[u,4.63,.131],.017,ivory,'diffuser',5)
  }
  awningBox(ctx,d,0,4.043,.832,5.721,.247,1.889)
}

// Cascading greenery hangs on the existing canopy. Each little flower
// box remains fastened above the stone wall, away from customers.
function garden(d,x,y,z,seed,amber){
  const r=random(seed)
  d.block(x,y,z-.046,2.707,.271,.382,green,'enamel',.036)
  d.block(x,y+.184,z-.046,2.771,.084,.42,brass,'metal',.041)
  d.panel(x,y+.079,z+.152,2.489,.032,amber?gold:ice,'diffuser')
  for(let j=0;j<12;j++){
    const v=x+2.366*(r()-.5),depth=z+.189+r()*.193
    const h=.244+r()*.453
    const p=t=>[v+.126*sin(t*3.555+j),y+.226+.168*sin(Math.PI*t)-h*t,depth+t*.105]
    for(let b=0;b<3;b++){
      const a=p(.25*b)
      const s=b%2?-1:1
      frond(d,a,[a[0]+s*(.12+r()*.277),a[1]-.08-r()*.237,a[2]-.062],.098,r()>.42?sap:fern)
    }
    if(j%3===0){
      const a=p(.487)
      petals(d,...a,.113+.051*r(),r()*5,amber)
      d.rod([a[0],y+.17,z],a,.018,sap,'metal',4)
    }
  }
}

function arbor(ctx,d){
  // A half-cylinder of leaded, figured glass over the previously bare
  // arched windows. A slim rail picks up the edge of the red awning.
  const x=-7.552,w=8.532
  const p=(u,j)=>[x+u*w,3.378+.934*cos(j*HALF),.263+1.508*sin(j*HALF)]
  for(let i=0;i<15;i++){
    const a=i/15-.5,b=(i+1)/15-.5
    for(let j=1;j<=6;j++){
      const low=(j-1)/6,high=j/6
      d.face([p(a,high),p(b,high),p(b,low),p(a,low)],i%2?0x245455:0x1b353b,'shade')
      if(i%3===0)d.rod(p(a,high),p(a,low),.038,brass,'metal',6)
      if(i===14)d.rod(p(b,high),p(b,low),.032,brass,'metal',6)
    }
    const t=(a+b)*.5
    leaf(d,[p(a,1),p(b,1),[x+t*w,3.177,1.778]],i%2?green:jade,'enamel')
    d.chain([p(a,1),[x+t*w,3.177,1.778],p(b,1)],.027,gold,'metal',5)
    if(i%3===1)d.ball(x+t*w,3.266,1.818,.051,.052,.058,ivory,'diffuser',6)
  }
  d.rod(p(-.5,1),p(.5,1),.038,brass,'metal',7)
  awningBox(ctx,d,x,3.136,.993,w+.103,1.261,1.757)
  for(const s of side){
    const u=7.673*s
    boxSign(d,'arbour',s,u,4.834,3.823,.811,.648,3)
    for(let j=0;j<3;j++){
      const a=3.618+j*3.183
      const v=a*s
      d.column(v,4.226,.471,.091,2.244,copper,'metal',.135,8)
      d.column(v,5.671,.474,.125,.62,green,'enamel',.272,7)
      d.ring(v,6.289,.47,.287,.039,brass,'metal',9)
    }
    const stem=t=>[s*(1.661+t*9.674),6.504+.632*cos(t*5.999),.786]
    const vine=Array.from({length:27},(_,j)=>stem(j/26))
    bend(d,vine,.073,sap,'enamel')
    bend(d,vine.map(([x,y,z])=>[x,y+.031,z+.061]),.034,brass,'metal')
    for(let j=0;j<16;j++){
      const a=stem(j*.066),h=(j%2?1:-1)*.541
      frond(d,a,[a[0]+.532*s,a[1]+h,a[2]-.121],.19,j%2?fern:sap)
      if(j%4===2){
        petals(d,a[0],a[1]+.121,.935,.303+.064*cos(j*4),j,false)
      }
    }
    for(let j=0;j<3;j++){
      const u=(j+.5)*3.017*s
      d.rod([u,6.232,.544],[u,6.232,-.027],.037,copper,'metal',5)
    }
  }
  const support=[[0,5.681,.795],[0,6.713,.899],[0,7.756,.955]]
  d.chain(support,.083,brass,'metal',7)
  for(const s of side){
    const q=[[0,6.496,.762],[1.36*s,6.798,.761],[2.128*s,7.653,.556],[2.653*s,8.671,.869]]
    d.chain(q,.057,brass,'metal',7)
    for(let j=0;j<4;j++){
      const b=[s*(3.757-.436*j),7.414+j*.451,.827],a=[s*(1.17+.147*j),6.655+.35*j,.464]
      frond(d,a,b,.384,green)
      d.rod(a,b,.034,ice,'diffuser',5)
    }
    d.rod([1.653*s,7.34,.794],[1.653*s,7.34,-.276],.087,brass,'metal',7)
  }
  d.at(0,8.416,1.073,0,()=>wildRose(d))
  rosePorch(ctx,d)
  ctx.nav.air(...d.world(0,4.334,1.181),23.47,6.569,2.463)
}

function sunflowers(ctx,d){
  // The shop already has a cast balcony above its entrance, a fire escape
  // halfway along the right return, and names over the central panels.
  for(const s of side){
    const pigment=s===1?0xff963f:0xf5bf4e
    for(let i=1;i<=3;i++){
      const x=(i+.5)*3.017*s
      for(const q of side){
        const b=[x+q*1.244,4.446,.355],m=[x+q*1.397,5.523,.621],t=[x+q*.945,6.198,.73]
        d.chain([b,m,t],.033,brass,'metal',5)
        d.rod(m,[m[0],m[1],-.026],.055,copper,'metal',6)
        frond(d,b,[x+q*.856,5.054,.523],.156,green)
      }
      d.rod([x-1.061,6.247,.594],[x+1.061,6.247,.594],.043,pigment,'diffuser',5)
      if(i!==2){
        d.column(x,4.434,.368,.035,1.643,brass,'metal',.024,6)
        petals(d,x,5.775,.813,.586,.1*i,true)
        d.rod([x,5.722,-.069],[x,5.722,.819],.079,copper,'metal',7)
        for(const u of side)frond(d,[x,4.774,.466],[x+.672*u,5.224,.45],.196,sap)
      }
    }
    for(let j=0;j<5;j++){
      const a=(3.207+j*.321)*s,h=1.349-.172*j
      d.block(a,4.833,.319,.136,h,.347,copper,'metal',.017)
      d.panel(a,4.977,.496,.054,h-.239,pigment,'diffuser')
    }
  }
  ctx.nav.air(...d.world(0,4.361,.506),23.89,2.115,1.166)
}
export function florist(ctx,d,id,fine){
  const yellow=id==='flowers'
  for(const s of side){
    if(fine)counters(d,id,0,s)
    else{
      const u=10.527*s
      garden(d,u,4.177,.432,s===1?759:932,yellow)
    }
  }
  if(fine)return
  if(yellow)sunflowers(ctx,d)
  else arbor(ctx,d)
}
