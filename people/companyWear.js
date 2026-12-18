import * as THREE from 'three'
import { Form } from './form.js'
import { readerCollar, readerSuit, tuckNape } from './readerCollar.js'
import { chairCollar } from './chairCollar.js'
import { patrolLight } from '../render/patrolLamp.js'
import { packedBounds } from '../city/packed.js'
import { castStream, loadCast, passengerSheet } from './castStream.js'

// Measured wardrobe, one atlas and two matching silhouettes per performer.
// The same body, hand and foot controllers animate the near and far figure.
const wardrobe={
  midwinter:new URL('./midwinter.glb',import.meta.url).href,
  scarlet:new URL('./scarlet.glb',import.meta.url).href,
  lighthouse:new URL('./lighthouse.glb',import.meta.url).href,
  jules:new URL('./jules.glb',import.meta.url).href,
  amber:new URL('./amber.glb',import.meta.url).href,
  porter:new URL('./porter.glb',import.meta.url).href,
  bistro:new URL('./bistro.glb',import.meta.url).href,
  canary:new URL('./canary.glb',import.meta.url).href,
  berry:new URL('./berry.glb',import.meta.url).href,
  tweed:new URL('./tweed.glb',import.meta.url).href,
  salon:new URL('./salon.glb',import.meta.url).href,
  cornelian:new URL('./cornelian.glb',import.meta.url).href,
  driver:new URL('./driver.glb',import.meta.url).href,
  peacock:new URL('./peacock.glb',import.meta.url).href,
  violet:new URL('./violet.glb',import.meta.url).href,
  plume:new URL('./plume.glb',import.meta.url).href
}
const rooms=new WeakMap()

const service={
  pianist:'cornelian',aeronaut:'porter',reader:'amber',barber:'salon',
  customer:'cornelian',usher:'porter',concierge:'porter',waitress:'bistro'
}
const accents=[
  [1,1,1],[.76,.88,1.04],[1.07,.80,.78],[.78,.98,.86],[1.04,.84,1.02],[.7,.68,.82]
]
const colorways={
  jules:[[1,1,1],[1,1,1],[1,1,1],[1,1,1],[1,1,1],[1,1,1]],
  lighthouse:[[1,1,1],[.84,.98,1],[1,.98,.95],[1,.81,.84],[.79,.71,.97],[.49,.69,.59]],
  amber:[[1,1,1],[.78,.94,1],[.58,.72,.97],[.38,.36,.39],[.51,.77,.64],[1.08,.81,.72]],
  // The cabman's brown herringbone and the navy overcoat need to read
  // separately when both sleeves cross in the shadow of the open door.
  tweed:[[1,1,1],[1.48,.74,.72],[1.6,1,1],[2.07,1.08,.757],[.84,.87,1.18],[.53,.5,.54]],
  berry:[[1,1,1],[.56,1.36,1],[1.06,.75,.61],[.54,.95,1.49],[.54,.67,.95],[.71,.99,.81]],
  canary:[[1,1,1],[.76,1,1],[.98,.54,.52],[1.02,1.09,.88],[.46,.74,1.37],[.62,.59,.73]],
  driver:[[1,.94,.9],[.45,.51,.67],[.45,.38,.39],[.28,.3,.34],[1,.85,.76],[.3,.38,.5]],
  plume:[[.85,1,1.1],[1.6,.79,.51],[1.65,.6,1],[.61,1,.62],[1.53,.86,.57],[.37,.56,.61]],
  salon:[[.69,.63,.54],[1,1,1],[.92,.83,.7],[.37,.33,.3],[1,.94,.86],[.23,.25,.33]],
  cornelian:[[1,1,1],[.7,.84,1],[1.37,.88,.74],[.67,.88,.82],[1.04,.84,1.02],[.71,.64,.75]],
  peacock:[[1,1,1],[1.34,.84,.95],[1.58,.6,.56],[.57,.69,.86],[.98,.81,.64],[1.14,.86,1.17]],
  violet:[[1,1,1],[.95,.92,.78],[1.12,.87,.92],[.58,.9,1.09],[.52,.64,.94],[.81,.69,.62]]
}

