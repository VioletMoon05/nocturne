import * as THREE from 'three'
import { Draft, BLACK, BLUE, BRONZE, HALF, cos, sin, TAU } from './draft.js'
import { lamp, balustrade, fluted, diffuser } from './ornament.js'
import { portal } from './vaultLight.js'
import { fanlight, mould } from './fanlight.js'
import { parquet } from './parquet.js'
import { furnishBallroom } from './dining.js'
import { palms } from './palms.js'
import { wing } from './wings.js'
import { musicWall, ceiling } from './lyre.js'
import { dressCanopy, easternFacade, lanternRoof, illuminateRoof } from './canopy.js'
import { distantBay } from './bay.js'
import { crescentRail, opalStandard } from './crescentWalk.js'
import { peacock, cascade, bandstand } from './ballroomRevue.js'
import { ballroomPalace, supperWalk } from './ballroomPalace.js'
import { opalPolish } from './opalPolish.js'

const gilt=0xb1774b, acajou=0x4c2b30, stone=0x171627

function promenade(ctx,d) {
  const x=55.4
  d.at(x,96,-24.442,0,()=>{
    d.block(0,-.691,0,3.722,.293,22.231,0x12203d,'stone',.042)
    d.block(0,-.398,0,3.905,.066,22.297,BRONZE,'metal',.044)
    d.block(0,-.332,0,3.851,.306,22.178,0x18223e,'marble',.067)
    const tiled=!!ctx.materials.pavement
    d.block(0,-.032,0,3.668,tiled?.031:.045,24.511,0x23223f,'marble')
    if(tiled) d.face([[-1.834,.012,-12.255],[-1.834,.012,12.255],
      [1.834,.012,12.255],[1.834,.012,-12.255]],0xffffff,'pavement')
    for(const s of [-1,1]) {
      const u=1.789*s
      const truss=[]
      for(let i=-8;i<=8;i++) {
        const v=i*1.415
        const y=-1.17-3.23*(i/8)**2
        truss.push([u,y,v])
        d.block(u,y,v,.137,-y-.428,.106,BLUE,'metal')
        if(i<8)d.rod([u,y,v],[u,-.637,v+1.415],.054,0x324164,'metal',4)
      }
      d.chain(truss,.143,0x1a2745,'metal',6)
      if(tiled) crescentRail(d,u)
      else d.at(u,.006,.041,HALF,()=>balustrade(d,0,0,0,23.971))
      ctx.nav.wall(...d.world(u,0,0),.183,1.076,24.292)
      for(const [dist,w] of [[1.412,.016],[1.509,.042]]) d.block(s*dist,.013,0,w,.004,24.457,0x674e46,'metal')
      for(let j=-2;j<=2;j++) {
        const z=j*4.317
        if(tiled) opalStandard(d,u,z)
        else d.block(u,.012,z,.243,1.072,.251,0x213052,'marble',.037)
        d.column(u,1.081,z,.154,.078,BRONZE,'metal',.137,8)
        diffuser(d,u,1.159,z,.109,.386,.079,8,0xffc273)
        d.column(u,1.545,z,.103,.102,acajou,'metal',.016,6)
        for(let i=0;i<8;i++) {
          const dx=cos(i*TAU/8),dz=sin(i*TAU/8)
          d.rod([u+.111*dx,1.152,z+.111*dz],[u+.081*dx,1.546,z+.081*dz],.009,BLACK,'metal',4)
        }
        lamp(ctx,...d.world(u,1.339,z),0xff9055,1.793,.373,j===0?2.87:0,.921)
        ctx.nav.wall(...d.world(u,0,z),.263,1.644,.263,true)
      }
    }
    for(let j=-5;j<=5;j++) {
      const z=j*2.1585
      d.block(0,.013,z,2.875,.005,.015,0x614248,'metal')
      for(const s of [-1,1])d.at(s*1.411,.014,z,HALF/2,()=>{
        d.block(0,0,0,.231,.009,.231,gilt,'metal')
        d.block(0,.009,0,.143,.008,.143,acajou,'metal')
      })
    }
  })
  ctx.nav.air(x,91.49,-24.442,3.956,6.251,24.517)
}

