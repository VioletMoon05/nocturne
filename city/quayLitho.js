import * as THREE from 'three'
import { random, TAU, cos, sin } from './draft.js'

const ink='#100e21',plum='#44122d',burgundy='#7b2035',wine='#af2643'
const honey='#e59b50',lemon='#ffe6a2',cream='#fff5d5'
const dusk='#27355b',dark='#142943',cyan='#89d6d2'

// Original oval couture advertisement in cut shapes, lithographic dots
// and curved ribbons of metallic ink. The plissé setting is modelled in 3D.
export function aurore(g) {
  const path=(c,s,w=0)=>{
    const p=new Path2D(s)
    if(!w){g.fillStyle=c;g.fill(p)}
    else{g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}
  }
  const oval=(x,y,a,b,c,t=0)=>{
    g.beginPath();g.ellipse(x,y,a,b,t,0,TAU);g.fillStyle=c;g.fill()
  }
  const gradient=(x,y,X,Y,...colors)=>{
    const f=g.createLinearGradient(x,y,X,Y)
    colors.forEach((col,j)=>f.addColorStop(j/(colors.length-1),col))
    return f
  }
  const band=(x,y,r,w,c)=>{
    g.beginPath();g.arc(x,y,r,0,TAU);g.lineWidth=w;g.strokeStyle=c;g.stroke()
  }
  const stone=(x,y,r,c)=>{
    oval(x,y,r,r,c)
    oval(x-r*.17,y-r*.21,r*.7,r*.68,lemon)
    oval(x-r*.31,y-r*.38,r*.39,r*.34,cream)
    oval(x+r*.133,y+r*.661,r*.299,r*.133,honey)
  }
  g.fillStyle=gradient(70,0,552,812,ink,dusk,'#263569',plum)
  g.fillRect(0,0,768,1024)
  for(let i=0;i<62;i++){
    const a=i*TAU/62
    g.save();g.translate(401,449);g.rotate(a)
    path(i%2?'#cc905031':'#b19abc23','M0 0L-17 686L3 653L22 686Z')
    g.restore()
  }
  // The warm halo is offset toward the nose of the profile.
  oval(366,416,291,291,gradient(381,181,301,741,honey,'#c94f49',burgundy))
  for(const [r,w,c] of [[295,4,lemon],[306,2,honey],[314,7,'#ec9756']])band(366,416,r,w,c)
  for(let i=0;i<52;i++){
    const a=i*TAU/52
    stone(366+327*cos(a),416+327*sin(a),i%4===0?4.4:2.1,honey)
  }
  // Rolled chignon behind the neck, with an edge of reflected indigo.
  oval(527,511,122,121,ink)
  for(const r of [73,91,101,111])band(535,513,r,4,r===111?honey:'#322142')
  path(ink,'M203 310C220 166 408 126 514 209C627 298 601 464 545 555L443 622L373 606L235 453Z')
  // Neck and shoulders. The long shape follows the jaw into a velvet dress.
  path(gradient(344,641,520,795,'#a13442','#e88461','#f6ba7f','#be463d'),
    'M353 549C371 628 365 668 313 712L129 797L161 965L610 963L693 784L540 710C478 671 465 592 510 512Z')
  path('#78243a','M339 552L475 512L464 577L337 692Q380 610 339 552Z')
  path(gradient(270,351,461,542,'#ffe2a4','#ffe6b5','#f0ac77','#d66059'),
    'M251 314C222 341 234 386 242 408L248 435L199 507Q193 519 229 522L235 537L224 554Q229 561 242 563L232 579Q231 588 244 593L247 608Q239 640 276 648C315 655 366 622 410 588L458 532L447 411L327 311Z')
  path('#d7685a','M249 436L240 505L223 517L203 517L233 526L251 512Z')
  path('#8e332f','M224 518Q249 508 260 516Q255 522 224 518Z')
  path('#f0a66b','M364 588Q308 628 273 630L251 621Q256 655 284 648Q329 630 364 588Z')
  path('#d6685c','M283 495L385 450L356 542L326 550Z')
  for(let i=0;i<12;i++)for(let j=0;j<8;j++){
    const a=TAU*i/12
    oval(335+4*j*cos(a),507+2.9*j*sin(a),2.27-j*.153,1.9-j*.151,'#be4b43')
  }
  // Dark upper lid and separate lashes hold their shape at car distance.
  path(ink,'M251 397Q283 368 356 377L372 384Q293 382 251 406Z')
  path('#a65850','M254 421Q293 391 349 415L279 430Z')
  path(ink,'M241 414Q277 437 304 421L353 407Q315 437 276 437Q257 439 241 414Z')
  for(let j=0;j<4;j++)path(ink,'M'+(264+10*j)+' 433l-17 -14l13 2Z')
  path('#b70b32','M221 548Q241 537 260 544L284 538L259 555L228 559Q219 554 221 548Z')
  path('#7d0f28','M231 562L282 540L259 568L244 575Q227 572 231 562Z')
  path('#ff8173','M231 547L247 543L236 552Z')
  // Finger waves over the temple.
  path(ink,'M216 340C214 208 390 161 512 253L540 409L506 525L429 566Q451 512 406 483C379 467 383 417 407 387C372 418 339 362 357 327Q290 300 216 340Z')
  path(dusk,'M223 300Q316 189 461 249Q317 216 223 300Z')
  path(dusk,'M260 289Q361 238 479 302Q335 269 260 289Z')
  path('#3f2750','M375 314Q340 365 389 388Q362 361 391 323Z')
  path('#302348','M444 365Q367 428 406 468Q396 430 451 396Z')
  // Gold hair bandeau and gemstone clasp.
  path(honey,'M199 323Q435 232 582 446L576 470Q431 266 201 344Z')
  path(lemon,'M201 324Q436 233 581 446',4)
  for(let j=0;j<26;j++){
    const t=j/25,k=1-t
    stone(k*k*206+2*k*t*435+573*t*t,k*k*331+2*k*t*247+456*t*t,5.17,plum)
  }
  const peacock={x:479,y:353}
  for(let j=0;j<8;j++){
    g.save();g.translate(peacock.x,peacock.y);g.rotate(-.205+.135*j)
    const len=196+72*sin(Math.PI*j/7)
    g.scale(.93,len/252)
    path(j%3===0?cyan:lemon,'M0 1C-3 -114 -43 -177 0 -252C39 -124 12 -146 0 1Z')
    path(j%2?dusk:'#2a7281','M0 -41Q-18 -144 1 -228Q22 -175 0 -41Z')
    path(honey,'M1 -3L1 -231',2)
    g.restore()
  }
  oval(479,353,43,43,ink)
  band(479,353,39,5,honey)
  for(let i=0;i<14;i++)stone(479+32*cos(TAU*i/14),353+32*sin(TAU*i/14),5,honey)
  oval(479,353,21,21,cyan)
  oval(475,349,13,13,cream)
  oval(483,355,8,8,dusk)
  // Earring and strings of pearls.
  oval(442,471,26,35,'#d96b59',.47)
  stone(436,492,17,honey)
  for(let j=-1;j<=1;j++){
    const len=129-31*Math.abs(j),x=436+j*15
    path(lemon,'M436 502L'+x+' '+(502+len),4)
    oval(x,502+len,9,21,honey)
    oval(x-2,500+len,5,17,cream)
  }
  path(ink,'M47 1046L97 838Q215 720 323 742L412 880L509 717Q675 714 768 865L772 1046Z')
  for(let j=0;j<9;j++){
    path(j%2?dusk:'#462741','M'+(94+19*j)+' 1035L'+(151+19*j)+' '+(822-j*9)+'L397 1023Z')
    path(j%2?dusk:'#462741','M'+(709-16*j)+' 1052L'+(679-18*j)+' '+(811-11*j)+'L424 1017Z')
  }
  for(let j=0;j<3;j++)for(let k=0;k<=25;k++){
    const t=k/25
    stone(313+203*t+15*j*(2*t-1),683+17*t+(106+54*j)*sin(t*Math.PI),6.7+j*.59,honey)
  }
  for(let i=0;i<9;i++){
    const x=90+i*73,y=717+75*cos(i*2.65),r=i%3===0?22:11
    if(x>242&&x<567)continue
    g.save();g.translate(x,y);g.scale(r,r);path(cream,'M0 -1L.16 -.18L.82 0L.16 .18L0 1L-.16 .18L-.82 0L-.16 -.18Z');g.restore()
  }
}

