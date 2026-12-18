import { HALF, TAU, sin, cos, tint } from './draft.js'
import { enamel, glassDrop, cabochon, aureole } from './opalGlass.js'

const bronze=0x8e573c, gilt=0xc69257, amber=0xee9c50, jade=0x27616b
const opal=0x9bdbce, cream=0xffdda2, ink=0x100e20, claret=0x852436
const sides=[-1,1]

// An inlaid scallop over each shoulder of the existing open lintel. A
// hollow middle leaves a wide view of the saxophonist from the lobby.
function springer(d,s) {
  const p=(i,k,z)=>[s*(2.719-k*.866*cos(i*HALF/10)),4.786-k*.862*sin(i*HALF/10),z]
  const corner=[s*2.821,4.812,.145]
  for(let j=0;j<10;j++){
    const a=p(j,1,.127),b=p(j+1,1,.127),m=p(j+.5,.709,.179)
    enamel(d,[a,b,m],[0x201428,j%2?bronze:0x33314a,0x4d3028])
    enamel(d,[a,m,corner],[0x413134,j%2?0xb07642:0x705345,0x6b3423])
    enamel(d,[m,b,corner],[0x6b321e,j%2?0x532438:0x1d2f42,0x192333])
    d.rod(a,b,.037,bronze,'metal',5)
    d.rod(p(j,.939,.187),p(j+1,.939,.187),.013,gilt,'shade',4)
    if(j%2===1)d.rod(p(j,.865,.191),p(j,.517,.18),.014,gilt,'metal',5,.004)
  }
  for(const k of [.101,.214]){
    d.rod([s*2.738,4.793,k],[s*2.738,3.561,k],.021,bronze,'metal')
    d.rod([s*1.82,4.773,k],[0,4.773,k],.021,gilt,'metal')
  }
}

// The two cheek pieces are narrow enough to keep the original column
// colliders, and the vertical reeds turn toward the light at each sconce.
function pier(d,s,bands) {
  d.at(s*3.06,0,0,0,()=>{
    if(bands)for(const y of [.28,.314,1.955,2.019,3.371,3.42,4.894,5.08,6.422,7.138]){
      d.column(0,y,0,.319,y===4.894?.168:.023,bronze,'metal',.319,14,0,false)
    }
    for(let i=-3;i<=3;i++){
      const u=i*.319,x=.322*sin(u),z=.322*cos(u)
      const h=1.35-.21*Math.abs(i)
      for(const [b,t] of [[1.898-h,1.898],[3.483,3.483+h],[5.091,5.091+h*.936]]){
        d.rod([x,b,z],[x,t,z],.027,i%2?bronze:0x916541,'metal',5)
        const l=i%2?0x47302a:0xb56e40
        const hot=b>5?.849:1.
        d.rod([x,b+.031,z+.026],[x,t-.031,z+.026],.008,tint(l,hot),'shade',4)
      }
    }
    const p=(u,k,z)=>[u,2.641+k,z]
    for(const k of sides) {
      const a=p(0,k*.969,.328),b=p(.236,k*.566,.311),c=p(-.236,k*.566,.311),m=p(0,k*.626,.399)
      enamel(d,[a,b,m],[0x382531,bronze,gilt])
      enamel(d,[a,m,c],[jade,opal,0x372634])
      d.rod(a,b,.024,gilt,'metal',5)
      d.rod(a,c,.024,gilt,'metal',5)
    }
    glassDrop(d,0,2.107,.394,.117,.279,cream)
    for(let j=-2;j<=2;j++){
      const h=6.921-.072*Math.abs(j),x=.124*j
      d.block(x,6.446,.317,.119,h-6.39,.116,bronze,'metal',.015)
      d.panel(x,6.498,.378,.047,h-6.45,j%2?0xa35733:0x518889,'shade')
    }
    aureole(d,0,2.634,.336,1.408,4.852,0xff7935,.084)
  })
}

