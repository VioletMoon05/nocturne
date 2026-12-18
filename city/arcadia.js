import * as THREE from 'three'
import { Draft, HALF, TAU } from './draft.js'
import { WALK } from './navigation.js'
import { arcade } from './arcadiaFront.js'
import { bookPrint, page, roseUV } from './arcadiaPrint.js'
import { brass, gilt, walnut, Cabinetry, timber } from './arcadiaJoinery.js'
import { readingRoom } from './arcadiaHall.js'

// The bell hangs on a short arm just inside the jamb, over the folded
// door. Its oscillation decays before the next customer reaches the aisle.
function chime(ctx,root,mats){
  const d=new Draft(mats,'Arcadia • door bell')
  d.column(0,-.041,0,.028,.157,brass,'metal',.021,7)
  d.column(0,-.107,0,.084,.083,gilt,'metal',.026,10)
  d.column(0,-.183,0,.137,.086,brass,'metal',.081,12)
  d.column(0,-.201,0,.148,.024,gilt,'metal',.143,12)
  d.ball(0,-.211,0,.039,.044,.039,walnut,'metal',7)
  const bell=d.finish(root)
  bell.position.set(35.657,3.119,-6.802)
  ctx.reflectionLimits.push({mesh:bell})
  let last=0,since=9
  ctx.updates.push((dt,t,people)=>{
    const p=people?.hero?.position
    if(!p)return
    const at=p.x-35.018
    if(p.y<.51&&Math.abs(p.z+5.3)<1.75&&Math.abs(at-last)<.898&&
      ((last<0&&at>=0)||(last>0&&at<=0)))since=0
    last=at
    since+=dt
    bell.rotation.z=since<2?.62*Math.exp(-3.62*since)*Math.sin(19.1*since):0
    bell.visible=ctx.camera.position.distanceToSquared(bell.position)<164
  })
}

// The eighteen stars in the brass border of the rose window are the
// same eighteen that rise from the engraving. As the page curls, each
// takes a slightly different arc and fits back into its enamel setting.
function starFlight(points,uv,index,color){
  const ink=roseUV(49/381,136/381),beads=[],ring=328*2.231/381
  const star=[[1,0],[.181,.145],[0,.78],[-.181,.145],[-1,0],[-.181,-.145],[0,-.78],[.181,-.145]]
  const drop=[[.811,0],[0,.38],[-.811,0],[0,-.38]]
  for(let j=0;j<18;j++){
    const a=TAU*j/18,red=j%3===0
    for(let tail=0;tail<3;tail++){
      const shape=tail?drop:star,base=uv.length/2,f=1/(1+.54*tail)
      for(let k=0;k<=shape.length;k++){
        uv.push(...ink)
        color.push(...(red?[2.413*f,1.456*f,.533*f]:[1.331*f,1.921*f,3.712*f]))
      }
      for(let k=0;k<shape.length;k++)index.push(base,base+1+(k+1)%shape.length,base+1+k)
      beads.push({base,shape,a,tail,pulse:2.278+((j*5)%18)*.079+.101*tail,
        height:2.034+ring*Math.cos(a),side:ring*Math.sin(a),size:(red?.114:.091)/(1+tail*1.372)})
    }
  }
  let idle=false
  return (t,hand)=>{
    const still=t<2.21||t>7.551
    if(idle&&still)return
    idle=still
    for(const {base,shape,a,tail,pulse,height,side,size}of beads){
      const v=Math.min(1,Math.max(0,(t-pulse)/(2.13+.18*Math.cos(a*4))))
      const s=v*v*(3-2*v),arc=Math.sin(Math.PI*v),twist=hand*(.461+2.437*Math.pow(1-s,2))+a
      const x=.05+1.891*s+.031*Math.cos(a)*arc
      const y=height*s+(.319+Math.cos(a)*.11)*(1-s)+arc*(1.008+.647*Math.cos(twist))
      const z=side*s+(.192+.085*Math.sin(a))*hand*(1-s)+arc*.784*Math.sin(twist)
      const rest=tail?Math.min(1,3.04*(1-v)):Math.min(1,Math.max(0,(7.391-.14*Math.cos(a)-t)*1.43))
      const r=size*Math.min(1,v*6.72)*rest*(.819+.173*Math.sin(t*7.66+a*4)+.477*s*s)
      points.setXYZ(base,x,y,z)
      for(let k=0;k<shape.length;k++)points.setXYZ(base+1+k,x,y+r*shape[k][0],z+r*shape[k][1])
    }
    points.needsUpdate=true
  }
}

