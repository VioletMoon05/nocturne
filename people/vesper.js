import * as THREE from 'three'
import { Form, TAU, cos, sin, abs, min, max, sqrt, mix, clamp, tint } from './form.js'
import { waterStocks } from '../city/tideSkin.js'

// Waterline at y=0. Station ordinates are, in order, distance forward,
// half beam at the rail, sheer, chines, keel, and amount of tumblehome.
// The cockpit sole is below the waterline and masked by the hull.
const stations=[
  [-3.29,.734,.444,-.041,-.146,.126],
  [-3.18,.786,.45,-.05,-.158,.111],
  [-2.74,.879,.461,-.081,-.201,.097],
  [-2.25,.958,.469,-.095,-.242,.075],
  [-1.7,1.017,.48,-.114,-.287,.044],
  [-1.21,1.059,.496,-.118,-.321,.014],
  [-.53,1.084,.523,-.113,-.365,-.017],
  [0,1.075,.545,-.10,-.385,-.034],
  [.62,1.026,.556,-.088,-.4,-.056],
  [1.28,.934,.563,-.064,-.398,-.084],
  [1.8,.819,.573,-.033,-.376,-.103],
  [2.23,.702,.59,.008,-.349,-.12],
  [2.63,.56,.612,.067,-.298,-.137],
  [2.96,.424,.636,.126,-.215,-.149],
  [3.24,.283,.665,.201,-.134,-.15],
  [3.48,.135,.697,.284,.004,-.109],
  [3.638,.024,.727,.429,.18,-.02],
  [3.67,.003,.738,.608,.526,0]
]
function at(z) {
  let i=1
  while (i<stations.length-1 && z>stations[i][0])i++
  const A=stations[i-1],B=stations[i],t=clamp((z-A[0])/(B[0]-A[0]))
  const before=stations[max(0,i-2)],after=stations[min(stations.length-1,i+1)]
  const p=[z]
  for(let k=1;k<6;k++) {
    const a=(B[k]-before[k])*(B[0]-A[0])/(B[0]-before[0])
    const b=(after[k]-A[k])*(B[0]-A[0])/(after[0]-A[0])
    p.push(mix(A[k],B[k],t*t*(3-2*t))+t*(1-t)*((1-t)*a-t*b))
  }
  return p
}
const stern=-3.29,fore=3.67
const rounding=.181,tail=-1.706,dash=.028
const leather=0x451d24,welt=0x8c4342,weltLow=0x271223
const nickel=0xa9a0a3,bright=0xe0cfa9,brass=0x8b5532,blue=0x243054,black=0x100f19
const both=[-1,1]
const range=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i))
const rows=stations.slice(1).flatMap((r,i)=>{
  const n=max(2,Math.ceil((r[0]-stations[i][0])*8))
  return Array.from({length:n},(_,j)=>at(mix(stations[i][0],r[0],j/n)))
})
rows.push(at(fore))

function deckY(r,x) {
  return r[2]+.076*(1-(x/r[1])**2)*min(1,r[1]/.45)
}
function opening(z) {
  const cut=max(0,rounding-min(z-tail,dash-z))
  return .849-rounding+sqrt(max(0,rounding**2-cut**2))
}
function deckX(z,x,raise=0) {
  const r=at(z)
  return [x,deckY(r,x)+raise,z]
}
function section(r,s,p) {
  const [z,width,edge,chine,,slip]=r
  const b=width+slip
  const c=clamp((z-2.71)/.962),a=clamp((-2.56-z)/.73)
  const rake=(edge-chine)*.34*c+.056*a
  const y=mix(chine,edge,p),arc=sin(Math.PI*p)
  return [s*(mix(b,width,p)+.028*arc*min(width/.294,1)),y,z-(1-p)*rake]
}
function sweep(g,pts,width,color,n=9,steps=0) { g.stroke(pts,width,color,n,steps) }

