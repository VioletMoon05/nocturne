import { TAU, sin, cos, tint, random } from './draft.js'
import { patch, spot } from './pigment.js'
import { cascade, pendant } from './southGarden.js'
import { lettering, ticket, tissue } from './southInk.js'

import { counter, workLight, spill } from './marketTables.js'
import { fan } from './marketGlass.js'
import { bird } from './marketBird.js'
import { fascia } from './marketType.js'
import { zinc, cuttings } from './marketCuttings.js'
import { veranda, ledge } from './marketVeranda.js'
import { entrance, transoms, terrazzo } from './marketEntry.js'
import { greenhouse } from './marketLights.js'

const brass=0xea9b50,cream=0xffefc9
const teal=0x193b42,jade=0x44c9a0,amber=0xffbc63
const pair=[-1,1]

function arcade(ctx,d) {
  veranda(d)
  for(const side of pair){
    for(const j of [1,5]){
      const [a,b,c]=ledge(12+side*j,4.157,-.283)
      pendant(ctx,d,a,b,c,1.219,cream,j===5?.64:.768)
      const [x,y,z]=d.world(a,b-1.135,c)
      ctx.nav.wall(x,y,z,.489,.863,.489,true)
      spot(d,a,.021+.002*side,c,1.173,.712,0x6e4032)
    }
    for(const j of [3,8,9])cascade(d,...ledge(12+side*j,3.889,-.049),.618+.217*sin(j),side*j+76,true)
  }
}

function floristWrap(d,x,y,z,tone){
  // A narrow satin tie compresses the tissue around the base of a
  // bunch. Shallow alternating pleats open above it in a scalloped lip.
  const n=24
  function seam(i,t){
    const a=TAU*i/n
    const r=.127+.159*t*t+.018*cos(a*8)*t
    return [x+r*cos(a),y-.057*(1-t)**2+t*(.259+.083*sin(a*3.0)+.028*cos(a*8)),z+r*sin(a)]
  }
  for(let i=0;i<n;i++){
    const A=seam(i,0),B=seam(i+1,0)
    const P=seam(i,1),Q=seam(i+1,1)
    const M=seam(i,.382),N=seam(i+1,.382)
    M[1]=N[1]=y+.106
    const a=.254+.742*i/n,b=a+.742/n
    const color=i%2?0xb6b3b0:0xffe9db
    patch(d,[A,B,N,M],[0x714f39,0x845844,0xb38d6d,0xb99675],'shade')
    tissue(d,[P,Q,N,M],color,a,b)
    const inner=([u,v,w])=>[x+(u-x)*.975,v-.004,z+(w-z)*.975]
    patch(d,[P,Q,N,M].map(inner),[0x976c4c,0xcca77e,0x573f32,0x773e2d],'shade')
    patch(d,[[M[0],y+.075,M[2]],[N[0],y+.075,N[2]],N,M],
      [tone,tint(tone,.681),tint(tone,1.36),tone],'shade')
  }
  const p=(s,u,h,dz)=>[x+s*u,y+.093+h,z+.171+dz]
  for(const s of pair){
    const A=p(s,0,-.011,.008),B=p(s,.108,.012,.021),C=p(s,.097,.069,.012),D=p(s,0,.013,.006)
    patch(d,[A,B,C,D],[tone,tint(tone,.713),tint(tone,1.231),tint(tone,.45)],'shade')
    patch(d,[D,C,p(s,.062,.041,.063)],[tone,tint(tone,1.539),tint(tone,.8)],'shade')
    patch(d,[A,p(s,.029,-.107,.069),p(s,.07,-.121,.058),D],
      [tone,tint(tone,.649),tint(tone,1.221),tone],'shade')
  }
  d.ball(x,y+.091,z+.177,.024,.021,.029,tint(tone,1.36),'shade',5)
}

function bouquet(d,x,y,z,color,r,num,variety){
  const h=.347+.089*r()
  zinc(d,x,y,z,h,variety)
  if(variety===2||variety===3)floristWrap(d,x,y+h+.009,z,variety===2?0x9f2c3a:0x18766b)
  cuttings(d,x,y+h+.008,z,color,r,num,variety)
}

function vendors(ctx,d){
  const hues=[0xf87761,0xfb933f,0xffd6ad,0x972e4d,0xdb71b8,0xdc303a,0xe5bd6a,0xa684e7]
  for(const s of pair){
    const r=random(59+186*s)
    for(let n=0;n<2;n++){
      const x=s*(n?8.01:4.161)
      d.at(x,0,n?1.34:1.721,-s*(n?.096:-.039),()=>{
        const [X,Y,Z]=d.world(0,0,.021)
        ctx.nav.wall(X,Y,Z,1.491,1.976,3.463)
        counter(d,n,r)
        workLight(ctx,d,n?s*.082:0)
        spill(d,s*13+n*4)
        for(let j=-2;j<=2;j++){
          const h=hues[(j+7+n*2+s*2)%8]
          const k=(j+5+n)%4
          bouquet(d,j*.591,.98,-.204,h,r,7,k)
          bouquet(d,j*.613+.067,.727,.309,hues[(j+11+n*3-s)%8],r,8,(k+1)%4)
          if(j%2===0)ticket(d,j*.613+.082,.841,.546,(k+1)%4)
        }
        if(!n){
          d.block(0,.218,.572,1.967,.307,.084,brass,'metal')
          lettering(d,4,0,.241,.627,1.913,.26)
        }
        cascade(d,.697*s,.721,.499,.639,67+n,s<0)
        cascade(d,-1.021*s,.738,.508,.471,171+3*n,true)
      })
    }
  }
}

export function market(ctx,d){
  fan(d)
  bird(ctx,d)
  fascia(d)
  arcade(ctx,d)
  transoms(d)
  for(const s of pair){
    const x=s*10.44
    d.block(x,.23,.358,.59,8.641,.536,teal,'metal',.066)
    d.block(x,.065,.387,.964,1.167,.815,teal,'stone',.068)
    for(const y of [1.117,6.78,8.721])d.block(x,y,.347,1.144,.134,.891,brass,'metal',.079)
    for(let j=-1;j<=1;j++){
      const h=j===0?3.929:2.817
      d.panel(x+.152*j,5.139-h*.38,.636,.079,h,tint(j?amber:jade,1.17),'lamp')
    }
    const [X,Y,Z]=d.world(x,5.43,.743)
    ctx.lights.push({x:X,y:Y,z:Z,color:0x7cffe4,radius:5.172,strength:1.086})
  }
}

export function flowerStalls(ctx,d) {
  entrance(d)
  terrazzo(d)
  greenhouse(d)
  vendors(ctx,d)
}
