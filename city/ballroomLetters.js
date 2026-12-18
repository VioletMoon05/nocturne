import { TAU,sin,cos,tint } from './draft.js'
import { enamel, glassDrop } from './opalGlass.js'

const wine=0x541e31,bronze=0x915737,brass=0xd1985a,gold=0xefbb68
const night=0x111729,mint=0x74c7bd,teal=0x225961,milk=0xffdea1
const signs=[-1,1]

// The gilded channel, painted light falloff and actual raised glass
// come from the same seven centre lines. Coordinates are in metres.
const arc=(x,y,w,h,a,b,n)=>Array.from({length:n+1},(_,i)=>{
  const t=a+(b-a)*i/n
  return [x+w*cos(t),y+h*sin(t)]
})
const stroke={
  D:[[[-.148,-.213],[-.148,.213],...arc(-.018,0,.187,.213,TAU*.25,-TAU*.25,12),[-.148,-.213]]],
  A:[[[-.185,-.213],[0,.217],[.184,-.213]],[[-.127,-.086],[.127,-.086]]],
  N:[[[-.162,-.213],[-.162,.214],[.164,-.214],[.164,.213]]],
  C:[arc(.008,0,.193,.215,.117*TAU,.884*TAU,19)],
  I:[[[0,-.213],[0,.213]],[[-.073,.213],[.073,.213]],[[-.073,-.213],[.073,-.213]]],
  G:[[...arc(.007,0,.197,.215,.112*TAU,.893*TAU,18),[.162,-.032],[.035,-.032]]]
}
const width=4.391,height=.727,y0=3.858+height/2
const letters=[]
for(const [j,c] of [...'DANCING'].entries()) {
  const center=[-1.615,-1.052,-.487,.085,.56,1.035,1.614][j]
  for(const path of stroke[c])letters.push(path.map(([x,y])=>[center+x,y]))
}

export function glassChannels(g) {
  g.save()
  g.beginPath();g.rect(0,1011,1536,326);g.clip()
  g.lineJoin='round';g.lineCap='round'
  const draw=(dy,w,c)=>{
    g.strokeStyle=c;g.lineWidth=w
    g.beginPath()
    for(const path of letters){
      for(const [j,[x,y]] of path.entries()){
        const u=768+1533*x/width,v=1174-320*y/height+dy
        if(j===0)g.moveTo(u,v)
        else g.lineTo(u,v)
      }
    }
    g.stroke()
  }
  draw(8,34,'#180d1a')
  for(const [w,col] of [[82,'#ff571b15'],[53,'#ff792526'],[36,'#ff993247'],[29,'#a25229'],[19,'#f59040'],[11,'#ffe09c']])draw(0,w,col)
  g.restore()
}

function mirrorBox(d){
  // The old lettering sat 569 mm behind the copper lip. This return
  // carries its face forward while keeping the original overhead clearance.
  d.block(0,3.811,.661,4.522,.843,.613,night,'marble',.051)
  d.block(0,3.835,.947,4.461,.778,.083,bronze,'metal',.03)
  for(const y of [3.821,4.599]){
    d.block(0,y,.947,4.553,.047,.128,brass,'metal',.014)
    d.block(0,y+.013,1.009,4.472,.012,.019,gold,'metal')
  }
  for(const s of signs) {
    for(let j=0;j<4;j++){
      const h=.918-.133*j,x=(2.226+j*.079)*s
      const face=.978-j*.129
      d.block(x,y0-.5*h,.456,.079,h,2*(face-.456),j%2?bronze:teal,'metal',.029)
      d.panel(x,y0-.438*h,face+.009,.024,.876*h,brass,'shade')
      d.block(x,y0-.424*h,face+.021,.043,.048,.067,bronze,'metal',.011)
      glassDrop(d,x,y0+.223*h,face+.013,.067,.145,j%2?gold:mint,teal)
    }
    for(let j=0;j<5;j++){
      const x=s*(1.85+j*.071),v=.934-j*.079
      d.rod([x,4.655,.287],[x,4.655,v],.026,brass,'metal',5)
    }
    // A stepped shoe holding the two small diamonds in the lettering.
    glassDrop(d,s*2.039,y0,1.008,.121,.309,mint,bronze)
  }
  d.block(0,4.666,.616,4.55,.069,.789,bronze,'metal',.079)
  d.block(0,4.739,.609,4.378,.046,.831,night,'marble',.067)
  for(let j=-12;j<=12;j++){
    const x=j*.171
    d.rod([x,4.696,.997],[x,4.696,1.031],.027,bronze,'metal',6,.032)
    d.rod([x,4.696,1.024],[x,4.696,1.047],.026,j%3===0?milk:gold,'shade',6,.018,true)
  }
}

