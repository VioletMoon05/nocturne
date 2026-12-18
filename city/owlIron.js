import * as THREE from 'three'
import { Draft, TAU, sin, cos, tint } from './draft.js'

// Die-stamped, fluted vanes on six pivots. All the brasswork shares one
// drawing, including the thin strips of green enamel sitting in the folds.
const black=0x061522,jet=0x081728,steel=0x25465d,teal=0x286276
const brass=0xb97442,old=0x723d2c,gold=0xf5ac57,pearl=0xd8ffec
const opal=0x51eacb,peacock=0x2ea598
const finish={enamel:1,lens:2,fire:3,blade:4,gilt:5,jade:6,ivory:7,clock:8}
class Casting extends Draft {
  constructor(material){
    super({brass:material},'South Foundry • third shift')
    this.attachment=[]
    this.pivot=0
  }
  batch(kind){
    this.coat=finish[kind]||0
    return super.batch('brass')
  }
  vertex(batch,x,y,z,nx,ny,nz,c,u,v){
    super.vertex(batch,x,y,z,nx,ny,nz,c,u,v)
    this.attachment.push(this.pivot,this.coat)
  }
}

function disc(d,x,y,z,r,c,kind='brass',n=20){
  const uv=Array.from({length:n},(_,i)=>[cos(i*TAU/n),sin(i*TAU/n)])
  d.face(uv.map(([u,v])=>[x+r*u,y+r*v,z]),c,kind,uv)
}
function trim(d,a,b,w,c,kind='brass',end=w){
  const x=b[0]-a[0],y=b[1]-a[1],r=.5/Math.hypot(x,y)
  const row=([u,v,z],k)=>[u-y*r*k,v+x*r*k,z]
  d.face([row(a,-w),row(b,-end),row(b,end),row(a,w)],c,kind)
}

// Fold each casting before adding the inlay. Width and length are
// engraved coordinates, keeping the enamel flush with both metal faces.
function quill(d,a,b,w,shade,crest=opal) {
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
  const u=-y*w/Math.hypot(x,y),v=x*w/Math.hypot(x,y)
  const p=(t,k,lift)=>[a[0]+x*t+k*u,a[1]+y*t+k*v,a[2]+z*t+lift*w]
  const coat=crest===pearl?'ivory':crest===gold?'gilt':crest===peacock?'jade':'blade'
  const stations=[[0,.217,.037],[.311,.854,.216],[.759,1,.311],[1,0,0]]
  for(const s of [-1,1]){
    const dye=tint(shade,s>0?.823:1.11)
    for(let j=0;j<3;j++){
      const [t,k,l]=stations[j],[r,h,f]=stations[j+1]
      const points=[p(t,0,l),p(t,s*k,-l*.497),p(r,s*h,-f*.497)]
      const uv=[[t,0],[t,s*k],[r,s*h]]
      if(j<2){
        points.push(p(r,0,f))
        uv.push([r,0])
      }
      d.face(points,dye,coat,uv)
    }
  }
}

