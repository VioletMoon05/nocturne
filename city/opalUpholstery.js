import { cos, sin, tint, rounded, TAU } from './draft.js'
import { enamel } from './opalGlass.js'

const wine=0x7c2141, velvet=0x5b162f, shadow=0x281126, piping=0x973c49
const bronze=0x774331, copper=0xb36842, gilt=0xd69356
const pair=[-1,1]

// Smooth, indexed fabric. Only the leather welts have a hard edge. Vertex
// colours describe the narrow occlusion folds around buttons and seams.
function panel(d,nu,nv,point,tone,loop=false){
  const b=d.batch('velvet'),base=b.p.length/3
  const points=[]
  for(let j=0;j<=nv;j++){
    const row=[]
    for(let i=0;i<=nu;i++)row.push(i===nu&&loop?row[0]:point(i/nu,j/nv))
    points.push(row)
  }
  for(let j=0;j<=nv;j++){
    const row=points[j]
    for(let i=0;i<=nu;i++){
      const p=row[i]
      const a=row[i===0?loop?nu-1:0:i-1],c=row[i===nu?loop?1:nu:i+1]
      const l=points[Math.max(0,j-1)][i],h=points[Math.min(nv,j+1)][i]
      const x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2]
      const u=h[0]-l[0],v=h[1]-l[1],w=h[2]-l[2]
      const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
      const r=1/Math.hypot(nx,ny,nz)
      const uv=loop?[p[0]*.97,p[2]*.97+p[1]*.21]:[p[0]*1.12,p[1]*1.12]
      d.vertex(b,...p,nx*r,ny*r,nz*r,tone(i/nu,j/nv),...uv)
      if(i&&j){
        const m=base+j*(nu+1)+i
        b.i.push(m-nu-2,m-nu-1,m,m-nu-2,m,m-1)
      }
    }
  }
}

function bolster(d,k){
  const x=(k-7)*.179
  const top=1.295+.032*cos((k-7)*.224)
  const y=(top+.82)*.5,r=(top-.82)*.5
  const sink=(u,v)=>Math.exp(-23*(u-.5)**2-110*(v-.5)**2)
  const p=(u,v)=>{
    const a=Math.PI*(u-.5),b=Math.PI*(v-.5)
    return [x+.0895*sin(a),y+r*sin(b),.194+.119*cos(a)*cos(b)-.023*sin(b)-.029*sink(u,v)]
  }
  panel(d,8,8,p,(u,v)=>tint(wine,(.267+.598*sin(Math.PI*u))*(.441+.59*v+.053*sin(k*1.362))*(1-.474*sink(u,v))))
  const [px,py,pz]=p(.5,.5)
  d.ball(px,py,pz+.007,.016,.016,.011,gilt,'metal',7)
  const h=j=>1.307+.032*cos((k-7+j)*.224)
  d.rod([x-.09,h(-.5),.175],[x+.09,h(.5),.175],.015,copper,'metal',6)
  // The raised leather roll is continuous through the fifteen bays.
  d.rod([x-.09,h(-.5)-.053,.127],[x+.09,h(.5)-.053,.127],.065,velvet,'velvet',8)
}

function cushion(d,k,spacing=.876,depth=.876){
  const x=spacing*k
  const rows=[[.93,.769,.32],[.985,.786,.43],[1,.814,.57],[1,.849,.6],
    [.981,.887,.77],[.925,.902,.821],[.743,.911,.8],[.396,.919,.77],[.17,.921,.77]]
  const soft=v=>Math.sign(v)*Math.abs(v)**.328
  const p=(u,v,add=0)=>{
    const [r,y]=rows[Math.round(v*8)]
    return [x+((spacing*.5-.005)*r+add)*soft(cos(-u*TAU)),y,.625+((depth*.5-.005)*r+add)*soft(sin(-u*TAU))]
  }
  const n=24
  const tone=(u,v)=>tint(k?wine:0x852747,rows[Math.round(v*8)][2])
  panel(d,n,8,p,tone,true)
  d.face(Array.from({length:n},(_,i)=>p(i/n,1)),tint(tone(.5,1),1/.95),'velvet')
  for(let i=0;i<n;i++){
    d.rod(p(i/n,.5,.002),p((i+1)/n,.5,.002),.006,piping,'velvet',5)
  }
}

