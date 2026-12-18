import * as THREE from 'three'
import { TAU, cos, sin } from './draft.js'
import { arc } from './terminalCraft.js'
import { dark,blue,bronze,brass,pearl,celadon,sides,strip,glow,opal,bulbs,prism } from './northCraft.js'
import { exchangeLettering,exchangeCounters } from './northBank.js'

const patina=0x296962,ivory=0xfdd089,copper=0xb05e30,burgundy=0x551b32
const pi=Math.PI

// Made-up local quotations etched in five-point lamps. Moving the four
// UVs on the tape leaves the type, cabinet and lighting in one draw each.
function ticker(ctx,d) {
  const sheet=typeof document==='undefined'?null:document.createElement('canvas')
  let map=null
  if(sheet){
    sheet.width=2048;sheet.height=256
    const g=sheet.getContext('2d')
    g.fillStyle='#090922'
    g.fillRect(0,0,2048,96)
    for(const [i,name] of ['CENTRAL  85⅛','WIRE  38½','ORCHID  42¼','LARK  77','ATLAS  93¾','ROYAL  25'].entries()){
      const u=i*2048/6,high=i!==2&&i!==4
      g.font='bold 44px "Courier New",monospace'
      g.fillStyle=high?'#80f7bb':'#ff6657'
      g.fillText(high?'▲':'▼',u+5,64)
      g.fillStyle='#ffe8a7'
      g.fillText(name,u+45,64,269)
      g.fillRect(u+321,46,6,6)
    }
    g.fillStyle='#170f28a3'
    for(let i=0;i<2048;i+=4)g.fillRect(i,0,1,96)
    for(let i=0;i<96;i+=4)g.fillRect(0,i,2048,1)
    exchangeLettering(g)
    map=new THREE.CanvasTexture(sheet)
    map.wrapS=THREE.RepeatWrapping
    map.colorSpace=THREE.SRGBColorSpace
    map.anisotropy=4
  }
  d.materials.quotation=ctx.ink(0xffffff,{map,vertexColors:true,emissive:1.39,lit:.093})
  d.block(0,4.566,.742,20.113,1.026,1.309,dark,'metal',.143)
  d.panel(0,4.698,1.411,19.674,.827,0xffffff,'quotation',[[0,.632],[1.109,.632],[1.109,.993],[0,.993]])
  exchangeCounters(d)
  for(const v of [4.58,5.546])d.block(0,v,.769,20.229,.126,1.459,brass,'metal',.129)
  bulbs(d,0,4.611,1.512,19.609,48,pearl,.044)
  return group=>{
    const uv=group.getObjectByName(group.name+' • quotation').geometry.attributes.uv
    ctx.updates.push((dt,t)=>{
      const p=ctx.camera.position
      if(!group.visible||Math.abs(p.x+120)>89||p.z> -93)return
      const u=t*.071%1
      uv.setX(0,u);uv.setX(1,1.109+u);uv.setX(2,1.109+u);uv.setX(3,u);uv.needsUpdate=true
    })
  }
}

// An upright beaten bronze carried in horizontal courses. Each change in
// the width of the robe has a separate return on the copper fold.
function statue(d) {
  const rows=[
    [8.673,2.672,.862,.738],[9.302,2.228,.917,.761],
    [10.817,1.411,1.029,.655],[12.326,1.016,1.138,.561],
    [13.251,1.17,1.241,.573],[13.793,.746,1.266,.478],
    [14.758,1.192,1.163,.774],[15.376,1.427,1.141,.646],
    [15.673,1.056,1.091,.537],[15.88,.402,1.164,.362],
    [16.397,.351,1.266,.348]
  ]
  const section=([y,w,z,r],u)=>{
    const a=(u-9)*pi/18,t=u%2?.803:1
    return [w*sin(a),y,z+r*t*cos(a)]
  }
  for(let i=1;i<rows.length;i++)for(let n=0;n<18;n++){
    const a=section(rows[i-1],n),b=section(rows[i-1],n+1)
    const c=section(rows[i],n+1),e=section(rows[i],n)
    const col=i>8?copper:n%2?0xb07542:0xe7ab71
    d.face([a,b,c,e],col,'metal')
    if(n%2===0)strip(d,a,e,n%4?brass:ivory,.027,i<=3&&n%4===0)
  }
  for(const k of sides){
    // A long sleeve falls back from the raised wrist.
    const elbow=[k*2.79,15.96,1.513],hand=[k*3.759,17.091,1.821]
    d.rod([k*1.196,15.231,1.185],elbow,.419,copper,'metal',9,.327)
    d.rod(elbow,hand,.301,brass,'metal',9,.148)
    d.ball(...elbow,.324,.321,.321,bronze,'metal',8)
    d.ball(...hand,.223,.318,.162,ivory,'metal',8)
    for(let n=0;n<4;n++){
      const x=k*(1.29+n*.217)
      const a=[x,15.36+n*.106,1.471],b=[x+k*.396,15.521+n*.108,1.358],c=[x,11.263+n*.902,1.398]
      d.face(k>0?[a,c,b]:[a,b,c],n%2?bronze:patina,'metal')
      strip(d,a,c,brass,.036)
    }
    d.chain([[k*1.072,15.496,1.773],[k*.568,14.721,1.924],[0,14.356,2.02]],.067,brass,'metal',6)
    for(let n=0;n<4;n++){
      const x=k*(.421+.16*n)
      strip(d,[x,17.219,1.544],[x*1.394,15.82-n*.116,1.521],copper,.141)
    }
  }
  d.ball(0,16.654,1.401,.653,.864,.594,bronze,'metal',14)
  d.ball(0,16.851,1.121,.837,.963,.676,patina,'metal',12)
  for(const k of sides) {
    // The blindfold of Justice is a folded strip with two glowing edges.
    const a=[0,16.626,2.033],b=[k*.429,16.711,1.947],c=[k*.715,16.793,1.634]
    d.chain([a,b,c],.126,dark,'metal',6)
    for(const off of [-.127,.113])
      d.chain([a,b,c].map(([x,y,z])=>[x,y+off,z+.034]),.029,brass,'metal',4)
  }
  d.rod([0,16.342,1.972],[0,16.587,1.992],.098,copper,'metal',5,.043,true)
  d.rod([-.132,16.201,1.891],[.132,16.201,1.891],.049,burgundy,'metal',5)
  prism(d,0,14.354,2.027,.273,.41,brass,celadon)
  prism(d,0,13.721,1.827,.826,.189,brass,ivory)
  d.block(0,8.403,.736,6.499,.344,2.113,blue,'metal',.136)
  d.block(0,8.701,.737,5.913,.133,2.149,brass,'metal',.091)
}

