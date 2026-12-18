import { plate } from './quarterEngraving.js'
import { TAU, sin, cos } from './draft.js'

const cells={
  revue:[8,8,992,136],voyage:[8,160,342,620],silks:[366,160,342,620],
  shell:[724,160,342,620],diver:[1082,160,342,620],
  seam:[1016,8,1018,136],bill:[1440,160,592,375],price:[1440,551,592,229],
  shells:[8,796,1003,160],stream:[1027,796,1005,160],
  ferry:[8,972,1016,418],beacon:[1040,972,992,418],
  reeds:[8,1406,1003,118],lifting:[1027,1406,1005,118],
}
const cream='#ffefc9',gold='#fab554',ink='#131227',maroon='#671731',red='#ef4140',
  coral='#ff8b72',blue='#12274a',teal='#288387',mint='#a6f3d9',ocean='#114254'
const georgian='bold @ Georgia', clean='bold @ Arial'
export const addresses=[
  [3,-4,0,'DEBUTANTE','EVENING SILKS'],
  [3,-3,0,'BOOKSELLER','RARE BOOKS'],
  [3,-3,1,'FLEURISTE','POTTED PALMS'],
  [3,-3,2,'TAILOR','WHITE TIE'],
  [3,-3,3,'VOYAGES','LUGGAGE'],
  [4,-3,3,'HATTER','FELT HATS'],
  [3,-2,0,'STATIONER','POSTCARDS'],
  [3,-2,1,'BOUQUETS','CUT TO ORDER'],
  [4,-2,3,'OUTFITTER','CUSTOM SUITS'],
  [3,-1,0,'MODISTE','MILLINERY'],
  [3,-1,1,'READING ROOM','NEW EDITIONS'],
  [3,-1,2,'ORCHIDS','GLASS HOUSES'],
  [3,-1,3,'MERCER','IMPORTED WOOL'],
  [4,-1,3,'GARLANDS','ROSES'],
]
for(let i=0;i<addresses.length;i++)cells['bay'+i]=[8+510*(i%4),1542+103*Math.floor(i/4),499,94]
cells.tally=[1028,1851,493,94]
cells.telegram=[1538,1851,493,94]
cells.reedwork=[8,1956,1005,85]
cells.braid=[1025,1956,1005,85]