// A sprung bench for the café booths. Press the leather in along both
// diagonals of each lozenge and set the buttons into the resulting folds.
export function banquette(d){
  const edge=4.31
  const pinch=(u,v)=>{
    const a=sin(Math.PI*(9*u+3*v)),b=sin(Math.PI*(9*u-3*v))
    return Math.abs(a*b)**.693
  }
  const p=(u,v)=>[edge*(u-.5),.492+1.329*v,.546-.139*v+.064*pinch(u,v)]
  d.solid(0,.029,.767,rounded(4.516,1.299,.091),.119,shadow,'velvet')
  d.solid(0,.123,.793,rounded(4.686,1.382,.133),.298,0x441726,'velvet')
  d.solid(0,.396,.809,rounded(4.671,1.359,.127),.028,bronze,'metal')
  d.solid(0,.102,.783,rounded(4.589,1.326,.084),.039,copper,'metal')
  d.solid(0,.392,.247,rounded(4.51,.434,.091),1.436,shadow,'velvet')
  d.solid(0,1.796,.286,rounded(4.539,.483,.094),.056,bronze,'metal')
  d.rod([-2.219,1.782,.409],[2.219,1.782,.409],.068,wine,'velvet',12)
  panel(d,54,18,p,(u,v)=>tint(wine,(.307+.581*pinch(u,v))*(.554+.529*v)))
  for(let j=1;j<6;j++)for(let k=j%2?1:2;k<18;k+=2){
    const [x,y,z]=p(k/18,j/6)
    d.ball(x,y,z+.013,.017,.016,.013,gilt,'metal',5)
  }
  d.at(0,-.373,.392,0,()=>{
    for(const k of [-1.5,-.5,.5,1.5])cushion(d,k,1.067,.948)
  })
  for(const s of pair){
    const x=s*2.208
    d.block(x,.238,.844,.163,.548,1.318,0x461827,'velvet',.041)
    d.rod([x,.773,.362],[x,.773,1.416],.106,wine,'velvet',12,.099,true)
    d.block(x,.787,.397,.151,1.021,.194,bronze,'metal',.038)
    d.block(x,.231,1.491,.1,.587,.062,bronze,'metal',.018)
    d.panel(x,.262,1.528,.024,.454,gilt,'metal')
    d.rod([x,.773,1.421],[x,.773,1.549],.098,copper,'metal',12,.076,true)
    d.ball(x,.773,1.546,.052,.052,.026,shadow,'velvet',8)
    d.ball(x,.773,1.569,.021,.021,.013,gilt,'metal',6)
    for(let i=0;i<6;i++){
      const u=s*(.138+i*.323)
      d.block(u,.144,1.483,.308,.238,.022,0x51192d,'velvet',.008)
      d.panel(u,.173,1.499,.012,.159,bronze,'metal')
    }
  }
}

