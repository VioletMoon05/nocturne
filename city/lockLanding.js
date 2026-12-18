import { HALF, tint } from './draft.js'
import { glint } from './tidework.js'
import { passageZ, sill, mid, steps, landing, tread, rise } from './lockPlan.js'
import { coal,pine,bronze,oldBrass,brass,stone,slate,glow,sea,side,joint,lamp,framed,scrollRail } from './lockIron.js'
import { stamp } from './lockEtch.js'
const {start,end,n:count,crown,left,right}=steps

function drain(n,x,y,z,width){
  n.block(x,y,z,width,.012,.338,coal,'metal')
  for(let i=-4;i<=4;i++)n.block(x+i*width*.095,y+.013,z,.018,.011,.282,bronze,'metal')
  for(const s of side)n.block(x,y+.013,z+s*.153,width,.011,.022,oldBrass,'metal')
}
function pavement(d,n){
  const floor=(x,u,z,v,h)=>d.face([[x,h,v],[u,h,v],[u,h,z],[x,h,z]],0xffffff,'wetQuay')
  const a=passageZ-1.891,b=passageZ+1.891
  floor(211.997,220.826,a,b,.128)
  d.block(221.038,-.794,passageZ,.429,.774,3.761,slate)
  for(const [x,y] of [[220.826,.12],[221.251,-.02]]){
    d.block(x-.039,y-.032,passageZ,.103,.044,3.644,oldBrass,'metal')
    n.block(x-.105,y+.009,passageZ,.02,.003,3.477,brass,'metal')
  }
  const half=(221.251+237.109)*.5
  d.block(half,-1.623,-96.481,15.858,1.462,7.839,0x76695b,'lockStone',.026)
  floor(221.251,237.064,-100.322,-92.587,sill+.006)
  for(const s of side) {
    const z=passageZ+1.504*s
    d.block(216.401,.129,z,8.804,.019,.089,bronze,'metal')
    n.block(216.401,.146,z,8.774,.007,.031,oldBrass,'metal')
    for(let j=0;j<6;j++)n.disc(212.74+1.47*j,.152,z,.026,.026,brass,'metal',6)
  }
  for(let j=0;j<21;j++){
    const x=221.456+j*.746
    const tone=j%3===1?0x716052:0x867064
    d.block(x,-.382,-100.213,.734,.256,.391,tone,'stone',.024)
    n.block(x,-.184,-100.362,.726,.051,.134,bronze,'metal')
  }
  for(const [x,z] of [[226.538,-99.382],[228.797,-96.839],[233.033,-99.129],[235.51,-96.796]])drain(n,x,sill+.007,z,.71)
  for(const x of [212.714,219.921])drain(n,x,.129,passageZ-.937,.634)
  for(let j=0;j<10;j++)n.block(221.757+.083*j,-.152,passageZ,.031,.011,2.838,slate,'metal')
}

