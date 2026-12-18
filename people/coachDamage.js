import { abs, clamp, cos, max, min, sin, smooth } from './form.js'
import { normals, release } from './coachParts.js'
import { scars, clearScars } from './coachScars.js'
export { impactGlints } from './coachDebris.js'

// Visual damage is entirely private to the car that was struck. Retain
// the shared undamaged geometry for reset, and as a reference for limits.
function privateCopy(mesh) {
  if(mesh.userData.intact)return
  mesh.userData.intact=mesh.geometry
  mesh.geometry=mesh.geometry.clone()
  if(mesh.geometry.boundingSphere)mesh.geometry.boundingSphere.radius+=.389
}

function metal(car,action,q) {
  action(car.body)
  if(!q||!q.end||q.z-q.reach<.87)action(car.windowGlass)
  if(!q||q.end||abs(q.z)+q.span>1.72)action(car.bezels)
  for(const door of car.panels) {
    if(q) {
      if(!q.end&&q.s!==door.side)continue
      const range=q.end?q.reach:q.span
      if(q.z-range>.576||q.z+range<-.941)continue
    }
    action(door.shell)
    if(door.pane)action(door.pane)
  }
}

export function restoreMetal(car) {
  if(car.damage)metal(car,m=>{
    if(!m.userData.intact)return
    m.geometry.dispose()
    m.geometry=m.userData.intact
    delete m.userData.intact
  })
  clearScars(car)
  car.loose=null
  car.torn=null
  car.fittings=null
  car.brokenLights=0
  car.damage=0
  car.dents=0
}

function contact(car,hit,power,sign) {
  const a=sin(car.yaw),b=cos(car.yaw)
  const dx=hit.x-car.position.x,dz=hit.z-car.position.z
  const nx=sign*(hit.nx*b-hit.nz*a),nz=sign*(hit.nx*a+hit.nz*b)
  const x=clamp(dx*b-dz*a,-.98,.98),z=clamp(dx*a+dz*b,-2.456,2.456)
  const end=abs(z)>2.16||abs(z)>1.845&&abs(nz)>.43
  const s=x<0?-1:1,h=z<0?-1:1
  const tangent=hit.tangent||0
  const load=clamp((power-1.91)/15.2)
  const skid=clamp(abs(tangent)/14)
  const depth=(end?.044+.488*load:.029+.176*load)/(1+.236*car.damage)
  const span=(end?.696:.579)+.734*load+.192*skid
  const reach=end?.943+.612*load:.46+.234*load
  const rake=clamp(tangent*.016,-.22,.22)
  return {x,z,nx,nz,load,power,s,h,depth,span,reach,end,rake,skid}
}

