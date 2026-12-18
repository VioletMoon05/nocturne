import * as THREE from 'three'
import { Form } from './form.js'
import { art } from '../render/atelier.js'
import { tenor } from './tenor.js'
import { martingale } from './martingale.js'
import { satinNormals } from './satinNormals.js'
import { pose, rigFigure } from './gesture.js'
import { castStream, loadCast } from './castStream.js'

const files={
  cavalier:new URL('./noctambule.glb',import.meta.url).href,
  carmine:new URL('./carmine.glb',import.meta.url).href,
  bartender:new URL('./goldenhour.glb',import.meta.url).href,
  lady:new URL('./rouge.glb',import.meta.url).href,
  sax:new URL('./bluehour.glb',import.meta.url).href,
  sentinel:new URL('./noctambule.glb',import.meta.url).href,
  hero:new URL('./boulevard.glb',import.meta.url).href,
  watch:new URL('./bluehour.glb',import.meta.url).href,
}

function ornaments(f,ink) {
  const ivory=0xead594,sapphire=0x3f6be9,wire=0xac8755,ice=0xfff2ba
  const metal=ink(0xffffff,{vertexColors:true,portrait:true,portraitRole:'lady',
    portraitPart:'metal',lit:1,rim:.73,metal:.83,side:THREE.DoubleSide})
  function pin(bone,form,name) {
    const jewel=new THREE.Mesh(form.surface(),metal)
    jewel.name=name
    jewel.position.copy(bone.rest).negate()
    bone.node.add(jewel)
    return jewel
  }
  // The drops sit over the small pearl studs in the sculpt. A tapered
  // claw setting leaves an edge of enamel exposed below the waved hair.
  const drops=new Form()
  for(const s of [-1,1]){
    const x=s*.072,y=1.573,z=.015
    drops.oval(x,y,z,.0061,.008,.0087,ivory,12,6)
    drops.oval(x+s*.004,y,z+.001,.0058,.0063,.0064,sapphire,8,5)
    drops.sweep([[x,y-.004,z],[x+s*.003,y-.016,z+.002]],.00125,ivory,5)
    drops.oval(x+s*.002,y-.011,z+.002,.0033,.0037,.0033,ice,8,5)
    drops.loft([[y-.034,.001,.001,z+.003,x+s*.004],
      [y-.031,.0057,.0059,z+.003,x+s*.004],
      [y-.025,.008,.0081,z+.003,x+s*.004],
      [y-.017,.0054,.0058,z+.002,x+s*.003],
      [y-.013,.0024,.0024,z+.002,x+s*.003]],(a,i)=>i===3?ivory:sapphire,8)
  }
  const clasp=new Form()
  function diamond(w,h,z,r,color) {
    const cy=1.145
    clasp.stroke([[0,cy+h,z],[w,cy,z-.004],[0,cy-h,z],[-w,cy,z-.004],[0,cy+h,z]],r,color,8)
  }
  diamond(.032,.021,.1118,.0028,wire)
  diamond(.029,.019,.113,.0016,ice)
  diamond(.021,.014,.114,.0021,ivory)
  clasp.oval(0,1.145,.1126,.0091,.0081,.0041,ivory,10,6)
  clasp.oval(0,1.145,.115,.005,.005,.0029,sapphire,8,5)
  f.jewels=[pin(f.b.Head,drops,'Nocturne • sapphires'),pin(f.b.Waist,clasp,'Nocturne • dress clip')]
}

