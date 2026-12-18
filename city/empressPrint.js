import { print, tools } from './argentPrint.js'
import { TAU, sin, cos, random } from './draft.js'
const charcoal='#110e1e',wine='#86172c',verm='#f14232',paper='#ffca7f',gold='#e5994a',ice='#97d9dc'
const ink='#0a1b2b'
function cameo(g) {
  g.save()
  g.translate(512,512)
  g.beginPath();g.arc(0,0,512,0,TAU);g.clip()
  const {ring,poly,rect,fade,pen}=tools(g)
  const sun=fade(-414,849,'#650f2a','#cd222d','#e97f48','#ffec9d')
  ring(sun,0,0,517)
  for(let i=0;i<48;i++){
    g.rotate(TAU/48)
    poly('#49163058',-6,91,-22,546,7,546)
  }
  ring('#ffe39b',0,-24,340)
  ring('#c23a30',0,-24,324,4)
  ring('#ed7040',0,-24,313,3)
  const path=(d,c,stroke,w=4)=>{
    const p=new Path2D(d)
    if(c){g.fillStyle=c;g.fill(p)}
    if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke(p)}
  }
  // Radiant copper crown beneath a fluted sugar-glass lens.
  for(const s of [-1,1]) {
    g.save();g.scale(s,1)
    for(let i=0;i<7;i++){
      const u=i*.114+.056,x=136*sin(u),y=-140*cos(u)-120,r=332-200*u
      poly(ink,x-39,y+63,x+r*sin(u*1.41),y-r*cos(u*1.41),x+41,y+71)
      pen('#fffab2',4,x,y+24,x+r*sin(u*1.41),y-r*cos(u*1.41))
    }
    g.restore()
  }
  // The old engraving is a single cut silhouette. Negative space carries
  // the eyelashes, throat, lower lip and reverse of the bobbed hair.
  path('M-360 388 L-351 307 Q-220 265 -159 192 L-194 6 Q-200 -118 -131 -211 Q79 -303 205 -103 Q269 11 223 83 Q338 111 368 240 Q296 256 200 199 Q182 244 255 295 L352 367 L35 572 L-283 467Z',ink)
  path('M30 91 Q-19 185 -19 306 L-143 348 Q-228 358 -289 368 Q-143 486 -7 452 L75 299 Q30 228 64 79Z',fade(122,233,'#a4482a','#fcb271','#fbce82'))
  path('M-172 -118 Q-214 -38 -212 -1 L-242 61 Q-244 67 -237 70 L-211 75 L-216 99 L-200 105 L-206 121 L-196 131 Q-197 174 -176 177 Q-38 181 55 38 L90 -97 L-77 -189Z',fade(-120,317,'#d6814b','#ffeca5','#ffcf81','#ffedaf'))
  path('M-229 113 L-218 95 L-205 94 L-198 90 L-165 95 L-203 114Z',wine)
  path('M-216 111 L-166 96 L-203 123Z',verm)
  path('M-236 -33 Q-163 -74 -101 -48 L-54 -16 Q-120 -50 -202 -20Z',ink)
  path('M-220 5 Q-158 18 -95 -5 L-78 -25 Q-165 0 -220 -1 L-187 9Z',ink)
  for(let i=0;i<4;i++)pen(ink,3,-120+i*8,1,-89+i*12,-13-i*6)
  path('M-190 -113 Q-163 -196 -54 -227 Q114 -246 196 -111 Q241 -16 185 89 Q120 123 70 120 L39 3 Q-2 -81 -50 -99 L-14 -46 Q-60 -46 -115 -105Z',ink)
  for(let i=0;i<11;i++){
    const u=i*5
    path('M'+(-133+u)+' '+(-140+u)+' Q'+(164-u)+' '+(-357+u*2)+' '+(209-u)+' '+(-1+u)+' Q'+(210-u)+' '+(43+u)+' '+(316-u)+' '+(165+u),null,i%3?'#20344b':'#5f706e',i%3?6:3)
  }
  path('M-344 388 L-16 424 Q85 364 104 187 L218 244 L348 383 L133 529 L-311 501Z',charcoal)
  path('M-327 367 Q-84 464 14 406 Q108 351 139 219 Q22 366 -109 365Z',wine)
  for(let i=0;i<12;i++){
    const u=i*9
    path('M'+(19+u)+' '+(508+u)+' L'+(148+u)+' '+(252+u)+' L'+(183+u)+' '+(293+u),null,i%2?gold:paper,4)
  }
  path('M-43 232 L99 162 L-5 334 L-122 374 L38 265Z',gold)
  for(let i=0;i<19;i++)ring(paper,4+i*7,338-1.6*i-i*i*.42,6)
  poly('#fcf2ba',-192,-140,-37,-251,112,-173,39,-193,-49,-203)
  poly(wine,-139,-180,-57,-257,66,-218,-46,-227)
  for(const [x,y,r] of [[-57,-213,23],[62,18,21],[72,93,24],[76,134,12]]){
    ring(gold,x,y,r);ring(ice,x,y,r*.695);ring('#ffffd8',x-4,y-5,r*.374)
  }
  pen(gold,5,62,35,72,71)
  for(const [w,r,c] of [[14,485,paper],[21,463,ink],[6,446,gold]])ring(c,0,0,r,w)
  for(let j=0;j<74;j++){g.rotate(TAU/74);rect(paper,-4,456,8,14)}
  g.restore()
}
function posters(g) {
  const {pen,poly,rect,ring,fade,label}=tools(g)
  for(let t=0;t<2;t++){
    g.save()
    g.translate(1024+t*512,0)
    g.beginPath();g.rect(0,0,512,1024);g.clip()
    const night=t?ink:'#30112a',light=t?'#57caca':'#f15337'
    const press=fade(0,1024,night,night,light,paper,'#bc4d33')
    rect(press,0,0,512,1024)
    ring(paper,256,423,203)
    for(let j=0;j<20;j++){
      const x=(j*97)%532-18,y=651-j*43%173
      rect(j%2?night:ink,x,y,63,825-y)
      rect(ink,x+17,y-19,33,21)
      for(let r=0;r<5;r++)for(let i=0;i<4;i++)
        rect((r+j+i)%4?light:night,x+7+i*13,y+9+20*r,7,12)
    }
    g.save();g.translate(t?343:169,t?418:392)
    for(let j=0;j<24;j++){
      g.rotate(TAU/24)
      pen(night,6,0,0,0,288)
      poly(wine,0,273,-14,224,14,224)
      ring(night,0,293,18)
      ring(paper,0,293,9)
    }
    for(const r of [250,268,288])ring(night,0,0,r,6)
    ring(night,0,0,39);ring(paper,0,0,23)
    g.restore()
    poly(night,0,718,512,627,512,865,0,865)
    rect(night,0,865,512,159)
    label(paper,35,256,70,'RIVERSIDE PARK',451,6)
    label(paper,92,256,758,t?'BY NIGHT':'EMPRESS',460,3,'serif',600)
    label(t?ice:'#f3613a',47,256,853,t?'MUSIC & DANCING':'THE GREAT WHEEL',438,4)
    label(paper,28,256,937,t?'OPEN UNTIL TWO':'TWENTY EIGHT CARS',438,4)
    for(const u of [13,19]){g.strokeStyle=paper;g.lineWidth=2;g.strokeRect(u,u,512-2*u,1024-2*u)}
    g.restore()
  }
}
// Burnished lettering over a shaded field of engraved wings. Keep the
// lettering in the middle six sevenths, between the two raised seals.
// Four confectionery lithographs in the roundel plate's unused corners.
// The disk starts at radius 512, beyond any of these 120 px squares.
function wrappers(g){
  const {rect,pen,label,ring,poly}=tools(g)
  for(let i=0;i<4;i++){
    const x=i%2?899:5,y=i<2?5:899
    g.save()
    g.translate(x,y)
    g.beginPath();g.rect(0,0,120,120);g.clip()
    const pigment=[wine,'#123b4e','#51212a','#14564e'][i]
    rect(pigment,0,0,120,120)
    for(let j=0;j<18;j++){
      const a=TAU*j/18
      poly(j%2?'#ffd77034':'#52163833',60,34,60+100*cos(a),34+100*sin(a),60+100*cos(a+.16),34+100*sin(a+.16))
    }
    for(let n=0;n<4;n++){
      g.rotate(TAU/4);g.translate(0,-120)
      pen(gold,2,8,16,16,8,104,8,112,16)
      ring(paper,11,11,3)
    }
    for(const r of [26,21])ring(paper,60,37,r,2)
    poly('#fff6cd',60,15,65,34,81,37,65,40,60,58,55,40,39,37,55,34)
    rect(charcoal,2,63,116,27)
    label('#ffe7a2',22,60,78,['MINT','COCOA','CHERRY','LEMON'][i],98,1,'Georgia',600)
    label(paper,12,60,101,'EMPRESS',90,3)
    g.restore()
  }
}