function eye(d,s){
  const x=.478*s,y=.92
  // A swept cheek-piece joins the mask to the lower ring. Its scallop
  // supports the little brass bolts under the rim when seen from below.
  for(let i=0;i<7;i++){
    const a=.126+i*.237,b=a+.236
    const at=(q,r,z)=>[x+s*r*sin(q),y-r*cos(q),z]
    d.face([at(a,.374,.941),at(b,.374,.941),at(b,.548,.804),at(a,.548,.804)],
      i%2?steel:teal,'brass')
    trim(d,at(a,.55,.819),at(b,.55,.819),.031,gold)
  }
  d.rod([x,y,.569],[x,y,.961],.453,old,'brass',24,.426,true)
  disc(d,x,y,.966,.427,black)
  disc(d,x,y,.974,.399,gold)
  disc(d,x,y,.979,.353,jet)
  for(let i=0;i<18;i++){
    const a=i*TAU/18
    const at=(r,b)=>[x+r*cos(a+b),y+r*sin(a+b),.985]
    d.face([at(.374,-.061),at(.432,-.067),at(.432,.067),at(.374,.061)],brass,'brass')
    if(i%3===0)disc(d,x+.406*cos(a),y+.406*sin(a),.988,.016,pearl,'enamel',7)
  }
  disc(d,x,y,.99,.319,brass)
  disc(d,x,y,.993,.29,black)
  disc(d,x,y,1.001,.282,pearl,'lens',28)
}
function mask(d) {
  d.pivot=1
  d.ball(0,.976,.129,1.009,.932,.779,jet,'brass',16)
  d.ball(0,.936,.401,1.013,.825,.482,steel,'brass',14)
  for(const s of [-1,1]){
    for(let k=0;k<9;k++){
      const a=(k/8-.537)*3.347
      const u=.478+.692*cos(a),v=.93+.923*sin(a)
      quill(d,[s*.406,.93,.667],[s*u,v,.449-.17*sin(a)],.173,k%2?teal:steel,k%3?peacock:gold)
    }
    // A high chased brow grows into the owlish ear tufts.
    quill(d,[s*.136,1.124,.692],[s*1.387,2.114,.009],.239,old,opal)
    quill(d,[s*.354,1.142,.708],[s*1.258,1.863,.254],.16,teal,peacock)
    eye(d,s)
    const p=(x,y,z)=>[s*x,y,z]
    const a=p(.008,.857,1.115),b=p(.259,1.239,1.09)
    const c=p(.99,1.593,.801),e=p(1.302,1.917,.353)
    const f=p(.961,1.314,.954),g=p(.492,1.273,1.063)
    d.face([a,b,g],brass,'brass')
    d.face([g,b,c,f],brass,'brass')
    d.face([c,e,f],gold,'brass')
    trim(d,a,g,.046,pearl,'enamel',.027)
    trim(d,g,f,.027,gold,'fire',.021)
    trim(d,f,e,.023,peacock,'enamel',.01)
    const chin=p(.124,.276,.931)
    d.face([p(.836,.623,.861),p(.53,.369,.901),chin,p(.39,.231,.718)],old,'brass')
    d.face([p(.165,.435,.959),chin,p(.04,.136,.689)],steel,'brass')
    trim(d,p(.847,.621,.979),p(.53,.369,.912),.092,brass,'brass',.064)
    trim(d,p(.53,.369,.912),chin,.071,gold,'brass',.021)
    d.face([p(.008,.867,1.111),p(.229,.619,.946),p(.21,.327,.887),p(0,.263,1.161)],old,'brass')
    d.face([p(0,.992,1.114),p(.188,.678,1.118),p(0,.263,1.212),p(0,.616,1.326)],s<0?gold:brass,'brass')
    for(let i=0;i<3;i++){
      const r=.38+i*.174
      quill(d,p(.012,1.231,1.026),p(r,1.812-.167*i,.566),.127,old,i===1?gold:teal)
    }
  }
  quill(d,[0,1.897,.412],[0,1.034,1.176],.21,brass,opal)
  disc(d,0,1.328,1.013,.097,jet)
  disc(d,0,1.328,1.018,.073,gold)
  disc(d,0,1.328,1.021,.054,opal,'enamel')
}

function torso(d) {
  d.pivot=0
  d.ball(0,-.449,-.035,.98,1.464,.756,black,'brass',16)
  // The central pendant is the counterweight to the folding wings.
  for(let i=-3;i<=3;i++){
    const u=i/3
    quill(d,[.123*i,-1.098,-.17],[u*1.011,-3.538+Math.abs(u)*1.024,-.529],.239,
      i%2?steel:teal,i===0?pearl:opal)
  }
  for(const s of [-1,1]){
    d.ball(.751*s,-.114,-.06,.458,.723,.411,steel,'brass',9)
    for(let j=0;j<5;j++) {
      const x=.949-.074*j,y=.117-.349*j
      quill(d,[s*x,y,.533],[s*.041,y-.661,.742-.027*j],.271,j%2?teal:steel,j===3?gold:opal)
      trim(d,[s*x,y,.553],[0,y-.648,.768-.027*j],.026,brass,'brass',.019)
    }
    for(let j=0;j<3;j++){
      const u=s*(.151+.132*j)
      d.chain([[u,-1.557,.17],[u,-1.683,.418],[u,-1.856,.379]],.042,brass,'brass',5)
      d.rod([u,-1.856,.379],[u,-1.921,.216],.048,gold,'brass',5,.004)
    }
    quill(d,[s*.563,-1.226,.277],[s*.113,-2.147,-.093],.256,steel,gold)
  }
  const rhomb=(w,h,z,c,k)=>d.face([[0,-.879+h,z],[w,-.879,z],[0,-.879-h,z],[-w,-.879,z]],c,k)
  rhomb(.437,.849,.813,black,'brass')
  rhomb(.391,.762,.824,gold,'brass')
  rhomb(.329,.704,.831,steel,'brass')
  rhomb(.199,.568,.847,opal,'enamel')
  for(const s of [-1,1]){
    d.face([[0,-.301,.851],[s*.171,-.879,.851],[0,-.879,1.064]],s>0?peacock:opal,'enamel')
    d.face([[0,-1.432,.851],[s*.171,-.879,.851],[0,-.879,1.064]],s>0?teal:peacock,'enamel')
    for(let i=0;i<4;i++){
      const x=(.056+.151*i)*s
      trim(d,[x,-1.091,-.601],[x,-1.723,-.287],.061,brass,'brass',.018)
    }
  }
  trim(d,[0,-.311,.861],[0,-.879,1.079],.031,pearl,'fire',.082)
  trim(d,[0,-.879,1.079],[0,-1.432,.859],.082,pearl,'fire',.011)
}

