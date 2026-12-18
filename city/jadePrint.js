import { cos, sin, TAU } from './draft.js'
import { plate } from './quarterEngraving.js'

const cells={
  dragon:[0,0,768,1408],gate:[0,1408,768,320],lantern:[0,1728,768,320],
  arcade:[768,0,1280,206],garden:[768,206,1280,206],
  silk:[768,412,320,612],opera:[1088,412,320,612],tea:[1408,412,320,612],koi:[1728,412,320,612],
  lattice:[768,1024,640,384],folds:[1408,1024,640,384],scroll:[768,1664,640,384],scales:[1408,1664,640,384]
}
for(let k=0;k<4;k++)cells['house'+k]=[768+640*(k%2),1408+128*(k>>1),640,128]
const jade='#1adfd3',gold='#ecb562',sun='#fff7b6',mint='#dbffe8',ink='#100d22',ruby='#ff493c'
const han='bold @ "SimSun","MingLiU","Songti TC","Noto Serif CJK TC","Microsoft YaHei",serif'
const sans='@ "Arial Narrow",Arial,sans-serif'

// The arcade's projecting sign is built up in layers of painted block-out,
// green neon, mercury glass and a separate luminous pearl in the iron cage.
function dragon({g,line,curve,halo,ellipse,neon,text}){
  for(let y=0;y<=1370;y+=51)for(let x=(y%102===0)?0:59;x<=808;x+=118){
    for(let r=53;r>0;r-=11)ellipse(x,y,r,r,'#183540',2)
  }
  halo(418,572,502,720,'#081621')
  line(gold,5,19,1386,19,186,167,22,601,22,749,186,749,1386,19,1386)
  line('#985639',2,35,1371,35,193,175,39,593,39,733,193,733,1371,35,1371)
  for(let k=0;k<2;k++){
    g.save();if(k){g.translate(768,0);g.scale(-1,1)}
    const cloud='M25 725H154Q196 725 196 690C196 654 144 653 144 683Q144 695 157 696M187 668C188 624 136 616 120 641C115 585 57 580 48 612M19 749H280M38 766H138'
    curve('#73364b',8,cloud);curve('#ff9184',2.7,cloud)
    line(gold,6,56,563,56,203,179,61,246,61)
    line(gold,4,40,1153,85,1153,85,1181,59,1181,59,1169)
    g.restore()
  }
  halo(555,479,171,165,'#be3238')
  for(const r of [63,87,97])ellipse(555,479,r,r,r===87?ruby:sun,r===87?8:3)
  for(let i=0;i<18;i++){
    const a=TAU*i/18
    line(gold,3,555+100*sin(a),479+100*cos(a),555+119*sin(a),479+119*cos(a))
  }

  const spine='M355 350C60 399 70 652 349 675S630 808 379 858S287 1065 487 1044Q642 1029 647 891'
  const tail='M637 962C696 907 619 835 664 789C575 819 607 883 596 908Q570 877 579 851C543 902 571 943 565 967'
  curve('#7c2636',0,tail)
  neon(tail,ruby,sun,5)
  // Spines alternate in length along the spine, shaped like calligrapher's strokes.
  const runs=[
    [355,350,60,399,70,652,349,675,21],
    [349,675,628,698,630,808,379,858,17],
    [379,858,128,908,287,1065,487,1044,16],
    [487,1044,590,1034,644,983,647,891,8]
  ]
  const turns=(f)=>{
    let k=0
    for(const [a,b,c,d,e,h,j,m,n] of runs){
      for(let t=0;t<n;t++,k++){
        const p=t/n,q=1-p
        const x=a*q**3+3*c*q*q*p+3*e*q*p*p+j*p**3
        const y=b*q**3+3*d*q*q*p+3*h*q*p*p+m*p**3
        const theta=Math.atan2((d-b)*q*q+2*(h-d)*q*p+(m-h)*p*p,(c-a)*q*q+2*(e-c)*q*p+(j-e)*p*p)
        g.save();g.translate(x,y);g.rotate(theta);f(k);g.restore()
      }
    }
  }
  turns(k=>{
    g.scale(1,k%2===0?1:.865)
    curve('#bc4131',0,'M-27 58Q0 49 49 104Q18 53 44 47Z')
    curve('#ffb956',3,'M-17 58Q0 49 49 104Q18 53 44 47')
  })
  for(const [c,w] of [[ink,148],[gold,140],['#622941',132],[ruby,124],[sun,115],['#062e3c',108],[jade,84],['#075261',73],['#052235',53]])curve(c,w,spine)
  turns(k=>{
    if(k<60){
      for(let t=-1;t<=1;t++){
        g.save();g.translate(t%2?11:0,t*19);g.scale(1,.77)
        curve(k%2?'#8ffadc':'#22bcab',4,'M-8 -13Q21 0 -8 13')
        g.restore()
      }
      line('#cd6038',3,0,-56,-4,-65)
    }
  })
  // Golden antlers, lower whisker and mane sit behind the silhouette.
  for(const antler of [
    'M399 248C356 148 252 185 198 98Q195 130 206 141Q159 140 121 114Q146 174 242 175C293 194 319 228 331 251',
    'M457 236Q428 144 324 83L347 122Q326 113 298 93Q321 140 373 153L410 234'
  ]){
    curve('#481c20',0,antler);neon(antler,'#ffc44a',sun,7)
  }
  const mane='M346 209C246 242 200 197 119 236Q164 231 192 279C132 256 127 314 75 305Q104 350 187 344Q115 366 119 424Q147 392 200 413L142 478Q236 428 291 445Q241 476 258 535Q294 477 385 453Q329 489 354 549Q417 493 429 440L398 277Z'
  curve('#581b33',0,mane)
  neon(mane,ruby,sun,7)
  for(const curl of [
    'M119 308Q241 328 218 253Q250 276 277 269M165 393Q260 351 257 326M194 421Q290 391 301 352M279 480Q328 433 359 397M366 517Q385 442 403 442',
    'M415 245Q480 165 578 164Q546 138 566 96Q575 152 627 153Q493 205 480 249'
  ])neon(curl,'#ff8045',sun,4.8)
  const head='M240 246Q293 251 310 290L291 245Q333 247 357 276Q359 219 413 234L409 213Q480 229 494 265Q497 227 532 218Q542 194 573 206C596 180 643 203 637 250L660 268Q640 297 594 303L532 321Q483 344 469 376L495 406Q459 448 417 418Q384 416 369 381L353 406L354 363Q307 362 306 326Q248 301 240 246'
  curve('#061e2c',0,head)
  neon(head,jade,mint,7)
  const jaw='M621 279Q598 324 502 323Q447 326 478 371Q508 396 552 357Q532 404 490 402Q394 382 450 334Q483 303 564 301'
  curve('#5a1630',0,jaw)
  neon(jaw,ruby,sun,5)
  for(const tooth of ['M606 289L598 324L578 299','M525 317L521 347L506 323','M510 386L504 364L494 386']){
    curve(sun,0,tooth);curve(gold,3,tooth)
  }
  curve('#1d958c',0,'M353 297Q381 245 442 289Q472 316 518 271Q509 317 419 317Q362 312 353 297')
  ellipse(413,286,29,22,sun)
  ellipse(422,285,10,19,ink);ellipse(427,280,4,6,mint)
  neon('M337 275Q366 246 425 276Q450 303 489 275M360 329Q390 329 411 312M554 242Q576 213 604 231Q585 227 588 253',gold,sun,9)
  neon('M466 332C394 405 321 342 268 401S266 526 355 530S404 455 382 466Q357 475 376 489M607 275C693 263 708 348 637 377C576 404 627 482 675 459Q707 442 683 417Q665 401 651 427',gold,mint,5)
  neon('M343 681C292 597 230 550 294 502M299 604Q326 562 306 540M323 611L354 566M337 639Q384 621 388 588M379 840Q435 889 431 922M420 901L456 911L481 956M428 921L429 959M415 907L402 969',gold,sun,6)
  line('#d16b45',4,113,1137,644,1137)
  for(const [word,y,size,span] of [['JADE',1200,105,468],['DRAGON',1304,98,647]]){
    for(const [c,w] of [['#ea242446',22],[ruby,10],[sun,4]]){
      text(384,y,word,c,size,span,sans,12,w)
    }
  }
}

