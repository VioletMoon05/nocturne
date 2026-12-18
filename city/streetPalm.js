import {sin,cos,HALF} from './draft.js'

const bronze=0x975638, edge=0xe9af63, iron=0x23304a, ink=0x0c1523
const ivory=0xffdbae, jade=0x2c5956, pale=0x4f8882, mint=0x9adecc
const steel=0x344855, claret=0x652438, gold=0xffad64
const sides=[-1,1]

// Seven leaves of bowed glass on the upper floor of Café June. The
// ellipse stops at the party wall, short of the flower market blade.
// Each reveal gets deeper towards the middle, so a grazing view along
// the tramline can see the thickness and the people inside the room.
const count=7, half=6.138, depth=3.932
const foot=8.438, seat=9.039, rail=9.788, spring=12.374
function station(i) {
  const a=HALF*(2*i/count-1)
  const u=sin(a),v=cos(a)
  const x=u*half,z=.438+v*depth
  const normal=Math.hypot(u*depth,v*half)
  const dx=u*depth/normal,dz=v*half/normal
  const point=(y,d=0)=>[x+dx*d,y,z+dz*d]
  const room=(y,k)=>[x*(1-k*.021),y,z-k*(.117+1.31*v)]
  const back=y=>[x,y,-.076]
  return {x,z,u,v,dx,dz,point,room,back}
}

function pane(t,i,a,b){
  const {face,line,panel,glow}=t
  const strip=(y,z,h,f=z)=>[a.point(y,z),b.point(y,z),b.point(h,f),a.point(h,f)]
  const lights=(y,h,z,c,l)=>panel(-1,strip(y,z,y+h),l,c)
  const bead=(h,z,r,c)=>line(a.point(h,z),b.point(h,z),r,c)
  const room=(y,h,k)=>[a.room(y,k),b.room(y,k),b.room(h,k),a.room(h,k)]
  const focus=i===3,near=i===2||i===4
  // A sloping copper soffit over the old stone balcony. At either end
  // the same cornice continues round the thickness of the end panel.
  face([a.back(foot),b.back(foot),b.point(foot,.177),a.point(foot,.177)],ink)
  panel(13,[a.room(foot-.016,2.436),b.room(foot-.016,2.436),
    b.point(foot-.022,.138),a.point(foot-.022,.138)],near?.381:.644,0xf5af87)
  face(strip(foot,.177,foot+.117,.239),bronze)
  face(strip(foot+.117,.239,seat-.152,.239),jade)
  panel(near?21:27,strip(foot+.125,.254,seat-.141),.947)
  face(strip(seat-.152,.239,seat-.075,.271),edge)
  face(strip(seat-.075,.271,seat,.013),iron)
  face(strip(seat,.013,seat-.017,-.133),ink)
  bead(foot+.104,.261,.044,bronze)
  lights(seat-.147,.042,.272,mint,1.423)

  // Four different rooms light the leaves. The table, plants, transoms
  // and low guard rail sit on successively shallower arcs.
  const inside=[3,0,1,2,1,0,3][i]
  panel(inside,room(seat-.081,spring+.093,1),focus?1.761:near?1.247:.812,0xffe9d5,i<3)
  face([a.room(seat-.073,1),b.room(seat-.073,1),b.point(seat,.023),a.point(seat,.023)].reverse(),claret)
  face([a.room(spring,1),b.room(spring,1),b.point(spring,.046),a.point(spring,.046)],iron)
  if(i>0&&i<count-1){
    const actor=focus?4:near?6:i===5?5:6
    panel(actor,room(seat-.007,focus?spring-.592:spring-.367,.596),.751,0xffffff,i>3)
  }
  panel(7,room(seat,spring,.221),.941)
  panel(25,strip(seat+.302,-.012,spring+.011),1.03)
  panel(9,strip(seat-.039,.081,rail),1.007)
  bead(rail,.117,.043,edge)
  bead(rail-.636,.117,.039,bronze)
  for(const s of sides){
    const u=.5+s*.255
    const at=y=>{
      const p=a.point(y,.039),q=b.point(y,.039)
      return [p[0]*(1-u)+q[0]*u,y,p[2]*(1-u)+q[2]*u]
    }
    line(at(seat),at(spring-.228),.021,jade)
    if(focus||near)line(at(spring-.891),at(spring-.236),.036,bronze)
  }
  // Deep hood, lower cove and rolled edge under the vault.
  face(strip(spring-.174,-.073,spring,.328),jade)
  face(strip(spring,.328,spring+.361,.289),steel)
  panel(30,strip(spring+.042,.344,spring+.327,.316),.899)
  bead(spring-.017,.342,.062,edge)
  bead(spring+.348,.327,.071,bronze)
  lights(spring+.049,.038,.369,ivory,1.593)
  if(focus||i===1||i===5){
    const at=station(i+.5)
    glow(...at.point(spring-.311,-.454),gold,2.9,focus?.264:.169)
  }
}

