import { traps } from './larkTraction.js'
import { Draft, TAU, sin, cos } from './draft.js'
import { trim } from './larkCraft.js'
import { causeway } from './larkCauseway.js'
import { repeat } from './streets.js'
import { iron, gunmetal, edge, slate, brass, black, citrine, pine, stencil } from './larkBrass.js'
import { feeders, collars, beam, girders, pendant } from './larkGirders.js'

const line=-24
const pillarHeight=9.612
const dark=0x141824
const nick=0x495270
const rust=0x4d3340

// Two narrow box girders remain in silhouette all the way to a terminus.
// Stiffening members and the running boards are instanced in 2.4 m bays.
function track(d) {
  const length=360
  feeders(d)
  for(const s of [-1,1]) {
    const x=1.635*s
    // The bearers sit on two longitudinal channels. Between them pass
    // real windows, sky and the underside of each coach, visible through
    // the staggered gaps in the sleepers from both carriageways.
    for(const u of [-.717,.717]){
      d.block(x+u,11.597,0,.324,.131,length,0x30455e)
      d.block(x+u,11.571,0,.376,.047,length+.081,0x775245,'metal')
      d.block(x+u,11.866,0,.187,.251,length,gunmetal)
      d.block(x+u,12.098,0,.097,.052,length-.053,nick,'metal')
    }
    d.block(3.137*s,11.59,0,.258,.379,length,gunmetal)
    d.block(3.197*s,11.893,0,.458,.112,length+.058,nick,'metal')
    d.block(3.129*s,10.803,0,.266,.131,length,edge,'metal')
    d.block(3.129*s,10.921,0,.145,.077,length-.056,iron)
    d.block(3.129*s,12.474,0,.064,.083,length,brass,'metal')
    d.block(.112*s,10.942,0,.195,.746,length,dark)
    d.block(.154*s,10.877,0,.233,.113,length+.094,gunmetal)
    d.block(2.169*s,11.367,0,.228,.312,length-.037,gunmetal)
  }
}

function crossTies(d) {
  collars(d)
  // The gaps between the wooden bearers let moonlight through underneath.
  for(let k=0;k<4;k++){
    const z=-.91+k*.6
    d.block(0,11.69,z,6.332,.239,.231,rust)
    const y=11.936
    trim(d,[[-3.166,y,z-.117],[-3.166,y,z+.117],[3.166,y,z+.117],[3.166,y,z-.117]],6+k)
    trim(d,[[-3.166,11.685,z+.117],[-3.166,11.685,z-.117],[3.166,11.685,z-.117],[3.166,11.685,z+.117]],6+k,false,[1.714,1.977,2.237])
  }
  d.block(0,11.246,0,6.41,.394,.217,slate)
  d.block(0,11.226,0,6.5,.081,.293,gunmetal)
  for(const s of [-1,1]){
    const x=s*3.13
    d.rod([x,10.908,-1.2],[x,11.612,0],.083,edge,'metal',4)
    d.rod([x,11.612,0],[x,10.908,1.2],.083,gunmetal,'metal',4)
    d.block(x,10.81,0,.314,.956,.114,slate)
    d.block(x,11.646,0,.392,.184,.279,iron)
    d.block(x,11.923,0,.084,.594,.074,black)
    const lo=3.197*s-.229,hi=lo+.458,y=12.012
    trim(d,[[lo,y,-1.2],[lo,y,1.2],[hi,y,1.2],[hi,y,-1.2]],10,true)
    d.rod([0,10.982,-1.2],[x,11.38,0],.069,gunmetal,'metal',4)
    d.rod([0,10.982,1.2],[x,11.38,0],.069,gunmetal,'metal',4)
  }
}

