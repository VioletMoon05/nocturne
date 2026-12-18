import { silverService } from './opalService.js'
import { posy } from './opalRoses.js'
import { parquetThread } from './opalPortal.js'
import { CatmullRomCurve3, Vector3 } from 'three'
import { HALF, TAU, cos, sin, tint, rounded } from './draft.js'
import { pendantZ } from '../render/fixtures.js'
import { lamp } from './ornament.js'
import { patch } from './pigment.js'
import { chambord, claret, saucer } from './cristal.js'

const onyx=0x070a13

function marble(d) {
  const x=8.295,z0=2.257,z1=10.994,r=.325
  const cols=[-1,-.993,-.98,-.933,-.836,-.75,-.54,-.14,.26,.52,.87,.969,.993,1]
  const rows=152, arcSteps=20
  const extent=j=>r*(1-cos(HALF*j/arcSteps))
  let prev
  for(let j=0;j<=rows;j++) {
    const z=j<arcSteps ? z0+extent(j) : j>rows-arcSteps ? z1-extent(rows-j)
      : z0+r+(z1-z0-2*r)*(j-arcSteps)/(rows-arcSteps*2)
    const f=(z-z0)/(z1-z0)
    const arc=Math.max(0,r-(z-z0),r-(z1-z)), half=Math.sqrt(Math.max(r*r-arc*arc,.00001))
    const row=cols.map((col,k)=>{
      const u=col*half, v=Math.abs(col)
      const b=Math.hypot(arc,u)
      const h=1.1-Math.max(0,b-.299)**2*18.5
      const intensity=.188+.362*Math.exp(-((z-3.16)**2)/.643)+.161*Math.exp(-((z-5.386)**2)/3.625)+.21*(1-f)
      let light=tint(0xfcefff,intensity*(.88+.149*cos(6.71*z+.38)+.106*sin(z*3.98)))
      if(col<-.54)light=tint(0xd6d4f9,intensity*(.07+.94*Math.min(1,Math.max(0,(.975-v)*4.7))))
      if(v>.991)light=tint(0x414a71,.59)
      if(z<2.63&&col<-.857&&v>.921&&v<.99) {
        const shine=Math.exp(-(((z-2.388)*12)**2))+.37*Math.exp(-(((z-2.51)*22)**2))
        light=tint(0xfaf8ff,.31+shine*1.235)
      }
      if(b>.301&&col>-.951&&col<-.083&&z<2.523)light=tint(0xdddcf8,.394+1.137*Math.exp(-Math.pow((col+.61)*7,2)))
      return {p:[x+u,h,z],c:light,uv:[(x+u)*.927+z*.061,z*.938-u*.061]}
    })
    if(prev){
      for(let k=1;k<cols.length;k++) {
        const q=[prev[k-1],row[k-1],row[k],prev[k]]
        patch(d,q.map(a=>a.p),q.map(a=>a.c),'opal',q.map(a=>a.uv))
      }
      for(const k of [0,row.length-1]){
        const a=prev[k].p,b=row[k].p,u=[a[0],1.049,a[2]],v=[b[0],1.049,b[2]]
        const col=k===0?0x323967:0x262e47
        patch(d,[a,b,v,u],[0x535679,0x535679,col,col],'opal')
      }
    }
    if(j===0||j===rows) {
      const a=row[0].p,b=row.at(-1).p
      patch(d,[a,b,[b[0],1.049,b[2]],[a[0],1.049,a[2]]],[0x535679,0x535679,0x323967,0x323967],'opal')
    }
    prev=row
  }
  d.block(8.572,1.1005,6.626,.014,.004,8.29,0xbf9157,'paint')
  d.block(8.561,1.1007,6.624,.0029,.003,8.265,0x5e4c47,'paint')
  d.block(8.574,1.1046,3.226,.006,.0007,1.297,tint(0xf6dfb5,1.2),'paint')
  d.block(8.567,1.1046,5.318,.003,.0007,1.886,0xebbd7d,'paint')
}

