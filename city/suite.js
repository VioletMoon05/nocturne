import { Draft, TAU, HALF, cos, sin, BLACK, BLUE, BRONZE, BRASS, CREAM, WINE, tint } from './draft.js'
import { balustrade, fan, fluted, lantern, rose } from './ornament.js'
import { balustrade as carvedParapet } from './parapet.js'
import { label } from './finishes.js'
import { ROOF } from './navigation.js'
import { buildLoggia } from './loggia.js'
import { opalPolish } from './opalPolish.js'
import { buildJuliet } from './juliet.js'
import { opalWall } from './cellar.js'
import { westLight, eclipsePiers } from './eclipse.js'
import { portraitLoggia } from './crownroom.js'
import { runner, terraceSlabs } from './livery.js'
import { opalPortal } from './opalPortal.js'
import { loggiaReturn } from './opalNocturne.js'
import { musicWindow, approachLine } from './opalMooring.js'
import { rhapsody } from './opalRhapsody.js'
import { landing, landingColumns } from './opalLanding.js'
import { bay as capture, gardenView } from './sight.js'

const obsidian=0x0b1123, frame=0x070c19, inkBlue=0x151f3c, sky=0x596baf

function drape(d,x,y,z,w,h,flip) {
  const n=23
  let last
  for (let i=0;i<=n;i++) {
    const a=i/n
    const u=x+a*w*flip
    const pleat=.093*cos(a*TAU*4)
    const lower=[u,y+.028+.031*cos(a*17),z+pleat+.12]
    const draw=[x+(u-x)*.41,y+h*.37,z+pleat*.61]
    const mid=[x+(u-x)*.69,y+h*.74,z+pleat*.86]
    const top=[x+(u-x)*1.22,y+h,z+pleat+.08]
    const col=tint(WINE,.57+.37*sin(a*TAU*4))
    const line=[lower,draw,mid,top]
    if (last) for(let j=1;j<4;j++) {
      let edge=[last[j-1],line[j-1],line[j],last[j]]
      if (flip<0) edge.reverse()
      d.face(edge,col,'velvet')
    }
    last=line
  }
  d.rod([x,y+h*.37,z+.09],[x+flip*w*.46,y+h*.37,z+.09],.043,BRONZE,'metal')
  d.chain([[x+flip*w*.4,y+h*.37,z+.095],[x+flip*w*.42,y+h*.34,z+.13],[x+flip*w*.42,y+h*.307,z+.14]],.021,BRASS)
  d.ball(x+flip*w*.42,y+h*.302,z+.14,.035,.084,.035,BRASS,'metal')
}

// Positive local Z faces into the room, Y=0 denotes the carpet. Each window
// gets real reveals on both sides and a separate, optically thin central pane.
function picture(d,w,drapeNav=null) {
  const h=5.84, sill=.72
  d.block(0,-.007,0,w,.627,.34,obsidian,'marble')
  d.block(0,.62,0,w,.106,.45,inkBlue,'marble')
  d.block(0,.73,0,w,.044,.434,0x5e4650,'metal')
  d.block(0,6.659,0,w,1.357,.29,inkBlue,'marble')
  d.block(0,6.49,0,w,.13,.37,frame,'stone')
  d.block(0,6.62,0,w,.039,.42,BRONZE,'metal')
  d.block(0,7.29,0,w-.039,.14,.39,BLUE,'metal')
  d.panel(0,sill,0,w,h,0x446ca5,'glass')
  const side=w/2
  for(const s of [-1,1]) {
    d.block(s*(side-.072),sill,0,.139,h,.25,frame,'metal')
    d.block(s*(side-.33),sill,0,.04,h,.124,frame,'metal')
    d.block(s*(side-.594),sill,0,.056,h,.128,frame,'metal')
    for(const t of [.84,1.18,2.57,4.53,6.14,6.4]) d.block(s*(side-.32),t,0,.572,.055,.14,frame,'metal')
    for(const q of [-1,1]) {
      const base=q>0?6.14:1.18
      d.rod([s*(side-.59),base,0],[s*(side-.32),base+.262*q,0],.033,frame,'metal',4)
    }
    if (drapeNav) {
      drape(d,s*(side-.09),0,.277,.91,6.78,-s)
      const position=d.world(s*(side-.545),0,.345)
      const turned=Math.abs(d.s)>.5
      drapeNav.wall(...position,turned ? .297 : .925,6.78,turned ? .925 : .297)
    }
  }
  for (const y of [1.165,6.115]) d.block(0,y,0,w,.057,.138,frame,'metal')
}

