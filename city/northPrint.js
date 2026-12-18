import * as THREE from 'three'
import { random, TAU, sin, cos } from './draft.js'

// Screened enamels at street level and the satin travel panels in the
// overhead galleries. Six miniatures share the type plate. Deliberately
// register the ink grain in paper space so it holds still during a pan.
const names=[
  'WESTERN WIRE','TELEGRAMS','CABLES','AIR MAIL',
  'NORTH QUAY','GRAND CENTRAL','PARCEL EXPRESS','NIGHT MAIL',
  'RECEIVING','DISPATCH','TICKETS','FIRST CLASS',
  'ORCHIDS','PALM COURT','ALL NIGHT','LUGGAGE'
]
const cells=Object.fromEntries(names.map((name,i)=>[name,[(i%4)*512,(i>>2)*120,512,120]]))
for(const [i,key] of ['iota','desert','wired','lily','cargo','tusks'].entries())
  cells[key]=[4+340*i,488,338,532]
for(const [i,key] of ['tariff','menu','ticket','stamp'].entries())
  cells[key]=[i*512,1024,512,512]

export function enamel(d,id,x,y,z,w,h,c=0xffffff) {
  const [u,v,a,b]=cells[id],l=(u+2)/2048,r=(u+a-2)/2048,t=1-(v+2)/1536,f=1-(v+b-2)/1536
  d.panel(x,y,z,w,h,c,'northInk',[[l,f],[r,f],[r,t],[l,t]])
}

