import * as THREE from 'three'
import { inlay } from './instrumentInlay.js'
import { TAU, sin, cos } from './form.js'

// Four dials across. The eighth square holds the enameller's little
// inscriptions and the ten faces of a register drum. Nothing on the page
// is repainted when a needle moves or the meter rolls over. Keep the
// drawing in small passes so it can happen while the driver opens the door.
export const sweep=2.29
export function* instrumentPrint() {
  if(!globalThis.document)return null
  const paper=document.createElement('canvas')
  paper.width=1024
  paper.height=768
  const pen=paper.getContext('2d',{willReadFrequently:true})
  const amber='#ffc168',cream='#ffedbc',copper='#a97842',hot='#ff674a'
  pen.fillStyle='#0d1018'
  pen.fillRect(0,0,1024,768)
  function text(t,x,y,h,w,ink=cream,style='bold 72px "Trebuchet MS",sans-serif') {
    pen.save()
    pen.textAlign='center'
    pen.font=style
    pen.fillStyle=ink
    const bounds=pen.measureText(t)
    pen.translate(x,y+h*.5)
    pen.scale(w/bounds.width,h/(bounds.actualBoundingBoxAscent||52))
    pen.fillText(t,0,0)
    pen.restore()
  }
  function line(points,color,width=2) {
    pen.strokeStyle=color
    pen.lineWidth=width
    pen.beginPath()
    for(const [x,y] of points)pen.lineTo(x,y)
    pen.stroke()
  }
  function arc(r,c,w=2,from=0,to=TAU) {
    pen.beginPath()
    pen.arc(0,0,r,from-Math.PI*.5,to-Math.PI*.5)
    pen.strokeStyle=c
    pen.lineWidth=w
    pen.stroke()
  }
  function enamel(i,edge,centre='#111722') {
    pen.setTransform(1,0,0,1,128+(i%4)*256,128+Math.floor(i/4)*256)
    const grad=pen.createRadialGradient(0,0,12,0,0,126)
    grad.addColorStop(0,centre)
    grad.addColorStop(.62,'#181b25')
    grad.addColorStop(.814,edge)
    grad.addColorStop(1,'#070810')
    pen.fillStyle=grad
    pen.fillRect(-128,-128,256,256)
  }
  const mark=(a,r)=>[sin(a)*r,-cos(a)*r]
  yield
  // Velocity scales share the same stops and the same physical spindle.
  // The Opal has a cold silver scale. The taxi uses a bolder cream print.
  for(let i=0;i<3;i++) {
    const opal=i===2,taxi=i===1
    const accent=opal?'#8eece3':amber,white=opal?'#d4fcff':cream
    const lead=opal?'#699da6':copper
    enamel(i,['#62391f','#72501d','#1c575e'][i],opal?'#112a36':taxi?'#271e1b':'#25151a')
    arc(113,lead,2)
    arc(110,accent,1.6,-sweep,sweep)
    arc(85,lead,1.8,-sweep,sweep)
    arc(103,hot,5,sweep*2/3,sweep)
    for(let k=0;k<=60;k++) {
      const a=sweep*(k/30-1),major=k%10===0,mid=k%5===0
      const colour=k>=50?hot:major?white:accent
      line([mark(a,major?85:mid?91:99),mark(a,109)],colour,major?5.2:mid?3.3:2)
      if(major)text(String(k),...mark(a,66),21,k?29:15,k===60?hot:white,
        i?'bold 80px Arial,sans-serif':'bold 80px Georgia,serif')
    }
    for(const s of [-1,1]) {
      line([[s*24,-28],[s*37,-30],[s*25,-27]],accent,2.7)
      line([[s*25,-23],[s*32,-24]],lead,2.6)
    }
    text('MPH',0,-27,14,39,white)
    line([[-32,18],[32,18],[32,38],[-32,38],[-32,17]],lead,2.4)
    if(!taxi)text(opal?'OPAL':'VELOUR',0,59,12,66,accent,'bold 76px Georgia,serif')
    arc(78,lead,2,2.68,3.61)
    yield
  }
  // The small round clock is driven by the same works as the Royale.
  enamel(3,'#553a23','#21171e')
  arc(113,copper,2)
  arc(106,amber,2)
  arc(90,copper,2)
  arc(41,copper,1.4)
  for(let i=0;i<60;i++) {
    const a=TAU*i/60,h=i%5===0
    line([mark(a,h?89:99),mark(a,107)],h?cream:amber,h?4.8:2)
    if(h){
      const n=String(i/5||12)
      text(n,...mark(a,70),i%15?17:24,(i%15?12:16)*n.length,cream,'bold 80px Georgia,serif')
    }
  }
  yield
  for(let i=0;i<3;i++) {
    enamel(i+4,'#664021')
    const labels=[['E','½','F'],['0','20','40'],['−','0','+']][i]
    arc(112,copper,2)
    arc(104,amber,3,-1.8,1.8)
    arc(91,copper,2,-1.8,1.8)
    if(!i)arc(98,hot,9,-1.8,-1.29)
    for(let k=0;k<=12;k++) {
      const a=(k-6)*.3,major=k%6===0
      line([mark(a,major?85:93),mark(a,106)],major?cream:amber,major?6:3)
      if(major) {
        const t=labels[k/6]
        text(t,...mark(a,65),26,t.length*18)
      }
    }
    text(['FUEL','OIL','AMP'][i],0,51,22,78,cream)
    arc(76,copper,3,2.68,3.6)
  }
  yield
  pen.setTransform(1,0,0,1,768,256)
  for(let i=0;i<10;i++) {
    const x=i*25+15
    const roll=pen.createLinearGradient(0,1,0,46)
    roll.addColorStop(0,'#06080b')
    roll.addColorStop(.5,'#2b2524')
    roll.addColorStop(1,'#090b0d')
    pen.fillStyle=roll
    pen.fillRect(x-11,1,22,45)
    text(String(i),x,23,28,16,'#fff3d7','bold 80px Arial,sans-serif')
  }
  text('MARLOWE',128,74,28,193,cream,'bold 80px Georgia,serif')
  text('F A R E',70,118,27,110,amber)
  text('Nº',180,118,24,44,amber)
  text('$',66,173,36,23)
  text('ROYAL POST',128,226,28,198,cream,'bold 78px Georgia,serif')
  yield
  yield* inlay(pen,{line,mark,arc,enamel,text})
  const texture=new THREE.CanvasTexture(paper)
  texture.name='Enamel instrument scales and fare drums'
  texture.colorSpace=THREE.SRGBColorSpace
  texture.anisotropy=4
  return texture
}
