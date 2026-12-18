import * as THREE from 'three'
import { random, sin, cos, TAU } from './draft.js'

// Eight stone-lithograph house advertisements, their merchants' enamel
// fascias and a band of much smaller inscriptions for the sidewalk windows.
const W=2048, H=2048
const cream='#ffe3ae', pale='#fff5ce', black='#10122a', ocean='#162a45', grape='#471b38'
const vermilion='#e33127', scarlet='#bd1634', claret='#74152d', rose='#eb7558', gold='#e89c45'
const sand='#d98649', sea='#23848b', grey='#667795', glacé='#8dd6c9', cool='#315571'
const creamInk=0xffeac5, iceInk=0xbce4ef, brass=0xffba71
export const titles=[
 ['BELLE ÉPOQUE','BIJOU','MADELEINE','COLETTE'],
 ['MAYFAIR','THE REGENT','FENWICK','LANCASTER'],
 ['HEARTBEAT','SHELLAC','THE TENOR','STARLIGHT'],
 ['MARIGOLD','THE ARBOUR','VIOLETTA','PETAL & STEM'],
 ['FREQUENCY','WAVELENGTH','CURRENT','DAYBREAK'],
 ['FOLIO','PAPER MOON','THE PEN','VERNE & CO'],
 ['OVERLAND','PANORAMA','AIR MAIL','PACIFIC'],
 ['CORINTH','LAUREL','GOLD KEY','CASCADE'],
]
const inscriptions=[
 ['COUTURE','ÉLÉGANCE','PARFUMS'],
 ['SUITS','TAILORS','EVENING'],
 ['FOXTROT','SHELLAC','RECITALS'],
 ['ROSES','ORCHIDS','GARLANDS'],
 ['RECEIVERS','RADIOS','SERVICE'],
 ['FOLIOS','LIBRARY','JOURNALS'],
 ['LINERS','TICKETS','DEPARTURES'],
 ['GUESTS','HOTEL','BALLROOM']
]
const tones=[creamInk,iceInk,brass,creamInk,iceInk,creamInk,brass,creamInk]

function grid(x,y,w,h,gap=2.25) {
  const a=(x+gap)/W,b=1-(y+h-gap)/H,c=(x+w-gap)/W,d=1-(y+gap)/H
  return [[a,b],[c,b],[c,d],[a,d]]
}
export function affiche(d,i,x,y,z,w,h,tint=0xffffff) {
  d.panel(x,y,z,w,h,tint,'advert',grid(i%4*512,(i>>2)*704,512,704))
}
export function title(d,i,n,x,y,z,w,h,c=tones[i]) {
  d.panel(x,y,z,w,h,c,'house',grid(n*512,1408+i*80,384,80))
}
export function smallprint(d,i,n,x,y,z,w,h,c=tones[i]) {
  d.panel(x,y,z,w,h,c,'house',grid(n*512+384,1408+i*80,128,80))
}

