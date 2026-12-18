import { paint, stroke, wash } from './lapidary.js'

// Geometric castings on the two side piers. Each fin has a shadowed return
// and a bevel facing the glass. All highlights are baked into the street
// batch so dozens of lit portals need no extra lights or shader programs.
const jet=0x070916, blackTea=0x2a1420, brass=0x9c5436, gilt=0xe0aa72, dusk=0x372135
const sides=[-1,1]
function fan(d,x,y,z,r,h,up,tint,n) {
  const base=[x,y,z]
  for(let j=-n;j<=n;j++){
    const a=j/(n+.48)
    const dx=x+r*a, dy=y+up*h*(1-.62*Math.abs(a)**1.35)
    const k=r/(n+.48)
    const tip=[dx,dy,z+.023],l=[dx-k*.47,dy-up*.094,z],b=[dx+k*.47,dy-up*.094,z]
    paint(d,[base,l,tip],[blackTea,brass,gilt])
    paint(d,[base,tip,b],[jet,dusk,blackTea])
    stroke(d,x,y,dx,dy,z+.024,.009,tint)
  }
}
function beacon(d,x,mode,cool) {
  const z=.321
  const lit=cool?0x81a9c0:0xffb373
  // Polished black ceramic, with stepped bullnose ends and a pointed
  // finish on each inlaid flute. The opal stone itself is the original lamp.
  for(const s of sides) {
    for(let j=0;j<3;j++){
      const u=x+s*(.191+.041*j)
      const y=.693+j*.183,h=3.14-j*.39
      wash(d,u,y,z,.037,h,jet,brass)
      d.panel(u+s*.014,y,z+.004,.011,h,0x503239,'shade')
    }
    const v=s===1?3.718:.754
    for(let j=0;j<3;j++)d.panel(x,v+s*j*.062,z+.01,.59-j*.142,.024,j===0?gilt:brass,'shade')
  }
  for(const s of sides){
    const u=x+s*.156
    wash(d,u,.849,z+.015,.019,1.082,blackTea,lit)
    wash(d,u,2.823,z+.015,.019,.85,lit,blackTea)
  }
  fan(d,x,1.953,z+.043,.229,mode?.815:1.051,-1,brass,2)
  fan(d,x,2.853,z+.043,.213,.722,1,brass,2)
  for(const [h,up] of [[1.958,-1],[2.84,1]]){
    for(let j=0;j<3;j++){
      d.block(x,h+j*up*.063,z+.042,.318-j*.083,.036,.116,j===0?brass:0x784638,'metal')
      d.panel(x,h+j*up*.063+.019,z+.102,.265-j*.077,.012,j===0?lit:gilt,'shade')
    }
  }
}

function inlay(d,r,mode) {
  // Inner border, diamond mosaic and thin brass divider recessed between
  // the sill and the door. The ledge ends just before the public footway.
  const y=.18,w=r-.083
  for(const v of [-.07,.325]){
    for(const [a,b,c] of [[0,.014,jet],[.014,.021,brass],[.021,.034,jet]])
      d.face([[-w,y,v+a],[-w,y,v+b],[w,y,v+b],[w,y,v+a]],c,'shade')
  }
  const step=w/7
  for(let j=-6;j<=6;j++){
    const u=j*step, c=(mode+j)%2===0?brass:dusk
    d.face([[u-step*.45,y,.147],[u,y,.288],[u+step*.45,y,.147],[u,y,.005]],c,'shade')
    d.face([[u-.043,y+.003,.147],[u,y+.003,.236],[u+.043,y+.003,.147],[u,y+.003,.058]],gilt,'shade')
  }
}

export function portalCraft(d,type,kind) {
  const old=type<6
  const r=old?(type%3===2?1.435:1.32):[1.559,1.466,1.6355][type-6]
  const cool=kind===4||kind===6
  inlay(d,r,type)
  if(old)for(const sign of sides)beacon(d,sign*2.316,type%2,cool)
  // Inlaid runner on display piers below the sconce line. Profiles stand
  // just proud of the widest stone pier and catch light at glancing angles.
  for(const s of sides)for(let j=1;j<=4;j++) {
    const u=s*j*3.017
    const face=old?((type===0||type===4||j===1||j===4)?.312:.222):[.283,.348,.354][type-6]
    const col=cool?0x6a8794:0xb8794a
    const b=j===1||j===4?.123:.086
    for(const side of sides) {
      const x=u+side*b
      wash(d,x,.605,face,.015,1.262,blackTea,col)
      wash(d,x,1.867,face,.015,1.06,col,blackTea)
    }
    for(let k=0;k<3;k++)d.panel(u,.604+k*.062,face+.016,b*(2.36-.476*k),.024,k===0?col:brass,'shade')
    const y=.934
    for(const side of sides){
      stroke(d,u,y+.404,u+side*b*.68,y+.098,face+.022,.015,col)
      stroke(d,u+side*b*.68,y+.098,u,y,face+.022,.015,brass)
    }
  }
}

// Stained glass laylights with a cast sunray pattern. Inset octagonal
// perimeter, alternating warm glass and bronze leading, stepped cap.
export function laylight(d,x,y,z,w,depth,col) {
  const radius=depth*.366
  const h=y-.084
  const center=[x,h,z]
  const p=(a,r,lower=0)=>[x+Math.sin(a)*r,h-lower,z+Math.cos(a)*r]
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8,b=a+Math.PI/8
    const l=p(a,radius),r=p(b,radius)
    paint(d,[center,l,r],[col,j%2?0xd69754:0x945132,0x663332])
    d.face([l,r,p(b,radius*1.133),p(a,radius*1.133)],j%2?blackTea:brass,'shade')
    d.face([p(a,.074,.004),p(a-.033,radius,.004),p(a+.033,radius,.004)],jet,'shade')
  }
  for(const s of sides){
    const v=x+s*w*.337
    for(const sign of sides){
      const a=[x+s*radius*.885,h,z+sign*radius*.418]
      const b=[v,h,z+sign*radius*.684]
      const c=[x+s*w*.41,h,z]
      d.chain([a,b,c],.018,blackTea,'metal',4)
    }
    d.column(v,h-.021,z,.092,.054,jet,'metal',.114,8)
    d.column(v,h-.039,z,.067,.021,col,'lamp',.074,8)
  }
  d.column(x,h-.022,z,.118,.083,blackTea,'metal',.157,12)
  d.column(x,h-.045,z,.081,.024,col,'lamp',.098,12)
}