function marbleBase(ctx,d) {
  const x=8.295,z=6.626
  d.solid(x,.013,z,rounded(.498,8.488,.213,8),.084,0x090e1c,'paint')
  d.solid(x,.094,z,rounded(.434,8.436,.211,8),.867,0x050c14,'paint')
  for(let i=0;i<169;i++){
    const a=2.631+i*.0476
    d.block(8.075,.104,a,.021,.849,.005,0x18233c,'paint')
    d.block(8.064,.104,a,.003,.849,.003,0x101c3c,'paint')
  }
  for(const s of [-1,1])for(let i=0;i<16;i++){
    const a=i*Math.PI/15
    d.column(x-.216*cos(a),.104,z+s*(4.014+.216*sin(a)),.005,.836,0x182734,'paint',.005,6)
  }
  for(const [w,y,h,col] of [[.543,.922,.029,onyx],[.573,.951,.021,0x151f21],[.586,.972,.012,0x080d11],[.61,.984,.018,0x15232d],[.621,1.002,.018,0x060b0f],[.63,1.02,.022,0x19282b],[.639,1.042,.006,0x3b2327],[.644,1.048,.004,0x774a39]]) {
    // Each larger lip beds over the previous course, leaving only a
    // narrow visible underside instead of a coincident pair of caps.
    d.solid(x,y-.0015,z,rounded(w,8.096+w,w*.499,24),h+.0015,col,'paint')
  }
  // The fluted face turns the corner under a narrow bronze lip. Reflected
  // light breaks on the alternately proud and recessed facets of the nose.
  for(const s of [-1,1])for(let i=0;i<32;i++){
    const a=i*Math.PI/32,b=(i+1)*Math.PI/32,edge=z+s*4.048
    const pt=(u,v,r)=>[x-r*cos(u),v,edge+s*r*sin(u)]
    const light=u=>.23+.41*Math.pow(Math.max(0,cos(u-1.89)),6)+.62*Math.pow(Math.max(0,cos(u-.62)),19)
    for(const [h,k,r,col] of [[.945,.95,.273,0x7f4933],[.985,.991,.306,0xd2834b],[1.041,1.048,.321,0xf3b779]]){
      const c=tint(col,light(a)),e=tint(col,light(b))
      patch(d,[pt(a,h,r),pt(a,k,r),pt(b,k,r),pt(b,h,r)],[c,c,e,e])
    }
  }
  for(const [y,r,col] of [[.945,.273,0x55312d],[.985,.306,0x885236],[1.041,.321,0xa77857]]){
    d.block(x-r-.0018,y,z,.0047,.005,8.092,col,'paint')
  }
  d.rod([7.947,.197,2.637],[7.947,.197,10.535],.017,0x744134,'paint',10,.017,true)
  d.rod([7.938,.211,2.637],[7.938,.211,10.535],.0018,0xdea074,'paint',4)
  for(let i=0;i<8;i++){
    const a=2.661+i*1.121
    d.rod([7.945,.198,a],[8.094,.199,a],.014,0x553642,'paint')
    d.rod([7.947,.197,a-.021],[7.947,.197,a+.021],.022,0xb06c4c,'paint',10,.022,true)
    d.rod([7.967,.197,a],[8.068,.118,a],.009,0x763f2c,'paint')
    d.rod([8.087,.198,a],[8.052,.198,a],.045,0x89452d,'paint',12,.032,true)
    d.rod([8.054,.198,a],[8.048,.198,a],.025,0xe19b68,'paint',12,.019,true)
  }
  ctx.nav.wall(x,96,z,.473,1.01,8.43)
  ctx.nav.wall(x,96.932,z,.65,.166,8.678)
}