// A shallow amber reflection on the outside of the last music-room bay.
// The vertical strips are the gold folds of the curtains by the piano.
function warmPane(ctx,d) {
  const batch=d.batch('amber')
  const strip=(u,v,z,power)=>{
    const cuts=[[.456,0x70263d],[1.105,0x9c3042],[1.813,0xb75249],
      [2.246,0xe18d51],[2.681,0xea9450],[3.478,0x8e3c3a]]
    let previous
    for(const [y,color] of cuts) {
      const first=batch.p.length/3
      for(const x of [u,v])d.vertex(batch,x,y,z,0,0,1,tint(color,power),0,0)
      if(previous!==undefined)batch.i.push(previous,previous+1,first+1,previous,first+1,first)
      previous=first
    }
  }
  strip(2.562,4.224,-.019,.87)
  for(let i=0;i<7;i++){
    const a=2.922+.114*i
    strip(a,a+.071,-.014,i%2===0?.51:1.088)
    strip(a+.071,a+.089,-.014,1.461)
  }
  const lamp=[]
  for(let i=0;i<20;i++)lamp.push([3.304+.051*cos(i*TAU/20),2.343+.031*sin(i*TAU/20),-.011])
  d.face(lamp,0xffe2a6,'lamp')
  ctx.glow(...d.world(3.304,2.343,-.004),0xffb55c,.491,.316)
  for(const x of [3.369,3.43]) d.block(x,.473,.044,.017,2.991,.043,BRONZE,'metal')
}

function bay(ctx,d) {
  const {wall}=ctx.nav
  // The east window of the bay puts warm, amber panes behind the tenor.
  d.at(-3.82,0,-6.25,HALF,()=>{
    if(!ctx.art)warmPane(ctx,d)
    d.block(0,-.006,0,8.5,.406,.26,obsidian,'marble')
    d.block(0,.39,0,8.5,.06,.334,0x514251,'metal')
    d.block(0,3.51,0,8.5,4.49,.25,inkBlue,'marble')
    d.block(0,3.45,0,8.5,.14,.35,BLUE,'metal')
    for (let i=0;i<5;i++) {
      const u=-3.4+i*1.7
      d.panel(u,.451,0,1.68,3.04,0x5b3153,'glass')
      d.block(u,.415,0,.036,3.06,.111,frame,'metal')
      for(const h of [1.191,2.56,3.25]) d.block(u,h,0,1.69,.046,.128,frame,'metal')
      d.block(u-.85,.39,0,.117,3.24,.22,obsidian,'metal')
      d.block(u-.85,.396,.119,.029,3.226,.029,BRONZE,'metal')
      if (i===4&&!ctx.art) {
        for (let j=0;j<33;j++) {
          const v=u-.814+j*.051
          const t=.76+.168*cos(j*.987)+.057*cos(j*2.131)
          const a=-.118+.024*cos(j*.987), b=-.118+.024*cos((j+1)*.987)
          d.face([[v-.026,.449,a],[v+.026,.449,b],[v+.026,3.535,b],[v-.026,3.535,a]],tint(0xbf734b,t),'shade')
          const c=d.batch('shade').rgb
          for(let k=0;k<6;k++) c[c.length-12+k]*=k%3===0 ? .528 : .391
        }
      }
    }
    d.block(4.25,0,0,.214,7.99,.32,0x1f2948,'stone')
    d.block(3.648,0,.057,.289,7.99,.163,0x263252,'marble')
    d.block(3.648,2.07,.139,.091,.633,.063,0x584446,'metal')
    if(!ctx.art)lantern(ctx,d,3.65,2.34,.3,.817)
    d.block(-4.25,0,0,.26,8,.31,BLUE,'stone')
    d.block(0,4.08,.136,8.48,.063,.06,BRONZE,'metal')
  })
  wall(-3.82,ROOF,-6.25,.29,8,8.5)
  d.at(-8.16,0,-10.5,0,()=>{
    for(const s of [-1,1]) d.at(2.17*s,0,0,0,()=>picture(d,4.34))
  })
  wall(-8.16,ROOF,-10.5,8.68,8,.29)
  d.block(-8.16,7.99,-6.25,8.94,.36,8.9,BLUE,'marble')
  wall(-8.16,ROOF+7.99,-6.25,8.94,.36,8.9)
  d.block(-8.16,7.6,-6.25,8.85,.44,8.6,obsidian,'stone')
  d.block(-8.16,7.53,-6.25,8.89,.081,8.64,BRONZE,'metal')
}

