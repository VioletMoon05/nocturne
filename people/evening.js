import { Form, TAU, abs, clamp, cos, max, mix, sin, smooth, tint } from './form.js'
import { jacket, neck, wardrobe } from './tailor.js'
import { portrait } from './portrait.js'
import { makeSilk } from './silk.js'

const gold=0xcc9a65,jet=0x070812
const fingers=[-.024,-.008,.008,.024]

// The heel and the ball of the shoe touch the floor. The toe curls up
// beyond the joint so that a rise can swivel about an actual contact.
function pumps(f,leg,c,s,woman) {
  const x=s*(woman?.08:.098),w=woman?.875:1
  const first=f.positions.length
  f.at(leg.foot)
  const heel=woman?.064:.017
  const last=[
    [-.074,.016,.082,.088],[-.059,.037,.065,.112],[-.035,.044,.06,.126],
    [.019,.043,.049,.121],[.064,.045,.026,.089],[.095,.049,.007,.071],
    [.12,.046,.001,.064],[.144,.041,.006,.053],[.169,.028,.018,.042],[.181,.009,.024,.035]
  ]
  f.grid(20,last.length-1,(a,j)=>{
    const [z,r,b,t]=last[j]
    const bottom=woman?b:Math.min(b,.013+.011*smooth((.06-z)/.076))
    const up=sin(a)
    const arch=woman?.026*max(0,1-abs(z-.028)/.079):0
    return [x+r*w*cos(a)+s*.003*j/9,mix(bottom,t-arch,(1+Math.sign(up)*abs(up)**.67)*.5),z]
  },(a,j)=>tint(jet,woman?0x8a3240:0x465081,
    .07+.37*max(0,sin(a+.27))**12*(j>=4?.84:.13)),true,true)
  if(woman) {
    f.loft([[.0008,.009,.009,-.043,x],[.052,.012,.015,-.049,x],
      [.076,.024,.028,-.04,x],[.092,.03,.032,-.038,x]],jet,12)
    f.loft([[.001,.009,.009,-.043,x],[.004,.01,.01,-.043,x]],gold,12)
    f.loft([[.098,.035,.039,-.003,x],[.109,.035,.04,-.003,x]],jet,16,null,false)
    f.stroke([[x-.032,.103,.013],[x-.021,.09,.044],[x,.082,.064],
      [x+.021,.09,.044],[x+.032,.103,.013]],.0044,jet,6,12)
    f.oval(x+.035*s,.104,.012,.004,.007,.006,gold,8,4)
  } else {
    f.loft([[.0005,.041,.043,-.03,x],[heel,.042,.045,-.03,x],[.038,.04,.045,-.03,x]],
      (a,j)=>j===1?0x272034:jet,16)
    for(let i=0;i<3;i++) {
      const z=.052+i*.012,h=.108-.008*i
      f.stroke([[x-.028,h-.013,z],[x,h,z-.004],[x+.028,h-.013,z]],.0019,0x363046,5,7)
    }
  }
  f.loft([[.0006,.018,.012,.12,x],[.0025,w*.041,.023,.118,x],
    [.014,w*.046,.054,.109,x],[.025,w*.044,.074,.1,x]],
    (a,j)=>j===2?tint(0x222035,gold,.28*max(0,sin(a))**4):jet,20)
  // Sample the lower hull of the finished shoe once. The heel height of
  // a pivot comes from the sole, including the upward curve of the toe.
  leg.sole=Float32Array.from({length:101},(_,i)=>{
    const pitch=(i-25)*.01,c=cos(pitch),s=sin(pitch)
    let lift=0
    for(let j=first;j<f.positions.length;j+=3) {
      lift=max(lift,c*(.087-f.positions[j+1])+s*f.positions[j+2])
    }
    return lift+.00041
  })
}