// This replaces the rectangular back and solid seat of the low-detail
// version. The seat width, arm depth and footprint match its collision hull.
export function settee(d){
  d.solid(0,.008,.445,rounded(3.097,1.041,.132),.177,shadow,'velvet')
  d.solid(0,.137,.445,rounded(3.221,1.199,.163),.647,velvet,'velvet')
  for(const [h,w,c] of [[.103,3.14,bronze],[.161,3.25,copper],[.722,3.224,bronze]]){
    d.solid(0,h,.445,rounded(w,w-2.017,.131),.029,c,'metal')
  }
  d.solid(0,.668,.025,rounded(3.159,.361,.161),.624,shadow,'velvet')
  d.solid(0,1.269,.026,rounded(3.169,.329,.154),.036,bronze,'metal')
  for(let i=0;i<15;i++)bolster(d,i)
  for(let k=-1;k<=1;k++)cushion(d,k)
  for(const s of pair){
    const x=1.465*s
    d.solid(x,.277,.494,rounded(.314,1.148,.154),.727,velvet,'velvet')
    d.rod([x,1.008,.078],[x,1.008,1.056],.157,wine,'velvet',18,.139,true)
    for(const [z,r,c] of [[1.047,.131,copper],[1.056,.119,bronze],[1.063,.099,shadow],[1.072,.052,gilt]]){
      d.rod([x,1.008,z],[x,1.008,z+.017],r,c,'metal',18,r,true)
    }
    d.ball(x,1.008,1.089,.034,.034,.017,velvet,'velvet',8)
    for(const u of pair){
      const a=[x+u*.063,.953,1.08],b=[x+u*.067,.268,1.054]
      d.rod(a,b,.009,copper,'metal',6)
      d.rod(b,[x,.167,1.034],.009,bronze,'metal',6)
      d.rod([x+u*.036,.848,1.086],[x+u*.036,.343,1.065],.008,gilt,'metal',5)
    }
    d.block(x,.259,1.049,.108,.669,.043,shadow,'velvet',.016)
  }
  for(let i=-18;i<=18;i++){
    const x=i*.071,h=.314-.126*cos(i*.34)
    d.ball(x,.729,1.06,.012,.012,.008,gilt,'metal',5)
    d.block(x,.159,1.048,.046,h,.019,i%2?shadow:0x4e2528,'metal')
  }
}

// Twelve hand-cut flutes form the rising bowl of the standard lamp.
// The shallow fillet under the rim repeats the stones on the roof.
export function readingLamp(d){
  const amber=0xc57c42, cream=0xffdf95, jade=0x257378, ink=0x371933
  const p=(i,t,r=0)=>{
    const a=i*TAU/12,k=.205+.138*t+r
    return [k*sin(a),1.828+.566*t,k*cos(a)]
  }
  for(let i=0;i<12;i++){
    const a=p(i,0),b=p(i+1,0),c=p(i,.839),e=p(i+1,.839)
    const m=p(i+.5,.392,.011)
    const l=p(i,.982),r=p(i+1,.982),j=p(i+.5,.9,.007)
    const light=tint(cream,.936+.115*cos(i*2.311))
    const trim=i%2?jade:wine
    enamel(d,[a,b,m],[bronze,amber,light])
    enamel(d,[b,e,m],[copper,gilt,light])
    enamel(d,[e,c,m],[amber,amber,light])
    enamel(d,[c,a,m],[gilt,copper,light])
    enamel(d,[c,e,j],[ink,trim,cream])
    enamel(d,[c,l,j],[trim,ink,amber])
    enamel(d,[l,r,j],[bronze,gilt,cream])
    enamel(d,[r,e,j],[ink,trim,amber])
    d.rod(c,e,.008,gilt,'metal',5)
    if(i%2===0){
      const s=sin(i*TAU/12),v=cos(i*TAU/12)
      d.rod([.034*s,.258,.034*v],[.029*s,1.624,.029*v],.0047,gilt,'metal',5)
      d.rod(p(i,.016,-.017),[0,1.921,0],.007,bronze,'metal',4)
    }
  }
  d.disc(0,2.374,0,.334,.334,amber,'shade',12)
  for(const [y,r,h,c]of [[.047,.218,.016,bronze],[.176,.096,.022,gilt],[.383,.048,.031,bronze],
    [1.428,.047,.033,gilt],[1.586,.061,.014,bronze],[1.609,.073,.042,gilt],[1.791,.207,.014,bronze]]){
    d.column(0,y,0,r,h,c,'metal',r+.006,12)
  }
}
