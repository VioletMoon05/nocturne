import * as THREE from 'three'
import { glassBursts } from './coachScars.js'
import { abs, clamp, cos, max, min, sin } from './form.js'

// Two bounded meshes cover an entire pile-up. The bright streaks expire
// immediately. Cold glass, fasteners and bent fittings have mass, tumble,
// rebound, slide, and settle on the road long after the light has gone.
export function impactGlints({scene,city,ink,camera}) {
  const up=new THREE.Vector3(0,1,0),axis=new THREE.Vector3()
  const spin=new THREE.Quaternion()
  const rotation=new THREE.Matrix3(),matrix=new THREE.Matrix4()
  let seed=73
  const dice=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const height=(x,z)=>max(city?.roadSurface?.(x,z)||0,city?.floor?.(x,0,z)||0)+.015
  const steel=ink(0xffffff,{vertexColors:true,lit:.93,rim:.41,metal:.62,side:THREE.DoubleSide})
  const fire=ink(0xffffff,{vertexColors:true,emissive:1.84,transparent:true,side:THREE.DoubleSide,depthWrite:false})
  function batch(name,capacity,triangles,material,hot) {
    const g=new THREE.BufferGeometry()
    const array=(n,size)=>new THREE.BufferAttribute(new Float32Array(n*size),size).setUsage(THREE.DynamicDrawUsage)
    const p=array(capacity,3),c=array(capacity,hot?4:3)
    const ix=new THREE.BufferAttribute(new Uint16Array(triangles*3),1).setUsage(THREE.DynamicDrawUsage)
    g.setIndex(ix)
    g.setAttribute('position',p)
    g.setAttribute('color',c)
    if(!hot)g.setAttribute('normal',array(capacity,3))
    const mesh=new THREE.Mesh(g,material)
    mesh.name=name
    mesh.visible=false
    mesh.frustumCulled=false
    if(hot)mesh.renderOrder=9
    scene.add(mesh)
    function changed(a,count){
      a.clearUpdateRanges()
      a.addUpdateRange(0,count*a.itemSize)
      a.needsUpdate=true
    }
    function present(vertices,indices) {
      mesh.visible=indices>0
      if(!indices)return
      g.setDrawRange(0,indices)
      changed(p,vertices)
      changed(c,vertices)
      changed(ix,indices)
      if(!hot)changed(g.attributes.normal,vertices)
    }
    return {p,c,ix,n:g.attributes.normal,mesh,present,dispose(){mesh.removeFromParent();g.dispose()}}
  }
  const maxTrails=384
  const sparks=batch('A shower of hot filings',maxTrails*4,maxTrails*2,fire,true)
  const solid=batch('Loose coach fittings and splinters',6400,12000,steel,false)
  const pieces=[],trails=[]
  let moving=false

  function eject(part,car,hit,force,side) {
    const {nx,nz}=hit
    const yaw=car.yaw
    const pos=new THREE.Vector3(part.x,part.y,part.z).applyQuaternion(car.body.quaternion).add(car.body.position)
    pos.applyAxisAngle(up,yaw).add(car.position)
    part.pos=pos
    part.pose=new THREE.Quaternion().setFromAxisAngle(up,yaw).multiply(car.body.quaternion)
    const sheet=part.name==='arch'||part.name==='bar'
    const heavy=part.name==='head'||sheet
    const edge=(pos.x-car.position.x)*nz-(pos.z-car.position.z)*nx
    if(abs(edge)>.14)side=Math.sign(edge)
    const sideways=(1.71+dice()*1.43+force*2.27)*side*(heavy?.82:1)
    const forward=clamp(car.speed*.18,-1.7,1.94),back=(car===hit.other?-1:1)*(.59+force*1.04)
    part.dx=sin(yaw)*forward+sideways*nz+nx*back
    part.dz=cos(yaw)*forward-sideways*nx+nz*back
    part.dy=(1.235+dice()*2.03+force*1.65)*(heavy?.81:1)
    part.axis=new THREE.Vector3(dice()-.5,dice()-.5,dice()-.5).normalize()
    part.spin=(5.4+dice()*7.72+force*6.18)*(heavy?.774:1)
    part.bounce=heavy?.22:.347
    if(sheet) {
      // Large panels carry more of the car's speed. A guardrail
      // strike peels a wing outwards, away from the exposed wheel.
      const lateral=part.dx*cos(yaw)-part.dz*sin(yaw)
      const outward=part.name==='arch'?Math.sign(part.x)*(2.7+force*1.8)-lateral:0
      part.dx+=outward*cos(yaw)+.18*(car.vx||0)
      part.dz-=outward*sin(yaw)-.18*(car.vz||0)
      part.spin*=.58
      part.dy*=part.name==='bar'?.83:1.32
      part.bounce=.29
    }
    part.life=24+18*dice()
    part.t=0
    part.floor=height(pos.x,pos.z)
    if(pieces.length>=16)pieces.shift()
    pieces.push(part)
    moving=true
  }

  function splinter(car) {
    glassBursts(car,(at,s,h,load,out)=>{
      const a=sin(car.yaw),b=cos(car.yaw)
      const count=out?58:7+Math.floor(13*load)
      for(let i=0;i<count;i++) {
        const u=out?.11+.78*dice():.49+.21*dice()
        const v=out?.05+.9*dice():.28+.18*dice()
        axis.fromArray(at(u,v)).applyQuaternion(car.body.quaternion).add(car.body.position)
        const x=car.position.x+axis.x*b+axis.z*a,z=car.position.z+axis.z*b-axis.x*a
        const forward=1.27+dice()*(2+3.2*load),tangent=(dice()-.5)*(3+5*load)
        const dx=s*forward+h*tangent,dz=h*forward-s*tangent
        if(trails.length>=maxTrails)trails.shift()
        trails.push({x,z,y:car.position.y+axis.y,shard:true,crystal:true,
          life:3+4*dice(),t:0,hot:1,floor:height(x,z),
          vx:b*dx+a*dz+.42*(car.vx||0),vz:b*dz-a*dx+.42*(car.vz||0),
          vy:(dice()-.27)*(2.1+3.1*load),size:.013+dice()**2*(out?.085:.041),angle:dice()*6.28})
      }
    })
  }

  function burst(hit,power,speed,car) {
    const {nx,nz}=hit
    const force=clamp((max(power,abs(speed)*.281)-1.43)/15.3)
    const base=car?.position.y||0
    let serial=0
    for(const c of [car,hit.other]){
      splinter(c)
      if(!c?.loose?.length)continue
      for(const item of c.loose){
        const side=serial++%2?1:-1
        eject(item,c,hit,force,side)
      }
      c.loose.length=0
    }
    const n=Math.floor(7+107*force)
    for(let i=0;i<n;i++) {
      if(trails.length>=maxTrails)trails.shift()
      const shard=i%4===0
      const sign=(i%3?1:-1)*(i%2?1:-1)
      const along=sign*(.09+dice()*.41)
      const slide=(hit.tangent||0)*.113
      const across=(sign*(.186+.814*dice())*(3.85+force*15.24)+slide)*(shard?.58:1)
      const back=.162+dice()*(1.3+force*4.1)
      const life=shard?1.1+dice()*1.84:.117+(.139+.267*force)*dice()
      const x=hit.x+nx*.068+nz*along,z=hit.z+nz*.068-nx*along
      const hot=.487+dice()*.513
      trails.push({x,z,y:base+(shard?.618:.192)+dice()*.34,shard,
        life,t:0,hot,floor:height(x,z),
        vx:back*nx+across*nz,vz:back*nz-across*nx,vy:(dice()-.207)*(3.25+force*7.16),
        size:shard?.009+.038*dice():.0024+.006*dice(),angle:dice()*6.28})
    }
  }

  function filings(dt) {
    if(!trails.length){sparks.mesh.visible=false;return}
    const {p,c,ix}=sparks
    const eye=camera?.position
    let n=0,m=0
    for(let i=trails.length-1;i>=0;i--){
      const a=trails[i]
      a.t+=dt
      if(a.t>a.life){trails.splice(i,1);continue}
      if(!a.rest){
        a.vy-=12.03*dt
        a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt
        if(a.y<a.floor){
          a.floor=height(a.x,a.z)
          a.y=max(a.y,a.floor)
          a.vy=abs(a.vy)*.351;a.vx*=.611;a.vz*=.611
          a.rest=a.vy<.23&&abs(a.vx)+abs(a.vz)<.33
        }
      }
      const f=1-a.t/a.life
      const k=.0032+.013*f*a.hot
      const {x,y,z,vx,vy,vz}=a
      let dx,dy,dz,u,v,w
      if(a.shard) {
        const theta=a.angle+min(a.t,.78)*20.13
        const high=clamp((y-a.floor)*10)
        dx=a.size*cos(theta)
        dy=a.size*sin(theta)*high
        dz=a.size*sin(theta)
        u=a.size*.51*sin(theta);v=dx*.8*high;w=-.57*dx
      }else{
        dx=vx*k;dy=vy*k;dz=vz*k
        axis.set((eye?.x??0)-x,(eye?.y??2)-y,(eye?.z??0)-z)
        const ex=axis.x,ey=axis.y,ez=axis.z
        axis.set(dy*ez-dz*ey,dz*ex-dx*ez,dx*ey-dy*ex).normalize().multiplyScalar(a.size*f)
        u=axis.x;v=axis.y;w=axis.z
      }
      p.setXYZ(n,x+u,y+v,z+w)
      p.setXYZ(n+1,x-u,y-v,z-w)
      p.setXYZ(n+2,x-dx-u*.17,y-dy-v*.17,z-dz-w*.17)
      p.setXYZ(n+3,x-dx+u*.32,y-dy+v*.32,z-dz+w*.32)
      const shine=a.crystal?.069+(a.rest?.16:1.58)*max(0,cos((a.rest?2.8:24)*a.t+a.angle))**12:
        .059+.426*max(0,cos(23*a.t+a.angle))**11
      const alpha=clamp(f*2.061)
      for(let j=0;j<4;j++) {
        const tip=j<2
        if(a.shard)c.setXYZW(n+j,.64*shine,.861*shine,shine,alpha*.94)
        else c.setXYZW(n+j,tip?2.7:1.16,tip?.42+.781*a.hot:.162,tip?.073+.156*a.hot:.017,alpha*(tip?.981:.16))
      }
      ix.setX(m++,n);ix.setX(m++,n+1);ix.setX(m++,n+2)
      ix.setX(m++,n);ix.setX(m++,n+2);ix.setX(m++,n+3)
      n+=4
    }
    sparks.present(n,m)
  }

  function hardware(dt) {
    if(!pieces.length){solid.mesh.visible=false;return}
    const {p,c,n,ix}=solid
    let count=0,offset=0,changed=moving
    moving=false
    for(let i=pieces.length-1;i>=0;i--) {
      const a=pieces[i],{pos}=a
      a.t+=dt
      if(a.t>a.life||a.t>3&&camera&&camera.position.distanceToSquared(pos)>1764){
        pieces.splice(i,1);changed=true;continue
      }
      if(!a.asleep||a.life-a.t<.73){moving=changed=true}
    }
    if(!changed)return
    for(const a of pieces) {
      const {pos,xyz,rgb,index,normals}=a
      if(count+xyz.length/3>p.count||offset+index.length>ix.count)continue
      if(a.rest&&!a.asleep) {
        a.still+=dt
        a.pose.slerp(a.rest,min(1,dt*17))
        if(a.still>.213)a.asleep=true
      }else if(!a.asleep) {
        a.dy-=9.81*dt
        pos.x+=a.dx*dt;pos.y+=a.dy*dt;pos.z+=a.dz*dt
        a.pose.premultiply(spin.setFromAxisAngle(a.axis,a.spin*dt))
      }
      rotation.setFromMatrix4(matrix.makeRotationFromQuaternion(a.pose))
      const r=rotation.elements
      let low=0,contact=0
      for(let j=0;j<xyz.length;j+=3) {
        const h=r[1]*xyz[j]+r[4]*xyz[j+1]+r[7]*xyz[j+2]
        if(h<low){low=h;contact=j}
      }
      if(a.rest)pos.y=a.floor-low
      else if(!a.asleep) {
        a.floor=height(pos.x,pos.z)
        if(pos.y+low<a.floor) {
          pos.y=a.floor-low
          // A second, much lower spray follows steel scraping the road.
          if((a.name==='arch'||a.name==='bar')&&a.dy<-.85&&abs(a.dx)+abs(a.dz)>1.5) {
            const x=xyz[contact],y=xyz[contact+1],z=xyz[contact+2]
            for(let j=0;j<8&&trails.length<maxTrails;j++){
              trails.push({x:pos.x+r[0]*x+r[3]*y+r[6]*z,y:a.floor+.019,
                z:pos.z+r[2]*x+r[5]*y+r[8]*z,life:.12+.21*dice(),t:0,
                hot:.56+.44*dice(),floor:a.floor,vx:a.dx+(dice()-.5)*4,
                vz:a.dz+(dice()-.5)*4,vy:.34+1.88*dice(),size:.004+.006*dice(),angle:0})
            }
          }
          a.dy=abs(a.dy)*a.bounce
          a.dx*=.656;a.dz*=.656;a.spin*=.682
          if(a.dy<.36&&abs(a.dx)+abs(a.dz)<.67) {
            // Let flat pieces fall onto their broad face rather than
            // balancing indefinitely on one point or edge.
            if(a.name==='arch')axis.set(1,0,0)
            else if(a.name==='bar'||a.name==='head'||a.name==='bird')axis.set(0,1,0)
            else axis.set(0,0,1)
            axis.applyQuaternion(a.pose)
            if(axis.y<0)axis.negate()
            a.rest=new THREE.Quaternion().setFromUnitVectors(axis,up).multiply(a.pose)
            a.still=0
          }
        }
      }
      const k=clamp((a.life-a.t)/.73)
      for(let j=0;j<xyz.length;j+=3){
        const i=count+j/3
        const x=xyz[j],y=xyz[j+1],z=xyz[j+2]
        const u=normals[j],v=normals[j+1],w=normals[j+2]
        p.setXYZ(i,pos.x+k*(r[0]*x+r[3]*y+r[6]*z),pos.y+k*(r[1]*x+r[4]*y+r[7]*z)+low*(1-k),pos.z+k*(r[2]*x+r[5]*y+r[8]*z))
        n.setXYZ(i,r[0]*u+r[3]*v+r[6]*w,r[1]*u+r[4]*v+r[7]*w,r[2]*u+r[5]*v+r[8]*w)
        const shade=.64+.36*clamp((p.getY(i)-a.floor)*13)
        c.setXYZ(i,rgb[j]*shade,rgb[j+1]*shade,rgb[j+2]*shade)
      }
      for(const j of index)ix.setX(offset++,count+j)
      count+=xyz.length/3
    }
    solid.present(count,offset)
  }

  function tick(dt){filings(dt);hardware(dt)}
  function reset(){
    pieces.length=trails.length=0
    solid.mesh.visible=sparks.mesh.visible=moving=false
  }
  return {burst,tick,reset,dispose(){sparks.dispose();solid.dispose()}}
}
