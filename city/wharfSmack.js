import { Draft, HALF, TAU, cos, sin, tint } from './draft.js'
import { bronze, brass, copper, iron, honey, pearl, glint } from './tidework.js'
import { print } from './wharfEtch.js'
import { smack } from './wharfPlan.js'
import { waterLevel } from './river.js'

const teal=0x174047,kelp=0x10313d,rust=0x94332f,ecru=0xd0ac88,teak=0x91503c
const sides=[-1,1]
const warm=tint(0xffb567,1.295)
const frames=[
  [-5.631,1.131,.548],[-5.311,1.437,.487],[-4.346,1.717,.413],
  [-2.28,1.822,.376],[.365,1.882,.396],[2.319,1.753,.472],
  [3.748,1.476,.609],[5.064,.793,.861],[5.829,.042,1.126]
]

// Buttocks narrow at the stern and rise together at the stem. The timber
// rubbing strake follows the sheer all the way up past the anchor hawse.
function hull(d){
  const strips=[[-1.643,.406,0,0x6f2830],[-.371,.88,0,rust],[-.32,.91,0,0xb46343],
    [-.237,.949,0,kelp],[-.047,.973,.171,teal],[-.127,1.007,1,ecru],
    [-.061,1.009,1,kelp],[0,1,1,teak],[.088,1.027,1,ecru],[.092,.949,1,teal]]
  function site(i,k,s){
    const [z,w,h]=frames[i],[y,u,f]=strips[k]
    return [w*u*s,y+h*f,z*(1-.219*(1-u))]
  }
  for(let i=0;i<frames.length-1;i++){
    const [a,r]=frames[i],[b,q]=frames[i+1]
    d.face([[-r*.96,.374,a],[-q*.96,.374,b],[q*.96,.374,b],[r*.96,.374,a]],teak,'metal')
    for(const s of sides){
      for(let j=0;j<strips.length-1;j++){
        const panel=[site(i,j,s),site(i,j+1,s),site(i+1,j+1,s),site(i+1,j,s)]
        d.face(s>0?panel:panel.reverse(),strips[j][3])
      }
      const inner=[site(i,9,s),[s*r*.944,.345,a],[s*q*.944,.345,b],site(i+1,9,s)]
      d.face(s>0?inner:inner.reverse(),kelp)
    }
  }
  for(let i=0;i<strips.length-1;i++)
    d.face([site(0,i,1),site(0,i,-1),site(0,i+1,-1),site(0,i+1,1)],strips[i][3])
  d.block(0,.284,5.726,.125,1.076,.268,teak,'metal',.053)
  for(let j=-10;j<=10;j++){
    const x=j*.15,z=Math.abs(j)>6?4.121:4.704
    d.block(x,.373,-.364,.013,.004,z*2,bronze)
  }
  for(const s of sides){
    for(const z of [-3.821,-.161,2.557]){
      const x=(z>2?1.705:z< -2?1.731:1.835)*s
      d.at(x,.017,z,s*HALF,()=>{
        const points=Array.from({length:15},(_,i)=>[.335*cos(i*TAU/14),.335*sin(i*TAU/14),.072])
        d.chain(points,.109,0x111428,'metal',5)
        for(const k of sides)d.rod([k*.103,.313,.102],[k*.157,.564,-.155],.025,brass,'metal',4)
      })
    }
    for(let i=3;i<frames.length-1;i++){
      const pt=j=>[s*frames[j][1]*.921,frames[j][2]+.568,frames[j][0]]
      d.rod(pt(i),pt(i+1),.033,copper,'metal',5)
      const q=pt(i)
      d.rod([q[0],q[1]-.637,q[2]],q,.026,brass,'metal',4)
    }
    d.at(s*1.531,.016,3.711,s*(HALF-.404),()=>print(d,'ship',0,.071,.032,1.363,.298,0xd1afa2))
    d.rod([1.699*s,.604,-4.167],[1.208*s,2.384,-3.466],.066,teak,'metal',5)
  }
}

function house(d){
  d.block(0,.374,-1.889,2.341,.838,3.106,teal,'metal',.167)
  d.block(0,1.134,-1.848,2.476,.121,3.267,ecru,'metal',.129)
  d.block(0,1.221,-1.854,2.284,1.023,3.056,teak,'metal',.119)
  d.block(0,2.228,-1.876,2.558,.189,3.428,kelp,'metal',.114)
  d.block(0,2.412,-1.866,2.487,.063,3.392,ecru,'metal',.135)
  for(const s of sides){
    d.at(s*1.145,0,-1.837,s*HALF,()=>{
      for(const [x,w] of [[-.944,.714],[0,.797],[.944,.714]]){
        d.panel(x,1.346,.005,w,.732,warm,'lamp')
        d.panel(x,1.346,.007,.039,.732,iron)
        d.panel(x,1.856,.011,w,.033,iron)
        d.rod([x,.837,.012],[x,.837,.097],.179,copper,'metal',11,.18,true)
        d.rod([x,.837,.095],[x,.837,.111],.127,0xef8040,'lamp',11,.129,true)
      }
      d.block(0,2.157,.052,2.821,.046,.068,brass,'metal')
    })
    d.at(0,0,-1.856+s*1.532,s>0?0:Math.PI,()=>{
      for(let j=-1;j<=1;j++){
        d.panel(j*.627,1.329,.013,.519,.732,warm,'lamp')
        d.panel(j*.627,1.816,.021,.521,.039,iron)
      }
      print(d,'ship',0,.548,.06,1.552,.439,0xd1a684)
    })
    d.column(1.063*s,2.476,-1.383,.117,.22,s>0?0xff4322:0x52ffac,'lamp',.116,7)
    d.column(1.063*s,2.696,-1.383,.127,.058,bronze,'metal',.037,7)
  }
  d.column(.318,2.437,-2.629,.212,.891,iron,'metal',.203,8)
  d.column(.318,2.978,-2.629,.216,.198,rust,'metal',.214,8)
  d.column(.318,3.328,-2.629,.25,.092,copper,'metal',.246,8)
  d.column(-.476,2.453,-.962,.037,.382,bronze,'metal',.035,6)
  d.rod([-.476,2.797,-1.166],[-.476,2.797,-.857],.093,bronze,'metal',8,.214,true)
  d.rod([-.476,2.797,-.857],[-.476,2.797,-.822],.174,warm,'lamp',8,.179,true)
}

