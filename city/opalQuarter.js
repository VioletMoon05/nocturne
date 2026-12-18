import { Draft, HALF, sin, cos } from './draft.js'
import { WALK } from './navigation.js'
import { palace } from './opalPalace.js'
import { spiralBaths } from './opalSpiral.js'
import { beacon, depot } from './opalBeacon.js'
import { opalPress, addresses } from './opalPress.js'
import { frontKind, frontStyle } from './display.js'
import { dressBay } from './opalStalls.js'
import { exhibition } from './opalKites.js'
import { aircraftHall, booking } from './opalSeaplane.js'
import { riverRooms } from './opalUpper.js'
import { inAvenue } from './opalLine.js'
import { quarterSurface } from './quarterSurface.js'
import { etchedDoors, vestibule } from './opalVestibule.js'
import { cargo } from './opalFreight.js'

// StreetEnds places each market hall 3.793 m behind the carriageway.
// Work in those local axes so the new sills sit on the real market
// piers. Keep visibility per corner, never one city-wide draw list.
export function buildOpalQuarter(ctx){
  const mats={...ctx.materials,...quarterSurface(ctx),...opalPress(ctx),...etchedDoors(ctx)}
  const sites=[]
  function site(name,x,z,angle,reach,reflect,draw,limit=59,bay=false,axis=null){
    const d=new Draft(mats,'East Quay • '+name)
    d.at(x,bay?0:WALK,z,angle,()=>draw(ctx,d))
    const mesh=d.finish(ctx.scene)
    sites.push({mesh,x,z,reach:reach*reach,limit,axis,dx:bay?sin(angle):0,dz:bay?cos(angle):0})
    ctx.reflectionLimits.push({mesh,x,z,range:reflect})
    return mesh
  }
  site('The Palace liner',178.793,-120,-HALF,154,68,(ctx,d)=>{
    palace(ctx,d)
    vestibule(d,0)
  },94,false,'east')
  site('The shell rooms',178.793,-72,-HALF,132,64,(ctx,d)=>{
    spiralBaths(ctx,d)
    vestibule(d,1)
  },81,false,'east')
  site('East light',178.793,-168,-HALF,236,66,beacon,143,false,'east')
  if(ctx.rivergate){
    site('Island booking office',199.5,-123,HALF,153,64,(ctx,d)=>riverRooms(ctx,d,true),68,true)
    site('Night dispatch',200.5,-24,HALF,149,58,(ctx,d)=>riverRooms(ctx,d,false),68,true)
  }
  site('Manta cables',168,-96,0,101,48,exhibition,61)
  site('Coastal Line',120,-178.793,0,158,61,(ctx,d)=>{
    aircraftHall(ctx,d)
    booking(ctx,d)
    vestibule(d,2)
  },84,false,'north')
  site('Receiving sheds',168,-178.793,0,103,54,(ctx,d)=>{
    depot(ctx,d,true)
    d.at(10.793,0,10.793,-HALF,()=>depot(ctx,d))
  },59,false,'corner')
  site('Pier seven and eight',168,-178.793,0,49,31,(ctx,d)=>{
    cargo(ctx,d,true)
    d.at(10.793,0,10.793,-HALF,()=>cargo(ctx,d,false))
  },29)
  for(const [id,[i,j,k,name]] of addresses.entries()){
    const a=HALF*k,x=i*48+sin(a)*13,z=j*48+cos(a)*13
    const style=frontStyle(i,j,k),kind=frontKind(i,j,k)
    site(name,x,z,a,71,38,(ctx,d)=>dressBay(ctx,d,id,kind,style),42,true)
  }
  ctx.updates.push(()=>{
    const {x,y,z}=ctx.camera.position
    for(const item of sites){
      const u=x-item.x,v=z-item.z
      item.mesh.visible=y<item.limit&&u*item.dx+v*item.dz> -4&&
        (u*u+v*v<item.reach||!!item.axis&&inAvenue(ctx.camera.position,item.x,item.z,item.axis))
    }
  })
}
