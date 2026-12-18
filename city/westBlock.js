import * as THREE from 'three'
import { Draft, HALF } from './draft.js'
import { pierSurfaces } from './riverMetal.js'
import { wireless } from './westBlockWireless.js'
import { printSurface, printCrop } from './westBlockImprint.js'
import { mixingDesk, installMeters } from './westBlockMeters.js'
import { couture } from './westBlockCouture.js'
import { atelier } from './westBlockAtelier.js'
import { airMail, propeller } from './westBlockAirmail.js'
import { violetta } from './westBlockDragonfly.js'
import { violetFront, postOffice } from './westBlockReturns.js'
import { fenwick } from './westBlockTailors.js'
import { petal } from './westBlockConservatory.js'
import { keyboard } from './westBlockKeys.js'
import { longPlay } from './westBlockLongPlay.js'
import { liner } from './westBlockLiner.js'
import { crossing } from './westBlockCrossing.js'
import { etoile } from './westBlockEtoile.js'
import { pendant } from './westBlockBijoux.js'
import { waterloo } from './westBlockWaterloo.js'
import { proofSurface } from './westBlockProof.js'
import { madeleine } from './westBlockMadeleine.js'
import { legends } from './westBlockLegends.js'
import { writing } from './westBlockWrite.js'
import { recital } from './westBlockRecital.js'
import { telegraph } from './westBlockTelegraph.js'

// Grand, from Parliament to Orchard. The shop glass, pavement and entrances
// are owned by the original stores. Only dress the existing architecture.
export function buildWestBlock(ctx){
  const surfaces={...pierSurfaces(ctx),print:printSurface(ctx),proof:proofSurface(ctx),
    silkGlass:ctx.ink(0xffffff,{vertexColors:true,side:THREE.DoubleSide,
      emissive:.796,lit:.262,rim:.24,metal:.082,
      scan:ctx.materials.enamel.userData?.veins,profile:[1.91,.498,.256,1.05]})}
  const sites=[]
  function site(name,x,z,a,reach,reflect,build){
    const draft=new Draft(surfaces,(x<0?'Grand':'Mercer')+' • '+name)
    draft.at(x,0,z,a,()=>build(draft))
    const mesh=draft.finish(ctx.scene)
    ctx.reflectionLimits.push({mesh,x,z,range:reflect})
    sites.push({x,z,mesh,reach:reach**2,dx:Math.sin(a),dz:Math.cos(a)})
    return mesh
  }
  site('Stardust transmission',-61,-48,-HALF,128,64,wireless)
  const desk=site('Stardust desk',-61,-48,-HALF,86,52,mixingDesk)
  site('Carlton • the winter fan',-83,-48,HALF,128,64,couture)
  site('Carlton • atelier',-83,-48,HALF,86,52,atelier)
  site('Violetta • the glasshouse',-48,-35,0,97,57,d=>{violetta(d);violetFront(d)})
  const plane=site('Air Mail • midnight courier',-48,-61,Math.PI,107,58,d=>{airMail(d);postOffice(d)})
  site('Fenwick • measuring room',-48,-83,0,89,53,fenwick)
  site('Petal & Stem • palm house',-48,-13,Math.PI,95,53,petal)
  const organ=site('Long Play • theatre organ',-61,-96,-HALF,115,61,d=>{longPlay(d);recital(d)})
  site('Pacific • the crossing',-83,-96,HALF,127,67,d=>{crossing(d);liner(d);telegraph(d,printCrop)})
  const library=site('Waterloo • first edition',61,-48,HALF,129,66,waterloo)
  const boutique=site('Étoile • the comet',48,-35,0,112,58,etoile)
  site('Arcadia • Legends',83,-48,-HALF,126,66,legends)
  site('Madeleine • the pattern room',96,-61,Math.PI,136,72,madeleine)
  const swing=pendant(surfaces,boutique)
  const write=writing(surfaces,library)
  const strike=keyboard(surfaces,organ)
  const spin=propeller(surfaces,plane)
  const indicate=installMeters(surfaces,desk)
  ctx.updates.push((dt,time)=>{
    const {x,y,z}=ctx.camera.position
    for(const f of sites){
      const u=x-f.x,v=z-f.z
      f.mesh.visible=y<64&&u*f.dx+v*f.dz> -3.1&&u*u+v*v<f.reach
    }
    if(plane.visible)spin(time)
    if(library.visible)write(time)
    if(boutique.visible)swing(time)
    if(desk.visible||organ.visible){
      // One sample of the Opal score drives both of the mechanical signs.
      const notes=ctx.sound?.performance
      if(organ.visible)strike(dt,notes?.keys)
      if(desk.visible)indicate(dt,notes)
    }
  })
}
