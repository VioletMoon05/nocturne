import { Draft, TAU, HALF, sin, cos, random, tint } from './draft.js'
import { label } from './finishes.js'
import { lamp, fluted } from './ornament.js'
import { wineglass } from './supper.js'
import { fanPalm } from './palms.js'
import { wheel, hoop } from './movement.js'
import { stardustDome, stardustCartouche } from './gardenCupola.js'
import { decanter, bottleGlass } from './cellarGlass.js'
import { opalPolish } from './opalPolish.js'
import { enamel } from './opalGlass.js'

const ink=0x111724,blue=0x253353,silver=0x47567a,claret=0x4a1528
const gold=0xeca967,amber=0xffbd62,bone=0xffe3a5,bronze=0x7d4936
const jasper=0x143b42,copper=0xab6a40,graphite=0x151622

// The seven fluted supports leave a broad, unobstructed opening to
// the west. A wider pair of ribs springs from the head of this bay.
function ports(ctx,d,r) {
  const feet=[]
  for(let i=1;i<=7;i++){
    const a=i*TAU/8
    const x=r*sin(a),z=r*cos(a)
    feet.push([x,z])
    fluted(d,x,.006,z,3.82,.149,blue,10)
    ctx.nav.wall(...d.world(x,.006,z),.391,3.88,.391,true)
    d.column(x,.031,z,.211,.577,ink,'marble',.18,8)
    d.column(x,.608,z,.19,.052,copper,'metal',.184,8)
    d.column(x,.661,z,.181,.024,gold,'metal',.153,8)
    for(const s of [-1,1]) {
      d.rod([x+s*.105,.745,z+.105],[x+s*.095,3.301,z+.095],.008,copper,'metal',4)
    }
  }
  for(let i=0;i<7;i++){
    const [x,z]=feet[i],[u,v]=feet[(i+1)%7]
    const h=Math.hypot(x-u,z-v),yaw=Math.atan2(z-v,u-x)
    const broad=i===6
    d.at((x+u)*.5,0,(z+v)*.5,yaw,()=>{
      const spring=broad?2.246:2.587
      const height=3.72-spring
      d.block(0,3.71,0,h+.095,.237,.282,ink,'marble',.046)
      d.block(0,3.716,0,h+.126,.028,.304,gold,'metal',.037)
      d.block(0,3.909,0,h+.126,.029,.313,copper,'metal',.037)
      for(const [k,c,w] of [[1.02,bronze,.067],[.983,amber,.021],[.928,copper,.012]]){
        const p=Array.from({length:19},(_,j)=>{
          const a=(j/9-1)*HALF
          return [sin(a)*(h*.5-.078)*k,spring+height*cos(a)*k,0]
        })
        d.chain(p,w,c,k===.983?'lamp':'metal',5)
      }
      for(const s of [-1,1]) {
        for(let n=0;n<(broad?8:5);n++) {
          const a=n*.052+.036
          const high=3.719-spring-height*Math.sqrt(1-(1-2*a)**2)
          if(high<.094)continue
          d.block(s*(h*.5-.084-h*a),3.718-high,0,.024,high,.058,n%2?gold:bronze,'metal')
        }
      }
      if(broad) {
        d.block(0,3.288,0,2.213,.556,.147,jasper,'marble',.032)
        d.block(0,3.278,0,2.247,.021,.152,copper,'metal')
        d.block(0,3.819,0,2.247,.023,.152,gold,'metal')
        label(d,'STARDUST',0,3.301,.079,2.143,.498,0xffd48d)
        if(ctx.art)stardustCartouche(d)
      } else {
        const low=3.067+(i%2)*.226
        d.column(0,low,0,.009,3.724-low,copper,'metal',.011,6)
        d.column(0,low-.246,0,.051,.251,bone,'lamp',.104,8)
        d.column(0,low,0,.119,.064,bronze,'metal',.029,8)
        d.ball(0,low-.261,0,.039,.047,.039,gold,'metal',6)
        lamp(ctx,...d.world(0,low-.103,0),0xffb456,1.083,.296)
      }
    })
  }
}

