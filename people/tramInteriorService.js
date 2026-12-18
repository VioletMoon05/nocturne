import { TAU, cos, sin, smooth, tint } from './form.js'
import { facing, print, ink, iron, wine, copper, wood, brass, gold, cream } from './tramPaint.js'

const sides=[-1,1],warm=[2.18,1.227,.464]
const lamp=[7.438,.273,.062]
const polish=a=>tint(0x67402e,gold,.181+.776*Math.max(0,cos(a*2-.57))**5)

function cabinet(f) {
  // A narrow slot hides all but one station on the enamel drum. The
  // smaller roller at the left changes from HERE to NEXT on departure.
  const front=facing(f,0,4.048,0,-1),rear=facing(f,0,-4.431,0,1)
  for(const s of sides) {
    const a=s*.874
    f.patch([front.at(a,2.397),front.at(a,2.893),front.at(a,2.893,-.492),front.at(a,2.397,-.492)],wood)
    front.panel(a*.977,2.647,.056,.487,copper,.017,.025)
    front.panel(a*.975,2.647,.018,.477,gold,.022)
    front.disc(a*.976,2.651,.013,ink,.026,8)
    front.panel(s*.517,2.644,.029,.204,brass,.014)
    front.panel(s*.517,2.644,.017,.208,iron,.018)
    front.panel(s*.679,2.644,.306,.21,ink,-.105)
    rear.panel(s*.705,2.843,.146,.234,wine,.027,.022)
    for(const j of sides) {
      rear.panel(s*.706,2.843+j*.049,.086,.011,gold,.031)
      front.panel(s*.605,2.644+j*.123,.255,.008,brass,.018)
    }
    rear.disc(s*.705,2.843,.03,gold,.034,9)
    f.stroke([[s*.573,2.817,4.249],[s*.573,3.151,4.249]],.023,polish,7)
    f.stroke([[s*.546,2.816,-4.484],[s*.546,3.13,-4.484]],.021,polish,7)
  }
  for(const y of [2.397,2.893]){
    f.patch([front.at(-.875,y),front.at(.875,y),front.at(.875,y,-.491),front.at(-.875,y,-.491)],wood)
    front.panel(0,y,1.698,.038,copper,.006)
    front.panel(0,y+.006,1.7,.009,gold,.009)
  }
  front.panel(0,2.814,1.69,.148,iron,.007)
  front.panel(0,2.473,1.69,.145,iron,.007)
  for(const y of [2.544,2.74]) {
    front.panel(0,y,1.67,.018,copper,.01)
    front.panel(0,y+.002,1.653,.006,gold,.019)
  }
  front.panel(0,2.793,.813,.011,brass,.017)
  front.panel(0,2.793,.198,.094,wine,.019,.019)
  print(front,'24',0,2.795,.098,.07,cream,.022)
  front.panel(0,2.497,.789,.007,copper,.017)
  // Cast escutcheons on both sides of the line number. Stepped wings
  // sit clear of the changeable station name and stop-request indicator.
  for(const side of sides){
    for(let k=0;k<4;k++){
      const u=.109+.012*k,v=.547-.073*k,y=2.835-.019*k
      front.shape([[side*u,y-.005],[side*v,y-.005],[side*(v+.027),y+.005],[side*u,y+.005]],k===0?gold:brass,.021)
    }
    for(const y of [2.461,2.819]){
      front.disc(side*.787,y,.018,copper,.022,16)
      front.disc(side*.787,y,.012,gold,.024,12)
      front.line([[side*.779,y-.004],[side*.795,y+.004]],.0018,iron,.026)
    }
    for(let k=0;k<3;k++){
      const y=2.48+.012*k
      front.panel(side*.582,y,.16+.044*k,.004,k===2?gold:brass,.022)
    }
  }
  for(let i=-3;i<=3;i++)front.disc(.128*i,2.497,.014,brass,.018,9)
  front.panel(.679,2.643,.294,.183,ink,.01)
  front.disc(.679,2.682,.047,brass,.018,16)
  front.disc(.679,2.682,.039,0x5b1521,.023,16)
  print(front,'STOP',.679,2.59,.201,.051,cream,.025)
  rear.panel(0,2.843,1.599,.307,brass,0,.054)
  rear.panel(0,2.843,1.568,.28,iron,.012,.051)
  rear.panel(0,2.843,1.161,.221,copper,.023,.026)
  rear.panel(0,2.843,1.15,.211,ink,.028,.024)
  print(rear,'STAR AVENUE',0,2.843,1.02,.127,warm,.032)
}