function bracelets(f,ink) {
  const gold=0xead594,ice=0xffffee,blue=0x334fbe
  const finish=ink(0xffffff,{portrait:true,portraitRole:'lady',portraitPart:'metal',vertexColors:true,
    side:THREE.DoubleSide,lit:1,rim:.76,metal:.81})
  f.jewels=[]
  for(const arm of [f.r,f.l]) {
    const g=new Form()
    const normal=arm.forearm.clone().normalize()
    const side=normal.clone().cross(new THREE.Vector3(0,0,1)).normalize()
    const front=side.clone().cross(normal)
    const point=(theta,offset=0,r=.0282)=>{
      const p=arm.wrist.rest.clone().sub(arm.twist.rest)
      p.addScaledVector(normal,-.026+offset)
      p.addScaledVector(side,r*Math.cos(theta)).addScaledVector(front,r*Math.sin(theta))
      return p.toArray()
    }
    for(const sign of [-1,1]){
      const loop=Array.from({length:33},(_,i)=>point(i*Math.PI/16,sign*.006))
      g.stroke(loop,.0024,gold,6)
    }
    for(let i=0;i<18;i++) {
      const p=point(i*Math.PI/9)
      g.oval(...p,.0063,.0069,.0061,i%3===0?blue:ice,8,5)
    }
    const band=new THREE.Mesh(g.surface(),finish)
    band.name='Nocturne • diamond bracelet'
    arm.twist.node.add(band)
    f.jewels.push(band)
  }
}

function smoke(ink) {
  const g=new Form()
  g.sweep([[0,0,-.019],[0,0,.004]],.0042,0xac6e48,12)
  g.sweep([[0,0,.004],[0,0,.066],[0,0,.079]],.0041,0xf8dbb3,12)
  g.sweep([[0,0,.079],[0,0,.084],[0,0,.086,.0027]],.0046,0xff6025,12)
  const prop=new THREE.Mesh(g.surface(),ink(0xffffff,{lit:.63,rim:.74,vertexColors:true,emissive:.54}))
  prop.name='Nocturne • cigarette'
  return prop
}

function instrument(brass) {
  const model=new Form(false)
  tenor(model,0)
  for(let i=1;i<model.positions.length;i+=3) {
    const y=model.positions[i]
    model.positions[i]+=.116*Math.max(0,1.574-y)
  }
  const mesh=new THREE.Mesh(model.surface(),brass)
  mesh.name='Nocturne • the solo'
  return mesh
}

function casework(ink) {
  const g=new Form(false)
  const blue=0x131c38,jet=0x090d22,edge=0x394971,gold=0xd59753
  const square=(p,a)=>{
    p[0]*=1+.21*Math.abs(Math.cos(a))
    p[2]*=1+.21*Math.abs(Math.sin(a))
  }
  g.loft([[-.234,.079,.027],[-.229,.084,.033],[-.216,.086,.038],[-.089,.08,.027],
    [-.071,.075,.018],[-.068,.068,.014]],(a,j)=>j<2?jet:blue,32,square)
  for (const side of [-1,1]) {
    g.stroke([[-.068,-.074,.013*side],[-.075,-.09,.02*side],
      [-.078,-.216,.028*side],[0,-.227,.036*side],[.078,-.216,.028*side],
      [.075,-.09,.02*side],[.068,-.074,.013*side]],.0018,edge,6,40)
    g.stroke([[-.061,-.073,side*.009],[-.054,-.023,.011*side],
      [0,.003,.005*side],[.054,-.023,.011*side],[.061,-.073,.009*side]],.0047,jet,8,20)
    g.oval(side*.062,-.072,0,.0066,.007,.016,gold,12,6)
  }
  g.stroke([[-.073,-.069,0],[.073,-.069,0]],.0034,gold,7)
  g.oval(0,-.065,0,.011,.009,.013,0xf4bf6d,16,8)
  g.loft([[-.119,.011,.004,-.037],[-.104,.011,.004,-.036]],gold,8)
  g.loft([[-.177,.005,.004,-.035],[-.104,.008,.005,-.036]],jet,8)
  const piece=new THREE.Mesh(g.surface(),ink(0xffffff,{vertexColors:true,lit:.72,rim:.72,metal:.54,side:THREE.DoubleSide}))
  piece.name='Nocturne • clasp'
  return piece
}

// Keep the original role skeleton as a control rig. Its public scene node
// still owns the costume, reflection and contact pass after the fitting.
export function principal(style,x) {
  return !!files[style.role] && !style.club && (style.role!=='watch'||x<=-7)
}

