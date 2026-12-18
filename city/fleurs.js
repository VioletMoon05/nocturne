import { Draft, TAU, sin, cos, tint } from './draft.js'
import { lamp } from './ornament.js'
import { pierSurfaces } from './riverMetal.js'
import { paint } from './lapidary.js'
import { sweep } from './quarterMould.js'
import { demoiselle, eastWing } from './fleursGlass.js'
import { cutFlowers, flowerSlips } from './fleursCut.js'
import { cornerReeds, pelmet, returns, northBlade } from './fleursLace.js'

const sea=0x186761,teal=0x16494c,night=0x091527,umber=0x45242a,
  brass=0xa56137,gold=0xf6ac58,cream=0xffe9b4,honey=0xffb65a,
  rose=0xf64767,wine=0x712137
const pair=[-1,1]

// The Fleurs cabinet has enough depth for a double row of neon. The
// darker return steps down to the stone and the slender tube sits in
// front of its copper backing. Dimensions here are in hundredths of 1 m.
const letters=[
 [[-26,0,-26,74,26,74],[-25,37,14,37]],
 [[-26,74,-26,0,26,0]],
 [[26,74,-26,74,-26,0,26,0],[-24,37,15,37]],
 [[-27,74,-27,23,-23,12,-15,4,-5,0,5,0,15,4,23,12,27,23,27,74]],
 [[-25,0,-25,74,8,74,19,70,25,62,25,51,20,42,8,37,-25,37],[1,37,27,0]],
 [[25,66,15,73,4,75,-9,75,-19,71,-25,62,-25,54,-19,45,-8,40,14,34,23,28,27,19,25,10,16,2,5,-1,-8,0,-19,4,-26,10]]
]
function inscription(d){
  for(const [j,glyph] of letters.entries()){
    const x=(j-2.5)*.857
    for(const stroke of glyph)for(const layer of [0,1]){
      const points=[],r=layer?.027:.069
      for(let i=0;i<stroke.length;i+=2)points.push([x+stroke[i]*.01,4.117+stroke[i+1]*.01,2.493+layer*.067])
      const c=layer?cream:brass,k=layer?'shade':'inlay'
      sweep(d,points,r,c,k)
      for(const point of [points[0],points.at(-1)]){
        d.ball(...point,r,r,r,c,k,5)
        if(layer)d.rod(point,[point[0],point[1],point[2]-.093],r*.853,brass,'brass',5)
      }
    }
  }
}

function tulip(d,x,y,z,r,red){
  const p=(a,w,h)=>[x+r*w*cos(a),y+r*h,z+r*w*sin(a)]
  const lip=red?0xff7c69:cream,root=red?0xb32946:0xf98835
  d.column(x,y-r*.423,z,r*.127,r*.461,brass,'brass',r*.369,7)
  for(let i=0;i<7;i++){
    const a=i*TAU/7
    const leaf=(j,k)=>{
      const w=[.231,.557,.603,.514,.387][j],twist=[.083,.317,.371,.187,.01][j]
      return p(a+k*twist,w*(k?.897:1),[0,.32,.744,1.037,1.338][j]+j*(i%3)*.023+j*.041*(1-Math.abs(k)))
    }
    for(const s of pair){
      const palette=[brass,root,lip,cream,lip]
      for(let j=0;j<4;j++){
        const l=palette[j],b=palette[j+1]
        paint(d,[leaf(j,0),leaf(j+1,0),leaf(j+1,s),leaf(j,s)],[l,b,tint(b,.53),tint(l,.381)],'shade')
      }
    }
    d.chain([leaf(0,0),leaf(1,0),leaf(2,0),leaf(3,0),leaf(4,0)],.012*r,gold,'brass',4)
  }
}

function marquee(ctx,d){
  // A copper-clad cove extends the two existing awnings, leaving the
  // original street sign and its illuminated doors in the reveal.
  const cut=.587
  d.block(0,3.717,1.267,6.016,.341,2.362,night,'shell',cut)
  d.block(0,3.666,1.239,5.872,.073,2.327,brass,'brass',cut)
  d.block(0,3.579,1.226,5.731,.102,2.257,umber,'shell',.496)
  d.block(0,3.478,1.172,5.726,.049,2.349,umber,'shell',.511)
  d.block(0,3.878,1.277,6.127,1.262,2.248,teal,'shell',.493)
  d.block(0,3.97,2.338,5.093,1.061,.191,night,'shell',.043)
  for(const [y,k] of [[3.822,false],[3.913,true],[5.056,false],[5.143,true]]){
    d.block(0,y,1.309,k?6.189:6.226,.049,k?2.314:2.361,k?honey:brass,k?'shade':'brass',.49)
  }
  inscription(d)
  for(let j=-6;j<=6;j++){
    const x=j*.397,y=3.513+.061*(j%2===0)
    d.block(x,3.45,1.231,.069,.141,2.103,brass,'brass')
    d.column(x,y-.143,2.14,.081,.084,cream,'shade',.106,9)
    for(const t of pair)d.rod([x,3.834,2.462],[x+t*.189,3.737,2.421],.012,gold,'inlay',4)
  }
  for(const s of pair){
    const center=[s*1.271,3.431,1.143]
    d.column(...center,.699,.166,brass,'brass',.766,24)
    d.column(center[0],3.349,center[2],.512,.099,cream,'shade',.669,24)
    d.column(center[0],3.268,center[2],.19,.094,sea,'shell',.437,18)
    d.column(center[0],3.238,center[2],.104,.061,brass,'brass',.227,15)
    d.ball(center[0],3.241,center[2],.082,.071,.082,honey,'shade',9)
    for(let i=0;i<9;i++){
      const a=i*TAU/9
      const p=(w,y)=>[center[0]+w*cos(a),y,center[2]+w*sin(a)]
      d.rod(p(.219,3.269),p(.542,3.349),.018,brass,'brass',5)
      d.rod(p(.542,3.349),p(.675,3.428),.018,brass,'brass',5)
    }
    lamp(ctx,...d.world(center[0],3.36,1.17),0xffb663,3.01,.211,3.871,1.17,'sconce')
    d.rod([s*2.756,2.853,.192],[s*2.756,3.56,1.837],.069,brass,'brass')
    d.column(s*2.72,3.767,2.187,.167,1.434,brass,'brass',.202,10)
    d.column(s*2.721,3.99,2.24,.173,1.021,rose,'shade',.189,10)
    tulip(d,s*2.701,5.216,2.12,.599,true)
  }
  ctx.glow(...d.world(0,4.432,2.631),0xffb161,4.874,.235,'plate')
}

