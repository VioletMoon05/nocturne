import { HALF, TAU, sin,cos,tint } from './draft.js'
import { hoop,wheel } from './movement.js'
import { arc } from './terminalCraft.js'
import { dark,blue,jade,bronze,brass,pearl,flame,coral,celadon,sides,sign,poster,strip,garland,glow,opal,bulbs,prism } from './northCraft.js'

const signal=0xf1a555,oxblood=0x632033

// The exchange badge is a half globe, not a painted disc. Ribs run on the
// same ellipsoid as the blown turquoise tiles. A copper lightning flash
// crosses in front of the equator and returns to the rooftop arrestor.
function globe(ctx,d) {
  const r=3.174,N=24,M=12
  const at=(u,v,z=0)=>[r*cos(v)*sin(u),r*sin(v),(.982+z)*cos(u)*cos(v)]
  for(let j=0;j<M;j++){
    const v=-HALF+Math.PI*j/M,w=v+Math.PI/M
    for(let i=0;i<N;i++){
      const u=-HALF+Math.PI*i/N,p=u+Math.PI/N
      const c=[0x138e9e,0x1ea9c6,0x157f9d,0x54cfca][(i+Math.floor(j/2))%4]
      const a=at(u,v),b=at(p,v),e=at(p,w),f=at(u,w)
      const shade=tint(c,.42+.43*cos(v+.4)*cos(u-.34))
      if(j>0)d.face([a,b,e],shade,'diffuser')
      if(j<M-1)d.face([a,e,f],shade,'diffuser')
    }
  }
  for(let j=1;j<6;j++) {
    const v=-HALF+Math.PI*j/6
    const line=Array.from({length:25},(_,k)=>-HALF+Math.PI*k/24)
    d.chain(line.map(u=>at(u,v,.04)),.061,bronze,'metal',5)
    const x=r*sin(v),z=1.034*cos(v)
    d.at(0,0,0,Math.atan2(-z,x),()=>
      arc(d,0,0,0,Math.hypot(x,z),r,.06,brass,'metal',24,-HALF,Math.PI))
  }
  for(const [a,color,rim,surface] of [[3.27,brass,.142,'metal'],[3.443,pearl,.058,'lamp'],[3.64,flame,.096,'diffuser']])
    arc(d,0,0,.063,a,a,rim,color,surface,52,0,TAU)
  wheel(d,0,0,-.094,3.819,.296,oxblood,'metal',44)
  hoop(d,0,0,-.062,3.805,.069,signal,'metal',48)
  for(let k=0;k<44;k++){
    const a=TAU*k/44
    d.rod([3.594*cos(a),3.594*sin(a),.033],[3.799*cos(a),3.799*sin(a),.033],.043,brass,'metal',4,.058)
  }
  const bolt=[[1.604,3.11],[-1.707,-.547],[-.43,-.32],[-1.424,-3.012],[1.813,.748],[.263,.468]]
  for(const [z,scale,c,m] of [[1.134,1.135,dark,'metal'],[1.199,1.035,flame,'diffuser'],[1.243,.89,pearl,'lamp']]){
    const q=bolt.map(([x,y])=>[x*scale,y*scale,z-.41*(Math.abs(y)>2)])
    for(const [a,b,h] of [[0,1,5],[3,4,2],[2,4,5],[5,1,2]]){
      const p=[q[a],q[b],q[h]]
      const det=(p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[2][0]-p[0][0])*(p[1][1]-p[0][1])
      d.face(det>0?p:p.reverse(),c,m)
    }
    if(m==='metal')d.chain([...q,q[0]],.078,brass,'metal',6)
  }
  glow(ctx,d,.28,0,1.388,celadon,12,10,2.14,.32)
}

function wings(d) {
  for(const j of sides)for(let k=0;k<6;k++){
    const a=3.17-.116*k,b=8.386-.522*k,y=13.612-.684*k,h=18.481-1.041*k
    const A=[j*a,y,.685],B=[j*b,h,.48],C=[j*(b-.111),h-.797,.591],D=[j*a,y-.807,.674]
    const edge=[j*(a-.048),y-.457,.904],tip=[j*(b-.185),h-.316,.814]
    d.face(j<0?[A,B,tip,edge]:[edge,tip,B,A],k<2?pearl:k%2?signal:coral,'diffuser')
    d.face(j<0?[edge,tip,C,D]:[D,C,tip,edge],k%2?bronze:brass,'metal')
    strip(d,A,B,brass,.087)
    strip(d,C,D,k%2?flame:pearl,.042,true)
    strip(d,B,C,bronze,.07)
    strip(d,tip,edge,bronze,.054)
  }
}