function hull(wood,trim,base) {
  const last=rows.length-1
  const band=[0,.068,.211,.382,.568,.775,.957,1]
  for(const s of both) {
    for(let k=0;k<band.length-1;k++){
      const tone=[0x31191e,0x542521,0x693523,0x6b2e21,0x62241b,0x5b211b,0x341219][k]
      wood.grid(2,last,(_,j,i)=>section(rows[j],s,mix(band[k],band[k+1],(s>0?i:2-i)/2)),
        (_,j,i,p)=>tint(tone,0x2d1921,(i===1?.02:.103)+.086*sin(13.92*p[2]+.501*k)),false)
    }
    const edge=rows.map(row=>section(row,s,1))
    const lip=rows.map(row=>section(row,s,.955))
    const stripe=rows.map(row=>section(row,s,.097))
    const bilge=rows.map(row=>section(row,s,.021))
    sweep(trim,edge,.017,bright,11)
    sweep(trim,lip,.0043,brass,5)
    sweep(trim,stripe,.012,nickel,8)
    sweep(trim,bilge,.0048,brass,6)
    for(const h of [.382,.574,.775])
      sweep(wood,rows.map(row=>section(row,s,h)),.0021,0x2e1715,5)
    gunwale(trim,s)
    base.grid(3,last,(_,j,i)=>{
      const r=rows[j],t=(s>0?i:3-i)/3
      const h=section(r,s,0)
      return [h[0]*t,mix(r[4],h[1],t**1.25),h[2]-.144*(1-t)*clamp((r[0]-2.75)/.921)]
    },(_,j,i)=>i===1?0x471521:0x370d1d,false)
  }
  wood.grid(12,10,(_,j,i)=>{
    const u=1-2*i/12
    const sectionPoint=section(rows[0],u,j/10)
    sectionPoint[1]+=.076*(1-u*u)*j/10
    sectionPoint[2]-=.056*(1-u*u)
    return sectionPoint
  },(_,j)=>tint(0x6d2e20,0x2b151d,1-j*.052),false)
  for(const p of [0,.107,1])sweep(trim,range(18,t=>{
    const u=t*2-1,pt=section(rows[0],u,p)
    pt[1]+=p*.076*(1-u*u)
    pt[2]-=.056*(1-u*u);return pt
  }),p===1?.015:.008,nickel)
  for(const s of both){
    const end=section(rows[0],s,0)
    base.patch([end,[0,rows[0][4],end[2]],[0,end[1],end[2]-.057]],0x381422)
    sweep(trim,range(8,t=>section(rows[0],s,t)),.008,nickel)
    const x=s*.511
    trim.sweep([[x,.037,-3.22,.058],[x,.037,-3.363,.049],[x,.037,-3.412,.047]],.05,nickel,18)
    trim.sweep([[x,.037,-3.411],[x,.037,-3.419]],.041,black,18)
    for(const x0 of [x-.08,x+.08])trim.oval(x0,.16,-3.348,.009,.009,.007,bright)
  }
  // Moulded stem and brass wear strip following the rake of the bow.
  trim.sweep(range(13,t=>{
    const p=section(rows[last-1],1,t)
    return [0,p[1],p[2]+.028,.021+.01*t]
  }),.017,nickel,10)
}

