import { intaglio } from '../city/royaleMuse.js'

const night='#0a1123', navy='#11172e', jade='#164450', ink='#140e25', teal='#258d98'
const aqua='#79cabc', cream='#ffeac2', gold='#dda054', rust='#af5234', wine='#731f39'
const pins=new Map([
  [0x130f27,ink],[0x35224a,navy],[0xf9a246,gold],[0xffe7b2,cream],
  [0x34e1be,aqua],[0xff2648,'#cb2f38'],[0x06586f,jade],[0x122444,navy],
  [0x2098ad,teal],[0xf87f40,'#f3764a']
])
function print(c){
  if(typeof c==='number')return pins.get(c)||'#'+c.toString(16).padStart(6,'0')
  return 'rgb('+c.map(x=>Math.round(Math.min(1,x**.455)*245)).join(',')+')'
}

// Flat colour separations from the enamel artist's original drawing. The
// guide adds its paper, printed border and ink scatter after this plate.
export function carltonPlate(g){
  const tau=Math.PI*2
  function field(a,b,top,base){
    const f=g.createLinearGradient(0,top,0,base)
    f.addColorStop(0,a)
    f.addColorStop(1,b)
    return f
  }
  function shape(color,p){
    g.fillStyle=color
    g.beginPath()
    g.moveTo(...p[0])
    for(let i=1;i<p.length;i++)g.lineTo(...p[i])
    g.closePath()
    g.fill()
  }
  function disc(color,r){
    g.beginPath()
    g.arc(0,0,r,0,tau)
    g.fillStyle=color
    g.fill()
  }
  function star(x,y,h){
    shape(cream,[[x,y-h],[x+.121*h,y-.19*h],[x+.63*h,y],[x+.121*h,y+.19*h],
      [x,y+h],[x-.121*h,y+.19*h],[x-.63*h,y],[x-.121*h,y-.19*h]])
  }
  g.save()
  g.fillStyle=field(wine,night,0,512)
  g.fillRect(0,0,490,515)
  g.translate(245,271)
  for(let i=0;i<64;i++){
    const h=i%2?216:350
    g.save()
    g.rotate(i*tau/64)
    shape(i%2?navy:'#552037',[[0,0],[-13,-h],[13,-h]])
    g.restore()
  }
  // Crown of forged quills and a rose-gold rim with twelve green indices.
  for(let i=-14;i<=14;i++){
    g.save()
    g.rotate(i*tau/38)
    const r=209+(i%2?31:48)+Math.cos(i*tau/8)*9
    const b=r-21
    shape(ink,[[0,-r-6],[-16,-b+2],[-17,-185],[17,-185],[16,-b+2]])
    shape(gold,[[0,-r],[-12,-b],[-13,-189],[13,-189],[12,-b]])
    shape(cream,[[0,-r],[-12,-b],[-13,-189],[0,-189]])
    shape(jade,[[0,-r+5],[-8,-b+1],[-7,-189],[7,-189],[8,-b+1]])
    shape(aqua,[[0,-r+6],[-6,-b+1],[0,-208]])
    g.restore()
  }
  const gilt=field(cream,gold,-197,198)
  disc(ink,216)
  disc(aqua,211)
  disc(jade,207)
  disc(gilt,205)
  disc(ink,201)
  for(let i=0;i<96;i++){
    g.save()
    g.rotate(i*tau/96)
    if(i%4===0){
      const w=i%8?5:9
      shape(i%8?rust:aqua,[[0,-200],[-w,-191],[0,-183],[w,-191]])
      shape(cream,[[0,-200],[-w,-191],[0,-183]])
    }else{
      g.fillStyle=gold
      g.fillRect(-1.1,-195,2.2,7)
    }
    g.restore()
  }
  disc(gilt,182)
  disc(aqua,177)
  disc(field(night,jade,-171,171),173)
  for(const p of [[-91,-64,14],[-82,-87,7],[-60,61,11],[-75,42,5],
    [133,-54,17],[108,-93,8],[-208,-216,23],[195,-211,10],[213,186,19],[-201,179,12]])star(...p)
  g.scale(3.49,3.49)
  g.translate(-50,-50)
  intaglio((z,tone,p)=>{
    const c=typeof tone==='function'?field(print(tone(31,18)),print(tone(62,87)),20,81):print(tone)
    shape(c,p)
  })
  star(65,24.3,3.1)
  g.restore()
}

