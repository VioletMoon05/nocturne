import { frontGlass } from './shopGlass.js'
import { Draft, sin, cos, TAU } from './draft.js'
import { lamp } from './ornament.js'
import { label } from './finishes.js'
import { black, navy, slate, edge, paint, wash, frame, pier, sill, ironWindow } from './lapidary.js'
import { door } from './overture.js'

// At each side of the entrance the framing has thickness both inside and
// out. The glass panes are separate from the stone sills. Their leading
// leaves a broad, uninterrupted view into the room at eye height.
function sash(ctx,d,x,w,h,sillY,role,obstacle) {
  const motor=role==='showroom',barber=role==='barber'
  d.block(x,.015,12.926,w,sillY-.093,.299,0x0a1021,'marble')
  d.block(x,sillY-.078,12.995,w,.124,.417,slate,'marble',.032)
  d.block(x,sillY+.038,12.957,w,.058,.219,black,'metal')
  d.panel(x,sillY+.083,12.949,w,h-sillY-.087,motor?0x81647c:barber?0xf6aa65:0xa24754,'glass')
  const mark=motor&&Math.abs(x)<6?3:barber&&Math.abs(Math.abs(x)-6.81)<.2?2:0
  frontGlass(ctx,d,x,sillY+.09,12.968,w-.142,(motor?4.9:barber?3.741:3.297)-sillY-.09,mark)
  frame(d,x,sillY+.032,12.951,w,h-sillY,true)
  d.at(x,h,12.893,Math.PI,()=>frame(d,0,sillY-h,.071,w,h-sillY,true))
  if(motor)ironWindow(d,x,sillY+.053,13.024,w,h-.043-sillY,false)
  else if(barber) {
    for(const j of [-1,0,1]) {
      d.block(x+j*w*.299,sillY+.09,12.99,.065,h-sillY-.091,.13,black,'dark')
      d.panel(x+j*w*.299+.026,sillY+.097,13.057,.009,h-sillY-.099,0x754241,'shade')
    }
    for(const v of [1.301,2.741,3.694])d.block(x,v,12.987,w,.064,.149,black,'dark')
    wash(d,x,3.756,12.906,w,h-3.756,0x8c4a34,0x4d242a)
  } else {
    for(const j of [-1,1])d.block(x+j*w*.346,sillY+.049,13.002,.068,h-sillY-.049,.122,black,'marble')
    for(const y of [2.957,3.261])d.block(x,y,12.998,w,.063,.21,0x0a1221,'marble')
    wash(d,x,3.318,12.921,w,h-3.317,0x792536,0x21101e)
  }
  for(const s of [-1,1]) {
    const side=x+s*(w*.5-.061)
    d.block(side,.123,12.935,.116,h-.122,.262,0x0b1021,'marble')
    d.panel(side-s*.057,sillY+.061,13.077,.023,h-sillY-.078,motor?edge:0x632e33,'metal')
  }
  obstacle(ctx,d,x,12.952,w,h,.519)
}

// The theater's rolled velvet curtains, gathered at the edges of the
// glass, are faceted so a few folds catch the light from the lobby.
function velvet(d,x,h,side) {
  const part=(i,v,k,y)=>{
    const edge=.031+(.674+.308*cos(v*TAU))*.641*i/12
    const z=.052*sin(i*1.62)-.211
    return [x+side*edge,y,12.83+z+k]
  }
  for(let j=0;j<5;j++)for(let i=0;i<12;i++) {
    const v=j/5,t=(j+1)/5,y=.327+h*v,b=.327+h*t
    const a=0x3b1024,c=i%4===0?0x5a1730:i%4===1?0x451426:0x200e1d
    paint(d,[part(i,v,0,y),part(i+1,v,0,y),part(i+1,t,0,b),part(i,t,0,b)],[a,c,c,a])
  }
}

function hood(ctx,d) {
  // Dark three-sided frame for the theater marquee. The light is inset,
  // seen only from the pavement, in three long parallel apertures.
  d.block(0,3.421,14.619,11.123,.549,3.563,navy,'marble',.155)
  d.block(0,3.936,14.639,11.218,.145,3.617,slate,'marble',.154)
  d.block(0,3.631,14.717,11.203,.084,3.666,0x4e2530,'metal',.148)
  d.block(0,3.408,14.661,10.986,.034,3.454,0x130e1e,'marble',.108)
  for (const y of [3.478,3.82])d.block(0,y,14.677,11.159,.051,3.562,0x581e32,'marble',.135)
  for(let j=0;j<3;j++) {
    const z=13.756+j*.919
    d.block(0,3.381,z,10.407,.029,.357,0x613332,'metal',.027)
    d.block(0,3.378,z,10.311,.007,.243,0xd29763,'shade')
    for(let i=-6;i<=6;i++)d.block(.802*i,3.364,z,.021,.019,.302,black,'dark')
  }
  for(const s of [-1,1]) {
    const x=s*5.363
    d.block(x,4.056,14.683,.181,1.479,3.123,black,'marble')
    for(const h of [4.068,4.691,5.468])d.block(x,h,14.683,.238,.049,3.131,0x6d3841,'metal')
    for(let j=0;j<5;j++)d.block(x,4.787,13.554+.549*j,.236,.556,.104,navy,'marble')
    d.rod([s*3.711,5.759,16.163],[s*3.711,6.317,13.158],.043,black,'metal',6)
    lamp(ctx,...d.world(s*3.024,3.339,14.627),0xff993c,3.91,.166,4.223,.834)
  }
}

