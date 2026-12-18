import { TAU, HALF, cos, sin, tint } from './draft.js'
import { plateUV } from './shipPaint.js'
import { scuttle } from './linerRelief.js'
import { glint } from './tidework.js'
import { legend } from './passage.js'
import { hawser,span } from './quayCordage.js'

const rust=0x8f4531,black=0x141a21,oil=0x1d3847,green=0x2c706e
const nickel=0xd5975e,warm=0xffdfa4,carmine=0xb93022,paint=0xe0bd8a
const sides=[-1,1]
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)

// Cork jackets and four red canvas straps hanging outside the rails.
// The rope bows clear of the canvas at four handholds, with a little
// more weight in its lower half. The two posts sit just inside the ring.
function cork(d){
  const n=40,m=8,torus=d.batch('cloth')
  for(let i=0;i<n;i++){
    const slot=(i+6)%10
    const folded=slot===2||slot===9
    const c=slot<2?carmine:folded?rust:0xffda9d
    const base=torus.p.length/3
    for(let j=0;j<=1;j++)for(let k=0;k<=m;k++){
      const a=(i+j)*TAU/n,b=k*TAU/m,rad=.352+.078*cos(b)
      const nx=cos(a),ny=sin(a)
      d.vertex(torus,nx*rad,.339+ny*rad,.167+.082*sin(b),
        cos(b)*nx,cos(b)*ny,sin(b),tint(c,1.087+.154*nx+.219*ny+.093*sin(4*b+a)),(i+j)/n,k/m)
      if(!j||!k)continue
      const v=base+m+1+k
      torus.i.push(v-m-2,v-1,v,v,v-m-1,v-m-2)
    }
  }
  for(let i=0;i<4;i++){
    const a=(i+.5)*HALF
    hawser(d,span(9,t=>{
      const r=.418+.068*sin(t*Math.PI),u=a+t*HALF
      return [r*cos(u),.339+r*sin(u)-.029*sin(t*Math.PI),.184+.012*sin(2*u)]
    }),.014,0xce9a60,5)
    d.rod([.361*cos(a),.339+.361*sin(a),.243],[.427*cos(a),.339+.427*sin(a),.207],.016,rust,'cloth',5)
  }
  for(const s of sides){
    d.block(s*.183,-.038,.065,.047,.749,.057,oil,'shell',.014)
    d.rod([s*.181,.036,.049],[s*.187,-.048,.214],.027,nickel,'nickel',6)
    d.rod([s*.179,.704,.046],[s*.187,.677,.21],.019,nickel,'nickel',6)
  }
}

export function packetRail(d,x,y,z,p,q,s,k){
  d.rod([x,y,z],[x,y+.681,z],.034,paint,'shell',7,.029)
  d.column(x,y-.027,z,.087,.121,oil,'shell',.064,8)
  d.column(x,y+.091,z,.057,.036,nickel,'nickel',.055,8)
  d.column(x,y+.621,z,.052,.064,nickel,'nickel',.056,8)
  if(!k)return
  const a=Math.atan2(s*(q[2]-p[2]),-s*(q[0]-p[0]))
  d.at(x,y,z,a,()=>cork(d))
}

export function packetTrim(d,p,q,s){
  const [x,y,z]=p,[u,h,w]=q
  d.rod([x,y+.681,z],[u,h+.681,w],.051,oxide,'timber',8)
  d.rod([x,y+.288,z],[u,h+.288,w],.018,paint,'shell',5)
  d.rod(p,q,.059,nickel,'nickel',7)
  const points=t=>[x+(u-x)*t,y+(h-y)*t,z+(w-z)*t]
  for(const k of [-.221,-.094]){
    d.rod([x+s*.092,y+k,z],[u+s*.092,h+k,w],.026,k>-.11?oil:nickel,'nickel',6)
  }
  const n=Math.max(1,Math.round(Math.hypot(u-x,w-z)/.418))
  for(let j=0;j<n;j++){
    const [a,b,c]=points((j+.433)/n)
    d.rod([a+s*.05,b-.337,c],[a+s*.101,b-.337,c],.023,oxide,'nickel',6,.018,true)
  }
}
const oxide=0x884a28

