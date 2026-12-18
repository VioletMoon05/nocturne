import * as THREE from 'three'
import { cos, sin, TAU, random } from './draft.js'
import { gaslight, sheetHeight } from './southWharfNeon.js'
import { merchantPrint } from './southWharfCards.js'
import { shopCards } from './southWharfPosters.js'

const navy='#09172c',scarlet='#a82421',cream='#ffde9e',gold='#e59747',turquoise='#80f6ea'
const keycaps="ZXCVBNM,.!?ASDFGHJKL&:QWERTYUIOP/"
const copy=[
  ['SOUTH WHARF',navy,cream],['UNION','#0b1a28',cream],
  ['MARINE WORKS','#39101a',cream],['No. 3     •     60 TONS',navy,cream],
  ['EAST QUAY','#1f1823',gold],['DEEP SEA',navy,turquoise],
  ['DIVING APPARATUS','#092932',cream],['PALACE','#330f1e',cream],
  ['DIVER BELOW',scarlet,cream],['CLEAR THE LOAD',scarlet,cream],
  ['DRY DOCK','#16212b',cream],['NAVAL STORES',navy,cream],
  ['MARKET',navy,cream],['MARINE SALVAGE',navy,cream],
  ['RECEIVING','#241422',cream],['NIGHT MAIL','#291a26',cream]
]
export function printUV(i){
  const card=i>=28,poster=i>=16,w=card?256:poster?512:1024
  const h=card?320:i>=20?256:poster?512:128
  const x=card?(i-28)*256:poster?i%4*512:i%2*1024
  const y=card?0:i>=24?320:704+(i>=20?1536:poster?1024:(i>>1)*128)
  const u=(x+2)/2048,v=(x+w-2)/2048,a=1-(y+h-2)/sheetHeight,b=1-(y+2)/sheetHeight
  return [[u,a],[v,a],[v,b],[u,b]]
}
export function keyUV(index,c,s){
  return [(index*62+31+29*c)/2048,(96+29*s)/sheetHeight]
}
export function cardUV(index){
  const u=(index*256+2)/2048,v=(index*256+254)/2048
  return [[u,2/sheetHeight],[v,2/sheetHeight],[v,62/sheetHeight],[u,62/sheetHeight]]
}

