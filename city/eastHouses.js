import { rectangle, tint } from './draft.js'

const iron=0x0e1726,soffit=0x050b17,lead=0x273946,bronze=0x936247
const slate=0x253453,buff=0x9d8870,green=0x2e5357,foam=0x7d9e9d
const glaze=[0x6da3a9,0xa99371,0xc69c65,0x496c76,0x876656]
const earth=[0x293451,0x372937,0x202c43,0x35445b,0x1e3540,0x433440]
const doors=[4,3,5,6,3,4,3,2,3,4,3,4,4,3,5]
const hands=[-1,1]

// A west-facing return. Coordinates on the wall are measured along the
// river, then in height and finally out towards the channel. All the
// subsidiary work fits within the air space of the main stone courses.
// It shares their opaque mesh, lamp uniforms and depth pass.
export class EastFace {
  constructor(b,X,Z,seed){
    this.b=b;this.X=X;this.Z=Z;this.seed=seed
  }
  quad(a,b,c,d,col,role=10,cols=1,rows=1,n=0){
    const g=this.b,k=g.positions.length/3,ink=tint(col,1),seed=this.seed+n
    g.vertex(this.X-a[2],a[1],this.Z+a[0],0,0,ink,cols,rows,role,seed)
    g.vertex(this.X-b[2],b[1],this.Z+b[0],0,1,ink,cols,rows,role,seed)
    g.vertex(this.X-c[2],c[1],this.Z+c[0],1,1,ink,cols,rows,role,seed)
    g.vertex(this.X-d[2],d[1],this.Z+d[0],1,0,ink,cols,rows,role,seed)
    g.index.push(k,k+1,k+2,k,k+2,k+3)
  }
  panel(x,y,z,w,h,col,role=10,cols=1,rows=1,n=0){
    const a=x-w*.5,b=x+w*.5
    this.quad([b,y,z],[b,y+h,z],[a,y+h,z],[a,y,z],col,role,cols,rows,n)
  }
  // Narrower front face leaves two bevels catching opposite sides of
  // the sky. Each return runs back into its own pier, never across a
  // neighbour's revealed edge.
  pier(x,y,w,h,z,col,bevel=.089,start=-.031,role=10){
    const lo=x-w*.5,hi=x+w*.5,t=y+h
    const a=[hi-bevel,y,z],b=[lo+bevel,y,z],c=[lo,y,start],d=[hi,y,start]
    const top=v=>[v[0],t,v[2]]
    const A=top(a),B=top(b),C=top(c),D=top(d)
    this.quad(a,A,B,b,col,role)
    this.quad(b,B,C,c,tint(col,.34))
    this.quad(d,D,A,a,tint(col,1.37))
    this.quad(c,d,a,b,soffit)
    this.quad(B,A,D,C,tint(col,1.15))
  }
}

// A splayed bay with lead sheets folded over a copper toe, deep-set
// glazing, a lintel and a gently raked bonnet. The same polygon turns
// every corner to prevent a crack between adjoining panes.
function oriel(f,x,y,width,h,stories,c,k){
  const cut=.587,shoulder=width*.5,foot=shoulder-cut
  const ring=(height,r,b)=>{
    const u=foot+b*.46,v=shoulder+b
    return [[x+v,height,-.042],[x+u,height,r],[x-u,height,r],[x-v,height,-.042]]
  }
  let rim=ring(y,.029,-.277)
  function rise(t,d,s,col,role=10){
    const top=ring(y+t,d,s)
    for(let j=0;j<3;j++){
      const glass=role<7.5
      f.quad(rim[j],top[j],top[j+1],rim[j+1],tint(col,[1.52,1,.47][j]),
        role,j===1?3:1,glass?stories:1,17*k+3.38*j)
    }
    rim=top
  }
  rise(.614,1.014,-.073,iron)
  rise(.85,1.128,.06,c)
  rise(1.018,1.176,.079,buff)
  rise(1.126,.912,.008,iron)
  rise(h-1.047,.912,.008,slate,k%2?3:5)
  rise(h-.953,1.175,.059,iron)
  rise(h-.747,1.138,.073,c)
  rise(h-.619,1.169,.087,bronze)
  rise(h,.016,-.029,lead)
  for(const s of hands){
    const u=x+foot*s
    f.pier(u,y+.957,.285,h-1.879,1.13,c,.044,.665)
    f.panel(u,y+1.148,1.152,.062,h-2.48,buff)
  }
  for(let j=1;j<stories;j++){
    const u=y+1.126+(h-2.173)*j/stories
    f.pier(x,u-.238,foot*2-.172,.51,1.018,iron,.022,.872)
    f.panel(x,u+.092,1.056,foot*2-.226,.104,c)
  }
}

