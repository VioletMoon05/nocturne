import { TAU,sin,cos,tint } from './draft.js'
import { brass,bright,copper,cream,ink,iron,ice,sides,lozenge,arc } from './terminalCraft.js'
import { wheel,hoop } from './movement.js'

const crimson=0xaa2d33,coral=0xff663d,aqua=0x58bed5
const pitch=3.017
function bell(d) {
  // The lobed mouth and inner flare are separate surfaces. All the
  // folds meet the same rim, so the underside also reads from the kerb.
  const rows=[[0,.194],[.52,.243],[.865,.326],[1.277,.553],[1.612,.85],[1.815,1.293],[1.883,1.473]]
  const n=32
  const at=(i,k,lip=0)=>{
    const a=TAU*i/n,[t,r]=rows[k],m=r*(i%2?.984:1.022)+lip
    const u=m*cos(a),v=m*sin(a)
    return [.774*t+.501*u-.384*v,.444*t+.896*v,.454*t-.866*u-.222*v]
  }
  for(let k=0;k<rows.length-1;k++)for(let i=0;i<n;i++){
    const outer=[at(i,k),at(i+1,k),at(i+1,k+1),at(i,k+1)]
    d.face(outer,(i+k)%2?brass:0xc17437,'metal')
    const inner=[at(i,k,-.041),at(i,k+1,-.041),at(i+1,k+1,-.041),at(i+1,k,-.041)]
    d.face(inner,tint(i%2?0xffb353:0xf17934,.43+.095*k),k>3?'diffuser':'metal')
    if(i%4===0)d.rod(at(i,k),at(i,k+1),.032,copper)
    if(k===rows.length-2)d.rod(at(i,k+1),at(i+1,k+1),.054,bright,'metal',7)
  }
}
function horn(ctx,d) {
  d.at(-7.553,5.18,.251,0,()=>{
    d.block(0,0,.419,8.539,.727,1.033,ink,'metal',.116)
    wheel(d,-.827,.893,.878,1.677,1.064,ink,'metal',44)
    for(let k=0;k<5;k++)hoop(d,-.827,.893,.915,1.617-.14*k,k===0?.059:.021,k===0?coral:brass,k===0?'lamp':'metal',44)
    wheel(d,-.827,.893,.924,.828,.085,crimson,'metal',28)
    wheel(d,-.827,.893,.951,.442,.088,bright,'diffuser',24)
    wheel(d,-.827,.893,1.067,.119,.142,brass,'metal',16)
    for(const j of sides)for(let i=0;i<5;i++){
      const y=.512-.214*i,z=1.037+.062*i
      const a=[j*1.337,y,z],b=[j*(4.182-i*.312),y,z],c=[b[0]+j*.226,y+.121,z]
      d.face(j>0?[a,b,c,[a[0],c[1],z]]:[[a[0],c[1],z],c,b,a],i%2?coral:bright,i===1?'lamp':'diffuser')
      d.rod([b[0],b[1],z],[b[0],b[1],.159],.067,copper)
    }
    const points=[[-.375,.447,1.116],[.063,.094,1.33],[.566,.113,1.499],[.771,.387,1.627],[.925,.706,1.723],[1.156,.959,1.867]]
    for(let i=1;i<points.length;i++){
      d.rod(points[i-1],points[i],.115+.014*i,brass,'metal',12,.128+.014*i)
      d.ball(...points[i],.128+.014*i,.132+.014*i,.128+.014*i,brass,'metal',10)
    }
    d.at(...points.at(-1),0,()=>bell(d))
    ctx.glow(...d.world(2.536,1.803,3.314),0xff9141,3.596,.193,'railway')
    for(const j of sides)d.rod([j*4.118,.086,.891],[j*4.118,.871,.232],.067,brass)
  })
}
function recordWindow(ctx,d,x,side){
  const z=.278
  // Narrow returned edges following the existing frames leave the
  // recesses, display objects and shop name unobstructed.
  d.at(x,0,z,0,()=>{
    d.block(0,.16,.021,2.667,.217,.087,iron,'metal',.013)
    d.panel(0,.231,.079,2.583,.039,brass,'metal')
    for(let i=-4;i<=4;i++){
      const u=.249*i
      d.panel(u,.303,.077,.084,.025,i%2?brass:copper,'metal')
    }
    for(const j of sides)d.block(j*1.302,.383,.055,.074,2.687,.091,copper,'metal')
    arc(d,0,3.031,.117,1.302,1.148,.047,brass,'metal',24)
    for(let i=0;i<=8;i++){
      const a=i*Math.PI/8
      const v=cos(a),h=sin(a)
      d.rod([.426*v,3.029+.381*h,.124],[1.301*v,3.029+1.148*h,.124],.018,copper)
      lozenge(d,1.039*v,3.033+.876*h,.159,.061,.078,i%2?brass:aqua,i%2?'metal':'diffuser')
    }
    arc(d,0,3.031,.153,.432,.378,.027,side===2?coral:aqua,'diffuser',14)
    d.block(0,2.976,.217,2.641,.064,.064,brass,'metal')
    if(side===2)ctx.glow(...d.world(0,3.19,.295),0xff7d32,2.149,.159,'railway')
  })
}
function eaves(ctx,d) {
  // A stepped canopy of pink and ivory opal over the double doors,
  // with a punched bronze star under each lamp.
  d.block(0,3.717,1.423,6.684,.572,3.332,ink,'metal',.658)
  for(const [y,w,l,c] of [[3.626,6.782,3.439,brass],[4.246,6.976,3.638,copper],[4.421,6.773,3.537,brass]]) {
    d.block(0,y,1.414,w,.094,l,c,'metal',.648)
    d.block(0,y+.076,1.413,w-.141,.057,l-.046,c===brass?cream:coral,'diffuser',.634)
  }
  for(let i=-4;i<=4;i++){
    const x=.65*i
    d.block(x,3.593,1.512,.055,.217,2.421,brass,'metal')
    for(let k=0;k<3;k++){
      d.column(x,3.551,.697+.782*k,.179,.149,copper,'metal',.213,8)
      d.column(x,3.521,.697+.782*k,.143,.068,cream,'diffuser',.148,8)
    }
  }
  for(let i=-13;i<=13;i++){
    const x=.192*i
    wheel(d,x,3.997,3.143,.075,.087,brass,'metal',8)
    d.ball(x,3.997,3.157,.046,.046,.051,0xffdb89,'lamp',6)
  }
  for(const j of sides) {
    const x=j*2.529
    d.rod([x,4.481,2.92],[x,6.398,.312],.054,copper)
    d.rod([x,4.481,2.92],[x,6.017,.261],.023,brass)
    d.block(j*2.862,4.316,.297,.122,2.34,.159,brass,'metal')
    d.panel(j*2.862,4.431,.433,.051,2.038,coral,'diffuser')
    for(let k=0;k<4;k++){
      const u=j*(2.008+.196*k)
      d.panel(u,1.107,.135,.122,1.018-.114*k,k%2?brass:copper,'metal')
      lozenge(d,u,1.074,.17,.066,.126,k%2?ice:cream,'diffuser')
    }
    d.block(j*1.492,.33,.367,.083,3.238,.071,brass,'metal')
    for(const y of [.362,2.083,2.842])d.block(j*1.483,y,.411,.141,.078,.067,copper,'metal')
    ctx.glow(...d.world(j*2.204,3.453,2.745),0xffb455,3.01,.211,'railway')
  }
}
export function records(ctx,d) {
  horn(ctx,d)
  eaves(ctx,d)
  for(let i=1;i<=3;i++)recordWindow(ctx,d,-(i+.5)*pitch,i)
  for(const j of sides){
    d.block(j*7.557,4.176,.617,8.904,.146,1.277,iron,'metal',.062)
    d.panel(j*7.557,4.208,1.281,8.674,.059,j===1?cream:coral,'lamp')
    d.block(j*7.537,6.213,.377,9.019,.114,.48,copper,'metal',.072)
    for(let i=0;i<4;i++){
      const u=j*(i+1)*pitch
      d.block(u,4.192,.346,.226,2.045,.229,brass,'metal',.063)
      d.panel(u,4.393,.479,.067,1.824,cream,'diffuser')
    }
  }
  for(let i=-12;i<=12;i++){
    const x=7.593+.336*i,h=.182+.347*(1+cos(i*.863))+.56*(.5+.5*cos(i*1.456))
    const v=5.326-h*.5
    d.block(x,v,.231,.173,h,.131,ink,'metal')
    d.panel(x,v+.056,.313,.104,h-.098,i%2?bright:coral,'diffuser')
  }
  for(let i=-6;i<=6;i++){
    const x=.444*i,h=.231+.47*(1-Math.abs(i*.166))
    d.block(x,5.856,.284,.226,h,.178,ink,'metal')
    d.panel(x,5.881,.391,.107,h-.064,i%2?brass:cream,'diffuser')
  }
  ctx.nav.air(...d.world(0,3.529,1.493),3.583,1.031,6.996)
  ctx.nav.air(...d.world(-6.573,4.179,1.503),3.891,4.249,6.787)
}
