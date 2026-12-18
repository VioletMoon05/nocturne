import * as THREE from 'three'
import { movieSource } from '../shared/inline-movie.js'
import { Draft, BRONZE, TAU, HALF, cos, sin, tint } from './draft.js'
import { fan, lamp } from './ornament.js'
import { housePlate, uv } from './royalePrint.js'
import { casework } from './royaleBooths.js'
import { chair, dressStalls } from './royaleStalls.js'
import { projectionLight } from './royaleProjection.js'
import { foyer } from './royaleFoyer.js'

export function posters(ctx) {
  housePlate(ctx)
  if (typeof document==='undefined') {
    ctx.materials.playbill=ctx.materials.lamp
    return
  }
  const map=new THREE.TextureLoader().load(new URL('./playbills.jpg',import.meta.url).href)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  ctx.materials.playbill=ctx.ink(0xffffff,{map,vertexColors:true,emissive:.41})
}

export function playbill(d,id,x,y,z,w) {
  const a=(id+.002)/3,b=(id+.998)/3
  d.block(x,y-.05,z,w+.12,w*2+.109,.116,BRONZE,'metal')
  d.panel(x,y,z+.063,w,w*2,0xffffff,'playbill',[[a,.001],[b,.001],[b,.999],[a,.999]])
  casework(d,x,y,z,w,w*2)
}

function curtains(d,side) {
  const velvet=0x842039, gold=0x956052, black=0x120f1d
  // Full-depth pleats gather at the tieback. Leave a second, dark lining
  // where the front curtain pulls away from the brass picture rail.
  const rows=[[.16,.049],[.846,.153],[1.56,.363],[2.21,.611],[2.39,.636],
              [2.71,.504],[3.57,.259],[4.648,.113],[5.677,.028],[6.251,0]]
  const point=(u,i)=>{
    const [y,inset]=rows[i], q=(1-u)**2
    const x=3.887+u*5.371+inset*q
    const fold=cos(u*TAU*8+.366*sin(21*u+.39*i)+.36*inset)
    const z=-11.181+(.156+.029*cos(u*27)-.102*inset*q)*fold
    return [side*x,y,z]
  }
  const face=(pts,col)=>d.face(side>0?pts:pts.reverse(),col,'velvet')
  d.block(side*6.554,.092,-11.421,5.489,6.129,.106,0x250c1b,'velvet')
  const [[left,bottom],,[right,top]]=uv('braid')
  const hem=(u,t)=>{
    const [x,a,z]=point(u,0),[w,b,v]=point(u,1)
    return [x+(w-x)*t,a+(b-a)*t,z+(v-z)*t+.006]
  }
  for(let j=0;j<56;j++) {
    const u=j/56,v=(j+1)/56
    const trim=[hem(u,.498),hem(v,.498),hem(v,.774),hem(u,.774)]
    const x0=left+(right-left)*(j%14)/14,x1=x0+(right-left)/14
    const ink=[[x0,bottom],[x1,bottom],[x1,top],[x0,top]]
    d.face(side>0?trim:trim.reverse(),0xb06a51,'royaleInlay',side>0?ink:ink.reverse())
    for(let i=1;i<rows.length;i++) {
      const a=point(u,i-1),b=point(v,i-1)
      const col=tint(velvet,.66+.23*cos(TAU*(j+.48)/7)+.053*cos(29*u))
      face([a,b,point(v,i),point(u,i)],col)
    }
  }
  const selvedge=rows.map((_,i)=>point(0,i))
  d.chain(selvedge,.017,gold,'metal',5)
  const tie=point(0,4)
  for(const h of [0,.042]) {
    const rope=[]
    for(let i=0;i<=18;i++) {
      const t=i/18
      rope.push([side*(4.376+4.797*t),2.392-.343*sin(t*HALF*2)+h,-10.941-.163*Math.abs(2*t-1)**3])
    }
    d.chain(rope,.021,gold,'metal',5)
  }
  // Cord and tassel sit outside the film aperture, including on the dolly in.
  const x=tie[0]-.073*side
  d.rod([x,2.431,-11.054],[x,1.914,-10.963],.018,gold,'metal',6)
  d.ball(x,1.906,-10.961,.072,.095,.072,0xb37c54,'metal',8)
  d.column(x,1.469,-10.962,.121,.429,0x834335,'metal',.043,9)
  d.column(x,1.521,-10.962,.115,.023,gold,'metal',.111,9)
  d.block(side*3.815,.514,-11.207,.205,5.759,.181,black,'metal',.029)
  for(const dx of [-.057,.059]) d.block(side*(3.815+dx),.557,-11.113,.018,5.633,.028,gold,'metal')
  for(const s of [-1,1]) {
    const v=3.355+s*2.448
    const knot=[[0,.287],[.083,0],[0,-.287],[-.083,0],[0,.287]]
    d.chain(knot.map(([x,y])=>[side*(3.815+x),v+y,-11.078]),.013,gold,'metal',5)
    d.ball(side*3.815,v,-11.073,.061,.102,.032,0xb5845a,'metal',7)
  }
}

