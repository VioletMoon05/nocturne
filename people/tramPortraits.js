import * as THREE from 'three'
import { streetExposure } from './tramSpill.js'
import { passengerSheet } from './castStream.js'
import { passengerCostume } from './companyWear.js'

// Eye level in the original GLB, then scale of the fitted head. The brim,
// hair and jewellery are already part of each sitter's textured surface.
const cast=[
  ['porter',1.678,1.052], ['amber',1.673,1.004], ['plume',1.637,1.082],
  ['peacock',1.628,1.041], ['jules',1.658,1.072], ['scarlet',1.632,1.074],
  ['violet',1.625,1.043], ['driver',1.661,1.036], ['tweed',1.658,1.035]
]

export function cutPortrait(slot,source) {
  const {id,x,z,eye,turn,head,body}=slot
  const [,pupil,scale]=cast[id], c=Math.cos(turn),s=Math.sin(turn)
  const {position:p,normal:n,uv}=source.geometry.attributes
  const indices=source.geometry.index.array
  const crop=source.userData.crop-.002
  const remap=new Map(),pos=[],rest=[],normal=[],color=[],tex=[],bones=[],weights=[],triangles=[]
  const sat=t=>Math.max(0,Math.min(1,t))
  function add(i){
    if(remap.has(i))return remap.get(i)
    const j=remap.size
    remap.set(i,j)
    const y=p.getY(i)
    rest.push(p.getX(i),y,p.getZ(i))
    // The tip of a chin (or the reader's beard) can sit as low as the
    // cut plane. Keep those forward surfaces completely rigid.
    const t=sat(Math.max((y-crop-.006)/.043,(p.getZ(i)-.057)/.033))
    const bend=t*t*(3-2*t)
    // Pull the cut loop into the high collar. Below the jaw the nape
    // follows the shoulders so nods and glances cannot open a seam.
    const level=(y-pupil)*scale-.019
    const v=level-(1-bend)*Math.max(0,.206+(crop-pupil)*scale-.019)
    const u=p.getX(i)*scale,w=p.getZ(i)*scale
    const radius=Math.max(.001,Math.hypot(u,w))
    const lady=id===2||id===3||id===5||id===6
    const nape=sat((.08-w)/.033)*sat((-.076-level)/.054)
    // Soften the ridges left by the high scarf under the reader's jaw.
    // Keep the original beard, ears and hairline outside the blend.
    const collar=(lady?.046:.051)+.006*sat((-.119-v)/.071)
    const tuck=1-Math.max(1-bend,nape)*(1-collar/radius)
    pos.push(x+(u*c+w*s)*tuck,eye+v,z+(w*c-u*s)*tuck)
    const roll=nape*.93
    const nx=n.getX(i)*(1-roll)+roll*u/radius
    const ny=n.getY(i)*(1-roll)+roll*.11
    const nz=n.getZ(i)*(1-roll)+roll*w/radius
    normal.push(nx*c+nz*s,ny,nz*c-nx*s)
    tex.push(uv.getX(i),uv.getY(i))
    bones.push(head,body,0,0)
    weights.push(bend,1-bend,0,0)
    // Warm reading light, with occlusion below the chin.
    const glow=(1+.31*ny+.13*nz)*(.48+.52*sat((v+.167)/.086))
    // Tone down the pale travelling shirt from the original street suit
    // where it disappears into a darker seated collar at the nape.
    const shade=glow*(1-.5*nape)
    color.push(shade*1.15,shade*(.97-.24*nape),shade*(.88-.29*nape))
    return j
  }
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],d=indices[i+2]
    if(p.getY(a)+p.getY(b)+p.getY(d)>=crop*3)triangles.push(add(a),add(b),add(d))
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  g.setAttribute('sitterRest',new THREE.Float32BufferAttribute(rest,3))
  g.setAttribute('normal',new THREE.Float32BufferAttribute(normal,3))
  g.setAttribute('color',new THREE.Float32BufferAttribute(color,3))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2))
  g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(bones,4))
  g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4))
  g.setIndex(triangles)
  return g
}

// A shared atlas can be on several coaches at the same time. A casualty's
// eyelids and mouth must settle without closing the eyes of their doubles
// up the avenue. Allocate a second set of uniforms only on the first hit.
const expressions=new WeakMap()
export function seatedFace(face,pose,material=face.material) {
  const role=expressions.get(material)
  face.material=role?(pose?.down&&pose.fall>.137?role.still():role.open):material
}