function crown(ctx,d) {
  const base=4.067
  for(const [y,r,h,m,c,kind] of [
    [3.855,3.743,.108,3.967,blue,'marble'],[3.959,3.981,.022,3.981,gold,'metal'],
    [3.981,3.899,.061,3.854,ink,'marble'],[4.042,3.843,.025,3.841,copper,'metal']
  ]) d.column(0,y,0,r,h,c,kind,m,24,0,false)
  const n=28,levels=9
  const pt=(i,j,e=0)=>{
    const a=i*TAU/n,b=j*HALF/(levels+1)
    const r=3.821*cos(b)+e
    return [r*sin(a),base+1.967*sin(b)+e,r*cos(a)]
  }
  if(ctx.art)stardustDome(d)
  else for(let i=0;i<n;i++) {
    const rib=Array.from({length:levels+1},(_,j)=>pt(i,j,.012))
    d.chain(rib,i%2?.025:.046,i%2?bronze:copper,'metal',5)
    for(let j=0;j<levels;j++) {
      const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),e=pt(i,j+1)
      const rim=j===0||j===7
      const tone=rim?(i%2===0?0xeba362:0x884938):i%3===0?0x3b596d:i%3===1?0x344a69:0x425372
      d.face([a,b,c,e],tint(tone,1.28-.73*j/levels),'shade')
      if(j%2===0) d.rod(a,b,.017,ink,'metal',4)
      if(j===0||j===7) d.rod(e,c,.026,copper,'metal',5)
      if(j>=1&&j<=5&&i%2===0) {
        const x=.011+.239*sin((j-1)*Math.PI/5),y=.011+.239*sin(j*Math.PI/5)
        const stripe=[pt(i+.5-x,j,.005),pt(i+.5+x,j,.005),
          pt(i+.5+y,j+1,.005),pt(i+.5-y,j+1,.005)]
        d.face(stripe,i%4?0xa65c3b:0xf6b961,'shade')
      }
    }
  }
  d.column(0,5.977,0,.664,.077,copper,'metal',.641,24)
  d.column(0,6.054,0,.631,.074,ink,'marble',.554,16)
  d.column(0,6.128,0,.551,.133,bronze,'metal',.249,16)
  d.column(0,6.261,0,.206,.554,bone,'lamp',.148,8)
  d.column(0,6.814,0,.194,.36,copper,'metal',.024,8)
  d.ball(0,7.19,0,.054,.071,.054,gold,'metal',8)
  lamp(ctx,...d.world(0,6.523,0),0xffb055,2.428,.342)
  // A stepped opaline chandelier under the central lens.
  d.column(0,3.317,0,.024,2.686,bronze,'metal',.061,7)
  for(let j=0;j<3;j++) {
    const r=.244+.233*j,y=2.814+.18*j
    d.column(0,y,0,r,.191,bone,'lamp',r+.064,16)
    d.column(0,y-.016,0,r+.029,.031,bronze,'metal',r+.036,16)
    d.column(0,y+.177,0,r+.068,.026,copper,'metal',r+.07,16)
    for(let k=0;k<12;k++){
      const a=k*TAU/12
      d.rod([(r+.015)*cos(a),y,(r+.015)*sin(a)],[(r+.081)*cos(a),y+.176,(r+.081)*sin(a)],.009,bronze,'metal',4)
    }
  }
  d.ball(0,2.799,0,.057,.082,.057,amber,'lamp',8)
  lamp(ctx,...d.world(0,3.031,0),0xffb564,3.267,.274,5.43,1.137)
  ctx.nav.air(104.1,99.71,.6,7.982,3.58,7.982)
  ctx.nav.wall(104.1,98.739,.6,1.489,1.471,1.489,true)
}

