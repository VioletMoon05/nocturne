import * as THREE from 'three'
import { random } from './draft.js'
import { names } from './finishes.js'
import { reflectedStandards } from './plateOptics.js'
import { lampTargets } from './streetImpact.js'

// A narrow elevation for each side of each street. The horizontal axis
// follows the opposite shopkeeper's right hand. Reading back along that
// axis in the glass reverses the real signs and keeps the reflection fixed
// in space as an observer passes from one pane to the next.
export function oppositeFronts(ctx,shops){
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas')
  const width=2048,height=1664,step=48,px=width/384
  canvas.width=width;canvas.height=height
  const g=canvas.getContext('2d'),rand=random(461027)
  const warm='#ffc889',amber='#ffad6f',ice='#78cafe',scarlet='#e54e58',night='#0e1226'
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const halo=(x,y,r,c)=>{
    const light=g.createRadialGradient(x,y,0,x,y,r)
    light.addColorStop(0,c);light.addColorStop(.25,c+'61');light.addColorStop(1,c+'00')
    box(x-r,y-r,r*2,r*2,light)
  }
  const colors=[amber,ice,scarlet,warm,ice,amber,warm]
  const band=g.createLinearGradient(0,0,0,step)
  band.addColorStop(0,'#1b2650');band.addColorStop(.72,night);band.addColorStop(.92,'#383751');band.addColorStop(1,night)
  for(let n=0;n<32;n++){
    g.save();g.translate(0,n*step)
    box(0,0,width,step,band)
    for(let i=0;i<186;i++)box(rand()*width,rand()*39,rand()*3+.6,1+rand()*2,i%3?'#784439':'#44192e')
    g.restore()
  }
  const shop=(x,z,s,c,kind,name,role)=>{
    const lane=Math.round((-s*x-c*z)/48)+3
    const turn=s>.5?3:s<-.5?1:c>.5?2:0
    const h=(c*x-s*z)*px+width*.5
    const row=turn*8+lane
    const base=(row+1)*step-3
    const light=role==='cinema'?scarlet:role?amber:colors[kind]
    g.save();g.translate(h,base)
    g.beginPath();g.rect(-74,-44,148,46);g.clip()
    box(-68,-45,136,45,night)
    for(let i=-5;i<=5;i++)for(let j=0;j<2;j++){
      const k=11.6*i-2.5
      box(k,-42+j*10,5,7,rand()<.38?rand()<.42?warm:'#9b593b':'#252944')
      box(k+2,-42+j*10,1,7,night)
    }
    for(let i=-4;i<4;i++) {
      const u=i*16+2
      box(u,-11,12,10,rand()<.432?'#4f3845':rand()>.4?'#be7b58':'#7a4238')
      box(u,-11,1,10,light);box(u+6,-11,1,10,night);box(u,-7,12,1,night)
      box(u+3,-4,7,3,'#452131')
    }
    for(const side of [-1,1]){
      const x=side*63
      halo(x,-13,12,warm)
      box(x-1,-14,2,3,warm)
      box(x-.4,-11,.9,11,night)
      box(x-side*42,-11,1,8,light)
    }
    box(-66,-12.6,132,role?1.8:.86,light)
    if(role==='cinema'||kind===2||kind===4)box(-65,-14,130,.62,light)
    if(name) {
      g.textAlign='center';g.font='bold 6px Georgia,serif';g.fillStyle=light
      g.fillText(name,0,-15,39)
    }
    if(role==='arch'){
      // A through-passage leaves its centre unlit. Only its side lamps
      // and the two ends of its cornice are legible at this distance.
      box(-22,-10,44,10,night)
      for(const side of [-1,1]){
        halo(side*23,-8,10,warm)
        box(side*23-.8,-9,1.6,7,warm)
      }
    }else if(role||rand()<.28){
      const u=role==='cinema'?-44:41
      box(u-4,-40,8,26,'#431b36');box(u-3,-40,.78,26,light);box(u+3,-40,.68,26,light)
      for(let k=0;k<6;k++)box(u-1.5,-39+k*4,3,2.7,light)
      halo(u,-28,15,light)
    }
    g.restore()
  }
  for(const s of shops)if(s.name)shop(s.x,s.z,s.s,s.c,s.kind,s.name)
  for(const {i,j,turn:k,name,role}of ctx.rooms.values()){
    const s=[0,1,0,-1][k],c=[1,0,-1,0][k]
    shop(i*48+13*s,j*48+13*c,s,c,0,role==='hotel'?'OPAL ROOM':names[name],role)
  }
  for(const key of ctx.openFronts||[]) {
    const [i,j,k]=key.split(',').map(Number)
    const s=[0,1,0,-1][k],c=[1,0,-1,0][k]
    shop(i*48+13*s,j*48+13*c,s,c,0,null,'arch')
  }
  // The standards have their own moving reflections. Baking a second
  // copy here would leave a lit ghost behind after a post goes dark.
  const standards=new Set(lampTargets.get(ctx.scene)?.heads.map(h=>h.source))
  for(const l of ctx.lights){
    if(l.y>13||l.y<1.2||l.radius<3.1||!l.strength||standards.has(l))continue
    const t=new THREE.Color(l.color??0xffae77)
    const col='#'+t.getHexString()
    for(let k=0;k<4;k++) {
      const s=[0,1,0,-1][k],c=[1,0,-1,0][k]
      const q=s*l.x+c*l.z
      const lane=Math.floor(q/48)
      const d=q-lane*48
      if(d<16.3||d>35.4||lane< -4||lane>3)continue
      const x=width*.5+(s*l.z-c*l.x)*px
      const row=k*8+lane+4
      const y=(row+1)*step-3-l.y*2.765
      g.save();g.beginPath();g.rect(0,row*step,width,step);g.clip()
      halo(x,y,Math.min(19,l.radius*1.41),col)
      box(x-.6,y-1.27,1.27,2.54,col)
      g.restore()
    }
  }
  goldLeaf(g,1536)
  const texture=new THREE.CanvasTexture(canvas)
  texture.colorSpace=THREE.SRGBColorSpace
  return texture
}