// The pierced webs carry the running deck out to the paired stone jambs.
function portal(d){
  traps(d)
  const y=pillarHeight
  for(const k of [-1,1])d.at(0,0,0,k>0?0:Math.PI,()=>{
    const x=10.831
    d.block(x,y,0,.937,2.766,1.194,iron,'stone',.137)
    // A cut stone socket reaches through flush windows and projecting bays.
    d.block(x+.563,y+.146,0,1.143,2.458,.936,gunmetal,'stone')
    d.block(x+.561,y+.046,0,1.202,.144,1.061,slate,'stone')
    d.block(x+.597,y+2.482,0,1.114,.214,1.063,slate,'stone')
    for(const s of [-1,1]){
      for(let i=0;i<4;i++){
        const h=y+.411+i*.518
        d.rod([x-.109,h,.591*s],[x-.109,h,.659*s],.064,brass,'metal',5,.049)
        const head=Array.from({length:5},(_,j)=>[x-.109+.049*cos(TAU*j/5),h+.049*sin(TAU*j/5),.659*s])
        d.face(s<0?head.reverse():head,brass,'metal')
      }
    }
    d.block(x-.311,y+.166,0,.551,2.294,.371,brass,'metal',.062)
    d.block(x-.185,y+.102,0,1.086,.262,1.409,edge,'stone',.143)
    d.block(x-.227,12.014,0,1.212,.37,1.587,slate,'stone',.246)
    d.block(x-.227,12.304,0,1.275,.107,1.616,brass,'metal',.178)
    d.block(6.409,11.835,0,8.257,.191,.818,gunmetal)
    d.block(6.467,11.787,0,8.196,.091,1.035,nick,'metal')
    girders(d)
    d.rod([1.39,10.798,0],[5.14,10.803,0],.136,slate,'metal',4)
    d.block(3.132,10.589,0,.616,1.303,.968,iron,'stone',.092)
    d.block(3.132,10.658,0,.744,.091,1.109,brass,'metal')
    d.block(3.132,10.848,0,.714,.757,1.029,slate)
    d.block(3.132,10.962,.533,.442,.571,.083,gunmetal)
    d.block(3.132,11.82,0,.821,.221,1.159,gunmetal)
    pendant(d,3.316,10.35,0)
  })
  d.block(0,10.743,0,6.221,.149,.811,edge,'metal')
  d.block(0,10.883,0,6.221,.367,.632,iron)
  d.block(0,11.219,0,6.23,.061,.77,slate)
  beam(d)
}

// The line enters covered train sheds through the existing civic façades.
// A dark throat is set deep inside the arch so the regional vanishes from
// every angle only after the tail lamps have crossed the portal.
function mouth(d) {
  d.block(0,10.398,-1.561,8.504,.522,5.936,iron)
  d.block(0,10.842,-3.819,7.997,6.079,.147,black)
  d.block(0,10.822,-3.729,6.975,5.511,.051,0x030410,'dark')
  d.block(0,16.334,-1.918,8.391,.672,5.768,gunmetal)
  d.block(0,16.849,-1.918,8.731,.323,6.22,slate)
  d.block(0,17.164,-1.918,8.924,.079,6.438,brass,'metal')
  for(const s of [-1,1]){
    d.block(s*3.863,10.047,-2.071,.713,6.473,5.687,slate)
    d.block(s*3.92,10.135,.818,.971,1.076,.556,iron)
    d.block(s*3.741,10.171,1.104,.231,6.632,.17,edge)
    d.block(s*3.763,13.1,1.217,.112,2.408,.063,citrine,'lamp')
    d.block(s*3.829,15.664,.877,.931,.531,.931,iron)
    d.rod([s*3.601,15.695,.766],[s*2.857,16.409,.766],.221,gunmetal,'metal',4)
  }
  d.block(0,16.432,1.06,4.79,.667,.408,pine)
  stencil(d,'THE LARK',0,16.441,1.273,3.616,.613)
}

export function viaduct(ctx) {
  const d=new Draft(ctx.materials,'The Lark • running rails')
  d.at(line,0,0,0,()=>track(d))
  for(const k of [-1,1])d.at(line,0,k*174.19,k<0?0:Math.PI,()=>mouth(d))
  d.finish(ctx.scene)
  const locations=[],sites=[],ties=[]
  for(let i=-75;i<75;i++)ties.push([line,(i+.5)*2.4,0])
  for(let j=-3;j<=3;j++){
    const offset=j===-1||j===2?11.42:9.5
    for(const k of [-1,1]){
      const z=j*48+offset*k
      locations.push([line,z,0])
      for(const x of [-27.316,-20.684])ctx.glow(x,10.35,z,0xffce81,3.64,.397,'railway')
    }
  }
  for(let j=-4;j<4;j++){
    const z=j*48+24
    sites.push([line,z,0])
    ctx.glow(line,10.59,z,0xa8e5f1,3.34,.312,'railway')
  }
  repeat(ctx,'The Lark • cold underlights',d=>pendant(d,0,10.59,0,false),sites,189,0)
  repeat(ctx,'The Lark • spring arches',portal,locations,268,0)
  const lattice=repeat(ctx,'The Lark • lattice work',crossTies,ties,168,0)
  causeway(ctx)
  lattice.portals=locations
  return lattice
}
