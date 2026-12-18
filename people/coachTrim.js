import { cos, sin, TAU } from './form.js'

// All paint, brass and enamel live on the coach mesh. The same sign can
// wrap around the cab top or appear on a flat door without a texture page.
// 'place' maps the sign's right and up axes onto the outside of the car.
export function stripe(f,place,path,width,color) {
  const last=path.length-1
  const closed=path[0][0]===path[last][0] && path[0][1]===path[last][1]
  const dirs=path.slice(1).map(([x,y],i)=>{
    const u=x-path[i][0],v=y-path[i][1],r=1/(Math.hypot(u,v)||1)
    return [-v*r,u*r]
  })
  const base=f.positions.length/3
  for(let i=0;i<=last;i++) {
    const [x,y]=path[i]
    const a=dirs[i-1]||dirs[closed?last-1:0],b=dirs[i]||dirs[closed?0:last-1]
    const m=width*.5/Math.max(.32,1+a[0]*b[0]+a[1]*b[1])
    const u=(a[0]+b[0])*m,v=(a[1]+b[1])*m
    f.vertex(place(x-u,y-v),color)
    f.vertex(place(x+u,y+v),color)
    if(i) {
      const j=base+(i-1)*2
      f.indices.push(j,j+2,j+1,j+1,j+2,j+3)
    }
  }
}

export function rim(x,y,w,h,r) {
  return [[x-w+r,y-h],[x+w-r,y-h],[x+w,y-h+r],[x+w,y+h-r],
    [x+w-r,y+h],[x-w+r,y+h],[x-w,y+h-r],[x-w,y-h+r],[x-w+r,y-h]]
}

export function disc(f,place,x,y,rx,ry,c,n=8) {
  f.patch(Array.from({length:n},(_,i)=>place(x+rx*cos(i*TAU/n),y+ry*sin(i*TAU/n))),c)
}

// Narrow, high-waisted signwriter's capitals. Several cuts of the same
// alphabet carry through from roof lights to the white enamel plates.
const strokes={
  A:[[[0,0],[.48,1],[.52,1],[1,0]],[[.156,.324],[.844,.324]]],
  C:[[[1,.818],[.842,.951],[.61,1],[.31,.959],[.101,.83],[0,.6],[0,.4],[.101,.17],[.31,.041],[.61,0],[.842,.049],[1,.182]]],
  I:[[[.5,1],[.5,0]]],
  L:[[[0,1],[0,0],[1,0]]],
  M:[[[0,0],[0,1],[.5,.438],[1,1],[1,0]]],
  N:[[[0,0],[0,1],[1,0],[1,1]]],
  O:[[[.5,1],[.2,.948],[.039,.788],[0,.609],[0,.391],[.039,.212],[.2,.052],[.5,0],
    [.8,.052],[.961,.212],[1,.391],[1,.609],[.961,.788],[.8,.948],[.5,1]]],
  P:[[[0,0],[0,1],[.62,1],[.894,.939],[1,.795],[.977,.634],[.788,.522],[.62,.5],[0,.5]]],
  R:[[[0,0],[0,1],[.62,1],[.894,.939],[1,.795],[.977,.634],[.788,.522],[.62,.5],[0,.5]],[[.452,.5],[1,0]]],
  S:[[[.992,.85],[.819,.967],[.48,1],[.146,.94],[.011,.788],[.054,.647],[.24,.566],
    [.749,.424],[.972,.327],[1,.192],[.853,.055],[.506,0],[.177,.035],[0,.161]]],
  T:[[[0,1],[1,1]],[[.5,1],[.5,0]]],
  V:[[[0,1],[.49,0],[.51,0],[1,1]]],
  X:[[[0,1],[1,0]],[[0,0],[1,1]]],
  Y:[[[0,1],[.5,.453],[1,1]],[[.5,.453],[.5,0]]],
  0:[[[.5,1],[.114,.928],[0,.714],[0,.286],[.114,.072],[.5,0],[.886,.072],[1,.286],[1,.714],[.886,.928],[.5,1]]],
  2:[[[0,.79],[.133,.938],[.488,1],[.826,.958],[1,.839],[1,.674],[0,0],[1,0]]],
  3:[[[0,1],[1,1],[.326,.568],[.798,.531],[1,.381],[1,.189],[.788,.044],[.385,0],[0,.105]]],
  4:[[[.78,0],[.78,1],[0,.306],[1,.306]]],
  7:[[[0,1],[1,1],[.252,0]]],
  8:[[[.46,.508],[.125,.625],[.084,.851],[.262,1],[.698,1],[.908,.856],[.887,.654],[.49,.509],
    [.109,.386],[0,.232],[.098,.057],[.45,0],[.844,.034],[1,.179],[.974,.319],[.46,.508]]]
}
export function lettering(f,place,text,x,y,w,h,thickness,c) {
  const width=t=>t==='I'?.32:t===' '?.6:1
  const measure=Array.from(text).reduce((sum,t)=>sum+width(t),0)
  const pitch=w/(measure-.25)
  let u=x-w*.5
  for(const letter of text) {
    const advance=width(letter)
    const pos=u+(advance-1)*pitch*.5
    for(const path of strokes[letter]||[]) {
      stripe(f,place,path.map(([i,j])=>[pos+i*pitch*.75,y+(j-.5)*h]),thickness,c)
    }
    u+=advance*pitch
  }
}

