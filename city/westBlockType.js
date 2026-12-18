import { TAU, cos, sin, tint } from './draft.js'
import { register } from './westBlockRegister.js'
import { patch } from './pigment.js'
import { jet, antique, copper, gilt, ivory, midnight, chrome, sides, oval,
  stamp, arc, piping, stud, star, cut } from './westBlockMetal.js'
import { imprint } from './westBlockProof.js'

const oxblood=0x911e24,wine=0x401527,garnet=0xd5332a
const rim=0xc69762

// A deep oxblood portable. The keys have a forward rake so their glass
// faces are legible from the tram tracks. Look under the sill and the
// chrome bars return all the way around its front corners.
function frame(d){
  const tiers=[[6.492,10.826,.255,4.027,jet],[6.727,10.638,.086,4.003,rim],
    [6.817,10.278,.392,3.934,wine],[7.221,10.166,.114,3.876,copper]]
  for(const [y,w,h,z,c] of tiers)d.block(0,y,z*.5+.006*y,w,h,z,c,c===rim||c===copper?'inlay':'shell',.314)
  d.block(0,7.246,1.576,9.652,2.319,3.122,midnight,'shell',.103)
  d.block(0,9.146,1.296,9.061,1.74,2.348,wine,'shell',.122)
  const panel=(x,y,bias=0)=>[x,y,3.194+(y-7.18)*.174+bias]
  patch(d,[panel(-4.738,7.189),panel(4.738,7.189),panel(4.738,9.316),panel(-4.738,9.316)],
    [0x172334,jet,0x2e2d35,0x36212a],'shell')
  for(const s of sides){
    const profile=[[-.13,.17,.148],[-.019,.05,.344],[.18,-.026,.479],
      [2.03,-.16,.174],[2.22,-.27,.143],[2.427,-.428,.031],[3.076,-.643,-.872]]
    const point=([v,t,q],x,z=0)=>[s*(x+t),7.252+v,3.65+q+z]
    for(let j=1;j<profile.length;j++){
      const p=profile[j-1],q=profile[j]
      const c=j===3?oxblood:garnet
      patch(d,[point(p,4.382),point(p,5.04),point(q,5.04),point(q,4.382)],
        [tint(c,.54),tint(c,1.12),c,oxblood],'inlay')
      for(const x of [4.389,5.033]){
        const a=point(p,x),b=point(q,x)
        d.face([a,b,[b[0],b[1],.043],[a[0],a[1],.043]],wine,'shell')
        d.rod(a,b,.045,x<5?copper:gilt,'inlay',6)
      }
      for(const x of [4.68,4.794])d.rod(point(p,x,.014),point(q,x,.014),.032,gilt,'inlay',5)
    }
    for(const x of [1.107,3.317]){
      d.block(s*x,6.392,3.494,.752,.143,.489,jet,'shell',.085)
      d.block(s*x,6.329,3.536,.584,.067,.341,copper,'inlay',.061)
    }
  }
  register(d)
  for(let i=0;i<51;i++)d.ball((i-25)*.189,6.661,4.048,.039,.039,.039,i%4?ivory:0xff773f,'shade',5)
}

// The type basket and the two ribbon spools retain the geometric
// construction, including the narrow return over the striking point.
function spools(d){
  for(const s of sides){
    const x=s*3.481,y=9.829,z=3.932,r=.756
    for(const [u,k,c] of [[-1.257,.941,antique],[-.078,1,wine],[.01,.913,jet]]){
      stamp(d,oval(x,y,r*k,r*k,28),z+u,u===-.078?1.209:.099,c)
    }
    for(const [k,w,c] of [[.978,.081,gilt],[.839,.046,garnet],[.386,.033,copper]])
      arc(d,x,y,z+.033,r*k,r*k,w,0,TAU,c,'inlay',30)
    for(let j=0;j<7;j++){
      const a=TAU*j/7,b=a+TAU/11
      arc(d,x,y,z+.059,r*.713,r*.713,.182,a,b,copper,'brass',5)
      stud(d,x+.556*cos(a),y+.556*sin(a),z+.074,.037,ivory)
    }
    d.rod([x,y,z],[x,y,z+.184],.227,gilt,'inlay',16,.128,true)
    d.ball(x,y,z+.186,.103,.103,.092,jet,'shell',7)
    const ribbon=(x,y,z)=>[[s*x,y,z],[s*x,y-.191,z]]
    const path=[ribbon(3.483,10.426,3.637),ribbon(2.479,10.625,3.43),
      ribbon(1.177,11.018,3.231),ribbon(.209,11.322,2.947),ribbon(0,11.322,2.947)]
    for(let j=0;j<path.length-1;j++){
      const [a,b]=path[j],[p,q]=path[j+1]
      patch(d,[a,b,q,p],[0x4a1a28,0xa32128,0xdc3021,0x732221],'inlay')
      d.rod(b,q,.018,rim,'inlay',4)
    }
    d.rod([s*.242,10.328,3.261],[s*.243,11.363,2.968],.036,gilt,'inlay',6)
  }
  for(let i=-15;i<=15;i++){
    const a=i/15,x=2.373*a,y=10.38-.495*cos(1.571*a)
    const bar=[x*.939,y,3.847-.606*a*a]
    d.rod([x*.398,9.214,3.614],bar,.042,i%2?chrome:copper,'inlay',5)
    d.rod(bar,[bar[0]*.918,y+.181,bar[2]-.128],.066,gilt,'inlay',5,.063,true)
    d.block(x,9.341,3.578,.062,.209,.242,copper,'brass')
  }
  // Guide channel for the striker, just above the nameplate.
  d.block(0,9.943,4.177,.419,.141,1.619,jet,'inlay',.044)
  for(const s of sides)d.block(s*.161,10.069,4.169,.071,.083,1.616,copper,'inlay',.03)
  d.block(0,10.081,4.118,.134,.044,1.577,gilt,'inlay',.018)
  const brand=cut(0,9.273,2.514,.619,.141)
  stamp(d,brand,4.081,.526,jet)
  piping(d,brand,4.102,.039,gilt,'inlay')
  imprint(d,'signature',0,9.311,4.113,2.292,.526)
  for(const s of sides)for(let j=0;j<3;j++){
    const z=4.027-j*.073
    d.block(1.746*s,9.412+j*.133,z,1.12-.166*j,.054,.087,j===1?ivory:gilt,j===1?'shade':'inlay')
  }
}

export function typewriter(d){
  frame(d)
  spools(d)
  // The cross rail behind the platen also masks the lower edge of the
  // manuscript when it turns back round the roller.
  for(const y of [10.307,10.647]){
    d.rod([-7.273,y,1.802],[7.273,y,1.802],.09,chrome,'inlay',9)
    for(const s of sides){
      d.rod([s*7.146,y,.055],[s*7.146,y,1.782],.103,copper,'brass',7)
      d.ball(s*7.267,y,1.801,.151,.142,.134,ivory,'shade',8)
    }
  }
  d.block(0,9.042,2.674,11.962,1.869,.234,jet,'shell',.062)
  for(const s of sides){
    const x=5.331*s
    d.block(x,9.08,2.532,.97,1.309,.808,wine,'shell',.074)
    star(d,x,9.729,2.979,.29,.437,ivory,8)
  }
}
