import { tailorRow } from './shopwalk.js'
import { footlights } from './footlights.js'
import { Draft, HALF, BRONZE, WINE, sin, cos, random } from './draft.js'
import { label } from './finishes.js'
import { createMarquees } from '../render/transoms.js'
import { repeat } from './streets.js'
import { streetBay } from './arcadeFronts.js'
import { frontStyle, shopName } from './display.js'
import { designFront, shopFaces } from './fronts.js'

const charcoal=0x0b1221
const bronze=0x594039
const oldGold=0x9e694b

export function awning(d,x,y,z,w,col=WINE,contrast=0x471627,pitch=.88) {
  const r=Math.max(5,Math.ceil(w/.476))
  for(let i=0;i<r;i++) {
    const u=x-w/2+i*w/r,v=u+w/r
    const pigment=i%2===0 ? col : contrast
    d.face([[u,y-.59*pitch,z+1.513*pitch],[v,y-.59*pitch,z+1.513*pitch],[v,y,z],[u,y,z]],pigment,'shade')
    d.panel((u+v)*.5,y-.818*pitch,z+1.513*pitch,w/r,.229*pitch,pigment,'stone')
    d.panel((u+v)*.5,y-.808*pitch,z+1.515*pitch,w/r,.027*pitch,oldGold,'metal')
  }
  for(const s of [-1,1]) {
    const u=x+s*w/2
    d.face([[u,y,z],[u,y-.805*pitch,z],[u,y-.592*pitch,z+1.513*pitch]],col,'shade')
    d.rod([u,y-.843*pitch,z],[u,y-.781*pitch,z+1.511*pitch],.021,bronze,'metal',4)
  }
  d.block(x,y-.031,z+.033,w+.118,.083,.179,charcoal,'metal')
  d.block(x,y-.808*pitch,z+1.501*pitch,w+.049,.033,.044,bronze,'metal')
}

export function canopy(d,x,y,z,w,depth,lit=0xffcc8b,thin=false) {
  const k=thin?.66:1
  // Front and sides carry a repeated lenticular brass frieze.
  d.block(x,y,z+depth/2,w,.516*k,depth,0x13152a,'metal',.115)
  d.block(x,y-.032,z+depth*.51,w-.128,.042,depth*.92,lit,'lamp',.132)
  for (const h of [.028,.404]) d.block(x,y+h*k,z+depth/2,w+.076,.076*k,depth+.076,BRONZE,'metal',.103)
  const n=Math.max(3,Math.round(w/1.273))
  for(let j=0;j<=n;j++) {
    const u=x-w/2+.142+j*(w-.284)/n
    d.block(u,y-.067,z+depth*.5,.039,.049,depth,bronze,'metal')
    if (j===n) continue
    const z0=z+depth+.008
    const m=(w-.284)/n
    const p=[[u,y+.24*k,z0],[u+m/2,y+.364*k,z0],[u+m,y+.24*k,z0],[u+m/2,y+.124*k,z0],[u,y+.24*k,z0]]
    d.chain(p,.019,oldGold,'metal',4)
  }
  for (const v of [.28,.59,.88]) d.block(x,y-.062,z+depth*v,w-.19,.039,.047,bronze,'metal')
  for(const s of [-1,1]) {
    const p=x+s*w*.41
    d.rod([p,y+.484*k,z+depth*.811],[p,y+1.923,z-.068],.03,bronze,'metal',5)
  }
}

export function* dressStorefronts(ctx) {
  const row=ctx.art?tailorRow(ctx):null
  const blades=ctx.art?createMarquees(ctx):null
  const names=new Draft(ctx.materials,'Lettered fascia signs')
  const variants=Array.from({length:9},()=>[])
  const shops=[],located=[]
  const r=random(4121)
  // The Empress concessions already span both north-facing bays. Keep
  // their directory slots and collision walls, but no generic shopfront
  // can sit between the display glass and the pavement.
  const concessions=(i,j,k)=>ctx.art&&j===4&&(i===0||i===1)&&k===2
  for(let i=-4;i<=4;i++) for(let j=-4;j<=4;j++) {
    const room=ctx.rooms.get(i+','+j)
    for(let k=0;k<4;k++) {
      if (room?.turn===k || i===0&&j===0&&k===0) continue
      const a=k*HALF
      const x=i*48+13*sin(a), z=j*48+13*cos(a)
      if (Math.max(Math.abs(x),Math.abs(z))>182) continue
      const classic=Math.floor(r()*6),style=frontStyle(i,j,k)
      const type=style ? 5+style:classic
      if(ctx.rivergate&&i===4&&j===1&&k===3) {r();continue}
      ctx.shopPaving?.(i,j,k,type)
      // Keep the original business, pavement and blade on a custom front.
      shops.push({i,j,k,x,z,a,type,style,roll:r(),ring:Math.max(Math.abs(i),Math.abs(j))})
      if(ctx.openFronts?.has(i+','+j+','+k))continue
      if(!concessions(i,j,k))variants[type].push([x,z,a])
      // The fluted piers and door handles stand proud of the masonry.
      // Public entrances are separate builds, skipped above.
      const side=k%2===1
      ctx.nav.wall(x+.18*sin(a),0,z+.18*cos(a),side?.49:24.84,6.831,side?24.84:.49)
    }
  }
  // Fill each ring in turn, keeping the original hotel signs and avoiding
  // two branches of the same business at neighboring corners.
  shops.sort((a,b)=>a.ring-b.ring)
  for(const house of shops) {
    const {i,j,k,x,z,roll,ring}=house
    const neighbors=new Map()
    if(ring>1)for(const prior of located) {
      const r=(x-prior.x)**2+(z-prior.z)**2
      if(r<79**2 && r<(neighbors.get(prior.word)??Infinity))neighbors.set(prior.word,r)
    }
    house.word=shopName(i,j,k,roll,neighbors)
    located.push(house)
  }
  row?.reserve(shops)
  yield .16
  let current=0
  for(const {i,j,k,x,z,a,type,style,word,ring} of shops) {
    if(current&&current%48===0)yield .16+.54*current/shops.length
    current++
    const address=i+','+j+','+k
    if(concessions(i,j,k)) {
      row?.dress({i,j,k,x,z,a,type,word,style,ring},true)
      continue
    }
    if(!ctx.quarterFronts?.has(address))blades?.place(i,j,k,word)
    if(ctx.openFronts?.has(address)){
      // A shop sharing its frontage with a new passage keeps its old
      // place in the directory, but the passage builds its own windows.
      if(ctx.retainedFronts?.has(address)||ctx.quarterFronts?.has(address))
        row?.dress({i,j,k,x,z,a,type,word,style,ring},true)
      continue
    }
    const custom=row?.dress({i,j,k,x,z,a,type,word,style,ring})
    const [y,depth,w,h,col]=shopFaces[style]
    names.at(x,0,z,a,()=>{
      if(!custom)label(names,word,0,y,depth,w,h,style===0 && type%2 ? 0xc99969:col)
      const [lx,ly,lz]=names.world(0,3.131,.764)
      ctx.lights.push({x:lx,y:ly,z:lz,color:style===1?0xffc688:0xffac65,radius:4.316,strength:.49})
    })
  }
  yield .71
  blades?.finish()
  row?.finish()
  yield .82
  footlights(ctx)
  const letters=names.finish(ctx.scene)
  ctx.updates.push(()=>{ letters.visible=ctx.camera.position.y<57 })
  variants.forEach((sites,i)=>repeat(ctx,'Broadway • front '+(i+1),d=>i<6?streetBay(d,i):designFront(d,i,!row),sites,97))
}