function post(t,a,i){
  const {line,panel,face,glow}=t
  const inner=[a.x,foot-.048,.351],out=a.point(foot-.055,.184)
  line(inner,out,.097,iron)
  // A set of three chased metal petals, folded outward into a capital.
  const base=a.point(seat-.044,.055),cap=a.point(spring+.053,.075)
  line(base,cap,.112,jade,6)
  line(a.point(seat-.071,.157),a.point(spring,.163),.041,edge)
  const leaf=(y,u,scale)=>{
    const [x,,z]=a.point(y,.147*scale)
    return [x+u*a.dz*scale,y,z-u*a.dx*scale]
  }
  for(const s of sides){
    const a1=a.point(spring-1.071,.142),a2=leaf(spring+.027,s*.441,1)
    const peak=leaf(spring-.247,s*.141,1.831)
    const fold=leaf(spring-.023,s*.064,1)
    face(s>0?[a1,a2,peak]:[a1,peak,a2],pale)
    face(s>0?[a1,peak,fold]:[a1,fold,peak],bronze)
    line(a1,peak,.031,edge)
  }
  if(i>0&&i<count){
    line(a.point(seat-.036,.191),a.point(rail+.098,.191),.066,bronze)
    line(a.point(rail+.007,.212),a.point(rail+.137,.212),.082,edge)
    // Three knees land on the cove above the café sign. The remaining
    // ones go to the masonry. Leave the inset lamps below the cove clear.
    const cove=i>=4
    const footY=cove?8.231:i===1?7.151:7.572
    const base=[a.x,footY,cove?2.193:.391]
    line(base,out,.083,bronze)
    const rise=foot-footY
    if(!cove){
      panel(24,[base,[a.x,footY,a.z+.106],out,inner],.77)
      line(base,[a.x,foot,.381],.107,jade)
    }
    if(i===2||i===5){
      if(!cove)line([a.x,footY+.273,.401],[a.x,footY+.934*rise,a.z-.771],.044,edge)
      glow(...a.point(foot-.116,-.689),gold,2.617,.147)
    }
  }
}

// The half-dome is polygonal in plan. Intersections of the copper seams
// follow the same latitude as the clerestory, terminating in a copper cap.
function vault(t,a,b,i) {
  const {face,panel,line}=t
  const dome=(p,j,lift=0)=>{
    const angle=j*HALF/5
    const u=cos(angle)
    return [p.u*(half+.31+lift)*u,spring+.37+(2.553+lift)*sin(angle),
      .33+p.v*(depth+.417+lift)*u]
  }
  for(let j=0;j<5;j++){
    const strip=(l,h,offset=0)=>[dome(a,l,offset),dome(b,l,offset),dome(b,h,offset),dome(a,h,offset)]
    if(j===4)face([dome(a,j),dome(b,j),dome(a,5)],bronze)
    else if(j===1){
      panel(38,strip(j,j+1),i%3===0?.426:.263,i===3?mint:ivory)
      for(let k=1;k<3;k++){
        const bar=h=>{
          const x=dome(a,h),y=dome(b,h)
          return x.map((v,l)=>v+(y[l]-v)*k/3)
        }
        line(bar(j),bar(j+1),.038,bronze)
      }
      line(dome(a,j),dome(b,j),.055,edge)
      line(dome(a,j+1),dome(b,j+1),.055,bronze)
    }else{
      face(strip(j,j+1),j===0?jade:j===2?pale:steel)
      panel(j===0?29:23,strip(j+.049,j+.949,.024),.633,j===0?mint:0xa7dcd8)
    }
    line(dome(a,j,.061),dome(a,j+1,.061),.084,bronze)
    if(i===count-1)line(dome(b,j,.061),dome(b,j+1,.061),.084,bronze)
    if(i===0||i===count-1){
      const end=i===0?a:b
      const p=dome(end,j),q=dome(end,j+1)
      const side=[p,[p[0],p[1],-.071],[q[0],q[1],-.071],q]
      face(i===0?side.reverse():side,j===4?bronze:jade)
    }
  }
}

export function streetPalm(d,t) {
  const close=t.bounds()
  d.at(4.268,0,35,Math.PI,()=>{
    for(let i=0;i<=count;i++){
      const a=station(i)
      post(t,a,i)
      if(i<count){
        const b=station(i+1)
        pane(t,i,a,b)
        vault(t,a,b,i)
      }
    }
    for(const s of sides){
      const x=s*half
      t.block(x,foot,.233,.357,spring+.4-foot,.654,jade)
      t.show(29,x,seat,.577,.249,spring-seat,.811)
    }
    const y=spring+2.876
    d.column(0,y,.384,.693,.158,bronze,'metal',.783,10)
    d.column(0,y+.158,.384,.749,.563,jade,'metal',.137,10)
    d.column(0,y+.719,.384,.093,.481,edge,'metal',.012,6)
  })
  close()
}