function houseReserve(d,x,z,stock) {
  // Set the heavy bottle on the marble. Its contact follows the toe of the
  // glass, with a softer offset shadow extending away from the nearest shade.
  d.disc(x,1.1007,z,.039,.037,0x2a1e26,'shadow',24)
  // Turn the stock paper around the body of the bottle to the far side,
  // leaving the engraved face unobstructed from both viewing angles.
  d.at(x,1.1008,z,d.materials.vintage?-2.08:0,()=>chambord(d,0,0,0))
  d.at(x,1.1008,z,0,()=>{
    const pt=(a,y,r)=>[r*cos(a),y,r*sin(a)]
    // The front label uses the same engraved stock as the back bar.
    if(d.materials.vintage){
      const u0=stock%4*128,v0=Math.floor(stock/4)*256
      const uv=(u,v)=>[(u0+4+120*u)/512,1-(v0+5+246*(1-v))/512]
      const paper=(u,h)=>pt(5.216-u*2.233,.021+.074*h,.03445)
      const col=u=>tint(0xffe2c3,.33+.41*sin(Math.PI*u)+.18*cos(u*8))
      for(let i=0;i<18;i++){
        const a=i/18,b=(i+1)/18
        patch(d,[paper(a,0),paper(b,0),paper(b,1),paper(a,1)],[col(a),col(b),col(b),col(a)],'vintage',
          [uv(a,0),uv(b,0),uv(b,1),uv(a,1)])
      }
    }
    const neck=[[.003,.032],[.009,.0334],[.097,.0334],[.119,.0315],[.142,.0264],[.162,.0165],[.172,.0124],[.213,.011]]
    for(const [a,w,c] of [[3.018,.063,0x586489],[3.316,.031,0x9c837e],[4.154,.106,0x3a292b],[4.65,.036,0xffcf8d],[4.733,.055,0x775441]]){
      for(let i=1;i<neck.length;i++){
        const [y,r]=neck[i-1],[h,R]=neck[i]
        const m=tint(c,i===1?.54:i===2?.16:i===4?.91:.48),dark=tint(c,.035)
        patch(d,[pt(a,y,r),pt(a,h,R),pt(a+w,h,R),pt(a+w,y,r)],[m,m,dark,dark])
      }
    }
    d.column(0,.175,0,.0126,.037,0x581b26,'paint',.0115,14)
    for(const h of [.176,.181,.211])d.column(0,h,0,.0129,.0017,0xdfb575,'paint',.0128,16)
    d.disc(0,.2357,0,.009,.009,0x41101b,'paint',18)
  })
}

function garniture(d) {
  posy(d,8.47,5.912,.3)
  posy(d,8.389,9.183,1.8)
  houseReserve(d,8.262,2.527,1)
  saucer(d,8.197,1.102,3.039)
  claret(d,8.186,1.102,3.74)
  claret(d,8.272,1.102,4.83,.962)
  claret(d,8.27,1.102,5.51,.897)
  claret(d,8.202,1.102,6.294,.831)
  houseReserve(d,8.439,9.902,2)
  saucer(d,8.223,1.102,8.65)
  claret(d,8.264,1.102,8.216)
  // Contact slivers on the marble from the two elbows and an outstretched hand.
  for(const [x,z,w,l] of [[8.394,3.485,.102,.063],[8.275,3.458,.124,.052],[8.069,3.443,.088,.039],[8.325,3.71,.068,.056]]){
    d.disc(x,1.1013,z,w,l,0x2c2940,'shadow',20)
  }
}