function transom(ctx,d,s){
  // Four sills bend over the fabric and return to the original blind
  // balcony. The thin brass curl carries the damselfly's changing wing.
  for(const [y,w,c]of [[4.261,.096,brass],[4.415,.03,honey],[5.697,.088,brass],[5.811,.042,sea]]){
    d.block(s*7.534,y,.338,8.927,w,w>.05?.453:.469,c,c===brass?'brass':'shade',.132)
  }
  for(let j=0;j<8;j++){
    const x=s*(3.682+j*1.086)
    const p=(u,k)=>[x+.535*cos(u),4.511+.986*sin(u),.446+k]
    const center=[x,4.557,.651]
    for(let i=0;i<7;i++){
      const a=i*Math.PI/7,b=(i+1)*Math.PI/7
      const a0=p(a,.05),a1=p(a+.197,.151),a2=p(b,.05)
      paint(d,[center,a0,a1],[dark(i),dark(i),i%2?gold:sea],'inlay')
      paint(d,[center,a1,a2],[night,i%2?honey:teal,night],'shell')
      d.rod(center,a0,.022,brass,'brass',4)
    }
    d.ball(x,4.599,.657,.091,.106,.071,j%3?cream:rose,'shade',7)
  }
  for(let j=0;j<3;j++){
    const x=s*(4.513+j*2.997)
    const h=2.465+(j===1?.094:0)
    d.rod([x,3.684,.631],[x,h+.327,.839],.024,brass,'brass',5)
    d.column(x,h+.296,.829,.219,.059,brass,'brass',.089,9)
    d.column(x,h+.103,.829,.107,.209,cream,'shade',.199,9)
    d.column(x,h+.044,.829,.037,.076,honey,'inlay',.129,9)
    for(let k=0;k<6;k++){
      const a=k*TAU/6
      d.rod([x+.118*cos(a),h+.088,.829+.118*sin(a)],[x+.209*cos(a),h+.319,.829+.209*sin(a)],.014,brass,'brass',4)
    }
    lamp(ctx,...d.world(x,h+.177,.863),j?0xffbd79:0xffa16d,2.74,.243,3.478,1.325,'sconce')
  }
  const x=s*11.919
  d.block(x,4.137,.297,.397,2.921,.588,sea,'shell',.058)
  d.rod([x,4.148,.603],[x,7.444,1.442],.061,gold,'brass',7)
  tulip(d,x,7.193,1.401,.917,false)
  ctx.glow(...d.world(x,7.673,1.457),0xffb777,3.086,.413,'plate')
}
const dark=i=>i%2?wine:teal

export function buildFleurs(ctx){
  const m={...pierSurfaces(ctx),invoice:flowerSlips(ctx)}
  const make=(name,draw)=>{
    const d=new Draft(m,'Fleurs • '+name)
    d.at(-48,0,157,0,()=>draw(ctx,d))
    return d.finish(ctx.scene)
  }
  const lamp=make('Damselfly', (ctx,d)=>{
    demoiselle(ctx,d)
    eastWing(ctx,d)
    marquee(ctx,d)
    northBlade(d)
    for(const s of pair){
      transom(ctx,d,s)
      cornerReeds(d,s)
      pelmet(d,s)
      returns(d,s)
    }
  })
  const counter=make('Daily flowers',cutFlowers)
  // Keep the boom outside the opaque cornice on an upward jump. Only
  // the thin outer lip of the two fabric shades comes below three metres.
  ctx.nav.wall(-48,3.242,158.351,6.519,1.934,2.471)
  for(const side of pair){
    const x=-48+7.5*side
    ctx.nav.wall(x,2.827,159.035,8.478,.414,.143)
    ctx.nav.wall(x,3.187,158.51,8.478,.541,.931)
    ctx.nav.wall(x,3.681,157.599,8.478,.484,.927)
  }
  ctx.nav.air(-48,2.83,158.173,24.874,2.971,2.418)
  ctx.nav.air(-48,3.233,158.461,6.522,2.891,2.793)
  ctx.nav.air(-47.179,5.37,159.019,11.845,10.859,4.081)
  ctx.nav.air(-39.5,5.538,159.313,3.198,6.023,5.499)
  ctx.nav.air(-54.534,5.411,158.061,1.074,4.773,2.181)
  for(const side of pair)ctx.nav.air(-48+11.918*side,5.688,157.991,2.117,3.082,1.993)
  ctx.reflectionLimits.push({mesh:lamp,x:-48,z:157,range:63})
  ctx.reflectionLimits.push({mesh:counter,x:-48,z:157,range:32})
  ctx.updates.push(()=>{
    const p=ctx.camera.position,u=p.x+48,v=p.z-157
    lamp.visible=p.y<54&&v> -4.1&&u*u+v*v<139*139
    counter.visible=lamp.visible&&p.y<21&&u*u+v*v<43*43
  })
}
