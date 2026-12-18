import {cos,sin,HALF,TAU,tint,rounded} from './draft.js'
import {glint} from './tidework.js'
import {waterLevel} from './river.js'
import {paint} from './lapidary.js'
import {bend} from './terminalCraft.js'

const coal=0x0d1423,steel=0x2a3547,salt=0x9e8d88,red=0x9c2019,wine=0x641322
const nickel=0xcea472,brass=0xd58442,gold=0xffcd76,bronze=0x723326,ivory=0xecd1b6
const mint=0x81e2de,warm=0xffe2ac,side=[-1,1]

// Clinker-laid boats, keel to the crown of the canvas. Height is relative
// to the davit pins on the boat deck. These sections are shared by the
// canvas, hull, straps and rubbing strake so the falls line up at both ends.
const stations=[[-3.864,0,.447],[-3.719,.378,.319],[-3.352,.677,.193],[-2.877,.842,.121],
  [-2.14,.947,.057],[-1.115,1.021,.019],[0,1.053,0],[1.095,1.028,.011],
  [2.14,.957,.053],[2.791,.837,.102],[3.231,.667,.164],[3.681,.302,.349],[3.931,0,.514]]
const lines=[
  [-.18,.163],[-.083,.46,0x382334],[.126,.75,0x8f593e],
  [.326,.886,0xb8916e],[.717,1,ivory],[.839,1.036,red],
  [.927,1.041,bronze],[.993,.989,0xf4ac6a],[1.157,.784,salt],
  [1.34,.073,0x726367],[1.354,0,0x8f7664]
]
function boat(ctx,d,cx,number){
  d.at(cx,15.869,10.214,0,()=>{
    for(const wind of side){
      for(let j=1;j<stations.length;j++) {
        const pt=(k,v,extra=0)=>{
          const [x,r,h]=stations[k],[rise,u]=lines[v]
          return [x,rise+h*(1.2-rise*.498),wind*(r*u+extra)]
        }
        const keel=k=>[stations[k][0],-.257+stations[k][2]*1.236,0]
        const bottom=[keel(j-1),keel(j),pt(j,0),pt(j-1,0)]
        d.face(wind>0?bottom:bottom.reverse(),0x41282a,'shell')
        for(let u=1;u<lines.length;u++){
          const p=[pt(j-1,u-1),pt(j,u-1),pt(j,u),pt(j-1,u)]
          const color=u>=8&&number%2===1?tint(lines[u][2],.617):lines[u][2]
          d.face(wind<0?p.reverse():p,color,u>=8?'cloth':'shell')
        }
        // The strap plates lie across the breadth of the boat.
        if(Math.abs(stations[j][0])===2.14){
          const loop=u=>pt(j,u,.033)
          const grip=[]
          for(const u of [0,2,4,6,7,8,9])grip.push(loop(u))
          d.chain(grip,.046,0x65382b,'cloth',4)
          const [x,y,z]=loop(6)
          d.block(x,y-.139,z,.154,.173,.097,nickel,'nickel')
        }
      }
    }
    for(const s of side) {
      const u=2.14*s
      // A bent quadrantal davit with an open web and the two visible
      // chains passing through a block, back to the boat's lifting eye.
      d.block(u,-1.018,-.628,.702,.414,1.224,steel,'metal',.124)
      d.block(u,-.897,-.13,.273,.89,.289,ivory,'shell',.036)
      d.block(u,1.876,-2.669,.449,.873,.749,bronze,'metal',.129)
      const path=[[1.94,-2.768],[3.248,-2.483],[3.924,-1.881],[4.173,-1.072],[4.126,.277]]
      const inside=[[2.429,-2.173],[3.117,-1.986],[3.481,-1.644],[3.759,-.934],[3.992,.216]]
      const points=p=>p.map(([h,z])=>[-z,h,0])
      d.at(u,0,0,HALF,()=>{
        bend(d,points(path),.133,ivory,'shell')
        bend(d,points(inside),.067,salt,'shell')
      })
      for(let i=0;i<4;i++)d.rod([u,...inside[i]],[u,...path[i+1]],.052,bronze,'metal',4)
      d.rod([u-.183,4.046,.197],[u+.183,4.046,.197],.221,steel,'metal',8,.221,true)
      for(const z of [.041,.262])d.rod([u,4.06,z],[u,2.071,z*.56],.034,nickel,'metal',5)
      d.column(u,1.777,.074,.113,.292,bronze,'nickel',.133,6)
      for(const v of side)d.rod([u,1.873,.076],[u,1.031,v*.96],.032,steel,'nickel',4)
    }
    // Registration slash on the starboard quarter.
    d.at(-2.486,.517,.9,-.132,()=>{
      d.block(0,0,.025,.514,.263,.093,steel,'shell',.032)
      d.panel(0,.079,.098,.365,.044,ivory,'nickel')
      for(const s of side)d.panel(.168*s,.174,.097,.051,.051,brass,'nickel')
    })
    glint(ctx,d,0,-.957,1.184,warm,.678)
  })
}