function foundryLetters(g){
  const {rect,fade,poly,pen,label,ring}=tools(g)
  const left=1024,y=1152
  g.save()
  g.beginPath();g.rect(0,1024,2048,256);g.clip()
  rect(fade(1024,256,'#25101d','#37232e','#172137','#0b1c2d','#0e1423'),0,1024,2048,256)
  for(const k of [-1,1]){
    for(let i=0;i<51;i++){
      const h=(i%6)/6, x=left+k*(i*20.6)
      poly(i%2?'#f4a55512':'#110d283d',x,1026,x+103*k,y,x,1277,x+7*k,1277,x+146*k,y,x+8*k,1026)
      pen('#d6ae8136',2,x+6*k,1028,x+106*k,1148,x+6*k,1276)
      for(let j=0;j<2;j++)rect(j?'#ffc481':'#7e453f',x+6*k,(j?1258:1041)+h,6,3)
    }
    pen('#fad477a3',4,11,y+k*118,2037,y+k*118)
    for(const p of [-1,1])for(let i=0;i<4;i++){
      const x=left+p*942,u=x-p*(77-i*16),b=y+k*(103-i*16)
      pen('#b7854b',4,x,b,u,y+i*k*8,x,b-13*k)
    }
  }
  for(const u of [86,1962]){
    for(let i=0;i<20;i++) {
      const a=i*TAU/20,r=i%2?69:93
      pen('#ffd88b',4,u,y,u+cos(a)*r,y+sin(a)*r)
    }
    ring('#b17948',u,y,51);ring(ink,u,y,38)
  }
  const text=(c,x,y)=>label(c,201,x,y,'EMPRESS',1647,127,'Georgia',650)
  for(let i=7;i>=1;i--)text(i<3?'#865435':i<5?'#4a2530':'#080916',left-i*.68,y+i+7)
  g.shadowColor='#c25828';g.shadowBlur=9
  text(fade(1076,142,'#ffc482','#ffeabd','#fff6d0','#edb868','#ffd490','#fbb370'),left,y+6)
  g.restore()
}