// The laminated back leans forward over the chair, with its two roots
// socketed directly into the uprights. The band around its crown catches a
// thin line of the diffuse light from the pendant shades.
function crest(d,x,z) {
  for(const [branch,radius] of [[0,.024],[1,.011]]) {
    const guide=branch===0?[
      [-.133,.103,-.097],[-.128,.428,-.088],[-.149,.697,-.086],
      [-.156,.808,-.078],[-.154,.941,-.051],[-.174,1.048,.024],
      [-.202,1.097,.112],[-.182,1.112,.146],[-.155,1.094,.154],
      [-.137,1.031,.142],[-.122,.881,.103],[-.119,.753,.084],
      [-.109,.457,.086],[-.123,.103,.097]
    ]:[
      [-.136,.648,-.064],[-.133,.839,-.058],[-.135,.937,-.035],[-.153,1.028,.037],
      [-.174,1.071,.103],[-.153,1.065,.12],[-.128,.987,.098],[-.118,.857,.071],[-.114,.654,.065]
    ]
    const path=new CatmullRomCurve3(guide.map(p=>new Vector3(...p)))
    const sections=branch?53:97
    let last
    for(let i=0;i<=sections;i++){
      const t=i/sections,c=path.getPoint(t),n=path.getTangent(t)
      const u=new Vector3(1,0,.021).cross(n).normalize()
      const v=u.clone().cross(n).normalize()
      const rh=radius*(.711+.289*Math.min(1,Math.max(0,(c.y-.557)*3)))
      const ring=[]
      for(let j=0;j<18;j++) {
        const a=j*TAU/18,p=c.clone().addScaledVector(u,cos(a)*rh).addScaledVector(v,sin(a)*rh)
        const light=Math.min(1,Math.max(0,(p.y-.838)*4.147))
        const m=tint(0x201018,.294+.6*light)
        const b=tint(0x874037,(.052+.25*light)*Math.pow(Math.max(0,cos(a-3.67)),3))
        const hot=Math.exp(-(((-p.z+.103)*9.18)**2))*Math.min(1,Math.max(0,(p.y-.998)*9.41))
        const k=tint(branch?0xff9d69:0xffcca2,hot*(j===9?.468:j===8?.081:j===7?.011:j===10?.045:j===0?.341:0))
        ring.push({pt:[p.x+x,p.y,p.z+z],col:m.map((w,kx)=>w+b[kx]+k[kx])})
      }
      if(last)for(let j=0;j<18;j++){
        const h=(j+1)%18, q=[last[j],last[h],ring[h],ring[j]]
        patch(d,q.map(v=>v.pt),q.map(v=>v.col))
      }
      else d.face(ring.map(v=>v.pt),0x100d11,'paint')
      last=ring
    }
    d.face(last.map(v=>v.pt),0x100d11,'paint')
  }
  for(const s of [-1,1]) {
    d.rod([x-.141,.698,z+s*.083],[x-.07,.727,z+s*.064],.012,0x21151c,'paint',8)
    d.rod([x-.113,.618,z+s*.085],[x-.114,.698,z+s*.073],.013,0x17121b,'paint',8)
  }
}

