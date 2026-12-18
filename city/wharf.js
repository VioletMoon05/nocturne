import { Group } from 'three'
import { murex } from './wharfSmack.js'
import { Draft } from './draft.js'
import { wharfEtch } from './wharfEtch.js'
import { marketLights,swags } from './wharfLights.js'
import { catchSale } from './wharfCatch.js'
import { workPier } from './wharfDock.js'
import { arcade } from './wharfArcade.js'

export function wharf(ctx,root){
  const market=new Group()
  market.name='Lanternfish Market'
  root.add(market)
  wharfEtch(ctx)
  const d=new Draft(ctx.materials,'Lanternfish • fishmongers and public gallery')
  const detail=new Draft(ctx.materials,'Lanternfish • the night sale')
  marketLights(ctx,d)
  swags(ctx,d)
  d.face([[205.438,.129,35],[212,.129,35],[212,.129,-1],[205.438,.129,-1]],0xffffff,'wetQuay')
  arcade(ctx,d,detail)
  catchSale(ctx,d,detail,market)
  workPier(ctx,d,detail,market)
  murex(ctx,market,d)
  d.finish(market)
  const near=detail.finish(market)
  ctx.updates.push(()=>{
    const eye=ctx.camera.position
    const distance=(eye.x-212)**2+(eye.z-17)**2+eye.y**2
    market.visible=(eye.x>161||eye.y>33)&&distance<209*209
    near.visible=distance<45*45
  })
}