function frieze(d) {
  for(let j=-13;j<=13;j++){
    const x=.194*j,h=.531-.284*Math.abs(sin(j*TAU/13))
    const c=Math.abs(j)%2?0x683039:0x194451
    const q=[x,6.57,.351]
    const b=[x-.082,6.562+h,.332],t=[x,6.623+h,.36],a=[x+.082,6.562+h,.332]
    const m=[x,6.514+h*.704,.411]
    enamel(d,[q,b,m],[0x361934,c,bronze])
    enamel(d,[q,m,a],[0x1c202c,gilt,c])
    enamel(d,[a,m,t],[c,gilt,j%2?amber:opal])
    enamel(d,[b,m,t],[bronze,0x4c291f,amber])
    d.rod(q,t,.014,bronze,'metal',5,.009)
  }
  for(const [y,w,h,z,c] of [[4.807,6.139,.038,.291,gilt],[4.984,5.766,.131,.293,ink],
    [5.11,5.793,.046,.354,bronze],[5.229,5.529,.041,.246,gilt],[6.446,5.565,.039,.291,bronze],[6.507,5.784,.044,.326,gilt]]){
    d.block(0,y,z,w,h,.138,c,'metal',.014)
  }
  for(let j=-12;j<=12;j++){
    const x=j*.214
    d.block(x,5.02,.359,.166,.051,.027,j%2?0x684333:0x93583b,'metal',.006)
    if(j%3===0)d.ball(x,5.044,.387,.028,.026,.021,cream,'lamp',5)
  }
  for(const s of sides) {
    d.block(s*2.676,5.24,.259,.074,1.246,.091,gilt,'metal')
    d.rod([s*2.538,5.313,.268],[s*2.538,6.391,.268],.017,bronze,'metal',5)
    cabochon(d,s*2.529,5.835,.293,.122,.187,gilt,opal,jade,12)
  }
}

// The high velvet swags follow the grid of the existing pair of windows.
// They frame just the upper edge of the skyline, on both sides of the glass.
function swag(d) {
  const p=(i,k)=>{
    const t=i/32,x=3.314*t-1.657,sag=(1-t*t-(1-t)**2)*2
    const y=6.364-.134*k-.627*sag*(.684+.061*k)
    return [x,y,.274+.126*sag+.046*sin(k*2.667+t*.637)]
  }
  for(let i=0;i<32;i++){
    for(let k=0;k<5;k++){
      const a=p(i,k),b=p(i+1,k),m=p(i+1,k+1),n=p(i,k+1)
      d.face([n,m,b,a],tint(claret,.321+.617*(k%2)),'velvet',[[i/15,k/9],[(i+1)/15,k/9],[(i+1)/15,(k+1)/9],[i/15,(k+1)/9]])
    }
    d.rod(p(i,5),p(i+1,5),.023,gilt,'metal',4)
    if(i%2===1) {
      const [x,y,z]=p(i,5)
      d.rod([x,y,z],[x,y-.077,z],.009,gilt,'metal',4)
      glassDrop(d,x,y-.128,z,.043,.109,i%4===1?gilt:0xb16e40)
    }
  }
}