// Each strip turns about the bound edge with a slightly delayed tip.
// Integrate strip lengths along the bend so the engraved leaf never
// stretches. Both faces have distinct type and a fixed place in the atlas.
function almanac(ctx,root,folio){
  const n=14,rows=5,count=(rows+1)*(n+1),width=.553
  const points=new THREE.BufferAttribute(new Float32Array(count*6+18*19*3),3)
  const uv=[],index=[],color=[],g=new THREE.BufferGeometry()
  for(let side=0;side<2;side++){
    const [[a,b],[c],,[,d]]=page(side+1)
    for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
      const k=side*count+j*(n+1)+i
      uv.push(a+(c-a)*(side?1-i/n:i/n),b+(d-b)*j/rows)
      color.push(1,.714,.413)
      if(i===n||j===rows)continue
      if(!side)index.push(k,k+1,k+n+2,k,k+n+2,k+n+1)
      else index.push(k,k+n+2,k+1,k,k+n+1,k+n+2)
    }
  }
  const animateStars=starFlight(points,uv,index,color)
  g.setAttribute('position',points.setUsage(THREE.DynamicDrawUsage))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new THREE.Float32BufferAttribute(color,3))
  g.setIndex(index)
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(.95,1.871,0),3.47)
  const sheet=new THREE.Mesh(g,folio)
  sheet.name='Arcadia • pages 78 and 79'
  sheet.position.set(57.52,WALK+1.079+width*.168+.006,-5.3)
  root.add(sheet)
  ctx.reflectionLimits.push({mesh:sheet})
  let last=-1
  function bend(f){
    if(f===last)return
    last=f
    const turn=f*f*(3-2*f),curl=Math.sin(Math.PI*turn)
    for(let j=0;j<=rows;j++){
      let y=0,z=0
      for(let i=0;i<=n;i++){
        const k=j*(n+1)+i,off=j/rows-.5
        const a=.075+(Math.PI-.15)*turn+curl*(.88*(.5-i/n)+.416*off)
        const x=1.167*width*off
        points.setXYZ(k,x,y,z)
        points.setXYZ(k+count,x,y,z)
        y+=width/n*Math.sin(a)
        z+=width/n*Math.cos(a)
      }
    }
    points.needsUpdate=true
    g.computeVertexNormals()
    const normals=g.attributes.normal
    for(let i=count*2;i<normals.count;i++)normals.setXYZ(i,-1,0,0)
  }
  animateStars(0,1)
  bend(0)
  ctx.updates.push((dt,t)=>{
    sheet.visible=ctx.camera.position.distanceToSquared(sheet.position)<289
    if(!sheet.visible)return
    const cycle=t/11.8,phase=Math.min(1,Math.max(0,((cycle%1)*11.8-2)/1.65))
    animateStars(t%11.8,Math.floor(cycle)%2?-1:1)
    bend(Math.floor(cycle)%2?1-phase:phase)
  })
}

export function buildArcadia(ctx){
  // The long room behind the west shop shares its southern party wall
  // with Vincent. Keep Vincent's original door and shallow floor intact.
  const root=new THREE.Group()
  root.name='Arcadia • books by night'
  ctx.scene.add(root)
  ;(ctx.openFronts??=new Set()).add('1,0,3')
  ctx.nav.passage(48,0,null,(x,z,r,y)=>
    y+r<6.476 && x<59.59-r && Math.abs(z+5.3)<6.441-r &&
    (x>35.367+r||Math.abs(z+5.3)<1.74-r))
  const contact=ctx.materials.bloom.clone()
  contact.blending=THREE.NormalBlending
  contact.opacity=.881
  const mats={...ctx.materials,folio:bookPrint(ctx.ink),timber:timber(ctx.ink),contact}
  function build(name,make){
    const d=new Cabinetry(mats,'Arcadia • '+name)
    // Local x follows Park, +z looks out of the door toward the hotel.
    d.at(35,WALK,-5.3,-HALF,()=>make(ctx,d,root))
    return d.finish(root)
  }
  const front=build('The gilt owl',arcade)
  const room=build('The night library',readingRoom)
  chime(ctx,root,mats)
  almanac(ctx,root,mats.folio)
  ctx.reflectionLimits.push({mesh:room})
  for(const m of front.children)if(m.material===mats.metal||m.material===mats.glass||m.material===mats.timber)
    ctx.reflectionLimits.push({mesh:m,x:35,z:0,range:29})
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    root.visible=p.y<61 && p.x> -102 && p.x<62 && Math.abs(p.z)<138
    room.visible=p.y<16 && Math.abs(p.z+5.3)<36 && p.x> -8 &&
      (p.x<35.5 || p.z> -12.4 && p.z<1.6 && p.x<60.1)
  })
}
