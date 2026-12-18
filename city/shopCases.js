import * as THREE from 'three'
import { HALF, sin, cos, tint, rectangle } from './draft.js'
import { scallop } from './fronts.js'
import { stockPlate, plate, plateGlass } from './shopGlass.js'
import { Cabinet, exhibit } from './shopStock.js'
import { wares, screening } from './shopWares.js'
import { oppositeFronts, passingLights } from './shopMirror.js'
import { studioDoors, fanlight, onAir } from './shopRadio.js'
import { bookStage } from './shopStory.js'
import { summerWindow } from './royaleFitting.js'
import { plazaStock } from './plazaCabinet.js'
import { parlour } from './shopParlour.js'

const pair=[-1,1],span=3.017
const copper=0x835246,brass=0xda935b,gilt=0xffcf88,mahogany=0x482033,ink=0x161626
const sills=[.554,.621,.514,.932]
const clear=[1.134,1.235,1.174,1.148]

// Match the nine original profiles. All leaves close behind the line
// of the reveals. The tiles stay within the stone threshold.
function halfWidth(id) {
  return id<6?id%3===2?1.435:1.32:[1.559,1.466,1.6355][id-6]
}
function threshold(d,id) {
  const r=halfWidth(id)
  const old=id<6
  const crown=old?2.878:[3.694,3.391,3.563][id-6]
  const front=old?.359:.338
  const w=r-.047
  d.face([[-w,.175,.382],[w,.175,.382],[w,.175,-.205],[-w,.175,-.205]],0xd3ada2,'stock',plate('tile'))
  d.block(0,.153,.392,2*w+.081,.026,.038,copper,'metal')
  d.panel(0,.164,.413,2*w,.007,brass)
  for(const s of pair){
    const x=s*(r+.12),u=r*s*.5
    d.print('stile',x,.481,front,.189,2.166,0xb3877d)
    d.block(x,.179,front-.019,.268,.249,.092,mahogany,'metal',.018)
    for(const y of [.399,.461,2.631,2.72])d.panel(x,y,front+.009,.248,.024,brass)
    for(const t of pair)d.panel(x+t*.09,.487,front+.003,.009,2.121,brass)
    // Deep nickel-lined rebates catch a second, much dimmer reflection.
    d.at(s*(r-.021),0,.008,-s*HALF,()=>{
      d.print('stile',0,.334,.007,.464,2.499,0x945744)
      for(const t of pair)d.block(t*.234,.193,.012,.018,2.661,.021,copper,'metal')
    })
    const z=old?-.127:-.215
    d.print('rail',u,.414,z,.715*r,.232,0xdeae90)
    // A letter slot in one leaf. On polished doors it sits in the apron,
    // on the older gridiron doors it clips into a backing plate.
    if(s<0&&id!==0&&id!==6){
      const h=old?.938:.717
      const t=old?-.154:-.219
      d.block(u,h-.047,t-.029,.397,.099,.088,copper,'metal',.016)
      d.panel(u,h-.035,t+.019,.363,.073,ink)
      d.panel(u,h-.009,t+.022,.343,.044,brass)
      d.panel(u,h+.024,t+.023,.353,.009,gilt)
      for(const k of pair)d.panel(u+k*.186,h-.009,t+.017,.009,.014,gilt)
    }
    const v=old?.141:.182
    if(s===1) {
      const h=old?.965:1.084
      d.rod([v,h,z-.053],[v,h,z+.051],.036,brass,'metal',9,.031,true)
      d.panel(v,h-.018,z+.052,.009,.032,ink)
    }
    for(const h of [1.061,1.66]){
      const high=old?h:h+.159
      d.block(s*v,high-.026,old?-.051:-.139,.071,.052,old?.097:.046,gilt,'metal')
    }
    // Thin metal corners set into the glazing above the push plate.
    for(const k of pair){
      const a=u+k*r*.315
      for(let i=0;i<3;i++){
        const b=a-k*i*.04,y=2.392+i*.044
        d.panel(b,y-.067,z,.009,.189,brass)
        d.panel(b-k*.092,y+.113,z,.193,.009,brass)
      }
    }
    if(!old){
      d.print('seat',u,2.796,z,r*.707,.147)
      d.block(x,.18,.305,.229,crown-.18,.052,ink,'stone')
      d.panel(s*(r+.261),.426,.333,.019,crown-.54,brass)
    }
  }
  d.block(0,crown-.06,.052,2*r+.04,.063,.524,mahogany,'metal')
  d.block(0,crown-.075,.122,1.431,.016,.156,0xffc289)
  if(!old)d.print('vent',0,crown-.274,.224,1.598,.269)
}

