import * as THREE from 'three'
import { HALF, sin, cos } from './draft.js'
import { iron, gunmetal, edge, slate, brass, rim, black, pine, red } from './larkBrass.js'
import { registers } from './lark.js'

// A forty-second movement covers the longest wait, including the local's
// far-side layover. The cream scale is marked in single-second divisions.
const sweep=2.3626
const angle=t=>sweep*(t/20-1)
const wing=[-1,1]
const ivoryPaint='#ffe8ad'
const type='Georgia, serif'
const condensed='"Trebuchet MS",sans-serif'
function enamel(){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=1024
  c.height=512
  const g=c.getContext('2d')
  function line(x,y,x2,y2,w,color){
    g.beginPath()
    g.moveTo(x,y)
    g.lineTo(x2,y2)
    g.strokeStyle=color
    g.lineWidth=w
    g.stroke()
  }
  function word(text,x,y,w,size,face,ink,spaced=false){
    g.fillStyle=ink
    g.font='bold '+size+'px '+face
    g.textBaseline='middle'
    g.textAlign='center'
    if(!spaced) {
      g.fillText(text,x,y,w)
      return
    }
    const advances=[...text].map(letter=>g.measureText(letter).width)
    const length=advances.reduce((a,b)=>a+b)
    if(length>w){
      g.fillText(text,x,y,w)
      return
    }
    const gap=Math.min(size*.35,(w-length)/(advances.length-1))
    let u=x-(length+gap*(text.length-1))*.5
    for(const [j,letter] of [...text].entries()){
      g.fillText(letter,u+advances[j]*.5,y)
      u+=advances[j]+gap
    }
  }
  g.fillStyle='#090e1c'
  g.fillRect(0,0,1024,512)
  g.save()
  g.translate(256,256)
  const circle=(r,c)=>{
    g.beginPath()
    g.arc(0,0,r,0,Math.PI*2)
    g.fillStyle=c
    g.fill()
  }
  const ground=g.createRadialGradient(-33,-28,4,0,0,254)
  for(const [t,col] of [[0,'#fff0cd'],[.61,'#f8db99'],[.887,'#edbd75'],[.972,'#bc8144'],[1,'#623b27']])ground.addColorStop(t,col)
  circle(256,ground)
  g.beginPath()
  g.arc(0,0,184,Math.PI*1.5-sweep,Math.PI*1.5+sweep)
  g.strokeStyle='#8d5440'
  g.lineWidth=2
  g.stroke()
  for(let j=0;j<=40;j++){
    const a=angle(j),u=sin(a),v=-cos(a),key=j%5===0
    const r=key?183:202
    line(228*u,228*v,r*u,r*v,key?9:4.7,key?'#291522':'#583143')
    if(key)word(''+j,u*147,v*147+3.1,71,45,type,'#1c1322')
  }
  word('SECONDS',0,97,151,22,condensed,'#5d3027',true)
  for(const s of wing)for(let i=0;i<3;i++){
    const y=155+i*10
    line(s*9,y,s*(57-12*i),y-5,6-i,'#8a4835')
  }
  line(0,143,0,181,7,'#a04b2d')
  for(const [x,y] of [[0,-82],[-87,0],[87,0]]) {
    g.save()
    g.translate(x,y)
    circle(6,'#975932')
    circle(3.6,'#402235')
    line(-3,1,3,-1,1.8,'#d08e4a')
    g.restore()
  }
  g.restore()
  const panel=(y,h,a,b,base)=>{
    const wash=g.createLinearGradient(0,y,0,y+h)
    for(const [v,col] of [[0,base],[.236,a],[.57,b],[.901,a],[1,base]])wash.addColorStop(v,col)
    g.fillStyle=wash
    g.fillRect(512,y,512,h)
  }
  for(const [j,title] of ['SOUTH FOUNDRY','LARKSPUR'].entries()){
    const y=124*j
    panel(y,124,j?'#213e43':'#612131',j?'#155357':'#813343','#0f1422')
    word(title,768,y+66,470,j?77:66,type,ivoryPaint,true)
    for(const v of [13,112])line(520,y+v,1016,y+v,2.5,'#c78954')
  }
  for(const [j,status] of ['DUE IN','LEAVES IN'].entries()){
    const y=248+124*j
    panel(y,124,j?'#1b4141':'#121324',j?'#2c6659':'#302239','#080c18')
    word(status,768,y+65,449,84,condensed,j?'#ceffce':'#ffd486',true)
    for(const x of [534,1002])line(x,y+32,x,y+90,3.5,'#996038')
  }
  g.fillStyle='#ffffff'
  g.fillRect(998,496,26,16)
  const map=new THREE.CanvasTexture(c)
  map.userData.streetPrint='turn'
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return map
}
export function registerInk(ctx){
  ctx.materials.dial=ctx.ink(0xffffff,{vertexColors:true,map:enamel(),emissive:.717})
}


