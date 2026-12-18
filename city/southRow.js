import { Draft, HALF, cos, sin } from './draft.js'
import { WALK } from './navigation.js'
import { market, flowerStalls } from './southMarket.js'
import { marketFinishes } from './marketGlass.js'
import { heartbeat } from './marketRhapsody.js'
import { bookshop } from './marketPress.js'
import { marketRoof, lateMarket } from './marketStreet.js'
import { radio, mayfair, serenade } from './southMusic.js'
import { southInk } from './southInk.js'
import { houseFinishes } from './madisonGlass.js'
import { row, riverside, threshold } from './southGallery.js'
import { radioLobby, mayfairLobby } from './southDisplay.js'
import { receiving } from './southReceiving.js'
import { freight } from './southAir.js'
import { baths } from './southBaths.js'
import { tulips, board } from './southOrchid.js'
import { streetSightlines } from './streetSightlines.js'

// The four apartment cores are solid within nine metres of their centre.
// That stays inside even the backs of the deep Madison stoops. Project a
// padded facade toward the lens until the last of its four corners enters
// that footprint. Only reject it if all four are inside at the same time.
// Wet asphalt mirrors share the sightline in plan.
function hidden(box,p,x,z){
  const l=x-9,r=x+9,n=z-9,f=z+9
  let t=0
  if(p.x<l){
    if(box.min.x<=l)return false
    t=(l-p.x)/(box.min.x-p.x)
  }else if(p.x>r){
    if(box.max.x>=r)return false
    t=(r-p.x)/(box.max.x-p.x)
  }
  if(p.z<n){
    if(box.min.z<=n)return false
    t=Math.max(t,(n-p.z)/(box.min.z-p.z))
  }else if(p.z>f){
    if(box.max.z>=f)return false
    t=Math.max(t,(f-p.z)/(box.max.z-p.z))
  }
  return t>0&&p.x+(box.min.x-p.x)*t>l-.001&&p.x+(box.max.x-p.x)*t<r+.001&&
    p.z+(box.min.z-p.z)*t>n-.001&&p.z+(box.max.z-p.z)*t<f+.001
}
function facing(box,p,site){
  return site.show&&(p.y>16.15||!(
    hidden(box,p,-144,144)||hidden(box,p,-96,144)||
    hidden(box,p,-144,96)||hidden(box,p,-96,96)))
}

// Far down Monroe the sightline can cross the rest of west Madison.
// Never treat an open shop or a registered passage as an occluder.
function marketSightlines(ctx){
  const cores=[]
  for(const i of [-3,-2])for(const j of [-3,-2,-1,0,1]){
    const k=i+','+j
    if(ctx.rooms?.has(k)||[0,1,2,3].some(q=>ctx.openFronts?.has(k+','+q)))continue
    cores.push([i*48,j*48])
  }
  return cores
}

// A block of houses shares a mesh per finish. Keep cut points at each
// frontage for the camera and the wet pavement, so a walk down Monroe
// never submits every balcony or the pearl display in the next street.
function block(ctx,surfaces){
  const d=new Draft(surfaces,'Southwest • Monroe and Riverside')
  const cuts=new Map(),sites=[]
  const at=(x,z,a,draw,range=75,back=-1.521,far=0)=>{
    const site={x,z,s:sin(a),c:cos(a),radius:range*range,min:far*far,back,show:true}
    sites.push(site)
    d.at(x,WALK,z,a,()=>draw(ctx,d))
    for(const [id,b] of d.data){
      if(!cuts.has(id))cuts.set(id,{ends:[],units:[]})
      const {ends,units}=cuts.get(id)
      if(!b.i.length||b.i.length===ends.at(-1))continue
      ends.push(b.i.length)
      units.push(site)
    }
  }
  const finish=()=>{
    const mesh=d.finish(ctx.scene)
    ctx.updates.push(()=>{
      const p=ctx.camera.position
      mesh.visible=false
      for(const site of sites){
        const u=p.x-site.x,v=p.z-site.z
        const dist=u*u+v*v
        site.show=p.y<49&&dist<site.radius&&dist>=site.min&&u*site.s+v*site.c>=site.back
        if(site.show)mesh.visible=true
      }
    })
    let cores
    const retain=streetSightlines(ctx,(box,p,site)=>{
      if(!facing(box,p,site))return false
      if(!site.min||p.y>16.15||p.z>=58.01)return true
      cores??=marketSightlines(ctx)
      for(const [x,z] of cores)if(hidden(box,p,x,z))return false
      return true
    })
    for(const part of mesh.children){
      const {ends,units}=cuts.get(part.name.split(' • ').at(-1))
      retain(part,ends,null,units)
    }
    ctx.reflectionLimits.push({mesh,x:-133,z:117,range:90})
  }
  return {at,finish}
}