// Pinstriping, air intake and badges fitted to the actual tumblehome.
// Both lifted bows and the curved transom throw a flat applique off the hull.
function gunwale(trim,s){
  const gold=0xf3b763,ruby=0x6d2120
  function side(z,h,r=.004){
    const p=section(at(z),s,h)
    p[0]+=s*r
    return p
  }
  const trail=rows.filter(r=>r[0]<3.49)
  for(const [h,w,c] of [[.827,.0036,brass],[.858,.0053,gold],[.912,.0061,nickel]]){
    sweep(trim,trail.map(r=>side(r[0],h,.0032)),w,c,5)
  }
  for(let j=-10;j<=10;j++){
    const p=side(j*.296,.931,.0063)
    trim.oval(...p,.0041,.0064,.0064,bright,6,4)
  }
  const line=(z,h,w,f,tone)=>{
    const points=range(24,t=>side(z+cos(t*TAU)*w,h+sin(t*TAU)*f,.0069))
    sweep(trim,points,.0068,tone,6)
  }
  // The recessed ventilation grille above the stern quarter.
  const z=-2.477
  trim.grid(18,2,(a,j)=>side(z+cos(a)*.291*j*.5,.672+sin(a)*.126*j*.5,.0044),black)
  line(z,.672,.291,.126,nickel)
  for(let i=-4;i<=4;i++){
    const u=z+i*.056,h=.12*sqrt(1-(i*.196)**2)
    sweep(trim,[side(u-.025,.672-h,.012),side(u+.025,.672+h,.012)],.0081,brass,6)
  }
  const anchor=2.034
  line(anchor,.643,.074,.124,gold)
  trim.grid(20,1,(a,j)=>side(anchor+cos(a)*.074*j,.643+sin(a)*.124*j,.0052),ruby)
  sweep(trim,[side(anchor-.044,.696,.011),side(anchor,.571,.011),side(anchor+.044,.696,.011)],.0079,gold,6)
  for(let j=0;j<3;j++){
    const point=anchor-.066+j*.006
    const h=.702-j*.059
    sweep(trim,range(12,t=>side(point-(.456-.131*j)*t,h+.039*t,.007)),.0071,j===1?nickel:gold,6)
  }
}

function foredeck(wood,trim) {
  // The perimeter covering boards wrap around quarter-sawn planks. Each
  // half of the deck terminates cleanly on the lip of the cockpit cutout.
  const tailRows=rows.filter(r=>r[0]<tail).concat([at(tail)])
  const frontRows=[at(dash),...rows.filter(r=>r[0]>dash)]
  const middle=range(38,t=>at(mix(tail,dash,t)))
  function head(row,s,x) {
    return [s*x,deckY(row,x),row[0]]
  }
  function endDeck(segment,bow) {
    const n=segment.length-1
    for(const s of both) {
      const end=r=>r[1]*.866
      for(let board=0;board<8;board++) {
        const tone=[0x753522,0x63271a,0x6d2c1c,0x5c2018,0x6e2e20,0x672615,0x773823,0x62291c][board]
        function edge(r,u) {
          const w=end(r)
          const t=u*.125
          const ratio=clamp(1.04-w/.91)
          return w*mix(t,Math.sin(Math.PI*.5*t),.22*ratio)
        }
        wood.grid(3,n,(_,j,i)=>head(segment[j],s,edge(segment[j],board+(s>0?3-i:i)/3)),
          (_,j,i,p)=>tint(tone,0xaf5730,.047+.034*cos(j*.56+board)+.05*sin(17*p[2]+3.4*i)),false)
        const edgeLine=segment.map(r=>head(r,s,edge(r,board)))
        if(board>0)sweep(wood,edgeLine,.0031,bow?0xb27443:0x9e5f38,5)
      }
      wood.grid(3,n,(_,j,i)=>{
        const r=segment[j]
        return head(r,s,mix(end(r),r[1],(s>0?3-i:i)/3))
      },0x471b1b,false)
      sweep(trim,segment.map(r=>head(r,s,end(r))),.0052,brass)
    }
    for(const [offset,width,color] of [[0,.027,0x623021],[.024,.004,nickel],[-.024,.004,nickel]]) {
      const trail=segment.map(r=>[offset*min(1,r[1]/.062),deckY(r,0)+.004,r[0],width*min(1,r[1]/.087)])
      sweep(trim,trail,width,color,9)
    }
    if(!bow)wood.grid(28,1,(_,j,i)=>{
      const u=1-2*i/28
      return [u*rows[0][1],deckY(rows[0],u*rows[0][1]),stern-j*.056*(1-u*u)]
    },0x48231d,false)
  }
  endDeck(tailRows,false)
  endDeck(frontRows,true)
  for(const s of both){
    wood.grid(3,middle.length-1,(_,j,i)=>{
      const r=middle[j],x=mix(opening(r[0]),r[1],(s>0?3-i:i)/3)
      return head(r,s,x)
    },0x471b1b,false)
    sweep(trim,middle.map(r=>head(r,s,r[1]-.082)),.0056,brass)
  }
}