// Porcelain pendants, nickel casings and the tasseled folds of a valance
// break the silhouette under the deep arch before the eye reaches the stock.
function dressing(d,r,top,id) {
  const count=id===0?2:1
  for(let i=0;i<count;i++){
    const x=id===0?(i-.5)*1.312:id===1?-.563:.639
    const y=top-(id===1?.486:id===2?.337:.421)
    const glow=id===1?0xffd5a3:id===0?0xffdfbf:0xffdeb9
    const radius=id===0?.093:.124
    const segment=(a,b,r,t,color,count)=>d.rod([x,y+a,-.143],[x,y+b,-.143],r,color,'metal',count,t)
    segment(.213,top-y,.009,.009,copper,4)
    segment(.156,.221,.053,.042,mahogany,6)
    segment(.119,.171,radius+.007,.067,copper,10)
    segment(.099,.121,radius+.012,radius+.008,gilt,10)
    segment(.017,.1,radius-.023,radius,tint(glow,3.136),12)
    segment(-.028,.017,.031,radius-.023,tint(glow,2.041),12)
    segment(-.046,-.027,.023,.032,brass,6)
  }
  if(id===0)return
  const u=(id===1?r:-r)*.91,z=-.069
  d.rod([u,top-.006,z],[u,top-.51,z],.007,brass,'metal',5)
  d.column(u,top-.659,z,.026,.141,gilt,'metal',.01,7)
  d.column(u,top-.525,z,.017,.031,brass,'metal',.012,6)
}

