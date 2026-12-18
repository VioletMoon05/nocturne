import * as THREE from 'three'
import {eveningPaper} from './tramEdition.js'

// Use the regular street cast and its loaded costume textures. These four
// seats have a second pool of warm light from the brass reading lamps.
export function fitLocalSeat(actor,house){
  if(!house)return
  let closed=false
  const {ink,release}=house
  release.push(()=>{closed=true})
  if(actor.fitting)actor.fitting=actor.fitting.then(()=>{
    const {mesh}=actor
    if(closed||!mesh.material?.map||!mesh.userData.company)return
    const cloth=ink(0xffebda,{map:mesh.material.map,lit:.97,rim:.758,emissive:.124,
      portrait:true,portraitRole:mesh.userData.company,portraitSeat:mesh.id,
      vertexColors:true,side:THREE.DoubleSide})
    cloth.userData.expression?.follow?.(actor)
    mesh.material=cloth
  })
  if(!actor.style.loosePages)return
  // Fit the open folio to both bent thumbs in the reader's chest bind
  // space. Keep the grip fixed when the page tips lift in a crosswind.
  const mount=new THREE.Group()
  mount.position.set(0,.172,.1036)
  mount.scale.set(1.165,1.156,.8275)
  actor.bones[actor.rig.chest].add(mount)
  const flutter=eveningPaper(mount,.267,0,0)
  const leaf=mount.children[0]
  leaf.name='The Lark • late edition'
  release.push(()=>{
    mount.removeFromParent()
    leaf.geometry.dispose()
    leaf.material.map.dispose()
    leaf.material.dispose()
  })
  return (time,swing,wait,z)=>{
    mount.visible=actor.mesh.geometry===actor.close
    if(mount.visible)flutter(time,swing,wait,z)
  }
}