function flute(d,x,y,z) {
  const n=22,fill=.196+.026*sin(x*1631+z*91)
  const p=(h,r,t)=>[x+r*sin(TAU*t/n),y+h,z+r*cos(TAU*t/n)]
  d.disc(x,y+.0004,z,.044,.04,0x332427,'shadow',12)
  d.column(x,y,z,.037,.004,0xdbcca2,'crystal',.033,n)
  d.column(x,y+.004,z,.004,.105,0xccbdac,'crystal',.0026,8)
  d.rod([x+.002,y+.004,z+.002],[x+.002,y+.11,z+.002],.00083,0xffdfa5,'shade',4)
  const profile=[[.108,.004],[.119,.013],[.14,.023],[.155,.027],[fill,.031],[.235,.032],[.257,.031]]
  const liquid=(j,i)=>{
    const a=TAU*j/n
    const f=.71+.31*sin(a*3+.153)+.164*cos(a*7)
    return tint([0x332026,0x803d23,0xe19144,0xcd7831,0xf7c076][i],f)
  }
  for(let j=0;j<n;j++){
    for(let i=1;i<profile.length;i++){
      const [h,r]=profile[i-1],[v,w]=profile[i]
      const face=[p(h,r,j),p(h,r,j+1),p(v,w,j+1),p(v,w,j)]
      if(i<=4)enamel(d,face,[liquid(j,i-1),liquid(j+1,i-1),liquid(j+1,i),liquid(j,i)])
      else d.face(face,0xbacaca,'crystal')
    }
    if(j===2||j===13||j===19){
      const side=profile.map(([h,r])=>p(h,r+.0007,j))
      d.chain(side,j===2?.0009:.00051,j===2?0xffdd90:0xdca765,'shade',4)
    }
  }
  d.disc(x,y+fill,z,.031,.031,0xf7b766,'shade',n)
  d.ring(x,y+fill,z,.031,.00087,0xf0c789,'metal',n)
  d.ring(x,y+.257,z,.031,.00081,bone,'metal',n)
}

function vintage(d,x,y,z,size,color) {
  d.column(x,y,z,.044*size,.201*size,color,'metal',.044*size,8)
  d.column(x,y+.199*size,z,.044*size,.061*size,color,'metal',.016*size,8)
  d.column(x,y+.26*size,z,.016*size,.102*size,copper,'metal',.012*size,8)
  d.column(x,y+.052*size,z,.045*size,.093*size,0xcca46f,'stone',.045*size,8)
  d.column(x,y+.151*size,z,.045*size,.017*size,claret,'velvet',.045*size,8)
  d.column(x,y+.346*size,z,.016*size,.026*size,gold,'metal',.015*size,8)
  d.ball(x,y+.377*size,z,.015*size,.01*size,.014*size,0xc09e77,'stone',6)
}

function cooler(d,x,y,z) {
  d.column(x,y,z,.094,.012,bronze,'metal',.1,14)
  d.column(x,y+.012,z,.087,.207,0x76849b,'metal',.15,14)
  d.ring(x,y+.218,z,.15,.011,gold,'metal',14)
  d.column(x,y+.213,z,.139,.007,0x45617f,'stone',.143,14)
  for(const h of [.034,.049,.179,.196]){
    d.ring(x,y+h,z,.087+(h-.012)*.305,.0038,h<.1?bronze:gold,'metal',14)
  }
  for(const s of [-1,1]) {
    const a=x+.132*s
    d.ball(a,y+.16,z,.035,.026,.035,bronze,'metal',6)
    d.chain([[a,y+.16,z],[a+.045*s,y+.147,z],[a+.051*s,y+.119,z],[a,y+.081,z]],.009,gold,'metal',5)
  }
  for(let j=0;j<9;j++){
    const a=TAU*j/9+.486
    d.block(x+.094*sin(a),y+.216,z+.092*cos(a),.048,.018+.024*sin(j)**2,.039,j%3?0xc0bfa2:0x96b5d9,'crystal',.009)
  }
  if(d.materials.bottleGlass)decanter(d,x+.014,y+.097,z,.048,.47,random(512),1.207)
  else vintage(d,x+.014,y+.088,z,1.075,jasper)
}

function tableLamp(ctx,d,x,y,z) {
  d.column(x,y,z,.078,.016,ink,'metal',.078,10)
  d.column(x,y+.015,z,.063,.033,copper,'metal',.041,10)
  d.column(x,y+.046,z,.019,.236,copper,'metal',.013,7)
  d.ball(x,y+.174,z,.029,.054,.029,gold,'metal',8)
  d.column(x,y+.214,z,.137,.174,bone,'lamp',.059,10)
  d.ring(x,y+.217,z,.137,.006,bronze,'metal',10)
  d.ring(x,y+.388,z,.059,.005,copper,'metal',10)
  for(let k=0;k<10;k++){
    const a=TAU*k/10
    d.rod([x+.137*sin(a),y+.214,z+.137*cos(a)],[x+.059*sin(a),y+.388,z+.059*cos(a)],.0034,copper,'metal',4)
  }
  d.ball(x,y+.413,z,.016,.024,.016,gold,'metal',6)
  lamp(ctx,...d.world(x,y+.273,z),0xffa842,1.327,.364,1.814,.728)
}

