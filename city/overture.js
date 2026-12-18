import { tint } from './draft.js'
import { lamp } from './ornament.js'
import { label } from './finishes.js'
import { opalValance } from './opalValance.js'
import { bay } from './sight.js'
import { opalRoundel } from './opalRoundel.js'
import { opalCorona } from './opalCorona.js'
import { opalToast } from './opalToast.js'
import { opalHotel } from './opalHotel.js'
import { opalLustre } from './opalLustre.js'
import { hallHardware, leadlights, hotelCoping } from './opalJamb.js'
import { black, navy, slate, edge, paint, wash, frame, pier, sill, ironWindow, lancet, lunette } from './lapidary.js'

const claret=0x801936
const darkRed=0x291321
const darkStone=0x11192f

export function door(ctx,d,side,fitted=false) {
  // The leaf is open inward. Both handles, its kick plate and the thick
  // wooden stiles turn around the hinge in the same coordinate system.
  d.at(side*1.221,0,12.947,-side*1.213,()=>{
    if(fitted)hallHardware(d,side)
    const v=-side*.556
    for(const f of [.061,.239,.418,.596,.776,.931]) {
      const [x,y,z]=d.world(v*f*2,0,0)
      ctx.nav.wall(x,y,z,.238,2.999,.238,true)
    }
    d.panel(v,.064,0,1.086,2.826,0xc84c56,'glass')
    d.block(v,.027,0,1.084,.356,.086,darkRed,'marble')
    frame(d,v,.054,.051,1.044,.307,true)
    for(const t of [-1,1]){
      d.block(v+t*.521,.009,0,.079,2.974,.111,0x180e1d,'stone')
      d.panel(v+t*.481,.083,.056,.009,2.815,0x6c3332,'metal')
    }
    for(const h of [.371,1.241,2.083,2.892])d.block(v,h,0,1.077,.061,.087,0x170f19,'metal')
    d.block(v,.392,.016,.043,2.563,.074,0x160e1c,'metal')
    const u=v-side*.424
    for(const s of [-1,1])ctx.nav.wall(...d.world(u,0,s*.113),.13,1.916,.13,true)
    for(const s of [-1,1]) {
      d.block(u,.946,s*.055,.065,.808,.043,0x48292f,'metal')
      d.rod([u,1.046,s*.127],[u,1.592,s*.127],.018,0xa26748,'metal',7)
      for(const y of [1.041,1.596])d.rod([u,y,.132*s],[u,y,.074*s],.024,0x764639,'metal',7)
    }
  })
}

// Side windows preserve the actual salon behind them. Black edges at each
// mullion frame the low lamps as the player crosses the curb.
function salon(ctx,d,x,obstacle) {
  const z=12.973,w=2.876
  d.block(x,.001,12.943,w,.507,.269,navy,'marble')
  sill(d,x,.477,z+.018,w+.191)
  d.panel(x,.523,z,w,4.806,0xd7524f,'glass')
  ironWindow(d,x,.589,z+.062,w,4.762)
  for(const s of [-1,1]) {
    d.block(x+s*w*.497,0,z+.118,.139,6.598,.347,black,'marble')
    d.panel(x+s*w*.492,.551,z+.298,.049,4.818,0x384061,'marble')
  }
  d.block(x,5.234,z,w,1.462,.297,navy,'marble')
  frame(d,x,5.402,z+.159,w-.178,.971)
  d.block(x,5.164,z+.129,w,.186,.289,0x151f3a,'marble',.031)
  d.block(x,5.231,z+.124,w,.031,.35,edge,'marble',.021)
  d.block(x,6.449,z+.093,w,.164,.198,black,'marble')
  obstacle(ctx,d,x,12.981,w+.091,6.623,.478)
}

