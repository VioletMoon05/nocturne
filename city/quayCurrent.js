import { DynamicDrawUsage } from 'three'

// A motorised contact drum steps power through three banks of lamps.
// Only the enamel glints are animated, leaving all the architectural
// lighting steady, including the baked contribution to the pavement.
const banks=new WeakMap()
const schedule={
  gallery:{period:8.42,duration:.623,gain:1.92},
  savoy:{period:7.33,duration:.814,gain:1.146},
  couture:{period:10.87,duration:.934,gain:.911}
}
export function filament(d,name,offset,draw){
  const color=d.batch('shade').color
  const start=color.length
  draw()
  if(start===color.length)return
  let records=banks.get(d)
  if(!records)banks.set(d,records=[])
  records.push({start,stop:color.length,offset,x:d.ox,z:d.oz,...schedule[name]})
}

export function installFilaments(ctx,d,mesh){
  const records=banks.get(d)
  if(!records)return
  banks.delete(d)
  const attr=mesh.geometry.attributes.color
  attr.setUsage(DynamicDrawUsage)
  for(const item of records){
    item.src=attr.array.slice(item.start,item.stop)
    item.previous=0
  }
  let active=false
  ctx.updates.push((_,time)=>{
    const p=ctx.camera.position
    const near=Number.isFinite(time)&&p.x< -59&&p.z<21&&p.y<47
    if(!near&&!active)return
    active=near
    // Index culling never moves vertex data. Preserve the calibrated
    // tints and upload only the small strips touched on this frame.
    const pending=attr.updateRanges.length>0
    let changed=false
    for(const item of records){
      if(!pending)item.pending=false
      const phase=(time+item.period-item.offset)%item.period
      const t=phase/item.duration
      const level=near&&t>0&&t<1&&Math.abs(p.x-item.x)<62&&Math.abs(p.z-item.z)<62?16*t*t*(1-t)*(1-t):0
      if(level===item.previous)continue
      item.previous=level
      const gain=1+item.gain*level
      for(let i=item.start;i<item.stop;i++)attr.array[i]=item.src[i-item.start]*gain
      if(!item.pending) {
        attr.addUpdateRange(item.start,item.stop-item.start)
        item.pending=true
      }
      changed=true
    }
    if(changed)attr.needsUpdate=true
  })
}