function roof(f,b,z,x,y,n,c){
  const lantern=n%3===1,loftX=x+5.331
  const depth=lantern?8.883:7.731,width=lantern?16.462:11.219
  const h=lantern?3.946:2.402
  b.band(loftX,y,z,rectangle(depth,width,.963),h,iron,lantern?3:9,n*139.03,1.421,3.929,1,false)
  b.band(loftX,y+h-.036,z,rectangle(depth+.504,width+.465,1.037),.326,c,10)
  if(lantern){
    b.band(loftX,y+h+.29,z,rectangle(depth-.218,width-.271,.867),2.012,green,10,0,2,4,.743)
    b.band(loftX,y+h+2.302,z,rectangle(3.38,8.568,.842),.432,bronze,10)
    return
  }
  const s=n%2&&n!==11?1:-1
  for(let i=0;i<(n%3===2?2:1);i++){
    const u=z+s*(7.072+1.566*i),t=y+2.697+.628*i
    b.band(loftX,y,u,rectangle(1.79,1.267,.114),t-y,lead)
    b.band(loftX,t,u,rectangle(2.15,1.476,.159),.281,c)
  }
  for(let j=-2;j<=2;j++)f.pier(j*1.722,y+.579,.16,1.973,-1.353,iron,.032,-1.561)
}

// The upper storeys sit over the five existing shop arches. A deeper
// projecting gallery either occupies the central pair or frames the ends.
// Keep the sill above the shipping office boards and below the first sash.
export function seaHouses(b,x,z,width,n){
  const base=10.249,stories=doors[n],height=stories*(3.268+.041*(n%3))
  const body=earth[n%earth.length],rim=[green,slate,bronze,lead][n%4]
  const col=glaze[n%glaze.length]
  const depth=11.338,front=x+.149+.123*(n%4)
  const X=front+depth*.5,span=width-.069,top=base+height,cut=.886
  const profile=rectangle(depth,span,cut)
  const f=new EastFace(b,front,z,n*154+6)
  const style=[3,1,5,6,4,2][n%6]
  const inside=span-2*cut,step=inside/10
  b.band(X,base,z,profile,height,body,style,f.seed,step,3.31,1,false)
  // A dark band occupies the undercut of each coping. Its ledge and
  // roof are one piece. Adjacent roofs stop short of the party line.
  b.band(X,top-.337,z,rectangle(depth+.617,span+.014,.917),.36,iron,10,0,1,1,1,false)
  b.band(X,top+.023,z,rectangle(depth+.842,span+.041,.922),.347,rim,10)
  b.band(X,top+.37,z,rectangle(depth+.274,span-.13,cut),.228,lead,10)
  roof(f,b,z,front,top+.598,n,rim)
  f.pier(0,10.431,inside+.334,.267,.307,lead,.036)
  f.pier(0,top-.742,inside+.411,.3,.34,rim,.027)
  for(let i=-5;i<=5;i++){
    const a=Math.abs(i),end=a===5,flank=a===3
    if(!end&&!flank&&i&&(n%2||a!==1))continue
    const X=i*step,wide=end||flank
    const v=wide?.521:.318
    f.pier(X,10.748,wide?.644:.332,top-11.347,v,rim,wide?.117:.063)
    f.panel(X,11.139,v+.018,wide?.119:.063,top-12.153,wide?col:lead)
    f.pier(X,top-.933,wide?.78:.493,.619,v+.128,lead,.073,.152)
    f.panel(X,top-.791,v+.152,wide?.499:.311,.161,col)
  }
  const y=12.573,h=top-y-.714
  if(h>6){
    const slots=n%3===2?[-3.871,3.871]:[0]
    for(const p of slots)oriel(f,p,y,slots.length===1?5.396:3.824,h,stories-1,rim,n)
    if(slots.length===1)for(const s of hands){
      const u=s*step*4
      f.pier(u,top-1.162,step*1.77,.254,.794,lead,.086)
      f.panel(u,top-1.08,.821,step*1.591,.098,foam)
      if(n%4!==0)f.panel(u,top-.828,.205,step*1.537,.094,glaze[(n+1)%5],11)
    }
  }
  b.nav.air(front-.57,10.415,z,1.553,height,inside+.906)
}