function leaf(f,s,z,k,letter='',returning=false) {
  const first=f.positions.length
  const face=facing(f,s*1.067,z,-s,0)
  const u=-k*s*.182
  face.panel(u,1.222,.364,1.078,wood)
  face.panel(u,2.67,.364,.188,wood)
  face.panel(u,1.695,.364,.044,brass,.013)
  face.panel(u,1.741,.364,.043,0x7f3f2b,.019)
  face.panel(u,1.137,.283,.69,copper,.008,.016)
  face.panel(u,1.137,.269,.67,wine,.012,.019)
  face.panel(u,1.445,.245,.011,brass,.016)
  for(const j of sides){
    const v=u+.156*j
    face.panel(v,1.707,.051,2.049,wood,.011)
    face.panel(v,2.156,.013,.966,brass,.015)
    for(const y of [.86,1.553,2.633])face.disc(v,y,.008,brass,.019,6)
    const depth=letter?-.012:-.066
    f.patch([face.at(v,.688,.012),face.at(v,2.719,.012),face.at(v,2.719,depth),face.at(v,.688,depth)],0x32161d)
    face.shape([[u+.132*j,2.586],[u+.132*j,2.51],[u+.078*j,2.586]],copper,.018)
  }
  const handle=u-k*s*.09
  if(!letter||returning) {
    const d=letter?.033:.059
    face.line([[handle,1.17,.01],[handle,1.205,d],[handle,1.508,d],[handle,1.537,.01]],letter?.009:.012,polish,.014,6)
  }
  face.panel(u,1.611,.252,.078,iron,.023,.009)
  print(face,letter||(z>0?'FARE':'EXIT'),u,1.611,letter?.079:.184,.048,cream,.028)
  face.panel(u,2.615,.242,.015,brass,.017)
  if(letter){
    const p=f.positions
    for(let i=first+2;i<p.length;i+=3)p[i]=z+.5*(p[i]-z)
  }
}