function costume({style:s,position:p,seed}) {
  const {role:r,variant:v}=s
  if(s.dance&&!s.club)return
  if(s.gala)return s.woman?'scarlet':'midwinter'
  if(r==='maitre')return 'jules'
  if(r==='charleston')return 'lighthouse'
  if(s.celebrant&&r==='gown'&&v===2)return 'lighthouse'
  if(s.celebrant&&r==='gent'&&v===3)return 'amber'
  if(s.club)return s.woman?'violet':'cornelian'
  if(r==='gent')return s.hat?(s.street&&v===3?'amber':'driver'):v===2||v===4?'cornelian':'salon'
  if(r==='gown')return s.street?(v===4?'berry':v===1?'canary':'plume'):s.blonde||v===4?'violet':'peacock'
  if(r==='ladyClock')return 'peacock'
  if(r==='watch'&&p.x>0)return 'driver'
  const person=Math.round((s.seed??seed)/1.32)
  if(r==='walker') {
    if(s.vehicle!=null)return ['driver','tweed','amber','porter'][s.vehicle]
    if(s.item)return 'driver'
    if(!s.hat)return Math.floor(person/6)%2?'salon':'cornelian'
    return ['amber','tweed','driver','tweed','amber','driver','tweed'][(person+v)%7]
  }
  if(r==='flapper')return s.item?'plume':['canary','plume','berry','plume','canary','berry','plume'][(person+v)%7]
  if(r==='supper'||r==='cinemagoer')return ['salon','cornelian','tweed','driver','amber','cornelian'][v%6]
  return service[r]
}

// Keep the custom fingers at the keyboard, personal luggage, the contact
// points in a dance hold, the conversation glasses and the moving skirt.
// All those pieces live in exactly the bind space of the restored body.
function modeFor(s) {
  if(s.role==='pianist')return 'piano'
  if(s.seat)return 'portrait'
  if(s.gala&&s.glass)return s.side<0?'right':'left'
  if(s.role==='aeronaut'||s.role==='barber')return 'hold'
  if(s.club)return s.woman?'silk':'hold'
  if(s.item)return s.item==='lamp'?'right':'left'
  if(s.social&&s.glass)return s.side<0?'right':'left'
  return 'full'
}
export function companyMode(style,x,seed=0) {
  return costume({style,position:{x},seed})?modeFor(style):null
}

function jointMap(names,bones) {
  const id=new Map(bones.map((bone,i)=>[bone.name,i]))
  return names.map(n=>{
    if(id.has(n))return id.get(n)
    const side=n.slice(-2)
    const fallback=n.startsWith('Sleeve')?'Elbow':'Wrist'
    const i=id.get(fallback+side)
    if(i===undefined)throw Error('Unknown joint '+n)
    return i
  })
}
// The cuff follows the radius, the button sits on its outer edge, the
// glove bends at the carpal joint. All three stay in the same draw call.
function watchband(actor,mode,name,far) {
  const {style,rig}=actor
  const woman=style.woman
  const n=far?9:18
  const clothing=new Form(true)
  const gold=0xe3b168
  for(const side of [-1,1]) {
    if(mode==='left'&&side<0||mode==='right'&&side>0) continue
    const x=side*(woman?.194:.239)
    const {lower,hand}=rig.arms[side]
    const r=woman?.032:.043
    const z=woman?.035:.046
    const base=woman?(name==='scarlet'?0xdf9973:name==='peacock'?0x9b563c:0xf3e3d5):0xdad3cb
    clothing.at([lower,hand,.16])
    clothing.loft([[.827,r*.71,z*.75,0,x,[lower,hand,.82]],[.841,r*.94,z*.91,0,x],
      [.862,r,z,0,x],[.882,r*.80,z*.78,0,x,lower]],base,n)
    clothing.at(lower)
    if(woman&&name==='violet'){
      clothing.loft([[.852,.029,.031,0,x],[.873,.032,.033,0,x],
        [.922,.032,.034,0,x],[.969,.026,.027,0,x]],(a,j)=>j===1?0xe7d7d8:0xd9bfbd,n)
    }
    if(woman) {
      clothing.loft([[.846,r,z,0,x],[.85,r+.005,z+.004,0,x],[.856,r+.005,z+.005,0,x],
        [.862,r+.004,z+.004,0,x],[.866,r,z,0,x]],(a,j)=>j===0||j===4?0x71472e:j===1?0xffedbe:gold,n)
      clothing.oval(x+side*r,.856,0,.01,.009,.012,0x1e3d3d,8,4)
    } else {
      clothing.loft([[.839,r*.95,z*.91,0,x],[.843,r,z,0,x],
        [.859,r,z,0,x],[.869,r*.94,z*.93,0,x]],(a,j)=>j<2?0xf8ede0:0xc6c4c7,n)
      clothing.oval(x+side*r,.852,0,.0065,.0062,.0077,gold,8,4)
    }
  }
  return clothing.surface()
}
function dye(color,base,tint,pos,joint) {
  const y=pos[base+1]
  const wrist=joint>=6&&joint<=9||joint>=16&&joint<=19
  let fade=y>1.49||wrist?0:Math.min(1,(1.49-y)/.065)
  // Keep the collar and shirtfront ivory when the facing is dyed.
  if(fade&&y>1.238&&pos[base+2]>.061) {
    const gap=Math.abs(pos[base])-.23*(y-1.238)
    fade*=Math.min(1,Math.max(0,gap/.03))
  }
  for(let k=0;k<3;k++)color[base+k]=1+(tint[k]-1)*fade
}

