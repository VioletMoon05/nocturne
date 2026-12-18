import * as THREE from 'three'

// The street is submitted in the same nine batches as the skyline. A
// narrower box around each parcel keeps the opposite end of a district out
// of a street corner view. Store sheets of stone by facing once when built.
// Only perfectly axis-aligned returns can be rejected from the eye octant.
// Bevels and diagonal faces stay in group zero. Keep a separate set of
// the same six groups for a second colour material, when present.
function surfaces(world,positions,data,second,course) {
  const sector=new Uint8Array(data.length/3)
  const sizes=new Uint32Array(second?12:6)
  const p=positions.array,v=new THREE.Vector3()
  for(let j=0;j<data.length;j+=3){
    const a=3*data[j],b=3*data[j+1],c=3*data[j+2]
    world.expandByPoint(v.fromArray(p,a))
    world.expandByPoint(v.fromArray(p,b))
    world.expandByPoint(v.fromArray(p,c))
    const x=p[a],y=p[a+1],z=p[a+2]
    const u=p[b]-x,w=p[b+1]-y,h=p[b+2]-z
    const r=p[c]-x,s=p[c+1]-y,t=p[c+2]-z
    let code=0
    if(u===0&&r===0)code=w*t>h*s?1:2
    else if(h===0&&t===0)code=u*s>w*r?3:4
    else if(w===0&&s===0&&h*r>u*t)code=5
    if(second&&second(course.getZ(data[j])))code+=6
    sector[j/3]=code
    sizes[code]+=3
  }
  const groups=Array.from(sizes,n=>new data.constructor(n))
  sizes.fill(0)
  for(let i=0;i<data.length;i+=3) {
    const q=sector[i/3],index=sizes[q],face=groups[q]
    face[index]=data[i]
    face[index+1]=data[i+1]
    face[index+2]=data[i+2]
    sizes[q]+=3
  }
  return groups
}
function potential(box,p) {
  // An X/Z plane remains back-facing in the wet road, in Rivergate and
  // in every horizontal polished floor. At street height the sky-facing
  // caps above both the viewer and the mirrored viewer are hidden too.
  let set=63
  if(p.x<box.min.x)set-=2
  else if(p.x>box.max.x)set-=4
  if(p.z<box.min.z)set-=8
  else if(p.z>box.max.z)set-=16
  if(p.y<14.58&&p.y<box.min.y)set-=32
  return set
}

