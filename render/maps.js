import * as THREE from 'three'

// Decode large data maps asynchronously. In the loggia neither is sampled.
// Queue the two transfers on different frames, away from the opening draw.
// Direct street arrivals can use the first two frames. Both are retained for later visits.
export function loadField(url,name,mips,field,ready,pending) {
  if(typeof document==='undefined'||!document.createElementNS)return
  function dress(texture) {
    texture.name=name
    texture.colorSpace=THREE.NoColorSpace
    texture.flipY=false
    texture.generateMipmaps=mips
    texture.magFilter=THREE.LinearFilter
    texture.minFilter=mips?THREE.LinearMipmapLinearFilter:THREE.LinearFilter
    texture.needsUpdate=true
    pending.push({texture,field,ready})
  }
  function fallback(){new THREE.TextureLoader().load(url,dress)}
  if(typeof createImageBitmap!=='function'||typeof fetch!=='function')return fallback()
  fetch(url).then(response=>{
    if(!response.ok)throw Error('Field unavailable')
    return response.blob()
  }).then(data=>createImageBitmap(data,{colorSpaceConversion:'none',premultiplyAlpha:'none'}))
    .then(bitmap=>dress(new THREE.Texture(bitmap)),fallback)
}

export function approachStreet(renderer,pending,height,time) {
  if(!pending.length||(height>75&&time<1.25))return
  // Publish a field only once its whole texture is ready for use.
  const map=pending.shift()
  renderer.initTexture(map.texture)
  map.field.value=map.texture
  map.ready.value=1
}