// Compile both passenger programs during construction. A motorist follows
// a rigid seat transform, whereas the tram uses a skinned carriage. Give
// each sample its own material so compileAsync waits for both, keeping
// their expressions separate from the live performers.
export function warmCast(group,ink) {
  const map=new THREE.Texture()
  map.colorSpace=THREE.SRGBColorSpace
  const panel=new THREE.PlaneGeometry()
  const sample=(color,options)=>ink(color,{...options,portraitSeat:'rehearsal'})
  const motor=passengerPaint(sample,{id:7,turn:0},map,true,true)
  const tram=passengerPaint(sample,{id:0,turn:0},map,false,true)
  group.add(new THREE.Mesh(panel,motor),new THREE.SkinnedMesh(panel,tram))
}

// The eye profiles are measured on the full standing actors in millimetres.
// Resolve the eyelid, cheek and mouth in that space, then carry only the
// displacement into the rotated seat frame before normal bone skinning.
export function passengerPaint(ink,seat,map,coach=false,rest=false) {
  const {id,turn}=seat,[name,,scale]=cast[id]
  const service=coach?'motor':'tram24'
  const paint=ink(0xffffff,{map,vertexColors:true,side:THREE.DoubleSide,
    lit:.738,rim:.157,portrait:true,portraitRole:name,portraitSeat:rest?service+'-rest':service})
  const face=paint.userData.expression
  if(!face||paint.userData.seated)return paint
  paint.userData.seated=true
  const setup=paint.onBeforeCompile
  const basis=new THREE.Vector3(Math.cos(turn),Math.sin(turn),scale)
  paint.customProgramCacheKey=()=> 'nocturne:tram:'+face.program
  paint.onBeforeCompile=shader=>{
    setup(shader)
    shader.uniforms.seatBasis={value:basis}
    shader.uniforms.readingLamp={value:id===1?1:0}
    shader.uniforms.dashboard={value:coach?1:0}
    shader.vertexShader='attribute vec3 sitterRest; uniform vec3 seatBasis;\n'+shader.vertexShader.replace(
      'transformed=expression(transformed);',`
        vec3 shift=(expression(sitterRest)-sitterRest)*seatBasis.z;
        transformed+=vec3(dot(shift.xz,seatBasis.xy),shift.y,
                          shift.z*seatBasis.x-shift.x*seatBasis.y);
      `)
    // Cast portraits on the pavement receive cool street lighting. Within
    // the mostly enclosed car there's a second warm source over each seat.
    shader.fragmentShader=`
      uniform float readingLamp, dashboard;
      #ifdef INK_COMPANY
        uniform sampler2D nScuff;
      #endif
    `+shader.fragmentShader.replace(
      'outgoingLight = paint(expressionColor(outgoingLight));',`
        vec3 sitterColor=expressionColor(outgoingLight);
        float scarf=(1.-smoothstep(1583.,1604.,ahRest.y+clamp(ahRest.z*.63,-22.,52.)))*readingLamp;
        sitterColor=mix(sitterColor,vec3(.168,.065,.047),scarf*.97);
        float shade=smoothstep(ahEyes.z-108.,ahEyes.z-28.,ahRest.y);
        float lamp=.79+.21*clamp(nFace.y*1.6+.19,-1.,1.);
        outgoingLight=paint(sitterColor)+sitterColor*vec3(.41,.338,.292)*mix(.16,1.,shade)*lamp;
        // A low pool from the instrument panel through the forward glass.
        // The actor on the bus bench uses a different exposure and gaze.
        float gauge=smoothstep(25.,81.,ahRest.z)*(1.-smoothstep(21.,54.,ahRest.y-ahEyes.y));
        outgoingLight+=dashboard*gauge*shade*(sitterColor*vec3(.287,.192,.106)+vec3(.006,.003,.001));
        // The overhead reading lamps graze the nap on the hats and
        // catch the waves at the temples. Work in the fitted head's
        // original millimetres so the comb follows each glance.
        vec3 localHead=ahRest-vec3(0.,ahEyes.y,0.);
        float hat=smoothstep(26.,52.,localHead.y);
        float locks=max(smoothstep(49.,82.,abs(localHead.x)),1.-smoothstep(20.,62.,localHead.z));
        float darkHair=1.-smoothstep(.019,.096,sitterColor.g);
        float nap=max(locks*darkHair,hat)*smoothstep(-134.,-85.,localHead.y);
        float wave=localHead.y+.22*localHead.z+.0017*localHead.x*localHead.x;
        vec2 fibres=vec2(localHead.x+.69*localHead.z,wave+6.*sin(wave*.059+.035*localHead.x));
        vec4 felt=texture2D(nScuff,fibres*vec2(.003,.007))-.5;
        float grazing=1.-smoothstep(.04,.71,abs(dot(normalize(nFace),normalize(cameraPosition-nWorld))));
        float roll=.58+.42*sin(.18*fibres.y+felt.b*.77);
        outgoingLight*=1.+nap*(.46*felt.a+.19*felt.b);
        outgoingLight+=nap*lamp*(.74+felt.a)*(.027*roll+.061*grazing)*vec3(1.,.62,.45);
      `)
    streetExposure(shader)
  }
  // Keep each performer's irregular blink schedule and small brow motions.
  // Use the city clock so pauses, replay and frame stepping remain consistent.
  const update=face.update,glance=face.uniforms.ahGlance.value
  if(rest) {
    glance.set([1,0,0,0])
    face.update=()=>{}
    return paint
  }
  const role={open:paint,still(){
    const closed=passengerPaint(ink,seat,map,coach,true)
    expressions.set(closed,role)
    role.still=()=>closed
    return closed
  }}
  expressions.set(paint,role)
  face.update=time=>{
    update(time*(.956+.017*id)+2.13*id+(coach?4.31:0))
    glance[3]*=id===2?.49:.22
    if(coach){
      // A driver scans the lane even if their portrait is also used by
      // a reader on Line 24. Neither shares the other's reaction timing.
      glance[1]*=.74
      glance[2]*=.4
      return
    }else if(id===1){
      // Three short fixations along each newspaper line, then a fast return.
      const line=time%1.61
      const step=t=>THREE.MathUtils.smoothstep(line,t,t+.075)
      glance[1]=1.51-1.01*step(.37)-1.07*step(.83)-.95*step(1.21)+3.03*step(1.49)
      glance[2]=-1.68+.32*Math.cos(time*2.3)
    }else if(id===0){
      glance[1]*=.74
      glance[2]*=.39
    }else if(id===6)glance[2]=-.93+.39*glance[2]
    const focus=seat.attention||0
    if(focus && (id===1||id===2||id===6)){
      glance[1]=THREE.MathUtils.lerp(glance[1],id===1?1.38:-1.18,focus)
      glance[2]=THREE.MathUtils.lerp(glance[2],.62,focus)
    }
  }
  return paint
}

