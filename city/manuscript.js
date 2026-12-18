import * as THREE from 'three'
import * as score from '../render/score.js'

// A lead sheet from the first chorus. Quantize the players' loose timing to
// eighths for print, retaining grace notes before their main attacks.
function measure(events,voice) {
  const notes=[], ornaments=[]
  for (const e of events) {
    if (e.voice!==voice) continue
    if (e.length/score.beat<.15) { ornaments.push(e.key); continue }
    notes.push({pitch:e.key,beat:e.start/score.beat,grace:ornaments.splice(0)})
  }
  let tick=0
  notes.forEach((e,i)=>{
    e.start=Math.min(8-notes.length+i,Math.max(tick,Math.round(2*e.beat)))
    tick=e.start+1
  })
  if(!notes.length || notes[0].start) notes.unshift({pitch:null,start:0})
  for(let i=0;i<notes.length;i++) {
    const e=notes[i]
    e.duration=(notes[i+1]?.start??8)-e.start
    // A five-eighth span prints as a half note and an eighth rest.
    if(e.duration===5) {
      notes.splice(i+1,0,{pitch:null,start:e.start+4})
      e.duration=4
    }
  }
  return notes
}

function printPage(g,page) {
  const ink='#382738'
  const line=(x,y,w,h=1.7)=>g.fillRect(x,y,w,h)
  const type=(s,x,y,size,font='Times New Roman',style='')=>{
    g.font=style+' '+size+'px "'+font+'", serif'
    g.fillText(s,x,y)
  }
  const dot=(x,y,r=1.9)=>{
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
  }
  const curve=(x,y,path,width=2.4)=>{
    g.save()
    g.translate(x,y)
    g.lineWidth=width
    g.stroke(new Path2D(path))
    g.restore()
  }
  const clefs=(x,y)=>{
    curve(x,y,'M19 37 C12 19 7 1 13 -10 Q20 -20 20 -6 C20 7 2 14 2 26 C1 44 31 43 27 25 C25 16 10 16 10 25 C10 30 15 31 17 31 M19 37 Q24 56 13 54 Q7 53 9 48',2.9)
    dot(x+10,y+49,3.6)
    curve(x,y+71,'M4 11 C1 -3 24 -5 21 12 C20 21 13 27 3 31 M14 1 C30 5 21 24 7 29',3.5)
    dot(x+5,y+11,4)
    dot(x+28,y+6,2.3);dot(x+28,y+16,2.3)
    type('♭',x+37,y+25,29,'Segoe UI Symbol')
    type('♭',x+37,y+82,29,'Segoe UI Symbol')
  }
  function glyph(x,y,n,bass,mini=false) {
    const length=n.duration
    if(n.pitch===null) {
      if(length>=4)line(x-6,y+(length===8?10:15),12,5.6)
      else if(length===1){dot(x-2,y+11,3);curve(x,y,'M-2 12 L5 10 L-1 28')}
      else curve(x,y,'M-3 4 L3 12 L-2 17 L4 23 Q-5 21 0 31',3.4)
      if(length===3||length===6||length===7)dot(11,15)
      if(length===7)dot(16,15)
      return
    }
    // A double bass sounds an octave lower than written.
    const key=n.pitch+(bass?12:0),pc=key%12
    const degree=[0,0,1,2,2,3,3,4,5,5,6,6][pc]
    const step=(bass?26:38)-7*(Math.floor(key/12)-1)-degree
    const py=y+step*5
    for(let k=10;k<=step;k+=2) line(x-8,y+k*5,16)
    for(let k=-2;k>=step;k-=2) line(x-8,y+k*5,16)
    const accidental=pc===11?'♮':pc===1||pc===6?'♯':pc===3||pc===8?'♭':''
    if(accidental)type(accidental,x-(mini?8:14),py+(mini?4:7),mini?13:20,'Segoe UI Symbol')
    if(!mini)for(const pitch of n.grace)glyph(x-11,y,{pitch,duration:1},bass,true)
    g.save()
    g.translate(x,py)
    if(mini)g.scale(.61,.61)
    const head=()=>{
      g.beginPath();g.ellipse(0,0,6.5,4.7,-.44,0,Math.PI*2)
    }
    head()
    if(length>=4){g.lineWidth=2.7;g.stroke()}else g.fill()
    const up=step>3 || mini
    if(length<8) {
      line(up?4.6:-6.5,0,1.9,up?-28:28)
      if(length===1) curve(up?5:-6,up?-28:28,up?'M0 0 Q12 7 8 17':'M0 0 Q12 -7 8 -17',3)
      if(mini)curve(0,0,'M-2 -11 L12 -21')
    }
    if(length===3||length===6||length===7)dot(11,step%2?0:-4)
    if(length===7)dot(16,step%2?0:-4)
    g.restore()
  }
  const paper=g.createLinearGradient(0,0,768,0)
  paper.addColorStop(0,page?'#9d8777':'#d6ccb1')
  paper.addColorStop(.15,'#e9dbc3')
  paper.addColorStop(.83,'#d8cab0')
  paper.addColorStop(1,page?'#cbb799':'#927f71')
  g.fillStyle=paper
  g.fillRect(0,0,768,832)
  g.fillStyle=g.strokeStyle=ink
  g.textAlign='center';g.lineCap='round'
  type('After the Last Tram',384,65,page?30:42,'Times New Roman','italic bold')
  type('O P A L   R O O M     •     N O C T U R N E',384,93,14)
  type('Ballad',80,116,21,'Times New Roman','italic')
  type('♩ = '+Math.round(60/score.beat),680,116,19,'Segoe UI Symbol')
  for(let row=0;row<4;row++){
    const y=159+row*165
    for(let j=0;j<5;j++) {
      line(43,y+j*10,682,1.45)
      line(43,y+71+j*10,682,1.45)
    }
    clefs(49,y)
    if(!row && !page) for(const dy of [19,39,90,110]) type('4',112,y+dy,23,'Times New Roman','bold')
    line(42,y,2.3,112)
    for(let i=0;i<4;i++) {
      const bar=page*16+row*4+i,x=125+i*150,events=score.scoreBar(bar)
      type(score.changes[bar],x+29,y-15,22,'Times New Roman','bold')
      for(const bass of [false,true]) {
        const notes=measure(events,bass?'bass':'tenor')
        for(const n of notes) glyph(x+19+n.start*16,y+(bass?71:0),n,bass)
      }
      line(x+149,y,1.9,112)
      if(bar===31)line(x+154,y,4,112)
    }
  }
  type('◆   '+(page+1)+'   ◆',384,803,17)
}

export function openScore(ctx,d) {
  let paper='shade'
  if(typeof document!=='undefined') {
    const c=document.createElement('canvas')
    c.width=1152;c.height=624
    const g=c.getContext('2d')
    g.scale(.75,.75)
    printPage(g,0)
    g.translate(768,0)
    printPage(g,1)
    const map=new THREE.CanvasTexture(c)
    map.colorSpace=THREE.SRGBColorSpace
    map.anisotropy=4
    paper='manuscript'
    ctx.materials[paper]=ctx.ink(0xffffff,{map,vertexColors:true,lit:.23,side:THREE.DoubleSide})
  }
  for(const side of [-1,1]) {
    const u=side<0?0:.5
    const point=(x,y,offset)=>[side*.148+x,1.094+y,.562-y*.243-.07*Math.abs(side*.148+x)+offset]
    for(const offset of [-.004,0]){
      const p=[point(-.148,0,offset),point(.148,0,offset),point(.148,.318,offset),point(-.148,.318,offset)]
      d.face(p,offset?0x926f61:0xc2b7c0,offset?'shade':paper,[[u,0],[u+.5,0],[u+.5,1],[u,1]])
    }
  }
}