function cockpit(wood,trim,soft) {
  const path=[
    ...range(14,t=>[-.849,mix(tail+rounding,dash-rounding,t)]),
    ...range(9,t=>[-.668-.181*cos(t*TAU/4),dash-rounding+rounding*sin(t*TAU/4)]).slice(1),
    ...range(14,t=>[mix(-.668,.668,t),dash]).slice(1),
    ...range(9,t=>[.668+.181*sin(t*TAU/4),dash-rounding+rounding*cos(t*TAU/4)]).slice(1),
    ...range(14,t=>[.849,mix(dash-rounding,tail+rounding,t)]).slice(1),
    ...range(9,t=>[.668+.181*cos(t*TAU/4),tail+rounding-rounding*sin(t*TAU/4)]).slice(1),
    ...range(14,t=>[mix(.668,-.668,t),tail]).slice(1),
    ...range(9,t=>[-.668-.181*sin(t*TAU/4),tail+rounding-rounding*cos(t*TAU/4)]).slice(1)
  ]
  const lip=path.map(([x,z])=>deckX(z,x,.014))
  const N=lip.length-1
  wood.grid(N,3,(_,j,i)=>{
    const [x,y,z]=lip[i]
    return [x*(1-j*.003),mix(y,-.178,j/3),z]
  },(_,j)=>[0x461621,0x351318,0x1b1017,0x130c14][j],true)
  sweep(soft,lip,.038,leather,14)
  sweep(trim,lip.map(([x,y,z])=>[x,y+.031,z]),.008,0xa05839,8)
  sweep(soft,lip.map(([x,y,z])=>[x*.971,y-.043,z]),.019,0x220e16,8)
  soft.patch([[-.85,-.112,tail],[-.85,-.112,dash],[.85,-.112,dash],[.85,-.112,tail]],0x190e18)
  for(const s of both) {
    for(let n=0;n<8;n++){
      const x=s*(.109*n+.056)
      soft.stroke([[x,-.107,-1.601],[x,-.107,-.141]],.0044,0x2a1b27)
    }
    // Raised brass ventilation cowl, raised hood over a dark oval mouth.
    for(const [x,z] of [[.526,-1.986],[.723,.361]]) {
      const y=deckY(at(z),x)
      const rim=[x*s,y,z]
      trim.oval(...rim,.061,.015,.116,brass,12,6)
      trim.oval(x*s,y+.011,z,.054,.041,.103,nickel,15,8,(p,a,j)=>{
        p[1]+=clamp((p[2]-z)*7)*.018
        return p
      })
      trim.oval(x*s,y+.028,z-.081,.034,.018,.019,black)
    }
    // Inset step with ribbed non-slip treads.
    const sx=s*.97,sz=-.828
    for(let i=0;i<8;i++){
      const x=sx+.013*(i-3.5)
      const p=range(3,t=>deckX(sz+(t-.5)*.388,x,.009))
      sweep(trim,p,.009,i&&i<7?0x171926:nickel,6)
    }
    for(const z of [sz-.193,sz+.193])sweep(trim,range(4,t=>deckX(z,sx+(t-.5)*.101,.011)),.009,nickel,7)
  }
  // Rolled cordovan squabs. The curved end panels and single piping line
  // lie over the individual upholstered ribs.
  // Hide the lower well beneath the open dashboard. The carpet and
  // scuttle follow the same pitch as the boat even on a high crest.
  soft.grid(36,1,(_,j,i)=>{
    const x=(i-18)*.0461
    return [x,j?.236+.058*x*x:-.122,-.077-.09*x*x]
  },0x190f16,false)
  const n=17,w=1.524/n
  for(let i=0;i<n;i++) {
    const x=(i+.5-n/2)*w
    const tone=tint(0x41161e,0x271724,.23+.17*cos(1.5*i))
    soft.oval(x,.182,-1.104,.074,.111,.396,tone,12,7)
    soft.grid(18,6,(a,j)=>{
      const u=[-.03,0,.14,.46,.79,.956,1][j]
      const z=-1.362-.159*u+.066*x*x
      const width=[.024,.056,.056,.055,.055,.051,.043][j]
      return [x+width*sin(a),.22+.558*u-.091*x*x,z+.089*cos(a)]
    },(a,j)=>tint(tone,0xbd5544,.12*max(0,cos(a-.14))+.08*(j/6)),true,true)
    soft.oval(x,.76-.091*x*x,-1.518+.066*x*x,.054,.046,.093,tone,14,8)
    const b=(x+.5*w)
    if(i<n-1) {
      sweep(soft,[[b,.248,-1.269+.066*b*b],[b,.759-.091*b*b,-1.435+.066*b*b]],.0047,weltLow,5)
      trim.oval(b,.439,-1.347+.066*b*b,.0074,.0074,.0074,brass,7,4)
    }
  }
  for(const s of both)sweep(soft,range(20,t=>{
    const x=(2*t-1)*.739
    return [x,.789-.091*x*x,-1.52+.066*x*x+s*.068]
  }),.009,welt,7)
  // Moulded rear surround in mahogany, with a single rolled line.
  const bolster=(x,t)=>[x,mix(.433,.773,t)-.092*x*x,-1.498-.128*t+.066*x*x]
  wood.grid(26,4,(_,j,i)=>bolster((13-i)*.0591,j*.25),
    (_,j)=>tint(0x4a1c19,0x2d1114,.23*j),false)
  sweep(soft,range(26,t=>bolster((t-.5)*1.537,1)),.013,weltLow,8)
  sweep(trim,range(26,t=>{
    const [x,y,z]=bolster((t-.5)*1.519,.84)
    return [x,y,z-.005]
  }),.0037,brass,6)
  // Dashboard fascia. It falls away under the coaming toward the footwell.
  const panel=(x,y)=>[x,y,-.128-.103*(y-.55)-.09*x*x]
  wood.grid(36,4,(_,j,i)=>{
    const x=(i-18)*.0461
    return panel(x,mix(.228+.058*x*x,.604-.048*x*x,j/4))
  },(_,j)=>tint(0x552019,0x9c4320,.184*j),false)
  sweep(trim,range(30,t=>{
    const x=.826*(2*t-1)
    return panel(x,.58-.049*x*x)
  }),.008,bright,7)
  sweep(soft,range(30,t=>{
    const x=.826*(2*t-1)
    return panel(x,.227+.058*x*x)
  }),.016,leather)
  for(const x of [-.69,.67]){
    const [x1,y1,z1]=panel(x,.431)
    trim.sweep([[x1,y1,z1],[x1,y1,z1-.015],[x1,y1,z1-.018]],.021,brass,12)
    trim.oval(x1,y1,z1-.021,.013,.013,.021,bright)
  }
}