const discX=-.644, halfHeight=.405, radius=.334
const rollX=.393, rollY=-.139, rollZ=.052
const panelWidth=.939, panelRadius=.089
const flatUV=[.987,.015]
const rectangle=i=>{
  const top=1-(i*124+4)/512,base=top-116/512
  return [[.509,base],[.991,base],[.991,top],[.509,top]]
}
const circle=(r,z,n=40)=>Array.from({length:n},(_,i)=>{
  const a=i*4*HALF/n
  return [discX+cos(a)*r,sin(a)*r,z]
})

function bezel(d) {
  // Concentric rolled beads form a bevel with a shadow at the glass.
  const layers=[[.401,.071,iron],[.401,.107,brass],[.388,.112,slate],
    [.387,.137,rim],[.374,.149,brass],[.36,.157,rim],[.347,.145,black],[.334,.116,iron]]
  const painted=circle(radius,.117)
  d.face(painted,0xf6eeee,'dial',painted.map(([x,y])=>[.25+.244*(x-discX)/radius,.5+.488*y/radius]))
  let prev
  for(const [r,z,c] of layers) {
    const ring=circle(r,z)
    if(prev)for(let i=0;i<ring.length;i++) {
      const j=(i+1)%ring.length
      d.face([prev[i],prev[j],ring[j],ring[i]],c,'metal')
    }
    prev=ring
  }
  for(let i=0;i<8;i++){
    const a=(i+.5)*HALF*.5
    const x=discX+.366*cos(a),y=.366*sin(a)
    d.rod([x,y,.148],[x,y,.159],.013,rim,'metal',6,.008,true)
  }
  d.rod([discX,0,.124],[discX,0,.167],.044,iron,'metal',16,.032,true)
  d.rod([discX,0,.158],[discX,0,.186],.032,rim,'metal',12,.024,true)
}

function arrow(d,side) {
  const points=[[-.101,.046],[-.001,.046],[-.001,.109],[.116,0],[-.001,-.109],
    [-.001,-.046],[-.101,-.046]]
  const x=rollX+side*.546
  const add=shape=>{
    if(side>0)shape.reverse()
    d.face(shape.map(([u,y])=>[x+u*side*.814,y*.761+rollY,.197]),0xffcc78,'lamp')
  }
  add([points[2],points[3],points[4]])
  add([points[0],points[1],points[5],points[6]])
}

function registerFace(d,index,side,journal) {
  // A drum in a dark, brass-edged hood. Each quarter-turn brings the
  // alternate legend forward without swapping artwork under the viewer.
  const tone=index?pine:red
  d.block(rollX,-.042,.1,1.269,.371,.057,black,'metal')
  d.panel(rollX,.028,.137,1.227,.273,0xffffff,'dial',rectangle(index))
  d.block(rollX,.314,.118,1.273,.038,.081,brass,'metal')
  d.block(rollX,-.046,.147,1.272,.068,.087,tone,'metal')
  d.block(rollX,-.334,.144,1.272,.102,.09,tone,'metal')
  for(const s of wing){
    d.block(rollX+s*.627,-.339,.122,.035,.674,.133,brass,'metal')
    d.block(rollX+s*.554,-.238,.151,.154,.194,.073,slate,'metal')
    d.block(rollX+s*.483,-.235,.157,.016,.19,.058,brass,'metal')
    for(let k=-1;k<=1;k++)d.block(rollX+s*.547,rollY+.039*k,.192,.099,.012,.004,brass,'metal')
  }
  for(const y of [-.239,-.052])d.block(rollX,y,.188,1.262,.014,.021,rim,'metal')
  arrow(d,side)
  bezel(d)
  const [cx,cy,cz]=d.world(0,0,0)
  const drum=d.batch('dial').p.length/3
  for(let k=0;k<4;k++) {
    const z=k===0?.13:.056
    d.panel(rollX,rollY-panelRadius,z,panelWidth,2*panelRadius,0xffffff,'dial',rectangle(2+k%2))
  }
  const needle=d.batch('dial').p.length/3
  // Local XY outline. The hand reaches the outer seconds track, balanced
  // by a short drop counterweight with its own glazed red highlight.
  const pointer=[]
  function leaf(shape,c,z) {
    d.face(shape.map(([x,y])=>[discX+x,y,z]),c,'dial',shape.map(()=>flatUV))
    for(const pair of shape)pointer.push(pair)
  }
  leaf([[-.021,-.079],[.021,-.079],[.009,.295],[-.009,.295]],0x351320,.135)
  leaf([[-.011,-.077],[.011,-.077],[.004,.291],[-.004,.291]],0x9b162a,.138)
  leaf([[-.034,-.059],[0,-.093],[.034,-.059],[0,-.023]],0x75162a,.141)
  journal.push({cx,cy,cz,side,needle,pointer,drum})
}