// The singer in the Starlight window, behind a ribbon microphone. Two
// banks of ruby light and a halo cut from the label of a shellac record.
export function starlightPlate(g){
  const red='#cf3242',scarlet='#f05642',plum='#3f1628', blush='#ee8c57'
  const field=(a,b,y,h)=>{
    const shade=g.createLinearGradient(0,y,0,y+h)
    shade.addColorStop(0,a)
    shade.addColorStop(1,b)
    return shade
  }
  function path(c,p,w=0){
    if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke(new Path2D(p))}
    else{g.fillStyle=c;g.fill(new Path2D(p))}
  }
  function disc(c,x,y,r,w=0){
    g.beginPath()
    g.arc(x,y,r,0,Math.PI*2)
    if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
    else{g.fillStyle=c;g.fill()}
  }
  function star(x,y,r,c=cream){
    g.save()
    g.translate(x,y)
    g.scale(.63*r,r)
    path(c,'M0 -1Q.12 -.11 1 0Q.12 .13 0 1Q-.13 .11 -1 0Q-.12 -.13 0 -1')
    g.restore()
  }
  g.save()
  g.fillStyle=field(navy,plum,0,515)
  g.fillRect(0,0,490,515)
  for(let i=-8;i<=8;i++){
    const h=Math.abs(i)*32
    g.save()
    g.translate(245+i*31,h)
    path(wine,'M-13 550V29L0 4L13 29V550Z')
    path(field(red,plum,48,359),'M-10 570V37L0 74L10 37V570Z')
    path(scarlet,'M0 370L-3 68L0 91L3 68Z')
    path(gold,'M0 64L-11 31L0 7L11 31Z')
    path(cream,'M0 41L-9 31L0 9Z')
    g.restore()
  }
  disc(night,268,234,197)
  for(const r of [160,164,171,182,187,191])disc(r%2?jade:plum,268,234,r,2)
  disc(gold,268,234,197,4)
  disc(field(cream,blush,115,251),268,234,153)
  disc(wine,268,234,145,2)
  // Evening dress, shoulder, long gloves.
  path(ink,'M108 515L164 409Q184 352 258 346L336 326Q405 322 445 410L502 536Z')
  path(field(rust,plum,355,122),'M155 472Q168 391 196 371Q211 352 268 347Q314 329 275 261L333 247Q310 327 368 338Q418 355 438 432L399 463Q277 371 155 472Z')
  path(blush,'M285 252Q319 319 264 347Q203 352 185 387Q219 356 267 360Q282 347 326 344Q302 312 325 264Z')
  path(gold,'M173 419Q201 390 252 371Q206 380 173 419Z')
  path(wine,'M145 517L170 428Q213 439 249 389Q286 440 358 377L351 517Z')
  path(red,'M143 522L184 463Q212 460 246 405Q274 458 334 418L236 517Z')
  path(night,'M302 516L337 396L382 350L385 390L407 372L401 408L436 401L417 438L467 438L445 469L501 454V523Z')
  path(teal,'M336 508L376 387L352 477L397 405L367 484L430 422L378 496L463 454L401 511Z')
  path(cream,'M331 511L367 419L340 513Z')
  // Profile under a scalloped bob, lips parting as she sings.
  path(ink,'M176 204Q137 126 239 101C312 76 389 129 383 210C433 232 380 290 342 282Q350 311 291 298L262 190Z')
  path(field(blush,rust,173,128),'M196 147C166 189 192 186 157 227Q159 232 173 234L177 240L170 247L179 258L177 264Q186 267 187 282Q203 301 257 281L293 252Q332 226 290 192L260 146Z')
  path(gold,'M169 222L183 197Q180 220 205 225Q186 220 169 222ZM189 276L237 225L245 246Q211 278 189 276Z')
  path(plum,'M176 232Q184 226 190 232L184 231ZM170 248Q185 233 192 242L209 243L183 260Z')
  path(red,'M169 247Q184 235 192 241L210 242L197 247L182 245ZM175 259Q195 258 206 245Q194 265 175 259Z')
  path(cream,'M181 256L190 251L186 256Z')
  path(ink,'M184 183Q201 166 242 185Q210 176 184 187ZM180 196Q203 207 234 190Q210 215 184 202ZM211 204L234 189L224 199L239 191L227 201Z')
  path(cream,'M198 215L232 205Q219 217 198 215Z')
  path(ink,'M164 167Q218 173 228 144C214 203 302 160 288 228Q312 211 316 253C399 191 320 94 230 119Z')
  path(jade,'M182 152C236 94 317 133 343 183Q295 132 241 157Q250 139 182 152ZM315 148C352 173 356 221 316 241C377 217 354 165 315 148Z')
  path(teal,'M190 146Q227 117 281 139Q224 132 190 146Z')
  path(scarlet,'M167 168Q225 134 323 169L334 192Q236 144 167 173Z')
  path(gold,'M171 169Q232 142 307 166Q232 148 171 173Z')
  // Ostrich plume and a pear-shaped stone.
  path(red,'M316 177Q307 61 409 23Q425 72 357 94Q384 91 397 77Q362 132 338 123L362 118Q356 142 316 177Z')
  path(scarlet,'M318 158Q324 73 405 29Q343 83 318 158Z')
  path(gold,'M314 174Q339 89 394 50Q354 86 314 180Z')
  disc(cream,318,177,24)
  disc(ink,318,177,19)
  disc(red,318,177,13)
  star(324,168,17)
  for(let j=0;j<16;j++){
    const a=j*Math.PI/15
    disc(j%2?gold:cream,220+j*8,355+39*Math.sin(a)-.103*j*j,3.53+.89*Math.sin(a))
  }
  disc(cream,291,235,9)
  path(cream,'M291 242L295 270Q321 308 296 304Q278 304 291 271Z')
  path(red,'M294 278Q312 301 296 300Q285 300 294 278Z')
  star(296,232,13)
  // Slotted bronze grille, elastic cradle, rivets, stand and glove.
  g.save()
  g.translate(109,265)
  g.rotate(.118)
  path(night,'M-10 44H10L17 280H-14ZM-37 -47Q-34 -73 0 -73Q32 -73 37 -47V30Q31 63 0 63Q-33 63 -37 30Z')
  path(gold,'M-28 -49Q0 -82 28 -49V27Q0 67 -28 27Z')
  path(cream,'M-18 -52Q-4 -64 4 -58L-8 39Q-20 33 -18 -52Z')
  for(let j=0;j<8;j++){
    const y=j*11-47
    g.fillStyle=night
    g.fillRect(-31,y,26,5)
    g.fillRect(4,y,26,5)
  }
  path(night,'M-45 -16V33Q-42 76 0 76Q42 75 45 33V-16',11)
  path(gold,'M-45 -16V33Q-42 76 0 76Q42 75 45 33V-16',4)
  for(const side of [-1,1]){
    disc(gold,side*45,0,10)
    disc(night,side*45,0,5)
  }
  path(gold,'M-5 79L3 79L5 267H-5Z')
  g.restore()
  path(ink,'M30 528Q46 467 49 430L37 406L42 350Q53 351 51 379L57 327Q69 327 60 385L73 363Q84 358 77 381L69 402L86 383Q100 376 92 397L79 425L75 449L99 526Z')
  path(cream,'M42 451L86 433L87 439L44 457Z')
  star(52,450,14)
  star(68,113,22)
  star(443,297,31)
  g.restore()

}
