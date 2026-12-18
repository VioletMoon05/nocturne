import { side, coal, brass, ivory, ice } from './crownWire.js'
import { florist } from './crownBloom.js'
import { broadcast } from './crownBroadcast.js'
import { blinds, boxSign, counters, ribs } from './crownCounter.js'
import { evening, folio, chart } from './crownGilders.js'
import { shellac, starlight, daybreak, comet } from './crownRecital.js'
import { longPlay } from './crownJazz.js'
import { lowerMadison } from './crownSouth.js'
import { regent } from './crownRegent.js'
import { airmail } from './crownGarden.js'

const profiles={
  hall:{style:1,art:broadcast,depth:4.223,rise:12.91,accent:ice,from:5.61,width:21.326},
  day:{style:1,art:(_,d)=>daybreak(d),depth:1.233,rise:11.73,accent:0xff9657,from:5.57,width:17.252},
  disc:{style:1,art:(_,d)=>shellac(d),depth:1.619,rise:11.927,accent:0xff7145,from:6.17,width:21.496},
  star:{style:1,art:(_,d)=>starlight(d),depth:4.326,rise:12.93,accent:0x96ddff,from:6.21,width:21.399},
  radio:{style:1,art:(_,d)=>comet(d),depth:4.217,rise:13.18,accent:0x86dee2,from:5.447,width:22.347},
  savoy:{style:2,art:(_,d)=>evening(d),depth:2.415,rise:11.179,accent:0xff9584,from:5.329,width:20.348},
  book:{style:3,art:(_,d)=>folio(d),depth:1.924,rise:12.771,accent:0x85dad7,from:5.554,width:11.832},
  atlas:{style:3,art:(_,d)=>chart(d),depth:2.126,rise:12.137,accent:0x8ad9e9,from:5.745,width:21.437}
}

function register(ctx,d,spec){
  const {depth,rise,from,width}=spec
  const [x,y,z]=d.world(0,from,depth*.5)
  ctx.nav.air(x,y,z,Math.abs(d.s)>.5?depth:width,rise-from,Math.abs(d.s)>.5?width:depth)
}

function radio(ctx,d,s,id,accent){
  // Preserve the little round projecting dial to the right of the door.
  const single=s===1
  const x=s*(single?9.223:7.868),w=single?3.726:4.788
  const at=id==='day'?4.722:id==='star'?4.473:4.601
  const profile=id==='hall'?1:id==='day'?3:id==='disc'?2:0
  boxSign(d,id,s,x,at,w,.882,.723,profile)
  if(id==='day'||id==='hall'){
    const full=id==='hall'
    ribs(ctx,d,7.835*s,full?3.954:4.059,7.063,full?2.082:1.892,accent,5,1.149)
  }
  for(const i of [0,1]){
    const u=(11.597+.251*i)*s
    const h=(id==='star'?4.417:3.731)-i*.832
    d.block(u,4.011,.346,.222,h,.491,coal,'enamel',.067)
    d.panel(u,4.128,.599,.054,h-.237,accent,'diffuser')
    d.block(u,3.926+h,.341,.246,.102,.573,brass,'metal',.033)
  }
}

function shop(ctx,d,s,id,accent){
  if(id==='book'){
    boxSign(d,id,s,s*7.904,4.759,5.283,1.048,.67,2)
    ribs(ctx,d,s*7.993,4.014,7.708,1.723,accent,5)
  }else if(id==='atlas'){
    // Left of the entrance an existing projecting loggia shelters the
    // sailing board. Let its leaded glass and quatrefoils do the work.
    if(s===1){
      boxSign(d,id,s,7.33,4.649,5.319,.993,.732,1)
      ribs(ctx,d,7.828,3.926,7.93,1.962,accent,5)
    }
  }else if(id==='savoy'){
    boxSign(d,id,s,s*7.622,4.695,s>0?4.388:5.152,.846,.621,2)
    ribs(ctx,d,s*7.496,3.947,8.643,2.195,accent,6)
    for(const x of [3.007,6.025,9.043,12.071]){
      const u=s*x
      d.block(u,5.749,.423,.241,1.11,.269,brass,'metal',.047)
      d.panel(u,5.782,.562,.083,1.013,ivory,'diffuser')
    }
  }
}

export function house(ctx,d,id,fine) {
  if(!fine&&id!=='regent'&&id!=='airmail'&&id!=='club'&&id!=='express'){
    const letters={width:24.273,from:3.936,rise:id==='hall'?7.083:6.342,depth:1.152}
    register(ctx,d,letters)
  }
  if(id==='airmail')return airmail(ctx,d,fine)
  if(id==='regent')return regent(ctx,d,fine)
  if(['club','express','fleurs','aurore'].includes(id))return lowerMadison(ctx,d,id,fine)
  if(id==='jazz')return longPlay(ctx,d,fine)
  if(id==='flowers'||id==='arbour')return florist(ctx,d,id,fine)
  const spec=profiles[id]
  const {style,art,accent}=spec
  if(fine){
    for(const s of side)counters(d,id,style,s)
    return
  }
  art(ctx,d)
  if(id!=='hall')register(ctx,d,spec)
  blinds(ctx,d,id)
  for(const s of side){
    if(style===1)radio(ctx,d,s,id,accent)
    else shop(ctx,d,s,id,accent)
  }
}
