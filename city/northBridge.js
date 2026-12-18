import { HALF, sin, cos, tint } from './draft.js'
import { arc } from './terminalCraft.js'
import { dark,blue,jade,bronze,brass,pearl,flame,coral,celadon,blueGlass,sides,sign,strip,garland,glow,opal,bulbs,prism } from './northCraft.js'

const wine=0x641b2b,ox=0x2e4e52,amber=0xffac43
const pi=Math.PI

function luggageGrille(d,x,i) {
  const col=[0xffbb68,0x713945,0xcb703e,0x8d4240,0xe9903f][i%5]
  d.panel(x,10.214,.915,1.754,2.436,tint(col,.81),'diffuser')
  for(const k of sides){
    d.block(x+k*.583,10.139,1.371,.041,2.553,.129,bronze,'metal')
    d.block(x,10.822+k*.574,1.318,1.714,.067,.122,blue,'metal')
    d.panel(x+k*.597,10.224,1.026,.51,.973,wine,'metal')
    for(let h=0;h<3;h++)d.block(x+k*.568,10.359+h*.303,1.053,.469,.041,.163,brass,'metal')
  }
  d.block(x,10.166,1.249,.089,2.536,.241,blue,'metal')
  d.block(x-.879,9.964,1.313,.214,2.827,.318,blue,'metal')
  d.block(x-.879,10.129,1.489,.059,2.677,.138,brass,'metal')
  for(const k of [-1,0,1]){
    const u=x+.489*k
    d.rod([u,10.889,1.328],[u+.408,12.498,1.328],.026,bronze,'metal',4)
  }
}
function shuttleBadge(d,x,y,z,s) {
  // Seen end-on down the full avenue. A shallow embossing was closer
  // than the depth buffer can resolve at the far end of the street.
  d.block(x,y-s*.327,z-.032,s,.654*s,.149,brass,'metal',.041)
  d.panel(x,y-s*.289,z+.076,.926*s,.581*s,pearl,'diffuser')
  for(const j of sides){
    strip(d,[x,y-.063*s,z+.114],[x+j*.442*s,y+.236*s,z+.114],wine,s*.028)
    strip(d,[x,y+.016*s,z+.088],[x+j*.451*s,y-.271*s,z+.088],wine,s*.022)
    // An embossed wax seal bridges the two envelope folds.
    strip(d,[x+j*.069*s,y-.084*s,z+.129],[x+j*.141*s,y-.244*s,z+.131],wine,s*.031)
  }
  d.rod([x,y,z+.081],[x,y,z+.174],.128*s,wine,'metal',16,.111*s,true)
  d.rod([x,y,z+.153],[x,y,z+.202],.089*s,bronze,'metal',16,.089*s,true)
  prism(d,x,y,z+.229,s*.046,s*.071,brass,celadon)
}
function underbelly(ctx,d,h,wide) {
  d.block(0,h-.376,0,22.212,.394,wide*2,blue,'metal')
  for(let k=-5;k<=5;k++){
    const x=k*1.882
    d.block(x,h-.573,0,.198,.241,wide*2.13,jade,'metal')
    d.block(x,h-.601,0,.086,.033,wide*2.13-.062,brass,'metal')
    for(const j of sides)strip(d,[x,h-.437,j*wide*.87],[x+1.825,h-.437,-j*wide*.87],bronze,.045)
  }
  for(const k of sides){
    d.block(0,h-.711,k*wide*.904,22.317,.425,.291,blue,'metal')
    d.block(0,h-.772,k*wide*.904,22.369,.088,.334,brass,'metal')
    for(const j of sides)d.block(10.689*k,h-1.681,.816*j,.737,1.388,.219,ox,'metal')
  }
  for(const k of [-1,0,1]) {
    const x=k*5.684
    d.column(x,h-.628,0,.521,.177,brass,'metal',.674,12)
    d.column(x,h-.781,0,.324,.178,pearl,'diffuser',.489,12)
    glow(ctx,d,x,h-.884,0,amber,5.188,8.941,1.626,.251)
  }
}