function entrance(ctx,d) {
  const {wall}=ctx.nav
  d.at(7.75,0,-2,0,()=>{
    for(const s of [-1,1]) d.at(s*2.375,0,0,0,()=>picture(d,4.75,ctx.nav))
  })
  wall(7.75,ROOF,-2,9.5,8,.31)
  d.block(-3.4,-.009,-2,.83,8.009,.32,BLUE,'marble')
  wall(-3.4,ROOF,-2,.83,8,.32)
  d.block(0,5.05,-2,6.15,2.96,.4,BLUE,'marble')
  wall(0,ROOF+5.05,-2,6.15,2.96,.4)
  d.block(0,4.95,-2,6.15,.11,.51,BRONZE,'metal')
  d.block(0,4.78,-2,6.15,.18,.49,BLACK,'stone')
  for(const x of [-3.06,3.06,7.75,12.23]) {
    fluted(d,x,0,-2,7.58,.302)
    wall(x,ROOF,-2,.737,7.58,.737,true)
  }
  for(const s of [-1,1]) {
    d.at(0,0,-2,s===1 ? 0 : Math.PI,()=>{
      label(d,0,0,5.405,.217,5.37,.97,0xf5a877)
      for (const y of [5.315,6.42,6.488]) d.block(0,y,.224,5.41,.024,.02,BRONZE,'metal')
      for(const x of [-3.06,3.06]) lantern(ctx,d,x,2.68,.52,1.51)
    })
  }
}

function cornice(d,x,z,width,angle=0,dim=false) {
  d.at(x,0,z,angle,()=>{
    if(dim) {
      // Tuck the cap into the roof slab. The two returns sit one
      // molding above the long cornice where they meet at the corners.
      d.block(0,7.368,.223,width,angle===Math.PI?.651:.663,.488,0x050a13,'paint')
      d.block(0,7.396,.396,width,.028,.238,0x0c1425,'paint')
      d.block(0,7.458,.397,width,.018,.227,0x080d19,'paint')
      return
    }
    d.block(0,7.86,.292,width,.181,.58,BLACK,'metal')
    d.block(0,7.78,.214,width,.096,.42,BRONZE,'metal')
    d.block(0,7.52,.158,width,.261,.31,0x203151,'marble')
    d.block(0,7.42,.19,width,.099,.38,BLACK,'metal')
    d.block(0,7.382,.187,width,.038,.373,0x915740,'metal')
    const count=Math.ceil(width/.157)
    for (let i=0;i<count;i++) {
      d.panel(-width/2+(i+.5)*width/count,7.56,.318,.062,.192,0x090c19,'stone')
    }
  })
}

function salonWall(d) {
  d.block(0,0,0,10.39,8,.26,0x131d35,'marble')
  d.block(0,0,.14,10.39,.29,.219,0x0d1730,'marble')
  d.block(0,.281,.171,10.39,.027,.212,BRONZE,'metal')
  for(let i=-1;i<=1;i++) d.at(i*3.268,0,.139,0,()=>{
    const r=1.314
    const h=3.294
    d.panel(0,.186,.014,2*r,h-.186,BLACK,'stone')
    for(let j=0;j<24;j++) {
      const a=Math.PI*j/24,b=Math.PI*(j+1)/24
      d.face([[0,h,.014],[r*cos(a),h+r*sin(a),.014],[r*cos(b),h+r*sin(b),.014]],BLACK,'stone')
    }
    for (const [radius,z,thick,col] of [[r,.08,.071,0x283659],[r+.099,.115,.018,0x6c4746],[r+.189,.12,.044,BLUE]]) {
      const arc=[]
      for(let j=0;j<=24;j++) {
        const a=Math.PI*j/24
        arc.push([cos(a)*radius,h+sin(a)*radius,z])
      }
      d.chain(arc,thick,col,'metal',5)
      for(const s of [-1,1]) d.block(s*radius,.169,z,thick*1.89,h-.169,thick*1.88,col,'metal')
    }
    for(const s of [-1,1]) {
      d.block(s*1.62,.192,.117,.088,5.323,.165,0x242d48,'marble')
      d.block(s*1.62,5.511,.089,.21,.128,.243,BRONZE,'metal')
    }
    d.block(0,h+r-.063,.121,.223,.294,.18,0x334269,'marble')
    for(let j=-13;j<=13;j++) {
      const x=j*.113
      d.block(x,5.41,.088,.047,.68-.14*Math.abs(x),.11,0x202740,'stone')
    }
  })
  for(const h of [5.302,6.215,6.257]) d.block(0,h,.214,10.31,.044,.082,BRONZE,'metal')
}

