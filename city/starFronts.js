import { Draft, HALF, TAU, cos, sin } from './draft.js'
import { wheel, hoop } from './movement.js'
import { lamp } from './ornament.js'
import { streetInk } from './starSigns.js'
import { casing, vault, fascia, badge, counterweight } from './starShops.js'
import { commutator, relief } from './starReliefs.js'
import { cornerTorch, southTravel } from './starReturns.js'

const ink=0x110f1f,gilt=0xdd9f5c,copper=0x8b493d,pearl=0xffdda1
const pair=[-1,1]

// Pilasters and folded sections run around the corner and continue above
// the existing cornice. Those behind the Atlas blade are a narrower set.
function steps(d,x,u,w,h,c){
  for(let i=0;i<3;i++){
    const t=x+u*(i-.9)*.242,b=h-.552*i
    d.block(t,4.419,.382,.214,b,.643,ink,'metal',.053)
    d.block(t,4.509,.696,.147,b-.226,.094,copper,'metal',.032)
    d.panel(t,4.674,.749,.028,b-.665,i===1?gilt:c,'diffuser')
    d.block(t,4.183+b,.598,.228,.084,.388,gilt,'metal',.054)
  }
  for(const y of [4.485,5.896]){
    d.block(x,y,.62,w,.069,.394,copper,'metal',.033)
    d.block(x,y+.087,.645,w*.807,.029,.339,gilt,'metal',.036)
  }
}

function terminalCorner(ctx,d,id) {
  const side=[-1,1,-1,1][id],c=[0x80e1df,0x9dedcc,0xff8148,0x6cb5aa][id]
  const x=side*7.543
  casing(ctx,d,id,side,[.554,.554,.932,.514][id],[[1,2,4],[1,3],[2,3,4],[1,3]][id])
  counterweight(d,id,side)
  if(id===0){
    // Pacific owns the deep timber porch. Add a chased rim and glints
    // to the existing silhouette rather than overlapping the lamps.
    d.block(x,3.962,1.823,8.125,.102,.061,gilt,'metal')
    d.block(x,4.093,1.844,8.026,.034,.038,c,'lamp')
    ctx.nav.wall(...d.world(x,3.874,.939),8.125,.295,1.901)
    for(let i=-13;i<=13;i++)d.ball(x+i*.283,4.016,1.876,.035,.036,.025,pearl,'lamp',6)
  } else if(id===2) {
    vault(ctx,d,id,-7.801,7.589,3.645,2.063)
  } else {
    // Rolled nose above the cloth blinds on the two return shops.
    vault(ctx,d,id,x,8.474,4.165,1.483)
  }
  if(id===1){
    // The original vertical lettering occupies the gap from 7.11 to 7.35.
    fascia(d,id,9.626,4.782,3.265,.817,.574)
    badge(d,id,7.543,1.278,.226,1.606,.924)
    steps(d,6.453,-1,.644,3.344,c)
    d.at(9.654,8.456,1.257,0,()=>relief(ctx,d,id))
    for(let j=0;j<3;j++){
      d.block(9.647,5.893+j*.144,.399,3.732-.454*j,.087,.564,j===1?c:copper,j===1?'diffuser':'metal',.041)
    }
    return
  }
  const w=id===2?5.268:5.131
  fascia(d,id,x,4.806,w,.934,.646)
  steps(d,side*4.039,-side,.779,4.273,c)
  steps(d,side*11.179,side,.779,4.273,c)
  for(let j=0;j<3;j++){
    const l=6.796-j*1.022
    d.block(x,5.918+j*.146,.529,l,.096,.814,j===0?ink:copper,'metal',.07)
    d.panel(x,5.952+j*.146,.942,l-.285,.039,j===0?c:gilt,'diffuser')
  }
  for(const t of pair)for(let j=0;j<4;j++){
    const a=x+t*(2.517+j*.244),h=2.962-j*.537
    d.block(a,6.12,.531,.242,h,.77,ink,'metal',.052)
    d.panel(a,6.324,.956,.093,h-.387,c,'diffuser')
  }
  d.at(x,8.804,1.335,0,()=>relief(ctx,d,id))
}