function approach(ctx,d) {
  d.at(55.4,96,-36.418,0,()=>{
    for(const h of [3.317,3.464])d.block(0,h,-.205,3.876,.059,.811,0x79513e,'metal')
    for(const s of [-1,1]) {
      fluted(d,s*1.985,0,0,3.914,.268,0x241e39,12)
      ctx.nav.wall(...d.world(1.985*s,0,0),.674,3.919,.674,true)
      for(const j of [0,.147]) {
        d.block(s*(1.656+j),0,-.205,.052,3.407,.792,0x79513e,'metal')
      }
      const p=[]
      for(let j=0;j<=10;j++)p.push([s*(1.622-.607*sin(j*HALF/10)),3.238-.625*cos(j*HALF/10)])
      mould(d,p,.033,.055,.172,acajou,gilt)
      d.column(s*2.847,1.971,.314,.132,.791,0xffbc6b,'lamp',.092,8)
      d.column(s*2.847,1.728,.314,.057,.243,acajou,'metal',.156,8)
      d.column(s*2.847,2.762,.314,.121,.104,gilt,'metal',.018,8)
      d.block(s*2.847,1.682,.16,.072,.826,.369,BRONZE,'metal')
      lamp(ctx,...d.world(s*2.847,2.24,.348),0xff8a4a,2.46,.363,3.443,1.08)
    }
    d.block(0,3.821,0,4.612,.807,.853,0x191930,'marble',.053)
    d.block(0,3.753,0,4.666,.079,.886,gilt,'metal',.061)
    d.block(0,4.624,0,4.679,.073,.891,gilt,'metal',.059)
    d.block(0,3.671,.434,4.692,.151,1.098,0x231e38,'marble',.076)
    d.block(0,3.683,.961,4.69,.042,.098,gilt,'metal')
    portal(ctx,d)
  })
}

function shell(ctx,d) {
  d.at(48,96,-48,0,()=>{
    d.block(0,-.878,0,26.22,.461,26.22,BLUE,'stone',.714)
    d.block(0,-.421,0,26.424,.078,26.424,0x63413d,'metal',.69)
    d.block(0,-.346,0,26.131,.346,26.131,0x161b34,'marble',.687)
    d.block(0,8.628,.421,21.623,.514,22.958,0x1b1a29,'stone',.082)
    d.block(0,9.143,.421,22.116,.116,23.431,0x705048,'metal',.264)
    d.block(0,9.259,.421,22.065,.366,23.397,0x15213d,'marble',.263)
    d.block(0,9.625,.421,21.432,.068,22.794,0x39415c,'metal',.336)
  })
  ctx.nav.air(48,95.08,-48,26.63,11.44,26.63)
  ctx.nav.wall(48,104.618,-47.58,21.63,1.085,22.983)
  // Bottom-referenced jambs keep the player, chase camera and the wall aligned.
  function wall(a,b,z,base=0) {
    d.block((a+b)/2,96+base,z,b-a,8.655-base,.42,stone,'ashlar')
    ctx.nav.wall((a+b)/2,96+base,z,b-a,8.655-base,.43)
  }
  wall(57.002,58.911,-36.658)
  wall(53.798,57.002,-36.658,3.278)
  d.block(58.693,96,-47.618,.419,8.655,21.916,stone,'ashlar')
  ctx.nav.wall(58.693,96,-47.618,.426,8.655,21.916)
}

// Project a room's bounds back onto the opaque roof or the floor slab. Each
// extremum on a horizontal section is attained at one of its four corners.
// The test is conservative even on a steep turn over the glass roof.
function covered(eye,box) {
  const high=eye.y>105.7
  if(!high && eye.y>95.1)return false
  const plane=high?104.651:95.881
  const a=box.min,b=box.max
  if(high?b.y>=plane:a.y<=plane)return false
  const u=(plane-a.y)/(eye.y-a.y), v=(plane-b.y)/(eye.y-b.y)
  const lo=Math.min(u,v), hi=Math.max(u,v)
  const side=(x,t)=>x+(t-x)*(t<x?hi:lo)
  if(side(a.x,eye.x)<(high?37.35:35.72) || side(a.z,eye.z)<(high?-58.94:-60.28))return false
  if(-side(-b.x,-eye.x)>(high?58.65:60.28) || -side(-b.z,-eye.z)>(high?-36.22:-35.72))return false
  return true
}