function walls(ctx,d,section) {
  const {wall}=ctx.nav
  for(const [x,z,width] of [[-12.5,-6.25,8.5],[-12.5,.28,4.56],[-12.5,5.5,5.88],[-12.5,10.78,4.56]]) {
    section(()=>d.at(x,0,z,HALF,()=>ctx.art&&z===5.5?westLight(d):picture(d,width,z===5.5?null:ctx.nav)))
    wall(x,ROOF,z,.31,8,width)
  }
  for(const z of [-10.32,-2,2.56,8.44,12.76]) {
    if(ctx.art&&(z===2.56||z===8.44))continue
    fluted(d,-12.214,0,z,7.48,.357)
    wall(-12.214,ROOF,z,.82,7.48,.82,true)
  }
  if(ctx.art)section(()=>eclipsePiers(ctx,d))
  d.block(12.44,-.021,5.5,.4,8.033,15.35,inkBlue,'marble')
  wall(12.44,ROOF,5.5,.4,8,15.35)
  for(const s of [-1,1]) {
    section(()=>d.at(s*7.32,0,12.93,Math.PI,()=>{
      if(s<0) {
        picture(d,10.39,ctx.nav)
        fluted(d,0,0,.25,7.5,.277)
        wall(-7.32,ROOF,12.68,.695,7.5,.695,true)
      } else if(ctx.art)opalWall(d)
      else salonWall(d)
    }))
    wall(s*7.32,ROOF,12.93,10.39,8,.31)
    fluted(d,s*2.21,0,12.66,7.52,.337)
    wall(s*2.21,ROOF,12.66,.8,7.52,.8,true)
  }
  d.block(0,3.42,12.93,4.26,4.6,.33,obsidian,'marble')
  wall(0,ROOF+3.42,12.93,4.26,4.6,.33)
  if(ctx.art)section(()=>landingColumns(ctx,d))
  section(()=>d.at(0,0,12.73,Math.PI,()=>{
    if(ctx.art)return landing(ctx,d)
    label(d,3,0,3.56,.006,3.66,.666,CREAM)
    fan(d,0,4.53,.034,1.52,HALF,.979)
  }))
  cornice(d,0,-2,25)
  cornice(d,0,13,25,Math.PI,ctx.art)
  cornice(d,-12.5,1.25,23.5,HALF,ctx.art)
  cornice(d,12.5,5.5,15,-HALF,ctx.art)
}

