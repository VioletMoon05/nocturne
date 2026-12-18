import * as THREE from 'three'

// Read each panel's own UV cell and measured edges after the district
// batches have been built. Two faces of a blade are separate circuits.
const vector=()=>new THREE.Vector3()
function panels(mesh,atlas,add){
  const g=mesh.geometry,{position:p,uv}=g.attributes
  const wires=['fuseA','fuseB'].map(name=>{
    const a=new THREE.BufferAttribute(new Float32Array(4*p.count),4)
    g.setAttribute(name,a.setUsage(THREE.DynamicDrawUsage))
    return a
  })
  mesh.updateWorldMatrix(true,false)
  const vertex=i=>vector().fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld)
  for(let i=0;i+3<p.count;i+=4){
    const left=vertex(i),right=vertex(i+1),top=vertex(i+3)
    const width=left.distanceTo(right),height=left.distanceTo(top)
    const along=right.clone().sub(left).normalize()
    const normal=vector().crossVectors(along,top.clone().sub(left)).normalize()
    const center=right.lerp(top,.5)
    const u=uv.getX(i)*2048,v=(1-uv.getY(i+3))*2048,standing=v<1072
    const word=standing?atlas.uprights[Math.floor(u/168)]:atlas.facias[Math.floor(u/512)+4*Math.floor((v-1072)/244)]
    if(word)add({word,center,along,normal,width,height,standing,wires,i})
  }
}

// The hit picks a letter, not a circle painted onto the surface. Its
// spacing and returns match the glassworker's 2048-pixel plate.
function section(panel,point){
  const {word,width,height,along,center,standing,pitch,cap}=panel
  const x=.5+((point.x-center.x)*along.x+(point.z-center.z)*along.z)/width
  const y=.5-(point.y-center.y)/height
  const top=y<.592
  const row=standing||pitch?word:word[top?0:1]
  const step=pitch?pitch/width:standing?867/1072/row.length:
    Math.min((top?457:295)/row.length,(top?74:36)*1.4)/512
  const zero=standing?530/1072:.5
  const index=Math.floor(((standing?y:x)-zero)/step+row.length/2)
  if(!row[index]||row[index]===' ')return null
  const mid=zero+step*(index+.5-row.length/2)
  const u=standing?.5:mid,v=standing?mid:pitch?.5:(top?93:181)/244
  if(standing?Math.abs(x-u)>.36:Math.abs(y-v)>(pitch?cap*.59/height:top?.239:.153))return null
  const at=center.clone().addScaledVector(along,width*(u-.5))
  at.y+=height*(.5-v)
  const radius=pitch?cap*.62:Math.max(step*(standing?height:width)*.621,height*(standing?0:top?.228:.128))
  return {u,v,half:step*.499,point:at,radius}
}