export function buildBallroom(ctx) {
  illuminateRoof(ctx)
  const room=new THREE.Group()
  room.name='The ballroom • west window'
  ctx.scene.add(room)
  const sections=[]
  const section=(d,role='inside',apertures)=>{
    const reflect=role!=='outside'&&role!=='east'&&role!=='roof'&&role!=='remote'
    const part=d.finish(reflect?room:ctx.scene)
    const box=new THREE.Box3().setFromObject(part,true)
    const image=box.clone()
    image.min.y=192.012-box.max.y
    image.max.y=192.012-box.min.y
    sections.push({part,role,box,image,reflect,apertures})
    ctx.reflectionLimits.push({mesh:part})
  }
  const draw=(name,build,role)=>{
    const d=new Draft(opalPolish(ctx,role==='roof'?'crest':'salon'),'The ballroom • '+name)
    build(ctx,d)
    section(d,role)
  }
  draw('stonework',shell,'support')
  const bays=new Draft(opalPolish(ctx),'The ballroom • foyer and window bays')
  approach(ctx,bays)
  dressCanopy(ctx,bays)
  peacock(ctx,bays)
  const outer=new Draft(opalPolish(ctx),'The northern walk • ballroom and foyer')
  promenade(ctx,outer)
  supperWalk(outer)
  section(outer,'outside')
  draw('east façade',easternFacade,'east')
  draw('lantern roof',(ctx,d)=>{
    lanternRoof(ctx,d)
    ballroomPalace(ctx,d)
  },'roof')
  draw('bronze fanlight',fanlight)
  draw('supper tables',furnishBallroom,'tables')
  draw('fan palms',palms)
  for(const north of [true,false]) {
    const label='The ballroom • '+(north?'north':'south')
    const detail=new Draft(opalPolish(ctx,'salon'),label+' velvet alcoves')
    wing(ctx,bays,detail,north)
    section(detail)
  }
  const range=(a,b)=>new THREE.Box3(new THREE.Vector3(...a),new THREE.Vector3(...b))
  const openings=[
    range([37.32,96,-59.17],[58.97,104.74,-57.96]),
    range([37.26,96,-37.27],[53.9,104.74,-36.16]),
    range([52.24,96,-37.32],[58.39,104.69,-35.23])
  ]
  const aperture=box=>{
    const image=box.clone()
    image.min.y=192.012-box.max.y
    image.max.y=192.012-box.min.y
    return {box,image}
  }
  section(bays,'support',openings.map(aperture))
  draw('orchestral lyre',(ctx,d)=>{
    musicWall(ctx,d)
    bandstand(ctx,d)
  })
  draw('suspended glass',(ctx,d)=>{
    ceiling(ctx,d)
    d.at(46,96,-48,0,()=>cascade(d))
  })
  draw('western prospect',distantBay,'remote')
  parquet(ctx,room)
  const frustum=new THREE.Frustum(),projection=new THREE.Matrix4(),eye=new THREE.Vector3()
  ctx.updates.push(()=>{
    const camera=ctx.camera
    camera.updateMatrixWorld()
    eye.setFromMatrixPosition(camera.matrixWorld)
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const interior=eye.x>37.37&&eye.x<58.64&&eye.z> -58.62&&eye.z< -36.64&&eye.y>95.88&&eye.y<104.751
    const mirror=eye.x>34.9&&eye.x<61.1&&eye.z> -61.1&&eye.z< -29.8&&eye.y>96&&eye.y<104.8
    // From the opposite terrace the bay was dropping to its distant
    // silhouette just behind the lamps, erasing the whole ballroom.
    const terrace=eye.y>92&&eye.y<104&&eye.z>=-36.5&&eye.z<18&&Math.abs(eye.x-48)<27
    const remote=(!terrace&&(eye.x-48)**2+(eye.z+48)**2+(eye.y-97)**2>46**2)||eye.y<80||eye.y>111
    for(const {part,role,box,image,reflect,apertures} of sections) {
      let visible=frustum.intersectsBox(box)||(mirror&&reflect&&frustum.intersectsBox(image))
      if(visible) {
        if(role==='remote')visible=remote
        else if(role==='inside'||role==='tables'||role==='outside')visible=!remote&&!covered(eye,box)
        else if((role==='east'||role==='roof')&&interior)visible=false
        else if(apertures)visible=apertures.some(a=>frustum.intersectsBox(a.box)||(mirror&&frustum.intersectsBox(a.image)))
      }
      part.visible=visible
    }
  })
}