function floorAndRoof(ctx,d) {
  const {wall}=ctx.nav
  function deck(y,width,h,c,kind,cut) {
    if(!ctx.art)return d.block(0,y,0,width,h,width,c,kind,cut)
    const a=width/2,v=-10.489-(width-26.09)*.25,k=5.01,b=7.614-(width-26.09)*.084
    d.solid(0,y,0,[[-a,v],[a,v],[a,a-cut],[a-cut,a],[-a+cut,a],[-a,a-cut]],h,c,kind)
    d.solid(0,y,0,[[-a+cut,-a],[k+.326*(a+v),-a],[k,v],[-a,v],[-a,-a+cut]],h,c,kind)
    d.solid(0,y,0,[[b,-a],[a-cut,-a],[a,-a+cut],[a,v],[b,v]],h,c,kind)
  }
  deck(-.875,26.26,.346,0x090f23,'stone',.7)
  deck(-.534,26.59,.034,0x364870,'metal',.69)
  deck(-.5,26.09,.5,0x1c294b,'marble',.58)
  d.block(0,.001,5.5,24.6,.007,14.83,0x050b1b,'marble')
  d.block(-8.16,.001,-6.22,8.31,.007,8.4,0x151e36,'marble')
  runner(d,0,.017,5.5,4.27,14.946,7)
  if(ctx.art)terraceSlabs(d)
  for(const s of [-1,1]) {
    for(const offset of [1.854,1.96,2.093]) d.block(s*offset,.018,5.5,.022,.01,14.946,BRONZE,'metal')
    d.block(s*2.5,.008,5.5,.095,.006,14.963,0x594d5e,'marble')
    for(let i=0;i<=15;i++) {
      const z=-1.47+i*.918
      d.at(s*1.906,.029,z,Math.PI/4,()=>d.block(0,0,0,.124,.006,.124,BRONZE,'metal'))
    }
  }
  rose(d,0,.031,5.51,1.43,.397,32,0x90523f)
  d.block(0,8,5.5,25.65,.49,15.71,obsidian,'stone',.17)
  wall(0,ROOF+8,5.5,25.65,.49,15.71)
  for(const x of [-7.82,0,7.82]) {
    for(const z of [2.01,8.99]) {
      d.block(x,7.917,z,6.704,.083,5.985,inkBlue,'marble',.682)
      d.block(x,7.887,z,6.322,.035,5.601,BRONZE,'metal',.649)
      d.block(x,7.857,z,6.21,.03,5.49,0x121a36,'marble',.606)
      d.block(x,7.831,z,5.889,.027,5.168,BLACK,'stone',.576)
    }
  }
  if(ctx.art){
    d.block(0,7.621,5.5,24.86,.377,.49,0x060913,'paint')
    d.block(0,7.594,5.5,24.86,.029,.337,0x070b15,'paint')
  } else {
    d.block(0,7.62,5.5,24.86,.378,.49,0x1a2540,'marble')
    d.block(0,7.593,5.5,24.86,.03,.337,BRONZE,'metal')
  }
  for(const x of [-3.93,3.93]) {
    d.block(x,7.573,5.5,.56,.427,15,0x171c39,'marble')
    d.block(x,7.551,5.5,.339,.033,15,0x49354a,'metal')
  }
}

function portolan(d) {
  // A flat brass and slate compass set flush into the marble at the end of
  // the gallery. Its long north point aims at the musician's balcony.
  d.at(-1.831,0,-8.884,.219,()=>{
    const point=(a,r,h=.0046)=>[r*sin(a),h,-r*cos(a)]
    d.disc(0,.0014,0,1.918,1.918,[.521,.616,1.113],'slate',72)
    const rings=[[.381,.013,0x442534],[.45,.036,0x080c1b],[.522,.007,0x644239],
      [1.331,.009,0x39263a],[1.631,.012,0x191832],[1.705,.016,0x594045],
      [1.824,.039,0x0a1121],[1.872,.026,0x624445],[1.928,.011,0x513544]]
    for(let i=0;i<96;i++) {
      const a=i*TAU/96,b=(i+1)*TAU/96
      for(const [r,w,c] of rings) {
        const l=Math.max(.19,.628+.242*sin(a*4.21)+.135*sin(a*1.317))
        d.face([point(a,r),point(a,r+w),point(b,r+w),point(b,r)],tint(c,l),'paint')
      }
      if(i%2===0) {
        const p=i%6===0
        d.face([point(a-.011,p?1.457:1.658,.0056),point(a+.011,p?1.457:1.658,.0056),
          point(a+.006,1.801,.0056),point(a-.006,1.801,.0056)],p?0x664245:0x2c2241,'paint')
      }
      if(i%6===0) {
        const r=i%24===0 ? 1.621 : i%12===0 ? 1.121 : .816
        const pt=(u,x)=>point(a+u,x,.0066)
        for(const s of [-1,1]) {
          const c=s===1?0x151f3b:0x060f27
          d.face([pt(0,.081),pt(.16*s,.416),pt(0,r)],c,'paint')
          d.face([pt(.16*s,.416),pt(.192*s,.411),pt(0,r)],s>0?0x54343a:0x876054,'paint')
        }
      }
    }
    d.disc(0,.007,0,.311,.311,[.98,.89,1.381],'slate',24)
    d.disc(0,.008,0,.148,.148,0x130e1d,'paint',8)
    d.disc(0,.0087,0,.114,.114,0x68424a,'paint',8)
    d.disc(0,.009,0,.09,.09,0x101128,'paint',8)
  })
}