function bar(ctx,d) {
  const r=random(9422)
  const labels=random(7621)
  for(const [y,w,h,v,c,m] of [[0,4.796,.092,.852,ink,'marble'],[.092,4.67,.894,.728,jasper,'metal'],
    [.983,4.892,.044,.864,copper,'metal'],[1.028,4.978,.096,.947,0x938574,'slab'],
    [1.092,4.991,.021,.955,gold,'metal']])d.block(0,y,1.533,w,h,v,c,m,.126)
  for(let i=0;i<5;i++) {
    const x=(i-2)*.903
    d.block(x,.164,1.902,.821,.726,.019,copper,'metal')
    d.block(x,.177,1.917,.789,.697,.02,ink,'marble')
    d.block(x,.224,1.936,.699,.602,.012,0x18263a,'metal')
    for(let j=-3;j<=3;j++){
      d.rod([x,.243,1.95],[x+j*.11,.791-.043*Math.abs(j),1.95],.009,copper,'metal',4)
    }
    d.ball(x,.296,1.953,.077,.081,.022,gold,'metal',9)
    d.rod([x,.142,1.876],[x,.194,2.091],.027,bronze,'metal',6)
  }
  d.rod([-2.33,.192,2.09],[2.33,.192,2.09],.028,gold,'metal',7,.028,true)
  d.block(0,0,-1.77,4.53,.984,.619,ink,'marble',.092)
  d.block(0,.983,-1.771,4.591,.049,.74,copper,'metal')
  for(let j=-1;j<=1;j++) {
    const x=j*1.437
    d.block(x,.993,-1.989,1.39,1.7,.121,0x14243a,'metal',.037)
    for(const u of [-1,1])d.block(x+u*.682,1.013,-1.891,.043,1.717,.109,copper,'metal')
    for(let k=0;k<3;k++){
      const y=1.026+.548*k
      d.block(x,y,-1.786,1.413,.044,.374,bronze,'metal')
      d.block(x,y+.039,-1.759,1.379,.017,.337,amber,'lamp')
      for(let i=-3;i<=3;i++){
        if(r()<.152)continue
        const z=-1.746+r()*.122,scale=.746+r()*.342,color=[jasper,claret,graphite,bronze][Math.floor(r()*4)]
        if(ctx.art)decanter(d,x+.174*i,y+.064,z,.038+.009*labels(),.371*scale,labels,1.634)
        else vintage(d,x+.174*i,y+.057,z,scale,color)
      }
    }
    for(const h of [2.695,2.739,2.79])d.block(x,h,-1.912,1.414,.024,.236,h===2.739?gold:bronze,'metal')
  }
  for(const s of [-1,1]){
    tableLamp(ctx,d,2.102*s,1.125,1.546)
    cooler(d,1.617*s,1.125,1.301)
    flute(d,1.079*s,1.125,1.787)
    flute(d,1.342*s,1.125,1.684)
  }
  d.column(0,1.124,1.511,.262,.011,bronze,'metal',.27,24)
  d.ring(0,1.137,1.511,.256,.004,gold,'metal',24)
  d.ring(0,1.139,1.511,.125,.003,copper,'metal',24)
  for(let j=0;j<6;j++)flute(d,.179*sin(TAU*j/6),1.135,1.511+.179*cos(TAU*j/6))
  ctx.nav.wall(...d.world(0,0,1.533),.965,1.222,4.981)
  ctx.nav.wall(...d.world(0,0,-1.783),.794,2.791,4.581)
}

function cocktails(ctx,d,x,z,a,k) {
  d.at(x,96.006,z,a,()=>{
    d.column(0,0,0,.297,.035,graphite,'metal',.288,12)
    d.column(0,.034,0,.27,.039,bronze,'metal',.147,12)
    d.column(0,.071,0,.077,.824,jasper,'metal',.033,10)
    d.column(0,.764,0,.041,.129,copper,'metal',.228,10)
    d.column(0,.891,0,.47,.031,bronze,'metal',.47,18)
    d.column(0,.921,0,.466,.028,0x1d2737,'marble',.469,18)
    d.ring(0,.947,0,.469,.006,gold,'metal',20)
    tableLamp(ctx,d,-.15,.949,-.142)
    if(k){
      flute(d,-.192,.949,.154)
      flute(d,.007,.949,.241)
      cooler(d,.197,.949,-.102)
    } else {
      wineglass(d,.197,.949,.073,true,1.19)
      wineglass(d,-.07,.949,.18,true,1.11)
      vintage(d,.138,.949,-.179,.949,jasper)
    }
  })
  ctx.nav.wall(x,96,z,.967,1.382,.967,true)
}