export function wheelPrint(){
  return print(2048,2048,g=>{
    const {pen,poly,rect,label}=tools(g)
    rect(ink,0,0,2048,2048)
    cameo(g)
    posters(g)
    wrappers(g)
    foundryLetters(g)
    const names=['TICKETS','ADMISSION','RIVERSIDE','NIGHT   ASCENT','GATE   No.  1','ONE   TURN','TEN   CENTS','EXIT']
    for(const [i,name] of names.entries()){
      const x=(i%4)*512,y=1280+(i>>2)*128
      rect(i%2?charcoal:'#3c0e1d',x,y,512,128)
      label(i%2?'#fff6c9':paper,61,x+256,y+68,name,456,7,'serif',600)
      for(const v of [12,114])pen(gold,3,x+15,y+v,x+497,y+v)
    }
    for(let n=0;n<32;n++){
      const x=n%8*256,y=1536+(n>>3)*128
      rect(wine,x,y,256,128)
      rect(ink,x+7,y+6,242,116)
      for(const s of [-1,1])poly(gold,x+128+s*102,y+64,x+128+s*82,y+44,x+128+s*73,y+64,x+128+s*82,y+84)
      label(paper,87,x+128,y+70,String(n+1).padStart(2,'0'),145,5,'serif',600)
      for(const v of [14,114])pen('#d68745',2,x+13,y+v,x+243,y+v)
    }
    const r=random(2891)
    for(let i=0;i<135000;i++)rect(i%2?'#fff4a323':'#09142938',2048*r(),2048*r(),1.4+r()*1.6,.7+r()*1.6)
  })
}
export const ticket=id=>[id%4*512,1280+(id>>2)*128,512,128]
