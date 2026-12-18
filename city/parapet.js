import { bay } from './sight.js'
import { TAU, sin, cos } from './draft.js'
import { balustrade as plain, diffuser } from './ornament.js'

// Cold schist, a strip of oil-blackened bronze under the edge and a line
// of old copper. The handrail is kept dark enough to frame the lit city.
const night=0x070c18, indigo=0x111c34, brass=0x905535, foot=0x090e1e
const stone=(value=1)=>[.791*value,1.168*value,1.931*value]

// A turned baluster. Start and end inside the rail beds. The narrow fillet
// under the bell and the foot both pick up light on their upper shoulder.
const stages=[[.128,.111,.59],[.158,.111,.9],[.167,.107,1.22],[.174,.091,.95],
  [.186,.084,.64],[.201,.088,.7],[.229,.102,.82],[.259,.109,.93],
  [.295,.108,1.02],[.338,.097,1.08],[.39,.077,1.],[.454,.058,.9],
  [.532,.047,.88],[.617,.044,.84],[.714,.05,.84],[.785,.062,.81],
  [.814,.071,.77],[.822,.08,1.05],[.838,.08,1.16],[.843,.073,.73],
  [.873,.079,.77],[.897,.101,.84],[.916,.119,.46]]

function spindle(d,x,z,n) {
  const b=d.batch('slate'),base=b.p.length/3,stride=n+1
  const offset=.48*x+.526*sin(x*4.5)
  for(let j=0;j<stages.length;j++){
    const [h,r,polish]=stages[j]
    const [y0,r0]=stages[Math.max(0,j-1)],[y1,r1]=stages[Math.min(stages.length-1,j+1)]
    const inv=1/Math.hypot(y1-y0,r1-r0)
    const ny=(r0-r1)*inv,radial=(y1-y0)*inv
    for(let i=0;i<=n;i++){
      const a=i*TAU/n,s=sin(a),c=cos(a)
      const nx=radial*s,nz=radial*c
      const color=stone(polish*(.6+.255*nz-.288*nx+.372*ny))
      d.vertex(b,x+r*s,h,z+r*c,nx,ny,nz,color,offset+i*.286/n,h*.59)
      if(!j||i===n)continue
      const i0=base+(j-1)*stride+i,i1=i0+1
      b.i.push(i0,i1,i1+stride,i0,i1+stride,i0+stride)
    }
  }
}

// Extrude the polished coping as one slab. The ogee returns under the
// projecting edge into a drip recess and the top is crowned for runoff.
const nosing=[[0,1.114,1.47],[.191,1.11,1.49],[.212,1.108,1.63],
  [.22,1.106,1.78],[.226,1.101,1.61],[.227,1.095,1.27],
  [.225,1.089,1.02],[.219,1.085,.79],[.209,1.083,.47],
  [.202,1.078,.63],[.201,1.073,.8],[.187,1.073,.58],
  [.185,1.081,.49],[.168,1.081,.58],[.168,1.077,.52],[0,1.077,.48]]