// The little return window is seen in near silhouette against the city.
// Use narrow grazes of reflected brass rather than another bright sign.
function nightWindow(d) {
  d.at(4.105,.324,-16.233,.185,()=>{
    const arch=(i,r,z)=>[r*cos(Math.PI*i/24),2.792+r*sin(Math.PI*i/24),z]
    for(let j=0;j<24;j++){
      const a=arch(j,.681,.235),b=arch(j+1,.681,.235)
      const c=arch(j+1,.791,.233),e=arch(j,.791,.233)
      d.face([a,e,c,b],j%2?0x603130:0x804131,'metal')
      d.rod(a,b,.011,0x97573a,'metal',5)
      d.rod(c,e,.013,0x8f563c,'metal',4)
      if(j%2===0) {
        const p=arch(j,.539,.156),q=arch(j,.624,.173)
        d.rod(p,q,.011,0x904531,'metal',4)
        d.ball(...arch(j+.5,.738,.239),.014,.014,.011,0xa55731,'metal',6)
      }
    }
    for(const s of sides){
      for(const [r,v,c] of [[.681,.011,0x944931],[.791,.013,0x6a392e],[.863,.018,0x442337]]){
        d.rod([s*r,.074,.238],[s*r,2.795,.238],v,c,'metal',5)
      }
      const u=s*.111
      d.block(u,.892,.173,.085,.705,.047,0x362432,'marble',.014)
      for(const h of [1.034,1.447]){
        d.rod([u,h,.196],[u,h,.278],.019,gilt,'metal',7,.024)
        d.ball(u,h,.278,.027,.031,.026,bronze,'metal',7)
      }
      d.rod([u,1.034,.278],[u,1.447,.278],.016,0xb57645,'metal',7)
      for(const y of [.178,.251,.292,2.718])d.block(s*.33,y,.199,.618,.012,.026,bronze,'metal')
      for(let j=0;j<3;j++){
        const x=s*(.162+j*.182)
        d.rod([x,2.181,.156],[x,2.573,.156],.011,0x6a2b28,'metal',5)
        glassDrop(d,x,2.28,.178,.059,.129,0x85402b,0x361622)
      }
    }
    cabochon(d,0,2.791,.235,.096,.118,0x76332a,0x813326,0x270e1a,12)
    for(const h of [3.717,3.756,3.883])d.block(0,h,.229,1.826,.017,.046,0x744232,'metal')
  })
  for(let i=0;i<3;i++){
    const x=5.196+.17*i,z=-16.074-.126*i
    d.at(x,0,z,0,()=>{
      for(const y of [.172,1.371,1.537,1.753,1.829]){
        d.block(0,y,.111,.193,.022,.055,bronze,'metal',.011)
      }
      for(let j=-1;j<=1;j++){
        d.rod([.041*j,1.858,.099],[.041*j,3.619+.046*j,.099],.013,j?0x784132:0x42222a,'metal',6)
        d.rod([.041*j,.311,.114],[.041*j,1.286,.114],.01,j?0x543435:0x3e2533,'metal',5)
      }
    })
  }
}

export function opalPortal(d) {
  nightWindow(d)
  for(const face of sides){
    d.at(0,0,-2,face<0?Math.PI:0,()=>{
      frieze(d)
      for(const s of sides){
        springer(d,s)
        pier(d,s,face>0)
      }
      for(const x of [5.375,10.125])d.at(face*x,0,0,0,()=>swag(d))
    })
  }
}

// The drawing-room carpet has its own fine weave. A shaped border runs
// parallel to, but short of, the seated guests' feet and contact shadows.
export function parquetThread(d) {
  const line=(a,b,w,c)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],k=w*.5/Math.max(.001,Math.hypot(dx,dz))
    const p=([x,z],s)=>[x+s*dz*k,.032,z-s*dx*k]
    d.face([p(a,-1),p(a,1),p(b,1),p(b,-1)],c,'paint')
  }
  const border=(x,z,w,h,t,c)=>{
    line([x,z],[x+w,z],t,c)
    line([x+w,z],[x+w,z+h],t,c)
    line([x+w,z+h],[x,z+h],t,c)
    line([x,z+h],[x,z],t,c)
  }
  for(const u of [0,.052,.197,.232]){
    border(2.689+u,-1.169+u,4.314-u*2,13.321-u*2,.014,u===0||u===.197?0x4c2b32:0x955b39)
  }
  for(let j=0;j<35;j++){
    const z=-.923+j*.376
    for(const s of sides){
      const x=4.846+s*2.034
      for(const k of sides){
        const p=(a,b)=>[x+k*a,.032,z+b]
        const l=p(.048,0),r=p(.034,0)
        d.face([p(0,-.146),l,r,p(0,-.106)],0x6f3e2d,'paint')
        d.face([p(0,.106),r,l,p(0,.146)],0x684035,'paint')
      }
    }
  }
  for(let j=0;j<12;j++)for(let i=0;i<5;i++){
    const x=3.414+i*.717,z=-.467+j*1.044+(i%2)*.488
    const c=(i+j)%2?0x522a38:0x422039
    for(const k of sides){
      line([x,z-.239],[x+k*.158,z-.042],.014,c)
      line([x+k*.158,z-.042],[x,z+.145],.014,c)
      line([x+k*.089,z-.083],[x+k*.016,z+.083],.013,0x612b38)
    }
    line([x,z-.117],[x,z+.092],.017,0x825046)
  }
}