// Bend the outer pressing around the impact normal. The bonnet rises
// over the engine, the forward rail dives, and the wheel arch splays
// clear of the tyre. Side loads produce a shallower horizontal crease.
const groups=new WeakMap()
function component(g) {
  const parts=g.userData.parts
  if(!parts)return null
  if(groups.has(parts))return groups.get(parts)
  const ids=new Uint8Array(g.attributes.position.count)
  for(const p of parts) {
    if(p.name==='wing')ids.fill(1,p.first,p.end)
    if(p.name==='head'||p.name==='tail'||p.name==='mirror')ids.fill(2,p.first,p.end)
  }
  groups.set(parts,ids)
  return ids
}
function press(mesh,q) {
  privateCopy(mesh)
  const geom=mesh.geometry,part=component(geom)
  const {position:p,color:colour,nDry}=geom.attributes
  const ref=mesh.userData.intact.attributes.position.array
  const v=p.array,dye=colour.array,dry=mesh.userData.door?null:nDry?.array
  const {x,z,nx,nz,load,s,h,depth,span,reach,end,rake}=q
  const invX=1/(end?span:reach),invZ=1/(end?reach:span)
  const lateral=end?nx*.67-nz*rake:-s*.86+nx*.14
  const forward=end?-h*.81+nz*.19:nz*.51+nx*rake
  const back=end&&h<0
  const low=z-(end?reach:span),high=z+(end?reach:span)
  const left=x-(end?span:reach),right=x+(end?span:reach)
  for(let j=0,i=0;i<ref.length;i+=3,j++){
    const Z=ref[i+2]
    if(Z<low||Z>high)continue
    const X=ref[i]
    if(X<left||X>right||(dry&&dry[j])||part?.[j]===2)continue
    const Y=ref[i+1]
    const ax=(X-x)*invX,az=(Z-z)*invZ
    const radial=ax*ax+az*az
    if(radial>=1||Y>1.59)continue
    const roof=back?1-.918*smooth((Y-.736)/.373):1-smooth((Y-1.012)/.388)
    const area=roof*smooth(1.064-1.065*radial)
    const f=depth*area
    const t=end?X-x:Z-z
    const u=end?h*Z:s*X
    const wing=part?.[j]===1
    const line=Y-.67+.147*t+.027*sin(11*t)
    const nick=max(0,1-abs(line)*13.1)
    const flank=end&&wing?0:sin(22*t+2.83*Y)*.031+sin(10.2*t-5.64*Y)*.041
    let amount=1+flank,up=0,out=0
    if(end) {
      const fold=u-(h>0?1.647:2.017)-.184*t
      const ridge=max(0,1-abs(fold)*3.51)
      if(wing) {
        const curl=max(0,1-abs(u-2.035+.144*t)*5.93)
        amount=.47*smooth((u-1.41)/.953)+.065*curl
        up=.218*curl-.132*smooth((u-2.17)/.19)+.116*ridge
        out=(.056+.147*curl)*(X<0?-1:1)
      } else {
        const top=smooth((Y-.685)/.33)
        const brace=1-smooth((Y-.363)/.123)
        amount+=.08*nick+.087*ridge-.17*brace
        up=top*(.414*ridge-.111*smooth((u-1.793)/.363))
          -.048-.084*brace+.047*nick
        if(h<0)up+=max(0,1-abs(Y-.817-.142*t)*9)*.124
      }
    } else {
      const rail=smooth((Y-.368)/.23)
      amount*=.411+.187*rail+.112*nick+.046*sin(21*line)
      up=.123*rail+.13*nick-.077+.081*sin(11*t+13*Y)
      if(wing){up+=.362+.255*sin(16*t+.47);out=s*.19}
    }
    // Cap cumulative displacement in the original car frame. Repeated
    // impacts must not pull either door through the seats or axle.
    const bound=abs(Z)>=1.314 ? .264 : .108+.156*smooth((abs(Z)-.734)/.58)
      -.037*max(0,1-abs(Z-.605)*4.8)
    v[i]=X+clamp(v[i]-X+f*(amount*lateral+out),-bound,bound)
    v[i+1]=max(.071,Y+clamp(v[i+1]-Y+f*up,-.246,.233))
    v[i+2]=Z+clamp(v[i+2]-Z+f*amount*forward,-.704,.588)
    if(wing&&Y>.418) {
      const dz=abs(v[i+2])-1.531
      if(abs(dz)<.422)v[i+1]=max(v[i+1],.417+Math.sqrt(.422*.422-dz*dz))
    }
    const old=1-area*(.089+.242*load+.24*nick)
    const strip=max(0,1-abs(sin(Y*75+7.83*t+2.1*X))*6.7)
    const chip=area*load*(.124*strip+.065*nick)
    dye[i]=dye[i]*old+chip*.81
    dye[i+1]=dye[i+1]*old+chip*.85
    dye[i+2]=dye[i+2]*old+chip*.93
  }
}

function decide(car,q) {
  const {power,x,z,s,h,end}=q
  const gone=car.torn
  const near=abs(x)
  const toss=(name,side=0)=>gone.add(name+side)
  if(end) {
    if(power>8.3&&near>.217)toss('guard',s*(h>0?1:2))
    if(power>8.675&&near<.53)toss('plate',h)
    if(power>11.73&&h>0&&near<.666)toss('bird')
    if(power>16.23&&near>.374&&h>0)toss('head',s)
    // Once both stays let go, nothing can suspend the plate or
    // overriders. Break the bent strip free along with its fittings.
    if(power>14.5-2.6*min(1,car.damage)&&near<.875) {
      toss('bar',h)
      toss('plate',h)
      for(const sign of [-1,1])toss('guard',sign*(h>0?1:2))
    }
  }
  if(near>.464&&abs(z)>1.28&&power>13.2-2.2*min(1,car.damage))toss('arch',h>0?s:2*s)
  if(power>8.8&&near>.638&&abs(z-.58)<.635)toss('mirror',s)
  for(let k=0;k<4;k++) {
    const front=k<2,side=k%2?1:-1
    const dx=x-side*(front?.563:.709),dz=z-(front?2.246:-2.354)
    const dist=dx*dx+dz*dz
    const reach=.228+.734*q.load
    if(power>4.81&&dist<reach*reach)car.brokenLights|=1<<k
    const crush=q.depth*smooth(1-dist/1.484)
    car.fittings[k]=max(car.fittings[k],crush)
  }
  if(gone.has('head-1'))car.brokenLights|=1
  if(gone.has('head1'))car.brokenLights|=2
}

