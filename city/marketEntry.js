import { HALF, sin, cos, tint, random } from './draft.js'
import { patch } from './pigment.js'
import { bend } from './crownWire.js'
import { straw, bronze, honey, patina, marine, ink, pair } from './marketGlass.js'

// Five upper lights. The leads sit in front of the old panes, with
// small panes of amber and sea green echoing the florists' lettering.
export function transoms(d){
  const lead=0x573c35
  for(let j=-2;j<=2;j++){
    const p=(u,r,z=.273)=>[j*4.117+1.974*r*sin(u),4.421+2.139*r*cos(u),z]
    const rim=r=>Array.from({length:25},(_,i)=>p((i-12)*Math.PI/24,r,.294))
    for(let k=0;k<12;k++){
      const u=(k-6)*Math.PI/12,v=u+Math.PI/12
      const c=(j+k)%2===0?0x326661:0xa05538
      patch(d,[p(u,.732),p(u,.923),p(v,.923),p(v,.732)],
        [tint(c,.612),c,tint(c,1.421),tint(c,.913)],'cloisons')
      const m=p((u+v)*.5,.819,.302)
      d.rod(p(u,.711,.296),p(u,.947,.296),.017,lead,'hammered',5)
      if(k%2===0)d.ball(...m,.048,.053,.028,honey,'diffuser',7)
    }
    bend(d,rim(.952),.046,bronze,'hammered',7)
    bend(d,rim(.734),.022,straw,'hammered',6)
    for(let i=-3;i<=3;i++){
      const a=i*.363
      const A=p(a,.219,.313),B=p(a,.712,.315),C=p(a-.143,.424,.341),D=p(a+.143,.424,.341)
      patch(d,[A,C,B,D],[marine,straw,0xab9678,patina],'cloisons')
      d.chain([A,C,B,D,A],.018,lead,'hammered',5)
    }
  }
}

function gateLeaf(d,s){
  const x=.967*s,foot=.041,r=1.671
  // The full-width kick panel is set back between two brass-edged
  // porcelain stiles. The shadows are small stepped rebates in the wood.
  d.block(x,foot,.231,1.912,1.207,.209,marine,'marble',.043)
  d.block(x,.203,.344,r,.794,.092,bronze,'hammered',.031)
  d.block(x,.259,.377,r-.121,.677,.065,0x152c34,'cloisons',.024)
  for(let i=-3;i<=3;i++){
    const c=i%2?patina:marine
    const y=.343+.034*Math.abs(i),h=.534-.068*Math.abs(i)
    d.block(x+.183*i,y,.419,.127,h,.051,c,'hammered',.024)
    d.panel(x+.183*i,y+.033,.449,.016,h-.066,straw,'hammered')
  }
  for(const h of [.127,1.07,1.194,3.919,4.129]){
    d.block(x,h,.318,1.86,.091,.162,bronze,'hammered',.039)
    d.panel(x,h+.016,.409,1.764,.019,honey,'hammered')
  }
  for(const k of pair){
    const u=x+.865*k
    d.block(u,.078,.257,.154,4.196,.221,marine,'hammered',.031)
    d.rod([u,.14,.384],[u,4.227,.384],.018,bronze,'hammered',7)
    d.rod([u-.049*k,.163,.376],[u-.049*k,4.162,.376],.007,honey,'hammered',5)
    for(const y of [.402,1.13,2.883,4.003]){
      d.ball(u,y,.409,.052,.051,.038,bronze,'hammered',8)
      d.ball(u,y,.449,.026,.026,.015,honey,'hammered',8)
    }
  }
  // Cut-glass sheaf in two sheens. The old lamp silhouettes and
  // transoms remain visible through the individual clear sections.
  const y=2.577,z=.267
  for(const k of pair){
    const u=x+.702*k
    d.rod([u,1.278,.269],[u,3.933,.269],.021,bronze,'hammered',6)
    const root=[x,1.267,z],top=[x,3.907,z]
    for(const j of [0,1,2]){
      const v=.119+.212*j
      const P=[x+v*k,y-.406+.227*j,z+.025*j],Q=[x+v*k,y+.403+.227*j,z+.022*j]
      d.chain([root,P,Q,top],.014,j===2?bronze:straw,'hammered',6)
      const b=[x+v*k*.644,y+.378+.176*j,z+.062*j]
      patch(d,[b,[x+v*k*.702,y-.539+.123*j,z-.042],P,Q],
        [0x134649,0x8e4d3d,0xc7935b,j%2?0x246d62:0x1d5359],'cloisons')
    }
  }
  d.panel(x,1.273,.361,1.527,2.635,0x748581,'crystal')
  // Bowed pull, escutcheon and decorated collars. The pull is forward
  // of the glass, in the existing recess behind the walkable threshold.
  const u=s*.236
  d.block(u,1.336,.389,.154,1.191,.094,0x553629,'hammered',.046)
  for(const y of [1.487,2.344]){
    d.ball(u,y,.421,.116,.144,.058,bronze,'hammered',14)
    d.rod([u,y,.424],[u,y,.609],.043,straw,'hammered',9)
    d.ball(u,y,.608,.063,.059,.062,honey,'hammered',9)
  }
  d.column(u,1.487,.609,.031,.857,bronze,'hammered',.031,12)
  d.column(u,1.637,.609,.039,.541,0x54252a,'cloisons',.041,13)
  for(const y of [1.617,1.669,2.124,2.173])d.column(u,y,.609,.046,.017,straw,'hammered',.046,12)
}

