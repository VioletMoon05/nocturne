import {cos,sin,TAU,random} from './draft.js'
import {print,tools} from './argentPrint.js'

const night='#0b1022', gold='#e6a96d', silk='#ffe6ac'
const bijou={ink:'#0d2431',light:'#b3fff4',tint:'#55d9cf',wash:'#116273',shade:'#183142'}
const carlton={ink:'#361323',light:'#ffdfb4',tint:'#ff7852',wash:'#bd3831',shade:'#661723'}

// Engraved seahorse and the Carlton fox. The same die is struck on the
// mirror over the entrance and in miniature on the enamel of the door.
function crest(g,supper,c){
  const {pen,poly,ring,fade}=tools(g)
  g.save()
  g.translate(384,384)
  ring(c.ink,0,0,384)
  ring(gold,0,0,376,6)
  ring(fade(-340,680,c.wash,c.ink,night),0,0,359)
  const ray=(a,r)=>[r*sin(a),-r*cos(a)]
  for(let j=0;j<80;j++) {
    const a=j*TAU/80
    poly(j%2?c.ink:c.shade,...ray(a,142),...ray(a-.026,350),...ray(a+.021,350))
    if(!(j%2))ring(j%4===0?c.light:gold,...ray(a,365),3.8)
  }
  ring(c.tint,0,0,288,4)
  ring(silk,0,0,262,2)
  if(supper) {
    // Theatre fox, with a white tie and a jigger raised to the lights.
    poly(night,-223,234,-126,161,-72,87,97,92,131,144,224,239,104,313,-55,308)
    for(const t of [-1,1]){
      poly('#983131',0,186,t*94,107,t*146,167,t*93,171,t*128,184,0,295)
      poly(gold,0,185,t*74,145,t*77,217)
      poly(silk,0,193,t*66,197,t*74,205)
    }
    ring('#c54934',2,189,13)
    poly('#dc4421',-155,-154,-195,-303,-48,-239,59,-222,225,-292,191,-135,221,-50,27,136,-69,71,-169,-35)
    poly('#ff8846',-155,-154,-110,-211,-50,-174,-124,-66,-153,-107)
    poly(c.light,-170,-266,-96,-224,-144,-177)
    poly('#ffb34b',60,-132,166,-214,128,-107,187,-62,44,43)
    poly(night,189,-250,136,-214,160,-144)
    poly('#fc6b31',-119,-98,18,-171,111,-99,23,76)
    poly('#ffc677',-147,-60,-48,-25,25,64,40,120,-81,64,-193,-31)
    poly(silk,44,20,202,-78,180,-14,222,-6,32,129)
    poly(night,102,73,19,127,-11,117,36,153,37,135)
    poly(night,5,53,26,45,56,49,27,77)
    for(const t of [-1,1]){
      g.save();g.translate(t*80+17,-47);g.scale(t,1)
      poly(night,-38,24,-6,-14,59,-30,18,5)
      pen(silk,5,-21,10,1,-9,34,-17)
      ring(night,-8,0,11)
      g.restore()
    }
    g.save()
    g.translate(-75,-184);g.rotate(-.22)
    poly(night,-183,-52,91,-108,73,5,-131,42)
    poly('#453034',-149,-59,-118,-66,-98,31,-126,34)
    pen(gold,10,-199,39,132,-15);pen(night,21,-197,28,130,-21)
    pen('#ce4835',20,-132,10,78,-29)
    g.restore()
    g.save()
    g.translate(-219,71);g.rotate(.25)
    pen(silk,6,0,3,0,134,-56,139,54,139)
    poly('#e79059',-84,-60,84,-60,0,28)
    pen(silk,8,-111,-84,0,29,111,-84,-111,-84)
    ring('#a6232d',-25,-56,16)
    pen(gold,5,-26,-60,-67,-118)
    g.restore()
  }else{
    ring('#ffcb83',16,-16,213)
    ring('#ffd994',16,-16,209,4)
    for(let i=0;i<14;i++){
      const y=i*23-140,w=Math.sqrt(213**2-(y+16)**2)
      pen('#d88945',3+i*.87,16-w,y,16+w,y)
    }
    g.save();g.translate(-36,-33);g.rotate(-.096)
    // Volute tail and overlapping plates on the spine.
    g.lineJoin=g.lineCap='round'
    const path=new Path2D('M -164 102 Q -98 53 -39 95 Q 11 129 -39 207 C -105 380 164 393 126 262 C 118 212 29 230 46 277')
    for(const [size,color] of [[70,night],[52,'#50afaf'],[24,c.light]]){
      g.lineWidth=size;g.strokeStyle=color;g.stroke(path)
    }
    poly(night,-174,162,-169,23,-101,-99,-99,-178,-40,-236,165,-206,247,-95,237,-24,101,-50,51,2,46,68,-35,180,-100,76)
    for(let j=0;j<8;j++){
      const a=j*.226
      poly(c.tint,-144*cos(a),37-215*sin(a),-252*cos(a),37-281*sin(a),-112*cos(a+.21),37-236*sin(a+.21))
    }
    poly('#269295',-149,115,-123,-1,-24,-130,68,-130,22,-15,-37,8,-13,96,-55,131,-117,43)
    poly('#206573',-124,-124,-175,-236,-68,-190,-83,-262,11,-219,72,-283,81,-197)
    poly(night,-103,-134,-61,-216,97,-222,134,-115)
    poly(c.light,-105,-132,-41,-199,91,-196,139,-113,233,-63,212,-34,109,-67,79,-48,39,-41,-28,-37)
    poly(c.tint,0,-160,91,-191,132,-106,218,-56,57,-111,-58,-118)
    pen(night,7,129,-84,222,-46)
    ring(night,50,-136,24);ring(gold,50,-136,17,4);ring('white',58,-145,5)
    for(let i=0;i<7;i++)pen(i%2?gold:c.light,7,-89-i*6,-61+i*18,-18-i*2,-37+i*22)
    g.restore()
    for(let j=0;j<6;j++){
      const r=8+5*j,y=-5+j*34,x=211+29*cos(j*.76)
      ring(c.wash,x,y,r);ring(c.light,x,y,r,3);ring(silk,x-r*.28,y-r*.46,r*.23)
    }
  }
  g.restore()
}