// The two principal piers are continuous with the ribs of the tower.
// A single light appears on the outer jamb of each entrance.
function gateway(ctx,d,x,obstacle) {
  d.at(x,0,0,0,()=>{
    const arch=3.624
    const z=13.061
    for(const side of [-1,1]) {
      door(ctx,d,side,true)
      d.block(side*1.317,.023,12.927,.153,3.394,.482,0x0e0c18,'marble',.037)
      d.block(side*1.301,.021,13.17,.083,3.426,.084,0x38202c,'stone')
      d.panel(side*1.266,.114,13.22,.013,3.227,0x8b3e40,'metal')
      // Ruby sidelights, with the light concentrated near the floor.
      const u=side*1.734
      d.block(u,.013,12.985,.788,.466,.346,darkRed,'marble')
      d.block(u,.449,z,.776,.104,.276,black,'metal')
      wash(d,u,.539,z,.753,1.448,0x42172c,0x96203b)
      wash(d,u,1.987,z,.753,1.63,0x96203b,0x361126)
      d.block(u,.519,z+.059,.066,2.981,.102,0x100b19,'dark')
      for(const y of [1.216,2.079,2.921])d.block(u,y,z+.047,.749,.064,.112,black,'dark')
      d.block(side*2.201,.001,13.064,.225,arch,.429,0x23172b,'marble')
      d.block(side*2.309,.027,13.249,.136,arch,.141,0x0a0d1a,'metal')
      d.panel(side*2.177,.116,13.289,.109,3.473,0x47212e,'shade')
      d.panel(side*2.123,.116,13.292,.017,3.473,0x853d3b,'shade')
      d.block(side*2.529,.026,13.105,.098,10.99,.393,black,'marble')
      d.block(side*2.365,3.636,13.115,.248,7.514,.301,0x121b31,'marble')
      const outer=Math.sign(x)===side
      const shaft=side*(outer?2.765:2.8)
      pier(d,shaft,13.508,.878,11.318)
      obstacle(ctx,d,shaft,13.264,1.09,11.37,.858)
      if(outer) {
        lancet(ctx,d,shaft,2.837,13.81,1.325)
        ctx.nav.wall(...d.world(shaft,2.095,13.833),.342,1.543,.328)
      }
      obstacle(ctx,d,u,12.999,1.162,6.63,.681)
    }
    d.block(0,2.935,12.981,2.596,.098,.264,0x140d1c,'stone')
    d.block(0,2.969,13.098,2.794,.068,.091,0x080b19,'metal')
    wash(d,0,3.03,z,2.639,.555,0x732038,0x401528)
    for(let i=-2;i<=2;i++)d.block(.436*i,3.024,z+.041,.058,.578,.106,black,'dark')
    lunette(d,0,arch,z,4.194,6.347,claret,true)
    leadlights(d)
    d.block(0,6.324,13.138,4.872,.521,.308,0x0c1223,'marble')
    d.block(0,6.333,13.314,4.892,.073,.082,edge,'marble')
    d.block(0,6.409,13.27,4.922,.091,.119,black,'dark')
    // Higher paired lights are the red sash seen above the balcony doors.
    d.block(0,6.644,13.298,4.886,4.802,.364,navy,'marble')
    sill(d,0,6.621,13.544,4.904,true)
    for(const s of [-1,1]) {
      const u=s*1.023
      frame(d,u,7.313,13.517,1.819,3.628)
      wash(d,u,7.466,13.517,1.527,3.311,0x571b30,0x240f23)
      for(const t of [-.5,-.167,.167,.5])d.block(u+t*1.5,7.453,13.568,.082,3.338,.087,black,'dark')
      for(const y of [8.439,9.626])d.block(u,y,13.582,1.489,.071,.099,black,'dark')
    }
    // A claret runner and blue stone thresholds, flush with the walk.
    // The return slices pick up the horizontal seams on the jambs.
    d.block(0,.013,11.961,2.361,.01,2.086,0x360d1e,'velvet')
    d.block(0,0,14.365,2.269,.012,1.337,0x3d1325,'velvet')
    for(const y of [14.31,14.739,14.853])d.block(0,.012,y,2.253,.003,.048,0x435174,'marble')
    for(let j=0;j<3;j++) {
      const y=.029-j*.006,t=13.133+.244*j
      d.block(0,y-.006,t,2.548,.006,.261,0x273459,'marble')
      d.block(0,y,t+.075,2.559,.002,.079,black,'dark')
    }
    for(const s of [-1,1])d.block(1.084*s,.012,14.349,.029,.004,1.352,0x1c1022,'velvet')
    // The paving below reflects an unseen warm interior. The dark jambs
    // stay black at the curb and only the inner brass catches this light.
    lamp(ctx,...d.world(0,2.881,12.327),0xff7140,2.583,.121,4.622,1.92)
    ctx.glow(...d.world(0,4.145,13.367),0xc52744,4.379,.146)
  })
}

export function hotelFront(ctx,d,obstacle) {
  const section=draw=>ctx.art?bay(d,draw):draw()
  section(()=>{
    d.block(0,0,12.909,4.762,6.718,.191,navy,'marble')
    d.block(0,.319,12.737,4.253,4.578,.16,darkStone,'marble')
    d.at(0,0,12.63,Math.PI,()=>label(d,0,0,3.293,.032,3.741,.608,0xdd9867))
  })
  for(const s of [-1,1])section(()=>{
    gateway(ctx,d,s*5.52,obstacle)
    salon(ctx,d,s*10.069,obstacle)
    pier(d,s*11.783,13.264,.768,6.695)
    obstacle(ctx,d,s*11.783,13.037,.952,6.731,.823)
  })
  opalHotel(ctx,d,section)
  if(ctx.art){
    section(()=>opalToast(ctx,d))
    opalCorona(ctx,d,section)
    section(()=>opalRoundel(ctx,d))
    section(()=>opalValance(ctx,d))
  }
  hotelCoping(d,section)
  opalLustre(ctx,d,section)
}