export function entrance(d){
  for(const s of pair)gateLeaf(d,s)
  d.block(0,.036,.068,3.922,.105,.743,0x312630,'marble',.042)
  for(let j=0;j<4;j++)d.block(0,.134,.12+j*.09,3.823,.013,.014,bronze,'hammered')
  d.block(0,4.246,.348,4.032,.119,.323,patina,'hammered',.048)
}

// A shallow pavement fan laid from individual taper-cut pieces.
// The leading arc and curving dividers are flush with the stone.
export function terrazzo(d){
  const p=(u,r,y=.009)=>[1.842*r*sin(u),y,.296+2.659*r*cos(u)]
  const n=42,rng=random(774)
  for(let j=0;j<n;j++){
    const a=j*Math.PI/n-HALF,b=(j+1)*Math.PI/n-HALF
    patch(d,[p(a,0,.004),p(a,1,.004),p(b,1,.004)],[ink,marine,ink],'hammered')
    const f=(v,w,key)=>{
      const k=(b-a)*.037
      const pts=[p(a+k,v),p(a+k,w),p(b-k,w),p(b-k,v)]
      const c=tint(key,.714+.532*rng())
      d.face(pts,c,'marble')
    }
    f(.022,.162,0xdd9766)
    f(.169,.228,0x13524e)
    f(.236,.766,j%3===1?0x27595b:0x333844)
    f(.778,.832,j%3===1?0x9a5946:0x155958)
    f(.848,.918,j%2===1?0x343744:0xbb8656)
    f(.927,.991,marine)
    for(const r of [.228,.776,.839,.99]){
      d.rod(p(a,r,.008),p(b,r,.008),.006,bronze,'hammered',5)
    }
    if(j%3===0){
      const u=a+(b-a)*1.5
      const t=p(u,.481,.013),root=p(u,.245,.011),top=p(u,.756,.011)
      for(const s of pair){
        const m=p(u+.089*s,.571,.011)
        patch(d,[t,root,m,top],[patina,marine,s>0?bronze:patina,honey],'hammered')
        d.chain([root,m,top],.005,bronze,'hammered',4)
      }
      d.disc(...p(u,.586,.014),.037,.076,0x915a41,'hammered',10)
    }
  }
}