function controls(f) {
  // The fare register and change tray sit clear of the folding leaves.
  const x=-.437,z=4.417
  // A continuous turned pedestal with an open coin funnel, rolled lip
  // and shadowed throat. The enamel badge is mounted clear of the drum.
  function lathe(profile,n=24){
    f.loft(profile.map(([y,r])=>[y,r,r,z,x]),
      (a,j)=>profile[j][2]??polish(a),n,null,false)
  }
  lathe([[.664,.128],[.682,.135],[.694,.135,iron],[.707,.123],
    [.726,.087,iron],[.738,.071],[.762,.063],[.793,.059,iron],
    [.823,.046,iron],[1.34,.046,iron],[1.357,.058],[1.374,.056],
    [1.386,.069,iron],[1.41,.11,iron],[1.436,.126],[1.45,.127,iron],
    [1.737,.128,iron],[1.742,.129],[1.899,.131],[1.917,.131],
    [1.93,.083,copper],[1.939,.072],[1.953,.082],[1.973,.123],
    [1.987,.134],[2.001,.138],[2.008,.136,gold],[2.01,.126],
    [2.006,.119,brass],[1.986,.105,copper],[1.961,.064,0x441e1d],
    [1.951,.033,ink],[1.943,.003,ink]])
  for(const y of [1.579,1.71,1.784,1.91])
    lathe([[y,.127],[y+.004,.136],[y+.012,.138,gold],[y+.017,.129]])
  const box=facing(f,x,z-.131,0,-1)
  box.panel(0,1.849,.174,.091,brass,.001,.013)
  box.panel(0,1.85,.156,.072,ink,.005,.01)
  print(box,'24',0,1.852,.087,.051,cream,.008)
  box.panel(0,1.666,.141,.049,copper,.009,.008)
  box.panel(0,1.666,.124,.019,ink,.013)
  for(const side of sides){
    for(const y of [1.725,1.903]){
      box.disc(side*.067,y,.007,brass,.008,10)
      box.disc(side*.067,y,.004,iron,.01,8)
    }
    for(let j=0;j<5;j++){
      const y=1.457+.018*j
      box.panel(side*.041,y,.046,.006,copper,.002)
      box.panel(side*.041,y+.002,.045,.002,brass,.003)
    }
  }
  box.panel(0,1.6,.131,.052,brass,.006,.009)
  box.panel(0,1.6,.125,.046,wine,.008,.007)
  print(box,'FARE',0,1.601,.097,.028,cream,.011,.093)
  for(let i=0;i<18;i++){
    const a=TAU*i/18,b=TAU*(i+.5)/18
    f.stroke([[x+.128*sin(a),1.744,z+.128*cos(a)],
      [x+.129*sin(b),1.78,z+.129*cos(b)]],.0027,brass,5)
  }
  f.stroke([[x-.107,1.826,z],[x-.151,1.826,z],[x-.161,1.811,z-.011],
    [x-.161,1.776,z-.044],[x-.17,1.764,z-.051],[x-.204,1.764,z-.051]],.011,polish,10,10)
  f.sweep([[x-.183,1.764,z-.051,.013],[x-.189,1.764,z-.051,.019],
    [x-.228,1.764,z-.051,.02],[x-.235,1.764,z-.051,.017],[x-.239,1.764,z-.051,.009]],
    .019,(a,j)=>j===1||j===3?brass:iron,10,true,[0,1,0])
  const centre=.295
  f.loft([[.663,.187,.19,4.217,centre],[.69,.183,.184,4.217,centre],
    [.706,.158,.157,4.217,centre],[.726,.094,.091,4.217,centre],
    [.779,.067,.067,4.217,centre],[.802,.058,.058,4.217,centre],
    [1.17,.054,.054,4.217,centre],[1.196,.208,.19,4.217,centre],
    [1.269,.209,.191,4.217,centre]],(a,j)=>j===1||j===4||j===7?polish(a):iron,16)
  const dash=facing(f,centre,4.745,0,-1)
  dash.panel(0,1.464,.811,.414,brass,0,.024)
  dash.panel(0,1.464,.789,.387,iron,.01,.023)
  for(const s of sides) {
    const x=centre+s*.186
    // A low steel treadle, with a brass edge visible either side of the
    // stool. The driver's feet sit higher than the passengers' shoes.
    const pedal=facing(f,x,4.502,0,-1)
    pedal.panel(0,.784,.151,.043,iron,0,.009)
    pedal.panel(0,.797,.144,.008,brass,.003)
    f.patch([[x-.076,.806,4.503],[x-.076,.806,4.829],
      [x+.076,.806,4.829],[x+.076,.806,4.503]],iron)
    f.stroke([[x,.68,4.704],[x,.789,4.601]],.022,copper,6)
    f.stroke([[x,1.608,4.831],[x,1.801,4.709]],.019,polish,7)
    f.oval(x,1.808,4.703,.034,.036,.046,iron,8,5)
    f.loft([[1.63,.075,.075,4.814,x],[1.693,.061,.061,4.814,x]],polish,9)
    dash.disc(s*.261,1.542,.094,brass,.017,28)
    dash.disc(s*.261,1.542,.082,ink,.023,28)
    dash.disc(s*.261,1.542,.071,gold,.025,24)
    dash.disc(s*.261,1.542,.067,cream,.027,24)
    for(let i=-8;i<=8;i++){
      const a=i*.298,u=sin(a),v=cos(a),r=i%4?.054:.045
      dash.line([[s*.261+r*u,1.542+r*v],[s*.261+.061*u,1.542+.061*v]],.0017,i>6?wine:ink,.028,4)
    }
    dash.line([[s*.261,1.542],[s*.229,1.581]],.003,iron,.031,5)
    dash.disc(s*.261,1.542,.008,copper,.035,8)
  }
}

