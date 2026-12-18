import * as THREE from 'three'

// One small sheet shared by the carts and courier. The gutters hold the colour of
// each plate so the edges stay clean as the print reduces into the distance.
const width=1024,height=1024
const plates={
  coffee:[4,4,620,220],moon:[24,24,184,180],pretzels:[632,4,388,95],price:[632,107,184,117],dial:[824,107,117,117],
  florist:[4,232,620,174],roses:[632,232,188,122],violets:[828,232,188,122],
  lark:[4,414,400,142],ferry:[412,414,204,142],opera:[624,414,189,142],ticket:[821,414,195,142],
  crate:[4,564,402,200],parcel:[414,564,275,141],cocoa:[697,564,306,141],
  run:[4,772,356,152],disc:[368,772,246,246],note:[622,772,396,190],
  set:[4,932,356,86],stamp:[622,970,396,48]
}
export function plate(name) {
  const [x,y,w,h]=plates[name]
  const a=(x+2)/width,b=(x+w-2)/width,u=1-(y+h-2)/height,v=1-(y+2)/height
  return [[a,u],[b,u],[b,v],[a,v]]
}

export function makeLabels() {
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  const g=canvas.getContext('2d',{alpha:false})
  const paper='#ffdfa0',lace='#fff1cf',navy='#16192b',brass='#c17f41',red='#a22a35'
  const metal='#73352e',blue='#30616e',green='#153433',gold='#ffc267'
  const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const border=(c,a,x,y,w,h)=>{g.strokeStyle=c;g.lineWidth=a;g.strokeRect(x,y,w,h)}
  const path=(c,p)=>{g.fillStyle=c;g.fill(new Path2D(p))}
  const line=(c,w,p)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(p))}
  function disc(c,x,y,r){
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
  }
  function type(s,x,y,w,pt,c,face='bold',font='Georgia,serif'){
    g.save()
    g.font=face+' '+pt+'px '+font
    g.translate(x,y);g.textAlign='center';g.fillStyle=c
    g.scale(w/g.measureText(s).width,1)
    g.fillText(s,0,0)
    g.restore()
  }
  const block=(s,x,y,w,pt,c)=>type(s,x,y,w,pt,c,'bold','Arial,sans-serif')
  function sign(name,c,draw){
    const [x,y,w,h]=plates[name]
    g.save();g.translate(x,y);g.beginPath();g.rect(-3,-3,w+6,h+6);g.clip()
    fill(c,-3,-3,w+6,h+6)
    draw(w,h)
    g.restore()
  }
  sign('coffee','#51162b',()=>{
    border(brass,3,9,9,602,202)
    border(brass,1,16,16,588,188)
    for(let i=0;i<3;i++)fill(gold,385-i*7,33+i*8,73+i*14,2)
    disc(gold,111,110,78)
    disc('#51162b',130,94,66)
    path(lace,'M69 113 L165 113 Q161 153 132 157 L103 157 Q73 153 69 113')
    line(lace,7,'M158 118 C197 108 179 145 150 143 M70 161 Q118 171 164 161')
    for(let i=0;i<2;i++){
      g.save();g.translate(i*21,-i*5)
      path(paper,'M107 105 C80 90 126 73 101 55 C134 72 97 92 107 105')
      g.restore()
    }
    type('Half Moon',396,119,375,87,lace,'italic bold')
    block('C O F F E E',396,175,288,44,gold)
    for(const x of [205,551])for(let i=0;i<3;i++)fill(brass,x,150+7*i,37,2)
  })
  sign('pretzels','#4a1521',()=>{
    border(brass,3,6,6,376,83)
    type('HOT PRETZELS',194,68,346,59,lace)
  })
  sign('price',paper,()=>{
    border(metal,3,6,6,172,105)
    type('5¢',92,85,123,92,red,'bold italic')
  })
  sign('dial',paper,()=>{
    for(let i=-6;i<=6;i++){
      g.save();g.translate(58,58);g.rotate(.368*i)
      fill(navy,-1.5,-49,3,i%2===0?11:6);g.restore()
    }
    disc(navy,58,58,6)
    path(red,'M53 60 L83 31 L61 64')
    block('STEAM',58,86,39,11,navy)
  })
  sign('florist',green,()=>{
    border(brass,2,12,10,596,154)
    type('Violette',310,104,358,112,lace,'italic bold')
    block('F L O W E R S',310,144,214,23,gold)
    for(const s of [-1,1]){
      g.save();g.translate(310,0);g.scale(s,1)
      line('#659875',4,'M179 118 Q255 124 236 47')
      path('#659875','M218 107 Q220 77 192 86 Q193 106 218 107 M235 95 Q266 96 267 69 Q246 68 235 95')
      for(let i=0;i<5;i++)disc('#d48089',236+16*Math.cos(i*1.257),49+13*Math.sin(i*1.257),11)
      disc(gold,236,49,8);g.restore()
    }
  })
  for(const [key,name,price] of [['roses','Roses','15¢'],['violets','Violets','10¢']]){
    sign(key,'#ffe7bf',()=>{
      border(metal,2,7,7,174,108)
      type(name,94,52,134,46,green,'italic bold')
      type(price,94,98,90,47,red)
    })
  }
  sign('lark','#142134',()=>{
    border(gold,3,8,8,384,126)
    path(gold,'M200 12 L207 24 L200 41 L193 24 M146 17 L189 22 L192 29 L160 25 M254 17 L211 22 L208 29 L240 25')
    type('THE LARK',208,93,328,67,paper)
    block('E L E V A T E D    L I N E',201,120,206,19,gold)
  })
  sign('ferry',blue,()=>{
    disc(paper,102,54,41)
    path(navy,'M20 71 L187 63 L153 92 L47 92 M62 53 L152 53 L155 67 L60 70 M93 32 L118 32 L120 60 L91 60')
    block('RIVERGATE',102,126,166,29,paper)
  })
  sign('opera',red,()=>{
    border(lace,3,7,7,175,128)
    type('Opal',94,78,132,66,lace,'italic bold')
    block('R O O M',94,114,90,19,paper)
  })
  sign('ticket','#edd392',()=>{
    fill(red,0,0,195,22)
    block('CLAIM CHECK',98,49,170,22,metal)
    type('10478',98,107,156,63,navy)
    fill(red,0,120,195,5)
  })
  sign('crate','#9f6542',()=>{
    border('#4c302c',5,9,9,384,182)
    type('LARKSPUR',201,82,331,74,'#342324')
    block('EXPRESS',201,132,244,39,'#342324')
    block('P E R I S H A B L E',201,171,213,23,'#342324')
  })
  sign('parcel','#d2ad79',()=>{
    border(red,6,11,10,253,121)
    block('FRAGILE',137,89,216,57,red)
  })
  sign('cocoa',navy,()=>{
    border(gold,4,9,9,288,123)
    type('Cocoa',153,91,252,89,paper,'italic bold')
  })
  sign('run','#961f28',()=>{
    border(paper,3,9,8,338,136)
    for(const x of [53,249])for(let i=0;i<3;i++)fill(gold,x,26+i*7,54,2)
    path(gold,'M178 13 L183 25 L208 22 L193 35 L197 44 L178 37 L159 44 L163 35 L148 22 L173 25')
    type('Long Play',178,98,295,70,lace,'italic bold')
    block('D E L I V E R Y',178,129,190,22,gold)
  })
  sign('disc','#28263a',()=>{
    for(const k of [5,11])border(brass,2,k,k,246-2*k,246-2*k)
    type('OPAL ROOM',123,43,208,33,lace)
    block('T H E   L A S T   S E T',123,66,180,17,gold)
    for(const [r,c] of [[77,gold],[74,'#120e1e'],[61,'#211c2d'],[52,'#100d1a'],[26,red],[6,paper],[3,navy]])disc(c,123,152,r)
    for(let i=0;i<12;i++)line('#574454',1,'M'+(56+i*2)+' 136 Q'+(64+i*2)+' '+(96+i*2)+' 118 '+(85+i*2))
    block('78',123,145,24,11,paper)
    block('SIDE  A',123,167,33,8,paper)
  })
  sign('note','#ffe3b3',()=>{
    border('#925343',2,8,7,380,176)
    // Split the masthead around the spring clip.
    block('STARDUST',90,35,127,21,metal)
    block('R A D I O',305,35,115,21,metal)
    for(const y of [46,112,165])fill('#bc8c76',17,y,362,1.5)
    type('For the six o’clock',193,100,332,49,navy,'italic bold')
    type('broadcast',141,151,198,49,navy,'italic bold')
    g.save();g.translate(312,141);g.rotate(-.19)
    border(red,3,-53,-18,106,35)
    block('RUSH',0,10,91,29,red);g.restore()
  })
  sign('set','#162534',()=>{
    border(gold,2,6,6,344,74)
    type('The Opal Room',178,46,301,40,paper,'italic bold')
    block('TONIGHT   •   11  P.M.',201,70,187,17,gold)
  })
  sign('stamp','#d7a173',()=>{
    border(red,3,5,4,386,40)
    block('T E S T   P R E S S I N G',198,36,347,32,red)
  })
  const tex=new THREE.CanvasTexture(canvas)
  tex.anisotropy=4
  tex.colorSpace=THREE.SRGBColorSpace
  return tex
}