function legs(f,rig,c,woman) {
  for(const s of [-1,1]) {
    const leg=rig.legs[s],x=s*(woman?.08:.098)
    f.at((x,y)=>[leg.hip,leg.knee,1-smooth((y-.405)/.185)])
    if(woman){
      // The skirt fully encloses the thighs. Their motion drives the
      // drape, with the visible stockings ending just above the knees.
      f.loft([[.075,.028,.034,.001,x],[.122,.03,.037,.002,x],[.178,.029,.035,.003,x],
        [.234,.034,.04,-.001,x],[.317,.044,.051,-.008,x],[.365,.047,.054,-.009,x],
        [.409,.042,.051,-.002,x],[.477,.039,.048,.006,x],[.531,.047,.058,.008,x],
        [.564,.048,.054,.003,x]],
        a=>tint(0x180e1d,0x844043,.18+.38*max(0,cos(a+.45))**3),14)
    } else {
      const seam=[
        [.075,.071,.084,.005,x],[.093,.073,.085,.005,x],[.133,.071,.082,.002,x],
        [.168,.067,.072,-.006,x],[.231,.069,.079,-.006,x],[.334,.072,.083,-.006,x],
        [.451,.073,.08,.001,x],[.499,.073,.085,.007,x],[.521,.075,.087,.009,x],
        [.58,.075,.09,.006,x],[.687,.082,.103,0,x],[.82,.09,.115,-.005,x*.986],
        [.945,.079,.103,-.008,x*.946]]
      f.loft(seam,(a,j)=>tint(0x040711,c.trim,.09+.14*max(0,cos(a-.94))**6+(j===1?.08:0)),20,
        (p,a,j)=>{p[2]+=.0045*cos(a)**21;if(j<3)p[1]+=.008*sin(a*2+.5*j)})
      f.stroke(seam.map(([y,rx,rz,z,xx])=>[xx,y,z+rz+.005]),.00163,0x16172a,5)
      f.stroke(seam.map(([y,rx,rz,z,xx])=>[xx+s*rx,y,z]),.0031,0x242238,6)
      f.loft([[.078,.072,.086,.005,x],[.098,.074,.087,.005,x]],0x11132a,20,null,false)
    }
    pumps(f,leg,c,s,woman)
  }
}

// Palms face -Y and the fingers point along +Z in the wrist frame. The
// two joined hands curl around the same moving point with opposing palms.
function hand(f,arm,c,s,woman,joined) {
  f.at(arm.hand)
  const x=s*(woman?.194:.239),y=.85
  const w=woman?.975:1.04
  const edge=woman?0xe89072:0xb77664
  const skin=a=>tint(c.shade,c.skin,.441+.443*max(0,cos(a-.28))**2)
  const profile=[[-.033,.023,.023],[-.014,.023,.022],[.009,.026,.022],
    [.035,.034,.021],[.06,.037,.0175],[.077,.035,.014],[.087,.029,.011],[.091,.019,.009]]
  f.grid(16,profile.length-1,(a,j)=>{
    const [z,u,v]=profile[j]
    return [x+cos(a)*u*w,y+sin(a)*v+.0018*sin(a*4),z*w]
  },a=>skin(a-1.37),true,true)
  for(let k=0;k<4;k++) {
    const u=fingers[k]*s*(joined?1:1.05)
    const length=[.071,.076,.069,.053][k]
    const path=[]
    for(const [t,width] of [[-.147,.009],[.061,.0091],[.37,.0085],[.515,.0088],
      [.77,.0073],[.915,.0068],[.98,.0054],[1,.0026]]) {
      const curl=(joined?1.291:woman?.381:1.094)*max(0,t)
      path.push([x+w*(u*(1+(joined?.01:.26)*t)+s*.003*t),y+.003-.041*(1-cos(curl))-.004*t,
        w*(.077+length*t*cos(curl*.55)),width*w])
    }
    f.sweep(path,.01,(a,j)=>tint(skin(a+Math.PI),edge,
      (.112+.123*max(0,cos((j-3)*1.47)))*max(0,-cos(a))**3),12)
    // The small reflected facets on the nails follow the last joint of
    // each curled finger, including those wrapped over the other palm.
    const a=path[4],b=path[6],m=path[5]
    const r=Math.atan2(a[1]-b[1],b[2]-a[2])
    const py=m[1]+.00626*cos(r),pz=m[2]+.00626*sin(r)
    f.oval(m[0],py,pz,.0042,.00124,.00642,
      (a,j)=>tint(woman?0x811f2f:c.skin,edge,.264+.289*max(0,cos(a))**3),8,5,p=>{
        const y=p[1]-py,z=p[2]-pz
        p[1]=py+y*cos(r)-z*sin(r)
        p[2]=pz+y*sin(r)+z*cos(r)
      })
    if(woman&&k===2)f.sweep(path.slice(2,3).concat([path[2].map((v,k)=>k===2?v+.0038:v)])
      .map(p=>[...p.slice(0,3),.0087]),.009,gold,10,false)
  }
  f.sweep([[x-.016*s,y-.006,.023,.014],[x-.034*s,y-.011,.042,.012],
    [x-.043*s,y-.019,.057,.011],[x-.04*s,y-.026,.075,.01],[x-.031*s,y-.028,.088,.007],
    [x-.028*s,y-.03,.091,.004]],.01,skin,10)
}