// Rounded stencil cuts shared by the ten enamel numerals. A cut can
// belong to several numbers. Which one is showing is a property of the
// car, not the position of this car in the traffic draw list.
const cuts=[
  ['02689',[[0,.73],[.084,.917],[.306,1],[.687,1],[.91,.932],[1,.73]]],
  ['357',[[0,1],[1,1]]],
  ['0689',[[0,.79],[0,.405]]],
  ['089',[[1,.79],[1,.481]]],
  ['068',[[0,.45],[0,.151]]],
  ['039',[[1,.55],[1,.15]]],
  ['035689',[[0,.239],[.11,.063],[.332,0],[.676,0],[.894,.063],[1,.239]]],
  ['568',[[1,.153],[1,.362],[.908,.473],[.64,.525]]],
  ['5689',[[.711,.525],[.267,.525],[.001,.432]]],
  ['1',[[.162,.813],[.568,1],[.568,0]]],
  ['1',[[.13,0],[.966,0]]],
  ['2',[[1,.772],[.922,.601],[.047,0],[1,0]]],
  ['3',[[1,1],[.288,.55],[.73,.539],[1,.468]]],
  ['4',[[.796,0],[.796,1],[0,.303],[1,.303]]],
  ['5',[[0,1.024],[0,.423]]],
  ['7',[[1,1],[.236,0]]],
  ['89',[[.664,.525],[.833,.525],[1,.628]]]
].map(([digits,path])=>[Array.from(digits).reduce((bits,d)=>bits|(1<<d),0),path])

function registration(f,c,place) {
  const prefix=c.post?'RP':c.taxi?'M':c.open?'OV':'NC'
  const ink=0xf5e4c2,pitch=.294/4.35
  const w=(prefix.length-.25)*pitch
  if(prefix==='NC') {
    // Separate stems keep the narrow diagonal from tapering at the joins.
    const x=-.147,u=x+pitch*.75
    for(const i of [x,u])stripe(f,place,[[i,-.041],[i,.041]],.01,ink)
    stripe(f,place,[[x,.037],[u,-.037]],.009,ink)
    lettering(f,place,'C',x+1.375*pitch,0,pitch*.75,.082,.011,ink)
  } else lettering(f,place,prefix,(w-.294)*.5,0,w,.082,.011,ink)
  f.stamps??=[]
  for(let j=0;j<(c.taxi?3:2);j++) {
    const x=.147-(j+.75)*pitch
    for(const [bits,path] of cuts) {
      const from=f.points.length/3
      stripe(f,place,path.map(([u,v])=>[x+u*pitch*.75,(v-.5)*.082]),.011,ink)
      f.stamps.push([from,f.points.length/3,(j+1)*1024+bits])
    }
  }
}

export function numberPlate(f,s,c) {
  // The front bumper's centre strip ends at +2.487. The old enamel
  // started on the very same plane. A shallow stamped tin return sets
  // the lettering in front of it and reaches back to both mounting pins.
  // It belongs to the breakaway plate, so the edge goes with it in a hit.
  const h=s>0?.259:.489,z=s>0?2.499:-2.53
  const place=d=>(u,v)=>[s*u,h+v,z+d*s]
  const frame=rim(0,0,.197,.074,.012)
  const face=frame.slice(0,-1).map(([u,v])=>place(0)(u,v))
  const back=frame.slice(0,-1).map(([u,v])=>place(s>0?-.032:-.017)(u*.981,v*.921))
  f.patch(face,0x0b1020)
  for(let i=0;i<face.length;i++){
    const j=(i+1)%face.length
    f.patch([back[i],back[j],face[j],face[i]],i===4?0xb48755:0x453532)
  }
  f.patch(back,0x181e2a,true)
  stripe(f,place(.003),frame,.008,0xcda376)
  registration(f,c,place(.005))
  for(const s of [-1,1])disc(f,place(.004),s*.174,.003,.006,.006,0xafa488,6)
}