// Each lamp moves on its stem as a shell, instead of stretching the
// face across the dent. Leave a dark, hollow reflector behind the rim.
function lampSocket(p,dye,ref,r,car) {
  const {side,first,end}=r,head=r.name==='head'
  const bit=(head?0:2)+(side>0?1:0)
  const broken=!!(car.brokenLights&(1<<bit))
  const press=car.fittings[bit]
  if(press<.001)return
  const shift=broken?press:min(.095,press)
  const k=shift*(head?1.11:.786),a=cos(k),b=sin(k)
  const x=side*(head?.563:.709),y=head?.849:.638,z=head?2.103:-2.285
  const src=ref.array,dst=p.array,rgb=dye.array,sign=head?1:-1
  const dx=side*shift*.067,dy=shift*.192,dz=shift*(head?.769:.538)
  for(let i=3*first;i<3*end;i+=3) {
    const X=src[i],Y=src[i+1],Z=src[i+2],u=Y-y
    let v=(Z-z)*sign
    if(broken&&(head?Z>2.222:Z< -2.343)) {
      const r=((X-x)/(head?.112:.074))**2+(u/(head?.112:.044))**2
      v-=.082*max(0,1-r)
      rgb[i]=.0002;rgb[i+1]=.002;rgb[i+2]=.003
    } else if(broken&&(head?Z>2.212:Z< -2.339)) {
      rgb[i]=.013;rgb[i+1]=.017;rgb[i+2]=.026
    }
    dst[i]=X+dx
    dst[i+1]=y+u*a-v*b-dy
    dst[i+2]=z+(v*a+u*b-dz)*sign
  }
}

// A bent bumper still rests on the two stays. Pull the outer ring
// onto its weld, take some of the kink into the middle section, and
// leave the inner ring seated on the bent chassis.
function fasten(p,{anchor,size,from,width,weight}) {
  const v=p.array
  for(let k=0;k<3;k++){
    let bar=0,stay=0
    for(let i=0;i<width;i++){
      const j=3*(from+i)+k
      bar+=v[j]+weight*(v[j+3*width]-v[j])
    }
    for(let i=0;i<size;i++)stay+=v[3*(anchor+i)+k]
    const shift=bar/width-stay/size
    for(let i=0;i<size;i++){
      const j=3*(anchor+i)+k
      v[j]+=shift
      v[j+3*size]+=.394*shift
    }
  }
}

// Tear only the loaded end of a continuous wing. The same vertices
// appear in two index ranges for the closed and open door states.
// Retain a single copy on the loose panel, remove it from both ranges.
function shearArch(mesh,car,r,h) {
  const g=mesh.geometry,ref=mesh.userData.intact.attributes.position
  const {position,color}=g.attributes
  const ids=g.index.array,vertices=new Map(),index=[],xyz=[],rgb=[]
  const next=g.userData.parts.find(p=>p.first>=r.end)
  const limit=next?.first??r.end
  const lip=v=>v>=r.first&&v<limit&&h*ref.getZ(v)>.882
  for(let i=r.start;i<ids.length;i+=3) {
    if(!lip(ids[i])||!lip(ids[i+1])||!lip(ids[i+2]))continue
    // The little chrome fin above the wheel is outside the wing span.
    if(i<r.stop||ids[i]>=r.end&&i<(next?.start??r.stop)){
      for(let j=i;j<i+3;j++){
        const k=ids[j]
        if(!vertices.has(k)){
          vertices.set(k,vertices.size)
          xyz.push(position.getX(k),position.getY(k),position.getZ(k))
          rgb.push(color.getX(k),color.getY(k),color.getZ(k))
        }
        index.push(vertices.get(k))
      }
    }
    ids[i]=ids[i+1]=ids[i+2]=0
  }
  if(!vertices.size)return
  g.index.needsUpdate=true
  const x=r.side*.806,y=.724,z=h*1.56
  for(let j=0;j<xyz.length;j+=3){
    xyz[j]-=x;xyz[j+1]-=y;xyz[j+2]-=z
  }
  const n=new Float32Array(xyz.length)
  normals(xyz,index,n)
  car.loose.push({name:'arch',x,y,z,xyz,rgb,index,normals:n})
}

