import { HALF, TAU, cos, sin, tint } from './draft.js'
import { glint, brass, copper, iron, honey } from './tidework.js'
import { marketGates, festoon, wireHeight } from './wharfPlan.js'
import { print } from './wharfEtch.js'

const gilt=0xd8a16c,petrol=0x142b35,rose=0xff4839,aqua=0x38e6d6
const hot=tint(0xffb159,1.748),cool=tint(0x66ffef,1.735),red=tint(0xff4d33,2.028)
const curve=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
const circle=(x,y,r)=>curve(16,t=>[x+r*cos(t*TAU),y+r*sin(t*TAU)])

// A flat glass profile reads as a continuous stroke even on a grazing
// view. The centreline sits a hand's breadth off its enamel reflector.
function tube(d,points,z,width,c,finish='lamp'){
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],[u,v]=points[i]
    const a=(u-x),b=(v-y),k=width*.5/Math.hypot(a,b)
    const p=k*b,q=k*a
    d.face([[x+p-.18*q,y-q-.18*p,z],[u+p+.18*q,v-q+.18*p,z],[u-p+.18*q,v+q+.18*p,z],[x-p-.18*q,y+q-.18*p,z]],c,finish)
  }
}

function angler(d,z){
  const flank=[[-1.412,.013],[-1.077,-.243],[-.533,-.516],[.008,-.652],[.571,-.606],[1.003,-.488],[1.366,-.304],[1.648,-.036],[1.269,.389],[.951,.548],[.458,.651],[-.139,.553],[-.855,.268]]
  const tail=[[-2.193,-.743],[-1.428,-.337],[-1.266,-.012],[-1.594,.343],[-2.38,.586],[-1.957,.031]]
  const golden=tint(0xffb564,1.427)
  const wire=(pts,col=golden,w=.039,gap=col===cool?.023:col===hot?.019:col===red?.026:.029)=>tube(d,pts,z+gap,w,col)
  for(let j=0;j<7;j++){
    const u=.209-.219*j,k=1-Math.abs(3-j)*.115
    const y=.582-.118*j
    const fin=[[u-.367,y],[u-.533,y+.831*k],[u+.017,y+.338*k],[u+.15,y-.088]]
    // Shingle the little dorsal fins and the two colours of glass. The
    // pointed end of each tube passes over the root of its neighbour.
    const offset=-.056+j*.006
    d.face(fin.slice().reverse().map(([x,y])=>[x,y,z+offset-.007]),0x6b2b37,'metal')
    wire(fin,j%2===0?hot:red,.033,offset)
  }
  d.face(flank.map(([x,y])=>[x,y,z]),0x114354,'metal')
  for(let i=0;i<tail.length;i++){
    const a=tail[i],b=tail[(i+1)%tail.length]
    d.face([[-1.778,-.037,z-.006],[a[0],a[1],z-.006],[b[0],b[1],z-.006]],0x713536,'metal')
  }
  wire([...tail,tail[0]],cool,.057)
  for(let j=-2;j<=2;j++)wire([[-1.371,-.059],[-1.922-.037*j,.174*j-.026]],hot,.029,.014)
  wire([...flank,flank[0]],cool,.052)
  wire([[-1.33,-.038],[-.927,-.277],[-.495,-.431],[.018,-.548],[.502,-.51],[.93,-.413],[1.282,-.252]],golden,.029)
  wire([[.52,.531],[.321,.256],[.289,.036],[.356,-.171],[.572,-.441]],red,.057)
  wire([[.403,.465],[.222,.194],[.212,-.052],[.309,-.246]],hot,.027)
  wire([[1.592,-.039],[1.181,-.156],[.862,-.151],[.676,-.093]],red,.045)
  wire(circle(.909,.187,.172),hot,.054)
  wire(circle(.946,.213,.038),cool,.041)
  const lure=curve(25,t=>[.838+1.355*t,.515+3.234*t-3.087*t*t])
  wire(lure,hot,.046,.034)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,r=i%2?.179:.288
    wire([[2.193+.121*cos(a),.522+.121*sin(a)],[2.193+r*cos(a),.522+r*sin(a)]],golden,.032)
  }
  d.ball(2.193,.522,z+.026,.149,.157,.121,tint(0xffc064,2.814),'lamp',9)
  for(let i=0;i<4;i++){
    const u=-.015-i*.232
    const h=.319-.047*i
    wire([[u,h],[u-.131,.043],[u-.017,-h*.86]],i%2?golden:cool,.034,.031+i*.003)
  }
  wire([[.291,-.048],[-.373,.059],[-.669,-.198],[.271,-.175],[.291,-.048]],cool,.038,.046)
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const v=-.88-.114*j
    wire(curve(14,t=>[s*(.453+2.316*t),v+.086*sin(t*8.313)]),j===1?golden:cool,.029)
  }
}