// A whole suit shares its cut and atlas across the company. Only the
// colour and the joint numbers differ between variants of the same suit.
// Keep the same floating-point conversions as the tailored pieces.
const patterns=new WeakMap()
function fullSurface(actor,source,name,far) {
  const input=source.geometry,body=input.attributes
  let pattern=patterns.get(input)
  if(!pattern){
    const expand=(a,scale)=>{
      const values=new Float32Array(a.array.length)
      const factor=a.normalized?scale:1
      for(let i=0;i<values.length;i++)values[i]=a.array[i]*factor
      return new THREE.BufferAttribute(values,a.itemSize)
    }
    pattern={uv:expand(body.uv,1/65535),weight:expand(body.skinWeight,1/255),rigs:new Map(),colors:new Map()}
    patterns.set(input,pattern)
  }
  const map=jointMap(source.userData.joints,actor.bones),key=map.join('/')
  const ix=body.skinIndex.array,variant=actor.style.variant%6
  if(!pattern.rigs.has(key)){
    const joints=new Uint16Array(ix.length)
    for(let i=0;i<ix.length;i++)joints[i]=map[ix[i]]
    pattern.rigs.set(key,new THREE.BufferAttribute(joints,4))
  }
  if(!pattern.colors.has(variant)){
    const tint=(colorways[name]??accents)[variant]
    const pos=body.position.array,color=new Float32Array(pos.length)
    for(let j=0;j<body.position.count;j++)dye(color,j*3,tint,pos,ix[j*4])
    pattern.colors.set(variant,new THREE.BufferAttribute(color,3))
  }
  const geo=new THREE.BufferGeometry()
  geo.setIndex(input.index)
  geo.setAttribute('position',body.position)
  geo.setAttribute('normal',body.normal)
  geo.setAttribute('color',pattern.colors.get(variant))
  geo.setAttribute('uv',pattern.uv)
  geo.setAttribute('skinIndex',pattern.rigs.get(key))
  geo.setAttribute('skinWeight',pattern.weight)
  geo.name=name+(far?' • street':' • fitted')
  packedBounds(geo)
  return geo
}

