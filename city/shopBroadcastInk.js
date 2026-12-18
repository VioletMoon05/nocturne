import { TAU, sin, cos, random } from './draft.js'

// Three strips at the foot of the glazier's print. The round faces use
// the same stock as the rectangular leaves, clipped to their own rims.
export const radioPlates={
  world:[0,1280,320,320], sideA:[320,1280,320,320], sleeve:[640,1280,320,320], reed:[960,1280,64,320],
  dial:[0,1600,400,128], meter:[400,1600,208,128], quartet:[608,1600,416,128],
  cloth:[0,1728,192,192], cue:[192,1728,224,192],
  atlas:[416,1728,288,96], stardust:[416,1824,288,96],
  relay:[704,1728,320,96], air:[704,1824,320,96]
}

export function broadcastInk(g,{stamp,fill,line,disc,frame,band}){
  const rng=random(634719)
  const ink='#121424',navy='#0c2640',claret='#70172d',carmine='#c73d39',paper='#ffebc8',gold='#ffbb61'
  const type=(word,x,y,size,max,c=paper,font='bold',family='Georgia,serif')=>{
    g.font=font+' '+size+'px '+family
    g.textAlign='center'
    g.fillStyle=c
    g.fillText(word,x,y,max)
  }
  const caps=(word,x,y,size,max,c)=>type(word,x,y,size,max,c,'bold','Arial,sans-serif')
  const path=(col,data,stroke=0)=>{
    const p=new Path2D(data)
    if(stroke){g.strokeStyle=col;g.lineWidth=stroke;g.stroke(p)}
    else {g.fillStyle=col;g.fill(p)}
  }
  function star(x,y,r,c){
    g.save();g.translate(x,y);g.scale(r,r)
    path(c,'M0 -1.4 L.19 -.19 1 0 .19 .19 0 1.4 -.19 .19 -1 0 -.19 -.19Z')
    g.restore()
  }

  stamp('world',navy,()=>{
    const blue=g.createRadialGradient(116,93,15,141,136,157)
    for(const [t,c]of [[0,'#86eae3'],[.42,'#2eaab7'],[.76,'#106681'],[1,navy]])blue.addColorStop(t,c)
    disc(blue,160,160,133)
    g.save();g.beginPath();g.arc(160,160,132,0,TAU);g.clip()
    // Atlantic routes in beaten gold. Light the Western shore of each
    // island and keep the graticule visible through the enamel.
    for(const land of [
      'M25 140 L30 53 74 35 133 26 113 45 127 51 99 72 96 84 120 73 139 86 117 104 100 106 84 124 89 140 81 131 65 134 65 149 85 158 100 154 109 165 94 164 82 158 71 157 61 146 51 130 42 118Z',
      'M103 163 L121 153 147 164 151 178 179 188 164 218 156 219 149 238 140 241 128 261 131 278 114 265 118 221 106 207 93 183Z',
      'M163 112 L173 94 183 97 188 84 199 83 192 65 212 43 225 45 212 67 217 71 234 55 284 64 306 143 287 126 274 151 253 129 240 128 247 153 268 149 262 165 249 173 253 190 239 204 231 241 204 247 198 221 200 197 192 178 167 178 155 157 162 131 178 121 196 120 204 133 220 127 226 133 225 120 237 126 249 119 238 107 214 112 202 99 195 108 185 101 185 113 170 119Z',
      'M123 31 L148 12 183 23 166 51 143 68 136 58Z M160 69L168 74 177 86 162 87Z M146 70L145 78 155 72Z M243 227L251 209 250 224 243 234Z'
    ]){
      path('#593940',land,3)
      path(band(291,'#e09d4e','#fff2ba','#e89c4e','#9f623e'),land)
    }
    for(let i=-3;i<=3;i++){
      g.strokeStyle='#08273989';g.lineWidth=1.25
      g.beginPath();g.ellipse(160,160,Math.abs(132*sin(.466*i))+.4,132,0,0,TAU);g.stroke()
      const y=160+132*sin(.406*i)
      g.beginPath();g.moveTo(27,y);g.quadraticCurveTo(160,y+21*i/3,293,y);g.stroke()
    }
    for(const [x,y,u,v]of [[166,84,128,62],[193,108,136,72],[125,166,137,119],[241,111,159,39]]){
      g.beginPath();g.moveTo(88,119);g.quadraticCurveTo(u,v,x,y)
      g.strokeStyle=ink;g.lineWidth=3.8;g.stroke();g.strokeStyle=paper;g.lineWidth=1.95;g.stroke()
      disc(ink,x,y,4.4);disc(paper,x,y,2.4)
    }
    for(const r of [7,14,21])disc('#fffbd2',88,119,r,1.6)
    disc(carmine,88,119,6)
    star(88,119,9,paper)
    g.restore()
    disc(gold,160,160,133,2.5)
    for(let j=0;j<96;j++){
      const t=TAU*j/96,r=j%4?143:150
      line(j%4?gold:paper,j%4?1.4:2.4,160+sin(t)*137,160+cos(t)*137,160+sin(t)*r,160+cos(t)*r)
    }
    disc(gold,160,160,154,2)
  })

  stamp('sideA','#0b0a14',()=>{
    for(let j=0;j<25;j++)disc(j%5?'#252234':'#443248',160,160,64+j*3.5,j%5?1.24:1.85)
    // A catchlight cuts across the grooves, stopping short of the label.
    for(const t of [-1.07,2.13]){
      for(let k=-12;k<=12;k++){
        const a=t+.012*k
        line('#9eb3e2'+(39-Math.abs(k)*2).toString(16).padStart(2,'0'),1.7,160+65*cos(a),160+65*sin(a),160+151*cos(a),160+151*sin(a))
      }
    }
    disc('#907257',160,160,150,1.5);disc('#544257',160,160,154,2.3)
    disc(claret,160,160,61);disc(gold,160,160,58,1.6)
    type('Stardust',160,141,22,99,paper,'bold italic')
    caps('78',121,164,10,20,gold);caps('A',201,164,11,17,gold)
    type('After the Last Tram',160,184,11,86)
    caps('OPAL QUARTET',160,196,8,61,gold)
    star(160,118,8,gold);disc(gold,160,160,7,1.4);disc(ink,160,160,3.7)
  })

  stamp('sleeve',band(310,'#14243d','#273757','#ab3b41','#df8440'),(w,h)=>{
    // A last car crossing the river on the cover of the house recording.
    disc('#f8bd61',210,122,75);disc('#ffdfa0',210,122,61)
    for(let i=0;i<31;i++){
      const x=6+10*i,y=112+rng()*54
      fill(ink,x,y,14,72)
      for(let j=0;j<6;j++)if(rng()<.6)fill(gold,x+4,y+8*j+4,2,4)
    }
    for(const x of [53,86,240,263]){
      fill(ink,x,85,21,76);fill(ink,x+4,71,13,21);fill(ink,x+9,53,2,46)
      for(let i=0;i<3;i++)fill(gold,x+4+5*i,89+i*4,2,37)
    }
    fill(ink,0,169,w,155)
    for(const x of [30,151,272])disc('#b14c40',x,246,49)
    line(gold,3,0,190,316,190)
    path(ink,'M41 183 L41 138 Q41 121 60 121 H186 L206 139 V183Z')
    path(gold,'M45 171 V134 H180 L203 143 V171 L170 181 H51Z')
    for(let j=0;j<8;j++)fill(ink,52+j*14,139,11,19)
    path(ink,'M171 138 L200 145 V157 H171Z M44 170 H163 V176 H44Z')
    disc(ink,184,169,8);disc(paper,184,169,5)
    path(ink,'M72 119 L129 88 180 87 M128 88 L170 119 M0 76 L320 105',2.8)
    fill(ink,0,219,320,101)
    type('After the Last Tram',160,255,36,273,paper,'bold italic')
    caps('THE  OPAL  ROOM  QUARTET',160,284,16,241,gold)
    caps('S T A R D U S T',160,38,18,181)
    for(const x of [43,277])star(x,33,9,gold)
    frame(gold,w,h,10,3);frame(paper,w,h,15,.9)
    for(let i=0;i<1200;i++)fill('#ffeeda29',rng()*320,rng()*320,rng()*2+.5,.87)
  })

  stamp('reed',band(320,'#253b60','#bae3dd','#e5c395','#51898d','#172b41'),(w,h)=>{
    for(let j=0;j<w;j+=8){
      fill('#13182d5c',j,0,3,h);fill('#fff0cb73',j+3,0,2,h)
    }
    for(let j=0;j<132;j++)fill('#f1d48324',rng()*w,rng()*h,1,rng()*67)
  })
  stamp('dial',band(128,'#4f1824','#c36328','#e19544','#611e23'),(w,h)=>{
    frame(ink,w,h,6,4);frame(paper,w,h,12,1.2)
    for(let i=0;i<51;i++){
      const x=26+i*6.94
      fill(paper,x,34,1.8,i%5?9:16)
      if(i%5===0)caps(String(55+i*2),x+1,30,12,26,paper)
    }
    for(let k=0;k<2;k++)for(let j=0;j<4;j++){
      const town=['CROWN','GRAND','STAR','PARK','EAST QUAY','ORCHARD','LARKSPUR','WEST QUAY'][j+k*4]
      caps(town,66+j*89,72+k*22,13,76,k?ink:paper)
    }
    for(const y of [55,100])fill(ink,24,y,350,2)
    fill(carmine,244,13,5,99);fill(paper,246,13,1.5,99)
    path(ink,'M238 112 L246 99 254 112Z')
  })
  stamp('meter',band(127,'#af693b','#ffeaba','#ffdf98','#bb7b46'),(w,h)=>{
    frame('#594034',w,h,7,3)
    for(let i=-12;i<=12;i++){
      const a=i*.071,r=i%3?82:76,x=sin(a),y=cos(a)
      line(i>6?carmine:ink,i%3?1.5:2.4,104+x*r,105-y*r,104+x*89,105-y*89)
      if(i%3===0)caps(['−20','10','7','5','3','1','0','1','3'][i/3+4],104+x*66,109-y*66,12,24,i>6?carmine:ink)
    }
    g.strokeStyle=carmine;g.lineWidth=4
    g.beginPath();g.arc(104,105,90,-1.144,-.72);g.stroke()
    caps('V U',104,77,15,44,ink)
    disc(ink,104,105,12)
  })
  stamp('quartet','#102736',(w,h)=>{
    frame(gold,w,h,6,3)
    caps('L I V E   F R O M   T H E',208,35,20,256,gold)
    type('OPAL ROOM',208,95,61,349)
    for(const x of [49,367])star(x,29,12,paper)
    fill(gold,78,106,260,3)
  })
  stamp('cloth','#572b27',(w,h)=>{
    for(let i=-h;i<2*w;i+=7){
      line('#eba969',2.8,i,0,i+h,h)
      line('#290f23',2.6,i,0,i-h,h)
    }
    for(let j=0;j<h;j+=5)fill('#ffe6943d',0,j,w,1)
    for(let j=0;j<w;j+=6)fill('#230e1e61',j,0,2,h)
  })
  stamp('cue',paper,(w,h)=>{
    fill(ink,15,15,w-30,28)
    caps('STARDUST    •    STUDIO  2',112,35,14,177,paper)
    type('After the Last Tram',112,73,22,185,ink,'italic')
    caps('QUARTET   /   OPAL ROOM',112,96,11,168,ink)
    for(let i=0;i<5;i++){
      const y=108+i*11
      fill('#6e6253',22,y,80+rng()*42,1.6)
      for(let k=0;k<16;k++)fill('#463933',22+k*5,y-2,rng()*4,4)
    }
    path(carmine,'M145 140 Q177 109 163 137 L199 109 M141 158 L200 137 172 152 205 146',2.8)
    caps('CUE',187,90,17,36,carmine)
  })
  for(const name of ['atlas','stardust','relay','air'])stamp(name,name==='air'?carmine:ink,(w,h)=>{
    frame(gold,w,h,7,2.9);frame(name==='air'?paper:gold,w,h,13,1.1)
    if(name==='relay')caps('H I  •  F I',160,68,53,181,paper)
    if(name==='air')caps('ON  AIR',160,68,55,218,paper)
    if(name==='atlas')type('A T L A S',144,66,49,195)
    if(name==='stardust')type('Stardust',144,66,61,199,paper,'bold italic')
    for(const x of [30,w-30])star(x,48,11,gold)
  })
}