function housing(d,x,y,z,index,journal,landing) {
  const metal=index?red:pine
  d.at(x,y,z,0,()=>{
    d.block(0,-halfHeight,0,2.176,2*halfHeight,.16,iron,'metal',.034)
    for(const s of wing) {
      d.block(0,s*.387-.021,0,2.129,.042,.233,metal,'metal',.028)
      d.block(0,s*.367-.008,0,2.141,.016,.261,rim,'metal')
      d.block(s*1.069,-.381,0,.045,.762,.224,brass,'metal',.013)
      for(let k=-1;k<=1;k++)d.block(s*1.09-.019,-.057+.089*k,0,.057,.039,.259,rim,'metal')
    }
    for(const s of wing){
      if(landing&&s===1){
        d.panel(0,-.348,.088,2.049,.696,pine)
        for(const h of [-.291,.291])d.panel(0,h,.093,1.936,.021,brass,'metal')
        continue
      }
      d.at(0,0,0,s===1?0:Math.PI,()=>registerFace(d,index,s,journal))
    }
  })
}


export function drawRegisters(d,index,mechanisms){
  // The stair dial hangs *behind* the end rail to keep every step usable.
  // The second one spans the platform below a deep transverse roof rib.
  const {ledge,headway}=registers
  housing(d,ledge.x,ledge.y,ledge.z,index,mechanisms,true)
  housing(d,headway.x,headway.y,headway.z,index,mechanisms,false)
  for(const s of wing) {
    const x=ledge.x+s*.818
    d.column(x,13.934,ledge.z,.042,.366,gunmetal,'metal',.042,8)
    d.rod([x,13.995,11.298],[x,13.995,11.573],.038,brass,'metal',6)
    d.column(x,15.021,ledge.z,.036,.173,gunmetal,'metal',.036,8)
    d.column(x,15.193,ledge.z,.073,.136,brass,'metal',.006,8)
    for(const y of [14.146,15.071,15.146])d.column(x,y,ledge.z,.061,.057,rim,'metal',.061,8)
    const u=headway.x+s*.771
    d.block(u,16.011,3.912,.106,.123,.542,gunmetal,'metal')
    d.block(u,16.013,4.107,.121,.032,.136,rim,'metal')
    d.rod([u,16.036,4.044],[u,16.155,3.683],.033,edge,'metal',4)
  }
}

export function operateRegisters(ctx,group,index,faces){
  const train=ctx.elevated
  const mesh=group.children.find(o=>o.material===ctx.materials.dial)
  const positions=mesh.geometry.attributes.position
  positions.setUsage(THREE.DynamicDrawUsage)
  const rigid=positions.array
  const z=train.stops[index].z
  const first=3*faces[0].drum
  const end=3*(faces[faces.length-1].needle+faces[faces.length-1].pointer.length)
  let spindle=0,seconds=0,retained=false
  function paint(sec,t){
    const turn=t*HALF,alpha=angle(sec),a=sin(alpha),b=cos(alpha)
    for(const m of faces) {
      const {cx,cy,cz,side,pointer}=m
      let v=m.needle*3
      for(const [u,h] of pointer) {
        rigid[v]=cx+(discX+u*b+h*a)*side
        rigid[v+1]=cy+h*b-u*a
        v+=3
      }
      v=m.drum*3
      for(let j=0;j<4;j++){
        const p=j*HALF-turn,c=cos(p),s=sin(p)
        for(let i=0;i<4;i++){
          const h=i<2?-panelRadius:panelRadius
          rigid[v]=cx+side*(rollX+(i===0||i===3?-.5:.5)*panelWidth)
          rigid[v+1]=cy+rollY+h*c+panelRadius*s
          rigid[v+2]=cz+side*(rollZ+panelRadius*c-h*s)
          v+=3
        }
      }
    }
    positions.clearUpdateRanges()
    positions.addUpdateRange(first,end-first)
    positions.needsUpdate=true
  }
  const tick=(dt)=>{
    const p=ctx.camera.position
    if(Math.abs(p.x+29)>37||Math.abs(p.z-z)>43||Math.abs(p.y-15)>32) {
      retained=false
      return
    }
    const target=train.seconds(index)
    const mode=train.stop===index?1:0
    const smooth=retained&&dt>0&&dt<.28
    if(smooth){
      // Rewind against the spring at the end of a countdown. The hammer
      // settles on the new glyphs in just under one third of a second.
      const shift=dt*3.442
      spindle+=Math.max(-shift,Math.min(shift,mode-spindle))
      seconds+=Math.max(-dt*54,Math.min(dt*117,target-seconds))
    } else {
      spindle=mode
      seconds=target
    }
    paint(seconds,spindle*spindle*(3-2*spindle))
    retained=true
  }
  paint(train.seconds(index),train.stop===index?1:0)
  ctx.updates.push(tick)
}