function reveal(d,style,id) {
  const r=clear[style],y=sills[style]
  const h=style===0?2.944:id===2?3.176:3.494
  const dark=id===1?0x102636:0x371b28
  if(id<3)dressing(d,r,h,id)
  // The bottom of the window is a shallow cabinet, not a flat front.
  // Fit the veneer into the upper face instead of drawing a second
  // panel through it. Keep the dark lip in front of the glazing.
  const shape=rectangle(r*2+.051,.655),edge=r+.0255,top=y+.001
  d.solid(0,y-.073,-.048,shape,.074,dark,'stock',1,false)
  d.face(shape.map(([x,z])=>[x,y-.073,z-.048]),dark)
  const border=(a,b,u,v)=>d.face([[a,top,v],[b,top,v],[b,top,u],[a,top,u]],dark)
  border(-edge,edge,.141,.2795)
  border(-edge,edge,-.3755,-.362)
  for(const s of pair)border(s<0?-edge:r,s<0?-r:edge,-.362,.141)
  d.panel(0,y-.046,.283,r*2+.072,.022,brass)
  d.face([[-r,y+.001,.141],[r,y+.001,.141],[r,y+.001,-.362],[-r,y+.001,-.362]],0xbd7c73,'stock',plate('walnut'))
  const curb=style===2?.342:style===3?.29:.256
  d.print(id===0?'vent':'seat',0,.219,curb,r*1.829,Math.min(.219,y-.282),0xa98082)
  for(const side of pair){
    const x=side*r
    d.block(x,.16,-.092,.061,h-.16,.566,dark)
    d.panel(x,h-.196,.209,.117,.119,copper)
    d.panel(x,y,.205,.015,h-y,brass)
    const a=x-side*.046
    d.panel(a,y+.024,.188,.012,h-y-.03,trimColor(id))
    // A gathered strip of curtain at one side of the cabinet.
    if(id===2||side===(id===0?-1:1))for(let i=0;i<3;i++) {
      const pos=(u,t,z)=>[a-side*(i+u)*t,z,-.216+.069*cos(i+u)]
      const p=(u)=>[pos(u,.048,y),pos(u,.016,y+.904),pos(u,.104,h)]
      const A=p(0),B=p(1)
      const cloth=id===1?0x296174:0x812539
      const fold=i===1?.381:.909
      d.face([A[0],B[0],B[1],A[1]],tint(cloth,fold*.686))
      d.face([A[1],B[1],B[2],A[2]],tint(cloth,fold))
      if(i===0)d.block(a-side*.022,y+.89,-.138,.072,.023,.077,copper,'metal')
    }
  }
  d.block(0,h,-.064,2*r+.107,.094,.539,dark)
  d.panel(0,h+.008,.209,r*2+.127,.022,brass)
  const w=id===0?1.317:.679
  d.block(0,h-.014,-.034,w,.016,.159,0xf6bc78)
  d.panel(0,h-.013,.051,w,.013,gilt)
  if(!style&&id!==0){
    const p=(j,k,z)=>[sin(j*HALF/8)*k,h+.026+cos(j*HALF/8)*k,z]
    for(let j=-8;j<8;j++){
      d.face([p(j,r-.024,.182),p(j,r+.015,.182),p(j+1,r+.015,.182),p(j+1,r-.024,.182)],copper)
      d.face([p(j,r-.024,.182),p(j+1,r-.024,.182),p(j+1,r-.024,-.353),p(j,r-.024,-.353)],dark)
      if(j%2===0)d.face([[0,h+.054,.176],p(j-.105,r-.058,.176),p(j+.105,r-.058,.176)],brass)
    }
  } else if(id===0) {
    d.print('vent',0,h+.032,.221,.81,.178,0xc49882)
  }
}
function trimColor(id){return id===1?0xa4a7b1:0xb05e35}

function sunshade(d,form,colors) {
  if(form===0){
    scallop(d,0,8.376,colors,1.746)
    return
  }
  const w=form===2?7.258:8.462,depth=form===1?1.972:form===2?1.21:.74
  const lip=form===1?3.19:form===2?3.668:3.151
  const n=form===1?19:13
  for(let i=0;i<n;i++){
    const a=w*(i/n-.5),b=w*((i+1)/n-.5),pigment=colors[form===2?1:i%2]
    d.face([[a,lip,depth],[b,lip,depth],[b,4.148,.137],[a,4.148,.137]],tint(pigment,1.279))
    d.print('skirt',(a+b)*.5,lip-.248,depth+.003,b-a,.253,tint(pigment,2.222))
    if(i%3===0)d.panel(a,lip-.219,depth+.007,.012,.22,colors[2])
  }
  for(const s of pair){
    const u=s*w*.5
    d.face([[u,4.148,.137],[u,lip-.028,.137],[u,lip,depth]],colors[1])
    d.rod([u,lip-.103,depth],[u,lip-.4,.163],.018,copper,'metal',4)
    d.rod([u,4.144,.161],[u,lip,depth],.021,brass,'metal',4)
  }
  d.block(0,lip-.236,depth-.007,w+.047,.023,.047,colors[2],'metal')
}

