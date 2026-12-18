import { HALF, TAU, sin,cos,tint } from './draft.js'
import { wheel,hoop } from './movement.js'
import { arc } from './terminalCraft.js'
import { palmMerchants,wireMerchants,caravanMerchants } from './northSide.js'
import { dark,blue,jade,bronze,brass,pearl,coral,celadon,sides,sign,poster,strip,garland,glow,opal,prism } from './northCraft.js'

const claret=0x772538, saffron=0xf98237,rose=0xd84d61
const pi=Math.PI
function bracket(d,y,z,col) {
  d.block(0,y-.322,.417,.39,1.374,.714,blue,'metal',.073)
  d.block(0,y,.61+z*.5,.17,.164,z,bronze,'metal')
  strip(d,[0,y+.895,.518],[0,y+.063,z+.515],brass,.057)
  strip(d,[0,y+.088,.591],[0,y-.037,z+.69],col,.033,true)
  d.ball(0,y+.082,z+.619,.125,.119,.124,brass,'metal',7)
}
function mast(ctx,d,j) {
  d.block(0,6.316,.257,.993,10.866,.703,jade,'metal',.083)
  d.block(0,16.836,.289,1.103,.218,.856,bronze,'metal',.096)
  for(const h of [7.017,9.788,13.819,16.137]){
    bracket(d,h,2.874,celadon)
    for(let m=0;m<5;m++){
      const z=1.444+m*.459
      d.column(0,h+.112,z,.087,.228,pearl,'diffuser',.065,6)
      d.column(0,h+.301,z,.111,.069,bronze,'metal',.107,6)
    }
  }
  for(const k of sides) {
    strip(d,[k*.313,6.651,.631],[k*.313,16.812,.631],brass,.043)
    for(let n=0;n<5;n++) {
      const y=7.461+n*1.883
      strip(d,[k*.317,y,.631],[-k*.317,y+1.727,.643],bronze,.037)
    }
  }
  opal(ctx,d,0,8.304,2.816,1.853,.302,j>0?celadon:coral,1.36)
  d.at(0,0,1.994,HALF,()=>{
    d.block(0,10.367,0,2.421,3.789,.281,blue,'metal',.057)
    for(const k of sides)d.at(0,0,.163*k,k<0?pi:0,()=>{
      poster(d,(k*j===1)?'iota':'wired',0,10.524,0,2.136,3.318)
    })
  })
  d.block(0,6.521,1.06,.193,.785,1.859,blue,'metal')
}
export function wireApproach(ctx,d) {
  wireMerchants(ctx,d)
  for(const j of sides)d.at(j*11,0,0,-j*HALF,()=>mast(ctx,d,j))
  for(const h of [14.172,16.491]){
    for(let i=0;i<3;i++) {
      const f=11-1.464-i*.913
      garland(d,[-f,h,0],[f,h,0],1.224+.534*i,.039,dark,'metal',17)
      if(i===0)continue
      for(const j of sides)garland(d,[j*f,h,0],[j*8.741,h*.981,6.493],.451,.032,blue)
    }
  }
  for(const j of sides) {
    d.at(j*10.98,0,6.493,-j*HALF,()=>{
      for(const h of [13.622,15.842])bracket(d,h,1.734,bronze)
      d.column(0,13.742,2.21,.19,2.311,blue,'metal',.2,7)
    })
    for(let i=0;i<3;i++){
      const x=j*(3.899+1.343*i)
      const y=14.179-1.223*(1-(x/9.536)**2)
      d.column(x,y,0,.049,2.281,brass,'metal',.049,5)
      d.column(x,y+.881,0,.112,.309,celadon,'diffuser',.113,7)
    }
    ctx.nav.air(...d.world(j*8.992,7.076,0),2.866,9.359,.622)
  }
  // A small suspended spark sits above the skyline, clear of the main
  // globe from the approach. Brass collars terminate each porcelain drop.
  const key=12.978
  for(let n=-2;n<=2;n++){
    const x=n*.359
    d.column(x,key-.227,0,.098,2.593,bronze,'metal',.098,8)
    d.column(x,key+.105,0,.158,1.471-.226*Math.abs(n),n%2?celadon:pearl,'diffuser',.157,7)
    for(const h of [.309,.613,.978])d.column(x,key+h,0,.189,.058,brass,'metal',.187,7)
  }
  glow(ctx,d,0,13.619,.179,celadon,5.421,0,1,.251)
}