function terrace(ctx,d,section) {
  if(ctx.art) {
    balustrade(d,-8.145,0,-12.86,8.71,false)
    balustrade(d,.706,0,-12.86,5.148,false)
    section(()=>buildJuliet(ctx,d))
  } else balustrade(d,-4.61,0,-12.86,15.78,false)
  if(ctx.art) {
    balustrade(d,10.079,0,-12.86,4.842,false)
    balustrade(d,6.312,0,-10.417,2.716,false)
    d.at(7.67,0,-11.641,HALF,()=>balustrade(d,0,0,0,2.455,false))
    ctx.nav.wall(6.312,ROOF,-10.417,2.749,1.112,.117)
    ctx.nav.wall(7.67,ROOF,-11.641,.159,1.112,2.455)
    section(()=>portraitLoggia(ctx,d))
  } else {
    balustrade(d,9.778,0,-12.86,5.444,false)
    buildLoggia(ctx,d)
  }
  // The cut stone continues from the bridge, meeting its two iron posts
  // just inside the pilasters. The rail openings remain unchanged.
  d.at(12.46,0,-10.445,HALF,()=>carvedParapet(d,0,0,0,4.89,true))
  d.at(12.46,0,-3,-HALF,()=>carvedParapet(d,0,0,0,2,true))
  if(ctx.art)section(()=>portolan(d))
  else {
    d.disc(-1.83,.006,-8.88,1.964,2.406,0x0b1632,'marble',42)
    d.ring(-1.83,.006,-8.88,1.938,.021,0x654150,'metal',48)
  }
  for(const z of [-12.65,-12.41,-12.33]) {
    // Keep the border flush beneath the smoking gallery runner.
    if(ctx.art) {
      d.block(-3.539,.006,z,17.822,.006,.039,0x415886,'marble')
      d.block(10.08,.006,z,4.74,.006,.039,0x415886,'marble')
    }else d.block(0,.006,z,24.9,.006,.039,0x415886,'marble')
  }
  for(const x of [-11.91,-9.244,-6.578,6.578,9.244,11.91]) {
    if(ctx.art&&x===6.578)continue
    d.block(x,.009,-11.63,.074,.007,1.957,0x364773,'marble')
  }
  // Cast bands from the balcony rail remain attached to the stone.
  for(let i=0;i<104;i++) {
    const x=-11.95+i*.228
    if(ctx.art&&x>5.11&&x<8.223)continue
    if(x>3.27&&x<7.129)continue
    d.face([[x,.013,-12.77],[x-.51,.013,-11.174],[x-.473,.013,-11.178],[x+.039,.013,-12.77]],0x01061a,'shadow')
  }
  for(const [a,b] of [[-11.96,2.768],[ctx.art?7.81:6.619,11.78]]) {
    d.face([[a,.013,-11.193],[a,.013,-11.047],[b,.013,-11.047],[b,.013,-11.193]],0x02051a,'shadow')
  }
}

export function buildSuite(ctx) {
  const d=new Draft(opalPolish(ctx,'salon'),'The Opal Room • gallery, terrace and west bay')
  // Keep each view of the bay, lyre and loggia at full resolution. Reuse
  // the garden's reflection-aware culling for the unseen sides of the room.
  const section=draw=>ctx.art?capture(d,draw):draw()
  d.at(0,ROOF,0,0,()=>{
    section(()=>floorAndRoof(ctx,d))
    section(()=>bay(ctx,d))
    section(()=>entrance(ctx,d))
    if(ctx.art){
      section(()=>opalPortal(d))
      section(()=>loggiaReturn(ctx,d))
      section(()=>musicWindow(ctx,d))
      rhapsody(ctx,d,section)
      section(()=>approachLine(d))
    }
    walls(ctx,d,section)
    terrace(ctx,d,section)
  })
  if(ctx.art)gardenView(ctx,d,.622)
  else d.finish(ctx.scene)
}
