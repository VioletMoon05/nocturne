import { serviceIronwork } from './lineSide.js'
import { pressings } from './larkFoundry.js'
import { signalBridge } from './larkSignals.js'
import { larkMaterials } from './larkCraft.js'
import { coaches } from './larkRolling.js'
import { buildLark } from './lark.js'
import { larkInk } from './larkBrass.js'
import { viaduct } from './larkTrack.js'
import { platformsAndStairs } from './larkStation.js'

export function buildLine(ctx){
  const {train,regional}=buildLark(ctx)
  larkInk(ctx)
  larkMaterials(ctx)
  pressings(ctx)
  const lattice=viaduct(ctx)
  platformsAndStairs(ctx)
  coaches(ctx,train,regional,lattice)
  signalBridge(ctx,train,regional)
  serviceIronwork(ctx)
}
