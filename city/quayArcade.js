import { sin, cos, TAU } from './draft.js'
import { enamel, glassDrop, aureole } from './opalGlass.js'
import { brass, bronze, gold, night, sides, blue, soot, lantern, gem, pearl, overhead, anthemion } from './quayCraft.js'
import { nameplate, spill, casework, gildedLamella, pierFlame } from './quayShops.js'
import { flowerBox, garland } from './quayBouquets.js'

const oxblood=0x632434,oldRose=0xff7a74,aqua=0x9ee1d6,olivine=0x487450
const plum=0x4a2245,persian=0x276685,blush=0xffaa7a
const suits=['paper','pen','verne']

// The three bookshops have the same narrow bay module. A cut moon, a
// two-tone nib and an unfolded volume distinguish the different houses.
function book(d,house,x,y,z,r) {
  d.at(x,y,z,0,()=>{
    const step=TAU/16
    if(house==='paper'){
      const moon=(j,k,v)=>[r*(k*cos(j*step)+v),r*sin(j*step),.015]
      for(let j=4;j<12;j++){
        const a=moon(j,1,0),b=moon(j+1,1,0)
        const m=moon(j,.357,.027),n=moon(j+1,.357,.027)
        enamel(d,[a,b,n,m],[gold,pearl,aqua,gold])
      }
      glassDrop(d,.53*r,.243*r,.032,.63*r,1.079*r,aqua,blue)
    }else if(house==='pen'){
      const p=(w,h,k=0)=>[w*r,h*r,k*r]
      for(const side of sides){
        const a=p(0,1,.29),b=p(side*.624,-.247),c=p(side*.311,-.81),e=p(0,-.81,.19)
        enamel(d,[a,b,c,e],[pearl,side<0?gold:bronze,side<0?bronze:aqua,brass])
      }
      d.rod(p(0,-.076,.167),p(0,-.076,.401),.109*r,night,'metal',7,.103*r,true)
      d.rod(p(0,-.111,.332),p(0,.901,.328),.022*r,night,'metal',4)
    }else{
      for(const s of sides){
        const p=(w,h,k=0)=>[w*s*r,h*r,k*r]
        enamel(d,[p(.024,-.68),p(.924,-.54),p(.924,.614),p(.024,.406)],[bronze,gold,pearl,brass])
        for(let j=0;j<3;j++)d.rod(p(.124,.223-.237*j,.021),p(.816,.324-.234*j,.021),.016*r,soot,'metal',4)
      }
    }
  })
}

function books(ctx,d,detail,house) {
  const c=house==='paper'?aqua:house==='pen'?blush:pearl
  const col=house==='verne'?oxblood:house==='pen'?persian:blue
  for(const s of sides){
    if(!detail){
      const u=s*6.014
      d.block(u,4.318,.341,3.424,1.865,.537,night,'marble',.111)
      d.block(u,4.362,.631,3.178,1.763,.061,col,'metal',.028)
      d.block(u,4.434,.677,3.017,1.616,.041,soot,'metal')
      book(d,house,u,5.238,.731,.685)
      for(const q of sides){
        const x=u+q*1.206
        d.panel(x,4.722,.746,.031,1.051,brass,'shade')
        gem(d,x,5.229,.773,.081,.178,c)
      }
      if(house!=='verne'){
        const v=s*3.71
        d.block(v,5.96,.671,.476,.274,1.492,bronze,'metal',.037)
        d.rod([v,5.049,.302],[v,5.994,1.334],.049,brass,'metal')
        d.rod([v,5.402,.874],[v,6.068,.874],.031,bronze,'metal')
        lantern(ctx,d,v,5.19,.874,.187,c)
        overhead(ctx,d,v,4.809,.702,.559,1.434,1.485)
      }
      continue
    }
    for(let j=1;j<=3;j++)casework(d,s*(j+.5)*3.017,8,col)
    pierFlame(ctx,d,s*3.017,2.409,.182,c,1.371)
    const x=s*9.616
    const words=house==='verne'?[16,17]:house==='pen'?[18,13]:[5,12]
    nameplate(d,s<0?words[0]:words[1],x,4.936,.59,2.949)
    for(const v of [4.471,5.735])gildedLamella(d,x,v,.424,2.882,.218,9,c)
    for(const j of [-1,1])d.block(x+j*1.624,4.386,.321,.071,1.69,.296,bronze,'metal')
    d.block(s*2.512,2.149,.311,.485,.107,.307,bronze,'metal',.034)
    d.block(s*2.512,3.424,.361,.481,.081,.391,brass,'metal',.046)
    for(const j of [-1,1])d.rod([s*2.512+.197*j,2.096,.438],[s*2.512+.19*j,3.447,.446],.014,brass,'metal',4)
    aureole(d,s*2.511,2.971,.556,1.644,3.419,c,.143)
  }
  if(detail) {
    for(let j=-5;j<5;j++){
      const x=(j+.5)*.542
      d.column(x,3.491,1.479,.061,.179,bronze,'metal',.127,8)
      d.column(x,3.449,1.479,.069,.061,pearl,'shade',.086,8)
    }
    spill(d,0,1.631,6.394,4.684,c,.127)
    d.block(0,3.731,1.882,6.984,.404,.137,night,'metal',.046)
    for(const h of [3.758,4.074])d.block(0,h,1.961,6.896,.043,.053,brass,'metal',.012)
    gildedLamella(d,0,3.818,1.979,6.881,.219,31,c)
  }
}