function deckCrane(ctx,d,x,y,rake){
  // Paired lattice derricks rather than a second mast at each end.
  d.at(x,y,0,0,()=>{
    d.block(0,.019,4.269,2.787,1.113,2.576,steel,'shell',.34)
    d.column(0,.838,4.269,.882,.452,bronze,'metal',.741,9)
    d.column(0,1.239,4.269,.684,1.174,ivory,'shell',.414,8)
    const point=(t,h,z)=>[rake*7.216*t,2.022+4.487*t+h,4.269-1.071*t+z]
    for(const s of side){
      d.rod(point(0,0,s*.416),point(1,0,s*.212),.121,brass,'nickel',6)
      d.rod(point(0,.738,s*.303),point(1,.416,s*.139),.098,red,'metal',5)
      for(let j=0;j<10;j++){
        const p=k=>point(k*.1,k%2===0?0:.739-.031*k,s*(k%2===0?.416-.021*k:.301-.015*k))
        d.rod(p(j),p(j+1),.063,ivory,'shell',4)
      }
      d.rod(point(1,.33,s*.13),[-rake*7.283,12.773,0],.037,salt,'nickel',4)
    }
    const [u,v,w]=point(1,0,0)
    d.rod([u,v,w-.247],[u,v,w+.241],.289,steel,'metal',8,.231,true)
    d.rod([u,v,w],[u,v-3.732,w],.049,steel,'metal',4)
    d.column(u,v-3.863,w,.218,.239,brass,'metal',.133,6)
    bend(d,[[u,v-3.751,w],[u,v-4.148,w],[u-rake*.258,v-4.196,w],[u-rake*.339,v-4.071,w]],.054,nickel,'nickel')
    d.column(0,2.43,4.272,.228,.326,tint(warm,2.731),'glass',.187,6)
    glint(ctx,d,0,2.546,4.336,warm,1.032,2.461,.58)
  })
}

function columnCap(d,x,y,z,s){
  d.column(x,y,z,.499,.24,bronze,'nickel',.527,10)
  d.column(x,y+.232,z,.467,.919,ivory,'shell',.453,10)
  d.column(x,y+1.111,z,.52,.104,nickel,'nickel',.51,10)
  const profile=[[-.342,1.084,.453],[-.262,1.466,.469],[-.074,1.694,.502],
    [.178,1.786,.528],[.591,1.798,.693],[.727,1.798,.719],[.794,1.798,.623],[.363,1.798,.414]]
  // Goose-neck ventilator mouths face outboard and slightly forward.
  d.at(x,y,z,s*.742,()=>{
    const ring=profile.map(([v,h,r],j)=>{
      const ang=Math.min(1,j/3.75)*HALF
      return Array.from({length:14},(_,k)=>{
        const a=k*TAU/14
        return [r*cos(a),h+r*sin(a)*sin(ang),v-r*sin(a)*cos(ang)]
      })
    })
    for(let j=1;j<ring.length;j++)for(let k=0;k<14;k++){
      const n=(k+1)%14
      d.face([ring[j-1][k],ring[j-1][n],ring[j][n],ring[j][k]],
        j>=7?red:j>=5?brass:ivory,j>=5?'nickel':'shell')
    }
    d.face(ring.at(-1),wine,'shell')
  })
}

