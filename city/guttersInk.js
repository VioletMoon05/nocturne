import * as THREE from 'three'
import { random, TAU, sin, cos } from './draft.js'
import { register, serviceInk } from './guttersService.js'

// Every small piece of street printing and cast iron shares this one plate.
// Coordinates are measured on the printed face, from its top left.
const n=1024,h=1664
export const sheetSize=[n,h]
const frames={
  ...register,
  owl:[0,0,1024,198],swift:[0,206,1024,198],
  water:[0,416,360,360],bill:[368,416,272,360],
  steam:[650,416,374,200],drain:[650,626,374,150],
  fan:[0,790,160,230],leaf:[166,790,166,230],
  stub:[340,790,174,89],ash:[340,900,174,47],
  news:[522,790,206,226],pool:[736,790,232,228],
  white:[978,790,38,38],
  line:[0,1028,252,252],works:[262,1028,252,252],well:[520,1031,502,227]
}
export function plate(id,x,y) {
  const [u,v,width,height]=frames[id]
  return [(u+1+x*(width-2))/n,1-(v+1+y*(height-2))/h]
}
export const faces=Object.fromEntries(Object.keys(frames).map(id=>
  [id,[[0,1],[1,1],[1,0],[0,0]].map(([x,y])=>plate(id,x,y))]))