// Road coaches borrow these already fitted, atlas-mapped portraits. Their
// driver and passenger pivots use the inverse of each tram seat's rest frame.
// Avoid a second download or a second texture upload for the motorcade.
const stock=new WeakMap()
export function roadPortraits(scene) {
  if(!stock.has(scene))stock.set(scene,[])
  return stock.get(scene)
}

// Use the saloon's scanned tweed and velvet on the motorists as well.
// Project on the unskinned coat to keep the weave fixed to moving sleeves.
// The two road batches and the passenger bones all share the same bitmap.
export function coatPaint(ink,scene,bus=false){
  const material=ink(0xffffff,{name:bus?'North Quay • service cloth':'Motorists • wool and kid',
    vertexColors:true,lit:bus?.643:.82,rim:.24,emissive:bus?.245:0,side:THREE.DoubleSide})
  if(!scene||material.userData.roadWeave)return material
  const stock=roadPortraits(scene)
  const scan=material.userData.roadWeave=stock.scan??={value:null}
  const setup=material.onBeforeCompile
  material.customProgramCacheKey=()=> 'nocturne:road:cloth'
  material.onBeforeCompile=shader=>{
    setup(shader)
    shader.uniforms.nRoadWeave=scan
    shader.vertexShader='varying vec3 vCoat;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nvCoat=position;')
    shader.fragmentShader='varying vec3 vCoat; uniform sampler2D nRoadWeave;\n'+shader.fragmentShader.replace(
      'outgoingLight = paint(outgoingLight);',[
        'vec3 dSleeve=abs(cross(dFdx(vCoat),dFdy(vCoat)));',
        'dSleeve/=max(1.e-14,max(dSleeve.x,max(dSleeve.y,dSleeve.z)));',
        'dSleeve*=dSleeve; dSleeve*=dSleeve;',
        'dSleeve/=max(.0001,dSleeve.x+dSleeve.y+dSleeve.z);',
        'vec3 thread=texture2D(nRoadWeave,3.73*vCoat.zy).rgb*dSleeve.x',
        '  +texture2D(nRoadWeave,3.73*vCoat.xz).rgb*dSleeve.y',
        '  +texture2D(nRoadWeave,3.73*vCoat.xy).rgb*dSleeve.z-.502;',
        'float nap=mix(thread.r,thread.g,smoothstep(.05,.38,outgoingLight.r));',
        'float wool=1.-smoothstep(.34,.73,max(outgoingLight.r,outgoingLight.g));',
        'float edge=1.-smoothstep(.04,.64,abs(dot(normalize(nFace),normalize(cameraPosition-nWorld))));',
        'float ray=smoothstep(-.72,.91,nFace.y);',
        'outgoingLight*=1.+wool*(1.01*nap+.157*thread.b);',
        'outgoingLight+=wool*(.009+.047*edge)*(.73+.56*ray+nap)*mix(vec3(.53,.61,.94),vec3(1.,.58,.31),ray);',
        'outgoingLight = paint(max(outgoingLight,vec3(0.)));'
      ].join('\n'))
  }
  return material
}