function screen(trim,pane){
  const low=u=>deckX(.031+.188*(1-u*u),.939*u,.015)
  const high=u=>[.833*u,1.047-.123*u*u,-.089+.184*(1-u*u)]
  for(const s of both) {
    pane.grid(16,1,(_,j,i)=>(j?high:low)(s<0?(16-i)*s/16:i*s/16),0xa7bed3,false)
    sweep(trim,range(20,t=>low(s*t)),.015,nickel)
    sweep(trim,range(20,t=>high(s*t)),.009,bright,7)
    const x=s*.97,q=deckX(-.342,x,.013)
    sweep(trim,[low(s),high(s),q],.013,nickel,8)
    sweep(trim,[high(s),q],.009,brass,6)
    pane.patch([low(s),high(s),q],0xabbbce,s>0)
    for(const p of [low(s),q])trim.oval(...p,.043,.019,.054,nickel)
    trim.oval(...high(s),.018,.018,.021,bright)
    // Tiny reflection marks set just inside the glass.
    for(let k=0;k<3;k++) {
      const q=range(16,t=>{
        const u=s*(.16+.74*t)
        const p=low(u),h=high(u),r=.951-(.058*k)-t*(.025+.019*k)
        return [mix(p[0],h[0],r),mix(p[1],h[1],r),mix(p[2],h[2],r)-.001, (.0016+.00095*k)*sin(t*Math.PI)]
      })
      sweep(pane,q,.0021,0xffe1ba,4)
    }
  }
  const foot=low(0),top=high(0)
  sweep(trim,[foot,top],.024,brass,10)
  sweep(trim,[foot,top].map(([x,y,z])=>[x-.012,y,z-.012]),.015,blue,7)
  sweep(trim,[foot,top].map(([x,y,z])=>[x+.013,y,z-.021]),.005,bright,7)
}