// The hull plating remains attached to the original station plan. Divide
// the long courses at midships into heights appropriate to a river packet,
// then project the paired rows of lap rivets along the actual panel widths.
export function packetCourse(d,A,B,C,D,s,i,row,seed){
  const n=Math.max(1,Math.round(Math.hypot(D[0]-A[0],D[2]-A[2])/(row?3.12:3.778)))
  const tone=tint(0xffffff,.979+seed*.456)
  for(let k=0;k<n;k++){
    const t=k/n,u=(k+1)/n
    const a=mix(A,D,t),b=mix(A,D,u),c=mix(B,C,u),e=mix(B,C,t)
    d.face(s>0?[b,a,e,c]:[a,b,c,e],tone,'plated',plateUV[(i+row+k)%4])
    const p=(q,f)=>[q[0]+s*f,q[1],q[2]]
    d.rod(p(e,.019),p(c,.019),row?.031:.039,row?nickel:green,'nickel',6)
    if(i>0&&i<16){
      d.rod(p(a,.021),p(e,.023),.018,oil,'shell',5)
      for(let j=1;j<=4;j++){
        const q=p(mix(a,e,j*.193),.032)
        d.rod(q,p(q,.018),.027,j===2?rust:0x80614f,'nickel',6,.021,true)
      }
    }
  }
}

export function packetPort(ctx,d,point,a,b,s,lit,slot,gleam){
  const theta=Math.atan2(s*(b[2]-a[2]),-s*(b[0]-a[0]))
  d.at(...point,theta,()=>{
    scuttle(d,0,0,.271,tint(lit?0xffe7bf:0x8698ad,lit?1.714:.86),lit?slot+1:0)
    // Sheer brow, shutter hinges, plugs and the two drainage slots.
    for(let j=0;j<8;j++){
      const a=j*TAU/8
      d.rod([.244*cos(a),.244*sin(a),.107],[.244*cos(a),.244*sin(a),.146],.018,paint,'nickel',6,.014,true)
    }
    const cap=j=>[.313*cos(j*.262),.297*sin(j*.262),.124]
    for(let j=1;j<11;j++)d.rod(cap(j),cap(j+1),.024,nickel,'nickel',6)
    for(const k of sides)d.block(k*.29,-.046,.045,.097,.086,.156,black,'shell',.021)
    if(gleam&&lit)glint(ctx,d,0,0,.159,0xffbc68,.576)
    if(Math.abs(point[2])<17.5&&Math.abs(point[2])>5.477){
      d.rod([0,-1.136,-.173],[0,-1.136,.036],.114,rust,'nickel',10,.116,true)
      d.rod([0,-1.136,.03],[0,-1.136,.05],.077,black,'shell',10,.073,true)
      d.rod([-.078,-1.129,.063],[.078,-1.129,.063],.022,nickel,'nickel',6)
    }
  })
}

function crest(d,s,x){
  // The A of the packet line is repeated on the nickel end caps.
  const p=[[0,.183],[-.189,-.15]],v=.089
  d.rod([x,1.851,-.041],[x,1.851,.123],.342,green,'shell',18,.311,true)
  d.bezel(x,1.851,.121,.323,.032,nickel,'nickel',22)
  for(const k of sides)
    d.rod([x,1.851+p[0][1],.159],[x+k*p[1][0],1.851+p[1][1],.159],.03,warm,'glass',6)
  d.rod([x-v,1.808,.16],[x+v,1.808,.16],.021,warm,'glass',6)
  for(let i=-1;i<=1;i++){
    const u=x+s*.317,y=1.85+i*.107,lx=u+s*(.74+.213*i)
    d.rod([u,y,.097],[lx,y+.111,.027],.045,i?nickel:warm,i?'nickel':'glass',6,.012)
  }
}