export function plate(ink) {
  if(typeof document==='undefined')return ink(0xffffff,{})
  const sheet=document.createElement('canvas')
  sheet.width=2048; sheet.height=1536
  const g=sheet.getContext('2d'),rnd=random(5913)
  const cream='#fff2b8',amber='#efa951',slate='#101b2c',gold='#ffe087',vermilion='#c94429',mint='#6ae1ca'
  const crop=(id,draw)=>{
    const [x,y,w,h]=cells[id]
    g.save()
    g.translate(x,y)
    g.beginPath()
    g.rect(0,0,w,h)
    g.clip()
    draw(w,h)
    g.restore()
  }
  const type=(text,x,y,size,width,color=cream,face='serif',spacing=.092)=>{
    g.save()
    g.font=(face==='serif'?'600 ':'700 ')+size+'px '+(face==='serif'?'Georgia,serif':'"Trebuchet MS",sans-serif')
    g.textBaseline='middle'
    g.fillStyle=color
    const advances=[...text].map(l=>g.measureText(l).width)
    const full=advances.reduce((a,b)=>a+b,0)+spacing*size*(advances.length-1)
    g.translate(x,y)
    g.scale(Math.min(width/full,1.17),1)
    let mark=-full*.5
    for(let k=0;k<advances.length;k++){
      g.fillText(text[k],mark,0)
      mark+=advances[k]+spacing*size
    }
    g.restore()
  }
  const line=(color,size,...p)=>{
    g.beginPath()
    g.moveTo(p[0],p[1])
    for(let k=2;k<p.length;k+=2)g.lineTo(p[k],p[k+1])
    if(size>0){g.lineWidth=size;g.strokeStyle=color;g.stroke()}
    else {g.closePath();g.fillStyle=color;g.fill()}
  }
  const disc=(x,y,r,col,weight=0)=>{
    g.beginPath()
    g.arc(x,y,r,0,TAU)
    if(weight>0){g.strokeStyle=col;g.lineWidth=weight;g.stroke()}
    else {g.fillStyle=col;g.fill()}
  }
  function column(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
  function sun(x,y,r,col){
    for(let k=0;k<40;k++){
      const a=k*TAU/40
      line(col+'60',0,x,y,x+320*cos(a),y+320*sin(a),x+320*cos(a+.053),y+320*sin(a+.053))
    }
    disc(x,y,r,col)
  }
  function border(start,end) {
    const shade=g.createLinearGradient(0,53,0,463)
    shade.addColorStop(0,start)
    shade.addColorStop(1,end)
    column(0,0,338,532,shade)
  }
  function mast(x,y,k,w) {
    for(const j of [-1,1])line(slate,5*k,x+8*j*k,y,x+31*j*k,y+245*k)
    for(let n=0;n<10;n++){
      const u=8+n*2.2
      line(slate,2*k,x-u*k,y+n*24*k,x+(u+2.2)*k,y+(n+1)*24*k,x-(u+2.2)*k,y+(n+1)*24*k)
    }
    for(let n=0;n<3;n++){
      const v=y+n*21*k
      line(slate,6*k,x-w*k,v,x+w*k,v)
      for(let j=-2;j<=2;j++)disc(x+j*w*.44*k,v-4*k,4*k,gold)
    }
  }
  for(const [i,id] of names.entries())crop(id,()=>type(id,256,64,98,483,cream,[0,4,5,13].includes(i)?'serif':'sans',.134))
  const posters=[
    ['iota','AIR MAIL','OVERNIGHT • 5¢',()=>{
      border('#16455c','#96ebda')
      sun(218,212,105,cream)
      for(let n=0;n<33;n++){
        const y=263+rnd()*129
        column(n*12,y,7+rnd()*21,320,slate)
      }
      for(let n=0;n<4;n++)line(cream,2,7,338+n*16,317,138+n*19)
      g.save()
      g.translate(164,253)
      g.rotate(-.571)
      column(-117,-58,243,121,cream)
      line(amber,0,-117,63,7,-6,126,63)
      line(vermilion,6,-117,-55,5,19,126,-55)
      for(let n=0;n<7;n++)column(-104+34*n,46,18,7,vermilion)
      g.restore()
    }],
    ['desert','CARAVAN','THE SUN ROUTE',()=>{
      border('#d84627','#efa541')
      sun(123,219,89,cream)
      line('#8a3e31',0,-11,347,152,236,241,301,302,244,381,305,385,464,-22,457)
      line('#803c30',0,28,351,63,136,94,352)
      line(amber,0,70,348,63,136,98,352)
      for(let j=0;j<2;j++){
        const x=237+79*j,y=267-81*j
        line(slate,0,x-18,482,x-9,y,x+4,y,x+12,482)
        for(let i=0;i<10;i++){
          const a=i*TAU/10
          line(slate,0,x,y,x+32*cos(a),y+32*sin(a)-17,x+78*cos(a),y+45*sin(a)+8,x+31*cos(a),y+24*sin(a))
        }
      }
      line(slate,0,-12,311,329,383,359,476,-13,458)
    }],
    ['wired','CABLE','VIA NORTH QUAY',()=>{
      border('#20344e','#cc543d')
      sun(241,206,103,amber)
      for(let n=0;n<3;n++)line(slate,2,0,154+n*24,115,206+n*22,276,301+n*7,345,303+n*7)
      mast(111,203,1.27,61)
      mast(276,302,.53,49)
      line(gold,0,189,63,74,233,145,212,83,338,224,161,154,181,200,62)
    }],
    ['lily','ORCHIDS','WINTER GARDEN',()=>{
      border('#101e34','#148278')
      disc(165,257,145,amber,3)
      disc(165,257,135,amber,1)
      line(mint,8,158,203,114,397,80,463)
      for(let n=0;n<8;n++){
        const a=n*TAU/8+.54,x=165,y=235
        g.save();g.translate(x,y);g.rotate(a)
        line(n%2?cream:'#eb8e73',0,0,0,19,-47,11,-105,-18,-131,-35,-82,-26,-37)
        line(vermilion,2,0,0,-10,-60,-18,-121)
        g.restore()
      }
      disc(165,235,26,gold)
      for(let i=0;i<14;i++)disc(165+22*cos(i),234+20*sin(i),3,slate)
      for(let i=0;i<5;i++)line('#0f4138',0,110,419,163+41*i,302+17*i,147+49*i,372+13*i)
    }],
    ['cargo','EXPRESS','MIDNIGHT FREIGHT',()=>{
      border('#222141','#ba4840')
      sun(203,221,121,amber)
      for(let j=0;j<4;j++){
        const y=314+j*47
        line(slate,17,3,y,367,y-123)
        line(cream,3,3,y-10,349,y-133)
      }
      disc(246,213,64,slate)
      column(195,199,97,97,slate)
      for(let i=0;i<10;i++)line(cream,2,197+i*10,216,178+i*14,294)
      disc(245,177,17,cream)
      disc(245,177,24,vermilion,4)
      column(229,115,29,33,slate)
      for(let i=0;i<9;i++)disc(242-30*i,116-i*i*.46,11+i*3,cream)
    }],
    ['tusks','BOMBAY','CARAVAN LINE',()=>{
      border('#8d2132','#f08633')
      sun(173,237,118,amber)
      for(const j of [-1,1]){
        line(slate,0,166,244,166+j*71,151,166+j*139,203,166+j*119,302,166+j*80,333,166,289)
        line(cream,0,166+j*32,256,166+j*71,359,166+j*82,281,166+j*68,310,166+j*51,245)
        disc(166+j*31,244,5,gold)
      }
      line(slate,25,166,271,179,347,132,401,76,358,107,343)
      line(cream,0,166,134,183,191,166,228,149,191)
      disc(166,190,10,vermilion)
    }]
  ]
  for(const [id,name,sub,draw] of posters)crop(id,(w,h)=>{
    draw()
    column(0,0,w,79,slate);column(0,425,w,107,slate)
    type(name,169,51,46,287,cream,'serif')
    type(sub,169,456,25,271,cream,'sans')
    type('NORTH  QUAY',169,498,14,156,amber,'sans',.31)
    for(let i=0;i<2;i++){
      g.lineWidth=i?1:4;g.strokeStyle=i?amber:cream
      const o=8+i*7;g.strokeRect(o,o,w-2*o,h-2*o)
    }
    line(amber,2,31,483,308,483)
    for(let n=0;n<1700;n++)column(5+rnd()*(w-10),5+rnd()*(h-10),rnd()*2,1.5,rnd()<.59?'#30213345':'#ffe7863d')
  })
  const cards=[
    ['tariff','WESTERN WIRE','FIRST TEN WORDS',[
      ['LOCAL MESSAGE','25¢'],['NIGHT LETTER','35¢'],['REGIONAL','55¢'],['OVERSEAS','$1.25'],['BY AIR','95¢']
    ],'#b87138','#111825'],
    ['menu','PALM COURT','AFTER MIDNIGHT',[
      ['JASMINE TEA','20¢'],['ORANGE BLOSSOM','35¢'],['PEACH SUNDAE','40¢'],['LIME SODA','15¢'],['THE FLAMINGO','65¢']
    ],'#cb5559','#152e34'],
    ['ticket','CARAVAN','THROUGH LUGGAGE',[
      ['MORNING STAR','06.25'],['SILK ROAD','09.15'],['ROYAL PALM','16.20'],['MIDNIGHT','23.50'],['NIGHT MAIL','00.30']
    ],'#ca8d41','#301329'],
  ]
  for(const [key,title,heading,entries,trim,bg]of cards)crop(key,()=>{
    column(0,0,512,512,bg)
    for(const n of [13,21,30]){g.strokeStyle=n===21?trim:amber;g.lineWidth=n===21?5:1.5;g.strokeRect(n,n,512-n*2,512-n*2)}
    for(const j of [0,1])for(const k of [0,1]){
      const x=31+j*450,y=31+k*450
      disc(x,y,12,trim);disc(x,y,5,cream)
    }
    type(title,256,89,48,404,cream,'serif')
    type(heading,256,142,21,357,amber,'sans',.17)
    for(const [i,[what,value]]of entries.entries()){
      const y=196+i*48
      type(what,194,y,25,269,cream,'sans',.102)
      type(value,397,y,26,84,cream,'serif')
      line(trim,1,58,y+23,454,y+23)
    }
    type('NORTH QUAY   •   NOCTURNE',256,449,16,388,amber,'sans',.212)
    for(let i=0;i<3000;i++)column(6+rnd()*500,6+rnd()*500,.8+rnd(),1.6,rnd()>.5?'#d7c68244':'#20112363')
  })
  crop('stamp',()=>{
    column(0,0,512,512,'#eac187')
    for(let i=0;i<26;i++)for(const x of [0,501]){
      column(x,i*20,11,10,slate);column(i*20,x,10,11,slate)
    }
    column(19,19,474,474,'#7b252b')
    type('AIR POST',256,71,53,428,cream,'serif')
    disc(256,245,126,cream,7)
    disc(256,245,114,amber,2)
    for(let i=0;i<4;i++){
      line(cream,5,45,181+i*21,126,213+i*19)
      line(cream,5,467,181+i*21,386,213+i*19)
    }
    line(cream,0,271,149,189,261,247,248,219,336,318,209,254,226)
    type('5¢',256,425,73,186,cream,'serif')
    for(const j of [-1,1])disc(256+j*151,422,8,cream)
  })
  const map=new THREE.CanvasTexture(sheet)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return ink(0xffffff,{map,vertexColors:true,alphaTest:.34,emissive:1.18,lit:.21})
}