function beam(ctx,d) {
  for(const j of sides){
    const x=j*6.166
    const tip=[x,17.874,1.802],hand=[j*3.77,17.146,1.801]
    strip(d,hand,tip,brass,.116)
    strip(d,[j*3.588,17.089,1.749],[j*7.056,17.561,1.703],bronze,.093)
    d.ball(...tip,.217,.216,.214,pearl,'diffuser',8)
    for(const k of [-1,0,1]) {
      const u=x+k*1.671
      strip(d,tip,[u,12.915,1.786],brass,.037)
      d.ball(u,12.963,1.786,.106,.115,.092,pearl,'diffuser',7)
    }
    d.column(x,12.094,1.791,.217,.857,ivory,'diffuser',1.797,20)
    d.column(x,12.946,1.792,1.847,.175,brass,'metal',1.781,20)
    d.column(x,12.004,1.789,.356,.178,brass,'metal',.64,10)
    for(let n=0;n<9;n++){
      const a=n*pi/8
      strip(d,[x+.217*cos(a),12.141,1.796+.217*sin(a)],
        [x+1.807*cos(a),12.948,1.795+1.807*sin(a)],bronze,.046)
    }
    prism(d,x,11.721,1.842,.171,.326,brass,celadon)
    glow(ctx,d,x,13.16,2.248,0xffbc61,7.933,10.38,2.219,.244)
  }
  glow(ctx,d,0,15.77,3.103,0xffb74f,7.172,10.72,2.173,.149)
  glow(ctx,d,0,10.921,2.919,0x55b3af,5.991,9.26,1.557,.183)
}
export function exchange(ctx,d) {
  for(let n=-8;n<=8;n++){
    const x=n*.997,y=21.844-Math.abs(n)*.338
    d.block(x,8.387,.36,.918,y-8.387,.653,n%2?patina:blue,'metal',.056)
    d.block(x,y,.336,.937,.206,.819,bronze,'metal')
    d.panel(x,8.638,.704,.064,y-9.076,n%2?celadon:ivory,'diffuser')
  }
  for(let k=0;k<3;k++)arc(d,0,16.633,.809,1.468+.321*k,1.486+.321*k,.069,k%2?brass:pearl,k%2?'metal':'lamp',32,0,TAU)
  for(let n=-10;n<=10;n++){
    const a=n*.1414
    strip(d,[2.183*sin(a),16.633+2.184*cos(a),.793],
      [3.469*sin(a),16.633+(n%2?3.744:4.431)*cos(a),.79],n%2?brass:ivory,.08,n%2===0)
  }
  statue(d)
  beam(ctx,d)
  for(const j of sides){
    const x=j*9.56
    for(const y of [9.869,14.719]){
      d.block(x,y,.407,1.467,4.644,.769,blue,'metal',.081)
      opal(ctx,d,x,y+2.358,.871,3.844,.233,celadon,0)
    }
    for(const k of [0,1,2]){
      const u=j*(1.992+3.983*k)
      for(const a of sides)d.block(u+a*.224,.816,.519,.037,3.734,.069,brass,'metal')
      prism(d,u,2.694,.603,.194,.61,brass,celadon)
      d.block(u,.507,.464,.739,.137,.261,bronze,'metal')
    }
    for(const n of [1,2]){
      const u=j*3.983*n
      d.block(u,1.064,.128,2.681,.186,.899,bronze,'metal',.06)
      d.block(u,1.227,.096,2.583,.047,.973,brass,'metal')
      glow(ctx,d,u,2.167,.627,0xfeb34c,4.849,7.21,1.369,.21)
    }
  }
  ctx.nav.air(-120,8.427,-177.647,20.919,12.154,2.242)
  for(const j of sides)ctx.nav.air(-120+j*6.166,12.131,-176.536,3.679,1.337,2.643)
  return ticker(ctx,d)
}