// A brass planisphere on the back of the service cabinets. The columns
// and sight lines of the roof are repeated in the rings and hour marks.
function planisphere(d) {
  d.at(0,0,-2.089,Math.PI,()=>{
    d.block(0,.061,-.027,4.543,2.686,.078,ink,'marble',.034)
    d.block(0,.153,.019,4.394,2.461,.024,bronze,'metal')
    d.block(0,.183,.036,4.317,2.403,.027,0x15283e,'metal')
    for(const s of [-1,1]){
      d.block(2.029*s,.269,.062,.024,2.184,.024,copper,'metal')
      for(const y of [.279,2.472])d.block(s*1.24,y,.065,1.647,.011,.019,gold,'metal')
      d.block(s*1.517,1.334,.067,.79,.019,.021,copper,'metal')
      for(let j=0;j<5;j++){
        const y=.553+.103*j,x=1.73-.133*j
        d.chain([[s*.696,1.202,.076],[s*x,y,.076],[s*x,2.656-y,.076],
          [s*.696,1.487,.076]],.009,j%2?copper:gold,'metal',5)
      }
    }
    const y=1.36
    wheel(d,0,y,.073,.939,.044,0x101937,'metal',64)
    for(const [r,w,c] of [[.943,.024,gold],[.88,.007,copper],[.761,.014,copper],[.549,.006,bronze]]){
      hoop(d,0,y,.084,r,w,c,'metal',64)
    }
    for(let k=0;k<72;k++) {
      const a=TAU*k/72
      const p=r=>[r*sin(a),y+r*cos(a),.086]
      d.rod(p(.877),p(k%6?.843:.782),k%6?.004:.011,gold,'metal',4)
    }
    for(const s of [-1,1]) {
      const p=Array.from({length:49},(_,j)=>{
        const a=TAU*j/48
        return [.609*cos(a)+.154*sin(a),y+s*(.447*cos(a)-.187*sin(a)),.087]
      })
      d.chain(p,.008,copper,'metal',4)
    }
    const stars=[[-.474,.077],[-.369,.299],[-.227,.125],[-.132,.031],[.069,-.123],[.321,-.316],[.515,-.107],[.29,.07]]
    d.chain(stars.map(([x,h])=>[x,y+h,.093]),.006,gold,'metal',4)
    for(let i=0;i<stars.length;i++) {
      const [x,h]=stars[i],r=i%3===0?.072:.036
      wheel(d,x,y+h,.101,r*.304,.012,bone,'lamp',8)
      d.rod([x-r,y+h,.102],[x+r,y+h,.102],.007,amber,'metal',4)
      d.rod([x,y+h-r,.102],[x,y+h+r,.102],.007,amber,'metal',4)
    }
    wheel(d,.244,y+.364,.111,.157,.013,amber,'lamp',32)
    wheel(d,.296,y+.412,.115,.146,.006,0x15152a,'metal',32)
    label(d,'STARDUST',0,2.327,.067,1.371,.254,bone)
  })
}