function merchant({cell,g,fill,line,ellipse,curve,text}){
  for(let i=0;i<addresses.length;i++){
    const [,,,heading,detail]=addresses[i]
    const c=[mint,cream,gold,coral][i%4]
    cell('bay'+i,i%3?ink:blue,(w,h)=>{
      g.strokeStyle=gold;g.lineWidth=2;g.strokeRect(4,4,w-8,h-8)
      text(w/2,36,heading,c,43,w*.721,georgian,6)
      text(w/2,73,detail,cream,17,w*.492,clean,4)
      for(const x of [41,w-41]){
        ellipse(x,47,22,29,cream,2)
        text(x,49,heading[0],gold,32,22,georgian)
      }
    })
  }
  cell('tally',cream,(w,h)=>{
    fill(maroon,5,5,w-10,h-10)
    for(let i=0;i<25;i++)line(i%2?gold:cream,i%3===1?3:1,15+i*3,16,15+i*3,76)
    text(270,31,'BAGGAGE   /   E.Q.',cream,31,296,georgian,4)
    text(279,66,'057843     •     EXPRESS',gold,22,267,clean,4)
  })
  cell('telegram',ink,(w,h)=>{
    text(w/2,31,'THE EVENING',cream,35,w*.827,georgian,6)
    text(w/2,69,'QUAY GAZETTE',gold,30,w*.747,georgian,6)
  })
  for(const key of ['reedwork','braid']){
    cell(key,key==='braid'?maroon:blue,()=>{
      for(let i=0;i<9;i++){
        g.save();g.translate(61+126*i,43)
        if(key==='braid'){
          curve(gold,4,'M-65 21Q-19 21 0 0T65 -21M-65 -21Q-19 -21 0 0T65 21')
          curve(cream,3,'M-65 31Q-19 31 0 0T65 -31M-65 -31Q-19 -31 0 0T65 31')
          ellipse(0,0,8,8,ink);ellipse(0,0,5,5,coral)
        }else{
          curve(teal,0,'M-61 41L-48 -7L-8 15L0 -37L8 15L48 -7L61 41Z')
          for(let j=-3;j<=3;j++)line(j%2?mint:gold,4,j*12,36,17*j,Math.abs(j)*12-36)
          curve(gold,0,'M-21 41L0 -6L21 41Z')
          ellipse(0,26,7,7,ink)
        }
        g.restore()
      }
    })
  }
}
function slips({cell,g,fill,text,ellipse,line,neon,curve}){
  for(const [key,base,h] of [['revue',maroon,136],['seam',ocean,136],['reeds',blue,118],['lifting',ink,118]]){
    cell(key,base,(w)=>{
      const hot=key==='revue'||key==='lifting',c=hot?gold:mint
      for(let i=0;i<6;i++){
        const a=4+i*3
        line(i===1?c:'#00000044',i===1?4:2,0,a,w,a)
        line(i===1?c:'#00000044',i===1?4:2,0,h-a,w,h-a)
      }
      const phrase={revue:'OCEAN REVUE',seam:'COASTAL LINE',reeds:'HYDROTHERAPY',lifting:'EAST QUAY'}[key]
      text(w/2+4,h/2+8,phrase,ink,h*.663,w*.771,georgian,8)
      text(w/2,h/2,phrase,cream,h*.663,w*.771,georgian,8)
      for(const s of [-1,1]){
        g.save()
        g.translate(w*.5+s*w*.443,h*.5);g.scale(s,1)
        for(let j=-2;j<=2;j++)line(j%2?cream:c,5,-28,j*5,2,j*16,28,j*16)
        curve(ink,0,'M-16 0L2 -20L20 0L2 20Z')
        neon('M-10 0L2 -13L14 0L2 13Z',c,cream,4)
        g.restore()
      }
    })
  }
  cell('price',ink,(w,h)=>{
    fill(gold,4,4,w-8,h-8);fill(ink,10,10,w-20,h-20)
    text(296,51,'THE PALACE',gold,43,329,georgian,4)
    text(297,124,'ALL SEATS   25¢',cream,74,474,clean,3)
    text(296,188,'LAST PERFORMANCE    /    11.30',gold,26,401,clean,4)
    for(const x of [42,550])for(const y of [47,189])ellipse(x,y,7,7,cream)
  })
  cell('bill','#ebbe81',(w,h)=>{
    for(let j=5;j<=13;j+=8){
      fill(blue,j,j,w-2*j,h-2*j)
      fill(cream,j+2,j+2,w-2*j-4,h-2*j-4)
    }
    text(w/2,53,'THE TIDAL ROOMS',maroon,46,w*.8,georgian,3)
    text(w/2,96,'LADIES   &   GENTLEMEN',ocean,23,307,clean,4)
    line(maroon,4,28,122,w-28,122)
    for(const [j,item] of ['MINERAL BATH','PRIVATE CABIN','HOT SEA SALT','TOWEL HIRE'].entries()){
      const y=161+j*54
      text(166,y,item,blue,34,243,georgian,2)
      for(let i=0;i<12;i++)ellipse(316+i*11,y+9,2,2,ocean)
      text(499,y,['15¢','30¢','20¢','5¢'][j],maroon,37,71,georgian,3)
    }
  })
}