// Southwest facades are composed after the storefronts, leaving the
// existing street plan and traffic envelope intact.
export function* buildSouthRow(ctx) {
  if(!ctx.art)return
  ctx.scene.userData.southRow=true
  const surfaces={...houseFinishes(ctx),...marketFinishes(ctx),southInk:southInk(ctx)}
  const fronts=block(ctx,surfaces)
  fronts.at(-178.793,120,HALF,market,123)
  fronts.at(-178.793,120,HALF,marketRoof,410,-1.521,123)
  fronts.at(-178.793,120,HALF,lateMarket,410,-1.521,75)
  yield .33
  fronts.at(-179,96,HALF,heartbeat,88)
  fronts.at(-179,144,HALF,bookshop,90)
  fronts.at(-178.793,72,HALF,receiving,142)
  fronts.at(-120,178.793,2*HALF,freight,146)
  fronts.at(-168,178.793,2*HALF,baths(),118)
  fronts.at(-178.793,168,HALF,baths(true),118)
  fronts.at(-156.628,156.628,-HALF*.5,tulips,114,-6.414)
  fronts.at(-157,144,-HALF,board(11))
  fronts.at(-144,157,0,board(12))
  fronts.at(-109,144,-HALF,board(13))
  ctx.nav.wall(-157.631,4.153,157.631,2.921,3.781,2.921)
  ctx.nav.air(-157.805,4.107,157.805,6.221,11.387,6.221)
  ctx.nav.air(-168,8.837,177.793,21.929,5.937,2.156)
  ctx.nav.air(-178.239,8.837,168,1.553,5.937,21.929)
  ctx.nav.wall(-178.064,.12,178.069,1.123,9.051,1.123,true)
  ctx.nav.air(-120,8.931,177.476,16.471,7.477,3.022)
  ctx.nav.air(-120,5.339,178.388,21.883,12.279,.959)
  ctx.nav.air(-177.285,8.968,72,3.083,7.747,5.588)
  ctx.nav.air(-178.081,5.411,72,1.554,10.72,21.91)
  fronts.at(-178.793,120,HALF,flowerStalls)
  // Monroe crosses the boundary between two navigation blocks at
  // z=120. Split the canopy down its centre so the roof stops the lens
  // from either approach. The curved eaves return towards the wall.
  for(const s of [-1,1]){
    for(const [u,len,projection] of [[1.88,3.76,3.313],[5.647,3.774,2.892],[9.098,3.128,2.094]]){
      ctx.nav.wall(-178.793+projection*.5,3.831,120+s*u,projection,1.306,len)
    }
    ctx.nav.wall(-178.362,5.096,120+s*5.55,1.001,3.838,11.1)
    ctx.nav.wall(-177.783,8.91,120+s*5.657,2.099,5.932,11.314)
    // Low return of the curved bronze stays. Leave the trailing vines
    // permeable so brushing one never shortens the camera boom.
    ctx.nav.wall(-177.578,3.22,120+s*2.051,.683,.664,.159)
    ctx.nav.wall(-177.825,3.367,120+s*6.179,.424,.492,.159)
  }
  ctx.nav.air(-178.362,5.096,120,1.001,3.838,22.2)
  ctx.nav.air(-177.783,8.91,120,2.099,5.827,22.638)
  yield .6
  fronts.at(-131,96,HALF,(ctx,d)=>{radio(ctx,d);threshold(ctx,d,1,4)},84)
  fronts.at(-109,96,-HALF,(ctx,d)=>{mayfair(ctx,d);threshold(ctx,d,2,0)},84)
  fronts.at(-131,96,HALF,radioLobby,41)
  fronts.at(-109,96,-HALF,mayfairLobby,41)
  ctx.nav.wall(-129.944,3.537,96,1.886,1.043,8.501)
  ctx.nav.wall(-110.537,3.362,96,2.814,.844,7.173)
  ctx.nav.air(-130.184,4.218,96,2.013,9.571,21.298)
  ctx.nav.air(-110.189,4.287,96,2.574,6.651,22.781)
  fronts.at(-120,96,0,serenade,91,-92)
  ctx.nav.air(-120,7.219,96,22.35,3.972,18.991)
  yield .84
  for(const [,x,z,a,detail] of [
    ['Atlas apartments',-144,109,0,row(3,1,true)],
    ['Arcadia apartments',-144,131,2,row(3,3,true)],
    ['Upper Riverside',-96,157,0,riverside],
    ['Lower Riverside',-144,157,0,row(0,2,true)],
    ['West Quay',-157,96,-1,row(2,4,true)],
    ['Garden side',-157,144,-1,row(2,1)],
    ['The north galleries',-144,83,2,row(0,3)],
    ['The eastern galleries',-96,83,2,row(2,2)],
    ['The south galleries',-96,109,0,row(2,4)],
    ['The foot of Madison',-109,144,-1,row(0,1)]
  ]){
    fronts.at(x,z,a*HALF,detail)
    const X=x+sin(a*HALF),Z=z+cos(a*HALF)
    ctx.nav.air(X,6.21,Z,a%2?2.682:24.58,8.183,a%2?24.58:2.682)
  }
  fronts.finish()
}