function hardware(mesh,car,q,previous) {
  const g=mesh.geometry,{position:p,color:dye}=g.attributes
  const ref=mesh.userData.intact.attributes.position
  const {x,z,h,end,load,depth}=q
  const src=ref.array,dst=p.array
  for(const r of g.userData.parts||[]) {
    const {name,side,first,end:last}=r
    const key=name+side
    if(name==='wing'&&mesh===car.body) {
      const arch='arch'+(h>0?side:side*2)
      if(car.torn.has(arch)&&!previous.has(arch))shearArch(mesh,car,r,h)
    }
    if(car.torn.has(key)) {
      if(!previous.has(key)&&mesh===car.body)release(car,mesh,r)
      for(let i=3*first;i<3*last;i+=3){dst[i]=0;dst[i+1]=.41;dst[i+2]=0}
      continue
    }
    if(name==='wing'||name==='mirror'||name==='bird'||name==='hull'||name==='lid')continue
    if(name==='head'||name==='tail'){lampSocket(p,dye,ref,r,car);continue}
    const bar=name==='bar'||name==='guard'||name==='plate'
    if(bar&&(!end||h!==(name==='guard'?(abs(side)===1?1:-1):side)))continue
    for(let i=3*first;i<3*last;i+=3) {
      const X=src[i],Y=src[i+1],Z=src[i+2]
      const dist=(X-x)**2+(Z-z)**2
      const near=smooth(1-dist/1.361)
      if(!near)continue
      const strength=near*depth
      let u=dst[i],v=dst[i+1],w=dst[i+2]
      if(bar) {
        const sidePull=X*q.s
        const kink=smooth((sidePull-.244)/.494)
        const loosen=load*(.035+.12*kink)
        const corner=smooth((sidePull-.628)/.296)
        v=Y+.631*(v-Y)-near*loosen
        w=Z+.91*(w-Z)+h*strength*(.061+.137*corner-.102*kink)
        u-=q.s*strength*.21*corner
      }else if(name==='grille'&&h>0) {
        const crease=max(0,1-abs(Y-.62-.22*X)*7)
        u+=strength*q.s*(.061*crease+.072*(Y-.43))
        w-=strength*crease*.126
      }
      dst[i]=X+clamp(u-X,-.343,.343)
      dst[i+1]=max(.071,Y+clamp(v-Y,-.333,.334))
      dst[i+2]=Z+clamp(w-Z,-.79,.72)
    }
    if(r.welds)for(const mount of r.welds)fasten(p,mount)
  }
}

// Refit the affected surfaces directly in their packed arrays. Both
// opened and closed draw ranges share these normals.
function refit(g) {
  const {position:p,normal:n,color}=g.attributes
  normals(p.array,g.index.array,n.array)
  p.needsUpdate=n.needsUpdate=color.needsUpdate=true
}

export function dent(car,hit,power,sign=1) {
  if(!(power>=2.5)||car.dents>=24)return
  const q=contact(car,hit,power,sign)
  if(!car.torn){car.torn=new Set();car.loose=[];car.fittings=[0,0,0,0]}
  const previous=new Set(car.torn)
  decide(car,q)
  metal(car,mesh=>{
    press(mesh,q)
    if(mesh===car.body||mesh===car.bezels)hardware(mesh,car,q,previous)
    refit(mesh.geometry)
  },q)
  scars(car,q)
  car.damage=min(1.9,car.damage+.52*clamp((power-1.7)/13))
  car.dents++
}