// Folded, opal-filled neon channels rather than another raised type board.
function tubes(d,inscription,x,y,z,s,c) {
  const run={
    W:[[-.41,.386,-.238,-.407,0,.083,.239,-.407,.41,.386]],
    I:[[-.25,.386,.25,.386],[0,.386,0,-.386],[-.24,-.386,.24,-.386]],
    R:[[-.29,-.386,-.29,.386,.128,.386,.287,.231,.287,.079,.143,-.032,-.244,-.032],[0,-.032,.321,-.395]],
    E:[[-.289,.386,-.289,-.386,.3,-.386],[-.289,.386,.3,.386],[-.289,.01,.184,.01]],
    P:[[-.29,-.386,-.29,.386,.126,.386,.287,.235,.287,.079,.159,-.035,-.238,-.035]],
    O:[[-.16,.386,.16,.386,.311,.256,.311,-.24,.16,-.386,-.16,-.386,-.311,-.24,-.311,.256,-.16,.386]],
    S:[[.311,.242,.175,.386,-.165,.386,-.311,.262,-.311,.12,.311,-.13,.311,-.243,.175,-.386,-.173,-.386,-.311,-.22]],
    T:[[-.338,.386,.338,.386],[0,.386,0,-.386]]
  }
  for(const [index,l] of [...inscription].entries()){
    for(const shape of run[l]){
      const points=[]
      for(let i=0;i<shape.length;i+=2)points.push([x+s*shape[i],y+s*(shape[i+1]-index*1.145),z])
      d.chain(points,.072*s,bronze,'metal',6)
      d.chain(points.map(([u,v,w])=>[u,v,w+.061*s]),.042*s,c,'lamp',6)
    }
  }
}

function signs(ctx,d) {
  for(const j of sides){
    const col=j>0?celadon:flame,text=j>0?'POST':'WIRE',x=9.591*j
    d.block(x,7.918,.765,1.946,12.749,1.66,blue,'metal',.19)
    d.block(x,8.719,1.445,2.028,10.423,.738,j>0?jade:oxblood,'metal',.129)
    for(const k of sides)strip(d,[x+k*.886,8.842,1.819],[x+k*.886,19.02,1.819],col,.039,true)
    for(let n=0;n<3;n++){
      const v=8.496+n*.236
      d.block(x,v,1.827,1.676-n*.247,.092,.132,n===1?col:brass,n===1?'lamp':'metal')
    }
    for(const y of [9.742,18.116])prism(d,x,y,1.801,.382,.562,brass,pearl)
    tubes(d,text,x,16.777,1.841,1.664,tint(col,2.34))
    for(const y of [11.86,15.122])glow(ctx,d,x,y,2.073,col,5,0,1,.297)
    for(let i=0;i<3;i++){
      const u=x+.513*(i-1)
      d.block(u,19.057,.514,.396,2.34+(i%2)*1.611,1.202,blue,'metal')
      d.block(u,19.072,1.151,.112,2.054+(i%2)*1.597,.058,col,'diffuser')
    }
  }
}

function wireRoof(ctx,d) {
  d.block(0,19.616,-4.26,11.356,.596,7.831,blue,'metal')
  d.block(0,20.216,-4.126,9.363,.318,7.178,bronze,'metal')
  for(const j of sides){
    for(const k of sides)
      strip(d,[j*3.827,20.414,-3.882+2.81*k],[j*.478,33.917,-3.882+.49*k],blue,.131)
    strip(d,[j*3.79,20.441,-1.076],[j*.461,33.962,-3.398],celadon,.046,true)
  }
  for(let i=0;i<7;i++){
    const y=20.477+i*1.947,w=3.866-i*.49,v=-1.084-i*.331
    for(const j of sides)strip(d,[j*w,y,v],[j*(.49-w),y+1.947,v-.331],bronze,.073)
    d.block(0,y,v,w*2+.532,.171,.339,blue,'metal')
  }
  for(let k=0;k<3;k++){
    const y=28.296+k*1.738
    d.block(0,y,-2.819,9.578-k*1.96,.185,.421,blue,'metal')
    for(const j of sides)for(let n=0;n<3;n++){
      const x=j*(4.527-.981*k-.416*n)
      d.column(x,y+.16,-2.819,.131,.34,celadon,'diffuser',.107,6)
      if(n!==1)continue
      garland(d,[x,y+.405,-2.819],[j*10.238,21.282-k*.621,1.241],1.317,.032,dark)
    }
  }
  d.column(0,33.795,-3.882,.331,3.754,brass,'metal',.096,6)
  d.ball(0,37.589,-3.882,.283,.298,.283,flame,'lamp',7)
  glow(ctx,d,0,37.72,-3.872,flame,7.39,0,1,.48)
}