function nameplate(d,s){
  d.at(6.8*s,0,0,s*HALF,()=>{
    d.block(0,.972,-.115,9.662,1.669,.253,oil,'shell',.076)
    d.block(0,1.049,.002,9.477,1.479,.084,black,'shell',.037)
    for(const t of sides){
      d.block(t*4.665,1.147,.066,.063,1.291,.089,nickel,'nickel',.029)
      crest(d,t,t*5.102)
    }
    for(const y of [1.151,2.482]){
      d.rod([-4.663,y,.077],[4.663,y,.077],.027,nickel,'nickel',7)
      for(let j=-8;j<=8;j++)d.rod([.542*j,y,.096],[.542*j,y,.132],.033,paint,'nickel',6,.031,true)
    }
    legend(d,'AURELIA',0,1.219,.062,8.219,1.176,tint(warm,1.264))
  })
}

function rollers(d){
  for(const s of sides)for(const [x,y,z] of [[-5.19,5.112,19.715],[-4.434,5.221,21.411]]){
    d.at(x,y,s*z,0,()=>{
      d.block(0,-.354,0,.844,.198,.612,oil,'shell',.084)
      d.column(0,-.231,0,.154,.546,black,'shell',.133,12)
      d.column(0,.202,0,.169,.108,nickel,'nickel',.198,12)
      for(const f of sides){
        d.rod([.039,-.186,.194*f],[-.528,.028,.194*f],.082,rust,'nickel',8,.087,true)
        d.column(-.492,-.102,.178*f,.103,.259,green,'shell',.099,10)
      }
    })
  }
}

function bell(d,x,z,s){
  d.at(x,.013,z,s*HALF,()=>{
    d.column(0,4.653,0,.329,.329,green,'shell',.266,16)
    d.column(0,4.963,0,.29,.166,nickel,'nickel',.267,16)
    d.column(0,5.088,0,.228,1.341,paint,'shell',.228,16)
    for(const y of [5.116,5.807,6.199,6.369])
      d.column(0,y,0,.253,.067,nickel,'nickel',.248,12)
    // Rolled rim and deep shadow inside a raked cowled ventilator.
    for(let j=0;j<6;j++){
      const point=a=>[0,6.391+.331*sin(a),.331-.331*cos(a)]
      d.rod(point(j*HALF/6),point((j+1)*HALF/6),.231,paint,'shell',16,.232)
    }
    d.rod([0,6.722,.327],[0,6.722,.531],.235,paint,'shell',24,.425,true)
    d.rod([0,6.722,.527],[0,6.722,.554],.374,carmine,'shell',24,.368,true)
    d.rod([0,6.722,.553],[0,6.722,.569],.278,black,'shell',24,.287,true)
    d.bezel(0,6.722,.54,.399,.045,nickel,'nickel',22)
  })
}

export function packetDeck(ctx,d){
  for(const s of sides){
    nameplate(d,s)
    for(const v of sides)bell(d,3.249*s,v*18.132,s)
    for(const j of [-1,1]){
      // Swaged stems pick out the deck edges in low, warm light.
      const at=t=>[s*(5.37-.426*t),5.668+.191*t+.728*(2*t-1)**2,j*(16.316+7.911*t)]
      for(let i=0;i<12;i++){
        const [x,y,z]=at(i/12)
        d.rod([x,y,z],at((i+1)/12),.019,oil,'shell',5)
        if(i%2===1){
          d.column(x,y-.071,z,.058,.093,nickel,'nickel',.036,7)
          d.ball(x,y-.104,z,.05,.077,.05,tint(warm,1.482),'glass',7)
        }
      }
      for(const t of [0,1]){
        const [x,y,z]=at(t)
        d.column(x,4.694,z,.044,y-4.586,green,'shell',.039,8)
        d.column(x,y+.043,z,.066,.114,nickel,'nickel',.039,8)
        d.column(x,y+.146,z,.046,.136,warm,'glass',.038,9)
        glint(ctx,d,x,y+.213,z,0xffb964,.446,1.177,.18)
      }
      for(let k=0;k<3;k++){
        const x=s*(4.793-.54*k),z=j*(22.037+.902*k)
        d.column(x,4.731,z,.193,.483,oil,'shell',.174,9)
        d.column(x,5.173,z,.223,.094,nickel,'nickel',.216,9)
      }
    }
  }
  rollers(d)
}