function proscenium(d) {
  for(const y of [6.17,6.299])d.block(0,y,-11.055,12.02,.016,.058,0xa56d4c,'metal')
  for(const s of [-1,1]){
    d.block(s*7.714,6.163,-11.137,3.447,.175,.459,0x291024,'velvet')
    d.block(s*7.714,6.191,-10.894,3.45,.032,.034,0x765048,'metal')
    d.block(s*9.392,.029,-11.273,.273,6.302,.479,0x251326,'marble',.045)
    d.block(s*9.392,.111,-11.024,.056,6.033,.029,0x825144,'metal')
  }
  d.block(0,.401,-10.701,11.337,.032,.041,0x76404b,'metal')
  for(let i=-8;i<=8;i++){
    const x=i*.661
    d.block(x,.147,-10.711,.579,.215,.038,0x251328,'metal',.034)
    for(let j=-2;j<=2;j++) d.block(x+j*.096,.186,-10.684,.019,.113,.02,0x895449,'metal')
  }
}

function boxOffice(ctx,d,obstacle) {
  for(const [x,w] of [[-8.709,6.53],[0,7.597],[8.709,6.53]]) {
    d.block(x,0,2.06,w,6.619,.328,0x191226,'marble')
    d.block(x,.119,2.218,w,.062,.171,BRONZE,'metal')
    d.block(x,.111,1.873,w,.064,.202,BRONZE,'metal')
    obstacle(ctx,d,x,2.083,w+.142,6.621,.664)
  }
  for(const s of [-1,1]) {
    const x=s*4.625
    d.block(x,2.861,2.06,1.678,3.701,.332,0x231d31,'marble')
    d.block(x,2.829,2.051,1.841,.113,.486,BRONZE,'metal')
    for (const t of [-1,1]) d.block(x+t*.792,0,2.069,.084,2.84,.461,bronze,'metal')
    d.column(x,3.279,2.274,.251,.071,BRONZE,'metal',.17,8)
    d.ball(x,3.194,2.32,.145,.118,.145,0xffcb88,'lamp',8)
    fan(d,x,3.749,2.27,.617,HALF*.924,1.185)
    // The sign throws a slim halo through the velvet-lined portals.
    lamp(ctx,...d.world(x,3.188,2.427),0xff9d5a,1.633,.37,2.986,.83)
  }
}

const bronze=0x785043
function shell(d) {
  d.block(0,0,-11.653,23.888,6.71,.283,0x070817,'stone')
  d.block(0,.002,-4.967,23.718,.013,13.931,0x201327,'velvet')
  d.block(0,6.36,-4.926,23.828,.214,13.988,0x121426,'stone')
  for(const s of [-1,1])d.block(11.937*s,0,-4.932,.288,6.696,13.961,0x17112a,'marble')
}

function orchestra(ctx,d,obstacle) {
  d.block(0,0,-11.093,11.739,.478,.756,0x48192e,'velvet',.149)
  d.block(0,.472,-11.087,11.942,.071,.88,BRONZE,'metal',.18)
  d.block(0,.524,-11.411,7.647,5.796,.104,0x130e1c,'metal')
  d.block(0,.559,-11.354,7.504,5.644,.052,0x976841,'metal')
  // The complete upper edge of the frame stays clear as the dolly enters.
  d.block(0,6.169,-11.227,12.269,.154,.342,0x50182c,'velvet')
  d.block(0,6.156,-11.119,11.798,.033,.229,BRONZE,'metal')
  obstacle(ctx,d,0,-11.083,11.967,6.502,.907)
  for(const side of [-1,1]) {
    const x=side*11.937
    d.block(x-side*.18,.291,-4.921,.109,.066,13.933,BRONZE,'metal')
    for(const y of [4.338,5.917]) d.block(x-side*.23,y,-4.911,.276,.099,13.931,BRONZE,'metal')
    curtains(d,side)
    obstacle(ctx,d,side*7.73,-11.215,3.683,6.26,.621)
    for(const z of [-8.995,-5.523,-2.156,.951]) {
      obstacle(ctx,d,x-side*.204,z,.389,5.078,.462)
      d.block(x-side*.204,1.416,z,.389,3.658,.462,0x36142a,'marble')
      d.column(x-side*.424,2.64,z,.121,.653,0xde6231,'lamp',.181,8)
      d.column(x-side*.427,2.502,z,.073,.21,bronze,'metal',.169,8)
      lamp(ctx,...d.world(x-side*.504,2.92,z),0xf08149,2,.39,3.7,.72)
    }
    d.block(side*4.63,.014,-3.108,1.438,.01,10.281,0x440f27,'velvet')
    for(const t of [-1,1]) d.block(side*4.63+.651*t,.021,-3.121,.028,.009,10.321,BRONZE,'metal')
  }
  proscenium(d)
  dressStalls(d)
  for(let j=0;j<4;j++) {
    const z=-3.12-j*1.456
    const seats=[-9.578,-8.634,-7.69,-6.746,-5.802,-3.103,-2.131,-1.16,1.16,2.131,3.103,5.802,6.746,7.69,8.634,9.578]
    for(const [i,x]of seats.entries()){
      chair(d,x,z,j,i)
      obstacle(ctx,d,x,z,.834,.972,.676)
    }
    for(const x of [-5.289,-3.989,3.989,5.289]) d.block(x,.033,z,.037,.013,.222,0xb15239,'lamp')
  }
  // Projection box above the central aisle.
  d.block(0,4.589,1.687,2.682,1.54,.766,0x0d1020,'marble',.173)
  d.block(0,4.474,1.698,2.844,.122,.992,0x3b2933,'metal',.176)
  d.rod([0,5.193,1.308],[0,5.193,.994],.218,bronze,'metal',12,.17,true)
  d.rod([0,5.193,.993],[0,5.193,.966],.138,0xffdfa2,'lamp',12,.138,true)
}