function journey({cell,fill,g,ellipse,curve,text,line}){
  const cloth=(c,word,label,face=clean)=>{
    fill(c,7,492,328,120)
    text(172,537,word,cream,59,285,face,6)
    text(171,584,label,gold,17,241,clean,3)
  }
  const frame=(c)=>{
    g.strokeStyle=c;g.lineWidth=3
    for(const i of [8,15])g.strokeRect(i,i,342-2*i,620-2*i)
  }
  cell('voyage',ocean,()=>{
    for(let j=-8;j<=8;j++){
      curve(j%2?teal:'#337474',0,'M148 287L'+(153+j*53)+' 0L'+(206+j*53)+' 0Z')
    }
    ellipse(168,265,145,145,cream)
    for(let j=0;j<3;j++){
      const x=104+j*54,y=165-j*23
      g.save()
      g.translate(x,y);g.rotate(-.218);fill(red,-13,0,31,121);fill(ink,-13,0,31,23)
      fill(gold,-13,24,31,7);g.restore()
    }
    curve(ink,0,'M-10 363L286 178L222 472L39 507Z')
    curve(blue,0,'M-10 363L286 178L36 421Z')
    curve(red,0,'M31 453L231 416L222 472L39 507Z')
    for(let j=0;j<12;j++){
      ellipse(58+j*15,349-j*8.7,2.6,4.4,gold)
      ellipse(58+j*15,368-j*8.7,2.9,3.5,cream)
    }
    line(ink,5,256,205,256,57)
    line(cream,2,11,345,256,57,258,189)
    curve(red,0,'M255 54L135 76L255 95Z')
    for(let i=0;i<5;i++){
      g.save();g.translate(i*14-36,421+i*15)
      curve([mint,teal,blue,cream,ocean][i],0,'M-40 0Q50 65 159 32T411 -30L430 133H-40Z')
      g.restore()
    }
    cloth(blue,'PACIFIC','THE OCEAN EXPRESS');frame(cream)
  })
  cell('silks',maroon,()=>{
    ellipse(163,224,142,171,red)
    for(let i=0;i<17;i++){
      const a=i*TAU/17
      line(gold,3,170+96*cos(a),212+96*sin(a),170+263*cos(a),212+263*sin(a))
    }
    // Silk scarf, a curled bob, a pearl, and the outline of a cloche.
    curve(ink,0,'M-11 504Q167 438 108 296Q23 215 117 121C217 52 282 154 242 267Q205 356 361 478L340 562Z')
    curve(cream,0,'M128 146Q194 136 222 206L251 232L235 242Q241 264 228 269Q233 273 224 283L217 310Q196 310 178 303L162 356L115 321Q140 277 128 146')
    curve(ink,0,'M222 207L200 217L184 205L201 210ZM229 252L204 251L234 262Z')
    curve(blue,0,'M63 242Q1 61 181 54Q261 72 251 175L323 134Q261 198 63 242')
    curve(gold,0,'M62 209Q144 182 245 139L252 175L63 242Z')
    curve(ink,0,'M85 224Q99 228 154 200Q117 238 154 282Q201 320 104 300Z')
    curve(teal,0,'M24 293C173 416 229 228 334 411Q186 338 57 522L-8 480Z')
    for(let j=0;j<3;j++)curve(mint,5,'M31 '+(306+j*12)+'Q79 '+(363+j*15)+' 176 352T336 408')
    for(let j=0;j<3;j++)ellipse(135,278+j*14,5+j,6+j,cream)
    cloth(ink,'VELVET','A DANCE IN TWO ACTS',georgian);frame(gold)
  })
  cell('shell',blue,()=>{
    ellipse(170,297,145,207,teal)
    for(let j=0;j<10;j++)ellipse(167,275,106+j*6,116+j*7,cream,1,.11)
    for(let i=-9;i<=9;i++){
      g.save();g.translate(170,365);g.rotate(i*.123)
      const h=-191+Math.abs(i)**1.6*1.91
      curve(i%2?coral:cream,0,'M0 0L-13 '+h+'Q0 '+(h-17)+' 13 '+h+'Z')
      g.restore()
    }
    curve(maroon,0,'M51 297Q171 366 298 297Q162 454 51 297')
    ellipse(170,309,45,45,cream)
    ellipse(157,294,11,11,'#fff')
    for(let i=0;i<17;i++)ellipse(36+((i*145)%267),61+((i*281)%86),2+i%5,2+i%5,mint,2)
    cloth(ocean,'NACRE','SALT   •   STEAM   •   SPIRIT',georgian);frame(mint)
  })
  cell('diver',ocean,()=>{
    for(let j=0;j<10;j++)curve(j%2?teal:blue,0,'M-20 '+(33*j)+'L346 '+(76*j-114)+'L346 '+(76*j-34)+'L-20 '+(33*j+34)+'Z')
    curve(ink,0,'M-18 471Q-21 395 90 376L116 298H228L249 349Q327 358 365 460V527H-10Z')
    ellipse(175,367,142,46,red)
    ellipse(175,345,131,38,gold)
    fill(ink,87,286,169,53)
    ellipse(160,253,115,114,gold)
    ellipse(172,252,99,103,red)
    for(const [x,y,a,b] of [[81,247,41,59],[214,248,65,66],[140,163,51,30]]){
      ellipse(x,y,a+7,b+7,cream);ellipse(x,y,a,b,ink);ellipse(x,y,a-12,b-15,teal)
      for(let i=-1;i<=1;i++)line(ink,6,x+a*.321*i,y-b*.768,x+a*.321*i,y+b*.768)
      for(let i=-1;i<=1;i++)line(ink,6,x-a*.746,y+b*.325*i,x+a*.746,y+b*.325*i)
    }
    for(let i=0;i<12;i++)ellipse(291+28*sin(i),34+i*11,4+i*.41,4+i*.41,mint,2)
    cloth(ink,'20 FATHOMS','EAST QUAY   /   DIVING CLUB');frame(cream)
  })
}