export function impressions(){
  if(typeof document==='undefined'||typeof Path2D==='undefined')return null
  const sheet=document.createElement('canvas')
  sheet.width=W;sheet.height=H
  const g=sheet.getContext('2d')
  const rand=random(22928)
  function field(col,x,y,w,h){
    g.fillStyle=col;g.fillRect(x,y,w,h)
  }
  function oval(col,x,y,w,h=w,t=0){
    g.beginPath()
    g.ellipse(x,y,w,h,t,0,TAU)
    g.fillStyle=col;g.fill()
  }
  function grad(x,y,x1,y1,...c) {
    const tint=g.createLinearGradient(x,y,x1,y1)
    for(const [i,stop] of c.entries())tint.addColorStop(i/(c.length-1),stop)
    return tint
  }
  function stroke(col,w,path){
    g.lineWidth=w
    g.strokeStyle=col
    g.stroke(new Path2D(path))
  }
  const line=(c,m,x,y,u,v)=>stroke(c,m,'M'+x+' '+y+'L'+u+' '+v)
  function paper(col,path){
    g.fillStyle=col
    g.fill(new Path2D(path))
  }
  function type(word,x,y,w,size,c,font='Arial',weight=700,space=.055) {
    g.save()
    g.textAlign='center';g.textBaseline='alphabetic'
    g.letterSpacing=space*size+'px'
    g.font=weight+' '+size+'px '+font+', serif'
    g.fillStyle=c
    g.translate(x,y)
    g.scale(w/g.measureText(word).width,1)
    g.fillText(word,0,0)
    g.restore()
  }
  function at(x,y,a,draw) {
    g.save();g.translate(x,y);g.rotate(a)
    draw();g.restore()
  }
  function star(x,y,r,c){
    at(x,y,0,()=>{
      g.scale(r,r)
      paper(c,'M0 -1 L.134 -.161 L.7 0 L.112 .156 L0 1 L-.131 .126 L-.717 0 L-.113 -.177 Z')
    })
  }
  function frame(x,y,w,h,draw){
    g.save();g.translate(x,y)
    g.beginPath();g.rect(0,0,w,h);g.clip()
    draw()
    g.restore()
  }
  function border(c,r=15){
    for(const k of [r,r+6]){
      g.lineWidth=k===r?3:1
      g.strokeStyle=c;g.strokeRect(k,k,512-2*k,704-2*k)
    }
  }
  function rays(x,y,a,n,c,w){
    for(let k=0;k<n;k++)at(x,y,a+TAU*k/n,()=>{
      const t=Math.tan(w*3.142/n)*961
      paper(c,'M0 0 L-'+t+' -961 L'+t+' -961 Z')
    })
  }

  function couture(){
    field(grad(0,0,310,688,claret,scarlet,grape),0,0,512,704)
    oval(gold,245,315,216)
    oval(grad(256,125,256,444,cream,rose),245,315,209)
    paper(black,'M84 589 Q102 455 204 408 L189 303 Q145 224 216 171 Q306 114 360 230 L366 264 L354 282 L382 315 L358 317 L351 338 L349 363 Q341 394 294 379 L310 417 L422 511 L460 685 L44 685 Z')
    paper(grad(181,230,350,400,sand,pale,cream),'M275 225 L343 227 L355 262 L350 282 L380 314 L354 316 L351 336 L347 360 Q343 383 294 370 L307 413 L355 459 L310 579 L176 441 Q247 414 226 314 Z')
    paper(rose,'M350 332 L358 339 L342 345 L319 335 L341 329 Z')
    paper(black,'M296 281 L338 292 L351 276 Q328 286 296 268 Z')
    stroke(claret,4,'M344 272 Q330 253 293 258')
    paper(grad(187,309,255,386,claret,sand),'M267 309 L292 371 L306 410 L285 393 Z')
    paper(black,'M137 357 Q161 334 146 280 C82 86 319 62 365 227 L287 225 Q232 303 221 366 Q164 387 137 357')
    for(let k=0;k<4;k++){
      stroke('#5f4853',2,'M'+(143+k*8)+' 226 Q196 '+(33+k*21)+' 350 211')
    }
    at(249,210,-.254,()=>{
      oval(black,0,0,229,19)
      oval(scarlet,0,-14,114,9);oval(gold,0,-9,109,2)
      paper(black,'M-108 -19 L-74 -114 Q-58 -136 51 -116 L95 -24 Z')
      stroke('#756972',3,'M-97 -41 L-69 -110 L38 -111')
    })
    paper(scarlet,'M29 580 Q110 466 186 435 L294 547 L370 436 Q459 484 488 571 L447 657 L82 662 Z')
    for(let j=0;j<27;j++){
      const t=j/26
      oval(pale,194+147*t,443+98*sin(3.141*t)+11*t,3.5+2*sin(3.141*t))
    }
    for(let i=0;i<7;i++)oval(pale,210,305+i*9,i===6?8:3.15)
    star(210,359,18,pale)
    field(black,0,566,512,138)
    type('BELLE ÉPOQUE',256,630,400,64,cream,'Georgia',400,.028)
    type('ROBES    •    PARIS',256,665,247,23,gold)
    border(cream)
  }
  function tailor(){
    field(grad(35,25,500,669,ocean,sea,glacé),0,0,512,704)
    for(let i=0;i<9;i++)line('#60a5a9',1.4,0,266+i*11,512,122+i*11)
    oval(cream,224,336,208)
    paper(black,'M36 641 L97 330 L196 281 L298 279 L411 327 L509 702 L13 702 Z')
    paper(pale,'M187 295 L217 251 L287 250 L313 285 L242 582 Z')
    paper(grad(102,341,251,498,cool,black),'M185 266 L135 337 L165 344 L140 371 L241 597 Z')
    paper(grad(418,330,263,384,'#506e85',black),'M309 268 L350 341 L315 345 L343 374 L237 592 Z')
    paper(black,'M194 280 L219 257 L267 277 L293 267 L292 159 L189 175 Z')
    paper(gold,'M232 203 L297 193 L284 232 L302 240 L285 243 L281 270 L266 275 L239 262 Z')
    paper(black,'M199 202 L251 219 L242 237 L250 265 L225 253 L218 264 L199 237 Z')
    line(grape,4,269,228,285,225)
    paper(black,'M184 296 L247 321 L314 294 L300 356 L251 332 L194 354 Z')
    for(const y of [362,416,465])oval(black,249,y,6.35)
    paper(pale,'M328 413 L372 377 L375 399 L404 380 L398 409 Z')
    at(244,211,.076,()=>{
      paper(black,'M-108 16 L-87 -125 Q-8 -115 75 -133 L99 14 Z')
      field('#484858',-102,-21,203,27)
      oval(black,-14,7,189,19)
      stroke('#85717c',2,'M-79 -39 L-69 -107 L12 -102')
      oval(gold,71,-8,7)
    })
    oval(scarlet,329,360,22)
    for(let i=0;i<4;i++)at(329,360,i*TAU/4,()=>oval(vermilion,0,-12,11,14))
    star(326,359,9,pale)
    type('MAYFAIR',256,631,407,82,cream,'Georgia',400)
    type('TAILOR TO THE NIGHT',256,664,342,23,gold)
    border(cream)
  }
  function record(){
    field(grad(0,168,325,675,vermilion,sand),0,0,512,704)
    rays(338,235,0,25,'#f26e32',.373)
    oval(black,278,321,211)
    for(let i=0;i<40;i++){
      g.strokeStyle=i%5?'#2d253b':'#605163';g.lineWidth=i%5?1.55:2.25
      g.beginPath();g.arc(278,321,82+i*3.17,.572,6.631);g.stroke()
    }
    for(let i=0;i<2;i++)at(278,321,-.864+Math.PI*i,()=>{
      paper('#efd7ca23','M0 0 L-52 -201 Q-36 -214 22 -204 Z')
      paper('#ffffff37','M0 0 L-36 -204 L-28 -206 Z')
    })
    oval(cream,278,321,84);oval(scarlet,278,321,76)
    type('SIDE A',278,304,65,16,pale)
    type('OPAL',278,365,91,28,pale,'Times New Roman')
    oval(black,278,321,7)
    stroke(black,37,'M26 146 L44 420 Q46 516 150 474 L190 457')
    stroke(pale,26,'M26 146 L44 420 Q46 516 150 474 L190 457')
    stroke(gold,8,'M23 149 L39 420 Q42 508 147 470 L190 450')
    oval(black,29,151,49)
    oval(cream,29,151,32)
    at(190,450,-.35,()=>{field(black,-24,-31,80,62);field(gold,-11,-23,56,6)})
    for(let i=0;i<6;i++)field(black,83,53+8*i,342-i*28,2)
    type('HEARTBEAT',256,617,458,89,black,'Arial',900,-.029)
    type('SWING CLUB   •   78 rpm',256,664,352,27,pale)
    border(black)
  }
  function garden(){
    field(grad(0,0,256,704,black,sea,ocean),0,0,512,704)
    oval(gold,256,327,204)
    for(const [x,y,r,rot] of [[225,348,126,-.17],[348,263,81,.44],[166,203,97,-.35],[292,163,76,.33]]) {
      stroke(black,13,'M256 576 L'+x+' '+y)
      at(x,y,rot,()=>{
        g.scale(r/100,r/100)
        for(let k=0;k<4;k++)at(0,0,Math.PI*k*.49,()=>{
          paper(k%2?sea:ocean,'M0 21 Q-82 -4 -100 -128 Q-2 -77 0 21')
          line(glacé,1,-1,12,-89,-114)
        })
        oval(claret,0,0,96)
        for(let i=0;i<8;i++)at(0,0,i*2.411,()=>{
          const q=1-i*.106
          g.scale(q,q)
          paper(grad(0,-93,0,65,rose,scarlet,claret),'M-93 -14 C-80 -134 53 -133 94 -7 Q45 -63 -93 29 Z')
          stroke('#ffd587',2,'M-91 26 Q32 -56 91 -6')
        })
        oval(sand,0,0,6)
      })
    }
    paper(claret,'M189 454 L326 454 L295 599 L217 599 Z')
    for(const x of [208,231,257,281,306])line(gold,3,x,462,256+(x-256)*.6,585)
    field(ocean,0,559,512,146)
    type('VIOLETTA',256,627,394,69,cream,'Times New Roman',400,.115)
    type('FRESH CUT DAILY',256,665,242,22,glacé)
    border(gold)
  }

  function radio(){
    field(grad(0,0,511,704,grape,scarlet,vermilion),0,0,512,704)
    for(let k=0;k<25;k++) {
      g.strokeStyle=k%5?'#f48c61':cream;g.lineWidth=k%5?1.6:4.5
      g.beginPath();g.arc(267,406,86+14*k,0,TAU);g.stroke()
    }
    paper(black,'M0 704 L0 579 L512 453 L512 704 Z')
    paper('#101a31','M94 245 L380 192 L447 232 L466 480 L125 540 L65 491 Z')
    paper(gold,'M133 279 L439 230 L455 473 L128 526 Z')
    paper(grad(147,229,448,514,cream,sand,claret),'M92 249 L379 198 L433 224 L123 275 Z')
    paper(grad(138,273,442,473,'#714335',grape,black),'M135 284 L430 238 L446 464 L137 516 Z')
    paper(black,'M162 294 L292 273 L304 473 L161 494 Z')
    for(let i=0;i<19;i++)line(i%3?sand:pale,3.71,162,303+i*10,289+i*.47,281+i*10)
    oval(gold,365,334,55,63)
    oval(black,365,334,49,57)
    for(let k=-7;k<=7;k++){
      const t=k*.201
      line(cream,k%3?1.5:3,365+33*sin(t),332-39*cos(t),365+43*sin(t),332-48*cos(t))
    }
    line(vermilion,5,366,339,395,306);oval(gold,366,339,7)
    for(const x of [343,408]){
      const y=x>365?414:426
      oval(sand,x,y,21,24)
      oval(black,x,y+2,17,18)
      oval(cream,x+4,y-4,9,10)
    }
    paper(pale,'M246 48 L341 48 L276 144 L326 135 L221 262 L258 161 L209 168 Z')
    type('WAVELENGTH',256,628,439,79,pale,'Arial',900,-.051)
    type('THE WORLD IN YOUR ROOM',256,663,335,21,gold)
    border(cream)
  }
  function volumes(){
    field(grad(128,127,474,595,black,cool,sea),0,0,512,704)
    for(let i=0;i<97;i++){
      const x=32+rand()*448,y=35+rand()*407
      if(i<15)star(x,y,3+rand()*14,pale)
      else oval(pale,x,y,1.5+rand())
    }
    oval(cream,255,227,163)
    oval(gold,255,227,154)
    oval(ocean,302,195,130)
    paper('#ffdb9736','M191 170 L258 460 L425 305 L211 56 Z')
    for(let i=-6;i<=6;i++){
      const h=124+rand()*113
      const x=256+i*30
      field(black,x-15,452-h,29,h)
      field(black,x-10,438-h,21,16)
      field(black,x-2,412-h,5,31)
      for(let j=0;j<h-42;j+=8)for(let k=-1;k<=1;k++)if(rand()>.491)field(cream,x+k*7,463-h+j,3,5)
    }
    paper(claret,'M37 355 L247 444 L456 337 L477 477 L256 568 L37 482 Z')
    for(let k=0;k<6;k++){
      const y=442-11*k,u=535-11*k
      paper(k%2?sand:cream,'M56 381 L252 453 L449 371 L452 '+y+' L251 '+u+' L56 '+(y+11)+' Z')
    }
    paper(pale,'M39 323 Q136 320 253 421 Q364 310 467 325 L443 391 L252 467 L56 397 Z')
    paper(grad(255,404,451,388,gold,cream),'M252 423 Q354 351 469 350 L445 391 L252 467 Z')
    type('PAPER MOON',256,624,415,64,cream,'Georgia',400,.021)
    type('CITY  BOOKSELLERS',256,659,265,22,pale)
    border(cream)
  }
  function liner(){
    field(grad(0,25,299,625,sea,glacé,cream),0,0,512,704)
    oval(cream,193,306,177)
    for(let i=0;i<5;i++)field('#fff9d9aa',11,147+i*24,182+i*18,6)
    field(cool,0,418,512,295)
    for(let i=0;i<37;i++)field(sea,rand()*426,420+rand()*112,rand()*98,3)
    for(const [x,y,w,h] of [[151,237,42,104],[209,182,59,132],[289,115,77,164]]){
      field(scarlet,x,y,w,h)
      field(black,x,y,w,h*.25)
      field('#68223895',x+w*.639,y,w*.361,h)
      line(cream,2,x+6,y+h*.25,x+6,y+h)
    }
    line(black,4,392,59,397,231)
    line(black,1.75,392,73,39,405)
    paper(black,'M25 446 L301 223 L475 184 L390 515 L72 456 Z')
    paper(ocean,'M472 191 L413 375 L391 486 L272 331 Z')
    paper(pale,'M59 425 L282 221 L473 183 L451 213 L299 252 Z')
    paper(scarlet,'M28 445 L311 412 L412 357 L389 506 L298 468 Z')
    for(let j=0;j<19;j++) {
      const t=j/18
      oval(cream,95+206*t,423-t*122,1.59+t*3,1.59+t*4)
    }
    paper(pale,'M41 481 L252 447 L355 465 L418 429 L404 456 L487 427 L399 517 Z')
    paper(black,'M0 505 L512 534 L512 705 L0 705 Z')
    type('PACIFIC',256,615,391,89,cream,'Arial',900,.142)
    type('THE NIGHT BOAT',256,662,317,26,glacé)
    border(pale)
  }
  function keys(){
    field(grad(115,107,560,640,grape,scarlet,claret),0,0,512,704)
    rays(256,287,.051,26,'#ef70423d',.327)
    star(107,170,27,pale);star(407,122,19,gold)
    for(let n=-2;n<=2;n++){
      const h=411-Math.abs(n)*93
      const x=217+n*72
      field(black,x,552-h,77,h)
      field(black,x+10,530-h,57,26)
      field(black,x+26,508-h,25,28)
      for(let k=0;k<6;k++)field(k%3===0?cream:gold,x+8+11*k,562-h,k%3===0?5:2,h-26)
    }
    oval(gold,256,343,122)
    oval(cream,256,343,115)
    oval(black,256,343,105)
    at(252,343,Math.PI*.235,()=>{
      oval(gold,-1,-47,42);oval(black,-1,-47,29)
      field(gold,-8,-17,15,112)
      field(gold,5,59,26,11);field(gold,5,81,26,11)
      field(cream,-5,-11,3,97)
      star(-8,-85,15,pale)
    })
    field(black,0,539,512,165)
    type('GOLD KEY',256,616,406,71,cream,'Georgia',400,.052)
    type('SLEEP  ABOVE  THE  CITY',256,659,326,19,gold)
    border(cream)
  }

  for(const [i,print]of [couture,tailor,record,garden,radio,volumes,liner,keys].entries())
    frame(i%4*512,(i>>2)*704,512,704,print)

  // Fine scuffing and out-of-register ink flecks in the printed portions.
  for(let i=0;i<1800;i++){
    const x=rand()*W,y=rand()*1408
    line(i%2?'#4920370a':'#ffce8a0f',rand()*1.39+.45,x,y,x+356*rand(),y+1.9*rand())
  }
  for(let i=0;i<13600;i++)
    field(i%2?'#290f2124':'#ffedb922',rand()*W,rand()*1408,.51+rand()*1.15,rand()*1.979)
  for(let i=0;i<8;i++)for(let n=0;n<4;n++){
    frame(n*512,1408+i*80,512,80,()=>{
      const word=titles[i][n],deco=(i+n)%3,serif=deco!==1
      type(word,192,59,Math.min(337,39*word.length),serif?52:46,pale,serif?'Times New Roman':'Arial',deco===0?400:700,.09)
      const sub=n===3?['SINCE 1909','MADE TO FIT','OPEN LATE','BOUQUETS','ON THE AIR','RARE BOOKS','WEEKLY','VACANCY'][i]:inscriptions[i][n]
      type(sub,448,48,109,22,pale,'Arial',700,.12)
      for(const y of [21,58])line(gold,1.5,402,y,494,y)
    })
  }
  const texture=new THREE.CanvasTexture(sheet)
  texture.name='Eight impressions • street advertising'
  texture.anisotropy=4
  texture.colorSpace=THREE.SRGBColorSpace
  return texture
}

export function houseInk(ink){
  const map=impressions()
  return {
    advert:ink(0xffffff,{map,vertexColors:true,emissive:.802,lit:.145,rim:.091}),
    house:ink(0xffffff,{map,vertexColors:true,emissive:.852,alphaTest:.19})
  }
}
