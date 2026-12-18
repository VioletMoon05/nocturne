// Screen-printed shop windows across from one another. The elevated
// tram passes the two antennae from the tower. Carlton's hat repeats
// the burnished pin and pearls in the silk over the atelier door.
const dark='#101021',night='#081929',berry='#5b1b30',red='#c13a31',saffron='#f48b43'
const gold='#ffca6f',cream='#ffebbc',jade='#27888e',mint='#7ce6d4'
export function programme({g,fill,line,type,path,disc,rng}){
  const ink=g.createLinearGradient(0,90,0,593)
  ink.addColorStop(0,night);ink.addColorStop(.72,jade);ink.addColorStop(1,mint)
  fill(ink,0,0,512,820)
  disc(gold,325,387,171)
  disc(cream,325,387,139)
  for(let i=0;i<=6;i++){
    const y=380+i*18
    line(gold,1.5+i*.79,212,y,447,y)
  }
  const windows=(x,y,w,c,b)=>{
    fill(c,x,y,w,568-y)
    fill(c,x+w*.21,y-15,w*.58,16)
    for(let j=13;j<558-y;j+=16)for(let i=6;i<w-4;i+=10)if(rng()<.573)fill(b,x+i,y+j,4,9)
  }
  for(let i=-2;i<520;i+=27)windows(i,378+96*rng(),25,'#7c3638',saffron)
  for(const [x,y,w] of [[429,337,74],[334,422,61],[281,276,43],[225,362,43],[13,369,56],[102,284,41]]){
    windows(x,y,w,night,gold)
    line(night,4,x+w*.5,y-47,x+w*.5,y)
    disc(red,x+w*.5,y-49,5)
  }
  line(cream,4,23,227,155,249);line(cream,3,23,254,151,275)
  path(dark,'M0 254L358 342L414 382V545L0 479Z')
  path(red,'M-3 266L336 353L344 462L-3 390Z')
  for(let i=0;i<5;i++){
    const x=15+i*65,y=282+i*16
    path(gold,'M'+x+' '+y+'l51 13 0 83 -51 -12Z')
    line(cream,4,x+28,y+7,x+28,y+90)
  }
  path(berry,'M337 348Q380 351 397 376V489L339 481Z')
  line(cream,6,10,410,385,488);line(saffron,3,0,433,380,505)
  for(const x of [356,386])disc(cream,x,433+(x-356)*.24,11)
  path(gold,'M357 433L525 393V591L354 449Z')
  path(dark,'M-10 454L534 561V833H-7Z')
  line(gold,4,0,484,527,583)
  for(let j=0;j<3;j++)line(gold,4-j,55,40+j*12,457,40+j*12)
  type('AFTER THE',256,111,58,417,cream,'Georgia')
  type('LAST TRAM',256,179,73,443,gold)
  type('OPAL QUARTET',256,622,63,437,cream,'Georgia')
  type('L I V E    A T    S T A R D U S T',256,688,25,408,mint)
  type('N I G H T L Y     •     1 1    P M',256,755,26,408,gold)
  for(const x of [19,493])line(gold,3,x,17,x,802)
  for(const y of [18,800])line(gold,3,18,y,493,y)
}

export function winter({g,fill,line,type,path,disc}){
  const wash=g.createRadialGradient(208,322,64,208,322,322)
  wash.addColorStop(0,'#f09d56');wash.addColorStop(1,berry)
  fill(wash,0,0,512,820)
  for(let i=0;i<14;i++){
    const x=42+33*i,h=Math.abs(i-6.5)*18+86
    line(i%2?saffron:gold,4,x,h,x,533)
  }
  disc(dark,248,338,196);disc(gold,248,338,191);disc(berry,248,338,184)
  path(dark,'M-22 685Q60 557 210 513L243 478 223 392Q111 364 134 228L243 148Q408 175 418 365L334 436 345 501Q479 535 532 617V847H-22Z')
  path('#f4b777','M231 253L359 302Q334 351 293 385L314 481 186 570Q210 510 226 442L193 432 184 403 168 393 174 375 149 365Q184 323 167 309Z')
  path(saffron,'M265 383L290 432 203 523 226 445Z')
  path(dark,'M166 349Q182 321 222 335L194 354 186 344Z')
  path(berry,'M174 388Q193 378 199 395L171 395Z')
  path(dark,'M302 281Q248 291 255 343Q260 397 215 421L220 458Q274 448 313 373L333 297Z')
  path(red,'M36 361Q110 308 140 224Q153 133 262 111Q376 86 405 191Q412 251 467 268Q304 236 36 361Z')
  path(berry,'M64 347Q219 254 386 216L401 238Q271 246 64 347Z')
  path(dark,'M37 357Q263 209 461 260Q472 287 334 267Q196 276 37 357Z')
  path(cream,'M309 223Q413 199 445 84Q441 232 309 223Z')
  for(let i=0;i<7;i++)line(red,4,339+14*i,211-7*i,375+13*i,243-8*i)
  disc(gold,303,229,18);disc(red,303,229,13)
  disc(cream,291,368,12)
  line(cream,4,291,381,291,427)
  path(cream,'M291 415Q266 454 291 458Q316 454 291 415Z')
  for(let i=0;i<18;i++)disc(cream,184+i*9,524-52*Math.sin((i-10)*.214),4+i%3)
  path(berry,'M346 490L274 590 480 538 354 547 439 514Z')
  type('H I V E R',235,79,42,377,cream,'Georgia')
  type('LA NUIT',256,648,105,428,gold,'Georgia')
  type('C A R L T O N',256,751,41,364,cream)
  line(gold,3,56,706,456,706)
  for(const x of [20,492])line(gold,4,x,18,x,802)
  for(const y of [19,800])line(gold,4,18,y,493,y)
}