function panel(g,index,text) {
  g.save()
  g.translate(768+384*Math.floor(index/8),(index%8)*128)
  g.scale(.5,1)
  const marquee=[10,14,22,23].includes(index)
  g.fillStyle=marquee?'#100f20':[dark,ink,plum,burgundy,dusk,'#17333c',plum,dark][index%8]
  g.fillRect(0,0,768,128)
  const serif=![0,3,4].includes(index)
  g.fillStyle=serif?lemon:cyan
  g.font='500 '+(marquee?83:Math.min(71,Math.floor(835/text.length)))+'px '+(serif?'Georgia':'Trebuchet MS')
  g.textAlign='center';g.textBaseline='middle'
  const widths=Array.from(text,c=>g.measureText(c).width)
  const raw=widths.reduce((a,b)=>a+b,0)
  const step=Math.min(marquee?44:13,(623-raw)/(text.length-1))
  let start=.5*(768-raw-step*(text.length-1))
  for(const [j,c] of Array.from(text).entries()){
    g.fillText(c,start+widths[j]*.5,67)
    start+=widths[j]+step
  }
  if(marquee){g.restore();return}
  for(const y of [9,112,119])g.fillRect(16,y,736,2)
  for(const x of [42,726]) {
    g.save();g.translate(x,64);g.rotate(Math.PI/4)
    g.fillRect(-11,-11,22,22)
    g.fillStyle=wine
    g.fillRect(-7,-7,14,14)
    g.restore()
  }
  g.restore()
}