function waterline({cell,curve,g,line,ellipse,text,fill}){
  cell('shells',ocean,()=>{
    for(let i=-1;i<6;i++){
      g.save();g.translate(100+i*200,155)
      for(let j=-7;j<=7;j++){
        g.save();g.rotate(j*.165)
        const h=-124+Math.abs(j)**2*.424
        curve(j%2?gold:mint,0,'M0 0L-9 '+h+'Q0 '+(h-19)+' 9 '+h+'Z')
        g.restore()
      }
      ellipse(0,-9,22,22,blue);ellipse(0,-9,14,14,cream);g.restore()
    }
  })
  cell('stream',blue,()=>{
    for(let j=0;j<7;j++){
      g.save();g.translate(0,j*23-8)
      curve(j%3===1?gold:mint,4,'M-106 35Q-58 -6 0 35T100 35T200 35T300 35T400 35T500 35T600 35T700 35T800 35T900 35T1000 35T1100 35')
      g.restore()
    }
  })
  cell('ferry',ink,()=>{
    for(const j of [6,16]){
      g.strokeStyle=j===6?gold:teal;g.lineWidth=j===6?5:3
      g.strokeRect(j,j,1016-2*j,418-2*j)
    }
    text(512,52,'COASTAL   DEPARTURES',cream,39,632,georgian,5)
    line(gold,3,36,86,980,86)
    for(const [x,heading,w] of [[187,'AIRCRAFT',211],[483,'ROUTE',152],[746,'TIME',124],[902,'GATE',126]]){
      text(x,127,heading,gold,27,w,clean,5)
    }
    for(const [i,row] of [['PHOENIX','NORTH CAPE','8.45','3'],['VENUS','PORT ROYAL','10.15','2'],['ORION','ISLAND BAY','11.00','6']].entries()){
      const y=193+i*74
      for(const [j,x] of [187,483,746,902].entries()){
        const w=[255,308,172,104][j]
        fill('#253348',x-w*.5,y-28,w,56)
        text(x,y+2,row[j],j===2?gold:cream,41,w-(j===3?77:31),clean,4)
        line('#0c1621bd',2,x-w*.5,y,x+w*.5,y)
      }
    }
    for(const x of [45,971])for(const y of [46,383])ellipse(x,y,6,6,gold)
  })
  cell('beacon',blue,()=>{
    ellipse(760,203,143,143,gold)
    for(let i=0;i<6;i++){
      g.save();g.translate(0,314+17*i)
      curve(i%2?ocean:teal,0,'M-60 0Q90 54 270 0T592 0T900 0L1040 -37V140H-60Z');g.restore()
    }
    for(const [x,r] of [[603,157],[768,235],[901,112]]){
      curve(mint,0,'M'+x+' 296v-'+r+'l-'+r*.59+' '+(r-12)+'Z')
      curve(coral,0,'M'+(x+7)+' 287v-'+r*.7+'l'+r*.3+' '+(r*.7-12)+'Z')
      fill(ink,x-r*.59,298,r*.95,11)
    }
    text(250,149,'SAIL',cream,151,411,georgian,12)
    text(246,252,'THE ISLANDS',mint,51,394,clean,8)
    text(251,362,'EAST QUAY      •      PIER  6',cream,21,372,clean,5)
  })
}

export function opalPress(ctx){
  return plate(ctx,'East Quay • ocean billboards',cells,2048,2048,ink=>{
    slips(ink);journey(ink);waterline(ink);merchant(ink)
  })
}
