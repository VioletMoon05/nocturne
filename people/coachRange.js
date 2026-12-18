import * as THREE from 'three'
import { sin, cos } from './form.js'
import { occupant } from './towncar.js'
import { trimFor } from './coachFinish.js'

// At a street corner the tyres are only 12–24 pixels across. Keep the
// dark edge, narrow ivory band and bright centre. The entire wheel is
// part of the instanced body at this distance.
function spokeWheel(f,s,z) {
  const ink=0x080a13,middle=0x202439,ivory=0xc4b4a4
  const band=[[-.091,.38,ink],[.061,.413,ink],[.123,.348,ink],[.127,.333,ivory],
    [.132,.266,ivory],[.131,.254,ink],[.141,.22,0x949ba6],[.123,.205,middle],
    [.11,.124,0x151b2d],[.167,.107,0x9da3b3],[.192,.036,0x394362],[.194,.002,ink]]
  f.grid(16,band.length-1,(a,j)=>{
    const [d,r]=band[j]
    return [s*(.811+d),.413+r*cos(a),z+s*r*sin(a)]
  },(a,j)=>band[j][2])
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    const p=(r,d)=>[s*.948,.413+r*cos(a+d),z+s*r*sin(a+d)]
    f.patch([p(.11,-.064),p(.211,.098),p(.211,.162),p(.11,.043)],0x666c82)
  }
}

// Transparent panes share the close coach's glass. A hat, shoulders,
// seat backs and the far side of the dark cabin give depth through them.
export function streetCabin(f,c,variant,hubs) {
  const trim=trimFor(c)
  for(const s of [-1,1]){
    for(const z of hubs)spokeWheel(f,s,z)
    const x=s*.329
    f.loft([[.659,.294,.09,-.241,x],[1.083,.28,.084,-.324,x],
      [1.153,.222,.064,-.336,x]],trim.hide,8)
    if(c.open)f.stroke([[x-.216,1.112,-.292],[x+.216,1.112,-.292]],.009,trim.welt,4)
    f.patch([[s*.65,.628,.67],[s*.65,.61,-.92],[s*.65,1.014,-.92],[s*.644,1.012,.66]],trim.edge,s>0)
  }
  if(!c.post)f.loft([[.693,.625,.124,c.taxi?-1.378:-.882],[1.103,.577,.1,c.taxi?-1.435:-.939]],trim.hide,8)
  f.loft([[.68,.64,.115,.67],[1.048,.664,.106,.663]],trim.wood,8)
  const parked=f.triangles.length
  occupant(f,c.post?4:variant,.329,-.047,true)
  return parked
}

// Like the two ranges used by the working doors, these share the same
// GPU buffers. A parked vehicle skips the driver at the end of the list.
export function section(source,start,end) {
  const g=new THREE.BufferGeometry()
  for(const [name,attr] of Object.entries(source.attributes))g.setAttribute(name,attr)
  g.userData=source.userData
  g.setIndex(source.index)
  g.setDrawRange(start,end-start)
  g.boundingSphere=source.boundingSphere
  return g
}

// A damaged car cannot use the clean fleet stamp. Keep its actual bent
// sheet metal, broken lights, missing parts and glass. Drop the expensive
// dashboard and wheel assemblies for the same cabin as the traffic.
// No copying, redenting, or changing the real car's draw range.
export function streetDamage(scene) {
  const views=new Map(),cabins=new Map()
  function cabin(g,occupied) {
    const key=g.id*2+(occupied?1:0)
    if(!cabins.has(key))cabins.set(key,section(g,g.userData.outside,occupied?g.index.count:g.userData.parked))
    return cabins.get(key)
  }
  function begin(reset=false) {
    for(const [car,view] of views) {
      view.shell.visible=false
      if(!reset&&car.damage&&view.source===car.body.geometry)continue
      view.shell.removeFromParent()
      view.shell.geometry.dispose()
      views.delete(car)
    }
  }
  function show(car,g) {
    let view=views.get(car)
    const source=car.body.geometry
    if(!view) {
      const shell=new THREE.Mesh(section(source,0,source.userData.outside),car.body.material)
      shell.matrixAutoUpdate=false
      shell.name='Damaged coachwork'
      const interior=new THREE.Mesh(cabin(g,car.occupied),car.body.material)
      const glass=new THREE.Mesh(car.windowGlass.geometry,car.windowGlass.material)
      shell.add(interior,glass)
      scene.add(shell)
      view={shell,glass,interior,source,marks:[],hits:0}
      views.set(car,view)
    }
    const {shell,glass,interior,marks}=view
    if(view.hits!==car.dents) {
      for(const m of marks)m.removeFromParent()
      marks.length=0
      for(const owner of [car,...car.panels])if(owner.scars) {
        const m=new THREE.Mesh(owner.scars.geometry,owner.scars.material)
        shell.add(m)
        marks.push(m)
      }
      view.hits=car.dents
    }
    glass.geometry=car.windowGlass.geometry
    interior.geometry=cabin(g,car.occupied)
    car.root.updateMatrix()
    car.body.updateMatrix()
    shell.matrix.multiplyMatrices(car.root.matrix,car.body.matrix)
    shell.matrixWorldNeedsUpdate=true
    shell.visible=true
  }
  function dispose() {
    begin(true)
    for(const g of cabins.values())g.dispose()
    cabins.clear()
  }
  return {begin,show,dispose}
}

// In the last stretch of the street range, let the tinted glass
// approach the blue of the distant one-piece shell. No second drawing
// of either car, no change to any of the player's opening doors.
export function trafficGlass(material) {
  if(material.userData.glassEnd)return material.userData.glassEnd
  const glassEnd=material.userData.glassEnd={value:44}
  const finish=material.onBeforeCompile
  material.customProgramCacheKey=()=> 'nocturne:traffic-glass'
  material.onBeforeCompile=shader=>{
    finish(shader)
    shader.uniforms.glassEnd=glassEnd
    shader.fragmentShader='uniform float glassEnd;\n'+shader.fragmentShader.replace(
      'outgoingLight = paint(outgoingLight);',/* glsl */ `
        float tint=smoothstep(glassEnd-11.,glassEnd-1.5,length(nWorld-cameraPosition));
        diffuseColor.a=mix(diffuseColor.a,.927,tint);
        outgoingLight=paint(outgoingLight*mix(1.,.221,tint));
      `)
  }
  return glassEnd
}
