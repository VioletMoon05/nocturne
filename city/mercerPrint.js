import * as THREE from 'three'
import { portPlate } from '../render/portPlate.js'
import { random, TAU } from './draft.js'

const cuts={
  liner:[0,0,512,704],telegram:[512,0,512,704],board:[1024,0,512,704],
  title:[0,704,1024,160],line:[0,864,1024,160],
  wires:[1024,704,512,160],departures:[1024,864,512,160],
  mail:[0,1024,1024,160],merchant:[1024,1024,512,160]
}
const w=1536,h=1184
const ink='#121122',gold='#e8a35e',pearl='#ffedb8',teal='#184356'
const night='#0e1e30',red='#bf362e',rose='#7d2035'

// Three related jobs from the River Line's printer. The cover is also
// the illustration of the real ship in the city guide.
const presses=new WeakMap()
export function mercerPrint(ctx){
  if(presses.has(ctx))return presses.get(ctx)
  if(typeof document==='undefined'||typeof Path2D==='undefined')return ctx.materials.lamp
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  const g=c.getContext('2d'),unit=random(541336)
  const rect=(col,x,y,s,t)=>{g.fillStyle=col;g.fillRect(x,y,s,t)}
  const mark=(col,path)=>{g.fillStyle=col;g.fill(new Path2D(path))}
  const frame=(col,x,y,s,t,b)=>{g.lineWidth=b;g.strokeStyle=col;g.strokeRect(x,y,s,t)}
  const disc=(col,x,y,r)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
  function type(text,x,y,s,t,col=pearl,face='bold Arial'){
    const [style,font]=face.split(' ')
    g.font=style+' 93px '+font
    const m=g.measureText(text)
    g.save()
    g.translate(x-s*.5,y)
    g.scale(s/m.width,t/(m.actualBoundingBoxAscent||70))
    g.fillStyle=col;g.fillText(text,0,0);g.restore()
  }
  const draw=(name,paper,fn)=>{
    const [x,y,u,v]=cuts[name]
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,u,v);g.clip()
    rect(paper,0,0,u,v)
    fn()
    for(let i=0;i<u*.4;i++)rect(i%2?'#1e142327':'#ffdea31f',u*unit(),v*unit(),2+unit()*142,.3+unit()*.99)
    g.restore()
  }
  draw('liner',ink,()=>{
    rect(pearl,9,9,494,686)
    g.save();g.translate(11,11)
    g.beginPath();g.rect(0,0,490,515);g.clip()
    portPlate(g,'quay');g.restore()
    type('R I V E R   L I N E',256,564,201,21,rose)
    type('NORTH STAR',256,634,432,56,night,'bold Georgia')
    type('O V E R N I G H T    •    E V E R Y    E V E N I N G',256,673,356,14,rose)
    for(const x of [28,395])rect(gold,x,550,89,3)
  })
  draw('telegram',pearl,()=>{
    rect(red,10,10,492,684)
    rect(rose,10,314,492,281)
    // A gull folded out of five leaves of ivory letter paper.
    disc(gold,320,205,151)
    for(let i=-2;i<14;i++){
      const a=TAU*i/18
      g.save();g.translate(320,205);g.rotate(a)
      mark('#ffedb131','M0 0L-26 -535H61Z')
      g.restore()
    }
    mark(teal,'M10 336L502 174V695H10Z')
    mark(night,'M10 419L502 241V695H10Z')
    for(let i=0;i<11;i++){
      const x=i*52-17,y=473-154*unit()
      rect(ink,x,y,49,595-y);rect(ink,x+12,y-28,25,38)
      for(let j=0;j<20;j++)if(unit()>.43)rect(gold,x+3+(j%4)*11,y+6+Math.floor(j/4)*17,6,10)
    }
    for(let j=0;j<4;j++){
      const v=j*13
      mark(j%2?gold:pearl,'M0 '+(354+v)+'L231 258L0 '+(364+v)+'Z')
    }
    mark(pearl,'M29 48L237 183L314 127L486 94L400 120L274 248L389 218L436 243L391 243L228 299L84 387L135 313L56 339L163 259Z')
    mark(gold,'M29 48L207 245L163 259Z')
    mark('#e28242','M135 313L274 248L207 245Z')
    mark('#d78644','M237 183L314 127L486 94L343 152L274 248Z')
    disc(ink,397,233,5)
    rect(gold,10,516,492,2)
    rect(teal,10,521,492,170)
    type('S E N D    A',256,559,134,18,gold)
    type('NIGHT LETTER',256,626,417,52,pearl,'bold Georgia')
    type('M E R C E R     C A B L E     O F F I C E',256,668,327,14,pearl)
    frame(ink,8,8,496,688,7)
  })
  draw('board',night,()=>{
    frame(gold,12,12,488,680,3)
    frame(gold,21,21,470,662,1.4)
    for(const x of [32,480])for(const y of [32,672])disc(gold,x,y,4)
    type('R I V E R   L I N E',256,71,269,23,gold)
    type('NIGHT SERVICE',256,143,406,44,pearl,'normal Georgia')
    for(const y of [96,172,525])rect(gold,46,y,420,2)
    const rows=[['SHIP','NORTH STAR'],['BERTH','PIER   1'],['BOARDING','11.45   PM'],['SAILING','MIDNIGHT']]
    rows.forEach(([a,b],j)=>{
      const y=191+j*82
      rect(ink,43,y,426,68);rect('#614035',43,y+69,425,2)
      type(a,117,y+44,a.length*14,20,gold)
      type(b,326,y+48,Math.min(209,b.length*25),31,pearl)
      rect('#190d1f8c',48,y+34,410,3)
    })
    type('R I V E R G A T E',256,595,320,36,pearl,'normal Georgia')
    type('C A B I N S   •   P A R C E L S   •   C A B L E S',256,646,344,14,gold)
  })
  for(const [id,text] of [['wires','NIGHT  LETTERS'],['departures','RIVERGATE']]){
    draw(id,id==='wires'?rose:teal,()=>{
      frame(gold,9,9,494,142,3)
      frame(gold,16,16,480,128,1.5)
      type(text,256,106,410,52,pearl,'normal Georgia')
    })
  }
  for(const [id,text] of [['line','R I V E R    L I N E'],['title','N O R T H    S T A R'],['mail','N I G H T    L E T T E R S']]){
    draw(id,id==='line'?ink:night,()=>{
      for(const y of [13,145])rect(gold,16,y,992,2.5)
      type(text,512,116,867,76,pearl,id==='line'?'bold Arial':'bold Georgia')
      for(const x of [47,977]){
        g.save();g.translate(x,80)
        mark(gold,'M0 -25L5 -6L19 0L5 6L0 25L-5 6L-19 0L-5 -6Z');g.restore()
      }
    })
  }
  draw('merchant',ink,()=>{
    type('M E R C E R',256,69,302,34,gold)
    type('C A B L E    O F F I C E',256,116,396,27,pearl)
    frame(gold,9,9,494,142,3)
  })
  for(let i=0;i<15640;i++)rect(i%2?'#21192727':'#ffebb01d',w*unit(),h*unit(),.31+unit()*1.63,.41+unit())
  const map=new THREE.CanvasTexture(c)
  map.name='Mercer • River Line and Night Letter press'
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  map.userData.streetPrint=true
  const impression=ctx.ink(0xffffff,{map,vertexColors:true,emissive:.922,lit:.096,rim:.19})
  presses.set(ctx,impression)
  return impression
}

export function print(d,id,x,y,z,s,t,color=0xffffff){
  const [a,b,u,v]=cuts[id]
  const l=(a+3)/w,r=(a+u-3)/w,bot=1-(b+v-3)/h,top=1-(b+3)/h
  d.panel(x,y,z,s,t,color,'mercerPrint',[[l,bot],[r,bot],[r,top],[l,top]])
}