export function streetSightlines(ctx,visible=null,rain=true) {
  const frustum=new THREE.Frustum()
  const matrix=new THREE.Matrix4()
  const wide=new THREE.Frustum(),broad=new THREE.Matrix4()
  const areas=[]
  ctx.updates.push(()=>{
    const eye=ctx.camera.position
    // The barber's looking glasses reverse Z. Riverglass and the rooftop
    // mirrors also have their own fields of view, so retain the wider cone.
    const glass=eye.y<7.03&&Math.abs(eye.x-48)<13.2&&eye.z>2.46&&eye.z<16.54
    const {camera}=ctx
    const pane=camera.projectionMatrix.elements
    const full=glass||!camera.isPerspectiveCamera||Math.abs(pane[8])+Math.abs(pane[9])>.00001
    const pavement=rain&&eye.y<14.67
    const river=eye.x>131.5&&eye.y<34.1
    const mezzanine=eye.y>95.5&&eye.y<108.5
    if(!full){
      camera.updateMatrixWorld()
      matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      frustum.setFromProjectionMatrix(matrix)
      if(river){
        // Rivergate's undulating surface uses a wider image than the road.
        // Its waterline is 53 cm lower. Enclose both images conservatively.
        broad.copy(camera.projectionMatrix)
        broad.elements[0]/=1.157
        broad.elements[5]/=1.157
        wide.setFromProjectionMatrix(matrix.multiplyMatrices(broad,camera.matrixWorldInverse))
      }
    }
    for(const {geometry,slots,split} of areas){
      let change=false
      for(const group of slots){
        const inside=full||frustum.intersectsBox(group.world)||
          pavement&&frustum.intersectsBox(group.wet)||
          river&&wide.intersectsBox(group.river)||
          mezzanine&&frustum.intersectsBox(group.polish)
        const included=inside&&(!visible||visible(group.world,eye,group.site))
        const bits=glass?63:!included?0:group.groups.length===1?63:potential(group.world,eye)
        if(bits!==group.keep) {
          group.keep=bits
          group.start=group.second=-1
          change=true
        }
      }
      if(!change)continue
      // Reuse the GPU buffer. The index order only changes as the observer
      // crosses a face or a padded parcel boundary.
      const attr=geometry.index
      let count=0,first=Infinity,last=0
      // The two wall finishes share one vertex array, visibility mask and
      // depth draw. Give each a contiguous range only for the colour draw.
      if(split)geometry.clearGroups()
      const passes=split?2:1
      for(let pass=0;pass<passes;pass++){
        const start=count
        for(const group of slots){
          const {groups,keep}=group
          if(!keep)continue
          // An unchanged face mask at the same packed address still has
          // its exact index sequence. Track both material ranges because
          // the second can shift even when the first remains stationary.
          if((pass?group.second:group.start)===count){
            count=pass?group.limit:group.end
            continue
          }
          if(pass)group.second=count
          else group.start=count
          const before=count
          const sides=split?6:groups.length
          for(let j=0;j<sides;j++)if(keep&(1<<j)) {
            const data=groups[pass*6+j]
            attr.array.set(data,count)
            count+=data.length
          }
          if(pass)group.limit=count
          else group.end=count
          if(count>before){
            first=Math.min(before,first)
            last=count
          }
        }
        if(split&&count>start)geometry.addGroup(start,count-start,pass)
      }
      geometry.setDrawRange(0,count)
      if(last){
        // Meshes skipped by the renderer can still have a pending range.
        // A fresh pass replaces it only after carrying all live indices.
        if(attr.updateRanges.length){
          attr.clearUpdateRanges()
          first=0
          last=count
        }
        attr.addUpdateRange(first,last-first)
        attr.needsUpdate=true
      }
    }
  })

  // Optional per-parcel data follows the nonempty ranges in cuts. A
  // district can reject all finishes behind the same facade together.
  function retain(mesh,cuts,second,sites) {
    // Force the first material ranges to be populated even if every face
    // is visible from the first camera.
    const split=!!second
    const geometry=mesh.geometry,attr=geometry.index
    const pos=geometry.getAttribute('position')
    const slots=[]
    attr.setUsage(THREE.DynamicDrawUsage)
    let start=0
    for(const end of [...cuts,attr.count]){
      if(end<=start)continue
      const world=new THREE.Box3()
      const data=attr.array.subarray(start,end)
      const forward=split||mesh.material.side===THREE.FrontSide
      const groups=forward?surfaces(world,pos,data,second,geometry.attributes.course):[data.slice()]
      // Window boxes and awnings are intentionally visible on both sides.
      // Clip them at the building boundary, never by triangle orientation.
      if(!forward){
        const v=new THREE.Vector3()
        for(let n=0;n<data.length;n++)world.expandByPoint(v.fromBufferAttribute(pos,data[n]))
      }
      // Reflect the box behind y=0 before testing. It contains the exact
      // full-size projection as well as the cropped wet pavement capture.
      world.expandByScalar(.729)
      const wet=world.clone()
      wet.min.y=-world.max.y
      wet.max.y=-world.min.y
      const river=wet.clone(),polish=wet.clone()
      river.min.y-=1.06
      river.max.y-=1.06
      polish.min.y+=192
      polish.max.y+=192
      const site=sites?.[slots.length]
      slots.push({groups,world,wet,river,polish,site,keep:split?-1:63,start:-1,end:0,second:-1,limit:0})
      start=end
    }
    areas.push({geometry,slots,split})
  }
  return retain
}