export function westPrint(ctx) {
  const finish={vertexColors:true,emissive:.849,lit:.13,rim:.154}
  if(typeof document==='undefined'||!document.createElement||typeof Path2D==='undefined'){
    ctx.materials.quayInk=ctx.ink?ctx.ink(0xffffff,finish):ctx.materials.shade
    return
  }
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=1920;c.height=1024
  g.save()
  g.beginPath();g.rect(0,0,768,1024);g.clip()
  aurore(g)
  g.restore()
  const lettering=[
    'ORCHIDS','EVENING WEAR','DINNER DANCE','PARFUMERIE','NEW RECORDS','FINE BOOKS','MILLINERY','TAILORS',
    'LILIES','SILK GOWNS','SAVOY','VIOLETS','ART PRINTS','JOURNALS','FLEURS','SHEET MUSIC',
    'TRAVEL BOOKS','MAPS','STATIONERY','SUITINGS','GLOVES','ROSES','ÉTOILE','VIOLETTA'
  ]
  lettering.forEach((t,i)=>panel(g,i,t))
  const rand=random(43827)
  for(let j=0;j<94;j++) {
    g.fillStyle=j%2?'#ffb65018':'#1e193628'
    g.fillRect(0,j*11,768,1.27)
  }
  for(let j=0;j<3100;j++){
    g.fillStyle=j%2?'#200e2921':'#ffecc126'
    g.fillRect(1536*rand(),1024*rand(),rand()*1.68+.281,rand()*2.8)
  }
  const map=new THREE.CanvasTexture(c)
  map.name='West Quay • Aurore and shop enamel'
  map.anisotropy=4
  map.colorSpace=THREE.SRGBColorSpace
  ctx.materials.quayInk=ctx.ink(0xffffff,{...finish,map})
}

export function enamelSign(d,index,x,y,z,width) {
  const a=1-(index%8)/8,b=a-.125,u=.401+Math.floor(index/8)*.2,v=u+.198
  d.panel(x,y,z,width,width/6,0xffffff,'quayInk',[[u,b+.002],[v,b+.002],[v,a-.002],[u,a-.002]])
}