function coping(d,x,w,light) {
  const a=x-w*.5,b=x+w*.5
  for(const sign of [-1,1]){
    let start=0
    for(let j=1;j<nosing.length;j++){
      const [u,h]=nosing[j-1],[v,k,gain]=nosing[j]
      const face=[[a,h,sign*u],[a,k,sign*v],[b,k,sign*v],[b,h,sign*u]]
      // Keep UV continuous around the turn. Each side flows from the
      // same centreline and returns beneath the shadow of the lip.
      const end=start+sign*.48*Math.hypot(v-u,k-h)
      const uv=[[a*.48,start],[a*.48,end],[b*.48,end],[b*.48,start]]
      d.face(sign>0?face:face.reverse(),stone(gain*light),'slate',sign>0?uv:uv.reverse())
      start=end
    }
  }
}
// Each corner has one stone post. The two rail centre lines meet at
// slightly different offsets under its cap, at most 6 cm apart.
const corners=new WeakMap()
function pier(d,x,h,z,v) {
  let posts=corners.get(d)
  if(!posts)corners.set(d,posts=[])
  const [u,y,t]=d.world(x,h,z)
  if(posts.some(([a,b,c])=>(u-a)**2+(t-c)**2<.08**2&&Math.abs(y-b)<.01))return
  posts.push([u,y,t])
  d.block(x,h+.023,z,.312,.953,.327,night,'paint',.024)
  for(const [k,w,m,c]of [[.001,.404,.118,1.043],[.118,.362,.022,.65],
    [.142,.376,.056,.921],[.212,.338,.029,.63],[.806,.337,.032,.784],
    [.864,.368,.041,.94],[.905,.389,.06,1.012],[.963,.412,.043,.893]]){
    d.block(x,h+k,z,w,m,w-.009,stone(v*c),'slate',.014)
  }
  for(const s of [-1,1]) {
    d.at(x,h,z+s*.162,s===1?0:Math.PI,()=>{
      for(const j of [-1,0,1]){
        const b=j===0?.073:.055
        d.block(j*.079,.236,.002,b,.613,.028,stone(.96*v),'slate')
        d.panel(j*.078+.005,.261,.017,.028,.548,0x0c1528,'paint')
        d.panel(j*.078-.029,.258,.018,.005,.554,0x263b5d,'paint')
      }
      const bloom=(x,y,z)=>d.face([[x-.028,y,z],[x,y-.057,z],[x+.028,y,z],[x,y+.061,z]],
        0x6e4333,'paint')
      bloom(0,.614,.021)
    })
  }
  d.block(x,h+1.107,z,.459,.016,.458,0x080b18,'paint',.029)
  d.block(x,h+1.123,z,.428,.031,.434,stone(v*1.13),'slate',.013)
  d.block(x,h+1.154,z,.373,.007,.391,foot,'paint',.017)
  d.block(x,h+1.161,z,.327,.006,.361,stone(.852*v),'slate',.013)
}

// The old albumen blue of the street side, with a mitered edge at every
// corner and the faint second reflection on the upper polished nosing.
function parapet(d,x,y,z,w) {
  const n=Math.max(1,Math.ceil(w/2.693)),m=w/n
  d.at(x-w*.5,y,z,0,()=>{
    d.block(w*.5,-.013,0,w,.095,.374,stone(.741),'slate')
    d.block(w*.5,.081,0,w,.048,.391,stone(.978),'slate')
    d.block(w*.5,.131,0,w,.006,.372,night,'paint')
    d.block(w*.5,.953,0,w,.066,.328,indigo,'paint')
    d.block(w*.5,.912,0,w,.047,.303,foot,'paint')
    for(let j=0;j<=n;j++){
      const u=j*m
      const light=.86+.136*cos(j*3.97-.32)
      pier(d,u,.002,0,light)
      if(j===n)continue
      const c=u+m*.5
      d.block(c,1.004,0,m-.007,.028,.384,0x121a2d,'paint')
      d.block(c,1.032,0,m-.006,.027,.429,stone(.787*light),'slate',.005)
      d.block(c,1.058,0,m-.005,.02,.365,night,'paint',.006)
      coping(d,c,m-.007,light)
      for(const s of [-1,1]){
        d.block(c,1.058,s*.219,m-.014,.007,.012,0x313758,'paint')
        d.block(c,.949,s*.159,m-.036,.01,.009,0x643737,'metal')
        d.block(c,.124,s*.202,m-.084,.004,.008,0x233453,'paint')
      }
      const count=Math.max(1,Math.round((m-.315)/.332)),step=(m-.331)/count
      for(let k=0;k<count;k++)spindle(d,u+.165+step*(k+.5),0,12)
    }
  })
}