function lodge(ctx,d) {
  // A high opaque shade and modest angular lantern over the barber.
  d.block(0,4.197,13.669,5.864,.283,1.669,navy,'marble',.087)
  d.block(0,4.442,13.703,6.019,.065,1.684,slate,'marble',.081)
  d.block(0,4.167,13.712,5.696,.042,1.523,0x281625,'stone',.072)
  for(const side of [-1,1])d.rod([2.623*side,4.435,14.421],[2.623*side,5.211,13.073],.023,black,'metal',6)
  const z=13.976
  d.rod([0,3.734,z],[0,4.233,z],.018,black,'metal',6)
  d.column(0,3.672,z,.186,.093,black,'metal',.052,6)
  d.column(0,3.112,z,.134,.564,0xffc481,'shade',.187,6)
  for(const j of [0,1,2,3,4,5]){
    const a=j*TAU/6
    d.rod([.139*sin(a),3.111,z+.139*cos(a)],[.19*sin(a),3.681,z+.19*cos(a)],.017,black,'dark',5)
  }
  d.column(0,3.057,z,.112,.055,black,'metal',.153,6)
  d.column(0,3.019,z,.031,.038,0x412028,'metal',.115,6)
  lamp(ctx,...d.world(0,3.323,z),0xffb762,1.933,.413,3.196,.894)
}

function inscription(d,id,y,z,width,accent) {
  d.block(0,y-.141,z-.098,width+.689,1.233,.154,navy,'marble',.039)
  frame(d,0,y-.094,z-.014,width+.607,1.137,true)
  d.panel(0,y-.019,z,width+.468,.988,black,'stone')
  label(d,id,0,y+.086,z+.023,width,.813,accent)
}

export function tradingHall(ctx,d,s,obstacle) {
  const role=s.role,motor=role==='showroom',royal=role==='cinema'
  const posts=motor?[-11.823,-6.989,-1.551,1.551,6.989,11.823]:[-11.83,-8.614,-5.006,-1.476,1.476,5.006,8.614,11.83]
  const head=motor?5.224:royal?4.814:4.229
  for(let i=0;i<posts.length;i++) {
    const x=posts[i],w=Math.abs(x)>10?.634:Math.abs(x)<2?.454:.521
    pier(d,x,13.162,w,6.581)
    obstacle(ctx,d,x,12.937,w*1.257,6.651,.846)
    if(i===0||x<2&&x>0)continue
    const prev=posts[i-1]
    const u=(x+prev)*.5,width=x-prev-.382
    if(motor&&Math.abs(u)>8&&ctx.art){
      const pane=new Draft(ctx.materials,'Monarch • plate glass')
      const [px,py,pz]=d.world(u,0,12.95)
      pane.at(px,py,0,0,()=>{
        pane.panel(0,.16,12.95,width,3.15,0x81647c,'glass')
        for(const y of [.04,.14,1.12,1.16])pane.block(0,y,12.98,width,.026,.046,0xc99460,'metal')
        for(const s of [-1,1])pane.block(s*width*.39,.04,12.96,.041,3.28,.07,black,'metal')
      })
      const group=pane.finish(ctx.scene)
      ctx.nav.showroomWindows.push({x:px,z:pz,half:width*.5,group,open:false})
      d.panel(u,3.31,12.95,width,head-3.31,0x81647c,'glass')
      ironWindow(d,u,3.31,13.024,width,head-3.31,false)
      d.block(u,3.28,12.95,width,.11,.16,black,'metal')
    }else sash(ctx,d,u,width,head,motor?.348:royal?.299:.529,role,obstacle)
    if(royal) {
      velvet(d,u-width*.5,3.219,1)
      velvet(d,u+width*.5,3.219,-1)
      obstacle(ctx,d,u,12.707,width,3.921,.441)
    }
  }
  for(const side of [-1,1])door(ctx,d,side)
  d.block(0,2.961,12.957,2.764,.116,.224,black,'marble')
  wash(d,0,3.05,13.004,2.687,head-3.021,royal?0x7a233d:motor?0x87422c:0xb76239,royal?0x280e1c:motor?0x241425:0x362031)
  for(let i=-2;i<=2;i++)d.block(i*.436,3.071,13.071,.053,head-3.071,.123,black,'dark')
  for(let y=3.582;y<head;y+=.574)d.block(0,y,13.069,2.674,.045,.118,black,'dark')
  d.block(0,.019,12.888,2.528,.017,1.188,royal?0x5c122b:0x361523,'velvet')
  d.block(0,head,12.986,24.155,6.657-head,.311,navy,'marble')
  sill(d,0,head-.046,13.163,24.218)
  sill(d,0,6.319,13.142,24.218)
  for(const x of [-9.554,-5.564,5.564,9.554]) {
    frame(d,x,head+.324,13.169,3.596,5.904-head)
  }
  if(royal) {
    hood(ctx,d)
    ctx.nav.wall(...d.world(0,3.36,14.641),11.257,.718,3.748)
    ctx.nav.wall(...d.world(0,4.05,16.227),10.996,1.975,.509)
    for(const s of [-1,1])ctx.nav.wall(...d.world(s*5.352,4.043,14.787),.291,1.512,3.202)
  }
  else if(motor) {
    // The broad panes are unbroken at eye height. The dark recess
    // preserves the armatures of the moving car and its turntable.
    d.block(0,5.497,13.181,6.988,.771,.187,black,'marble')
    label(d,s.name,0,5.529,13.294,5.794,.729,0xe0aa78)
    for(const side of [-1,1]){
      const x=side*1.557
      for(let i=0;i<3;i++)d.block(x+(i-1)*.073,2.097,13.315,.026,2.937,.072,0x785044,'metal')
    }
  } else {
    inscription(d,s.name,4.863,13.396,4.768,0xf1bc85)
    lodge(ctx,d)
    ctx.nav.wall(...d.world(0,4.137,13.692),6.115,.504,1.789)
    ctx.nav.wall(...d.world(0,3.018,13.976),.413,1.2,.413)
  }
}
