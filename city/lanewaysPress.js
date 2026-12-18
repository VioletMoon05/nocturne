import * as THREE from 'three'
import { random, TAU, sin, cos } from './draft.js'

const cuts={
  dawn:[0,0,498,456],shade:[506,0,517,456],blade:[0,465,161,550],
  meter:[170,465,232,232],manifest:[411,465,234,290],steam:[655,465,365,250],
  clock:[170,710,230,132],wax:[170,852,230,164],fragile:[413,770,232,125],
  arrow:[414,905,228,110],timber:[656,728,368,286]
}
export function cutUV(id,x,y) {
  const [u,v,w,h]=cuts[id]
  return [(u+2+x*(w-4))/1024,1-(v+2+(1-y)*(h-4))/1024]
}
export function paste(d,id,x,y,z,w,h,c=0xffffff) {
  d.panel(x,y,z,w,h,c,'notice',[[0,0],[1,0],[1,1],[0,1]].map(([a,b])=>cutUV(id,a,b)))
}

// A shipment of sound recordings. The face of a loading slip, gilt on
// the mechanism, and a palm-sized cut-paper shadow all share the one sheet.
export function latePress() {
  if(typeof document==='undefined')return null
  const s=document.createElement('canvas')
  s.width=s.height=1024
  const g=s.getContext('2d')
  const r=random(359231)
  const dark='#180e19',sepia='#532924',brass='#c5843b',paper='#f0ce86',ruby='#a91e25'
  const at=(name,base,draw)=>{
    const [x,y,w,h]=cuts[name]
    g.save();g.translate(x,y)
    g.beginPath();g.rect(0,0,w,h);g.clip()
    if(base)rect(base,0,0,w,h)
    draw(w,h)
    g.restore()
  }
  const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const rule=(c,x,y,w,h,n=2)=>{g.strokeStyle=c;g.lineWidth=n;g.strokeRect(x,y,w,h)}
  const line=(c,p,n=0)=>{
    const t=new Path2D(p)
    if(n){g.strokeStyle=c;g.lineWidth=n;g.stroke(t)}
    else {g.fillStyle=c;g.fill(t)}
  }
  const oval=(c,x,y,w,h=w,angle=0)=>{
    g.beginPath();g.ellipse(x,y,w,h,angle,0,TAU)
    g.fillStyle=c;g.fill()
  }
  const text=(v,c,x,y,h,w,style='bold',face='Georgia')=>{
    g.fillStyle=c;g.font=style+' '+h+'px '+face
    g.textAlign='center';g.textBaseline='middle'
    g.fillText(v,x,y,w)
  }
  const bloom=(x,y,size,...colors)=>{
    const grad=g.createRadialGradient(x,y,0,x,y,size)
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
    return grad
  }
  const wear=(w,h,m=540)=>{
    for(let i=0;i<m;i++)rect(i%3?'#2e0e1341':'#ffdf9139',r()*w,r()*h,.34+1.947*r(),.4+2.31*r())
  }
  g.lineCap=g.lineJoin='round'
  at('dawn',dark,(w,h)=>{
    rect(bloom(255,256,307,'#fff5b1','#ec953c','#91351e','#301322'),0,0,w,h)
    for(let i=0;i<38;i++){
      g.save();g.translate(249,341);g.rotate(TAU*i/38)
      line('#ffc65d45','M0 0 L-22 -406 L22 -406Z');g.restore()
    }
    for(const [radius,ink] of [[199,'#7f271d'],[194,'#ec8f37'],[191,'#572921'],[187,'#ffcb68']])oval(ink,255,255,radius)
    oval(bloom(250,243,191,'#ffffc2','#ffdc77','#ff9f41'),255,255,180)
    for(let i=0;i<8;i++)rect('#5c251723',31+i*64,0,2,h)
    for(let i=0;i<378;i++)rect('#4813200e',w*r(),0,r()*2,h)
    for(const inset of [11,16])rule('#ffbd60b8',inset,inset,w-inset*2,h-inset*2,2)
    wear(w,h,2418)
  })
  at('shade',null,()=>{
    // Ink cut for a cornet player. The lit gaps between the elbows, mouth,
    // braces and valves are transparent and reveal the rippled amber cloth.
    line(dark,'M67 456 L79 364 Q80 291 124 234 L156 215 L224 224 L274 281 Q274 329 286 378 L309 456Z')
    line(dark,'M151 230 L166 186 Q138 165 138 119 Q140 76 196 66 Q247 62 256 102 L253 132 L276 153 L261 161 L263 171 L276 180 L262 187 L261 202 Q260 222 228 213 L221 251Z')
    line(dark,'M126 115 L105 63 Q103 53 112 52 L182 25 Q215 22 238 31 Q244 49 255 79Z')
    oval(dark,187,98,134,18,-.26)
    line('#824624','M118 93 Q196 76 250 52 L253 63 Q178 94 121 103Z')
    line('#7a351c','M76 123 Q113 143 213 104 M114 62 L168 43 M229 115 L245 117 L239 119',4)
    line('#6b3420','M166 214 L229 250 L212 274Z M166 224 L149 272 L173 272 L153 297 L223 393 L163 300 L184 267 L166 224')
    line(dark,'M162 240 L298 312 L350 240 L341 213 L350 197 L371 201 L365 246 L313 361 L271 379 L162 301Z')
    line(dark,'M160 256 Q143 257 145 325 Q190 373 259 391 L326 254 L305 235 L270 292 L237 325 L190 264Z')
    line('#76351a','M144 269 Q171 282 208 336 L256 350 L303 271 M260 370 L222 357',4)
    line('#99502e','M278 270 L296 247 L319 268 L308 284Z M331 235 L350 239 L341 256 L323 249Z')
    line(dark,'M271 180 L295 181 L378 161 L423 147 L447 133 L475 109 L491 183 L455 171 L418 167 L377 177 L297 188 L273 186Z')
    oval(dark,483,145,12,42,-.223)
    line('#7a3416','M445 159 L465 163 M465 132 L472 123 M477 128 L486 172',3)
    line(dark,'M312 190 Q276 200 300 221 Q310 228 385 211 C407 205 408 177 389 171 M292 198 L398 181 M308 213 L388 197',6)
    for(let j=0;j<3;j++){
      const x=323+14*j
      g.save();g.translate(x,172-3*j);g.rotate(-.19)
      rect(dark,-4,-11,9,65);rect(dark,-8,-13,16,5)
      g.restore()
    }
    line(dark,'M322 214 L313 191 L293 190 L296 208 L304 222 L298 244 L316 262 L332 231 L336 204Z M341 210 L330 193 L343 169 L353 162 L371 178 L371 205 L357 222Z')
    line(dark,'M311 218 L296 178 L305 164 L325 163 M318 206 L308 188 L315 170 L329 165 M365 204 L370 174 L345 152',8)
    for(const [x,y] of [[171,148],[244,126],[207,409],[207,433]])oval('#894525',x,y,3.2)
    line('#94532c','M172 169 Q144 137 177 133 M181 183 Q216 208 229 199 M227 177 Q244 168 254 176',3)
  })
  at('blade','#260d1a',(w,h)=>{
    rect(bloom(76,246,279,'#89172b','#3b1023','#1f0b15'),0,0,w,h)
    for(const j of [7,15])rule(j===7?'#eca54f':'#b8443a',j,j,w-2*j,h-2*j,j===7?3:2)
    const gem='M35 57 L54 34 L107 34 L125 57 L80 99 Z M35 57 L125 57 M54 34 L69 57 L80 99 L95 57 L107 34 M69 57 L80 34 L95 57'
    const word='M49 198 L49 124 L90 124 C127 124 117 164 91 164 L49 164 M82 164 L113 198 M48 221 L48 269 C48 311 112 311 112 269 L112 221 M49 397 L49 323 L89 323 C118 323 121 359 88 359 L49 359 M88 359 C124 359 124 397 91 397 L49 397 M43 422 L80 462 L115 422 M80 462 L80 504'
    for(const [sw,c] of [[20,'#6e101d'],[14,'#d51c36'],[9,'#fa2832'],[6,'#ff8059'],[3.5,'#fff0b6']]){
      line(c,word,sw);line(c,gem,sw*.57)
    }
    for(const x of [40,121])for(let j=0;j<3;j++)rect('#ebb057',x-10,484+j*8,20-j*5,3)
    wear(w,h,751)
  })
  at('meter',dark,()=>{
    oval(brass,116,116,114);oval('#391e1c',116,116,109)
    oval(bloom(112,82,78,'#fff3b6','#dca461'),116,116,103)
    for(let i=0;i<=52;i++){
      g.save();g.translate(116,116);g.rotate(-2.21+4.42*i/52)
      rect(i>=39?ruby:dark,-(i%4?.8:2),-99,i%4?1.6:4,i%4?8:16)
      g.restore()
    }
    text('PRESSURE',dark,116,94,17,134)
    text('03',ruby,116,145,31,80)
    text('BRINDLE',dark,116,175,16,110)
    oval(dark,116,116,7)
    wear(232,232,490)
  })
  at('manifest','#e5bc87',(w,h)=>{
    rule('#603631',11,8,212,269)
    text('Brindle',dark,116,41,43,185,'italic bold')
    text('L A T E   D E S P A T C H',sepia,116,72,13,185)
    for(let k=0;k<9;k++)rect('#794936',14,94+15*k,207,1)
    for(const x of [55,183])rect('#794936',x,95,1,119)
    for(const [i,t] of ['THE RUBY','Lena Bell','Test pressing','Sat.   11.45','Set   III'].entries())text(t,dark,119,102+i*15,14,112,'italic')
    g.save();g.translate(154,236);g.rotate(-.304)
    rule('#a52c25',-54,-16,108,32)
    text('RUSH',ruby,0,1,27,91)
    g.restore()
    wear(w,h)
  })

  at('steam','#622918',(w,h)=>{
    rect(bloom(179,150,205,'#ffdd79','#ed8c41','#491629'),0,0,w,h)
    const dusk='#291823'
    line(dusk,'M85 213 Q84 126 125 95 L163 106 L188 159 L221 183 L255 176 L264 193 L201 208 L173 184 L175 213Z')
    oval(dusk,156,85,29,31,.43);oval(dusk,127,69,21,19)
    line(dusk,'M153 107 L182 105 L190 82 L153 73Z M225 193 L246 162 L282 170 L296 194Z')
    line(dusk,'M252 174 Q250 143 284 170',6)
    line('#e38342','M123 85 Q145 54 177 68',4)
    rect(dusk,15,194,328,49)
    for(let i=0;i<5;i++)rect(i%2?'#3e161f':'#662924',19-i*2,131+i*12,64+i*3,11)
    rect('#271321',278,0,5,85)
    line('#382127','M250 89 Q277 44 312 89Z');oval('#fffebe',280,90,14,8)
    for(let i=0;i<108;i++)rect('#5b27232d',r()*w,r()*167,1+r(),66+r()*102)
    for(let x=0;x<370;x+=46)rect('#24121fd1',x,0,4,250)
    for(let y=9;y<250;y+=39)rect('#241622',0,y,w,3)
    wear(w,h)
  })
  at('clock',dark,(w,h)=>{
    g.scale(1,h/w)
    oval(brass,115,115,112);oval(dark,115,115,105)
    oval(bloom(96,77,109,'#ffebaf','#ffbb61'),115,115,101)
    for(let j=0;j<60;j++){
      const a=j*TAU/60
      g.save();g.translate(115,115);g.rotate(a)
      rect(dark,j%5?-1:-2.5,-98,j%5?2:5,j%5?5:12)
      g.restore()
      if(j%15===0)text(String(j/5||12),dark,115+sin(a)*70,115-cos(a)*70,24,48)
    }
    text('BRINDLE',sepia,115,80,13,82)
    text('03',ruby,115,149,16,42)
    wear(w,w,473)
  })
  at('wax','#752026',(w,h)=>{
    oval('#deb56b',115,82,92,73);oval('#7b1a2c',115,82,87,68)
    text('B R I N D L E',paper,115,52,22,126)
    text('78',paper,115,83,20,50)
    text('The Ruby',paper,115,113,19,118,'italic')
    wear(w,h)
  })
  at('fragile','#ae7b43',(w,h)=>{
    rule(sepia,9,7,w-18,h-14)
    text('FRAGILE',dark,116,46,36,183)
    text('S H E L L A C',ruby,116,86,23,174)
    wear(w,h)
  })
  at('arrow','#11252e',(w,h)=>{
    rule(brass,5,6,w-10,h-13)
    text('F R E I G H T',paper,114,36,23,172)
    line(paper,'M53 69 L157 69 L157 56 L182 74 L157 93 L157 81 L53 81Z')
    wear(w,h)
  })
  at('timber','#956741',(w,h)=>{
    for(let i=0;i<523;i++){
      const x=r()*w,y=r()*h
      line(i%3?'#20152031':'#f7c27337','M'+x+' '+y+' q -49 '+(r()*6-3)+' -116 '+(r()-.5)*7,.4+2*r())
    }
    for(let i=0;i<4;i++){
      rect('#362127',0,i*72,w,5)
      rect('#bd814a',0,i*72+5,w,2)
      for(const x of [21,w-21])oval(dark,x,i*72+16,2.14)
    }
    g.save();g.translate(219,108);g.rotate(-.063)
    text('NO.  3',dark,0,0,47,171)
    text('BRINDLE',dark,0,110,37,186)
    g.restore()
    for(const x of [45,94])line(dark,'M'+x+' 91 l-17 25 h11 v35 h12 v-35 h11Z')
    wear(w,h,2471)
  })
  const map=new THREE.CanvasTexture(s)
  map.name='Brindle Lane • carbon copies and light'
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return map
}