function bronzeCap(d,x,y,z,w,top,n) {
  for(const [k,width,tint,h]of [[-.018,.132,0x030710,.013],
    [-.005,.142,0x413442,.007],[.024,.134,0x24131e,.008]]){
    d.block(x,y+top+k,z,w,h,width,tint,'paint')
  }
  for(const s of [-1,1]){
    // Half-oval grip, rolled on the two shoulders over a narrow rebate.
    let u=0,h=.064
    for(let j=1;j<=9;j++){
      const a=j*TAU/36,v=.067*sin(a),k=.032+.032*cos(a)
      const face=[[x-w/2,y+top+h,z+s*u],[x-w/2,y+top+k,z+s*v],
        [x+w/2,y+top+k,z+s*v],[x+w/2,y+top+h,z+s*u]]
      const sheen=.33+.76*cos(a)+.29*Math.exp(-((j-4)**2)*.66)
      d.face(s>0?face:face.reverse(),[.104*sheen,.043*sheen,.036*sheen],'paint')
      u=v;h=k
    }
    const end=Array.from({length:19},(_,j)=>{
      const a=(j-9)*TAU/36
      return [x+s*w/2,y+top+.032+.032*cos(a),z+.067*sin(a)]
    })
    d.face(s>0?end:end.reverse(),0x472230,'paint')
    d.block(x,y+top+.009,z+s*.071,w,.002,.004,0x7a453d,'paint')
    d.rod([x-w/2,y+top+.041,z+s*.064],[x+w/2,y+top+.041,z+s*.064],
      .003,0x79472c,'metal',8)
  }
  for(let i=0;i<=n;i++){
    d.at(x+(i/n-.5)*w,y+top,z,0,()=>{
      d.block(0,.035,0,.155,.032,.152,0x2d1424,'paint',.021)
      d.block(0,.067,0,.138,.009,.13,0x5e3936,'paint',.013)
      d.block(0,.076,0,.115,.012,.109,0x161427,'paint',.012)
      d.block(0,.089,0,.076,.004,.072,0x63423d,'paint',.017)
    })
  }
}

// Small fluted opal lamps, faceted like the taller light at the loggia.
// The brightest band of each one sits just below the metal shade.
export function cornLamp(d,x,h,z) {
  d.at(x,h,z,0,()=>{
    d.block(0,.016,0,.294,.143,.309,night,'paint',.035)
    for(let i=0;i<4;i++){
      d.at(0,0,0,Math.PI*.5*i,()=>{
        d.panel(0,.171,.142,.129,.773,0x0a1022,'paint')
        for(const j of [-1,0,1]){
          d.block(j*.042,.224,.143,.018,.644,.024,stone(1.263),'slate',.003)
          const b=.277+.071*Math.abs(j)
          d.panel(j*.042-.006,b,.156,.003,.804-b,0x4a4451,'paint')
        }
      })
    }
    for(const [k,w,c,v]of [[.139,.326,.017,1],[.159,.303,.037,.9],[.904,.289,.073,.93],
      [1.028,.306,.026,1.141],[1.055,.347,.079,1.263],[1.134,.289,.028,.971]]){
      d.block(0,k,0,w,c,w,stone(v),'slate',.024)
    }
    for(const [a,r,s,b,k] of [[1.16,.079,.144,.064,brass],
      [1.224,.139,.123,.037,night],[1.261,.118,.144,.293,0xffcf85],
      [1.554,.16,.121,.03,0x291826],[1.584,.132,.053,.081,0x241320],
      [1.665,.048,.013,.053,brass],[1.718,.018,.006,.021,0x381c22]]){
      if(a===1.261)diffuser(d,0,a,0,r,b,s,10,k)
      else d.column(0,a,0,r,b,k,'metal',s,10)
    }
    for(let j=0;j<10;j++){
      const a=j*TAU/10
      const q=(r,y)=>[r*cos(a),y,r*sin(a)]
      d.rod(q(.119,1.217),q(.152,1.566),.009,night,'paint',4)
      d.rod(q(.153,1.581),q(.033,1.672),.006,brass,'metal',4)
    }
    d.column(0,1.521,0,.145,.012,0xffe0a2,'paint',.15,10)
  })
}


export function balustrade(d,x,y,z,w,stone=false,scrolls=true) {
  if(!d.materials?.slate)return plain(d,x,y,z,w,stone,scrolls)
  if(stone)return bay(d,()=>parapet(d,x,y,z,w))
  plain(d,x,y,z,w,false,scrolls)
  bronzeCap(d,x,y,z,w,.988,Math.ceil(w/2.55))
}