function florist(ctx,d,detail,house){
  const light=house==='violetta'?0xcc87d1:oldRose
  const p=house==='violetta'
  for(const s of sides){
    const x=s*7.413
    if(!detail){
      d.block(x,5.873,.314,8.57,.204,.892,blue,'marble',.071)
      d.block(x,6.069,.371,8.617,.064,.973,brass,'metal',.037)
      d.rod([x,5.547,.659],[x,5.986,.659],.041,brass,'metal')
      lantern(ctx,d,x,5.481,.684,.182,light)
      overhead(ctx,d,x,5.084,.41,8.62,1.069,.889)
      continue
    }
    for(let j=0;j<3;j++){
      const u=s*(j+1.5)*3.016
      casework(d,u,p?7:5,olivine)
      if(j!==1)flowerBox(d,u,p?7:5,p,17*house.length+j+18*s)
    }
    garland(d,x,5.773,.708,7.945,44106+57*s,p)
    nameplate(d,p?(s<0?11:21):(s<0?0:8),x,4.617,.679,2.614)
    const u=3.049*s
    pierFlame(ctx,d,u,2.107,.178,light,1.317)
    for(const j of [1,2,3]) {
      const q=j*3.016*s
      anthemion(d,q,4.49,.376,.416,light)
    }
    spill(d,x,.761,5.538,3.842,light,.172)
  }
}

function boutique(ctx,d,detail,house) {
  const pink=house==='laMode'
  const c=pink?oldRose:house==='aurore'?blush:aqua
  const col=pink?plum:house==='aurore'?oxblood:blue
  for(const s of sides){
    if(!detail&&house!=='aurore'){
      const x=9.114*s
      d.block(x,4.297,.434,1.273,2.031,1.038,col,'marble',.076)
      d.block(x,4.397,.961,1.163,1.85,.107,night,'metal',.041)
      for(let j=0;j<5;j++)d.block(x+(j-2)*.161,4.604,1.041,.071,1.457,.073,brass,'metal',.019)
      anthemion(d,x,4.696,1.159,.606,c)
      d.block(x,6.179,.498,1.447,.226,1.24,bronze,'metal',.067)
      d.column(x,6.387,.769,.255,.397,soot,'marble',.111,8)
      lantern(ctx,d,x,7.091,.769,.219,c)
      overhead(ctx,d,x,4.267,.55,1.505,3.359,1.247)
      continue
    }
    if(!detail)continue
    for(let j=1;j<=3;j++){
      const u=(j+.5)*s*3.017
      casework(d,u,4,col,c)
      const top=3.428
      for(let k=0;k<5;k++){
        const v=u+.349*(k-2), y=top+.128*cos(k*1.56)
        d.rod([v,y,.331],[v,4.09,.331],.009,bronze,'metal',4)
        glassDrop(d,v,y,.351,.083,.203,k%2?c:gold,col)
      }
      d.block(u,4.094,.236,2.163,.079,.229,bronze,'metal',.032)
    }
    pierFlame(ctx,d,3.017*s,2.079,.17,c,1.38)
    spill(d,s*2.347,.65,3.614,4.214,c,.124)
    if(house==='aurore'){
      nameplate(d,s<0?1:20,s*9.751,5.094,.523,3.299)
      continue
    }
    const x=5.024*s
    nameplate(d,pink?(s<0?6:9):(s<0?7:19),x,5.041,.546,2.663)
    d.block(x,4.829,.131,3.317,.112,.622,brass,'metal',.044)
    d.block(x,5.599,.131,3.051,.067,.622,bronze,'metal',.028)
    for(let i=0;i<3;i++){
      const h=4.957+i*.184
      d.panel(s*10.723,h,.344,1.869,.028,i===1?c:bronze,'shade')
    }
  }
}

function recordShop(ctx,d,detail){
  if(detail){
    for(const s of sides){
      nameplate(d,s<0?4:15,s<0?-7.426:8.761,4.957,.536,2.998)
      pierFlame(ctx,d,3.017*s,2.197,.17,oldRose,1.152)
      for(let j=1;j<=3;j++)casework(d,s*(.5+j)*3.017,6,oxblood)
      spill(d,s*2.413,1.328,4.34,3.742,oldRose,.159)
    }
    return
  }
  // Waveform in the strip above the old record store. Preserve the
  // original title and the illuminated dial at the east end of the sign.
  d.block(0,6.014,.263,16.673,.168,.766,soot,'metal',.078)
  for(let j=-35;j<=35;j++){
    const t=j/35,h=.133+(.477+.914*cos(8.44*t)**2)*(.67+.33*cos(3.213*j))
    const x=j*.227
    d.block(x,6.136,.443,.149,h,.239,bronze,'metal',.032)
    d.panel(x,6.16,.569,.046,h-.034,j%2?blush:oldRose,'shade')
  }
  overhead(ctx,d,0,6,.373,16.72,1.711,.58)
}

export function gallery(ctx,d,detail,house){
  if(suits.includes(house))books(ctx,d,detail,house)
  else if(house==='violetta'||house==='market')florist(ctx,d,detail,house)
  else if(house==='records')recordShop(ctx,d,detail)
  else boutique(ctx,d,detail,house)
}