function blade(g,s,c){
  const {pen,poly,rect,ring,fade,label}=tools(g)
  rect(fade(0,1536,c.shade,c.ink,night,c.shade),0,0,256,1536)
  for(const x of [12,244]) {
    rect(gold,x,4,2.7,1528)
    rect(c.tint,x+(x>128?-11:11),16,4,1504)
  }
  const letters=s?'CARLTON':'BIJOU',sz=s?165:209
  const f=s?'Georgia, serif':'Arial, sans-serif'
  g.save()
  for(let j=0;j<letters.length;j++){
    const y=776+(j-(letters.length-1)/2)*(s?182:245)
    g.shadowColor=c.tint;g.shadowBlur=25
    label(c.light,sz,128,y,letters[j],183,0,f,600)
    if(s)continue
    g.font='600 '+sz+'px '+f
    g.shadowBlur=4;g.fillStyle=c.wash;g.fillText(letters[j],128,y,183)
    g.strokeStyle=c.light;g.lineWidth=7;g.strokeText(letters[j],128,y,183)
  }
  g.restore()
  for(const dir of [-1,1]){
    g.save();g.translate(128,dir>0?1461:74);g.scale(1,dir)
    for(let i=-1;i<2;i++)pen(gold,3,-87,15+i*12,0,45+i*12,87,15+i*12)
    poly(c.light,0,-51,43,-14,0,22,-43,-14)
    ring(c.wash,0,-16,13)
    g.restore()
  }
}
function legend(g,s,c){
  const {rect,label,pen,poly,fade}=tools(g)
  rect(fade(0,192,c.wash,c.ink,c.ink,night),0,0,1536,192)
  for(const y of [11,181])rect(gold,5,y,1526,3)
  label(silk,107,768,100,s?'SUPPER   CLUB':'THE  PEARL',1020,19,'Georgia,serif',600)
  for(const t of [-1,1]) {
    g.save();g.translate(t>0?1510:26,96);g.scale(-t,1)
    for(let k=-3;k<=3;k++)pen(c.tint,6,0,k*6,163-Math.abs(k)*31,k*17)
    poly(gold,126,0,170,-30,214,0,170,30)
    g.restore()
  }
}
function coffer(g,c){
  const {pen,poly,rect,ring}=tools(g)
  rect(c.ink,0,0,768,384)
  for(let i=0;i<7;i++){
    g.lineWidth=i<3?6:2;g.strokeStyle=i%2?gold:c.tint
    const a=i*10+8
    g.strokeRect(a,a,768-2*a,384-2*a)
  }
  for(const s of [-1,1]) {
    g.save();g.translate(384,192);g.scale(s,1)
    for(let j=-5;j<=5;j++){
      poly(j%2?gold:c.wash,0,0,99+Math.abs(j)*37,(j-.45)*21,99+Math.abs(j)*37,(j+.45)*21)
      pen(silk,3,137+Math.abs(j)*30,j*21,301,j*21)
    }
    pen(c.light,3,52,0,261,0)
    g.restore()
  }
  for(const [r,x] of [[74,gold],[64,night],[51,silk],[45,c.light]])ring(x,384,192,r)
}