function musicRoom(ctx,d,x){
  d.at(x,17.819,0,0,()=>{
    d.solid(0,.024,0,rounded(8.822,8.941,1.886),.564,bronze,'metal')
    d.solid(0,.588,0,rounded(8.581,8.723,1.832),.267,ivory,'shell')
    const up=[.851,1.187,1.772,2.118,2.542]
    const radius=[3.952,3.868,3.491,2.914,1.779]
    const p=(i,j)=>[radius[j]*cos(i*TAU/20),up[j],radius[j]*sin(i*TAU/20)]
    for(let i=0;i<20;i++)for(let j=0;j<4;j++){
      const lo=i%2?0x136075:0x20465d,hi=j>2?0x98e1d1:0x617f94
      paint(d,[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)], [lo,hi,hi,lo],'glass')
      if(!j)d.at(0,0,0,-i*TAU/20,()=>bend(d,up.map((y,k)=>[radius[k],y,0]),.071,brass,'nickel'))
      if(j===2)d.rod(p(i,j),p(i+1,j),.066,bronze,'nickel',5)
    }
    d.column(0,2.517,0,1.837,.218,nickel,'nickel',1.386,16)
    d.column(0,2.721,0,1.218,.353,gold,'glass',.917,12)
    d.column(0,3.074,0,.941,.329,bronze,'metal',.311,12)
    d.column(0,3.376,0,.183,.391,warm,'glass',.039,7)
    for(const s of side)columnCap(d,3.817*s,-.041,5.599,s)
    glint(ctx,d,0,1.946,3.983,mint,1.028,3.346,.319)
  })
}

export function shipFittings(ctx,d) {
  for(const [i,x] of [-36.958,-28.424,-19.836,-11.341,8.449,16.973,25.492].entries())boat(ctx,d,x,i)
  for(const x of [-10.78,10.982])musicRoom(ctx,d,x)
  deckCrane(ctx,d,-57.444,9.659,-1)
  deckCrane(ctx,d,53.056,9.911,1)
  for(const [x,y,z] of [[-33.789,20.269,3.184],[35.462,20.863,4.31]]){
    d.column(x,y,z,.347,.194,bronze,'nickel',.344,7)
    d.column(x,y+.196,z,.274,.381,tint(warm,2.739),'glass',.241,7)
    d.column(x,y+.581,z,.311,.174,nickel,'nickel',.102,8)
    glint(ctx,d,x,y+.33,z,warm,.911,2.607,.412)
  }
  // A shade around the bridge wings, radar-free and open to the rain.
  d.solid(35.821,17.769,0,rounded(12.548,20.227,2.506),.539,steel,'shell')
  d.solid(35.821,18.311,0,rounded(12.467,20.342,2.515),.123,ivory,'shell')
  d.block(35.806,18.438,9.996,9.118,.653,.136,steel,'shell')
  d.block(35.806,19.087,9.991,9.213,.079,.168,nickel,'nickel')
  for(const x of [31.926,35.714,39.469]){
    d.rod([x,14.793,8.817],[x,17.841,9.671],.097,ivory,'shell',8,.122)
    d.rod([x,17.603,9.611],[x,17.603,6.442],.131,steel,'metal',6,.223)
    d.rod([x,16.741,9.397],[x,17.682,7.222],.084,bronze,'nickel',6,.127)
    d.column(x,17.576,9.642,.212,.219,nickel,'nickel',.346,8)
    for(const s of side)d.rod([x,16.828,9.399],[x+s*1.161,17.827,9.589],.068,nickel,'nickel',5)
  }
  for(let j=-4;j<=4;j++){
    const x=35.806+j*.939
    d.block(x,18.485,10.079,.058,.593,.102,bronze,'nickel')
    d.rod([x,19.123,10.003],[x,19.416,10.003],.039,ivory,'metal',6)
  }
  d.rod([31.482,19.412,10.004],[40.074,19.412,10.004],.059,nickel,'nickel',8,.059,true)
  for(const s of side){
    d.block(35.809+s*4.381,18.408,9.393,.144,1.002,1.326,bronze,'metal',.061)
    d.column(35.809+s*4.381,19.437,9.582,.194,.344,tint(mint,2.426),'glass',.177,6)
  }
}