function hinge(d,x,y,z,r) {
  d.rod([x,y,z-.253],[x,y,z],r,old,'brass',14,.963*r,true)
  disc(d,x,y,z+.004,.964*r,brass,'brass',16)
  disc(d,x,y,z+.011,.784*r,jet,'brass',16)
  disc(d,x,y,z+.017,.736*r,peacock,'clock',20)
  disc(d,x,y,z+.026,.248*r,gold,'brass',7)
  disc(d,x,y,z+.031,.172*r,jet,'brass',7)
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    disc(d,x+.854*r*cos(a),y+.854*r*sin(a),z+.017,r*.054,jet,'brass',6)
  }
}

function wing(d,s) {
  const p=(x,y,z)=>[x*s,y,z]
  d.pivot=s>0?2:3
  d.rod(p(.756,-.036,-.176),p(2.218,.747,-.171),.168,brass,'brass',8,.132)
  for(let j=0;j<6;j++){
    const u=j/5
    quill(d,p(.741+1.247*u,-.052+.81*u,-.097),p(1.031+1.311*u,-1.778+.356*u,-.356),.263,
      j%2?teal:steel,j%3?peacock:opal)
    quill(d,p(.739+1.247*u,-.027+.81*u,.018),p(1.048+1.252*u,-.819+.547*u,.065),.226,
      j%2?steel:brass,opal)
  }
  trim(d,p(.781,.043,.176),p(2.264,.861,.147),.077,gold,'brass',.057)
  trim(d,p(.779,.117,.174),p(2.271,.929,.141),.034,opal,'enamel')
  hinge(d,s*.943,.048,.437,.264)
  d.pivot=s>0?4:5
  const ends=[[6.186,2.699],[6.011,2.042],[5.814,1.367],[5.494,.682],[5.113,.093],
    [4.644,-.424],[4.119,-.918],[3.561,-1.239],[2.986,-1.458],[2.426,-1.591]]
  for(let i=ends.length-1;i>=0;i--){
    const [x,y]=ends[i],q=i/9
    const from=p(2.142+.18*q,.808-.248*q,-.186+.061*q)
    const to=p(x,y,-.412+.598*cos(q*3.4))
    quill(d,from,to,.376-.07*q,i%2?teal:steel,i%3===0?opal:peacock)
    const u=.561+.12*cos(Math.PI*q)
    const mid=p(2.172+(x-2.172)*u,.827+(y-.827)*u,.12+.21*cos(q*3.4))
    quill(d,p(2.112,.828,-.011+.011*i),mid,.211,i%3?steel:brass,i%3===0?gold:opal)
  }
  quill(d,p(2.119,.784,.039),p(6.223,2.754,.273),.157,old,pearl)
  hinge(d,s*2.214,.821,.296,.323)
}

export function automaton(parent,material) {
  const d=new Casting(material)
  wing(d,-1)
  wing(d,1)
  torso(d)
  mask(d)
  const mesh=d.finish(parent).children[0]
  const g=mesh.geometry
  g.setAttribute('attach',new THREE.Uint8BufferAttribute(d.attachment,2))
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),7.413)
  return mesh
}