export function dressPassengers(scene,ink,company,seats) {
  const portraits=[]
  const road=scene&&roadPortraits(scene)
  if(road){
    (road.scan??={value:null}).value=company.material.userData.fabricScan?.value
    road.newspaper=company.getObjectByName('Line 24 • Evening Star')
  }
  const uniforms=[]
  let closed=false
  let atlas
  function fit(seat,close){
    if(closed)return
    const name=cast[seat.id][0]
    const paint=passengerPaint(ink,seat,close.material.map)
    const face=new THREE.SkinnedMesh(cutPortrait(seat,close),paint)
    face.name='No. 24 • '+name
    face.userData.seat=seat.id
    face.userData.cabinOccupant=true
    face.frustumCulled=false
    face.bind(company.skeleton,company.bindMatrix)
    company.add(face)
    portraits.push(face)
    if(road){
      const rest=new THREE.Matrix4().makeRotationY(-seat.turn)
        .multiply(new THREE.Matrix4().makeTranslation(-seat.x,.154-seat.eye,-seat.z))
      road[seat.id]={geometry:face.geometry,saloon:paint,
        material:passengerPaint(ink,seat,close.material.map,true),rest}
    }
    // The simple portrait remains available until this atlas is loaded.
    const index=company.geometry.index
    index.array.fill(0,seat.start,seat.end)
    if(seat.neckEnd>seat.neckStart)index.array.fill(0,seat.neckStart,seat.neckEnd)
    index.needsUpdate=true
  }
  if(scene&&globalThis.document){
    // Use the same faces before and after a motorist leaves the wheel.
    // These two textures already belong to the street costume cache.
    for(const id of [7,8]){
      const seat={id,x:0,z:0,eye:.154,turn:0,head:0,body:0}
      passengerCostume(scene,ink,cast[id][0]).then(({close})=>{
        if(closed)return
        const geometry=cutPortrait(seat,close)
        uniforms.push(geometry)
        road[id]={geometry,material:passengerPaint(ink,seat,close.material.map,true),
          saloon:id===8?passengerPaint(ink,seat,close.material.map):null,rest:new THREE.Matrix4()}
      }).catch(e=>{if(!closed)console.warn('Using alternate motorist',e)})
    }
    // The shared sheet packs only the UV islands above each collar.
    passengerSheet(scene,true).then(({scene:heads})=>{
      const material=heads.children[0].material
      atlas=material.map
      atlas.anisotropy=4
      if(closed)atlas.dispose()
      else for(const seat of seats)fit(seat,heads.getObjectByName(cast[seat.id][0]))
      for(const mesh of heads.children)mesh.geometry.dispose()
      material.dispose()
    }).catch(error=>{
      if(closed)return
      console.warn('Using street portrait sheets',error)
      for(const seat of seats){
        const name=cast[seat.id][0]
        passengerCostume(scene,ink,name).then(({close})=>fit(seat,close))
          .catch(e=>console.warn('Using tram stand-in',name,e))
      }
    })
  }
  return ()=>{
    closed=true
    if(road){road.length=0;road.newspaper=null}
    for(const geometry of uniforms)geometry.dispose()
    atlas?.dispose()
    for(const face of portraits){company.remove(face);face.geometry.dispose()}
  }
}