// A rolled oval shell, aft rake, folded black lip and recessed flues.
// Three uplights sit on the boiler casing. Interpolate their wash over
// each sheet, leaving a narrow blue shoulder at the aft edge.
export function trunk(ctx,d,x,h,rose) {
  const base=17.826,rake=.159,n=38
  const rows=[
    [0,4.73],[.787,4.627,steel],[1.387,4.133,bronze],[1.631,4.074,nickel],
    [2.188,3.863,coal],[2.46,3.836,0x9a201d],[4.131,3.813,0xc7291c],
    [h-6.757,3.812,0xe33b1e],[h-5.311,3.816,0xdf3121],
    [h-5.174,3.861,bronze],[h-4.962,3.882,0xfd7341,1],
    [h-4.645,3.898,0xffcc68,1],[h-4.43,3.882,0xfb6b2f,1],
    [h-4.271,3.835,bronze],[h-3.307,3.819,0xaf2a1e],
    [h-3.128,3.954,bronze],[h-2.967,3.974,coal],[h-.718,3.891,0x151323],
    [h-.461,4.048,steel],[h-.264,4.049,gold],[h-.062,3.988,bronze],
    [h,3.746,coal],[h-.003,3.203,steel],[h-1.779,3.076,coal]
  ]
  const point=(u,v,t)=>[x-rake*u+1.17*v*cos(t),base+u,v*.804*sin(t)]
  const dye=(tone,t,k,burn)=>{
    const aft=.29+.69*Math.max(0,cos(t-.716))
    const uplight=Math.exp(-5.4*(cos(t)-.413)**2)+.37*Math.exp(-9*(cos(t)+.64)**2)
    const f=.218+.777*aft+uplight*(1.149-.517*k/h)
    return tint(tone,burn?.751+.65*aft:f)
  }
  for(let j=1;j<rows.length;j++){
    const [a,r]=rows[j-1],[b,q,c,burn]=rows[j]
    const batch=d.batch(burn?'glass':'shell'),start=batch.p.length/3
    for(let k=0;k<=n;k++){
      const angle=TAU*k/n
      const nx=cos(angle)/1.17,nz=sin(angle)/.804,dy=(r-q)/Math.max(.037,Math.abs(a-b))+nx*rake
      const inv=1/Math.hypot(nx,dy,nz)
      for(const [v,u] of [[a,r],[b,q]]){
        d.vertex(batch,...point(v,u,angle),nx*inv,dy*inv,nz*inv,dye(c,angle,v,burn),angle*1.832,v*.473)
      }
      if(k<n){
        const i=start+2*k
        batch.i.push(i,i+1,i+3,i,i+3,i+2)
      }
    }
  }
  const tail=x-rake*h
  d.disc(tail+.26,base+h-1.76,0,3.651,2.466,0x090712,'metal',28)
  for(const s of side){
    for(const [i,r,c] of [[4.812,.239,bronze],[5.246,.129,ivory]]){
      d.rod([x+i*s,base+.036,0],[tail+i*s,base+h-(i>5?2.217:.429),0],r,c,'metal',8,r*.857,true)
    }
    for(const k of [2.627,4.533,8.882,h-3.082]){
      d.block(x-rake*k+4.589*s,base+k,0,1.588,.196,.567,bronze,'nickel',.122)
    }
    for(const a of [1,-1])d.rod([x-rake*h+3.316*s,base+h-3.221,1.59*a],[x+6.239*s,base+.132,6.281*a],.041,bronze,'metal',4)
    // Hinged flood lamps under the enamel badge.
    d.block(x+2.628*s,base+.022,5.517,.492,.619,.381,steel,'metal',.093)
    d.rod([x+2.628*s,base+.521,5.564],[x+2.378*s,base+.967,5.268],.34,bronze,'metal',9,.412,true)
    d.rod([x+2.378*s,base+.967,5.268],[x+2.346*s,base+1.01,5.23],.389,tint(warm,1.972),'glass',9,.383,true)
    glint(ctx,d,x+2.478*s,base+1.153,5.267,0xf46d2a,.944,3.853,.423)
  }
  const emblemY=base+h-5.87,mid=x-rake*(h-5.87)
  for(const [z,r,c,k] of [[2.492,2.293,steel,'metal'],[3.248,2.151,nickel,'nickel'],[3.378,2.009,coal,'shell']]){
    d.rod([mid,emblemY,z-.861],[mid,emblemY,z+.087],r,c,k,32,.957*r,true)
  }
  rose(d,mid,emblemY,3.531,1.685)
  glint(ctx,d,mid,emblemY,3.863,0xff7143,1.462,6.141,.233)
  return [0,tail,base+h+waterLevel,2.173]
}