// Cropping two costumes leaves unused vertices in each. Keep the original
// triangle order and group offsets, including the pianist's separate head.
function trim(geo) {
  const faces=geo.index.array
  const order=new Uint32Array(geo.attributes.position.count)
  for(const i of faces)order[i]=1
  // stride.js samples the original sole profile to plant each shoe.
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++)if(pos.getY(i)<=.122)order[i]=1
  let count=0
  for(let i=0;i<order.length;i++)if(order[i])order[i]=++count
  if(count===order.length)return
  for(const [name,a] of Object.entries(geo.attributes)){
    const width=a.itemSize,packed=new a.array.constructor(count*width)
    let at=0
    for(let i=0;i<order.length;i++)if(order[i]){
      for(let k=0;k<width;k++)packed[at++]=a.array[i*width+k]
    }
    geo.setAttribute(name,new THREE.BufferAttribute(packed,width))
  }
  for(let i=0;i<faces.length;i++)faces[i]=order[faces[i]]-1
}

function joinSurface(actor,source,name,mode,far){
  const input=source.geometry
  if(mode==='full' && !(actor.style.celebrant&&actor.style.glass))return fullSurface(actor,source,name,far)
  const old=actor.close
  const style=actor.style
  const moving=mode==='silk'
  const portrait=mode==='portrait'
  const reader=portrait&&style.role==='reader'&&name==='amber'
  const client=portrait&&style.role==='customer'&&name==='cornelian'
  const keyboard=mode==='piano'
  const hands=mode==='hold'||moving
  const glass=mode==='left'||mode==='right'
  const keep=mode!=='full'
  const geo=new THREE.BufferGeometry()
  const body=input.attributes
  const near=keep?old.attributes:null
  const count=body.position.count
  const start=keep?near.position.count:0
  const band=reader?readerCollar(actor,far):client?chairCollar(actor,far):
    (hands||glass)?watchband(actor,mode,name,far):null
  const total=start+count+(band?.attributes.position.count??0)
  const pos=new Float32Array(total*3)
  const normal=new Float32Array(total*3)
  const color=new Float32Array(total*3)
  const uv=new Float32Array(total*2)
  const idx=new Uint16Array(total*4)
  const weight=new Float32Array(total*4)
  const faces=[],champagne=[],top=[]
  const galaware=style.celebrant&&style.glass
  const pianoBones=keyboard?new Set(Object.values(actor.rig.arms).flatMap(a=>[a.upper,a.lower,a.hand,...a.digits])):null
  const wrist=actor.rig.arms[mode==='right'?-1:1].hand
  const wrists=[actor.rig.arms[-1].hand,actor.rig.arms[1].hand]
  if(actor.rig.shear!==undefined)wrists.push(actor.rig.shear)
  const keepHand=id=>hands?wrists.includes(id):id===wrist
  if(keep) {
    pos.set(near.position.array)
    normal.set(near.normal.array)
    color.set(near.color.array)
    idx.set(near.skinIndex.array)
    weight.set(near.skinWeight.array)
    // A white swatch above the jacket atlas carries vertex-painted pieces.
    for(let j=0;j<start;j++) {
      uv[j*2]=.53
      uv[j*2+1]=.011
    }
    // The gesture mitts and the dinner gloves take their pigment
    // from the performer at the same wrist, in linear light.
    if((hands||glass)&&style.role!=='barber') {
      const glove=name==='violet'||name==='plume'||name==='porter'||name==='lighthouse'||name==='jules'
      const base=new THREE.Color(glove?0xffeee2:name==='peacock'?0xb06950:name==='salon'?0xd59572:name==='midwinter'?0xe2a080:name==='scarlet'?0xe9a781:name==='driver'?0xd79a78:0x754634)
      for(let j=0;j<start;j++){
        if(!keepHand(idx[j*4]))continue
        const p=j*3
        // The complete signal lamp or valise is rigged to this wrist too.
        // Brown leather used to pass the skin test on one half of the case.
        if(style.item&&(pos[p+1]<.73||Math.abs(pos[p+2])>.05))continue
        const red=color[p]
        const isHand=hands||pos[p+2]<.044&&red>1.36*color[p+1]&&red>1.12*color[p+2]
        if(!isHand)continue
        const level=Math.min(1.22,.65+2.11*red)
        color[p]=level*base.r
        color[p+1]=level*base.g
        color[p+2]=level*base.b
      }
    }
    const replaced=reader?readerSuit(style,pos,normal,color,start,far):null
    const f=old.index.array
    const cut=source.userData.crop
    const seated=old.userData.seatedCount||0
    const oldGlass=galaware?old.groups.find(g=>g.materialIndex===1):null
    const glassIndex=oldGlass?.start??Infinity
    const head=actor.rig.head
    const oldJoint=j=>idx[j*4+(weight[j*4]>weight[j*4+1]?0:1)]
    for(let i=0;i<f.length;i+=3) {
      const j=f[i],b=f[i+1],c=f[i+2]
      const centerY=(pos[j*3+1]+pos[b*3+1]+pos[c*3+1])/3
      let retain
      if(i>=glassIndex) {
        champagne.push(j,b,c)
        continue
      }
      if(portrait) {
        retain=centerY<(reader?1.511:cut+.046)&&oldJoint(j)!==head
        // Keep the drape and seated legs. The rolled linen and throat
        // use the sitter's head weights instead of the standing neck.
        if(client&&centerY>1.419&&idx[j*4]!==actor.rig.hip)continue
        if(replaced&&replaced[j]&&replaced[b]&&replaced[c])continue
      } else if(keyboard){
        retain=i<seated&&(centerY<.924||pianoBones.has(oldJoint(j)))
      } else {
        const bone=oldJoint(j)
        retain=keepHand(bone)||(moving&&centerY<1.107&&
          bone!==actor.rig.arms[1].lower&&bone!==actor.rig.arms[-1].lower)
      }
      if(retain)faces.push(j,b,c)
    }

  }
  const map=jointMap(source.userData.joints,actor.bones)
  const ix=body.skinIndex.array
  const tint=(colorways[name]??accents)[style.variant%6]
  pos.set(body.position.array,start*3)
  normal.set(body.normal.array,start*3)
  const handMask=new Uint8Array(count)
  const pianoArm=keyboard?new Float32Array(count):null
  const skin=body.skinWeight.array
  const norm=body.skinWeight.normalized?1/255:1
  const coords=body.uv.array
  const atlas=body.uv.normalized?1/65535:1
  const cutoff=source.userData.crop
  for(let j=0;j<count;j++){
    const a=j+start
    const y=pos[3*a+1], x=Math.abs(pos[3*a])
    const base=3*a
    let blend=0
    for(let k=0;k<4;k++){
      const b=4*j+k,m=map[ix[b]],w=skin[b]*norm
      idx[a*4+k]=m
      weight[a*4+k]=w
      if(keepHand(m))blend+=w
      if(keyboard&&pianoBones.has(m))pianoArm[j]+=w
    }
    if((hands||glass)&&blend>.36&&y<.867)handMask[j]=1
    uv[2*a]=coords[2*j]*atlas
    uv[2*a+1]=coords[2*j+1]*atlas
    // At the piano a separate pair of arms bends in a seated bind pose.
    if(keyboard&&pianoArm[j]>.024&&pianoArm[j]<.9&&y>1.299) {
      idx[a*4]=actor.rig.chest
      weight[a*4]=1
      weight.fill(0,a*4+1,a*4+4)
      const t=THREE.MathUtils.smoothstep(pianoArm[j],.18,.92)
      pos[base]*=1-.136*t
      pos[base+2]*=1-.08*t
    }
    // Drop the cuff to the plane of the fitted wrist. This avoids
    // leaving teeth of the scan visible above the hand in a raised toast.
    if((hands||glass)&&blend>.015&&blend<=.36&&y>.818&&y<.866)pos[base+1]=.854
    // Sew the silver waistband under the moving skirt.
    if(moving&&y<1.17&&x<.172) {
      const t=THREE.MathUtils.smoothstep(y,1.058,1.157)
      pos[base]*=.792+.208*t
      pos[base+2]=pos[base+2]*(.838+.162*t)-.007*(1-t)
    }
    dye(color,base,tint,pos,ix[j*4])
  }
  const nape=(reader||client)?tuckNape(pos,normal,start,count,client):null
  const f=input.index.array
  for(let j=0;j<f.length;j+=3){
    const a=f[j],b=f[j+1],c=f[j+2]
    if(keep) {
      const y=(pos[3*(a+start)+1]+pos[3*(b+start)+1]+pos[3*(c+start)+1])/3
      if(keyboard){
        if(y<.848||pianoArm[a]+pianoArm[b]+pianoArm[c]>1.58)continue
        if(y>1.518){
          top.push(a+start,b+start,c+start)
          continue
        }
      }
      if(portrait&&y<cutoff-.006)continue
      if(nape&&nape[a]&&nape[b]&&nape[c])continue
      const hidden=handMask[a]+handMask[b]+handMask[c]
      if(hidden===3)continue
      if(hidden) {
        if(hidden<3)for(const h of [a,b,c]) {
          if(!handMask[h])continue
          const key=(h+start)*3
          if(pos[key+1]<.728||pos[key+1]>.903)continue
          const x0=Math.sign(pos[key])*(style.woman?.194:.239)
          if(Math.abs(pos[key]-x0)>.067)continue
          const radius=style.woman?.028:.037
          const dx=pos[key]-x0,dz=pos[key+2]
          const scale=Math.min(1,radius/(Math.hypot(dx,dz)+1e-8))
          pos[key]=x0+scale*dx
          pos[key+1]=.853
          pos[key+2]=dz*scale
          idx[(h+start)*4]=actor.rig.arms[x0<0?-1:1].lower
          weight[(h+start)*4]=1
          weight.fill(0,(h+start)*4+1,(h+start)*4+4)
        }
      }
      if(moving&&y<1.077) {
        const first=body.skinIndex.getX(a)
        if(first<4||first>=11&&first<14||first>=21)continue
      }
      if(moving&&y<.816)continue
    }
    faces.push(a+start,b+start,c+start)
  }
  if(band) {
    const first=start+count
    for(const [a,b] of [[pos,'position'],[normal,'normal'],[idx,'skinIndex'],[weight,'skinWeight'],[color,'color']]) {
      const attr=band.attributes[b]
      a.set(attr.array,first*attr.itemSize)
    }
    for(let i=first;i<total;i++) {
      uv[2*i]=.53
      uv[2*i+1]=.011
    }
    for(const p of band.index.array)faces.push(first+p)
    band.dispose()
  }
  if(keyboard) {
    geo.userData.seatedCount=faces.length
    if(Number.isFinite(old.drawRange.count))geo.setDrawRange(0,faces.length)
    for(const i of top)faces.push(i)
  }
  if(galaware) {
    geo.addGroup(0,faces.length,0)
    geo.addGroup(faces.length,champagne.length,1)
    for(const i of champagne)faces.push(i)
  }
  geo.setIndex(faces)
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3))
  geo.setAttribute('normal',new THREE.BufferAttribute(normal,3))
  geo.setAttribute('color',new THREE.BufferAttribute(color,3))
  geo.setAttribute('uv',new THREE.BufferAttribute(uv,2))
  geo.setAttribute('skinIndex',new THREE.BufferAttribute(idx,4))
  geo.setAttribute('skinWeight',new THREE.BufferAttribute(weight,4))
  if(moving) {
    geo.attributes.position.setUsage(THREE.DynamicDrawUsage)
    geo.attributes.normal.setUsage(THREE.DynamicDrawUsage)
  }
  geo.name=name+(far?' • street':' • fitted')
  packedBounds(geo)
  if(keep&&!moving)trim(geo)
  return geo
}