// The glazed gallery goes all the way from warehouse to warehouse.
// Leave the return faces at each corner open below for the mail bogie.
export function sortingGallery(ctx,d) {
  d.at(0,0,0,-HALF,()=>{
    const width=1.586
    underbelly(ctx,d,9.939,width)
    d.block(0,9.913,0,22.331,2.992,1.628,dark,'metal')
    d.block(0,9.916,0,22.362,.279,3.055,bronze,'metal')
    d.block(0,12.589,0,22.32,.483,3.337,blue,'metal',.081)
    for(const k of sides)strip(d,[11.188,12.962,k*width],[-11.188,12.962,k*width],brass,.087)
    // Curved ribs make a real silhouette in views from the airship too.
    const p=(u,a)=>[u,13.022+.997*sin(a),1.593*cos(a)]
    for(let n=0;n<10;n++){
      const a=n*pi/10,b=(n+1)*pi/10
      d.face([p(-11.27,a),p(11.27,a),p(11.27,b),p(-11.27,b)],ox,'metal')
    }
    for(let i=-5;i<=5;i++){
      const x=i*1.969
      d.at(x,0,0,-HALF,()=>arc(d,0,13.022,0,1.593,.997,.074,bronze,'metal',10))
    }
    for(const k of sides)d.at(0,0,0,k>0?0:pi,()=>{
      for(let i=0;i<12;i++)luggageGrille(d,(i-5.5)*1.819,i)
      d.block(0,12.837,1.68,22.136,.073,.181,amber,'diffuser')
      for(const j of sides){
        const x=j*9.818
        d.block(x,9.478,1.534,.731,4.163,.599,blue,'metal',.092)
        d.block(x,9.879,1.831,.127,3.478,.149,celadon,'lamp')
        for(let i=0;i<4;i++){
          const u=j*(9.822-i*.294)
          d.block(u,13.177,1.469,.214,1.862-i*.414,.374,bronze,'metal')
          d.panel(u,13.193,1.666,.067,1.797-i*.414,amber,'lamp')
        }
        // Along the two facades, elbows below the roofline support the arch.
        strip(d,[j*10.861,5.917,1.338],[j*9.579,9.247,1.338],ox,.139)
        strip(d,[j*10.087,6.931,1.341],[j*10.911,9.072,1.341],brass,.107)
        d.block(j*10.804,5.56,1.34,.721,.603,.781,bronze,'metal')
        opal(ctx,d,j*5.247,7.395,1.691,1.295,.286,pearl,.98)
        strip(d,[j*5.247,8.087,1.691],[j*5.247,9.48,1.691],bronze,.061)
        for(let i=0;i<5;i++){
          const p=[j*4.815,8.247+i*.244,1.573],q=[j*(6.492+.928*i),9.003+i*.128,1.577]
          strip(d,p,q,bronze,.066)
          strip(d,[p[0],p[1]+.055,p[2]+.067],[q[0],q[1]+.046,q[2]+.057],celadon,.026,true)
        }
      }
      sign(d,k>0?'NORTH QUAY':'GRAND CENTRAL',0,7.964,1.798,9.931,1.671,wine)
      d.block(0,7.788,1.811,10.131,.174,.222,bronze,'metal')
      bulbs(d,0,7.881,1.937,9.886,31,pearl,.059)
      for(let n=-5;n<=5;n++){
        const h=3.386-.211*Math.abs(n)
        d.block(n*.488,10.016,1.679,.411,h,.268,ox,'metal')
        d.block(n*.488,10.073,1.829,.092,h-.092,.054,n%2?amber:celadon,'diffuser')
      }
      for(const j of sides){
        for(let n=0;n<4;n++){
          const v=10.204+n*.498
          const u=j*(3.469+.782*n)
          const a=[j*1.693,v,1.964],b=[u,v+.317,1.688],c=[u+j*.627,v+.741,1.681],e=[j*1.693,v+.446,1.906]
          const face=[a,b,c,e]
          d.face(j>0?face:face.reverse(),n%2?blueGlass:celadon,'diffuser')
          strip(d,b,c,brass,.047)
          strip(d,c,e,brass,.067)
        }
      }
      shuttleBadge(d,0,11.341,2.014,3.701)
      glow(ctx,d,0,11.65,2.231,amber,7.904,9.1,1.67,.243)
    })
  })
  ctx.nav.air(...d.world(0,9.036,0),4.011,5.017,22.458)
  ctx.nav.air(...d.world(0,7.792,0),4.178,1.311,10.287)
}