function counters(ctx,d) {
  // Recessed after-hours posting windows occupy the empty end bays of the
  // old civic steps. Everything below lintel height stays behind the curb.
  for(const j of sides){
    const u=j*7.96
    d.block(u,.621,.079,2.776,3.384,.386,jade,'metal',.045)
    for(let k=0;k<6;k++)for(let m=0;m<4;m++){
      const x=u-j*(.89-.58*m),y=1.053+k*.381
      d.block(x,y,.296,.546,.354,.093,(k+m)%4?blue:jade,'metal')
      d.panel(x,y+.238,.346,.427,.049,dark,'metal')
      d.panel(x,y+.064,.347,.143,.112,signal,'metal')
      d.rod([x+.149,y+.127,.342],[x+.149,y+.127,.383],.031,brass,'metal',5,.031,true)
    }
    d.block(u,.88,.316,2.604,.128,.21,brass,'metal')
    sign(d,j>0?'RECEIVING':'DISPATCH',u,3.43,.314,2.624,.51,dark)
    poster(d,j<0?'iota':'wired',u,4.072,.077,1.013)
    for(const k of sides)opal(ctx,d,u+k*1.027,4.815,.421,1.196,.119,coral,0)
    sign(d,j>0?'CABLES':'AIR MAIL',j*3.992,4.012,.135,2.913,.702,jade)
    for(let n=0;n<3;n++){
      const x=j*(2.463+n*.181)
      d.block(x,1.251,.116,.094,2.462,.19,bronze,'metal')
    }
  }
  d.block(0,4.989,1.284,11.771,.896,2.736,dark,'metal',.453)
  for(const y of [4.943,5.836])d.block(0,y,1.306,11.873,.095,2.849,brass,'metal',.44)
  for(const j of sides){
    d.block(j*3.72,5.392,2.684,2.828,.056,.091,celadon,'lamp')
    for(let k=0;k<4;k++){
      const x=j*(1.103+k*1.122)
      d.column(x,4.851,1.776,.334,.163,pearl,'diffuser',.516,10)
      strip(d,[x,5.917,2.469],[x,6.369,.251],bronze,.037)
    }
    glow(ctx,d,j*3.113,4.698,2.194,0xffae56,5.158,9.618,1.78,.218)
  }
  bulbs(d,0,5.716,2.658,10.524,34,pearl,.045)
  sign(d,'TELEGRAMS',0,4.739,2.75,4.548,.806,oxblood)
  for(const y of [6.198,7.988])d.block(0,y,.644,20.363,.066,.096,celadon,'lamp')
  for(const j of sides)for(let k=0;k<3;k++) {
    const x=(6.978+k*.734)*j
    prism(d,x,7.179,.414,.273,.487-k*.063,bronze,k===1?celadon:pearl)
  }
}

export function postOffice(ctx,d) {
  wireRoof(ctx,d)
  signs(ctx,d)
  for(let n=-8;n<=8;n++){
    const h=20.362-Math.abs(n)*.388
    d.block(n*.935,8.239,.167,.878,h-8.239,.432,n%3?jade:blue,'metal',.033)
    d.block(n*.935,h-.237,.394,.916,.177,.196,bronze,'metal')
    d.panel(n*.935,8.522,.401,.098,h-8.881,n%2?celadon:brass,n%2?'diffuser':'metal')
  }
  wings(d)
  d.at(0,12.91,1.173,0,()=>globe(ctx,d))
  sign(d,'WESTERN WIRE',0,17.38,.742,9.219,1.346,oxblood)
  for(const j of sides)glow(ctx,d,j*4.133,12.907,1.042,signal,8.433,9.42,1.543,.21)
  counters(ctx,d)
  ctx.nav.air(24,5,-177.51,11.82,1.046,2.792)
  ctx.nav.air(24,8.102,-177.609,20.86,11.081,2.513)
  ctx.nav.air(24,20.48,-182.868,8.314,11.216,6.294)
}