function openCompany(scene,ink,renderer=null) {
  const stream=castStream(scene)
  const assets=new Map(),pieces=new Map()
  let closed=false
  function load(name) {
    if(!assets.has(name))assets.set(name,loadCast(wardrobe[name]).then(gltf=>{
      const asset={}
      gltf.scene.traverse(o=>{
        if(o.isSkinnedMesh)asset[o.userData.far?'far':'close']=o
      })
      if(!asset.close||!asset.far)throw Error('Missing costume geometry')
      const map=asset.close.material.map
      map.colorSpace=THREE.SRGBColorSpace
      map.anisotropy=4
      if(!closed&&renderer&&map.image?.width>=1280)renderer.initTexture(map)
      if(!closed)asset.material=ink(0xffffff,{map,lit:1,rim:.77,portrait:true,portraitRole:name,
        vertexColors:true,side:THREE.DoubleSide})
      return asset
    }))
    return assets.get(name)
  }
  function fit(actor,name){
    const {mesh,style}=actor
    const mode=modeFor(style)
    mesh.userData.company='loading'
    async function dress(){
      const source=await load(name)
      if(closed)return
      const key=[name,mode,style.variant,mode==='full'?'':actor.close.id,actor.bones.length,
        !!actor.rig.arms[1].hinge,!!actor.rig.arms[1].fingers,!!actor.rig.arms[-1].fingers].join('/')
      const isFar=actor.far&&mesh.geometry===actor.far
      function garment(far) {
        const id=key+'/'+far
        if(!pieces.has(id))pieces.set(id,joinSurface(actor,source[far?'far':'close'],name,mode,far))
        return pieces.get(id)
      }
      const close=garment(false)
      if(actor.far || mode==='full'&&style.role!=='watch') {
        actor.far=garment(true)
        // Keep both portraits through the front glass. The barber's
        // shears and the customer's hair need the same changeover.
        actor.companyRange=style.role==='barber'||style.role==='customer'?1:mode==='portrait'?.75:.59
      }
      actor.close=close
      mesh.geometry=isFar?actor.far:close
      if(style.celebrant||style.social||style.role==='maitre'||style.officer) {
        // Each side of a conversation has a different turn to speak. Keep
        // the source atlas/program shared, vary only the acting uniforms.
        const performance=ink(0xffffff,{map:source.material.map,lit:1,rim:style.celebrant?.927:.77,
          celebrant:!!style.celebrant,portrait:true,portraitRole:name,portraitSeat:mesh.id,
          vertexColors:true,side:THREE.DoubleSide})
        performance.userData.expression?.follow?.(actor)
        if(style.officer)patrolLight(performance,actor)
        mesh.material=style.celebrant&&style.glass?[performance,mesh.material[1]]:performance
      }else mesh.material=source.material
      mesh.userData.company=name
    }
    actor.fitting=stream.fit(actor,dress).catch(e=>{
      mesh.userData.company='fallback'
      console.warn('Unable to fit supporting costume',name,e)
    })
  }
  function dispose(){
    closed=true
    for(const p of pieces.values())p.dispose()
    for(const pending of assets.values())pending.then(({close,far})=>{
      close.material.map.dispose()
      close.material.dispose()
      for(const part of [close,far]){
        part.skeleton.dispose()
        part.geometry.dispose()
      }
    }).catch(()=>{})
    pieces.clear()
    assets.clear()
  }
  const result={fit,dispose,load}
  rooms.set(scene,result)
  return result
}

// Brass View opens with a streetcar, motorists and the two busy pavements.
// Stage the shared street outfits, leaving the hotel, gala and river cast
// in their existing animated stand-ins until the opening frame is on screen.
export function preloadCompany(scene,ink,renderer=null) {
  const company=rooms.get(scene)||openCompany(scene,ink,renderer)
  const stream=castStream(scene)
  const street=['driver','tweed','amber','canary','plume','berry','salon','cornelian','porter']
  return Promise.allSettled([passengerSheet(scene),...street.map(name=>stream.prime(()=>company.load(name)))])
}

// A tram portrait borrows the same full-resolution costume and atlas as
// the pedestrians. Only the company cache owns the shared textures.
export function passengerCostume(scene,ink,name) {
  return (rooms.get(scene)||openCompany(scene,ink)).load(name)
}

export function fitCompany(actor,scene,ink) {
  if(!globalThis.document)return
  const name=costume(actor)
  if(name)(rooms.get(scene)||openCompany(scene,ink)).fit(actor,name)
}
export function disposeCompany(scene){
  rooms.get(scene)?.dispose()
  rooms.delete(scene)
}
