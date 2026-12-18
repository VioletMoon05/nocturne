import { random, cos, sin, TAU } from './draft.js'

// The same edition sits in the folio window and lies open a few
// doors down. Its frontispiece repeats the tram on the record sleeve.
export function bookplates(g,{stamp,fill,line,disc,frame,band}) {
  const ink='#16152b',ruby='#942534',navy='#0f2542',sky='#187082'
  const ivory='#fff0c6',brass='#d88643',gold='#ffc56e'
  const rand=random(85071)
  const type=(word,x,y,size,max,c=ink,style='bold',align='center')=>{
    g.textAlign=align;g.fillStyle=c;g.font=style+' '+size+'px Georgia,serif'
    g.fillText(word,x,y,max)
  }
  const star=(x,y,r,c)=>{
    line(c,.39*r,x-r,y,x+r,y)
    line(c,.31*r,x,y-1.5*r,x,y+1.5*r)
    disc(c,x,y,.364*r)
  }
  function crescent(x,y,r){
    g.beginPath()
    g.arc(x,y,r,-.7854,2.3562)
    g.arc(x-.331*r,y-.331*r,1.1041*r,1.9184,-.3476,true)
    g.closePath();g.fillStyle=ivory;g.fill()
  }
  stamp('cover',band(244,'#204445',navy,ink,sky),(w,h)=>{
    frame(brass,w,h,9,3.4);frame(gold,w,h,15,1.4)
    for(let j=0;j<5;j++)line(gold,1.21,21,76+9*j,171,76+9*j)
    disc(ink,96,100,67);disc(brass,96,100,65,2.2)
    for(let i=0;i<48;i++){
      const a=i*TAU/48,r=i%3?57:54
      line(i%3?gold:ivory,1.5,96+cos(a)*r,100+sin(a)*r,96+cos(a)*61,100+sin(a)*61)
      const k=rand()*47
      disc(gold,96+cos(a)*k,100+sin(a)*k,.64+rand()*.638)
    }
    crescent(85,89,31)
    for(const [x,y,r]of [[115,77,7],[65,119,4],[96,63,4],[123,121,5]])star(x,y,r,ivory)
    type('FOUR BARS',96,194,28,144,ivory)
    type('A  N I G H T  T A L E',96,215,12,129,gold)
    for(const s of [-1,1]){
      star(96+s*61,36,6,gold)
      line(gold,2.16,96+s*49,27,96+s*69,27,96+s*69,53)
    }
  })
  stamp('folio',ink,(w,h)=>{
    frame(brass,w,h,6,2.8)
    type('Four Bars',128,45,42,167,ivory,'bold italic')
    for(const x of [29,227])star(x,32,8,gold)
  })
  stamp('chapter',ivory,(w,h)=>{
    frame(brass,w,h,8,1.4)
    type('III',64,30,19,59,ruby)
    for(const x of [35,93])star(x,24,3.9,brass)
    type('B',27,68,32,24,ruby)
    const text=['eneath the','clock lay a','note. No name,','no date. Just','four bars of the','ballad he heard','each night on','the last tram.']
    for(const [i,str]of text.entries())type(str,i<2?40:16,53+14*i,14,i<2?72:96,ink,'bold','left')
    star(64,166,3.6,brass)
    const fade=g.createLinearGradient(96,0,128,0)
    fade.addColorStop(0,'#642a1900');fade.addColorStop(1,'#642a1966')
    fill(fade,96,0,32,h)
  })
  stamp('lore',ivory,(w,h)=>{
    frame(brass,w,h,8,1.4)
    g.save();g.beginPath();g.rect(15,15,98,133);g.clip()
    fill(band(127,ink,navy,sky),15,15,98,133)
    for(let i=0;i<41;i++)disc(gold,18+rand()*92,17+rand()*48,.96)
    crescent(54,47,21)
    star(76,31,4,ivory)
    for(let j=0;j<14;j++){
      const x=15+7*j,y=61+rand()*29
      fill(ink,x,y,7,106-y)
      for(let i=0;i<4;i++)if(rand()<.59)fill(gold,x+3,y+4*i,2,2)
    }
    for(let i=0;i<17;i++){
      const x=40+rand()*9,y=107+2.24*i
      line(i%2?gold:brass,1.43,x,y,x+8+rand()*25,y)
    }
    fill(ink,15,99,98,16)
    for(const x of [10,89]){
      g.beginPath();g.arc(x,145,36,Math.PI,TAU)
      g.lineWidth=9;g.strokeStyle=ink;g.stroke()
    }
    fill(brass,15,102,98,1.8)
    fill(gold,46,85,47,15)
    for(let i=0;i<7;i++)fill(ink,48+6*i,87,4,7)
    line(gold,1.3,60,85,72,79,87,79)
    g.restore()
    type('River crossing',64,166,14,92,ink,'bold italic')
    const fade=g.createLinearGradient(0,0,30,0)
    fade.addColorStop(0,'#642a1966');fade.addColorStop(1,'#642a1900')
    fill(fade,0,0,30,h)
  })
}