// The leeward corner shelters a continuous curved banquette. Its seams,
// buttons and brass piping follow the same radii as the seat and back.
function crescent(ctx,d) {
  const r=random(65672)
  for(const [x,z,a,s] of [[101.089,10.634,1.047,-1],[106.827,6.994,-2.199,1]]){
    d.at(x,96,z,a,()=>fanPalm(ctx,d,s,r,true))
  }
  d.at(104.056,96.006,9.639,0,()=>{
    const n=19,start=-.918,sweep=3.406
    const p=(k,r,y)=>{
      const a=start+sweep*k/n
      return [r*sin(a),y,r*cos(a)]
    }
    const band=(r1,r2,y,h,c,kind='velvet')=>{
      for(let i=0;i<n;i++){
        const a=p(i,r1,y),b=p(i,r2,y),u=p(i+1,r1,y),v=p(i+1,r2,y)
        const A=p(i,r1,y+h),B=p(i,r2,y+h),U=p(i+1,r1,y+h),V=p(i+1,r2,y+h)
        d.face([a,A,U,u],c,kind)
        d.face([b,v,V,B],c,kind)
        d.face([A,B,V,U],tint(c,1.14),kind)
        if(i===0)d.face([a,b,B,A],c,kind)
        if(i===n-1)d.face([u,U,V,v],c,kind)
      }
    }
    band(1.483,2.049,.003,.144,ink,'metal')
    band(1.441,2.067,.147,.029,copper,'metal')
    band(1.419,2.069,.176,.149,claret)
    band(1.375,2.077,.325,.147,0x812342)
    band(1.885,2.078,.472,.549,0x581931)
    band(1.898,2.081,1.021,.013,copper,'metal')
    for(let j=0;j<n;j++){
      const a=start+sweep*(j+.5)/n
      d.at(1.897*sin(a),0,1.897*cos(a),a,()=>{
        d.solid(0,.473,0,[[.169,.021],[-.169,.021],[-.166,-.026],[-.111,-.073],
          [0,-.091],[.111,-.073],[.166,-.026]],.499,j%2?0x731e33:0x671a2e,'velvet',1.049)
        d.ball(0,.706,-.091,.021,.022,.017,gold,'metal',7)
      })
      d.rod(p(j,1.379,.473),p(j,1.866,.473),.004,claret,'velvet',4)
      const center=p(j+.5,1.738,0)
      ctx.nav.wall(...d.world(...center),.789,1.067,.789,true)
    }
    for(const [rad,y,w,c] of [[1.381,.462,.016,0x9a4b3d],[1.389,.368,.007,copper],[1.871,.988,.039,claret],[1.862,.969,.008,gold]]){
      d.chain(Array.from({length:n+1},(_,j)=>p(j,rad,y)),w,c,'metal',5)
    }
    for(const a of [start,start+sweep]){
      d.at(1.663*sin(a),0,1.663*cos(a),a,()=>{
        d.block(0,.463,0,.177,.172,.626,claret,'velvet',.069)
        d.rod([0,.648,-.278],[0,.648,.284],.104,0x812342,'velvet',10,.106,true)
        wheel(d,0,.648,-.278,.082,.021,copper,'metal',14)
      })
    }
    // Coffee table, two waiting glasses and an engraved ice pail.
    d.column(0,0,0,.329,.048,graphite,'metal',.296,14)
    d.column(0,.048,0,.129,.449,jasper,'metal',.058,10)
    d.column(0,.497,0,.059,.081,copper,'metal',.359,12)
    d.column(0,.578,0,.521,.047,ink,'marble',.521,24)
    d.ring(0,.614,0,.522,.011,copper,'metal',24)
    d.ring(0,.626,0,.471,.003,gold,'metal',24)
    tableLamp(ctx,d,.188,.627,.198)
    cooler(d,-.151,.627,-.11)
    for(const [x,z] of [[.099,.327],[.353,.072]])flute(d,x,.627,z)
    ctx.nav.wall(...d.world(0,0,0),1.064,1.013,1.064,true)
  })
}

export function cupola(ctx) {
  if(ctx.art)ctx.materials.bottleGlass??=bottleGlass()
  const broad=new Draft(opalPolish(ctx,'crest'),'The Observatory • champagne pavilion')
  const detail=new Draft(opalPolish(ctx,'salon'),'The Observatory • Stardust bar')
  const point=[104.1,96,.6,-HALF]
  broad.at(...point,()=>{
    ports(ctx,broad,3.539)
    crown(ctx,broad)
  })
  detail.at(...point,()=>{
    bar(ctx,detail)
    planisphere(detail)
  })
  crescent(ctx,detail)
  for(const [x,z,a,k] of [[88.736,10.433,1.94,1],[96.577,9.003,.44,0],
    [98.892,-9.297,-2.348,1],[104.531,-8.051,1.032,0]])cocktails(ctx,detail,x,z,a,k)
  const glass=broad.finish(ctx.scene),counter=detail.finish(ctx.scene)
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    const dist=(p.x-104.1)**2+(p.y-96)**2+(p.z-.6)**2
    glass.visible=dist<167**2
    counter.visible=dist<51**2
  })
  return [glass,counter]
}
