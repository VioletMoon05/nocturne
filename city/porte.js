import { HALF } from './draft.js'
import { label } from './finishes.js'
import { lamp } from './ornament.js'
import { navy, black, slate, edge, frame, wash, ironWindow } from './lapidary.js'

// A low, dark hood shades the glass lift. The slots in this cap follow
// both vertical guideways. Its underside picks up the crimson of the lobby.
export function arrivalCourt(ctx,d) {
  d.at(0,0,17.221,0,()=>{
    ctx.nav.wall(...d.world(0,3.5,-.013),5.202,.947,.486)
    ctx.nav.wall(...d.world(0,4.381,.54),5.833,.62,1.501)
    d.block(0,3.512,-.036,5.17,1.021,.374,0x12192d,'marble',.126)
    d.block(0,3.588,.151,5.071,.832,.079,black,'stone',.049)
    frame(d,0,3.594,.188,4.923,.827,true)
    label(d,2,0,3.693,.215,3.829,.649,0xe1b185)
    d.block(0,4.479,.522,5.739,.27,1.364,navy,'marble',.247)
    d.block(0,4.728,.522,5.81,.063,1.442,slate,'marble',.261)
    d.block(0,4.788,.522,5.757,.113,1.403,black,'metal',.25)
    d.block(0,4.417,.493,5.617,.075,1.261,0x431b2e,'shade',.249)
    d.block(0,4.406,.461,5.31,.022,1.123,0x140915,'shade',.207)
    for(const s of [-1,1]) {
      ctx.nav.wall(...d.world(s*2.295,.03,-.025),.45,3.51,.301)
      d.block(s*2.445,4.479,-2.142,.827,.31,4.121,navy,'marble',.055)
      d.block(s*2.426,4.704,-2.142,.839,.084,4.14,slate,'marble',.058)
      d.block(s*2.441,4.443,-2.142,.724,.054,4.131,0x361629,'shade',.081)
      d.block(s*2.292,.087,-.164,.385,3.414,.342,0x101a33,'marble',.066)
      d.block(s*2.289,.021,-.176,.416,.266,.381,navy,'marble',.049)
      d.panel(s*2.278,.351,.017,.099,3.114,black,'dark')
      for(const j of [-1,1])d.panel(s*2.278+j*.067,.344,.016,.021,3.133,0x303e61,'marble')
      d.block(s*2.28,1.166,.041,.119,.397,.077,0x3f2a2c,'metal')
      d.ball(s*2.28,1.406,.079,.034,.034,.026,0xffbe73,'lamp',8)
      d.at(s*2.226,0,-2.237,s*HALF,()=>{
        d.block(0,3.527,-.045,4.179,.921,.204,0x0b1225,'marble')
        frame(d,0,3.586,.062,3.901,.814)
        for(const sign of [-1,1])d.block(sign*1.723,.03,0,.168,4.479,.157,black,'dark')
        wash(d,0,3.747,.077,3.617,.492,0x43122b,0x1d0b1a)
        for(let j=-5;j<=5;j++)d.block(j*.318,3.727,.076,.054,.553,.056,black,'dark')
        ironWindow(d,0,.522,.047,3.447,2.736,false)
      })
    }
    lamp(ctx,0,3.178,17.458,0xffb477,3.571,.183,5.226,1.263)
  })
}