function cleats(trim,lamps){
  // Mooring bitts and the twin brass horns on the foredeck.
  for(const s of both) {
    for(const z of [2.132,-2.909]) {
      const r=at(z),x=r[1]*s*.816,y=deckY(r,x)
      trim.oval(x,y+.004,z,.052,.015,.147,brass,12)
      for(const t of both)trim.sweep([[x,y,z+t*.057],[x,y+.042,z+t*.057]],.019,nickel)
      trim.sweep([[x,y+.046,z-.129,.009],[x,y+.044,z-.069,.019],[x,y+.044,z+.069,.019],[x,y+.046,z+.129,.009]],.02,bright)
    }
    for(const [x,z]of[[.215,2.351],[.184,2.706]]){
      if(x<.2&&s<0||x>.2&&s>0)continue
      const y=deckY(at(z),x)+.051
      trim.sweep([[x*s,y-.057,z-.037],[x*s,y,z-.037]],.02,nickel)
      trim.sweep([[x*s,y,z-.172,.014],[x*s,y,z-.137,.031],[x*s,y,z+.025,.017],[x*s,y,z+.073,.024],[x*s,y,z+.116,.058]],.02,nickel,15)
      trim.sweep([[x*s,y,z+.116],[x*s,y,z+.12]],.047,black)
    }
  }
  const y=deckY(at(3.273),0)
  trim.oval(0,y+.014,3.267,.097,.079,.159,nickel,18,9)
  trim.oval(0,y+.026,3.243,.108,.038,.123,brass,18,9)
  for(const s of both)lamps.oval(.084*s,y+.036,3.263,.029,.036,.091,s<0?0x5edbae:0xff6048,12)
  trim.oval(0,y+.073,3.247,.104,.036,.119,bright,14)
}

export const wheel=Object.freeze({x:-.403,y:.715,z:-.696,r:.216,tilt:.347})
const hoop=(x,y,z,r,n=48)=>range(n,t=>[x+r*sin(TAU*t),y+r*cos(TAU*t),z])

function steering(relief,trim){
  const w=wheel
  // The column and the set of three plated spokes run into the same boss.
  trim.sweep([[w.x,.346,-.05,.062],[w.x,.491,-.244,.063],
    [w.x,.547,-.331,.032],[w.x,w.y,w.z,.031]],.038,black,18)
  for(let i=0;i<3;i++){
    const a=Math.PI*(i*2/3-.17)
    const x=cos(a),y=sin(a)
    const pitch=(q,t)=>[t*x-q*y,t*y+q*x,.042*(1-t/.21)]
    const left=[pitch(-.022,.027),pitch(-.013,.132),pitch(-.016,.211)]
    const right=[pitch(.022,.027),pitch(.013,.132),pitch(.016,.211)]
    relief.patch([...left,...right.slice().reverse()],nickel)
    sweep(relief,left,.004,bright,6)
    sweep(relief,right,.004,bright,6)
    sweep(relief,[[.048*x,.048*y,.032],[.161*x,.161*y,.011]],.004,blue,6)
    for(const t of [.078,.105,.131])relief.oval(x*t,y*t,.042*(1-t/.21)-.002,.0057,.0057,.002,black,9,4)
  }
  relief.sweep([[0,0,.073,.041],[0,0,.043,.057],[0,0,-.004,.059],[0,0,-.026,.049]],.045,nickel,36)
  for(const [r,z,color]of[[.05,-.026,bright],[.039,-.027,blue],[.031,-.029,brass]])
    sweep(relief,hoop(0,0,z,r,30),.004,color)
  relief.sweep([[0,0,-.027],[0,0,-.031]],.03,black,27)
  relief.patch([[-.017,.014,-.033],[0,-.021,-.033],[.017,.014,-.033],[0,-.006,-.033]],bright)
  sweep(relief,hoop(0,0,0,w.r,72),.0198,0x602b1c,13)
  for(const offset of [-.012,.012])sweep(relief,hoop(0,0,offset,w.r+.014,72),.0026,0xdea55c,6)
  for(let i=0;i<14;i++) {
    const a=TAU*i/14
    relief.oval(w.r*cos(a),w.r*sin(a),-.019,.0039,.0039,.003,bright,7,4)
  }
}