// A shellac disc in the Heartbeat window and the gilt feathers over
// Belle Époque lead the eye into Star Avenue from the side streets.
function record(d){
  wheel(d,0,0,.055,2.457,.981,ink,'metal',46)
  for(let i=0;i<10;i++){
    const r=2.426-.156*i
    hoop(d,0,0,.078,r,i===0?.055:.028,i?i%2?0x275471:0x1b3347:0xf7a75d,'diffuser',48)
  }
  // Glancing sectors of light on the record grooves.
  for(const s of pair)for(let i=0;i<10;i++){
    const r=2.453-.156*i
    for(let j=0;j<6;j++){
      const p=(a,b)=>[s*b*cos(a*.065+.58),s*b*sin(a*.065+.58),.086]
      d.face([p(j,r-.065),p(j,r),p(j+1,r),p(j+1,r-.065)],j>1&&j<4?0x91d1d2:0x378aba,'diffuser')
    }
  }
  wheel(d,0,0,.116,.847,.052,0xbf252c,'diffuser',32)
  hoop(d,0,0,.126,.787,.027,pearl,'lamp',32)
  wheel(d,0,0,.149,.267,.055,ink,'metal',16)
  wheel(d,0,0,.196,.122,.067,pearl,'lamp',12)
  for(let j=0;j<9;j++)d.panel((j-4)*.084,.381,.138,.059,.111+.099*sin(j*1.48),pearl,'diffuser')
  const a=[2.199,1.552,.363],b=[1.978,-.564,.382],t=[1.126,-1.037,.39]
  d.chain([a,b,t],.088,gilt,'metal',8)
  wheel(d,2.199,1.552,.411,.312,.656,copper,'metal',16)
  wheel(d,2.199,1.552,.463,.221,.069,pearl,'diffuser',16)
  d.block(1.167,-1.22,.362,.414,.285,.161,gilt,'metal',.044)
}

function shell(d){
  for(let i=-8;i<=8;i++){
    const a=.168*i,r=3.431-.241*(i%2)
    const p=(x,y,z)=>[x*cos(a)+y*sin(a),-1.474+y*cos(a)-x*sin(a),z]
    const tail=p(0,0,.197),l=p(-.232,r-.273,.078),t=p(0,r,.184),b=p(.232,r-.273,.078)
    d.face([tail,t,l],i%2?0xc33739:0xff9c56,'diffuser')
    d.face([tail,b,t],i%2?0x7f1b31:0xbb332c,'diffuser')
    d.rod(tail,t,.035,gilt,'metal',4)
    d.chain([l,t,b],.037,pearl,'lamp',4)
    d.ball(...t,.064,.064,.057,pearl,'lamp',6)
  }
  wheel(d,0,-1.14,.42,.775,.323,copper,'metal',24)
  wheel(d,0,-1.14,.448,.649,.042,ink,'metal',24)
  for(let j=0;j<10;j++){
    const p=(a,r)=>[r*sin(a),-1.14+r*cos(a),.461]
    const a=j*TAU/10
    d.face([p(a,0),p(a+.188,.279),p(a,.57),p(a-.188,.279)],j%2?pearl:0xef6651,'lamp')
  }
}