// A shallow half-arch springs from the low service wing of the glasshouse
// west of Grand Central. It meets the existing brass belt at each end.
export function luggageArch(ctx,d) {
  d.at(0,0,0,HALF,()=>{
    // Each rib has a real return and a short perforated gallery below
    // the lettering so the arch reads from a taxi passing underneath.
    function rib(u,z,h){
      return [u,5.771+h*Math.sqrt(1-(u/11.168)**2),z]
    }
    for(let i=-11;i<11;i++){
      const a=i*.943,b=a+.943
      const p=(t,h)=>rib(a+.943*t,.775,h)
      const q=(t,h)=>rib(a+.943*t,-.775,h)
      const h=3.754
      // One flanged cross tie between the two return webs.
      d.rod(rib(a,-.854,h),rib(a,.854,h),.079,brass,'metal',6)
      d.rod(rib(a,-.84,2.664),rib(a,.84,2.664),.042,bronze,'metal',6)
      if(i%2===0){
        d.rod(p(0,2.712),q(1,2.712),.044,ox,'metal',5)
        d.rod(q(0,2.794),p(1,2.794),.044,ox,'metal',5)
      }
      if(a> -6.1&&b<6.1) {
        d.face([q(.066,h),p(.066,h),p(.934,h),q(.934,h)],jade,'metal')
        d.face([q(.066,3.571),q(.934,3.571),p(.934,3.571),p(.066,3.571)],blue,'metal')
        for(let n=-2;n<=2;n++)
          d.rod(rib(a+.194,n*.262,3.516),rib(a+.75,n*.262,3.516),.028,n===0?pearl:bronze,n===0?'diffuser':'metal',4)
      }
    }
    for(const j of sides){
      const z=j*.826
      for(const [h,r,col,m] of [[2.643,.138,ox,'metal'],[2.942,.057,pearl,'diffuser'],[3.794,.191,jade,'metal']])
        arc(d,0,5.771,z,11.168,h,r,col,m,35)
      for(let i=-11;i<=11;i++){
        const u=i*.936,t=Math.sqrt(1-(u/11.168)**2)
        strip(d,[u,5.789+2.629*t,z],[u,5.788+3.811*t,z],brass,.047)
        if(i===11)continue
        const v=u+.92
        strip(d,[u,5.77+3.774*t,z],[v,5.771+2.684*Math.sqrt(1-(v/11.168)**2),z],bronze,.039)
        if(i%3===0){
          const y=5.786+3.282*t
          d.rod([u,y,z],[u,y,z+j*.169],.112,brass,'metal',8,.074,true)
          d.ball(u,y,z+j*.169,.053,.053,.053,pearl,'diffuser',6)
        }
      }
      d.at(0,0,z,j>0?0:pi,()=>{
        sign(d,j>0?'NIGHT MAIL':'NORTH QUAY',0,8.163,.31,8.813,1.623,jade)
        for(const x of [-4.211,-2.44,0,2.44,4.211]){
          d.block(x,8.26,.13,.126,1.387,.366,bronze,'metal')
          d.rod([x,8.345,.293],[x,7.941,-.163],.053,brass)
        }
        bulbs(d,0,9.687,.399,8.443,29,pearl,.044)
        for(const k of sides){
          prism(d,k*5.573,8.513,.161,.466,.736,brass,celadon)
          d.column(k*7.214,6.581,0,.034,1.384,bronze,'metal',.044,6)
          opal(ctx,d,k*7.214,6.021,0,.841,.205,pearl,1)
        }
      })
    }
  })
  ctx.nav.air(...d.world(0,6.472,0),2.061,2.856,20.43)
}

export function gantry(ctx,d) {
  d.at(0,0,0,HALF,()=>{
    underbelly(ctx,d,11.719,1.165)
    for(const j of sides){
      const z=j*1.043
      d.block(0,13.886,z,22.513,.319,.314,blue,'metal')
      d.block(0,13.894,z+.177*j,22.498,.091,.053,coral,'lamp')
      d.block(0,11.743,z,22.496,.138,.336,bronze,'metal')
      garland(d,[-10.972,16.358,z],[10.972,16.358,z],1.74,.092,blue)
      for(let k=-5;k<=5;k++){
        const u=k*1.984
        strip(d,[u,11.786,z],[u,14.031,z],blue,.13)
        if(k<5){
          strip(d,[u,11.804,z],[u+1.984,13.902,z],bronze,.08)
          strip(d,[u,13.911,z+.073*j],[u+1.984,11.814,z+.073*j],bronze,.08)
        }
        strip(d,[u,14.135,z],[u,14.624+1.74*(u/10.972)**2,z],blue,.046)
      }
      d.at(0,0,z,j>0?0:pi,()=>{
        sign(d,j>0?'PARCEL EXPRESS':'NIGHT MAIL',0,11.719,.295,12.362,2.316,wine)
        for(const k of sides){
          const u=7.748*k
          d.block(u,11.091,.226,.276,3.215,.531,blue,'metal')
          opal(ctx,d,u,12.923,.461,1.761,.296,coral,.61)
          strip(d,[k*5.984,9.617,.177],[k*5.984,11.964,.177],bronze,.098)
        }
        d.block(0,9.324,.21,15.192,.587,.422,blue,'metal')
        d.block(0,9.518,.477,15.084,.09,.061,flame,'lamp')
        for(let i=-4;i<=4;i++)prism(d,i*1.635,9.61,.517,.347,.348,bronze,pearl)
      })
    }
  })
  ctx.nav.air(...d.world(0,9.268,0),3.613,5.264,22.478)
}