function branches({g,line,curve,ellipse},x,y){
  g.save();g.translate(x,y)
  curve('#492031',7,'M-18 297Q96 219 78 126Q91 47 188 0M78 124Q145 141 232 75M61 202Q96 161 224 190M154 112L187 70')
  for(const [a,b,r] of [[63,149,14],[88,100,29],[107,69,23],[155,102,32],[180,94,12],[124,183,20],[217,175,31],[168,4,19],[192,47,16]]){
    for(let i=0;i<5;i++){
      const t=i*TAU/5
      ellipse(a+.53*r*cos(t),b+.53*r*sin(t),.61*r,.46*r,'#f99779',0,t)
      ellipse(a+.53*r*cos(t),b+.53*r*sin(t),.61*r,.46*r,'#ffce8d',1.5,t)
      line('#b83441',1.5,a,b,a+.59*r*cos(t),b+.59*r*sin(t))
    }
    ellipse(a,b,r*.22,r*.22,sun)
  }
  g.restore()
}

export function jadePrint(ctx){
  return plate(ctx,'Jade Dragon • blown glass and enamel',cells,2048,2048,draw=>{
    const {g,cell,line,fill,curve,ellipse,neon,halo,text}=draw
    cell('dragon','#0f1c27',()=>dragon(draw))
    for(const [key,title,second,col] of [['arcade','JADE DRAGON','玉龍商場',jade],['garden','PEARL GARDEN','明珠酒樓',ruby]]){
      cell(key,'#181326',()=>{
        line(gold,5,17,11,1263,11,1263,195,17,195,17,11)
        for(const [x,a] of [[151,0],[1129,2]]){
          line('#be6445',3,x-117,33,x+117,33,x+117,173,x-117,173,x-117,33)
          halo(x,103,170,118,col+'80')
          text(x,107,second.slice(a,a+2),sun,108,204,han,8)
        }
        for(const [c,w] of [[col+'55',18],[col,7],[mint,3]]){
          text(640,106,title,c,98,688,sans,8,w)
        }
      })
    }
    for(const [i,[a,b,c]] of [
      ['RIVER SILKS','綢莊','#553156'],['RED LANTERN','紅燈','#811728'],
      ['JASMINE TEA','茗茶','#06373c'],['GOLDEN CARP','金鯉','#582624']
    ].entries()){
      cell('house'+i,c,()=>{
        halo(322,64,260,88,'#fd9c5450')
        for(const h of [11,117])line(gold,2,14,h,626,h)
        text(83,70,b,sun,63,131,han,3)
        text(386,68,a,sun,58,423,sans,6)
        line(gold,2,155,25,155,104)
      })
    }
    cell('gate','#651c29',()=>{
      for(let i=0;i<4;i++){
        const x=96+192*i
        line(gold,4,x-82,35,x+82,35,x+82,285,x-82,285,x-82,35)
        halo(x,150,133,170,'#ed642eaa')
        text(x,166,'玉龍商場'[i],sun,183,145,han)
      }
    })
    cell('lantern','#102632',()=>{
      for(let x=0;x<768;x+=192){
        halo(x+96,160,151,209,'#20ccaa77')
        ellipse(x+96,160,80,103,gold,3)
        ellipse(x+96,160,73,95,gold,2)
        text(x+96,168,'四季平安'[x/192],mint,133,117,han)
      }
      for(const y of [16,297])line(gold,3,0,y,768,y)
    })
    for(const [i,id] of ['silk','opera','tea','koi'].entries()){
      const [ch,en,small,bg]=[
        ['江南','RIVER SILKS','SHANGHAI  •  PARIS','#52203a'],
        ['京劇','THE RED LANTERN','OPERA   •   TONIGHT','#731628'],
        ['茉莉','JASMINE','FINE CHINESE TEAS','#173d40'],
        ['金鯉','GOLDEN CARP','FINE PORCELAIN','#233946']
      ][i]
      cell(id,bg,()=>{
        halo(158,227,245,281,'#ee8e5766')
        for(const k of [10,16])line(gold,k===10?3:1, k,k,320-k,k,320-k,612-k,k,612-k,k,k)
        ellipse(154,275,134,179,gold,3);ellipse(154,274,122,171,gold,1)
        g.save()
        g.beginPath();g.ellipse(154,275,118,166,0,0,TAU);g.clip()
        for(let j=0;j<29;j++){
          const a=j*TAU/29
          line('#ffa44e36',11,152,237,152+219*sin(a),237+219*cos(a))
        }
        ellipse(164,229,76,76,i%2?'#ff9f60':'#ffda8f')
        if(i===0){
          for(let a=0;a<8;a++){
            const h=247+a*26
            curve(['#853641','#591b3e','#ba4332','#3b2341'][a%4],25,'M-9 '+h+'q80 -89 175 -5t175 8')
            curve(gold,2,'M-9 '+(h+7)+'q80 -89 175 -5t175 8')
          }
          curve(ink,0,'M107 226Q173 181 183 142Q186 186 163 208Q205 188 249 207Q205 206 171 225L120 259L132 236L79 248Z')
        }else if(i===1){
          curve('#191426',0,'M66 147Q162 36 248 142Q267 226 233 301Q210 366 160 395Q100 360 87 298Q47 219 66 147Z')
          for(let k=0;k<2;k++){
            g.save();if(k){g.translate(320,0);g.scale(-1,1)}
            curve('#ff7349',0,'M160 156Q128 120 73 154Q92 213 147 230L144 263Q98 211 74 229L99 301Q111 277 143 289L145 320L160 298')
            curve(sun,0,'M94 189L155 234Q116 221 94 189M89 239Q114 275 151 272Q123 236 89 239M135 321L160 309L160 337Z')
            ellipse(118,256,8,8,ink)
            curve(gold,3,'M79 167Q102 199 128 191L160 265M111 312Q125 310 127 336L147 352')
            g.restore()
          }
          ellipse(160,167,18,29,sun)
        }else if(i===2){
          curve('#263038',0,'M-6 353Q102 216 181 327Q232 239 332 354V486H-6Z')
          for(let j=0;j<7;j++)curve(gold,3,'M-6 '+(360+22*j)+'q84 -65 168 0t176 -4')
          curve('#ffdcaa',0,'M79 240H234Q217 306 183 310L182 319H128L127 310Q102 306 79 240')
          curve('#7a342f',4,'M99 269H220M90 252H227')
          curve(sun,4,'M145 230C179 196 96 210 161 159M171 222Q167 201 192 182')
        }else{
          for(const k of [0,1]){
            g.save();if(k){g.translate(320,550);g.scale(-1,-1)}
            curve(k?'#f8cd92':'#e94732',0,'M122 143Q89 138 75 215Q61 289 129 317Q161 337 141 385L177 358L184 392Q198 339 148 304Q95 261 160 231Q188 133 122 143Z')
            ellipse(124,174,8,9,ink)
            curve(ink,4,'M76 202Q92 219 154 203M103 207L113 246L130 216M143 300Q114 317 107 290')
            g.restore()
          }
        }
        g.restore()
        if(i<3)branches(draw,-49,186)
        text(159,70,ch,sun,74,146,han,9)
        text(160,498,en,sun,38,260,sans,4)
        text(160,552,small,gold,19,268,sans,3)
        line(gold,2,57,578,263,578)
      })
    }
    cell('lattice','#571c2e',()=>{
      halo(314,210,401,264,'#ffa862')
      for(let x=-16;x<=640;x+=64){
        for(let y=0;y<=410;y+=64){
          line('#291627',7,x,y,x+16,y+16,x+48,y+16,x+64,y,x+64,y+64,x+48,y+48,x+16,y+48,x,y+64,x,y)
          line('#28152a',7,x+16,y+16,x+16,y+48,x+48,y+48,x+48,y+16)
          line('#ea9147',2,x+18,y+18,x+18,y+46,x+46,y+46)
        }
      }
      for(const x of [96,320,544]){
        ellipse(x,192,72,72,ink)
        ellipse(x,192,65,65,gold,4)
        for(let j=0;j<8;j++){
          const a=TAU*j/8
          ellipse(x+29*cos(a),192+29*sin(a),27,10,j%2?gold:'#b5453b',0,a)
        }
        ellipse(x,192,14,14,sun)
      }
    })
    cell('folds','#782333',()=>{
      for(let x=0;x<=642;x+=38){
        halo(x,171,31,362,'#ef774b99')
        line('#29122977',10,x+14,0,x+14,384)
        for(let y=18;y<388;y+=50)ellipse(x,y,9,18,'#f1a25869',2)
      }
      branches(draw,27,61);branches(draw,316,17)
    })
    cell('scroll','#181d2c',()=>{
      for(let y=0;y<440;y+=53)for(let x=-50+(y%106?54:0);x<690;x+=107){
        for(let r=45;r>0;r-=10)ellipse(x,y,r,r,'#427e78',3)
      }
      for(const y of [19,366])line(gold,6,0,y,640,y)
      for(let x=0;x<=640;x+=160){
        ellipse(x,192,72,113,ink)
        ellipse(x,192,69,108,gold,4)
        ellipse(x,192,58,91,'#a74332',4)
        for(let j=0;j<12;j++){
          const a=TAU*j/12
          line(j%2?gold:'#8ae7c7',4,x+15*cos(a),192+22*sin(a),x+50*cos(a),192+78*sin(a))
        }
        ellipse(x,192,11,18,'#b6412d')
      }
    })
    cell('scales','#102431',()=>{
      for(let y=-64;y<=414;y+=32)for(let x=y%64?-32:0;x<=672;x+=64){
        ellipse(x,y,30,31,'#142931')
        for(let r=31;r>0;r-=8)ellipse(x,y,r,r,'#4f9c92',2)
      }
    })
  })
}