function gate(ctx,d,z,south){
  d.at(208.825,0,z,south?0:Math.PI,()=>{
    for(const s of [-1,1]){
      const x=2.682*s
      d.block(x,.126,0,.429,.296,.482,0x643343,'metal',.071)
      d.column(x,.403,0,.193,.637,petrol,'metal',.166,8)
      d.column(x,1.014,0,.126,4.351,iron,'metal',.101,8)
      for(const h of [.395,.957,1.091,2.529,3.017,3.116,4.823,5.227])
        d.column(x,h,0,h>1.1&&h<3?.138:.177,.063,brass,'metal',.161,8)
      d.column(x,5.327,0,.101,.258,petrol,'metal',.186,8)
      d.ball(x,5.743,0,.157,.201,.157,hot,'lamp',8)
      const [X,Y,Z]=d.world(x,.114,0)
      ctx.nav.wall(X,Y,Z,.435,5.63,.451,true)
      glint(ctx,d,x,5.723,0,honey,.876,2.431,.39)
      for(let k=0;k<2;k++){
        const arc=curve(12,t=>[s*(2.718-1.869*(1-cos(HALF*t))),2.539+(1.734-.125*k)*sin(HALF*t),0])
        d.chain(arc,k?.029:.073,k?gilt:iron,'metal',5)
      }
      for(let j=0;j<6;j++){
        const a=.429+.152*j,x=s*(.849+1.869*cos(a)),y=2.539+1.734*sin(a)
        d.rod([x,y,0],[x,4.381,0],.031,copper,'metal',4)
      }
    }
    ctx.nav.wall(208.825,3.949,z,5.76,south?4.086:1.551,.424)
    for(const s of [-1,1])ctx.nav.wall(208.825+2.228*s,3.093,z,1.151,1.096,.313)
    d.block(0,4.044,0,4.818,.193,.281,iron,'metal')
    d.block(0,4.143,0,5.45,1.034,.356,0x482132,'metal',.044)
    d.block(0,5.163,0,5.719,.171,.358,0x604043,'metal',.039)
    if(south)for(const x of [-1.563,-.741,.024,.968,1.732])d.block(x,5.284,0,.093,1.178,.102,iron,'metal')
    for(const a of [0,Math.PI])d.at(0,0,0,a,()=>{
      print(d,south?'market':'lantern',0,4.217,.188,5.281,.897,tint(0xffffff,1.604))
      for(const s of [-1,1]){
        const y=s<0?4.15:5.153
        d.panel(0,y,.196,5.438,.037,gilt,'metal')
        d.panel(0,y-.037,.201,5.443,.018,hot,'lamp')
        for(let j=0;j<20;j++)d.panel(s*(.069+j*.136),y+.03,.213,.028,.03,hot,'lamp')
      }
      if(south)d.at(0,6.486,0,0,()=>angler(d,.173))
    })
    const colour=south?rose:aqua
    glint(ctx,d,0,4.612,.212,colour,1.193,5.751,.323)
    if(south){
      glint(ctx,d,2.193,7.008,.176,honey,.741,2.084,.493)
      glint(ctx,d,-.19,6.398,.208,aqua,.83,4.371,.171)
    }
    ctx.lights.push({x:208.825,y:3.791,z,color:colour,radius:6.02,strength:.878})
  })
}

