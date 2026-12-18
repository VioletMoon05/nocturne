import { HALF, cos, sin } from './draft.js'
import { brass, gunmetal, iron, rim, slate, badge } from './larkBrass.js'
import { imprint, transfer } from './larkFoundry.js'
import { clockFace } from './larkDial.js'

const signs=[-1,1],blue=0x355466,peacock=0x1a3c44,cream=0xffce83
const wood=0x652f2a,black=0x100f19
const plate=(d,x,y,z,w,h,l,c)=>d.block(x,y,z,w,h,l,c,'metal')
const rod=(d,a,b,r,c)=>d.rod(a,b,r,c,'metal',5)

// The two banks of levers stand on either side of a narrow map case.
// The lamp is behind the operator. Leave the glass in front of him open
// so his shoulder, peaked cap and the handles move past separate mullions.
function nightDesk(d) {
  plate(d,0,.97,.476,2.87,.114,.582,wood)
  for(let i=-6;i<=6;i++) {
    const x=.193*i,a=i%4===2||i%4===-1
    const tip=[x,a?1.359:1.299,a?.446:.637]
    rod(d,[x,1.015,.53],tip,.021,black)
    rod(d,tip,[x,tip[1]+.073,tip[2]],.044,i%3?wood:brass)
  }
  for(const s of signs){
    rod(d,[s*.861,2.389,.332],[s*.861,2.047,.332],.026,black)
    d.column(s*.861,2.034,.332,.143,.072,black,'metal',.063,7)
    d.column(s*.861,1.993,.332,.093,.043,cream,'lamp',.12,7)
  }

  rod(d,[-.271,1.007,.173],[-.174,1.496,.233],.183,black)
  rod(d,[-.177,1.463,.208],[-.127,1.614,.251],.076,wood)
  d.ball(-.113,1.68,.26,.125,.148,.129,wood,'metal',6)
  d.column(-.119,1.754,.259,.126,.091,iron,'metal',.169,7)
  plate(d,-.053,1.748,.313,.275,.034,.274,black)
  for(const s of signs) {
    const elbow=[-.254+.246*s,1.231,.324]
    rod(d,[-.173+.131*s,1.426,.214],elbow,.083,black)
    rod(d,elbow,[.037+.226*s,1.232,.553],.059,gunmetal)
  }
}

// The gallery descends towards the road. The hut has a level timber
// floor, with a steel wedge beneath the low end of its outer sill.
export function signalBox(ctx,d) {
  d.at(-14.978,11.733,32.434,-HALF+.033,()=>{
    plate(d,0,-.491,0,3.276,.534,1.702,iron)
    plate(d,0,.014,0,3.363,.116,1.796,brass)
    plate(d,0,.126,0,3.164,.922,1.61,peacock)
    for(const s of signs){
      d.at(0,0,0,s===1?0:Math.PI,()=>{
        for(const x of [-1.147,0,1.147])transfer(d,'plate',x,.192,.817,
          x?.748:1.467,.717,[1.371,1.522,1.617])
        plate(d,0,.915,.818,3.267,.136,.143,rim)
        d.panel(0,1.02,.032,3.046,1.379,s>0?0xe4a760:0x9d6847,'lamp')
        d.panel(0,2.041,.047,3.047,.325,s>0?0xfdd28f:0xffbb70,'lamp')
        if(s>0)nightDesk(d)
        else {
          for(const x of [-1.092,1.092]){
            plate(d,x,1.157,.323,.526,.741,.464,blue)
            for(let j=0;j<4;j++)d.panel(x,1.236+j*.156,.56,.431,.053,black,'metal')
          }
          badge(d,0,1.564,.612,.431,true)
        }
        for(const x of [-1.526,-.568,.568,1.526]){
          plate(d,x,.993,.759,.119,1.416,.12,gunmetal)
          plate(d,x,1.03,.824,.042,1.331,.021,brass)
        }
        for(const y of [1.132,2.064,2.31])plate(d,0,y,.775,3.11,.057,.096,peacock)
        for(let j=-3;j<=3;j++)plate(d,j*.387,2.085,.742,.034,.253,.105,black)
        d.at(1.547,0,0,HALF,()=>{
          d.panel(0,1.036,-.136,1.486,1.366,0xc78149,'lamp')
          for(const v of [-.303,.303])plate(d,v,.976,.032,.078,1.459,.083,blue)
          for(const h of [1.04,2.078])plate(d,0,h,.046,1.523,.084,.083,brass)
          d.panel(0,1.127,.071,.447,.689,0x4b2928,'metal')
          d.panel(0,1.158,.078,.401,.629,0xb09667,'lamp')
          for(let j=0;j<5;j++)d.panel(0,1.238+.098*j,.091,.252,.036,wood,'metal')
        })
      })
    }
    d.block(0,2.364,0,3.425,.164,1.897,slate,'metal',.12)
    d.block(0,2.517,0,3.582,.062,2.067,rim,'metal',.189)
    d.block(0,2.578,0,3.64,.112,2.101,blue,'metal',.164)
    d.block(0,2.673,0,3.191,.253,1.674,gunmetal,'metal',.347)
    d.block(0,2.918,0,2.737,.124,.976,peacock,'metal',.238)
    for(let i=-3;i<=3;i++){
      const x=i*.411
      for(const s of signs)rod(d,[x,2.707,.844*s],[x,2.952,.404*s],.036,brass)
    }
    ctx.glow(...d.world(0,1.861,.839),0xffb566,4.751,.204,'gallery')
  })
}