export function vestibules({fixed,f,bones,pivot}) {
  const hinges=[]
  controls(fixed.finish('brass'))
  fixed.finish('wood')
  f.finish('wood')
  for(const s of sides)for(const end of sides){
    const z=end*4.087
    const face=facing(fixed,s*1.052,z,-s,0)
    face.panel(0,2.746,.879,.11,wood,.012)
    face.panel(0,2.706,.881,.018,gold,.023)
    face.panel(0,.681,.873,.053,brass,.016)
    for(const k of sides) {
      const p=z+k*.366
      face.panel(k*.409,1.71,.089,2.082,wood,.024)
      face.panel(k*.409,1.686,.026,2.062,copper,.028)
      const rail=p+(s<0?k*.063:0)
      fixed.stroke([[s*.981,.692,rail],[s*.981,2.712,rail]],.022,polish,7)
      if(s>0)leaf(fixed,s,p,k)
      else {
        // A pair of half leaves doubles back against each jamb. The
        // inner edge runs along the sill and clears the overhead drum.
        const id=pivot('Platform door',s*1.08,1.71,p,0)
        const next=p-k*.183
        const child=pivot('Return leaf',s*1.08,1.71,next,id)
        const text=end>0?'FARE':'EXIT'
        f.at(id)
        leaf(f,s,p,k,text[k>0?0:3])
        f.at(child)
        leaf(f,s,next,k,text[k>0?1:2],true)
        hinges.push({bone:bones[id],fold:bones[child],k})
      }
    }
    for(const y of [.71,.502,.318]) {
      const x=(1.104-(y-.318)*.307)*s
      fixed.patch([[x,y,z-.396],[x,y,z+.396],[x+.122*s,y,z+.396],[x+.122*s,y,z-.396]],iron)
      fixed.stroke([[x+.103*s,y,z-.376],[x+.103*s,y,z+.376]],.012,brass)
    }
  }
  f.at(0)
  return opening=>{
    for(const {bone,fold,k} of hinges) {
      bone.rotation.y=-k*opening*1.529
      fold.rotation.y=-2*bone.rotation.y
    }
  }
}

export function signs({fixed,f,bones,pivot},stopName) {
  cabinet(fixed.finish('plain'))
  f.finish('plain')
  const y=2.643,z=4.301,r=.21,turn=TAU/7
  const drum=pivot('Stops',0,y,z,0)
  const names=[]
  f.at(drum)
  for(let i=-3;i<=3;i++) {
    const name=stopName(i*48)
    names.push(name)
    const a=i*turn,b=cos(a),c=sin(a),first=f.positions.length
    const face=facing(f,0,-r,0,-1)
    face.panel(0,0,1.038,.203,ink)
    print(face,name.toUpperCase(),0,.001,Math.min(.914,name.length*.099),.116,warm,.002,.125)
    const p=f.positions
    for(let j=first;j<p.length;j+=3){
      const u=p[j+1],v=p[j+2]
      p[j+1]=y+b*u-c*v
      p[j+2]=z+c*u+b*v
    }
  }
  const roller=pivot('Here or next',.674,y,4.146,0)
  f.at(roller)
  for(const s of sides){
    const face=facing(f,.674,4.146+.052*s,0,s)
    face.panel(0,y,.287,.191,s<0?wine:0x12544e,.001)
    // A half-turn around the spindle reads the reverse side upright.
    const first=f.positions.length
    print(face,s<0?'HERE':'NEXT',0,y,.239,.071,cream,.004,.144)
    if(s>0) {
      const p=f.positions
      for(let i=first;i<p.length;i+=3){p[i]=1.348-p[i];p[i+1]=2*y-p[i+1]}
    }
  }
  const pointer=pivot('Stop pointer',0,2.497,4.015,0)
  f.at(pointer)
  const plate=facing(f,0,4.015,0,-1)
  plate.shape([[-.029,2.495],[0,2.468],[.029,2.495],[0,2.525]],warm)
  plate.disc(0,2.495,.011,wine,.006,8)
  const jewel=pivot('Stop requested',-.679,2.682,4.017,0)
  f.at(jewel)
  plate.disc(.679,2.682,.037,lamp,0,16)
  plate.disc(.673,2.688,.02,[10,1.481,.222],.004,11)
  plate.disc(.667,2.695,.009,warm,.007,8)
  f.at(0)
  let prior,from,to,when=0,until=0
  return (time,destination,atStop,request,cut)=>{
    const step=names.indexOf(destination)-3
    if(cut||to===undefined||Math.abs(step-to)>1){
      from=to=step
      prior=atStop
      when=until=time-1
    } else if(step!==to) {
      from=to
      to=step
      when=time
    }
    if(prior!==atStop)until=time
    prior=atStop
    const flip=smooth((time-until)/.217)
    const index=from+(to-from)*smooth((time-when)/.313)
    bones[drum].rotation.x=-index*turn
    bones[pointer].position.x=-index*.128
    bones[roller].rotation.x=(atStop?1-flip:flip)*Math.PI
    bones[jewel].position.z=request?4.017:4.092
  }
}