export function tubeFailure({scene,city,lightPoints=[],lights=[]}){
  const signs=[],listeners=new Set(),active=new Set(),feeds=new Map()
  const delta=vector(),strike=vector()
  function link(f,p,key){
    if(!feeds.has(p))feeds.set(p,{p,key,rest:p[key],faces:[]})
    const feed=feeds.get(p)
    feed.faces.push(f)
    f.halos.push(feed)
  }
  function add(panel){
    panel.damage=[]
    panel.halos=[]
    for(const p of lightPoints){
      if(p.mode!=='tube'&&p.mode!=='plate')continue
      delta.subVectors(p,panel.center)
      if(Math.abs(delta.dot(panel.normal))>.329||Math.abs(delta.dot(panel.along))>panel.width*.51||
          Math.abs(delta.y)>panel.height*.503)continue
      link(panel,p,'opacity')
    }
    for(const p of lights){
      if(!p.strength||!Number.isFinite(p.x+p.y+p.z))continue
      delta.subVectors(p,panel.center)
      if(Math.abs(delta.dot(panel.normal))<.391&&Math.abs(delta.dot(panel.along))<panel.width*.5&&
          Math.abs(delta.y)<panel.height*.51)link(panel,p,'strength')
    }
    signs.push(panel)
  }
  scene.traverse(mesh=>{
    const data=mesh.material?.userData
    if(!data)return
    if(data.tubePower)listeners.add(data.tubePower)
    if(data.signAtlas)panels(mesh,data.signAtlas,add)
    if(data.tubeSign){
      const part=data.tubeSign
      const normal=vector().fromArray(part.normal).normalize()
      add({...part,normal,along:new THREE.Vector3(normal.z,0,-normal.x),center:vector().fromArray(part.center)})
    }
  })
  // Some fascia boards are embedded in the conservative tower envelope
  // used by the chase camera. Accept just the continuous lip immediately
  // in front of such a plate. A separate obstacle, a vehicle, a person or
  // an earlier lamp still wins, even if the letter behind is in range.
  function behindLip(ray,stop,t,d){
    const gap=t-stop
    if(!city||gap>2.64||-d*gap>1.12||stop<.01)return false
    const n=Math.max(1,Math.ceil(gap/.19))
    for(let i=1;i<=n;i++){
      const p=ray.at(stop+gap*i/n,delta)
      if(city.cameraClear(p.x,p.y,p.z,.047))return false
    }
    return true
  }
  function cast(ray,limit,hardStop=limit){
    let panel=null
    for(const f of signs){
      const d=ray.direction.dot(f.normal)
      if(d>-.016)continue
      const t=delta.subVectors(f.center,ray.origin).dot(f.normal)/d
      if(t<=.012||t>hardStop+.00001)continue
      if(Math.abs(ray.origin.y+t*ray.direction.y-f.center.y)>f.height*.5)continue
      if(Math.abs(ray.at(t,strike).sub(f.center).dot(f.along))>f.width*.5)continue
      if(t>limit&&(panel||f.standing||f.pitch||!behindLip(ray,limit,t,d)))continue
      panel=f;limit=t
    }
    return panel?{kind:'tube',distance:limit,panel}:null
  }
  function send(c,power){
    const {panel:f,slot,point,radius}=c
    c.power=power
    if(f.wires){
      const wire=f.wires[Math.min(1,slot)]
      for(let i=f.i;i<f.i+4;i++)wire.setXYZW(i,c.u,c.v,c.half,1-power)
      wire.needsUpdate=true
    }
    for(const notify of listeners)notify(point,power,radius,f.center)
  }
  function halos(f){
    // A double-sided blade shares its haze and spill. A failed face
    // should leave the lamp behind its intact reverse face at half power.
    for(const {p,key,rest,faces} of f.halos){
      let sum=0
      for(const face of faces){
        let power=1
        for(const c of face.damage){
          const near=delta.subVectors(p,c.point).length()/Math.max(.76,c.radius)
          const weight=c.slot===2?1:.17+.323*Math.exp(-near*near*.43)
          power*=1-weight*(1-c.power)
        }
        sum+=power
      }
      p[key]=sum/faces.length*rest
    }
  }
  function hit(panel,point){
    const slot=panel.damage.length
    if(slot>=3)return false
    let c=section(panel,point)
    if(!c||panel.damage.some(r=>r.u===c.u&&r.v===c.v))return false
    // A third short takes out the common supply. The other face of a
    // blade and the neighbouring marquees stay in service.
    if(slot===2)c={u:.5,v:.5,half:-1,point:panel.center.clone(),radius:Math.max(panel.height,panel.width)+1}
    Object.assign(c,{panel,slot,age:0})
    panel.damage.push(c)
    active.add(panel)
    send(c,.04)
    halos(panel)
    return true
  }
  function update(dt){
    for(const f of active){
      let idle=true
      for(const c of f.damage){
        if(c.age>=.447)continue
        const t=c.age+=dt
        const arc=(a,w)=>Math.exp(-((t-a)*(t-a))/(w*w))
        const power=t>=.447?0:.86*arc(.079,.029)+.56*arc(.213,.021)+.19*arc(.331,.044)
        send(c,power)
        if(t<.447)idle=false
      }
      halos(f)
      if(idle)active.delete(f)
    }
  }
  function reset(){
    active.clear()
    for(const f of signs)if(f.damage.length){
      f.damage.length=0
      for(const a of f.wires||[]){
        for(let i=f.i;i<f.i+4;i++)a.setXYZW(i,0,0,0,0)
        a.needsUpdate=true
      }
      halos(f)
    }
    for(const notify of listeners)notify(null,1)
  }
  return {cast,hit,update,reset}
}