function wardrobe(renderer=null) {
  const assets=new Map()
  function reserve(file) {
    if(!assets.has(file))assets.set(file,loadCast(file,file===files.hero?'high':'auto').then(g=>{
      let source
      g.scene.traverse(n=>{if(n.isSkinnedMesh)source=n})
      if(!source)throw Error('Character file has no rig')
      if(file===files.hero)martingale(source)
      satinNormals(source.geometry)
      if(source.material.normalMap)source.material.normalMap.anisotropy=4
      source.material.map.colorSpace=THREE.SRGBColorSpace
      source.material.map.anisotropy=4
      renderer?.initTexture(source.material.map)
      return source
    }))
    return assets.get(file)
  }
  return {assets,reserve}
}

let early=null
// Give the player the first request, independent of all other cast work.
// The upper floors can wait until the first street view has been drawn.
export function preloadWardrobe(renderer=null) {
  if(!art||!globalThis.document)return
  early??=wardrobe(renderer)
  return Promise.allSettled([early.reserve(files.hero)])
}

export function atelier({scene,ink,brass}) {
  const {assets,reserve}=early??wardrobe()
  const stream=castStream(scene)
  early=null
  const costumes=[]
  let live=true
  function fit(actor) {
    const role=actor.style.role,file=files[role]
    if(!globalThis.document||!principal(actor.style,actor.position.x))return
    const parent=actor.mesh
    parent.userData.fitting='loading'
    async function dress(){
      const source=await reserve(file)
      if(!live)return
      const bones=[]
      for(const old of source.skeleton.bones) {
        const bone=new THREE.Bone()
        bone.name=old.name
        bone.position.copy(old.position)
        const i=source.skeleton.bones.indexOf(old.parent)
        ;(i<0?parent:bones[i]).add(bone)
        bones.push(bone)
      }
      const rig=new THREE.Skeleton(bones,source.skeleton.boneInverses)
      const detail=rigFigure(parent,bones,source.userData)
      if(role==='bartender')bracelets(detail,ink)
      if(role==='lady') {
        ornaments(detail,ink)
        detail.bag=casework(ink)
        scene.add(detail.bag)
      }
      if(role==='sentinel') {
        detail.cigarette=smoke(ink)
        detail.ember=new THREE.Vector3()
        scene.add(detail.cigarette)
      }
      if(role==='sax') {
        detail.horn=instrument(brass)
        scene.add(detail.horn)
      }
      const material=ink(0xffffff,{map:source.material.map,sculpt:source.material.normalMap,lit:1,rim:.73,
        portrait:true,portraitRole:role==='cavalier'?'sentinel':role,
        dance:!!actor.style.dance,carmine:role==='carmine',side:THREE.DoubleSide})
      parent.skeleton.dispose()
      parent.geometry=source.geometry
      parent.material=material
      parent.bind(rig,new THREE.Matrix4())
      actor.figure=detail
      material.userData.expression?.follow?.(actor)
      pose(detail,role,0,null,actor)
      for(const prop of [detail.horn,detail.bag,detail.cigarette])if(prop)prop.visible=parent.visible
      parent.userData.fitting='ready'
      costumes.push(detail)
    }
    actor.fitting=stream.fit(actor,dress,true).catch(e=>{
      parent.userData.fitting='unavailable'
      console.warn('Could not fit '+role,e)
    })
  }
  function dispose() {
    live=false
    for(const piece of costumes)for(const prop of [piece.horn,piece.bag,piece.cigarette,...(piece.jewels||[])])if(prop){
      prop.removeFromParent()
      prop.geometry.dispose()
    }
    for(const asset of assets.values())asset.then(s=>{
      s.geometry.dispose()
      s.skeleton.dispose()
      s.material.map.dispose()
      s.material.normalMap?.dispose()
      s.material.dispose()
    }).catch(()=>{})
    assets.clear()
  }
  return {fit,dispose}
}

export function perform(actor,time,score,dt) {
  const f=actor.figure
  if(f.cigarette)f.cigarette.visible=f.parent.visible
  if(f.horn)f.horn.visible=f.parent.visible
  if(f.bag)f.bag.visible=f.parent.visible
  if(f.parent.visible||actor.style.role==='hero')pose(f,actor.style.role,time,score,actor,dt)
}