// Reverse-painted gold leaf is fixed to the outside of a few public
// windows. The cutout and the street elevations share one small sheet.
function goldLeaf(g,y) {
  const rand=random(9001)
  const cream='#fff6d3',shade='#1f1425',red='#9e3738',gilt='#ffdb8e'
  const foil=g.createLinearGradient(0,y,0,y+128)
  for(const [p,c] of [[0,'#98543b'],[.28,'#ffcf82'],[.44,cream],[.51,'#ffd77d'],[.6,'#d8924b'],[.73,'#ffda85'],[1,'#773c2b']])foil.addColorStop(p,c)
  function type(name,font,base,max) {
    g.textAlign='center'
    g.font=font
    g.lineJoin='round'
    g.lineWidth=5
    g.strokeStyle=shade
    g.strokeText(name,256,y+base+2,max)
    g.fillStyle=foil
    g.fillText(name,256,y+base,max)
  }
  function etch(p,n=2,c=foil){
    const path=new Path2D(p)
    g.lineWidth=n+2;g.strokeStyle=shade;g.stroke(path)
    g.lineWidth=n;g.strokeStyle=c;g.stroke(path)
  }
  function sides(fun) {
    fun()
    g.save();g.translate(512,0);g.scale(-1,1);fun();g.restore()
  }
  for(let i=0;i<4;i++){
    g.save()
    g.translate(i*512,0)
    if(i===0) {
      type('Café June','bold italic 87px Georgia,serif',83,381)
      g.save();g.translate(0,y)
      etch('M49 62 C1 3 138 -6 55 55 C50 35 62 26 71 31 M72 104 C166 133 375 66 442 98 Q454 102 448 112 Q424 101 376 105 Q114 143 66 105',2.9)
      etch('M436 59 C485 46 490 96 462 84 C455 79 469 72 477 85')
      g.restore()
    }else if(i===1) {
      // The black glazing bar is 65 mm across. Set a single service
      // inside either half-light, clear of the brass edges of the irons.
      g.save();g.translate(0,y)
      sides(()=>{
        etch('M207 24 H156 L144 16 H109 L97 24 H50 V36 H35 V92 H50 V104 H97 L109 112 H144 L156 104 H207 V92 H222 V36 H207 Z',2.8)
        etch('M183 31 H82 L56 46 H43 V81 H56 L82 97 H182 L204 85 V43 Z',1.6,gilt)
        etch('M95 32 H111 L127 23 L143 32 H157 M95 96 H111 L127 105 L143 96 H157',2,gilt)
      })
      g.restore()
      g.save();g.translate(-128,0)
      type('SHAVES','bold 39px Georgia,serif',78,137)
      g.translate(256,0)
      type('HAIRCUTS','bold 39px Georgia,serif',78,147)
      g.restore()
    }else if(i===2) {
      // A winged wheel on the window. Leave the lettering above the
      // rotating coupé at the back of the showroom unobscured.
      g.save();g.translate(0,y)
      g.fillStyle='#22162bb3'
      g.beginPath();g.arc(256,75,43,0,Math.PI*2);g.fill()
      etch('M256 32 A43 43 0 1 0 256 118 A43 43 0 1 0 256 32 M256 38 A37 37 0 1 0 256 112 A37 37 0 1 0 256 38',2.2,gilt)
      etch('M233 29 L222 7 L243 19 L256 4 L269 19 L290 7 L279 29 Z',2.8,gilt)
      sides(()=>{
        etch('M223 35 Q121 14 14 39 L47 47 L79 48 L96 73 L205 83 M209 92 L124 85 L131 94 L211 102',3)
        etch('M212 45 Q105 25 24 39 M48 47 L208 56 M206 65 L81 52 M88 62 L201 74',2,gilt)
        etch('M140 98 L218 110 M156 108 L222 116',1.6,gilt)
      })
      g.restore()
      type('M','bold 56px Georgia,serif',94,58)
    }else{
      g.fillStyle=shade;g.fillRect(11,y+6,490,116)
      g.strokeStyle=gilt;g.lineWidth=4;g.strokeRect(19,y+13,474,102)
      type('B U S I N E S S   H O U R S','bold 24px Georgia,serif',48,401)
      type('9   A.M.    —    6   P.M.','bold 42px Georgia,serif',96,394)
      g.fillStyle=red;g.fillRect(224,y+55,64,4)
    }
    g.globalCompositeOperation='destination-out'
    g.fillStyle='#0000004f'
    for(let n=0;n<840;n++)g.fillRect(rand()*512,y+rand()*126,.55+rand()*2.4,.71+rand()*1.41)
    g.restore()
  }
}