// A continuous section follows the outside of each bend. Individual rods
// can leave triangular gaps in the close view directly under a glass letter.
function tube(d,path,z,r,color,finish){
  const closed=path[0][0]===path.at(-1)[0]&&path[0][1]===path.at(-1)[1]
  const n=path.length-1,m=6
  const section=path.slice(1).map(([x,y],i)=>{
    const u=x-path[i][0],v=y-path[i][1],length=Math.hypot(u,v)
    return [-v/length,u/length,length]
  })
  const g=d.batch(finish),rgb=typeof color==='number'?tint(color,1):color
  let run=0
  for(let i=0;i<=n;i++){
    const [x,y]=path[i]
    const p=section[i-1]||(closed?section[n-1]:section[0])
    const q=section[i]||(closed?section[0]:section[n-1])
    const len=Math.hypot(p[0]+q[0],p[1]+q[1])
    const u=(p[0]+q[0])/len,v=(p[1]+q[1])/len
    const bevel=Math.min(2.406,2/len)
    if(i)run+=p[2]
    const base=g.p.length/3
    for(let j=0;j<=m;j++){
      const t=TAU*j/m,a=cos(t),b=sin(t)
      d.vertex(g,x+r*a*u*bevel,y0+y+r*a*v*bevel,z+r*b,a*u,a*v,b,rgb,t*.48*r,run*.48)
      if(i&&j){
        const h=base+j,k=h-m-1
        g.i.push(k-1,k,h,k-1,h,h-1)
      }
    }
  }
}

export function marqueeGlass(d){
  mirrorBox(d)
  for(const path of letters){
    tube(d,path,1.008,.034,bronze,'metal')
    tube(d,path,1.035,.024,tint(0xff9e42,1.38),'shade')
    tube(d,path,1.055,.013,tint(0xffefb9,2.116),'shade')
    for(const j of [0,path.length-1]){
      if(j&&path[0][0]===path[j][0]&&path[0][1]===path[j][1])continue
      const [x,y]=path[j]
      d.rod([x,y0+y,.993],[x,y0+y,1.026],.036,brass,'metal',7,.029)
      d.ball(x,y0+y,1.051,.015,.016,.016,milk,'shade',6)
    }
  }
  // Folded glass on the underside projects an amber seam between the
  // individual bulb sockets. It is visible from the last metre of bridge.
  for(let j=-5;j<=5;j++){
    const x=.386*j
    const p=(u,t,v=0)=>[x+u,3.638-v,t]
    const a=p(-.19,.303),b=p(.19,.303),c=p(.19,.707),e=p(-.19,.707)
    const m=p(0,.519,.047),l=p(-.127,.518,.03),r=p(.126,.518,.03)
    enamel(d,[a,b,m],[wine,bronze,milk])
    enamel(d,[e,m,c],[bronze,gold,wine])
    enamel(d,[a,l,e],[teal,brass,night])
    enamel(d,[a,m,l],[night,milk,brass])
    enamel(d,[l,m,e],[bronze,teal,night])
    enamel(d,[b,c,r],[wine,teal,brass])
    enamel(d,[b,r,m],[brass,teal,gold])
    enamel(d,[r,c,m],[wine,brass,milk])
    d.chain([a,b,m,e,a],.011,bronze,'metal',5)
    d.rod(b,c,.008,gold,'metal',4)
    d.rod(m,c,.009,bronze,'metal',4)
    d.rod(a,m,.01,bronze,'metal',4)
    d.column(x,3.554,.519,.026,.037,brass,'metal',.046,7)
    d.column(x,3.548,.519,.019,.013,mint,'shade',.026,7)
  }
  for(const z of [.28,.729])d.block(0,3.612,z,4.39,.052,.043,brass,'metal',.009)
  // Each curved corner terminates in a collar on the doorway, with
  // the narrow head continuing up to meet the lintel.
  for(const s of signs){
    d.block(s*1.015,3.222,.033,.079,.112,.207,bronze,'metal',.011)
    d.block(s*1.015,3.242,.039,.106,.022,.222,brass,'metal',.013)
    d.block(s*1.629,2.576,.033,.097,.075,.199,bronze,'metal',.012)
    d.block(s*1.614,2.558,.044,.025,.112,.221,brass,'metal',.008)
    for(let j=1;j<=3;j++){
      const a=TAU*j/16
      d.rod([s*(1.622-.607*sin(a)),3.238-.625*cos(a),.031],
        [1.635*s,3.329,.017],.01,brass,'metal',5)
    }
    glassDrop(d,s*1.551,3.226,.016,.079,.173,mint,bronze)
  }
}