function dials(trim,root,mat,lit) {
  const moving=[]
  for(const [x,r,kind]of[[-.159,.057,'temp'],[.025,.084,'speed'],[.207,.073,'rpm'],[.376,.047,'fuel'],[.512,.046,'oil']]){
    const y=.442-.123*x*x,z=-.161-.104*x*x
    trim.sweep([[x,y,z+.045,r*.92],[x,y,z+.002,r*1.08],[x,y,z-.014,r]],r,brass,24)
    trim.sweep([[x,y,z-.013],[x,y,z-.018]],r*.92,0x141426,28)
    for(const R of [1,.884])sweep(trim,hoop(x,y,z-.019,r*R,34),r*.041,R>.9?bright:nickel,7)
    for(let j=0;j<=24;j++) {
      const a=-2.31+4.62*j/24
      const tick=t=>[r*t*sin(a)+x,r*t*cos(a)+y,z-.021]
      sweep(lit,[tick(j%4===0?.55:.701),tick(.817)],j%4===0?.0016:.00086,0xffdda4,4)
    }
    trim.oval(x,y,z-.026,r*.115,r*.115,.003,nickel,10,5)
    if(kind==='rpm'||kind==='speed') {
      const needle=new Form()
      needle.patch([[-.002,-r*.18,0],[.002,-r*.18,0],[.0005,r*.751,0],[-.0004,r*.751,0]],0xff8050)
      const mesh=new THREE.Mesh(needle.surface(),mat)
      mesh.position.set(x,y,z-.025)
      root.add(mesh)
      moving.push(mesh)
    } else sweep(lit,[[x,y,z-.023],[x+r*(x<0?.38:-.51),y+r*.49,z-.023]],.002,bright,5)
  }
  for(const x of [-.124,-.027,.069,.165,.26,.356]) {
    const y=.287-.009*x,z=-.16-.092*x*x
    trim.sweep([[x,y,z+.038],[x,y,z]],.021,brass,10)
    trim.sweep([[x,y,z,.009],[x,y+.021,z-.04,.006]],.005,nickel,10)
    trim.oval(x,y+.021,z-.043,.012,.012,.012,bright,10,5)
  }
  return moving
}