function stool(ctx,d,x,z,index) {
  const y=.822, rx=index===0?.151:.148,rz=index===0?.105:index<3?.113:.142,back=index===0
  const base=0x0e0a11, shadow=0x080810
  d.disc(x,.028,z,.244,.139,0x040916,'paint',24)
  d.disc(x-.133,.027,z,.351,.113,0x0d0c1c,'paint',22)
  for(const s of [-1,1])for(const t of [-1,1]){
    const a=[x+s*.13,.026,z+t*.098], b=[x+s*.097,y-.04,z+t*.071]
    d.rod(a,b,.016,0x0d0d12,'paint',8,.019)
    d.rod([a[0]-.012,.059,a[2]-.011],[b[0]-.014,y-.085,b[2]-.012],.0014,t===1?0x653835:0x643e38,'paint',4)
    d.rod([x+s*.118,.561,z+t*.078],[x+s*.112,.593,z+t*.071],.021,0x422729,'paint',8,.021)
    d.column(a[0],.017,a[2],.018,.061,0x75443a,'paint',.015,8)
    d.column(a[0],.073,a[2],.018,.005,0xbe7450,'paint',.017,8)
    d.rod([x+s*.126,y-.237,z+t*.095],[x+s*.114,y-.091,z+t*.087],.0027,0x3b2133,'paint',4)
    if(s>0)d.rod([x+s*.13,.268,z+t*.093],[x-s*.13,.268,z+t*.093],.009,0x40272a,'paint',6)
    if(t>0)d.rod([x+s*.122,.272,z+t*.093],[x+s*.122,.272,z-t*.093],.009,0x704039,'paint',6)
    d.rod([x+s*.123,.197,z+t*.095],[x+s*.123,.223,z+t*.095],.018,0x9c5d48,'paint',8,.017)
    if(s>0)d.rod([x+s*.098,.722,z+t*.074],[x-s*.098,.722,z+t*.074],.019,0x22121a,'paint',8)
    if(t>0)d.rod([x+s*.098,.726,z+t*.074],[x+s*.098,.726,z-t*.074],.019,0x1a1014,'paint',8)
    // Tapered socket meets the solid seat pan, eliminating the light gap.
    const socket=rz<.13?.056:.071
    d.column(b[0],.709,z+t*socket,.021,.047,0x613834,'paint',.026,8)
    d.column(b[0],.712,z+t*socket,.022,.004,0xcb8353,'paint',.023,8)
    d.disc(a[0],.028,a[2],.041,.032,0x030715,'paint',12)
  }
  // The deep-red upholstery is made of curved, closed rings whose profile
  // rounds over at the seam. The narrow lamp cut crosses the leather itself.
  const n=index<4?48:28
  const at=(r,v,a)=>[x+rx*r*cos(a),y+v,z+rz*r*sin(a)]
  const profile=[[.0004,.006,0xbd6171],[.135,.0058,0xaf566c],[.221,.0056,0xb15674],[.334,.0049,0xaa4e68],
    [.458,.0038,0xa74962],[.582,.0025,0xa44361],[.723,.0009,0xa1465f],[.87,-.002,0x85364b],
    [.976,-.011,0x522136],[1,-.022,0x2a0f19],[.992,-.041,0x160c15],[.981,-.044,0xecac84],
    [.96,-.048,0x7e3b32],[.942,-.071,0x14101a],[.86,-.076,0x0c0b10]]
  d.disc(x,y-.076,z,rx*.866,rz*.866,0x0a0d15,'paint',n)
  for(let i=0;i<n;i++){
    const a=i*TAU/n-.113,b=(i+1)*TAU/n-.113
    const grain=u=>cos(u*7+index*.87)*.47+cos(u*13-index)*.34+sin(u*3+index)*.19
    const point=(q,u)=>at(q[0],q[1]+.0025*grain(u)*Math.max(0,1-Math.abs(q[0]-.904)*6),u)
    const color=(q,u)=>{
      const brass=q[1]===-.044
      const roll=q[0]*cos(u-.036)
      const direct=Math.max(0,Math.min(1,(.148-roll)*3.489))
      const dark=tint(brass?0x432d29:q[1]<-.034?shadow:base,1-direct)
      const falloff=(brass?.626:.585)-.182*q[0]*cos(u+1.116)
      const raking=Math.pow(Math.max(0,cos(u-3.92-.17*sin(index))),6)*Math.exp(-((q[0]-.825)**2)*20)
      const lit=tint(q[2],direct*Math.max(.22,falloff)*(.95+.089*grain(u)+.115*sin(index*1.66))+.155*raking)
      return [dark[0]+lit[0],dark[1]+lit[1],dark[2]+lit[2]]
    }
    for(let j=1;j<profile.length;j++){
      const m=profile[j-1],p=profile[j]
      patch(d,[point(m,a),point(p,a),point(p,b),point(m,b)],[color(m,a),color(p,a),color(p,b),color(m,b)])
    }
  }
  for(let i=0;i<9;i++){
    const a=1.457+i*.128
    d.rod(at(.867,-.001,a),at(.867,-.001,a+.128),.0014,0xe0a9a3,'paint',4)
    const b=3.458+i*.126
    d.rod(at(.991,-.044,b),at(.991,-.044,b+.126),.00134,0xdb9975,'paint',4)
  }
  if(index<6)for(let j=0;j<24;j++){
    const a=(j+.5)*TAU/24
    d.rod(at(.78,-.064,a),at(.964,-.061,a),.0036,cos(a+1.3)<0?0xbf885e:0x724334,'paint',6,.003,true)
  }
  if(back)crest(d,x,z)
  ctx.nav.wall(x,96,z,rx*2.08,back?1.148:.818,rz*2.19)
}