// Letterpress stock for the three corners of the wharf. The emblems
// below repeat the shapes of the castings hanging over the street.
export function marinePrint(){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=2048;c.height=sheetHeight
  const g=c.getContext('2d'),rng=random(33827)
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
  const disc=(x,y,r,color)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=color;g.fill()}
  const path=(s,col)=>{g.fillStyle=col;g.fill(new Path2D(s))}
  const line=(x,y,u,v,w,col)=>{
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=col;g.stroke()
  }
  const text=(word,x,y,size,col,max,serif=false,kern=0)=>{
    g.font=serif?'bold '+size+'px Georgia,serif':'bold '+size+'px "Trebuchet MS",sans-serif'
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=col
    g.letterSpacing=kern+'px';g.fillText(word,x+kern*.5,y,max)
  }
  function tile(x,y,w,h,bg,draw){
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
    rect(0,0,w,h,bg)
    draw();g.restore()
  }
  const tools={tile,disc,text,rect,line,path}
  shopCards(g,tools)
  g.translate(0,320)
  merchantPrint(g,tools)
  g.translate(0,256)
  gaslight(g)
  g.translate(0,128)
  copy.forEach(([word,bg,col],i)=>tile((i%2)*1024,(i>>1)*128,1024,128,bg,()=>{
    const roman=[0,1,3,4,5,7,11,12,13,14].includes(i),w=912
    const track=i===1?67:i===12||i===7?51:12
    text(word,512,72,109,'#100c1c',w,roman,track)
    text(word,512,69,109,col,w,roman,track)
    for(const x of [28,996]){
      disc(x,64,10,'#1a0f16');disc(x,63,8,gold);line(x-5,58,x+4,68,3,'#452b29')
    }
  }))
  function border(label,slogan){
    rect(0,0,512,81,navy);rect(0,426,512,89,navy)
    text(label,256,54,53,cream,439,true,4.1)
    text(slogan,256,466,33,gold,425,false,3.9)
    g.lineWidth=3;g.strokeStyle=gold;g.strokeRect(11,11,490,490)
    g.lineWidth=1.3;g.strokeStyle=cream;g.strokeRect(18,18,476,476)
    for(const y of [80,426])line(18,y,493,y,2,gold)
  }
  tile(0,1024,512,512,'#10435a',()=>{
    for(let i=0;i<19;i++){
      line(i*28,0,i*28,512,.9,'#98cccc73')
      line(0,i*28,512,i*28,.9,'#98cccc73')
    }
    g.save();g.translate(256,254)
    g.lineWidth=2;g.strokeStyle=turquoise
    for(const r of [47,158]){g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()}
    for(let i=0;i<4;i++){
      g.rotate(TAU/4)
      path('M -25 -18 Q -32 -136 52 -145 Q 148 -141 119 -84 Q 83 -30 18 -15 Z',cream)
      path('M -15 -27 Q -29 -122 50 -139 Q 115 -137 114 -113 Q 43 -117 16 -28 Z',gold)
      for(let j=0;j<15;j++)line(-3+j*4.2,-92-j*2.9,4+j*4.9,-50-j*4.3,1.6,'#733f2c95')
    }
    for(const [r,col] of [[35,navy],[31,cream],[21,gold],[12,navy]])disc(0,0,r,col)
    g.restore()
    for(const x of [69,443])line(x,103,x,395,2,cream)
    border('ENGINE ROOM','CAST IN BRONZE')
  })
  tile(512,1024,512,512,'#0f465a',()=>{
    for(let i=0;i<8;i++)path('M 230 70 L '+(i*60-120)+' 440 L '+(i*79-93)+' 440 Z','#70c6ce35')
    for(let i=0;i<49;i++)disc(34+rng()*444,88+rng()*334,.5+rng()*5,'#85e4eb94')
    disc(273,251,134,navy);disc(263,243,127,'#aa4d29');disc(252,236,119,gold)
    rect(133,317,244,57,'#9b502f');rect(121,328,268,19,cream)
    path('M 47 429 Q 85 370 167 367 H356 Q 461 386 475 429 Z',navy)
    for(const x of [126,377]){
      rect(x-13,201,34,86,navy);rect(x-8,209,21,69,gold)
      for(let i=0;i<4;i++)line(x-8,223+i*13,x+13,223+i*13,4,'#823c24')
    }
    for(const [r,col] of [[88,navy],[82,cream],[69,'#bb5a2d'],[60,'#073352']])disc(243,242,r,col)
    for(let i=0;i<12;i++)disc(243+75*cos(i*TAU/12),242+75*sin(i*TAU/12),4,navy)
    for(let i=-2;i<=2;i++){
      const r=Math.sqrt(61*61-i*i*400)
      line(243-r,242+i*20,243+r,242+i*20,5,gold)
      line(243+i*20,242-r,243+i*20,242+r,5,gold)
    }
    border('DEEP SEA','MONTROSE SALVAGE')
  })
  tile(1024,1024,512,512,'#e7a161',()=>{
    disc(118,212,126,cream)
    for(let k=0;k<7;k++){
      const y=289+k*21
      for(let j=0;j<6;j++)disc(j*122-k%2*62,y,71,k%2?'#347584':'#214c66')
    }
    g.save();g.translate(252,339);g.rotate(.112)
    for(let i=-1;i<=1;i++){
      const x=i*106,h=i?187:234
      line(x,8,x,-h-17,5,navy)
      for(let j=0;j<3;j++){
        const y=-h+j*(h-26)/3
        g.save();g.translate(x,y);g.scale(.908+j*.101,(h-26)*.0065)
        path('M -53 4 Q -31 32 -55 58 L 41 49 Q 66 31 43 0 Z',navy)
        path('M -49 5 Q -32 31 -49 55 L 38 45 Q 57 32 41 4 Z',i===1?'#fff4d9':'#ffdfaa')
        g.restore()
      }
    }
    path('M -164 -28 H 205 L135 27 H-143 Z',navy)
    path('M -149 -7 H161 L134 19 H-142Z',scarlet)
    g.restore()
    border('SOUTH WHARF','BY SAIL AND STEAM')
  })
  tile(1536,1024,512,512,'#9d3432',()=>{
    for(let i=0;i<15;i++)line(20,103+i*22,492,103+i*22,4,'#6c2426')
    for(const [r,col] of [[160,navy],[152,gold],[147,navy]])disc(256,252,r,col)
    path('M238 152H274V295Q322 294 345 258L322 245L377 215L372 278L360 267Q338 331 256 376Q173 331 152 267L140 278L135 215L190 245L167 258Q192 295 238 295Z',cream)
    rect(183,188,146,19,cream)
    disc(256,151,26,cream);disc(256,151,15,navy)
    border('MARINE WORKS','EAST QUAY')
  })
  // A proof pulled at the Herald, the record paper and two green-grocers'
  // enamel plates. Use a separate seed so its print is stable across visits.
  tile(0,1536,512,256,'#ffe0aa',()=>{
    const paper=random(548)
    text('THE HERALD',256,43,73,navy,472,true,2.36)
    line(24,80,488,80,4,navy)
    text('EVENING  EDITION     •     TWO  CENTS',256,99,20,scarlet,464,false,2.04)
    line(24,117,488,117,2,navy)
    text('NORTH STAR ARRIVES',256,140,37,navy,467,true,1.24)
    for(let col=0;col<5;col++)for(let row=0;row<11;row++){
      rect(24+col*94,163+row*8,paper()>.875?41+paper()*38:85,4,'#4d3431')
    }
  })
  tile(512,1536,512,256,'#551725',()=>{
    for(let k=-8;k<=8;k++)line(256,147,256+66*k,0,3,'#cc5a39')
    text('HEARTBEAT',256,99,76,cream,444,true,3.14)
    text('78  R.P.M.',256,177,38,cream,427,false,4.32)
    text('ELECTRICAL   RECORDING',256,218,22,gold,462,false,2.82)
    for(const d of [11,19]){g.lineWidth=d===11?4:2;g.strokeStyle=gold;g.strokeRect(d,d,512-d*2,256-d*2)}
  })
  for(const i of [0,1])tile(1024+i*512,1536,512,256,i?'#254232':'#393127',()=>{
    text('MERCER      •      RIVERSIDE',256,51,24,cream,459,true,3.037)
    for(const y of [74,179])line(32,y,480,y,2,gold)
    text(i?'FLOWERS':'FRESH FRUIT',256,132,79,cream,446,true,3.14)
    text(i?'BOUQUETS   ARRANGED':'ARRIVING    DAILY',256,208,28,gold,437,false,3.54)
    for(const d of [10,18]){g.lineWidth=d===10?4:2;g.strokeStyle=gold;g.strokeRect(d,d,512-d*2,256-d*2)}
  })
  rect(0,1792,2048,64,'#efc389')
  for(let k=0;k<keycaps.length;k++)text(keycaps[k],31+62*k,1826,41,'#151224',41,true)
  const cards=['Oranges','Pippins','Limes','Lemons','Asters','Daisies','Cosmos','Marigolds']
  cards.forEach((word,i)=>tile(256*i,1856,256,64,'#231d1f',()=>{
    g.strokeStyle='#cda56e';g.lineWidth=2;g.strokeRect(7,7,242,50)
    g.textAlign='center';g.textBaseline='middle';g.font='italic 44px Georgia,serif'
    g.fillStyle='#ffe9bc';g.fillText(word,128,34,211)
  }))
  for(let i=0;i<29561;i++)rect(c.width*rng(),c.height*rng(),.6+rng()*3,1.355,rng()>.43?'#fee6a320':'#2a060927')
  const map=new THREE.CanvasTexture(c)
  map.name='South Wharf • signwriter and prints'
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return map
}