function letters(ink,root) {
  if(!globalThis.document)return
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=196
  const c=canvas.getContext('2d')
  c.textAlign='center'
  c.fillStyle='#c78950'
  function print(text,y,em,space) {
    c.font='italic bold '+em+'px Georgia, serif'
    const widths=[...text].map(ch=>c.measureText(ch).width+space)
    let x=(768-widths.reduce((a,b)=>a+b,0)+space)/2
    for(let i=0;i<text.length;i++) {
      c.fillText(text[i],x+(widths[i]-space)/2,y)
      x+=widths[i]
    }
  }
  print('VESPER',117,110,21)
  c.fillStyle='#fae3ab'
  print('OPAL  •  VII',165,29,9)
  for(const s of both){
    c.beginPath()
    c.moveTo(384+s*139,154);c.lineTo(384+s*299,152);c.lineTo(384+s*139,158)
    c.fill()
  }
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  const material=ink(0xffffff,{map,transparent:true,side:THREE.DoubleSide,lit:.32,emissive:.28})
  const type=new THREE.PlaneGeometry(.88,.224,20,1)
  const p=type.attributes.position
  for(let i=0;i<p.count;i++) {
    const x=p.getX(i),y=p.getY(i)+.259,t=clamp((y+.041)/.485)
    p.setXYZ(i,-x,y,stern-.059*(1-(x/.79)**2)-.056*(1-t)-.007)
  }
  type.computeVertexNormals()
  const label=new THREE.Mesh(type,material)
  label.name='Vesper • gold leaf'
  root.add(label)
  return map
}

function marquetry(geo,wood=false) {
  const pos=geo.attributes.position,normal=geo.attributes.normal,n=pos.count
  const uv=new Float32Array(n*2)
  for(let i=0;i<n;i++) {
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    // The long grain runs fore and aft, including on both curved sides.
    // Flip the transom into its own book-matched sheet.
    const end=wood&&z< -3.221&&abs(normal.getZ(i))>.74
    uv[2*i]=end?x*.616:z*.396
    uv[2*i+1]=wood?end?y*1.177+1.236:x*.914+y*1.106:y*1.18+x*.774
  }
  geo.setAttribute('uv',new THREE.BufferAttribute(uv,2))
  return geo
}

export function createVesper({ink,water,scene}) {
  const wood=new Form(),trim=new Form(),soft=new Form(),base=new Form(),relief=new Form(),lamps=new Form(),glass=new Form()
  const root=new THREE.Group()
  root.name='Vesper • Nº VII'
  hull(wood,trim,base)
  foredeck(wood,trim)
  cockpit(wood,trim,soft)
  screen(trim,glass)
  steering(relief,trim)
  cleats(trim,lamps)
  const opts={vertexColors:true,side:THREE.DoubleSide,vessel:true}
  const stock=waterStocks(ink)||{}
  const lacquer=marquetry(wood.surface(),true)
  function put(name,form,material) {
    const m=new THREE.Mesh(form instanceof Form?form.surface():form,ink(0xffffff,{...opts,...material}))
    m.name='Vesper • '+name
    root.add(m)
    return m
  }
  put('quarter sawn mahogany',lacquer,{lit:.76,rim:.49,deck:true,scan:stock.wood,profile:[1.177,.672,.319,2.344]})
  put('waterline',base,{lit:.43,rim:.22})
  put('cordovan',marquetry(soft.surface()),{lit:.52,rim:.31,scan:stock.hide,profile:[2.17,.941,.527,1.721]})
  const lit=ink(0xffffff,{...opts,emissive:.76})
  const needles=dials(trim,root,lit,lamps)
  put('nickel plate',marquetry(trim.surface()),{lit:.69,rim:.64,metal:1,scan:stock.plate,profile:[2.714,.393,.214,.783]})
  put('split windscreen',glass,{lit:.32,rim:.64,metal:.47,transparent:true,opacity:.223})
  const steeringWheel=put('wheel',relief,{lit:.65,rim:.45,metal:.44})
  steeringWheel.position.set(wheel.x,wheel.y,wheel.z)
  steeringWheel.rotation.x=wheel.tilt
  put('position lights',lamps,{emissive:.76})
  const label=letters(ink,root)
  root.visible=false
  scene.add(root)
  water?.addBoat(root)
  function drive(turn,speed,rev) {
    steeringWheel.rotation.z=turn
    needles[0].rotation.z=-2.27+4.54*clamp(abs(speed)/20)
    needles[1].rotation.z=-2.27+3.926*clamp(rev)
  }
  function dispose() {
    root.removeFromParent()
    root.traverse(m=>m.geometry?.dispose())
    label?.dispose()
  }
  return {root,drive,dispose}
}