function sideStreet(ctx,d,east){
  const id=east?4:5,side=east?-1:1,c=east?0x86e0d8:0xff9c61
  for(const s of pair){
    casing(ctx,d,id,s,east?.621:.554,east?[2,3]:[1,3])
    if(east)vault(ctx,d,id,8.027*s,6.933,4.191,1.709)
    else vault(ctx,d,id,7.532*s,8.912,4.181,1.992)
    if(s===side)fascia(d,id,s*7.601,4.891,5.173,.824,.63)
    else {
      const x=east?8.924:-7.508
      badge(d,id,x,4.676,.734,2.359,1.343)
      for(const a of pair)for(let j=0;j<4;j++){
        const t=1.183-j*.191
        d.panel(x+a*(1.418+t*.5),4.974+j*.232,.622,t,.061,j?gilt:c,j%2?'metal':'diffuser')
      }
    }
    steps(d,10.985*s,s,.848,4.213,c)
    for(let j=0;j<3;j++){
      const l=(east?7.27:6.56)-j*.832,x=s*(3.371+l*.5)
      d.block(x,6.837+j*.217,.614,l,.16,.647,ink,'metal',.059)
      d.panel(x,6.878+j*.217,.949,l-.213,.061,j===1?c:gilt,'diffuser')
    }
    lamp(ctx,...d.world(s*7.604,3.546,.541),east?0xff8951:0xe58a62,3.162,.152,5.01,.629)
  }
  // The side streets lack the projecting Atlas blade. They have their
  // own motif above the existing door, leaving the original name visible.
  d.at(0,8.672,1.278,0,()=>east?record(d):shell(d))
  if(!east)vault(ctx,d,id,0,5.892,3.948,2.19)
  for(const s of pair)for(let j=0;j<4;j++){
    const u=s*(3.411+j*.331),h=4.527-j*.471
    d.block(u,4.352,.416,.283,h,.647,ink,'metal',.059)
    d.panel(u,5.281,.746,.042,h-.996,c,'diffuser')
  }
}

function southReturn(ctx,d,east){
  const s=east?1:-1,id=east?6:7
  southTravel(ctx,d,east)
  badge(d,id,s*7.51,4.733,.581,2.256,1.306)
  steps(d,10.835*s,s,.892,4.211,east?0xafdfcd:0xef924f)
  for(const t of pair)for(let j=0;j<3;j++){
    const l=1.63-j*.286
    d.panel(7.51*s+t*(1.433+l*.5),5.028+j*.256,.539,l,.041,j%2?gilt:0x98cfcf,'diffuser')
  }
  for(let i=1;i<=3;i++){
    const u=s*(i+.5)*3.017+(i===1?.55*s:0),w=i===1?1.874:2.974
    d.block(u,6.457,.494,w,.129,.672,copper,'metal',.039)
    d.panel(u,6.489,.835,w-.145,.042,east?0x98cfcf:gilt,'diffuser')
  }
}

// Keep everything at the existing shop line, above the awnings or
// within the 42.5 cm threshold. No additional pavement obstacles.
export function outerShops(ctx){
  streetInk(ctx)
  for(const s of pair){
    const east=s===1,x=154*s,z=19
    const d=new Draft(ctx.materials,(east?'East Gate':'West Station')+' • shopfronts')
    d.at(s*144,0,13,0,()=>terminalCorner(ctx,d,east?1:2))
    d.at(s*144,0,35,Math.PI,()=>terminalCorner(ctx,d,east?0:3))
    d.at(s*157,0,0,s*HALF,()=>sideStreet(ctx,d,east))
    d.at(s*157,0,48,s*HALF,()=>southReturn(ctx,d,east))
    for(const south of [false,true]){
      const a=s*HALF*(south?1.5:.5)
      d.at(156.819*s,0,south?35.181:12.819,a,()=>cornerTorch(ctx,d,east,south))
    }
    const group=d.finish(ctx.scene),lamps=commutator(d,group)
    for(const u of [13,35]){
      ctx.nav.air(151.48*s,3.526,u+(u===13?1:-1)*1.236,9.707,9.82,2.584)
    }
    ctx.nav.air(158.152*s,3.552,0,2.377,8.017,24.139)
    ctx.reflectionLimits.push({mesh:group,x,z,range:69})
    ctx.updates.push((dt,time)=>{
      const p=ctx.camera.position
      group.visible=(p.x-x)**2+(p.z-z)**2<122**2&&p.y<79
      if(group.visible)lamps(time)
    })
  }
}
