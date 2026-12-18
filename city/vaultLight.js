import * as THREE from 'three'
import { HALF, TAU, sin, cos, random, BRONZE } from './draft.js'
import {lamp} from './ornament.js'
import { glassChannels, marqueeGlass } from './ballroomLetters.js'

const gilt=0xd39a61,amber=0xffcd88,verdigris=0x203c47,ebony=0x121426
// Antique leaded lights and the gold leaf frieze share a single atlas.
// The upper semicircle spans the full lantern. Its copper ribs are three
// dimensional and cast a second silhouette as the viewer crosses the roof.
function vitreous(){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=c.height=1536
  const g=c.getContext('2d'),rnd=random(1934)
  const gold=g.createLinearGradient(0,0,1536,128)
  ;['#b67b40','#ffdb9a','#955838','#ffecab','#bc733e','#ffda98','#b66437'].forEach((v,i)=>gold.addColorStop(i/6,v))
  function path(pts,fill,stroke,w=2){
    g.beginPath()
    pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
    if(fill){g.closePath();g.fillStyle=fill;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
  }
  function dot(x,y,r,col){
    g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=col;g.fill()
  }
  g.fillStyle='#13222c';g.fillRect(0,0,1536,1536)
  g.save()
  g.beginPath();g.rect(0,0,1536,765);g.clip()
  const pt=(i,r)=>[768+r*sin(i*Math.PI/20-HALF),764-r*cos(i*Math.PI/20-HALF)]
  for(let i=0;i<20;i++){
    const base=g.createLinearGradient(...pt(i+.5,48),...pt(i+.5,769))
    ;['#8b3b22','#ce6d39','#ffc37a',i%2?'#dd9147':'#f7b568','#783939','#183a48','#723e37'].forEach((v,j)=>base.addColorStop(j/6,v))
    path([pt(i,0),pt(i,790),pt(i+1,790)],base,'#191622',5)
    const gem=(r0,rm,r1,w,col,border='#231824')=>path([pt(i+.5,r0),pt(i+.5-w,rm),pt(i+.5,r1),pt(i+.5+w,rm)],col,border,4)
    gem(176,445,551,.46,i%2?'#ffe5ad':'#efa74e')
    gem(274,440,474,.25,i%2?'#d66b38':'#ffe9ac','#935332')
    gem(479,557,718,.47,'#204352')
    gem(532,601,681,.29,'#77a6a0','#c18953')
    dot(...pt(i+.5,606),15,'#1e2236')
    dot(...pt(i+.5,606),8,'#ffcf77')
    path([pt(i,657),pt(i+.5,705),pt(i+1,657),pt(i+1,723),pt(i,723)],'#dc8552','#29182b',4)
    path([pt(i,673),pt(i+.5,722),pt(i+1,673)],null,'#ffd989',5)
    gem(5,172,310,.36,'#efad63')
  }
  for(const r of [127,198,462,717,735,752]){
    g.beginPath();g.arc(768,764,r,Math.PI,TAU);g.strokeStyle='#351c29';g.lineWidth=7;g.stroke()
    g.strokeStyle='#c18b50';g.lineWidth=2;g.stroke()
  }
  g.restore()
  // Repeating palmette band, chased into a dark bronze ground.
  for(let j=0;j<6;j++){
    const x=128+j*256
    for(let i=-5;i<=5;i++){
      const a=i*.217
      const leaf=(t,r)=>[x+sin(t)*r,y-cos(t)*r],y=970
      path([leaf(a,29),leaf(a-.099,118),leaf(a,158-Math.abs(i)*5),leaf(a+.099,118)],gold,'#492c24',2)
      path([leaf(a,42),leaf(a,117)],null,'#753d28',2)
    }
    for(const s of [-1,1]){
      const u=x+128*s
      path([[x,964],[u,891],[u,962],[x,978]],'#1b313a',gold,4)
      path([[x+43*s,963],[u,917],[u,929]],gold)
      dot(u,951,13,'#cf854a')
      dot(u,951,7,'#4b1827')
    }
  }
  for(const y of [783,794,983,995])path([[0,y],[1536,y]],null,gold,4)
  // Glass channel lettering. The two inset strokes form the centre of a
  // gilded return; the shaped dark fascia and studded edges are physical.
  const enamel=g.createLinearGradient(0,1010,150,1346)
  ;['#1a1827','#5d1f2a','#210f1c','#381621','#110d15'].forEach((v,i)=>enamel.addColorStop(i/4,v))
  g.fillStyle=enamel;g.fillRect(0,1010,1536,328)
  glassChannels(g)
  for(const y of [1030,1040,1314,1324])path([[18,y],[1518,y]],null,gold,3)
  for(const x of [56,1480])path([[x,1088],[x+21,1176],[x,1264],[x-21,1176]],gold)
  for(let i=0;i<48000;i++){
    const x=rnd()*1536,y=rnd()*1536
    g.fillStyle=i%2?'#ffe2a61d':'#190c2244'
    g.fillRect(x,y,1+rnd()*5,1+rnd()*3)
  }
  const map=new THREE.CanvasTexture(c)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=8
  return map
}

export function installVault(ctx){
  const map=vitreous()
  const material=(name,emissive,metal)=>ctx.ink(0xffffff,{name,map,vertexColors:true,side:THREE.DoubleSide,lit:.37,emissive,metal})
  ctx.materials.vaultOpal=material('Lantern • opal and amber',.66,.09)
  ctx.materials.vaultFrieze=material('Lantern • beaten copper',.32,.32)
  ctx.materials.vaultType=material('Lantern • ruby glass',.82,.09)
}

function plaque(d,x,y,z,w,h,top,bottom,kind='vaultFrieze',color=0xffffff){
  const a=1-bottom/1536,b=1-top/1536
  d.panel(x,y,z,w,h,color,kind,[[.001,a],[.999,a],[.999,b],[.001,b]])
}

export function vaultedGlass(d,point,span,n){
  for(const s of [-1,1]){
    const z=s*span
    const uv=(i,r)=>[.5+.498*r*sin(i*Math.PI/n-HALF),.503+.495*r*cos(i*Math.PI/n-HALF)]
    for(let j=0;j<n;j++){
      const a=point(j,z),b=point(j+1,z)
      d.face([point(j,z,0),a,b],0xffffff,'vaultOpal',[uv(j,0),uv(j,1),uv(j+1,1)])
      const border=s*.078+z
      d.rod(point(j,border,.185),point(j,border,.983),.032,0x402331,'metal',5,.053)
      const joint=point(j,border,.929)
      d.ball(...joint,.065,.056,.052,gilt,'metal',6)
      const wings=[point(j,border,.852),point(j+.5,border,.933),point(j+1,border,.852)]
      d.chain(wings,.024,gilt,'metal',4)
    }
    for(const [r,col,t] of [[.18,amber,.034],[.275,BRONZE,.04],[.606,gilt,.027],[.927,BRONZE,.05],[1.047,gilt,.039]]){
      const arc=Array.from({length:n+1},(_,i)=>point(i,z+s*.096,r))
      d.chain(arc,t,col,'metal',5)
    }
  }
  const apex=point(n/2,0)[1]
  for(const [y,r,h,col] of [[-.006,.397,.12,verdigris],[.114,.281,.085,gilt],[.199,.195,.446,BRONZE],[.645,.219,.047,gilt]]){
    d.column(0,apex+y,0,r,h,col,'metal',r,12)
  }
  d.ball(0,apex+.87,0,.183,.234,.183,amber,'lamp',10)
  d.column(0,apex+1.054,0,.118,.714,gilt,'metal',.014,8)
}

export function portal(ctx,d){
  marqueeGlass(d)
  plaque(d,0,3.858,.994,4.391,.727,1014,1334,'vaultType')
  for(const [y,w,c] of [[3.717,4.87,BRONZE],[3.773,4.762,gilt],[4.661,4.755,gilt],[4.731,4.86,BRONZE]]){
    d.block(0,y,.055,w,.056,.943,c,'metal',.086)
  }
  plaque(d,0,3.687,1.015,4.584,.121,777,1001)
  d.block(0,3.653,.522,4.699,.024,.969,0x47242c,'metal',.073)
  for(let i=-8;i<=8;i++){
    const x=.266*i
    d.column(x,3.614,.836,.077,.044,BRONZE,'metal',.089,8)
    d.ball(x,3.605,.836,.052,.047,.052,0xffe5ae,'lamp',8)
  }
  for(const s of [-1,1]){
    // Rounded posts capped by fluted torch shades at the door.
    const x=2.847*s
    for(const y of [1.955,2.031,2.624,2.744])d.column(x,y,.314,.149,.026,gilt,'metal',.151,12)
    for(let i=0;i<8;i++){
      const a=TAU*i/8
      d.rod([x+.148*cos(a),1.96,.314+.148*sin(a)],[x+.127*cos(a),2.754,.314+.127*sin(a)],.013,BRONZE,'metal',4)
    }
    for(const y of [.404,.551,3.106,3.197,3.416]){
      d.column(1.985*s,y,0,.285,.023,gilt,'metal',.291,16)
    }
    for(let i=0;i<4;i++){
      const y=4.776+i*.057,w=1.885-.299*i
      if(s===1)d.block(0,y,.094,w,.036,.54,i===0?gilt:BRONZE,'metal',.012)
      d.block(s*(1.44+.125*i),4.712,.127,.074,.429-.09*i,.245,gilt,'metal')
    }
  }
}

export function westFront(ctx,d){
  const step=(53.798-37.436)/4
  // Local zero is the outer glass line; the stone stops at .21.
  d.at(37.436,96,-36.658,0,()=>{
    podium(d,step)
    for(let i=0;i<4;i++)d.at((i+.5)*step,0,0,0,()=>{
      bayReveal(d)
      d.block(0,.196,.254,3.111,.717,.072,verdigris,'marble',.028)
      plaque(d,0,.39,.296,2.974,.423,777,1000,'vaultFrieze',0x987c6f)
      for(const y of [.244,.324,.861,.928,6.188,6.251]){
        d.block(0,y,.297,3.179,.025,.075,gilt,'metal',.011)
      }
      d.block(0,6.337,.241,3.021,.268,.219,ebony,'metal')
      plaque(d,0,6.351,.354,2.928,.24,777,1000,'vaultFrieze',0xb19079)
      // Each vertical ray is capped with a chevron and a set-in glass chip.
      for(let j=-4;j<=4;j++){
        const x=j*.309,y=7.748-.16*Math.abs(j)
        d.block(x,y-.066,.355,.239,.039,.108,gilt,'metal',.016)
        d.face([[x-.093,y-.086,.408],[x,y-.226,.408],[x+.093,y-.086,.408]],0xdda86b,'shade')
      }
      for(const s of [-1,1]){
        const x=1.307*s
        d.block(x,1.146,.295,.023,4.871,.036,gilt,'metal')
        for(const y of [1.231,1.373,5.73,5.875])d.block(x,y,.308,.081,.046,.074,BRONZE,'metal',.013)
      }
    })
    for(let i=0;i<4;i++)d.at(step*i,0,0,0,()=>{
      pilaster(ctx,d)
      d.block(0,1.983,.956,.306,1.621,.137,0x392431,'metal',.056)
      for(let j=-1;j<=1;j++){
        const h=1.011-.372*Math.abs(j),b=2.818-h*.5
        d.column(j*.11,b,1.05,.055,h,j?0xd98542:0xffcc81,'lamp',.051,8)
        d.column(j*.11,b+h,1.05,.073,.148,gilt,'metal',.014,8)
        d.column(j*.11,b-.161,1.05,.013,.161,BRONZE,'metal',.073,8)
      }
    })
    // Keep the cast-bronze crown continuous over the asymmetric doorway.
    d.at(10.564,0,0,0,()=>{
      for(const [y,depth,height,c] of [[7.856,.31,.061,BRONZE],[7.941,.332,.031,gilt],[8.336,.314,.049,gilt],[8.397,.392,.116,verdigris],[8.513,.465,.041,BRONZE],[8.724,.508,.051,gilt],[9.014,.53,.068,BRONZE],[9.297,.809,.039,gilt],[9.545,.817,.041,BRONZE]]){
        d.block(0,y,depth-.119,21.668,height,.24,c,'metal',.018)
      }
      for(let j=-3;j<=3;j++){
        plaque(d,j*3.06,8.026,.327,3.057,.291,777,1000)
        plaque(d,j*3.06,8.798,.573,3.057,.202,777,1000,'vaultFrieze',0xbd9c89)
      }
      for(let i=-33;i<=33;i++){
        d.block(.32*i,8.556,.315,.112,.159,.215,i%3?BRONZE:gilt,'metal',.017)
        if(i%2===0)d.block(.32*i,8.557,.421,.066,.044,.019,0xd68e4f,'shade')
      }
    })
  })
}


// Both the wall lights and the recessed sill lights cast grazing light onto
// the returns. Bake only that static component into the surface vertices.
// Ambient and moving lights still run through the shared stone shader.
function wash(d,points,colors,kind='stone'){
  d.face(points,0xffffff,kind)
  const rgb=d.batch(kind).rgb
  const first=rgb.length-3*points.length
  for(let i=0;i<points.length;i++){
    const color=new THREE.Color(colors[i])
    const k=first+i*3
    rgb[k]*=color.r
    rgb[k+1]*=color.g
    rgb[k+2]*=color.b
  }
}

const blueStone=0x344059, reveal=0x10121e, moonEdge=0x526180

// The girders sit on the same centres as the pilasters above. Broader
// corner pads tie the roof terrace into the hotel rather than the bridge.
function podium(d,step){
  for(let i=0;i<4;i++){
    d.at((i+.5)*step,0,0,0,()=>{
      const w=step-.748
      // The fascia steps out below the terrace. A raking soffit leads down
      // into a dark recessed span, with wider returns on the load axes.
      const half=w/2
      d.block(0,-1.128,1.715,w,.504,.371,0x171b2d,'stone',.04)
      wash(d,[[-half,-1.118,1.907],[half,-1.118,1.907],[half,-.618,1.907],[-half,-.618,1.907]],
        [0x282c45,0x282c45,0x0b0b15,0x0b0b15])
      for(const s of [-1,1]){
        const u=half*s
        d.block(s*(half-.018),-.265,1.582,.051,.261,.771,0x252338,'stone')
        const a=[u,-.142,1.974],b=[u*.924,-.626,1.89]
        const points=[b,[0,-.626,1.89],[0,-.142,1.974],a]
        const col=[0x16131f,0x302638,0xb6794c,0x664136]
        if(s>0){points.reverse();col.reverse()}
        wash(d,points,col,'marble')
      }
      d.block(0,-.173,1.973,w,.147,.174,blueStone,'marble',.056)
      d.block(0,-.185,1.988,w-.064,.038,.069,0x995435,'metal')
      d.block(0,-.099,2.061,w-.215,.029,.013,0xb27442,'shade')
      d.block(0,-.054,1.694,w+.11,.066,.776,moonEdge,'stone',.049)
      // The wearing surface is inset from the capstones and catches only
      // reflected light from the salon windows.
      wash(d,[[-half,.008,1.296],[half,.008,1.296],[half,.008,.315],[-half,.008,.315]],
        [0x29334b,0x29334b,0x725045,0x725045],'marble')
    })
  }
  for(let i=0;i<=4;i++){
    const x=i*step
    // Do not encroach on the landing where the footbridge meets the doors.
    if(x>15)continue
    d.at(x,0,0,0,()=>{
      d.block(0,-1.677,1.573,.591,.873,.459,0x22314b,'stone',.075)
      d.block(0,-1.338,1.644,.716,.561,.489,0x151a2f,'stone',.068)
      d.block(0,-.896,1.652,.84,.797,.821,blueStone,'marble',.102)
      d.block(0,-.288,1.646,1.019,.302,.971,moonEdge,'stone',.093)
      d.block(0,-.334,1.697,.943,.045,.879,BRONZE,'metal',.042)
      d.block(0,.014,1.128,.857,.248,1.716,0x273049,'marble',.083)
      d.block(0,.262,1.179,.891,.077,1.637,0x46526b,'stone',.056)
      for(const s of [-1,1]){
        const p=s*.378
        const pts=[[p,-1.493,1.78],[p,-1.493,1.537],[p,-.376,1.537],[p,-.376,2.133]]
        if(s<0)pts.reverse()
        d.face(pts,0x3c4861,'stone')
      }
      wash(d,[[-.378,-1.493,1.78],[.378,-1.493,1.78],[.378,-.376,2.133],[-.378,-.376,2.133]],
        [0x192339,0x192339,moonEdge,moonEdge],'stone')
    })
  }
}

function pilaster(ctx,d){
  // Broaden the jambs, leaving the old bronze flutes in the side reveals.
  d.block(0,.331,.539,.85,5.689,.367,0x262431,'stone',.057)
  for(const s of [-1,1]){
    const p=s*.256,q=s*.418
    const levels=[[.381,0x242838,0x0d1421],[1.687,0x745043,0x372537],
      [2.809,0xc58b54,0x80504a],[4.227,0x735245,0x433242],[5.962,0x18213b,0x0d1023]]
    for(let i=0;i<levels.length-1;i++){
      const [y,a,b]=levels[i],[top,c,e]=levels[i+1]
      const pts=[[p,y,.912],[q,y,.698],[q,top,.698],[p,top,.912]]
      const colors=[a,b,e,c]
      if(s<0){pts.reverse();colors.reverse()}
      wash(d,pts,colors,'marble')
    }
    d.block(s*.249,.423,.907,.042,5.485,.041,0xa0754e,'metal',.01)
  }
  d.block(0,.407,.792,.497,5.54,.216,0x28384b,'marble',.042)
  for(const [y,w,h,z,c] of [
    [.015,1.084,.31,1.144,0x273248],[.325,.973,.094,1.072,0x956646],
    [.419,.923,.213,1.016,0x34425c],[.632,.872,.082,.95,0x192036],
    [5.711,.856,.228,.961,0x1b243a],[5.939,.948,.092,1.005,0x996348],
    [6.031,1.028,.273,1.116,0x384159],[6.304,1.127,.082,1.152,0x17223c]]){
    d.block(0,y,.5*(z+.243),w,h,z-.243,c,'marble',.083)
  }
  d.block(0,6.386,.502,.712,1.58,.632,blueStone,'marble',.103)
  d.block(0,7.966,.6,.945,.36,.769,0x293044,'stone',.101)
  d.block(0,8.326,.603,1.16,.19,.833,moonEdge,'stone',.074)
  // Splayed stone brackets pick up the cornice where the pier ends.
  wash(d,[[-.58,8.515,1.017],[.58,8.515,1.017],[.714,9.087,1.209],[-.714,9.087,1.209]],
    [0x44536a,0x44536a,0x181f30,0x181f30],'stone')
  for(const s of [-1,1]){
    const pts=[[s*.58,8.515,1.017],[s*.58,8.515,.319],[s*.714,9.087,.319],[s*.714,9.087,1.209]]
    d.face(s>0?pts:pts.reverse(),0x364056,'stone')
  }
  d.block(0,9.087,.775,1.548,.204,1.019,moonEdge,'marble',.076)
  d.block(0,9.291,.775,1.358,.375,.891,blueStone,'marble',.061)
  d.block(0,9.666,.769,1.469,.113,.976,moonEdge,'stone',.071)
  lamp(ctx,...d.world(0,2.841,1.27),0xff9a4b,2.61,.363,2.61,1.025)
}

function bayReveal(d){
  // A deep stone sill and beveled side jambs recess the existing glazing.
  d.block(0,.85,.484,3.334,.218,.629,0x23354a,'marble',.067)
  d.block(0,1.068,.468,3.306,.078,.692,moonEdge,'stone',.056)
  d.block(0,5.865,.442,3.311,.192,.397,reveal,'stone',.047)
  d.block(0,6.041,.513,3.392,.119,.553,blueStone,'marble',.06)
  for(const s of [-1,1]){
    const levels=[[1.146,0x48333a],[2.731,0xab6b42],[4.361,0x61423d],[5.874,0x1a1626]]
    for(let j=0;j<levels.length-1;j++){
      const [y,c]=levels[j],[h,v]=levels[j+1]
      const p=[[s*1.32,y,.283],[s*1.59,y,.709],[s*1.59,h,.709],[s*1.32,h,.283]]
      const colors=[reveal,c,v,reveal]
      if(s<0){p.reverse();colors.reverse()}
      wash(d,p,colors,'stone')
    }
  }
}
