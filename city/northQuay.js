import { RailDraft,railFinishes } from './terminalFinish.js'
import { plate } from './northPrint.js'
import { postOffice } from './northPost.js'
import { caravan } from './northCaravan.js'
import { palmCourt } from './northPalm.js'
import { sortingGallery, luggageArch, gantry } from './northBridge.js'
import { returnLine, mail } from './northRelay.js'
import { postalCounters, yard, palms } from './northCounters.js'
import { wireApproach, courtApproach, caravanApproach } from './northApproach.js'
import { recordRow, silkRow, radioRow, exchangeRow } from './northArcades.js'
import { exchange } from './northExchange.js'

// The three old frontage shells remain in place. Give each its own
// draw distance; an observer on the quay can see the terminal crowns
// across the intersections but never from the underground platform.
export function buildNorthQuay(ctx) {
  if(!ctx.art)return
  const materials={...railFinishes(ctx),northInk:plate(ctx.ink)},cells=[]
  function bay(name,x,z,y,draw,extent=154,mirror=88) {
    const d=new RailDraft(materials,'North Quay • '+name)
    let bind
    d.at(x,y,z,0,()=>{bind=draw(ctx,d)})
    const group=d.finish(ctx.scene)
    const drive=bind?.(group)
    ctx.reflectionLimits.push({mesh:group,x,z,range:mirror})
    cells.push({group,x,z,max:extent*extent,corridor:draw===returnLine?87:43})
    return drive
  }
  bay('Western Wire',24,-178.793,.12,postOffice,196)
  bay('Caravan',72,-178.793,.12,caravan,178)
  bay('Palm Court',-24,-178.793,.12,palmCourt,168)
  bay('Mail exchange',-45.866,-168,0,sortingGallery,208)
  bay('Left luggage',-86.384,-168,0,luggageArch,183)
  bay('Telegraph bridge',47.954,-168,0,gantry,188)
  const indicate=bay('Aerial post',0,-159.986,0,returnLine,198,103)
  bay('Poste restante',24,-178.793,.12,postalCounters,59,36)
  bay('Freight hall',72,-178.793,.12,yard,78,51)
  bay('Orchid bar',-24,-178.793,.12,palms,58,32)
  bay('Line insulators',24,-151.827,0,wireApproach,116,56)
  bay('Moon flowers',-24,-147.211,0,courtApproach,106,58)
  bay('Textile market',72,-150.337,0,caravanApproach,134,59)
  bay('Shellac and Fleurs',0,-168,0,recordRow,92,46)
  bay('Silk merchants',48,-168,0,silkRow,92,46)
  bay('Broadcast row',-48,-168,0,radioRow,92,46)
  bay('West arcade',-96,-168,0,exchangeRow,92,46)
  bay('The Exchange',-120,-178.793,.12,exchange,187)
  mail(ctx,materials,indicate)
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    // From ground level south of the last cross street, two different
    // avenues are separated by a whole block. Keep a margin on both sides
    // for diagonal sightlines and the glasshouse. Never apply this rule
    // from the aerial route or from either pavement of North Quay.
    const south=p.z> -128&&p.y<16
    for(const site of cells){
      const dx=p.x-site.x,dz=p.z-site.z
      site.group.visible=p.y> -1.4&&(!south||Math.abs(dx)<site.corridor)
        &&dx*dx+dz*dz<site.max
    }
  })
}