// The clock at the tightest outward bend faces the cars approaching
// Lexington. Its three hands use the same shaft as both ticket offices.
export function streetClock(d,post){
  let dial
  d.at(...post(-.913,.341),-HALF,()=>{
    for(const s of signs){
      plate(d,.371*s,-.449,-.032,.108,1.164,.211,peacock)
      for(const h of [-.343,.223,.661])plate(d,.37*s,h,-.038,.174,.062,.279,brass)
      for(let i=0;i<3;i++){
        const w=s*(1.209-.171*i),h=.289-.172*i
        const p=[[.427*s,h-.143,.12],[w,h,.085],[w+s*.12,h+.131,.085],[.434*s,h+.014,.12]]
        d.face(s>0?p:p.reverse(),i===1?brass:rim,'metal')
      }
    }
    const cap=(a,b,r,t,c,n=24)=>d.rod([0,0,a],[0,0,b],r,c,'metal',n,t,true)
    cap(-.162,.106,.516,.661,peacock)
    cap(.091,.149,.687,.673,brass)
    cap(.149,.202,.668,.623,gunmetal)
    dial=clockFace(d,0,.202,3.061,[5.717,4.186,2.711])
    cap(.221,.289,.047,.031,rim,8)
  })
  return dial
}

// Four cast shoes on each inspection gallery meet the skew ties. A
// riveted belly plate catches reflected shop light between the pipes.
export function belly(d,a,b,i,cool){
  const tint=cool?[1.623,2.117,2.399]:[2.471,1.732,1.411]
  const pigment=cool?blue:wood
  imprint(d,i%5===0?'grate':'plate',
    [a(-.834,-.972),a(.834,-.972),b(.834,-.972),b(-.834,-.972)],tint)
  if(i%2===0){
    for(const s of signs){
      const [x,y,z]=b(.611*s,-1.079)
      d.rod([x,y-.144,z],[x,y+.097,z],.15,brass,'metal',6,.15,true)
    }
  }
  if(i<5||i%4!==1)return
  for(const s of signs) {
    const u=s*1.038
    const [x,y,z]=b(u),[tx,,tz]=b(u+s)
    const dx=tx-x,dz=tz-z
    const p=(v,h,w=0)=>[x+dx*w+v*dz*s,y+h,z+dz*w-v*dx*s]
    const q=[p(-.243,-.123),p(.243,-.123),p(.131,-.891),p(-.131,-.891)]
    imprint(d,'plate',s>0?q.reverse():q,tint)
    for(const v of [-.176,.176])rod(d,p(v,-.109,.026),p(v*.612,-.902,.026),.031,pigment)
    for(const h of [-.736,-.28])d.rod(p(0,h),p(0,h,.078),.067,rim,'metal',6,.047,true)
  }
}

// A rolled copper cap and a six-wire cage fit the existing lamp socket.
export function shade(d,x,y,z,warm){
  const shell=warm?wood:blue
  d.column(x,y+.17,z,.257,.117,shell,'metal',.146,8,0,false)
  d.column(x,y+.124,z,.261,.061,brass,'metal',.258,8,0,false)
  d.column(x,y-.174,z,.152,.044,brass,'metal',.152,8,0,false)
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,u=sin(a),v=cos(a)
    rod(d,[x+.206*u,y+.146,z+.206*v],[x+.133*u,y-.182,z+.133*v],.012,iron)
  }
}
