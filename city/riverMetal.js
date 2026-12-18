import {quarterSurface} from './quarterSurface.js'
import * as THREE from 'three'

// The steel shell is stove enamel, the trim is brass, the louvers are
// backlit glass and the striped canvas is open underneath the hem.
// They share lighting but have different relief and reflection widths.
export function pierSurfaces(ctx){
  if(ctx.pierSurfaces)return ctx.pierSurfaces
  const m=ctx.materials
  const surface=(k,profile,lit,rim,metal,emissive=0)=>ctx.ink(0xffffff,{
    vertexColors:true,side:THREE.DoubleSide,lit,rim,metal,emissive,
    scan:m[k]?.userData?.veins,profile
  })
  ctx.pierSurfaces={
    ...m,...quarterSurface(ctx),
    canvas:surface('velvet',[1.797,1.37,.791,2.14],.784,.17,0,.089),
    shell:surface('enamel',[.631,1.65,.577,2.23],.78,.247,.236),
    inlay:surface('metal',[.81,1.25,.387,1.468],.51,.275,.375,.211),
    brass:surface('metal',[.661,.971,.307,1.62],.693,.464,.583),
    shade:surface('slab',[.468,.605,.418,1.276],.26,.13,.055,.738),
    marble:surface('marble',[.415,1.36,.411,2.523],.81,.167,.202)
  }
  return ctx.pierSurfaces
}

// The paper in the illuminated boxes picks up a trace of the street,
// especially across the dark areas of an illustrated glass panel.
export function glassPrint(ctx,plate) {
  if(!plate.map)return plate
  return ctx.ink(0xffffff,{map:plate.map,lit:.268,rim:.117,metal:.146,
    vertexColors:true,side:THREE.DoubleSide,emissive:.183,
    scan:ctx.materials.enamel.userData?.veins,profile:[1.814,.609,.42,1.026]})
}