function stair(ctx,d,n){
  const width=right-left
  for(let j=0;j<count;j++){
    const x=start+(j+.5)*tread,y=sill+(j+1)*rise
    // Recess the risers behind the granite cheeks. Their outside faces
    // would otherwise share a plane for the full run of the stair.
    d.block(x,sill,mid,tread,y-sill,width-.051,0xa19682,'lockStone')
    d.block(x,y-.032,mid,tread+.014,.039,width+.061,0x776755,'stone')
    d.block(x-.127,y-.02,mid,.062,.036,width+.074,oldBrass,'metal')
    n.block(x-.121,y+.011,mid,.026,.007,width+.053,brass,'metal')
    n.block(x-.054,y+.009,mid,.019,.003,width-.074,coal,'metal')
  }
  // Granite stringers cover the seams along the flights. Alternating
  // panels hold the low maintenance lights on the way to the landing.
  for(const s of side){
    const z=mid+s*width*.5
    const cheek=[[start,sill,z],[end,sill,z],[end,crown+.142,z],[start,sill+.142,z]]
    d.face(s<0?cheek.reverse():cheek,slate,'stone')
    d.rod([start,sill+.117,z],[end,crown+.117,z],.137,0x755440,'metal',5)
    scrollRail(d,n,start,end,sill+.134,z,crown+.133)
    for(let j=0;j<=4;j++){
      const t=j/4,x=start+(end-start)*t,y=sill+(crown-sill)*t
      d.block(x,y-.022,z,.173,.349,.192,coal,'metal',.031)
      d.column(x,y+.154,z,.052,1.03,coal,'metal',.056,6)
      d.column(x,y+1.073,z,.092,.136,oldBrass,'metal',.078,7)
      if(j%2===0){
        d.ball(x,y+1.254,z,.095,.121,.095,tint(0xffbd62,1.674),'lamp',7)
        glint(ctx,d,x,y+1.24,z,glow,.443,1.083,.519)
      }
    }
  }
  for(let j=0;j<3;j++){
    const x=229.102+j*1.873,h=1.71+1.022*j
    joint(d,n,x,sill,left-.042,Math.PI,()=>{
      framed(d,n,0,.258,.017,1.569,h-.244,j%2===0?0x4f3a25:0x785433,.648)
      for(const s of side)d.block(s*.824,.101,.038,.114,h,.087,coal,'metal')
      if(j===2){
        stamp(d,'bridge',0,1.338,.186,1.724,.431,0xcdddb6)
        lamp(ctx,d,0,2.259,.111,glow,.137)
      }
    })
  }
  const span=237.06-end,u=end+span*.5
  d.block(u,-.61,-94.308,span,crown+.61,3.634,0xb4a791,'lockStone')
  d.block(u,crown-.164,-94.302,span+.049,.168,3.703,0x6e665d,'stone')
  joint(d,n,u,.17,left-.026,Math.PI,()=>{
    framed(d,n,0,.023,.063,2.518,3.877,0x154542,1.077)
    for(const q of side){
      d.rod([.913*q,.199,.15],[-.928*q,2.508,.15],.068,bronze,'metal',5)
      d.block(1.412*q,.018,.067,.208,4.532,.208,slate,'stone',.042)
    }
    d.block(0,2.854,.157,1.111,.768,.093,coal,'metal')
    stamp(d,'year',0,3.054,.219,.981,.323,tint(0xffffff,1.3))
  })
  d.block(u,4.177,-94.293,span+.073,.137,3.769,bronze,'metal')
  d.block(u,4.487,-94.293,span+.139,.204,3.837,slate)
  scrollRail(d,n,end,237.008,crown,left)
  joint(d,n,237.006,crown,-94.284,HALF,()=>scrollRail(d,n,-1.802,1.84,0,0))
  joint(d,n,landing[0],crown,-92.828,HALF,()=>scrollRail(d,n,-.358,.347,0,0))
  for(const x of landing) {
    d.column(x,crown-.021,-92.472,.119,1.274,coal,'metal',.096,8)
    d.column(x,crown+1.121,-92.472,.145,.114,brass,'metal',.152,7)
    d.ball(x,crown+1.321,-92.472,.131,.171,.128,tint(0x96e8cb,1.411),'lamp',7)
    glint(ctx,d,x,crown+1.353,-92.472,sea,.423,1.653,.416)
    ctx.nav.wall(x,crown,-92.472,.243,1.535,.254,true)
  }
  ctx.nav.air(229.913,-.387,mid,14.674,7.141,3.693)
}

function railhead(ctx,d,n){
  const z=-100.175
  for(const [a,b]of[[221.81,229.418],[235.092,236.924]])scrollRail(d,n,a,b,sill,z)
  joint(d,n,236.977,sill,-98.163,HALF,()=>scrollRail(d,n,-1.949,2.012,0,0))
  for(const [x,y,z,c]of[[222.756,sill,-100.199,sea],[228.144,sill,-100.194,glow],[236.905,sill,-100.172,sea],[236.98,crown,left,glow]]){
    const h=y<0?2.316:1.926
    d.column(x,y,z,.133,.392,pine,'metal',.114,8)
    d.column(x,y+.339,z,.061,h-.591,coal,'metal',.051,7)
    d.column(x,y+.386,z,.094,.057,oldBrass,'metal',.091,7)
    d.column(x,y+h-.537,z,.051,.289,bronze,'metal',.117,6)
    lamp(ctx,d,x,y+h,z,c,.167)
    ctx.nav.wall(x,y,z,.304,h+.456,.304,true)
  }
  const bollards=[229.418,235.092]
  for(const x of bollards){
    d.block(x,sill,-100.092,.333,.155,.361,bronze,'metal',.051)
    d.column(x,-.081,-100.069,.086,.481,coal,'metal',.103,8)
    d.column(x,.348,-100.069,.147,.103,brass,'metal',.141,8)
    for(let i=0;i<3;i++)n.column(x,.14+i*.051,-100.069,.114,.044,0x987449,'metal',.116,9,0,false)
    ctx.nav.wall(x,sill,-100.069,.306,.669,.336,true)
  }
}

export function quay(ctx,d,n){
  pavement(d,n)
  stair(ctx,d,n)
  railhead(ctx,d,n)
}