function fingerpost(ctx,d){
  d.at(211.748,0,44.528,-HALF,()=>{
    d.column(-.814,.21,0,.061,2.581,iron,'metal',.043,6)
    d.rod([-.814,2.298,0],[-.276,2.698,0],.035,brass,'metal',5)
    d.block(.112,2.581,0,2.134,.566,.133,copper,'metal',.053)
    print(d,'direction',.112,2.624,.07,2.013,.479)
    d.at(0,0,0,Math.PI,()=>{
      print(d,'market',-.364,2.664,.071,1.529,.379,tint(0xffffff,1.525))
      d.panel(.55,2.811,.072,.241,.077,hot,'lamp')
      d.face([[.641,2.703,.072],[.859,2.853,.072],[.641,3.002,.072]],hot,'lamp')
    })
    d.block(.112,3.118,0,2.201,.081,.19,gilt,'metal')
    d.block(.112,3.106,.093,1.879,.027,.063,hot,'lamp')
    glint(ctx,d,.112,3.107,.126,honey,.432,1.612,.151)
  })
}

export function marketLights(ctx,d){
  fingerpost(ctx,d)
  for(const z of marketGates)gate(ctx,d,z,z>0)
  // The same name can be read broadside from a passing launch.
  d.at(206.41,0,23.778,HALF,()=>{
    for(let i=-3;i<=3;i++){
      const x=2.26*i
      d.block(x,5.279,-.033,.138,3.628,.193,copper,'metal')
      d.rod([x,8.961,-.097],[x,6.794,-1.94],.056,iron,'metal',4)
    }
    d.block(0,6.937,0,14.43,2.164,.323,0x193039,'metal',.135)
    print(d,'lantern',0,7.018,.171,14.061,2.006,tint(0xffffff,1.56))
    for(const h of [6.903,9.087]){
      d.block(0,h,.064,14.576,.124,.392,brass,'metal')
      d.panel(0,h+.053,.272,14.264,.032,hot,'lamp')
    }
    for(const s of [-1,1]){
      for(let j=-1;j<=1;j++){
        const w=1.764-.419*Math.abs(j),x=s*(7.161+w*.5)
        d.block(x,7.879+j*.319,.068,w,.174,.186,iron,'metal')
        d.panel(x,7.916+j*.319,.176,w-.018,.093,j===0?red:hot,'lamp')
      }
      glint(ctx,d,s*4.18,7.968,.209,aqua,1.492,6.462,.216)
    }
  })
}

export function shades(ctx,d,x,y,z,col=0xffbd6b,size=.217){
  const r=size
  d.column(x,y+.201,z,.042,.247,brass,'metal',.053,6)
  d.column(x,y+.042,z,r*1.48,.113,iron,'metal',r*.548,10)
  d.column(x,y+.156,z,r*.545,.099,brass,'metal',r*.309,8)
  d.column(x,y+.037,z,r*1.48,.04,gilt,'metal',r*1.492,10)
  d.ball(x,y-.022,z,r*.486,.114,r*.486,tint(col,2.316),'lamp',7)
  glint(ctx,d,x,y-.047,z,col,.593,2.144,.481)
}

export function swags(ctx,d){
  // Two sagging strings hold the old opal bulbs. The heavy ropes beneath
  // them are separate from the light wire.
  const points=festoon
  for(const [x,y,z] of [points[1],points[3]]){
    d.column(x,1.054,z,.047,y-1,iron,'metal',.042,6)
    d.column(x,y-.14,z,.093,.274,brass,'metal',.091,6)
    ctx.nav.wall(x,.196,z,.231,y,.223,true)
  }
  for(let i=1;i<points.length;i++){
    const prev=points[i-1],end=points[i]
    const f=t=>[prev[0]+t*(end[0]-prev[0]),wireHeight(prev,end,t),prev[2]+t*(end[2]-prev[2])]
    d.chain(curve(18,f),.021,iron,'metal',4)
    for(let j=0;j<10;j++){
      const [x,y,z]=f((j+.5)/10)
      d.column(x,y-.123,z,.035,.141,copper,'metal',.034,5,0,false)
      const warm=(j+i)%3!==1
      d.ball(x,y-.168,z,.057,.081,.057,warm?hot:cool,'lamp',5)
      if((j+i)%3===0)glint(ctx,d,x,y-.17,z,warm?honey:aqua,.241,1.184,.304)
    }
  }
}