function arms(f,rig,c,woman) {
  for(const s of [-1,1]) {
    const arm=rig.arms[s],x=s*(woman?.194:.239),root=x*.93
    const join=(l,y)=>{
      if(y<1.144)return [arm.lower,arm.hinge,smooth((y-1.042)/.102)]
      if(y>1.39)return [arm.upper,rig.chest,smooth((abs(root)-abs(l))/.058)*smooth((y-1.39)/.057)]
      return [arm.hinge,arm.upper,smooth((y-1.144)/.103)]
    }
    const sleeve=woman?
      [[.833,.023,.022,0,x],[.87,.026,.022,0,x],[.928,.03,.027,.001,x],
        [1.024,.037,.034,.003,x],[1.083,.038,.036,.002,x],[1.125,.035,.034,.001,x],
        [1.153,.036,.036,-.002,x],[1.183,.038,.036,.002,x],[1.245,.042,.042,.003,x],
        [1.308,.047,.048,.002,x],[1.363,.048,.051,.004,x*.976],[1.41,.054,.056,.003,root],
        [1.44,.047,.051,.001,root],[1.456,.036,.039,0,root],[1.466,.021,.026,0,root],
        [1.47,.004,.007,0,root]] :
      [[.875,.043,.043,0,x],[.886,.045,.044,0,x],[.942,.047,.046,0,x],
        [1.027,.052,.05,.001,x],[1.089,.055,.054,.003,x],[1.12,.054,.055,.001,x],
        [1.144,.057,.056,-.003,x],[1.169,.058,.054,.001,x],[1.217,.06,.058,.003,x],
        [1.29,.065,.064,.002,x],[1.352,.069,.071,.004,x*.985],[1.406,.078,.078,.001,root],
        [1.442,.069,.069,0,root],[1.464,.055,.057,-.002,root],[1.479,.028,.032,-.004,root],
        [1.482,.009,.01,-.004,root]]
    const tone=(a,j)=>woman?tint(c.shade,c.skin,.42+.411*max(0,cos(a+1.23))**2+.09*sin(a)):
      tint(c.coat,c.trim,.11+.13*max(0,cos(2*a+j*.13))**8)
    f.at(join)
    f.loft(sleeve,tone,20)
    f.at(arm.lower)
    if(!woman) {
      f.loft([[.848,.037,.034,0,x],[.855,.039,.036,0,x],[.884,.039,.036,0,x]],
        (a,j)=>tint(0x383554,c.shirt,(j===0?.19:.59)+.26*cos(a)),16)
      f.oval(x+.038*s,.864,0,.004,.006,.006,gold,9,6)
      for(let j=0;j<3;j++)f.oval(x+.045*s,.899+j*.017,-.008,.004,.005,.005,0x554356,8,5)
      f.at(join)
      f.stroke(sleeve.slice(1,13).map(([y,rx,rz,z,u])=>[u+s*rx,y,z]),.0014,0x252643,5)
    } else if(s===1) {
      f.loft([[.886,.027,.026,0,x],[.891,.028,.027,0,x],[.896,.028,.026,0,x]],
        a=>tint(0x785747,0xffdea3,max(0,sin(a))**3),20)
    }
    hand(f,arm,c,s,woman,woman?s<0:s>0)
  }
}