function standingRig(d){
  d.column(0,.33,2.936,.109,7.477,teak,'metal',.058,7)
  d.column(0,7.765,2.936,.094,.281,warm,'lamp',.097,7)
  d.column(0,8.043,2.936,.103,.098,copper,'metal',.027,6)
  d.rod([-1.689,5.717,2.936],[1.689,5.717,2.936],.078,teak,'metal',6)
  const head=[0,7.777,2.936],fore=[0,1.303,5.761],stern=[0,1.089,-5.326]
  d.column(0,.447,-5.317,.058,.751,copper,'metal',.05,6)
  d.rod(head,fore,.025,iron,'metal',4)
  d.rod(head,stern,.024,0x655048,'metal',4)
  d.rod([0,1.143,2.986],[0,3.319,5.531],.061,teak,'metal',5)
  d.rod([0,3.298,5.536],[0,6.948,2.936],.023,copper,'metal',4)
  for(const s of sides){
    const boom=[s*1.647,5.717,2.936]
    d.rod(boom,[0,7.269,2.936],.019,brass,'metal',4)
    d.rod(boom,[s*.931,1.131,4.541],.022,rope,'metal',4)
    d.rod(boom,[s*1.573,.615,-3.872],.021,iron,'metal',4)
    d.rod([0,6.341,2.936],[s*1.411,.753,3.878],.019,rope,'metal',4)
    d.rod([s*.869,.489,1.516],[s*.869,1.283,1.516],.102,bronze,'metal',6)
    d.rod([s*.797,1.094,1.516],[s*.92,1.094,1.516],.507,teal,'metal',12,.508,true)
    d.rod([s*.934,1.094,1.516],[s*.996,1.094,1.516],.266,copper,'metal',11,.267,true)
  }
  d.rod([-.813,1.094,1.516],[.813,1.094,1.516],.348,rope,'metal',12)
  for(let i=-5;i<=5;i++)d.rod([i*.132-.032,1.094,1.516],[i*.132+.032,1.094,1.516],.357,teak,'metal',12)
  for(let i=0;i<9;i++){
    const along=u=>[.006,7.777-6.688*u,2.936-8.262*u]
    const t=.057+.062*i
    const a=along(t),b=along(t+.049)
    d.face([a,b,[.148,b[1]-.427,b[2]+.161]],[0xc24f35,0xe9b672,0x377575][i%3],'shade')
  }
}

const rope=0xa07751

// The crossing hawsers hang between the boat and the piles. Tie the last
// turn just inside the gunwale so it stays made fast as the hull rolls.
function hawsers(deck,d){
  for(const [u,h,v,to] of [[-1.083,.585,-5.316,3.125],[-.722,.942,4.904,18.37]]){
    d.column(u,.359,v,.067,h-.268,bronze,'metal',.062,7)
    d.column(u,h+.037,v,.085,.059,brass,'metal',.093,7)
    const startX=smack.x+u,startZ=smack.z+v
    const point=t=>[startX+(220.109-startX)*t,h+.023+(.734-h)*t-.321*sin(Math.PI*t),startZ+(to-startZ)*t]
    for(let j=0;j<11;j++)deck.rod(point(j/11),point((j+1)/11),.034,rope,'metal',5)
  }
}

export function murex(ctx,market,deck){
  const {x,z}=smack
  const d=new Draft(ctx.materials,'Lanternfish • Murex')
  hull(d)
  house(d)
  standingRig(d)
  hawsers(deck,d)
  const boat=d.finish(market)
  boat.position.set(x,0,z)
  glint(ctx,d,x,7.893,z+2.936,pearl,.899,2.214,.287)
  glint(ctx,d,x+1.148,1.691,z-1.88,honey,1.283,2.674,.273)
  glint(ctx,d,x-1.148,1.691,z-1.88,honey,1.165,2.987,.291)
  ctx.nav.air(x,-.527,z,4.063,8.779,11.613)
  ctx.updates.push((dt,t)=>{
    if(!market.visible)return
    const sea=(a,b)=>ctx.water?.height?.(x+a,z+b,t)??waterLevel
    const bow=sea(0,4.671),rear=sea(0,-4.554)
    boat.position.y=(bow+rear)*.5-waterLevel
    boat.rotation.x=(rear-bow)*.108
    boat.rotation.z=(sea(1.46,0)-sea(-1.46,0))*.253
  })
}
