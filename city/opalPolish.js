import { DoubleSide } from 'three'

// The original scans are packed roughness, normal and reflected light.
// Reuse their GPU textures and existing material batches. Profiles are
// repeat, relief, median roughness and tone contrast in sampledFinish().
export function opalPolish(ctx,finish='street',base=ctx.materials){
  if(!ctx.art||!base.metal?.userData?.veins?.isTexture||!ctx.ink)return base
  const crown=finish==='crest',inside=finish==='salon'
  const sheet=(part,profile,lit,rim,metal,extra)=>ctx.ink(0xffffff,{
    vertexColors:true,scan:base[part].userData.veins,profile,lit,rim,metal,...extra
  })
  return Object.assign(Object.create(base),{
    ...base,
    // Satin brass behind the hand rail, a finer grind where the weather
    // cannot reach, near-polished alloy on roof ornaments and blade signs.
    metal:sheet('metal',crown?[1.25,1.11,.342,1.947]:inside?[1.602,1.31,.404,1.989]:[1.35,1.404,.45,2.033],.716,.287,.452),
    marble:sheet('marble',inside?[.647,1.711,.321,2.027]:[.714,2.21,.413,2.411],.697,.246,.224),
    velvet:sheet('velvet',[2.661,1.872,.813,2.128],.796,.263,0),
    // Opaline glass has fine inclusions and a lightly rippled skin.
    // Use the white mineral scan here too. Filament bulbs and the actual
    // text on the signs retain their own flat radiance and sharp lettering.
    shade:sheet('slab',[.943,2.263,.363,1.385],.141,.132,.057,{emissive:.705,side:DoubleSide})
  })
}