export function inks() {
  if(typeof document==='undefined'||typeof Path2D==='undefined')return null
  const sheet=document.createElement('canvas')
  sheet.width=n;sheet.height=h
  const g=sheet.getContext('2d')
  const rand=random(711920)
  const night='#121321', coal='#151822', iron='#4d4a51', ember='#9b3d32'
  const buff='#eebf7a', brass='#b78651', cream='#f7dea1', wine='#602632'
  const at=(x,y,a,draw)=>{
    g.save()
    g.translate(x,y)
    g.rotate(a)
    draw()
    g.restore()
  }
  function frame(id,draw) {
    const [x,y,w,h]=frames[id]
    at(x,y,0,()=>{
      g.beginPath()
      g.rect(0,0,w,h)
      g.clip()
      draw()
    })
  }
  function gradient(x,y,u,v,...colors) {
    const wash=g.createLinearGradient(x,y,u,v)
    colors.forEach((c,k)=>wash.addColorStop(k/(colors.length-1),c))
    return wash
  }
  function box(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
  function disc(color,x,y,w,h=w) {
    g.fillStyle=color
    g.beginPath()
    g.ellipse(x,y,w,h,0,0,TAU)
    g.fill()
  }
  function shape(color,path,w) {
    const p=new Path2D(path)
    if(w){g.lineWidth=w;g.strokeStyle=color;g.stroke(p)}
    else{g.fillStyle=color;g.fill(p)}
  }
  function type(text,x,y,size,w,c,font='bold Arial') {
    g.font=font.replace(' ', ' '+size+'px ')
    g.textAlign='center'
    g.fillStyle=c
    g.fillText(text,x,y,w)
  }
  function rivet(x,y,r) {
    disc('#181825',x,y,r*1.35)
    disc(gradient(x-r,y-r,x+r,y+r,'#ffe3a4','#9b6a42','#372c32'),x,y,r)
    disc('#5c4141',x,y,r*.46)
    box('#201e28',x-r*.71,y-r*.143,r*1.42,r*.286)
  }
  function scratches(x,y,w,h,count,len) {
    for(let k=0;k<count;k++){
      const t=rand(),l=(.1+t*t)*len
      box(k%3?'#100f1966':'#edc88244',x+w*rand(),y+rand()*h,l,rand()*1.78+.38)
    }
  }

  // Two coats of enamel on old horizontal matchboard at the station.
  function handbill(coffee) {
    const dye=coffee?'#822e2b':'#1c5658'
    box(gradient(0,0,50,198,night,dye,dye,night),0,0,1024,198)
    for(const y of [9,17,179,187])box(brass,14,y,996,2)
    for(const x of [13,21,1001,1009])box(brass,x,9,2,178)
    if(coffee) {
      disc(coal,173,99,127,88)
      disc(buff,173,99,120,80)
      disc('#242639',173,99,112,74)
      // An owl with a pair of coffee beans for eyes above a steaming cup.
      shape(brass,'M103 42 Q147 43 173 69 Q207 40 243 42 L226 88 Q225 116 173 127 Q122 116 120 88 Z')
      for(const s of [-1,1]){
        const x=173+s*25
        disc(cream,x,82,24)
        at(x,82,.37*s,()=>{
          disc(coal,0,0,13,19)
          shape(brass,'M1 -15 C-6 -5 8 4 -2 15',2)
        })
        disc(cream,x+6,76,3)
      }
      shape(wine,'M166 100 L180 100 L173 115 Z')
      shape(cream,'M126 118 H211 Q209 152 174 156 Q136 155 126 118 Z')
      shape(cream,'M207 121 Q239 115 218 139 L202 144',6)
      box(cream,119,153,107,4)
      type('NIGHT OWL',550,132,99,450,night,'bold Georgia')
      type('NIGHT OWL',546,127,99,450,cream,'bold Georgia')
      type('COFFEE',888,120,63,180,cream)
      for(const y of [73,138])box(buff,797,y,178,3)
      type('F R E S H   A T   E V E R Y   S T O P',550,151,22,396,buff)
    }else{
      disc(wine,211,96,129,77)
      for(const y of [105,117,129])box(cream,49,y,156,3.2)
      shape(cream,'M75 88 L88 68 L119 84 L249 73 L307 36 L322 41 L295 84 Q353 94 343 107 L196 104 L99 97 Z')
      shape(brass,'M253 96 L157 154 L121 152 L190 96 Z')
      shape(cream,'M253 82 L170 38 L135 42 L187 82 Z')
      for(let i=0;i<9;i++)disc(coal,146+13*i,89,4)
      box(coal,317,90,13,4)
      type('SWIFT',555,144,131,340,night,'bold Georgia')
      type('SWIFT',550,139,131,340,cream,'bold Georgia')
      type('PARCELS',860,99,59,220,cream)
      type('B Y   A I R',860,143,34,189,buff)
      for(const y of [47,153])box(buff,753,y,213,3)
    }
    for(let j=0;j<5;j++) {
      const y=j*39.6
      box(j%2?'#693b312e':'#1c181e30',0,y,1024,39.6)
      for(let i=0;i<13;i++){
        const x=rand()*1024,b=y+rand()*35
        shape(i%2?'#e6b26b2d':'#27141e54','M'+x+' '+b+' q132 -7 157 -1 t198 -3',rand()*1.98+.52)
      }
      box('#171221',0,y,1024,2.1)
      box('#b1855a',0,y+2.1,1024,.7)
      for(const x of [31,993])rivet(x,y+18,4.6)
    }
    scratches(0,0,1024,198,1174,38)
    for(let i=0;i<462;i++) {
      const x=rand()*1024,y=Math.floor(rand()*5)*39.6+rand()*9-3
      box(i%2?'#34232b':'#815844',x,y,rand()*19,1+rand()*2)
    }
    for(const [x,y] of [[262,33],[717,149],[872,34],[88,165]]){
      for(let i=0;i<5;i++)disc(i%2?'#3a253284':'#b9774d61',x-2*i,y,31-6*i,7-i*1.36)
    }
  }
  frame('owl',()=>handbill(true))
  frame('swift',()=>handbill(false))

  // A municipal star cast into a ribbed iron cover. The two offsets of
  // each letter give a sunken face with a thin, worn lower lip.
  frame('water',()=>at(180,180,0,()=>{
    const blue=gradient(-121,-127,116,118,'#757280','#232335','#533e3c','#1d1f2c')
    const sheen=gradient(-137,-118,97,150,'#e0b782','#534453','#886451','#33313c')
    for(const [r,c] of [[179,'#0c0d1850'],[174,'#0d0d18bd'],[166,night],[160,sheen],[156,blue],[148,night],[143,sheen],[140,blue],[111,night],[107,sheen],[104,coal]])
      disc(c,0,0,r)
    for(let i=0;i<36;i++)at(0,0,i*TAU/36,()=>{
      shape(sheen,'M-7 101 L-3 53 L4 53 L7 101 Z')
      shape(blue,'M-6 99 L-2 53 L3 53 L5 99 Z')
      if(i%3===0)rivet(0,152,5.44)
    })
    disc(sheen,0,0,61)
    disc(coal,0,0,56)
    for(let i=0;i<8;i++)at(0,0,i*TAU/8,()=>{
      shape(brass,'M-7 16 L0 52 L7 16 L0 8 Z')
      shape(iron,'M0 49 L7 16 L0 9 Z')
    })
    disc('#725046',0,0,14)
    disc(coal,0,0,8)
    for(const side of [-1,1]){
      const name=side<0?'WATER  WORKS':'N O C T U R N E'
      for(let i=0;i<name.length;i++)at(0,0,-side*(i-(name.length-1)/2)*.159,()=>{
        const y=side*123+8
        type(name[i],1,y+1.4,20,17,'#b99470')
        type(name[i],0,y,20,17,night)
      })
      rivet(side*124,0,11)
    }
    g.beginPath();g.arc(0,0,161,0,TAU);g.clip()
    scratches(-161,-161,322,322,1090,8)
  }))

  // A programme of the Royale, with an opera glove and pressed orchid.
  frame('bill',()=>{
    box(gradient(51,15,183,301,cream,'#d5a468',cream),0,0,272,360)
    box(wine,9,9,254,342)
    box(gradient(0,0,0,358,night,'#2b3047',night),15,15,242,330)
    for(let j=0;j<28;j++)at(136,162,j*TAU/28,()=>shape('#da986e2d','M-3 0 L-9 110 L2 99 Z'))
    disc(buff,136,162,92)
    disc(night,136,162,88)
    disc('#a84631',136,162,82)
    disc('#d47b42',136,162,78)
    shape('#4f5144','M92 246 Q121 178 159 113 L161 117 Q146 171 96 250 Z')
    shape('#3e4031','M109 207 Q121 128 66 128 Q87 150 109 207 M134 183 Q196 173 200 144 Q168 147 134 183')
    shape(night,'M48 267 L79 202 L81 163 L91 163 L99 196 L122 173 L130 182 L113 219 L87 267 Z')
    shape(brass,'M73 209 L113 223 L106 234 L68 218 Z')
    for(let j=0;j<6;j++)at(160,113,j*TAU/6,()=>{
      shape(wine,'M0 8 C-45 -18 -29 -64 0 -45 Q39 -51 0 8 Z')
      shape('#d84537','M0 3 C-42 -23 -25 -52 0 -40 Q20 -44 0 3 Z')
      shape(cream,'M0 2 Q-14 -22 -11 -33',1.63)
    })
    disc(buff,160,113,14);disc(wine,160,113,7)
    type('THE ROYALE',136,48,26,203,cream,'bold Georgia')
    type('O R C H I D',136,295,35,213,cream,'bold Georgia')
    type('P R O G R A M M E',136,322,13,163,buff)
    scratches(0,0,272,360,250,4)
  })

  frame('steam',()=>{
    const steel=gradient(0,0,372,80,'#786054','#383944','#9f6a51','#5b4a45','#303243')
    shape(steel,'M0 20 L20 0 H354 L374 20 V180 L354 200 H20 L0 180 Z')
    g.clearRect(14,16,346,168)
    for(let i=-7;i<=7;i++){
      const x=187+21.92*i
      box(steel,x-4.7,15,9.4,171)
      box('#e3c082',x-4.7,15,1.8,171)
      box('#24232d',x+3,15,1.7,171)
    }
    box(night,9,95,356,14)
    box(steel,10,93,354,12)
    box('#e0aa6a',11,93,352,1.7)
    for(const y of [13,186]) {
      box('#d3af7d',14,y,346,1.8)
      for(const x of [15,88,280,359])rivet(x,y-2.2,6.1)
    }
    for(const x of [58,187,316])rivet(x,99,6.24)
    scratches(11,4,352,191,753,8)
  })
  frame('drain',()=>{
    const steel=gradient(0,0,348,132,'#604a43','#262636','#4b3e3e','#84624d','#302d3e')
    box('#0e0d16cc',0,0,374,150)
    box(steel,4,5,366,140)
    g.clearRect(13,16,348,118)
    for(let i=0;i<15;i++)at(31+i*22,75,0,()=>{
      shape('#a87e58','M-15 -61 L-4 -61 L11 0 L-4 61 L-15 61 L0 0 Z')
      shape(iron,'M-13 -61 L-5 -61 L9 0 L-5 61 L-13 61 L2 0 Z')
    })
    box('#5b4540',6,72,361,9)
    for(const y of [11,138]){
      box('#cd9c68',16,y,342,1.6)
      for(const x of [14,121,253,360])rivet(x,y,5.83)
    }
    g.globalCompositeOperation='source-atop'
    scratches(0,0,374,150,594,11)
  })

  frame('fan',()=>{
    const path='M77 157 Q62 131 35 115 L14 102 L20 92 L7 84 L3 58 L11 55 L12 34 L21 42 L25 28 L47 10 L65 15 L76 3 L82 44 L93 13 L117 23 L142 47 L136 56 L154 61 L142 102 L130 106 L132 117 L105 121 Z'
    shape(gradient(0,0,111,150,'#ffbd54','#b7632d','#542e2a'),path)
    for(let i=-6;i<=6;i++)shape('#fbe09999','M76 155 Q'+(84+i*4)+' 93 '+(83+i*11)+' '+(35+i*i*1.72),1.75)
    shape(brass,'M75 150 Q72 189 88 221',4)
  })
  frame('leaf',()=>{
    shape(gradient(0,0,129,74,'#9a4233','#df7840','#6f2925'),'M83 177 L38 156 L11 118 L34 116 L14 84 L7 56 L54 82 L50 54 L74 5 L88 38 L105 19 L104 79 L156 43 L134 96 L159 90 L140 132 Z')
    shape(brass,'M84 12 Q66 89 93 220',4)
    for(let i=0;i<3;i++)shape('#f8bf6999','M34 '+(66+i*28)+' l46 42 l53 -46',2)
  })
  frame('stub',()=>{
    box('#e9c796',1,3,172,82)
    box(wine,5,7,164,72)
    box('#e9c796',9,10,156,66)
    type('LARK',61,47,34,88,wine)
    type('TRANSFER',59,67,14,95,night)
    type('10¢',142,57,27,40,wine)
    for(let j=0;j<9;j++)disc(night,119,10+j*8,1.82)
    g.globalCompositeOperation='destination-out'
    for(const x of [0,174])disc(coal,x,44,13)
    disc(coal,61,16,7)
  })
  frame('ash',()=>{
    box(gradient(0,0,0,43,'#645145',cream,'#cb9468',night),2,5,164,37)
    box('#a96337bb',105,4,53,39)
    box(brass,99,4,5,38)
    box('#4d433d',4,5,19,37)
    scratches(3,6,25,37,63,7)
  })
  frame('news',()=>{
    shape('#ccac83','M3 32 L19 4 L197 7 L200 214 L159 201 L67 221 L12 202 Z')
    type('HERALD',102,55,39,154,night,'bold Georgia')
    box(night,22,64,161,3)
    for(let i=0;i<18;i++)for(let j=0;j<3;j++)box('#59433d',22+j*56,78+6.6*i,35+rand()*16,2.6)
    box(wine,24,75,102,66)
    disc(brass,69,105,29)
    shape(night,'M27 139 L57 98 L94 122 L107 94 L125 135 Z')
    box('#75564366',100,9,7,193)
  })
  frame('pool',()=>{
    const shade=g.createRadialGradient(116,114,2,116,114,114)
    shade.addColorStop(0,'#ffffffde')
    shade.addColorStop(.46,'#ffffff72')
    shade.addColorStop(1,'#ffffff00')
    box(shade,0,0,232,228)
  })
  frame('white',()=>box('#fff',0,0,38,38))
  // Two iron castings with different webs. The first carries the brass
  // conduit seal of the theatre district. The second has a perforated
  // checker and two open hand grips sitting deep in the casting.
  for(const id of ['line','works'])frame(id,()=>at(126,126,0,()=>{
    const steel=gradient(-98,-93,72,121,'#84685d','#3d383f','#504449','#393646','#75645c')
    const bright=gradient(-76,-117,82,83,'#f8c192','#59403b','#ad8c71','#64545b','#dfab74')
    const black='#10111d'
    for(const [r,c] of [[125,black],[121,bright],[118,steel],[107,night],[103,bright],[101,steel],[89,black],[86,steel]])disc(c,0,0,r)
    for(let i=0;i<8;i++)at(0,0,TAU*i/8,()=>{
      disc(black,0,113,6.39)
      rivet(0,112,4.1)
      shape(black,'M-6 92H6L9 98H-9Z')
    })
    if(id==='line'){
      for(let i=0;i<24;i++)at(0,0,TAU*i/24,()=>{
        shape(bright,'M-2 42L-5 78H5L2 42Z')
        shape('#252334','M-1 46L-3 78H4L1 46Z')
      })
      disc(black,0,0,44);disc(bright,0,0,39);disc(iron,0,0,36)
      for(let i=0;i<4;i++)at(0,0,TAU*i/4,()=>{
        shape('#cba071','M0 34 L-7 11 L0 4 L7 11 Z')
        shape('#473732','M0 32 L0 7 L5 12 Z')
      })
      rivet(0,0,6.1)
    } else {
      for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
        if(Math.hypot(i,j)>4.59||Math.abs(i)>=3&&Math.abs(j)<=1)continue
        at(i*17,j*17,.786,()=>{
          box('#181724',-6,-5,12,12)
          box('#977566',-5,-7,10,12)
          box('#51454a',-5,-5,10,10)
        })
      }
      for(const s of [-1,1])at(s*61,0,.0,()=>{
        box(bright,-9,-22,18,44)
        box(black,-8,-22,17,42)
      })
    }
    scratches(-83,-69,166,149,312,11)
  }))
  frame('well',()=>{
    box(gradient(0,0,27,211,'#06070f','#191321','#080b1b'),0,0,502,227)
    for(let i=0;i<639;i++){
      const u=rand()*502,v=rand()*227
      box(i%7?'#50312772':'#baa17a61',u,v,1+rand()*8,1+rand()*3)
    }
    for(let j=1;j<5;j++)box('#0c0a13',0,j*46,502,6)
  })
  serviceInk(g,{frame,at,gradient,disc,box,shape,rivet,type,scratches})
  const map=new THREE.CanvasTexture(sheet)
  map.name='Avenue • iron, paper and enamel'
  map.anisotropy=4
  map.colorSpace=THREE.SRGBColorSpace
  return map
}