function pendants(ctx,d) {
  for(const [j,z] of pendantZ.entries()){
    const x=8.41+.047*j,r=.229-.009*j,y=2.537
    const h=.402-j*.009,top=r*.551
    const depth=.463+.015*j
    d.column(x,y+h+.044,z,.005,7.803-y-h,onyx,'paint',.005,8)
    d.column(x,y+h,z,.043,.093,0x090b11,'paint',.037,14)
    d.ring(x,y+h+.079,z,.036,.003,0x29304b,'paint',20)
    d.column(x,y+h-.002,z,.070,.025,0x725542,'paint',.038,16)
    d.column(x,y+h+.072,z,.04,.012,0xe5a96a,'paint',.037,16)
    // Oval pleated shades keep the whole line of pendant lights in view.
    const at=(a,v,k=1)=>[x+cos(a)*((r+(top-r)*v)*k),y+v*h,z+depth*sin(a)*((r+(top-r)*v)*k)]
    const warm=tint(0xffefce,1.27)
    for(let i=0;i<48;i++){
      const a=TAU*i/48,b=TAU*(i+1)/48
      const c0=cos((a+b)*.5)
      const edge=c0<-.855&&c0>-.973 ? 0x111832:c0>.854&&c0<.936?0x172240:0x0b0b04
      const fold=i%2?.971:1
      const next=i%2?1:.971
      const shadow=i%2?0x191620:0x0e0d13
      patch(d,[at(a,0,fold),at(a,1,fold),at(b,1,next),at(b,0,next)],[shadow,edge,edge,shadow])
      // Turned bronze hem, satin edge highlight and a folded spear on
      // every third rib, above a recessed cream diffuser.
      const glow=tint(0xffbf76,.24+.31*cos(a-2.5)**2)
      patch(d,[at(a,0),at(a,.039,1.018),at(b,.039,1.018),at(b,0)],[glow,0x583738,0x583738,glow])
      if(i%6===0){
        const base=at(a,.034,1.019),peak=at(a,.489,1.012)
        for(const s of [-1,1])d.face([base,at(a+.084*s,.117,1.023),peak],s>0?0xb78351:0x5f3931,'paint')
      }
      d.rod(at(a,1),at(b,1),.00167,0x1c2437,'paint',4)
      const v=.0042
      const side=tint(0xf6e0b6,.793+sin(3.388*i)*.018)
      patch(d,[at(a,v,.001),at(a,v,.988),at(b,v,.988)],[warm,side,side])
      d.rod(at(a,.003,.988),at(b,.003,.988),.00169,0xffe5c4,'paint',4)
    }
    d.ball(x,y+.036,z+.009,.041,.043,.037,tint(0xfffcf1,2.145),'paint',16)
    lamp(ctx,...d.world(x,y-.018,z),0xffdfa4,r*5.1,.155,2.682,1.047,'pendant')
  }
}

export function buildOpal(ctx,d) {
  parquetThread(d)
  marbleBase(ctx,d)
  marble(d)
  garniture(d)
  silverService(d)
  stool(ctx,d,7.842,2.594,0)
  stool(ctx,d,7.896,2.994,1)
  stool(ctx,d,7.945,3.855,2)
  for(let i=0;i<14;i++)stool(ctx,d,7.897,4.214+i*.459,i+3)
  pendants(ctx,d)
}