function movie(ctx,parent) {
  if (typeof document==='undefined') return
  const projection=new THREE.Group()
  projection.name='The Royale • matinee'
  parent.add(projection)
  const film=document.createElement('video')
  film.defaultMuted=true
  film.muted=true
  film.loop=true
  film.playsInline=true
  film.preload='none'
  const texture=new THREE.VideoTexture(film)
  texture.colorSpace=THREE.SRGBColorSpace
  texture.generateMipmaps=false
  const surface=new THREE.MeshBasicMaterial({color:0x100f19,toneMapped:false})
  const screen=new THREE.Mesh(new THREE.PlaneGeometry(7.34,5.505),surface)
  screen.position.set(48,3.51,59.32)
  screen.rotation.y=Math.PI
  projection.add(screen)
  const beam=projectionLight()
  projection.add(beam)
  const pool={x:48,y:3.51,z:58.76,color:0xb1b8ff,radius:8.37,strength:0}
  ctx.lights.push(pool)
  const flare=ctx.glow(48,5.313,47.119,0xb4ccff,3.12,0)
  let loaded=false,active=false
  function pause() {
    if(active) film.pause()
    active=false
    projection.visible=false
    flare.opacity=0
    pool.strength=0
  }
  function play() {
    if(!loaded) {
      loaded=true
      film.src=movieSource(new URL('./matinee.mp4',import.meta.url).href)
      film.addEventListener('loadeddata',()=>{
        surface.map=texture
        surface.needsUpdate=true
        surface.color.set(0xffffff)
      },{once:true})
    }
    active=true
    projection.visible=true
    film.play().catch(()=>{
      if (active) {
        // Browser power-saving modes may delay decoding until the next input.
        const resume=()=>{ if(active && film.paused) film.play().catch(()=>{}) }
        window.addEventListener('pointerdown',resume,{once:true})
        window.addEventListener('keydown',resume,{once:true})
      }
    })
  }
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) pause() })
  ctx.onPause?.(flag=>{
    if (flag && active) {
      film.pause()
      active=false
    }
  })
  ctx.updates.push((dt,time)=>{
    const eye=ctx.camera.position
    const visible=!document.hidden && eye.y<7.14 && Math.abs(eye.x-48)<12 && eye.z>45.32 && eye.z<60.1
    if(!visible) { if(projection.visible) pause(); return }
    if(!active) play()
    const flutter=.948+.051*Math.sin(Math.floor(time*24)*29.119)
    if(surface.map) surface.color.setRGB(flutter,flutter*.967,flutter*.923)
    beam.material.uniforms.opacity.value=.081*flutter
    beam.material.uniforms.time.value=time
    pool.strength=.78*flutter
    flare.opacity=.413*flutter
  })
  pause()
}

export function auditorium(ctx,d,obstacle) {
  boxOffice(ctx,d,obstacle)
  foyer(ctx,d)
  shell(d)
  // The lobby is fully glazed. The stalls behind the masonry are only
  // visible from the forecourt and the pair of offset entrance doors.
  const stalls=new Draft(d.materials,'The Royale • orchestra')
  stalls.at(d.ox,d.oy,d.oz,Math.atan2(d.s,d.c),()=>orchestra(ctx,stalls,obstacle))
  const room=stalls.finish(ctx.scene)
  ctx.reflectionLimits.push({mesh:room})
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    // The limiting ray joins the outermost pane to the opposite
    // stall door, 16.9 m across the 11.1 m depth of the lobby.
    const outside=Math.max(0,34.94-p.z)
    room.visible=p.y<9&&p.z<60.2&&p.z>11.8&&Math.abs(p.x-48)<11.991+1.53*outside
  })
  movie(ctx,ctx.scene)
}