// Project a pair of real traffic lamps through the pane by similar triangles.
// Store a centre and half-width in metres, never screen-space coordinates.
// A passing car may be visible in several adjacent panes at the same time.
export function passingLights(ctx,mesh){
  const standards=reflectedStandards(ctx,mesh)
  const geometry=mesh.geometry
  const glint=new THREE.InstancedBufferAttribute(new Float32Array(mesh.instanceMatrix.count*4),4)
  glint.setUsage(THREE.DynamicDrawUsage)
  geometry.setAttribute('lamps',glint)
  const near=[]
  return function update(dt,t,people) {
    standards()
    const traffic=people?.roadCast?.traffic
    if(!mesh.visible||!traffic?.length)return
    const eye=ctx.camera.position
    near.length=0
    for(const car of traffic){
      if(!car.lit||!car.head||car.bus)continue
      if(car.position.distanceToSquared(eye)<26*26)near.push(car)
    }
    const a=mesh.instanceMatrix.array
    for(let index=0;index<mesh.count;index++){
      const j=index*16,x=a[j+12],y=a[j+13],z=a[j+14],s=a[j+8],c=a[j+10]
      const dx=eye.x-x,dz=eye.z-z
      const depth=s*dx+c*dz,u=c*dx-s*dz
      let value=0,left=0,right=0,tag=0,score=0
      const half=.5*Math.hypot(a[j],a[j+2])
      if(depth>.12&&depth<25)for(const car of near) {
        const p=car.position
        const normal=(p.x-x)*s+(p.z-z)*c
        if(normal<1||normal>20)continue
        const front=(p.x-eye.x)*car.fx+(p.z-eye.z)*car.fz+2*depth*(car.fx*s+car.fz*c)
        const light=front<0?car.head[0]:car.tail
        const other=front<0?car.head[1]:car.second
        if(!light?.opacity||!other?.opacity)continue
        const dl=(light.x-x)*s+(light.z-z)*c,dr=(other.x-x)*s+(other.z-z)*c
        if(dl<.1||dr<.1)continue
        const k=depth/(depth+dl),v=depth/(depth+dr)
        const a=u+k*((light.x-eye.x)*c-(light.z-eye.z)*s)
        const b=u+v*((other.x-eye.x)*c-(other.z-eye.z)*s)
        const miss=Math.min(Math.abs(a),Math.abs(b))-half
        if(miss>.52)continue
        const gain=light.opacity*Math.min(1,k*2.5)*Math.min(1,Math.abs(front)*.27)*(1-Math.max(0,miss)*1.91)
        if(gain<score)continue
        score=gain
        tag=eye.y-y+(light.y-eye.y)*(k+v)*.5
        left=a;right=b;value=(front<0?gain:-gain)
      }
      glint.setXYZW(index,left,right,tag,value)
    }
    glint.clearUpdateRanges()
    glint.addUpdateRange(0,mesh.count*4)
    glint.needsUpdate=true
  }
}