// All fronts look along local +Z. Submit the closest opaque fragments
// first, especially fretwork over cloth, over veneer, over the case.
// Keep the original order for triangles at the same depth.
function frontFirst(g){
  const p=g.attributes.position.array,src=g.index.array
  if(src.length<256)return
  const bucket=new Uint8Array(src.length/3),offset=new Uint32Array(64)
  for(let i=0;i<src.length;i+=3){
    const z=p[src[i]*3+2]+p[src[i+1]*3+2]+p[src[i+2]*3+2]
    const n=Math.min(63,Math.max(0,Math.floor(32-z*33)))
    offset[n]+=3
    bucket[i/3]=n
  }
  let count=0
  for(let n=0;n<64;n++){
    const v=offset[n]
    offset[n]=count
    count+=v
  }
  const dst=new src.constructor(src.length)
  for(let i=0;i<src.length;i+=3){
    const n=bucket[i/3],j=offset[n]
    dst[j]=src[i];dst[j+1]=src[i+1];dst[j+2]=src[i+2]
    offset[n]+=3
  }
  src.set(dst)
}

export function shopWindows(ctx,palette) {
  const map=stockPlate()
  const stock=ctx.ink(0xffffff,{map,vertexColors:true,lit:.611,rim:.187,metal:.247,emissive:.212,side:THREE.DoubleSide})
  const shapes=new Map(),sites=[],shopPlates=[]
  const group=new THREE.Group()
  let n=0,vertices=0,indices=0,panes=0
  function register(x,z,a,kind,name) {
    const s=Math.round(sin(a)),c=Math.round(cos(a))
    const site={x,z,c,s,kind,name,parts:[],panes:[]}
    sites.push(site)
    function matrix(u,y,depth=0,w=1,h=1,depthScale=1){
      const m=new THREE.Matrix4().makeRotationY(a)
      if(h!==1||w!==1||depthScale!==1)m.scale(new THREE.Vector3(w,h,depthScale))
      return m.setPosition(x+c*u+s*depth,y,z-s*u+c*depth)
    }
    function piece(name,build,u=0,y=0,depth=0,range=58,w=1,h=1,depthScale=1) {
      let shape=shapes.get(name)
      if(!shape) {
        const d=new Cabinet({stock},'Shop window • '+name)
        build(d)
        const source=d.finish(group),g=source.children[0].geometry
        frontFirst(g)
        shape={source,g,parts:[]}
        vertices+=g.attributes.position.count
        indices+=g.index.count
        shapes.set(name,shape)
      }
      const part={matrix:matrix(u,y,depth,w,h,depthScale),range:range*range,index:0}
      site.parts.push(part)
      shape.parts.push(part)
      n++
      return shape
    }
    function pane(u,y,depth,w,h,mark=0,lip=.389){
      const m=matrix(u,y+h*.5,depth,w,h)
      site.panes.push({matrix:m,mark})
      // The outer face of a display case is closer to the road than
      // its illuminated back wall. The recessed doors keep their existing
      // collision and hinge behaviour. Public halls have their own panes.
      if(depth>0)shopPlates.push({
        center:new THREE.Vector3().setFromMatrixPosition(m),
        axis:new THREE.Vector3(c,0,-s),n:new THREE.Vector3(s,0,c),
        hw:w*.5-.059,hh:h*.5-.052,frontOnly:true,lip
      })
      panes++
    }
    return {pane,piece}
  }

  function place(x,z,a,type,kind,seed,central,order,name,logo) {
    const style=type<6?0:type-5
    const {piece,pane}=register(x,z,a,kind,name)
    piece('threshold '+type,d=>threshold(d,type))
    const r=halfWidth(type)
    // The two illuminated radio signs on Park have different commissions.
    // One is a working studio, the other receives its live programme.
    const relay=logo&&kind===4,studio=name==='STARDUST'
    if(relay)piece('studio doors '+name,d=>studioDoors(d,r,studio))
    for(const side of pair) {
      const hours=side===1&&((seed>>>5)%3!==0||type===2)?4:0
      if(type<6)pane(side*r*.5,.705,-.226,r-.118,2.161,hours)
      else pane(side*r*.498,.797,-.231,r*.703,[2.562,2.248,2.469][type-6],hours)
      const dice=(seed>>>(side<0?9:13))&127
      if(type!==5&&!central&&(style===2||dice%4===1||style===1&&dice%2===0)) {
        const form=style===1||style===3?2:(seed>>>7)%4
        const tone=(seed>>>4)%palette.length
        piece('shade '+form+' '+tone,d=>sunshade(d,form,palette[tone]),side*(form===2?8.146:7.5),0,0,97)
      }
      for(let k=1;k<=3;k++){
        const u=side*(k+.5)*span
        const {lamp:id,stock,shade,subject}=order.cells.find(c=>c.slot===side*k)
        const y=sills[style],h=(style===0?2.93:id===2?3.166:3.49)-y
        piece('reveal '+style+' '+id,d=>reveal(d,style,id),u)
        if(relay)piece('station fan '+name,d=>fanlight(d,studio),u,3.036,0,58)
        if(relay&&subject==='microphone')onAir(ctx,piece,x,z,a,u,y+.001,studio)
        else if(central&&name==='ARCADIA'&&subject==='folios')bookStage(piece,u,y+.001)
        else if(shade&&x===61&&z===48)piece('Marlowe summer',summerWindow,u,y+.001,-.087,58,1,1,.844)
        else if(x===61&&z===-96&&(shade||subject==='paper'||subject==='palm'))
          piece('Plaza '+subject,d=>plazaStock(d,subject),u,y+.001,-.106,54,1,1,.901)
        else if(shade) {
          const raised=subject==='portiere'?0:h*((seed>>>16)%9)*.017
          piece('blind '+subject,d=>screening(d,subject),u,y+raised,.008,53,clear[style]/1.13,(h-raised)/2.39)
        }
        else if(stock)piece('stock '+stock.join(' '),d=>exhibit(d,...stock),u,y+.001,-.108,39)
        else if(subject!=='print')piece('counter '+subject,d=>wares(d,subject),u,y+.001,-.108,39)
        pane(u,y+.022,.162,clear[style]*2-.035,h)
      }
    }
  }

  function finish() {
    // The through-arches have their own masonry and opening widths. Fit the
    // surviving side windows to the same pair of street batches.
    for(const {x,z,a,panes}of ctx.arcadeCases||[]) {
      const {piece,pane}=register(x,z,a)
      const passage=panes.some(p=>p.kind!=null&&p.y===.672)
      const trade=panes.find(p=>p.kind!=null)?.kind
      for(const {u,y,z,w,h,kind,id,depthScale=1,lip}of panes){
        pane(u,y,z,w,h,0,lip)
        if(passage&&w>2.17){
          const door=kind==null
          piece('parlour '+trade+' '+(door?'room':id),d=>parlour(d,trade,id||0,door),
            u,y+.003,0,44,w/2.56,h/2.245)
        }
        if(kind!=null&&id!=null)
          piece('stock '+kind+' '+id,d=>exhibit(d,kind,id),u,y+(depthScale<1?.001:-.021),z-.27*depthScale,39,1,1,depthScale)
      }
    }
    if(!n)return
    // One shared copy of each brass casting or display. A whole bank
    // of windows is submitted together. The reflection pass can omit the
    // fine work and keep the shop's original lighted rear elevation.
    const batch=new THREE.BatchedMesh(n,vertices,indices,stock)
    batch.name='Shops • fitted windows'
    batch.sortObjects=batch.frustumCulled=batch.perObjectFrustumCulled=false
    const street=oppositeFronts(ctx,sites)
    if(ctx.frontGlass)for(const hall of ctx.frontGlass.values()){
      sites.push(hall)
      panes+=hall.panes.length
    }
    const glass=new THREE.InstancedMesh(new THREE.PlaneGeometry(),plateGlass(map,street),panes)
    ctx.streetPlate=glass.material.uniforms
    glass.name='Shops • old plate glass'
    glass.userData.shopPlates=shopPlates
    const seal=new THREE.InstancedBufferAttribute(new Float32Array(panes),1)
    seal.setUsage(THREE.DynamicDrawUsage)
    glass.geometry.setAttribute('seal',seal)
    glass.frustumCulled=false
    glass.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    const motion=[]
    for(const {source,g,parts,animate} of shapes.values()){
      if(!animate)ctx.onStaticBatch?.(source,parts.map(p=>p.matrix))
      const id=batch.addGeometry(g)
      if(animate){
        // Only moving parts touch the GPU during play. Give the workshop
        // its own vertex range instead of uploading the instance atlas.
        const src=g.attributes.position,dst=batch.geometry.attributes.position
        const first=batch.getGeometryRangeAt(id).vertexStart
        const visible=p=>batch.getVisibleAt(p.index),move=animate(ctx)
        motion.push((dt=0,t=0)=>{
          if(!batch.visible||!parts.some(visible))return
          move(dt,t,src,dst,first)
          dst.addUpdateRange(first*3,src.count*3)
          dst.needsUpdate=true
        })
      }
      for(const part of parts){
        part.index=batch.addInstance(id)
        batch.setMatrixAt(part.index,part.matrix)
        batch.setVisibleAt(part.index,false)
        // A separate sphere for each casting keeps adjacent bays out of
        // close views. Include the full travel of the moving parts.
        const sphere=g.boundingSphere.clone().applyMatrix4(part.matrix)
        part.center=sphere.center
        part.radius=sphere.radius+(animate?.41:0)
        part.matrix=null
      }
    }
    shapes.clear()
    group.clear()
    ctx.scene.add(batch,glass)
    ctx.reflectionLimits.push({mesh:batch},{mesh:glass})
    const cone=new THREE.Frustum(),proj=new THREE.Matrix4(),ball=new THREE.Sphere()
    const eye=new THREE.Vector3(1e5,1e5,1e5),turn=new THREE.Quaternion()
    let fov=0,aspect=0
    function select() {
      const camera=ctx.camera
      if(eye.distanceToSquared(camera.position)<.116&&Math.abs(camera.quaternion.dot(turn))>.99991&&
         fov===camera.fov&&aspect===camera.aspect)return
      eye.copy(camera.position);turn.copy(camera.quaternion)
      fov=camera.fov;aspect=camera.aspect
      camera.updateMatrixWorld()
      cone.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
      let count=0,lit=false
      for(const site of sites) {
        const {x,z,s,c}=site
        const dx=eye.x-x,dz=eye.z-z,t=dx*c-dz*s
        const dist=dx*s+dz*c
        const facing=dist> -2.56&&Math.abs(t)<114&&dist<101&&eye.y<43
        if(!facing&&!site.live)continue
        site.live=facing
        const range=dist*dist+(eye.y-2.4)**2
        const room=range+t*t
        // Allow for a 34 cm step and 1.54 degrees of camera travel between
        // frustum checks, including the outermost panes of a long frontage.
        const margin=Math.sqrt(room)*.034+.811
        ball.center.set(x,2.39,z);ball.radius=12.76+margin
        const visible=facing&&cone.intersectsSphere(ball)
        if(visible&&room<49*49)for(const {matrix,mark} of site.panes) {
          seal.setX(count,mark)
          glass.setMatrixAt(count++,matrix)
        }
        for(const {index,center,radius,range:limit} of site.parts) {
          let on=visible&&room<limit
          if(on){
            ball.center.copy(center)
            ball.radius=radius+margin
            on=cone.intersectsSphere(ball)
          }
          batch.setVisibleAt(index,on)
          lit||=on
        }
      }
      if(count) {
        seal.clearUpdateRanges()
        seal.addUpdateRange(0,count)
        seal.needsUpdate=true
        glass.instanceMatrix.clearUpdateRanges()
        glass.instanceMatrix.addUpdateRange(0,count*16)
        glass.instanceMatrix.needsUpdate=true
      }
      glass.count=count
      batch.visible=lit
      glass.visible=count>0
    }
    select()
    ctx.updates.push(select,...motion,passingLights(ctx,glass))
  }
  return {place,finish}
}