function petals(d,x,y,z,r,c) {
  for(let i=0;i<8;i++){
    const a=TAU*i/8
    const q=(u,v,h)=>[x+r*v*cos(u),y+r*v*sin(u),z+h]
    const A=q(a,.03,.194),B=q(a-.337,.621,.169),C=q(a,1,.118),D=q(a+.337,.627,.19)
    d.face([A,B,C],c,'diffuser')
    d.face([A,C,D],i%2?coral:pearl,'diffuser')
  }
  wheel(d,x,y,z+.233,r*.173,.088,brass,'metal',10)
}

export function courtApproach(ctx,d) {
  palmMerchants(ctx,d)
  for(const j of sides) {
    // The giant palm leaves sit outside the elevated structure's steel
    // portal. The hotel sign and its original vent grille stay visible.
    d.at(j*11,0,0,-j*HALF,()=>{
      for(const h of [6.794,11.143])bracket(d,h,2.428,celadon)
      strip(d,[0,6.893,.72],[0,11.422,.723],brass,.079)
      d.at(0,8.81,1.944,HALF,()=>{
        wheel(d,0,0,.145,1.136,.279,jade,'metal',28)
        for(const k of sides)d.at(0,0,k*.146,k<0?pi:0,()=>{
          hoop(d,0,0,.015,1.118,.064,brass,'metal',32)
          hoop(d,0,0,.021,1.013,.032,celadon,'lamp',32)
          petals(d,0,0,.076,.914,rose)
        })
      })
      opal(ctx,d,0,6.218,2.653,.718,.24,j>0?pearl:celadon,1.438)
      for(let k=0;k<3;k++){
        const z=1.118+k*.662
        garland(d,[0,10.941,z],[5.263*j,9.017,z],1.762+.286*k,.061,jade,'metal',14)
        for(let n=1;n<7;n++){
          const t=n/7,u=5.263*j*t,y=10.941-1.924*t-4*t*(1-t)*(1.762+.286*k)
          const h=.281+.436*(.5+.5*sin(k*8.36+n*1.848))
          d.column(u,y-h,z,.024,h,bronze,'metal',.026,5)
          d.column(u,y-h-.091,z,.068,.143,k%2?rose:celadon,'diffuser',.099,6)
        }
      }
      strip(d,[5.263*j,8.924,.437],[5.263*j,9.011,2.97],bronze,.064)
    })
    ctx.nav.air(...d.world(j*9.183,6.719,0),2.671,4.687,.567)
  }
}

// Reversible, pleated damask flags. One strip of fabric is modelled on both
// faces, so the bright return is visible when coming home from the depot.
function banner(d,k) {
  const col=k>0?wine:blue
  const cut=(u,t,i)=>[.129*sin(17*u-.637*t)+i*.008,11.041-4.838*t+.742*t**4*(1-Math.abs(2*u-1)),.86+2.298*u+.142*t*t]
  for(let n=0;n<12;n++){
    const a=n/12,b=(n+1)/12
    for(let m=0;m<7;m++){
      const v=m/7,w=(m+1)/7
      const edge=n===0||n===11||m===6
      const color=edge?saffron:m===0?bronze:(n===5||n===6?rose:col)
      const face=[cut(a,v,0),cut(a,w,0),cut(b,w,0),cut(b,v,0)]
      d.face(face,tint(color,n%2?.772:.91),edge?'diffuser':'metal')
      d.face(face.reverse(),color,edge?'diffuser':'metal')
    }
  }
  for(let n=0;n<8;n++){
    const [u,v,w]=cut(n/7,1,0)
    d.column(u,v-.201,w,.066,.212,brass,'metal',.02,6)
  }
  for(const j of sides)d.at(.189*j,8.981,1.993,j*HALF,()=>{
    prism(d,0,0,0,.881,1.336,brass,k>0?coral:saffron)
    prism(d,0,0,.578,.389,.696,bronze,celadon)
    arc(d,0,0,.094,.728,1.077,.041,brass,'metal',20,0,TAU)
  })
}
const wine=0x8a213a
export function caravanApproach(ctx,d) {
  caravanMerchants(ctx,d)
  for(const j of sides)d.at(j*11,0,0,-j*HALF,()=>{
    bracket(d,11.017,2.684,saffron)
    bracket(d,5.298,2.781,brass)
    banner(d,j)
    opal(ctx,d,0,4.706,2.986,.628,.328,j>0?saffron:pearl,1.3)
    for(const n of [-1,1]){
      const u=n*3.64
      d.block(u,6.571,.196,.519,5.071,.853,claret,'metal',.127)
      for(let k=0;k<3;k++){
        const x=u+.179*(k-1)
        d.block(x,6.827,.682,.061,4.472-.457*Math.abs(k-1),.092,k%2?pearl:saffron,'diffuser')
      }
    }
    ctx.nav.air(...d.world(0,5.548,1.951),2.626,5.913,.335)
  })
}
