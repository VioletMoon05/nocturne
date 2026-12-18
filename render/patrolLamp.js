import * as THREE from 'three'

// The patrol and the loading pass must build the same shader keys. No
// officer is spawned and no mutable face is shared during precompilation.
export function patrolLens(ink){
  return ink(0xffffff,{
    vertexColors:true,emissive:1.18,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending
  })
}

// Chromium on Windows can defer the native vertex layout until its
// first draw. Expose one triangle in the officer’s actual data format,
// beyond every camera’s far plane, on the opening frame only.
export function rehearsePatrol(scene,wardrobe){
  const sample=wardrobe?.getObjectByName('Dispatch • rehearsal')
  if(!sample)return
  const panel=sample.geometry.clone()
  panel.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(9).fill(1),3))
  panel.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1],2))
  panel.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(new Uint16Array(12),4))
  panel.setAttribute('skinWeight',new THREE.Float32BufferAttribute([1,0,0,0,1,0,0,0,1,0,0,0],4))
  panel.setIndex([0,1,2])
  const mesh=new THREE.SkinnedMesh(panel,sample.material)
  const bone=new THREE.Bone()
  mesh.add(bone)
  mesh.bind(new THREE.Skeleton([bone]))
  mesh.frustumCulled=false
  mesh.position.y=10000
  const original=mesh.material.map
  const blank=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1)
  blank.colorSpace=original.colorSpace
  blank.needsUpdate=true
  mesh.material.map=blank
  scene.add(mesh)
  return ()=>{
    scene.remove(mesh)
    mesh.material.map=original
    blank.dispose()
    mesh.skeleton.dispose()
    panel.dispose()
  }
}

// The patrolman keeps the same face from the steering wheel to the pavement.
// Reflect the instrument cluster in the visor's shade without spending one
// of the street lights on a source smaller than the windscreen.
export function patrolLight(material,actor) {
  const face=material.userData.expression
  if(!face)return
  const setup=material.onBeforeCompile
  const intensity=face.uniforms.instrumentFill={value:0}
  const update=face.update
  if(actor)face.update=time=>{
    update(time)
    intensity.value=actor.seatedPatrol?(actor.instrument??1):0
    if(actor.defeated||actor.down){
      face.uniforms.ahGlance.value.set([1,0,0,0])
      face.uniforms.ahWords.value.fill(0)
    }
  }
  material.customProgramCacheKey=()=> 'nocturne:patrol:'+face.program
  material.onBeforeCompile=shader=>{
    setup(shader)
    shader.fragmentShader='uniform float instrumentFill;\n'+shader.fragmentShader.replace(
      'outgoingLight = paint(expressionColor(outgoingLight));',`
        vec3 coatColor=expressionColor(outgoingLight);
        float y=ahRest.y-ahEyes.y;
        float visor=smoothstep(-152.,-85.,y)*(1.-smoothstep(26.,57.,y));
        float beam=smoothstep(-1.,78.,ahRest.z+.46*ahRest.x);
        float soft=.67+.33*smoothstep(-.76,.71,-nFace.y);
        float dial=instrumentFill*visor*beam*soft;
        outgoingLight=paint(coatColor)+dial*(coatColor*vec3(.64,.39,.22)+vec3(.012,.006,.003));`)
  }
}