function bill(g,s,c,j){
  const {pen,rect,poly,ring,label,fade}=tools(g)
  rect(fade(0,512,c.wash,c.ink,night),0,0,384,512)
  for(const off of [12,21]){
    g.lineWidth=off<16?5:2;g.strokeStyle=gold;g.strokeRect(off,off,384-2*off,512-2*off)
  }
  for(const t of [-1,1]){
    const x=192+t*148
    for(let i=0;i<4;i++)rect(gold,x-i*7*t,35,2.5,56-i*11)
  }
  const a=s?[['DINNER','À LA CARTE','Soup of the day','Devilled crab','Sole meunière','Poached pears','3/6'],['LATE  SET','THE FOXES','Kit Carlisle','Della Blue','The Creole Five','Piano & drums','11 pm']]:
    [['BIJOU','SALTWATER','Cultured pearls','Turquoise','Ear pendants','The pearl ring','1927'],['THE PEARL','WORKROOM','By appointment','Repairs','Hallmarking','Custom mounts','No 8']]
  label(silk,43,192,82,a[j][0],249,5,'Georgia,serif',600)
  label(c.light,27,192,141,a[j][1],279,4)
  for(let i=0;i<4;i++)label('#ffd3a5',32,192,209+46*i,a[j][i+2],273)
  for(const y of [170,389]) {
    pen(gold,2,66,y,318,y)
    poly(silk,178,y,192,y-10,206,y,192,y+10)
  }
  label(silk,48,192,441,a[j][6],158,3)
  for(const t of [-1,1])ring(c.light,192+t*105,441,6)
}
export function revelryPrint(){
  return print(2048,2048,g=>{
    const {rect}=tools(g)
    const at=(x,y,w,h,draw)=>{
      g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw();g.restore()
    }
    rect(night,0,0,2048,2048)
    for(const s of [0,1]){
      const c=s?carlton:bijou
      at(s*768,0,768,768,()=>crest(g,s,c))
      at(1536+256*s,0,256,1536,()=>blade(g,s,c))
      at(0,768+s*192,1536,192,()=>legend(g,s,c))
      at(s*768,1152,768,384,()=>coffer(g,c))
      for(let j=0;j<2;j++)at(s*768+384*j,1536,384,512,()=>bill(g,s,c,j))
    }
    const r=random(1925)
    for(let i=0;i<37000;i++)rect(i%3===0?'#03080b29':'#fff5cc19',r()*2048,r()*2048,1+r()*4,1.5)
  })
}