function tails(f,rig,c) {
  f.at(rig.chest)
  for(const s of [-1,1]) {
    const bow=[[.001,1.442,.161,.011,.013],[s*.026,1.443,.158,.014,.016],
      [s*.058,1.448,.15,.024,.022],[s*.066,1.449,.148,.016,.024]]
    f.sweep(bow,.012,(a,j)=>tint(0x090815,0x32283d,.19+.24*abs(sin(3*a+.26*j))),12,true,[0,1,0])
  }
  f.oval(0,1.442,.163,.018,.018,.012,0x121126,12,7)
  f.oval(.151,1.356,.128,.017,.016,.01,0x650b21,10,7)
  f.stroke([[.14,1.347,.135],[.156,1.353,.139],[.159,1.364,.134],[.15,1.366,.135],
    [.148,1.358,.139]],.0048,0xad2e33,6,16)
  for(const s of [-1,1]) {
    f.at((x,y)=>[rig.hip,rig.skirt,smooth((.893-y)/.315)])
    const back=[[.49,.032,.121,-.347,-.227],[.55,.033,.149,-.328,-.122],
      [.628,.024,.166,-.282,-.063],[.722,.014,.183,-.217,-.014],
      [.798,.004,.19,-.176,-.009],[.906,.002,.183,-.147,-.009],[1.022,0,.17,-.13,-.017]]
    f.grid(14,back.length-1,(a,j,i)=>{
      const t=s>0?1-i/14:i/14
      const [y,inner,outer,z,h]=back[j]
      const drop=smooth((.806-y)/.286)
      const l=sin(t*Math.PI*.5)
      return [s*mix(inner,outer,l),y+drop*(t*.075+.021*s),
        mix(z,h,1-cos(t*Math.PI*.5))+.009*sin(t*TAU)-.038*drop*s]
    },(a,j,i)=>tint(0x030610,c.trim,i===14||i===0?.37:.115+.087*sin(a)),false)
  }
}

function chignon(f,rig,c) {
  f.at(rig.head)
  // A low pinned wave. Each winding lies over the oblong knot at the nape.
  for(let k=0;k<6;k++) {
    const path=[]
    for(let i=0;i<=14;i++) {
      const a=i*.244-1.735,h=k*1.047+.505*a
      path.push([.077*cos(h)*cos(a),1.649+.052*sin(a)+.012*cos(h),
        -.11+.069*sin(h)*cos(a),.0135+.008*cos(a)])
    }
    f.sweep(path,.012,(a,j)=>tint(c.hair,c.shine,.19+.213*max(0,cos(a-j*.156))**7),10)
  }
  for(let k=0;k<9;k++) {
    const a=k*.207-.631
    f.oval(-.084-.012*cos(a),1.689+.039*sin(a),-.044-.048*cos(a),
      .006,.007,.006,k%3===0?0xffd999:0x956447,8,5)
  }
  for(const s of [-1,1]) {
    f.stroke([[s*.109,1.653,.019],[s*.095,1.665,-.021],[s*.092,1.684,-.049],
      [s*.071,1.696,-.067]],.006,tint(c.hair,c.shine,.22),7,19)
  }
}

export function eveningWear(rig,style) {
  const f=new Form(true),woman=style.woman
  const c=wardrobe(style)
  if(woman) {
    c.skin=0xaf695a
    c.shade=0x361d28
  }
  if(!woman&&!style.club) {
    c.shirt=0x9690a4
    c.coat=0x040813
    c.trim=0x222943
  }
  f.material(0)
  legs(f,rig,c,woman)
  if(!woman) {
    jacket(f,rig,c,style)
    if(!style.club)tails(f,rig,c)
  } else {
    f.at(rig.chest)
    f.loft([[1.19,.114,.107,.004],[1.26,.134,.124,.01],[1.318,.145,.121,.008],
      [1.364,.153,.11,.001],[1.409,.183,.098,0],[1.431,.194,.096,.001],
      [1.449,.182,.089,.002],[1.467,.139,.076,.003],[1.481,.091,.064,.002],
      [1.511,.059,.058,.003]],a=>tint(c.shade,c.skin,.42+.412*max(0,cos(a+.96))**2),30)
  }
  neck(f,rig,c,style)
  f.at(rig.head)
  portrait(f,c,style,rig)
  if(woman&&!style.club)chignon(f,rig,c)
  arms(f,rig,c,woman)
  if(woman) {
    f.material(1)
    rig.silk=makeSilk(f,rig,style.club)
  }
  return f.surface()
}
