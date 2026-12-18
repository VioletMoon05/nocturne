// Orthogonal setbacks in the Opal terrace's three-dimensional upper city.
// Distances remain in metres. The survey plane fixes the proportions of a
// narrow sight line, while every return is a real face seen from other angles.
const cos=Math.cos,sin=Math.sin
export class Tower {
  constructor(a,u,d,yaw=0,blackout=.14,light=1,referenceY=720){
    this.a=a
    this.d=d
    this.base=a.site(u,referenceY,d)
    this.order=a.orderAt(this.base.p)
    this.s=sin(a.pitch);this.c=cos(a.pitch)
    this.cos=cos(yaw);this.sin=sin(yaw)
    this.seed=3+a.rand()*647
    this.off=blackout
    this.power=light
    this.brow=0
    this.returnDepth=1
  }
  height(v){
    const h=960-v,f=this.a.focal
    return this.a.eye.y+(this.lift||0)+(h*this.c+f*this.s)*this.d/(f*this.c-h*this.s)
  }
  at(x,z,y) {
    const lateral=(x-z)*.5,longitudinal=(x+z)*.5*this.returnDepth
    const {step,p}=this.base,{right,forward}=this.a
    const u=step*(lateral*this.cos-longitudinal*this.sin)
    const v=step*(longitudinal*this.cos+lateral*this.sin)
    return [p.x+right.x*u+forward.x*v,y,p.z+right.z*u+forward.z*v]
  }
  face(p,q,r,s,columns,rows,form,light,value,dye=0,otherDiagonal=false){
    const a=this.a,i=a.position.length/3
    const tag=this.seed+dye
    for(const v of [p,q,r,s]){
      a.position.triple(v[0],v[1],v[2])
      a.tones.triple(value,this.off,light*this.power)
      a.drop.one(Math.max(0,this.brow-v[1]))
      a.spec.quad(columns,rows,form,tag)
    }
    if(otherDiagonal)this.order.push(i+1,i+2,i+3,i+1,i+3,i)
    else this.order.push(i,i+1,i+2,i,i+2,i+3)
    a.uv.square()
  }
  // If the wall continues below every viewing deck, none of the rear
  // returns can be seen through the open foot. Keep all other returns,
  // including those of small overhanging ornaments and the gilded relief.
  elevation(p,q,r,s,n,m,form,power,value,dye=0){
    if(r[1]>=88.01||this.a.seenFromTerrace(p,q,r))
      this.face(p,q,r,s,n,m,form,power,value,dye)
  }
  // Four elevations, each with its own value and occupancy rhythm. Taper
  // the whole box about its own center so the finials stay on the ridge.
  box(top,bottom,x0,z0,x1,z1,n=1,m=1,form=13,light=1,taper=1,depthColumns=0){
    if(bottom<=top||x1<=x0||z1<=z0)return
    const y=this.height(top),b=this.height(bottom)
    if(y>this.brow)this.brow=y
    const w=(x1-x0)*(1-taper)*.5,d=(z1-z0)*(1-taper)*.5
    const p=this.at(x0+w,z0+d,y),q=this.at(x1-w,z0+d,y)
    const r=this.at(x1-w,z1-d,y),s=this.at(x0+w,z1-d,y)
    const u=this.at(x0,z0,b),v=this.at(x1,z0,b)
    const g=this.at(x1,z1,b),h=this.at(x0,z1,b)
    const k=depthColumns||Math.max(1,Math.round(n*(z1-z0)/(x1-x0)))
    this.elevation(p,q,v,u,n,m,form,light,.746)
    this.elevation(q,r,g,v,k,m,form,light,1.417,7.719)
    this.elevation(r,s,h,g,n,m,form,light,.631,19.116)
    this.elevation(s,p,u,h,k,m,form,light,1.733,2.733)
    if(b>=88.01||y<106.51)this.face(p,q,r,s,1,1,18,0,4.171)
  }
  step(top,bottom,w,n=1,m=1,form=13,power=1,upper=w){
    this.box(top,bottom,-w*.5,-w*.5,w*.5,w*.5,n,m,form,power,upper/w,n)
  }
  // The shorter hotel has bevelled ends. The four narrow faces each
  // belong to a continuous fold in the elevation rather than a pasted rim.
  octagon(top,bottom,width,cut,n,stories,role,power,taper=1,short=2){
    const r=width*.5,s=r-cut
    const corners=[[-s,-r],[s,-r],[r,-s],[r,s],[s,r],[-s,r],[-r,s],[-r,-s]]
    const y=this.height(top),z=this.height(bottom)
    if(y>this.brow)this.brow=y
    const contour=(h,k)=>corners.map(([a,b])=>this.at(a*k,b*k,h))
    const low=contour(z,1),high=contour(y,taper)
    const shades=[.881,.527,1.471,1.114,.591,.89,1.771,.714]
    for(let k=0;k<8;k++){
      const j=(k+1)%8
      this.elevation(high[k],high[j],low[j],low[k],k%2?short:n,stories,role,power,shades[k],k*6.163)
    }
    if(z<88.01&&y>=106.51)return
    this.face(high[0],high[1],high[2],high[3],1,1,18,0,5.7)
    this.face(high[4],high[5],high[6],high[7],1,1,18,0,5.7)
    this.face(high[0],high[3],high[4],high[7],1,1,18,0,5.7)
  }
  // Engaged piers. End each one in a separate cap to catch a grazing beam.
  ribs(top,bottom,w,positions,depth,width,seal=false){
    const r=w*.5
    for(const portion of positions){
      const u=w*portion-r,b=width*.5
      for(const s of [0,1]) {
        const rail=(t,f,k,l,delta=0)=>{
          const c=u-b-delta,e=u+b+delta,h=-r-depth-delta,back=-r+.01+delta
          // Return blocks that meet at the corner have a slipped joint.
          // The side cap laps the front one instead of sharing its top.
          if(s)this.box(c<back?t-.527:t,f,h,c,back,e,1,1,k,l,1,1)
          else this.box(t,f,c,h,e,back,1,1,k,l,1,1)
        }
        rail(top-.23,bottom,13,.781)
        if(seal)rail(top-1.46,top+2.981,14,.937,.751)
      }
    }
  }
  trim(top,bottom,w,lit=false,light=1){
    this.step(top,bottom,w,Math.round(w/3.637),1,lit?16:14,light)
  }
}

// Side pavilions on the Meridian and the hotel have a pierced screen,
// set high above paired copper ledges. Carry their deep corner posts
// through the floor below so they still read in profile from the stairs.
function pavilion(t,x,z,width,y,base,occupied=true) {
  const blade=(rise,fall,w,n,m,form,power,taper=1)=>{
    const h=w*width*.5
    t.box(y+rise*width,y+fall*width,x-h,z-h,x+h,z+h,n,m,form,power,taper,n)
  }
  blade(-.623,-.199,.071,1,1,18,.2,.36)
  blade(-.201,.073,.482,3,1,12,1.031,.133)
  blade(.064,.162,.553,6,1,14,.711)
  blade(.154,.517,.681,3,1,occupied?15:13,1.463)
  blade(.513,.614,.789,7,1,21,.341)
  blade(.607,.811,.912,5,1,17,occupied?.737:.527,.883)
  const h=width*.5
  t.box(y+.801*width,base,x-h,z-h,x+h,z+h,3,Math.max(2,Math.round((base-y)/width*1.84)),19,.827,1,3)
  for(const e of [-1,1]){
    const u=x-h*e,v=z+h*e,r=.113*width
    t.box(y+.417*width,base+3,u-r,v-r,u+r,v+r,1,1,13,.43,1,1)
    t.box(y+.161*width,y+.451*width,u-r,v-r,u+r,v+r,1,1,22,.571,.312,1)
  }
}

// The Meridian building is read in three acts: a small illuminated cupola,
// the uninterrupted shaft, and a much wider gallery with two lower wings.
export function meridianTower(a){
  const t=new Tower(a,689,147,-.137,.142,.821,266)
  t.returnDepth=1.424
  t.step(-174,141,2.317,1,1,18,0,.413)
  t.step(136,153,27,3,1,18,1,8)
  t.step(143,153,37,3,1,17,1.082,31)
  t.step(153,183,38,5,1,12,1.762,34)
  t.box(141,195,-21,-23,-13,-16,1,1,18,1,.33)
  t.step(179,197,43,5,1,18)
  t.step(182,220,74,9,1,12,1.542,49)
  // The lantern is split at the corner by a rising needle, with shadow
  // across the peaks of each bay and bright warm feet under the comb.
  t.box(171,222,-39,-39,-28,-28,1,1,18,1,.153)
  for(let i=1;i<9;i++){
    const u=i*7.4-33,h=172+Math.abs(i-5)*2.31
    t.box(h,215,u,-33.3,u+2.413,-23,1,1,18,1,.1)
    t.box(h,215,-33.3,u,-23,u+2.413,1,1,18,1,.1)
  }
  t.trim(219.4,223.1,78)
  t.trim(223.1,226.4,81,true,.87)
  t.trim(226.2,229.2,87)
  t.step(229,432,95,5,14,11,1.147)
  t.ribs(221,430,95,[.009,.988],3.4,5.81,true)
  t.ribs(224,427,95,[.199,.598,.801],2.91,2.54,true)
  for(const z of [272,331,388]){
    t.step(z,z+1.83,96.3,9,1,21,.543)
  }
  t.box(223,438,-57,-57,-43,-43,2,2,18,.419,1,2)
  t.box(221,429,-58,-58,-49,-51,2,1,21,.61,1,2)
  for(let j=0;j<3;j++){
    const u=-59+j*3.94
    t.box(205+j*5.27,424-j*8.4,u,-60,u+2.193,-54,1,1,22,.421,1,1)
    t.box(204+j*5.27,424-j*8.4,-60,u,-54,u+2.193,1,1,22,.83,1,1)
  }
  t.step(419,429,126,6,1,18)
  // The observation galleries return behind solid end piers. Keep the
  // glass plumb and inset on both levels. Previously, the upper lantern
  // flared from 129 to 133 and cut through the pier faces at +/-66.
  t.step(429,457,128,6,1,24,1.198)
  t.trim(456,459,141)
  t.step(459,478,139,6,1,24,1.129)
  for(const [top,bottom,w] of [[429,457,128],[459,478,139]]){
    t.ribs(top,bottom,w,[1/6,1/3,.5,2/3,5/6],1.86,1.32)
    for(const s of [-1,1]){
      const u=s*(w*.5-4)
      t.box(top-.67,bottom,u-7,-u-7,u+7,-u+7,3,1,21,.719,1,3)
    }
  }
  t.trim(477,481,148)
  // A set of channeled piers emerges from the bright observation floor.
  // From the quay the two spurs are offset against the higher needle.
  for(const s of [-1,1]){
    const u=53*s,v=-u,head=361+7*s
    t.box(head,431,u-10,v-10,u+10,v+10,2,3,13,.791,.717,2)
    t.box(head-23,head+2,u-7,v-7,u+7,v+7,1,1,22,.671,.132,1)
    t.box(393,411,u-11,v-11,u+11,v+11,2,1,15,1.864,1,2)
    t.box(411,416,u-12,v-12,u+12,v+12,3,1,21,.583,1,3)
    t.box(416,429,u-13,v-13,u+13,v+13,3,1,13,.616,1,3)
  }
  // One continuous arris. The projecting returns used to cut each
  // other across the illuminated corner. Run separate flutes instead.
  t.box(410,532,-82,-82,-55,-55,3,1,13,.4,1,3)
  t.box(407,414,-84,-84,-53,-53,3,1,21,.8,1,3)
  for(let j=0;j<3;j++){
    const u=-80+j*6.1,h=416+j*4.8
    t.box(h,530,u,-84,u+2.3,-81,1,1,22,.429,1,1)
    t.box(h,530,-84,u,-80.42,u+2.3,1,1,22,.583,1,1)
  }
  t.step(479,533,162,6,3,11,1.051)
  t.ribs(479,541,162,[.06,.925],3.65,11.38)
  // The two end pavilions shade the returns. Tall narrow windows in the
  // nearer pier break the horizontal rows on the wider, lower floors.
  t.box(534,721,-102,-102,142,86,10,11,11,1.151,1,7)
  t.ribs(534,729,204,[.011,.319,.821],4.321,7.873,true)
  t.box(531,714,-119,-114,-76,-78,2,12,11,1.221,1,1)
  t.box(529,534,-121,-117,-77,-73,3,1,14,.821,1,3)
  // The darker south return has a fluted central pier flanked by panels.
  t.box(527,735,-125,-119,-116,-85,1,1,13,.512,1,3)
  t.box(536,734,-125.77,-115,-116.72,-104,1,1,18,.551,1,2)
  t.box(534.71,734,-123.68,-69,-93,-54.31,3,1,13,.414,1,2)
  t.box(533.34,742,-72.81,-109,-61,-95,1,1,13,.37,1,1)
  t.box(708,1031,-124,-123,-76,-72,2,15,11,.691,1,2)
  t.box(708.86,739,-123,-121,151,139,18,1,13,.233,1,18)
  t.box(736,1942,-130,-127,162,149,12,62,11,.986,1,11)
  t.box(703,1453,-72,-134,-18,-86,6,4,13,1,1,3)
  t.box(696,1304,-133,-91,-111,-33,2,3,13,1,1,4)
  t.box(688,1255,-131.7,-136,-91,-87,2,28,11,1.278,1,2)
  for(let j=0;j<3;j++){
    t.box(710+j*2.15,1276,-91+18*j,-137,-86+18*j,-124,1,1,18,.307,1,1)
    t.box(687+j*1.39,1193,-136,-89+17*j,-122,-82+17*j,1,1,18,.31,1,1)
  }
  for(const [left,top] of [[true,702],[false,716]]){
    const s=(v,h,inset,dx,n,f,l)=>{
      const p=(left?170:193)-inset,w=(left?102:123)+inset,q=dx-261,r=dx-177
      if(left)t.box(v,h,q,w,r,p,2,n,f,l,1,3)
      else t.box(v,h,w,q,p,r,3,n,f,l,1,2)
    }
    s(top-19,top,17,108,1,13,.74)
    s(top,top+17,11,107,1,17,.94)
    s(top+17,top+28,6,105,1,14,1)
    if(left){
      s(top+28,top+187,4,91,5,15,.891)
      s(top+187,1951,2,77,38,11,.626)
    } else {
      s(top+28,top+168,6,95,7,11,.789)
      s(top+168,1951,1,84,49,19,.76)
    }
  }
  pavilion(t,-113,105,42,577,736)
  pavilion(t,147,-92,39,604,742,false)
  // Ribs across the quieter lower banks, with two short, lit penthouses
  // where the southern wings project out over the line of the boulevard.
  for(const s of [-1,1]){
    const u=s<0?-143:171,v=s<0?121:-137
    t.box(682,706,u-19,v-19,u+19,v+19,3,1,15,1.53,.627,3)
    t.box(641,686,u-12,v-12,u+12,v+12,2,2,13,.71,.3,2)
    t.box(696,982,u-21,v-21,u+21,v+21,2,14,11,.71,1,2)
    for(const e of [-1,1]){
      const x=u+17*e
      t.box(687,991,x-4,v-24,x+4,v-17,1,1,13,.46,.812,1)
    }
  }
}

// This smaller tower is close enough to show the dark alternating bands
// between the dining salons and the genuinely staggered pairs of windows.
export function foregroundHotel(a) {
  const n=new Tower(a,682,69,.027,.239,1.143,916)
  n.returnDepth=1.337
  n.lift=-1.187
  n.step(786,851,2.341)
  n.step(827,872,19,2,1,13,.438,2)
  n.step(864,889,28,2,1,15,1.222,24)
  n.step(885,907,48,2,1,13)
  n.step(903,938,49,3,1,15,1.403)
  n.trim(936,942,72)
  n.step(940,973,80,4,1,11,.506)
  n.trim(973,983,99)
  n.step(983,1006,119,7,1,13)
  n.step(1006,1058,132,5,2,11,.876)
  n.trim(1057,1064,150)
  n.step(1063,1084,163,8,1,18)
  n.step(1084,1122,170,6,1,11,1.417)
  n.step(1121,1257,171,6,5,11,1.224)
  n.trim(1257,1262,174)
  n.step(1262,1302,178,6,1,15,1.296)
  n.step(1302,2164,182,6,32,11,.916)
  // The corner post projects beyond the hotel face. Its return meets
  // the inner wall behind the lit openings on the neighbouring wing.
  n.box(999,2155,-92,-94,-71,-76.31,1,8,13)
  n.ribs(1092,2158,171,[.014,.984],4.75,5.41)
  n.trim(883,888,42,true,.713)
  n.trim(937,945,74,true,.564)
  n.ribs(979,1068,125,[.018,.963],5.31,6.07,true)
  pavilion(n,-66,63,36,982,1117,false)
  n.box(974,1067,57,-68,68,-51,1,1,13,.591,.638,1)
  n.box(996,1016,54,-71,71,-47,2,1,15,1.231,1,3)
  n.box(1058,1089,-103,-104,-78,-76,2,1,17,.783,.821,2)
  n.box(1083.271,1402,-106,-106,-79,-77,1,12,11,1.149,1,1)
  n.ribs(1118,1353,172,[.336,.676],4.178,6.48,true)
  n.trim(1213,1218,176)
  n.trim(1299,1308,189)
}

// The Exchange's gilded herald, modelled in the same masonry buffer as
// the buildings. One edge of each feather faces the sky, the other the
// amber floodlights at the foot of the pediment.
function herald(t,side,cx,depth,top,span) {
  const point=([u,v,d])=>{
    const x=cx+u*span, z=-(depth+d*span), y=t.height(top+v*span)
    return side?t.at(z,x,y):t.at(x,z,y)
  }
  const q=(a,b,c,d,w,glow=false)=>t.face(point(a),point(b),point(c),point(d||c),1,1,glow?23:22,w,1.073)
  function fold(a,b,c,d,high=1,low=.18) {
    const front=(v,u)=>[(v[0]+u[0])*.5,(v[1]+u[1])*.5,Math.max(v[2],u[2])+.011]
    const p=front(a,d),r=front(b,c)
    q(a,b,r,p,high)
    q(p,r,c,d,low)
  }
  // Each frond passes under the one above it at the shoulder.
  for(const s of [-1,1]){
    for(let i=0;i<6;i++) {
      const x=.496-i*.061,y=-.047+i*.046
      const z=.024+i*.003
      fold([s*.061,.027+i*.018,z],[s*x,y,z-.019],
           [s*(x-.051),y+.037,z-.018],[s*.052,.061+i*.016,z],1.132-.067*i,.166+.042*i)
    }
    fold([s*.037,.029,.084],[s*.105,.011,.068],[s*.061,.178,.075],[s*.026,.16,.081],.761,.167)
    fold([s*.018,.102,.049],[s*.048,.167,.068],[s*.056,.271,.048],[s*.007,.32,.061],.54,.194)
    fold([0,.109,.081],[s*.041,.103,.077],[s*.015,.264,.093],[0,.329,.084],.962,.221)
  }
  // A black enamel head in profile interrupts the opaline sun. A raised
  // eyebrow and a hooked beak keep the silhouette sharp in a low light.
  const fan=(r,f,d=.094)=>[r*cos(f),.03+r*sin(f),d]
  for(let i=0;i<36;i++){
    const a=i*(Math.PI/18),b=(i+1)*(Math.PI/18)
    q(fan(.059,a),fan(.059,b),fan(.069,b,.089),fan(.069,a,.089),.842+.441*cos(a+1.54))
    q(fan(.069,a,.089),fan(.069,b,.089),fan(.074,b,.084),fan(.074,a,.084),.259+.183*cos(a+.97))
    q(fan(.057,a,.089),fan(.057,b,.089),[0,.03,.09],null,.654,true)
    if(!(i%3))q(fan(.074,a,.087),fan(.075,b,.088),fan(.086,b,.079),fan(.09,a,.079),.72)
  }
  const feathers=[
    [[-.035,.007],[-.021,-.003],[.018,.001],[-.011,.016],.686],
    [[-.011,.016],[.018,.001],[.038,.026],[.016,.051],.34],
    [[.018,.001],[.039,.012],[.054,.071],[.033,.051],.853],
    [[.016,.039],[.038,.023],[.051,.072],[.026,.091],.414],
    [[-.04,.012],[-.011,.006],[.026,.036],[-.011,.044],.213],
    [[-.037,.031],[-.011,.016],[.026,.034],[-.023,.059],.592],
    [[-.022,.042],[.018,.028],[.046,.064],[-.012,.091],.201],
    [[-.027,.052],[-.012,.039],[.003,.082],[-.032,.098],.617],
    [[-.032,.083],[.043,.058],[.03,.101],[.001,.114],.891],
    [[-.065,.031],[-.033,.013],[-.014,.02],[-.049,.031],1.227],
    [[-.066,.03],[-.049,.024],[-.055,.029],[-.063,.044],.548],
    [[-.035,.013],[.008,.01],[-.011,.023],[-.031,.021],.065],
    [[-.047,.011],[.01,.003],[0,.011],[-.033,.016],1.044],
    [[-.037,.096],[.051,.073],[.042,.097],[.001,.124],.384],
    [[-.037,.1],[.001,.124],[.016,.181],[-.012,.155],.809],
    [[.001,.124],[.042,.097],[.016,.181],[.01,.162],.281]
  ]
  for(const [i,row] of feathers.entries()){
    const d=.104+i*.0013
    const v=j=>[...row[j],d+(j===2?.001:0)]
    q(v(0),v(1),v(2),v(3),row[4])
  }
  q([-.029,.013,.127],[-.019,.011,.127],[-.021,.019,.127],[-.028,.02,.127],1.325,true)
  for(const s of [-1,1]){
    fold([s*.056,.05,.091],[s*.086,.037,.077],[s*.054,.125,.082],[s*.03,.172,.083],.897,.352)
    fold([0,.163,.102],[s*.024,.148,.116],[s*.012,.269,.093],[0,.316,.104],.717,.206)
    for(let i=1;i<=6;i++) {
      const u=.09+.057*i
      const y=.03-.138*u
      fold([s*u,y-.007,.056],[s*(u+.014),y-.009,.055],[s*(u+.014),y+.003,.055],[s*u,y+.006,.056],1.518,.258)
    }
  }
}

function upperExchange(b) {
  // The projecting ribs are closer than the windows. A broad overhang
  // shades the family suites. Individual consoles carry the twin eagles.
  const row=(top,bottom,half,u,w,out,role,watts)=>{
    for(const side of [0,1]){
      const a=u-.5*w,c=u+.5*w,d=-half-out
      if(side)b.box(top,bottom,d,a,-half+1,c,2,1,role,watts,1,3)
      else b.box(top,bottom,a,d,c,-half+1,3,1,role,watts,1,2)
    }
  }
  for(const u of [-.45,-.3,-.1,.1,.3,.45]){
    row(305.31,359,231,442*u,18,7,21,.65)
    row(357,374,226,442*u,23,10,14,.8)
  }
  for(const u of [-.3,-.1,.1,.3]){
    row(373,585,224,449*u,14,11,13,.53)
    row(392,569,235,449*u-3.365,3,4,22,.537)
    row(364,381,225.8,449*u,21,11.9,21,.92)
    row(516,537,224.63,449*u,19,12,21,.71)
    row(540,586,224.86,449*u,11,11.48,22,.193)
  }
  for(const u of [-.3,-.1,.1,.3]){
    row(662,1384,272,545*u,16,11,13,.52)
    row(665,1381,281,545*u-3,5,6,22,.391)
    row(646,685,291,549*u,24,9,21,.85)
    row(767,801,282.65,545*u,26,14,21,.92)
    row(815,822,282,545*u,17,7,22,.689)
    row(1309,1365,282,545*u,21,14,21,.71)
  }
  for(const h of [925,1039,1153,1267]){
    b.step(h,h+8,559,21,1,21,.43)
    for(const x of [-.3,.3])row(h-2,h+13,285,545*x,19,9,22,.467)
  }
  for(const s of [-1,1]){
    row(578,628,268,231*s,47,22,13,.69)
    row(579,587,288,231*s,51,8,22,.504)
    row(589,621,288,231*s,40,19,21,.67)
    row(619,645,298,239*s,21,7.3,22,.413)
    row(641,783,281,251*s,6,9,22,.275)
    row(566,577,269,231*s,37,10,13,.623)
    row(551,571,254,231*s,21,15,22,.291)
  }
  b.step(536,587,474,23,1,21,.43)
  for (const v of [-1,1]){
    row(543,587,235,v*187,59,47,13,.42)
    row(554,586,274,v*188,43,28,21,.85)
  }
  row(541,644,242,0,81,61,13,.49)
  row(539,617,299,0,61,17,21,.51)
  row(560,668,312,0,23,11,22,.279)
  row(557,583,305,0,347,13,21,.6)
  b.step(621,634,589,25,1,21,.81)
  for(const side of [0,1])herald(b,side,0,316,562,406)
}

// The older exchange on the right has shorter floors at the top and
// fluted parapets. Square piers carry a narrow cap with four stone acroteria.
export function exchangeCourt(a){
  const b=new Tower(a,1241,41,-.598,.232,.847,657)
  // One vertical shaft and a single centreline through both courses.
  // Only the setbacks step out. The viewing angle changes as we walk.
  exchangeLantern(b)
  b.step(-337,17,285,8,4,20,.629)
  b.trim(17,22,307)
  b.step(22,39,310,17,1,13)
  b.trim(39,53,326)
  b.step(53,246,303,4,3,11,1.146)
  // Recessed office bays below the lantern. Bronze clips on the
  // interstorey belt return onto both faces of the corner pier.
  b.ribs(53,246,303,[.25,.5,.75],4.1,6.7)
  for(const h of [114,178]){
    b.step(h,h+8,308,16,1,21,.72)
    b.step(h+7,h+10,311,8,1,22,.38)
  }
  for(const u of [-151.5,151.5]){
    for(const side of [0,1]){
      const x=side?u:-151.5,z=side?-151.5:u
      if(u<0&&side)continue
      b.box(48,251,x-11,z-11,x+11,z+11,3,1,13,.68,1,3)
      b.box(44,61,x-13,z-13,x+13,z+13,3,1,21,.91,1,3)
      b.box(218,249,x-13,z-13,x+13,z+13,3,1,21,.84,1,3)
      b.box(61,218,x-13,z-13,x-8,z-8,1,1,22,.36,1,1)
    }
  }
  b.ribs(-297,246,303,[.043,.58,.962],7.318,9.845)
  b.trim(246,268,353)
  b.step(268,293,458,24,1,13)
  b.trim(293,303,457)
  b.trim(302,307,469)
  b.step(307,342,461,25,1,13)
  b.step(306,312,472,30,1,22,.5)
  b.step(342,354,478,24,1,21,1)
  b.trim(354,361,466)
  b.step(361,385,449,5,1,13)
  b.step(385,541,449,5,1,20,1.05)
  b.step(541,598,449,6,1,13)
  b.ribs(319,607,449,[.031,.594,.973],11.35,12.38)
  for(const j of [0,1]){
    for(const [x,y,w] of [[-128,243,297],[-193,264,329],[-252,598,501]]){
      const z=w*.483-j*w*.862
      const c=(v,h,width,n,k)=>b.box(v,h,x-width*.5,z-width*.5,x+width*.5,z+width*.5,n,1,k,.7,1,n)
      c(y-16,y+6,27,3,14)
      c(y-34,y-15,21,3,13)
      c(y-42,y-29,14,2,13)
      c(y-58,y-41,9,2,14)
    }
  }
  // The corner of the public galleries steps outward, keeping their
  // high fanlights flush with the front of the adjoining plinth.
  b.trim(594,601,511)
  b.step(601,631,542,41,1,13)
  b.trim(631,647,608)
  b.trim(647,656,596)
  b.step(656,675,573,39,1,13)
  b.trim(675,686,582)
  b.step(686,793,554,5,1,20,1.014)
  b.trim(793,805,562)
  b.step(805,1373,545,5,5,20,1.49)
  b.ribs(676,1414,545,[.014,.974],8.549,8.923)
  b.trim(1371,1393,609)
  b.step(1393,1414,598,31,1,13)
  b.step(1414,2291,594,6,7,20,1.34)
  // A low, independent block occludes only the very foot of the Exchange.
  upperExchange(b)
  // A recessed edge and an unlit buttress separate these two addresses.
  const f=new Tower(a,839,34,.184,.257,.964,1177)
  // Set back the chimney on the return. Overlapping tiled steps climb to
  // two different ledge heights, with a narrow gap between coping stones.
  f.box(969,1116,35,-41,78,-12,2,1,13,.44,1,1)
  f.box(954,969,31,-43,83,-9,7,1,14)
  f.box(936,955,35,-39,79,-13,6,1,13)
  f.box(926,941,46,-34,71,-19,5,1,14)
  f.box(907,927,48,-32,69,-20,1,1,13,.84,.166)
  f.box(973,1115,53,-46,66,-39,1,1,18,.36)
  f.box(1111,1119,18,-65,88,4,8,1,14)
  f.box(1119,1133,14,-69,92,8,8,1,13)
  f.box(1133,1141,8,-72,93,13,8,1,14)
  f.box(1141,1231,8,-74,96,16,6,1,13)
  f.box(1161,1218,-65,-68,89,64,12,1,13)
  f.box(1153,1162,-68,-71,91,66,18,1,14)
  f.box(1197,1234,-95,-87,86,91,15,1,13)
  f.box(1186,1199,-99,-89,87,93,11,1,14)
  f.box(1234,1242,-102,-94,92,98,26,1,14)
  f.box(1242,1279,-97,-89,87,93,3,1,13,.628)
  f.box(1279,1333,-97,-89,87,93,3,1,15,.266)
  f.box(1333,1346,-99,-91,89,97,11,1,14)
  f.box(1346,2127,-97,-89,87,93,3,9,15,.851)
  f.ribs(1251,2118,187,[.041,.991],4.512,6.777)
  f.box(1173,2128,-111,-106,-88,-86,1,1,18,.32)
  f.box(1181,2129,-104,-97,-83,-81,2,1,13,.397)
  f.box(1169,1186,-113,-108,-86,-84,5,1,14,.714)
  for(const [x,z,v] of [[-85,74,1188],[-75,31,1174],[-91,-66,1182],[34,-75,1133]]){
    f.box(v,1224,x-11,z-10,x+11,z+10,2,1,13)
    f.box(v-4,v+2,x-14.71,z-13,x+14.71,z+13,3,1,14)
    f.box(v-24,v-4,x-12,z-11,x+12,z+11,1,1,13,.7,.14)
  }
}

// Separate construction profiles keep the roof clusters legible without
// giving each office its own draw call. The upper rooms on the nearer
// blocks can step off the centreline to give the chimney a shoulder.
function roofscape(a,u,y,d,w,f,power=.82,twist=.06){
  const b=a.tower(u,y,d,twist,.17+.14*fracture(u),power)
  const cap=w*.88
  const gleam=1.+.96*Math.min(1,Math.max(0,(d-171)/143))
  const span=(x,z,W,n=1,m=1,form=13,light=.7,taper=W,offset=0)=>{
    const uplight=(form===12||form===16||form===17)&&z<1
    b(x*cap,z*cap,W*w,n,m,form,uplight?light*gleam:light,taper*w,offset*w)
  }
  const foot=.73+fracture(y)*.56
  const slots=3+Math.floor(fracture(u+7)*3)
  const side=fracture(d+u)>.5?1:-1
  const shoulder=w>34&&d<355?fracture(y*.47+u*.792):0
  if(shoulder>.856){
    // The penthouse and smoke flue on opposite sides of a low terrace.
    span(-.523,.41,.037,1,1,18,.44,.014,-side*.214)
    span(-.144,.046,.226,2,1,17,.591,.177,side*.139)
    span(.045,.405,.303,2,2,11,.917,.303,side*.139)
    span(.401,.454,.622,5,1,14)
    span(.454,.903,.71,4,2,19,.756)
    span(.901,1,.779,6,1,15,1.583)
  }else if(shoulder>.697){
    // A slender clock-house flanked by a taller and a shorter tier.
    span(-.259,-.09,.181,2,1,12,.744,.073,side*.157)
    span(-.09,.212,.222,2,2,11,.894,.222,side*.157)
    span(.21,.273,.389,4,1,16,.478,.389,side*.103)
    span(.272,.728,.459,3,2,19,.749,.459,side*.103)
    span(.724,1,.745,4,1,11,.868)
  }else if(shoulder>.559){
    // The stepped studio windows remain the highest point on this block.
    span(-.064,.312,.41,3,2,19,.621,.41,-side*.108)
    span(.311,.508,.535,4,1,15,1.163,.535,-side*.082)
    span(.507,.566,.635,5,1,14,.641,.635,-side*.052)
    span(.565,1,.776,4,2,11,.623)
  }else if(f===0) {
    span(-1.363,.13,.026)
    span(-.18,-.077,.126,2,1,16,.519,.074)
    span(-.077,.082,.371,3,1,12,.738,.124)
    span(.081,.174,.442,3,1,14)
    span(.173,.498,.457,3,1,11,.878)
    span(.498,.593,.546,4,1,17,.937)
    span(.593,1,.707,4,2,19,.796)
  } else if(f===1){
    span(-.491,.078,.024)
    span(-.058,.052,.301,3,1,17,.791,.138)
    span(.051,.484,.357,2,2,11,.758)
    span(.478,.759,.651,5,1,12,.823,.453)
    span(.759,1,.771,3,1,11)
  } else if(f===2){
    span(-.246,.146,.383,2,2,19,.622,.281)
    span(.143,.218,.608,3,1,16,.536)
    span(.218,.84,.654,4,3,19,.828)
    span(.837,1,.781,6,1,17,.528)
  } else if(f===3){
    span(-1.,0,.033)
    span(-.027,.099,.226,2,1,12,.756,.143)
    span(.096,.682,.358,3,3,11,.613)
    span(.682,.73,.549,4,1,14)
    span(.726,1,.653,4,2,19,.664)
  } else if(f===4) {
    span(-.14,.02,.304,2,1,18)
    span(.02,.317,.633,5,1,12,.429,.387)
    span(.317,.368,.762,6,1,16,.781)
    span(.365,1,.783,4,3,11,.824)
  } else {
    span(-.243,.153,.029)
    span(.016,.193,.379,1,1,18,.11,.074)
    span(.188,.267,.383,3,1,17,.723)
    span(.262,.398,.533,3,1,19,.944)
    span(.398,1,.788,4,3,19,.657)
  }
  span(.997,1.076,.913,6,1,14)
  const cut=shoulder>.559?.072:0
  span(1.071,1.078+1.367*foot,.865-cut*2,slots,Math.round(6*foot),19,.99,.865-cut*2,side*cut)
  const pulse=fracture(y*.719+u)
  if(w>39&&d<286){
    // Tide of smaller roofs. Pairs of blade piers catch the amber
    // spill from the upper gallery against the blue office windows.
    const sill=1.076+1.367*foot
    for(const sign of [-1,1]){
      const x=.432*sign+side*cut-sign*cut
      const tip=.80+.112*fracture(u+sign)
      span(tip,tip+.179,.075,1,1,12,.913,.026,x)
      span(tip+.179,sill+.14,.079,2,1,21,.841,.079,x)
      span(sill+.097,sill+.172,.097,2,1,14,.816,.097,x)
    }
  }
  if(pulse>.742)span(1.077+1.367*foot,1.359+1.367*foot,1.098,slots+1,1,11,.869)
  else if(pulse>.607)span(1.077+1.367*foot,1.359+1.367*foot,1.027,slots+1,1,17,.351)
  else span(1.077+1.367*foot,1.359+1.367*foot,1.033,slots+2,1,13,.512)
  span(1.359+1.367*foot,4.536+1.367*foot,1.127,slots+1,14,19,.829)
  const base=Math.max(w*10,1837-y,a.fold?(a.site(u,y,d).p.y+6)/a.site(u,y,d).step:0)
  b((4.53+1.367*foot)*cap,base,w*1.443,slots+2,Math.ceil(base/(w*.231)),19,.561)
}
const fracture=v=>Math.abs(sin(.624193*v)*633.85)%1

export function crownCompany(a){
  // The skyline sweeps uphill toward the right. At the summit leave a little
  // space around the amber cap so it reads against the blue.
  const r=a.rand
  for(let i=0;i<243;i++){
    const u=142+r()*1709
    const d=275+r()*389
    const w=19+r()*49
    const crest=402-.294*(u-295)+.000249*(u-707)**2
    const y=Math.max(crest,189+r()*136)+(715-d)*.676+(r()-.5)*161+72*r()
    if(u>619&&u<776&&y<369)continue
    if(d<385&&y>469&&(Math.abs(u-549)<38||Math.abs(u-859)<32)){
      a.rand();a.rand();a.rand()
      continue
    }
    roofscape(a,u,y,d,w,i%6,.46+r()*.351,(r()-.5)*1.178)
  }
  for(const [u,y,d,w,f,v,t] of [
    [850,173,345,34,2,1.179,.113],[907,191,341,49,4,1.169,-.137],
    [969,171,327,57,0,1.177,.198],[796,225,292,48,0,1.196,-.071],
    [1027,257,363,57,2,.723,.127],[748,262,384,26,3,.89,-.331],
    [561,251,322,42,0,1.257,.032],[603,301,318,46,5,.912,.264],
    [414,375,277,45,3,.774,.008],[476,367,302,53,1,.836,-.213],
    [508,386,341,48,2,.71,.405],[380,501,233,61,5,.761,-.174],
    [489,558,221,63,4,.769,.04],[467,652,186,62,3,.756,.096],
    [369,682,195,67,5,.776,-.13],[845,437,273,36,1,.842,.133],
    [957,310,237,38,0,1.114,-.139],[936,506,225,72,3,.748,.146],
    [884,574,216,41,5,.843,-.18],[872,1062,112,82,3,.769,-.147],
    [390,1033,127,68,1,.662,.069],[578,652,234,29,3,.883,.131],
    [319,864,138,97,5,.749,.37],[432,742,138,82,2,.688,-.077],
    [464,898,107,87,1,.652,-.349],[926,870,158,116,4,.737,-.419],
    [797,318,221,37,1,.802,.194],[619,339,227,37,5,.841,.009],
    [492,456,199,44,3,.732,.37],[884,306,297,53,3,.776,.187],
    [935,456,219,39,1,.872,-.139],[535,399,263,33,2,.829,.434],
    [384,407,238,31,0,.857,.179],[548,733,209,33,5,.746,-.312],
    [854,541,196,47,2,.843,.214],[977,519,171,53,0,1.077,.229],
    [571,527,179,39,5,.832,.197],[453,477,212,33,5,.728,-.303],
    [425,429,244,34,3,.88,.112],[455,391,239,31,1,1.218,.147],
    [479,537,239,32,0,.95,.237],[512,326,298,22,5,.85,.266],
    [533,514,242,43,1,.88,.06],[548,338,252,23,3,.972,-.112],
    [573,431,288,28,0,.763,.093],[585,402,263,36,4,.96,.44],
    [621,361,267,19,3,.93,-.027],[884,218,341,32,3,.983,.184],
    [882,257,286,29,2,.827,.36],[925,237,298,28,0,.983,-.26],
    [946,489,201,38,3,.723,-.314],[805,383,209,32,1,1.112,.29],
    [398,688,182,24,5,.582,-.263],[449,618,212,28,3,.584,.224],
    [531,806,147,38,5,.717,-.28],[577,911,123,36,1,.72,.091],
    [476,938,98,55,3,.706,.087],[476,1067,117,45,5,.672,.138],
    [393,982,87,33,3,.831,.021],[469,1089,78,47,1,.711,.091],
    [527,1192,131,42,5,.572,-.331],[579,1031,124,42,3,.982,-.119],
    [858,910,134,27,0,.781,-.18],[842,685,231,22,3,.817,.414],
    [527,833,236,27,3,.637,.147],[748,374,205,32,2,.644,.117],
  ])roofscape(a,u,y,d,w,f,v,t)
}
// The two long turns around the roof are composed in azimuth. Height is an
// angular slope, and distance and radius are measured from the Opal site.
// Each plot is projected back into its own ward before the cornices go up.
// The roofs themselves remain in place as one crosses the terrace.
export function pitchedWard(a) {
  const heading=Math.atan2(a.forward.x,-a.forward.z)
  const c=cos(a.pitch),s=sin(a.pitch),rand=a.rand
  const hill=(x,center,span)=>Math.exp(-(((x-center)/span)**2))
  const east=a.ward===1
  const west=a.ward===2
  const start=east?-.146:west?-1.371:-1.041
  const end=east?.198:west?-1.041:-.521
  const grade=u=>east
    ?.009+.017*hill(u,-.077,.047)+.061*hill(u,-.013,.037)+
      .098*hill(u,.071,.029)+.227*hill(u,.181,.064)
    :.021+.087*hill(u,-1.196,.119)+.172*hill(u,-1.037,.084)+
      .114*hill(u,-.911,.123)+.216*hill(u,-.744,.096)+.03*hill(u,-.611,.062)
  function plant(theta,slope,dist,diameter,form,watts,tilt=.04) {
    const dx=dist*sin(theta)-a.eye.x,dz=-dist*cos(theta)-a.eye.z
    const depth=dx*a.forward.x+dz*a.forward.z,x=dx*a.right.x+dz*a.right.z
    const flat=hill(theta,-.033,.106)
    const rise=dist*slope*(east?.998-.394*flat:1)+97.52-a.eye.y
    const k=a.focal/(depth*c+rise*s)
    const u=540+x*k,v=960-(rise*c-depth*s)*k
    if(east)watts*=1.-.49*flat
    if(a.ward===0&&u>619&&u<1073){
      // On the horizon there are only pinpoints in the fog. Keep the
      // distant contour, with fewer caps between the horn and the bay.
      const kind=fracture(23.136*dist+u*.039)
      if(kind<.754){a.rand();return}
      const foot=13+57*kind
      roofscape(a,u,v+foot,depth,diameter*k*.578,form,watts*.496,heading-theta+tilt)
    }else roofscape(a,u,v,depth,diameter*k,form,watts,heading-theta+tilt)
  }
  a.fold=true
  // Low apartment clusters give way to an uneven line of taller hotels.
  // Leave a small notch at the hour hand's end of the western lantern.
  for(let row=0;row<6;row++) {
    const spacing=.0104+.0071*row
    const count=Math.ceil((end-start)/spacing)
    for(let i=0;i<count;i++){
      const t=start+(end-start)*(i+.1+.79*rand())/count
      const d=408-46.2*row+(rand()-.51)*(63.+9.*row)
      const w=d*spacing*(.872+.707*rand())
      const g=grade(t)
      const drop=.006*row*row+.071*rand()
      let level=g*(.61+.51*rand())-drop
      if(east&&t<-.104)level-=.056
      if(!east&&t>-.625)level-=.013
      const form=Math.floor(6*rand())
      const bulb=.876+.736*rand()+.214*row/5
      plant(t,level,d,w,form,bulb,.865*(rand()-.5))
    }
  }
  const marks=east?[
    [-.107,.021,193,4.39,1,1.674,.21],
    [-.086,.048,159,5.68,5,1.574,.07],
    [-.062,.087,219,5.24,4,1.861,-.132],
    [-.036,.059,196,7.042,3,1.663,.17],
    [-.013,.133,237,7.336,0,1.718,-.13],
    [.028,.081,159,5.852,1,1.211,.24],
    [.061,.136,184,6.452,2,1.426,.072],
    [.088,.097,126,6.926,5,1.611,.06],
    [.122,.167,175,6.377,3,1.732,-.21],
    [.149,.107,108,5.25,0,1.428,.03],
    [-.016,-.047,106,5.679,4,1.141,.08],
    [.027,-.096,88,5.327,3,1.091,-.069],
    [.079,-.054,97,4.289,0,1.16,-.118],
  ]:[
    [-1.344,.039,165,6.672,3,1.619,-.14],
    [-1.262,.093,225,7.412,0,1.271,.153],
    [-1.18,.079,178,6.267,1,1.614,.159],
    [-1.093,.159,229,7.831,3,1.613,.05],
    [-1.006,.183,226,8.71,0,1.381,.132],
    [-.917,.068,164,6.472,1,1.362,.221],
    [-.854,.103,129,5.37,5,1.733,.042],
    [-.784,.168,186,9.336,0,1.272,-.097],
    [-.727,.196,214,7.336,4,1.562,.119],
    [-.659,.08,146,6.318,1,1.472,.122],
    [-.572,.011,208,6.026,3,1.162,.023],
    [-.587,-.097,88,4.182,2,1.146,-.071],
  ]
  for(const args of marks)if(args[0]>=start&&args[0]<end)plant(...args)
  if(a.ward===0){
    // A low chain follows the far bank as the larger buildings fall away.
    // Keep the negative space immediately above the horn unobstructed.
    for(let row=0;row<4;row++){
      const slots=31-row*4
      for(let i=0;i<slots;i++){
        const theta=-.627+.526*(i+.05+.84*rand())/slots
        const slope=.119*hill(theta,-.513,.061)+.041*hill(theta,-.416,.078)
          +.013*hill(theta,-.304,.035)+.008*hill(theta,-.211,.027)
          +.038*hill(theta,-.121,.043)
        const rise=slope*(.61+.543*rand())-.032*rand()-.0072*row*row-.008
        const d=345-47*row+45*(rand()-.5)
        const girth=d*(.0086+.0035*row)*(.74+.789*rand())
        plant(theta,rise,d,girth,i%6,.694+.797*rand(),.643*(rand()-.5))
      }
    }
    for(const mark of [
      [-.563,.073,197,5.02,4,.773,.062],[-.529,.103,197,6.26,2,.873,.062],
      [-.506,.08,174,7.392,0,.761,-.235],[-.468,.049,235,5.237,3,.862,.119],
      [-.409,.042,218,4.711,1,.846,.169],[-.359,.009,186,4.717,4,.839,.069],
      [-.399,-.039,126,3.932,3,.871,-.254],[-.339,-.012,151,3.936,0,.93,.141],
      [-.288,-.027,227,3.224,1,.97,-.087],[-.237,-.016,212,2.626,0,1.301,.249],
      [-.163,-.023,223,3.371,3,.864,.392],[-.139,.019,262,3.843,5,.963,-.215]
    ])plant(...mark)
  }
  a.fold=false
}

// Four broad corner piers sweep up to a recessed lantern, giving the
// upper exchange a recognisable profile from both ends of the terrace.
function exchangeLantern(b){
  b.octagon(-731,-692,12,3,1,1,22,.829,.25)
  b.octagon(-693,-648,17,5,1,1,13,.567,.5)
  b.octagon(-651,-606,36,11,3,1,22,.654,.371)
  b.octagon(-607,-597,47,14,3,1,14,.67)
  b.octagon(-598,-544,43,12,3,1,23,.317)
  b.octagon(-545,-529,58,16,3,1,21,.381)
  b.octagon(-532,-434,139,41,5,2,13,.531,.38)
  b.octagon(-436,-425,159,39,7,1,22,.622)
  b.octagon(-426,-376,154,41,6,1,11,.92)
  b.octagon(-378,-362,181,46,9,1,21,.52)
  b.octagon(-363,-344,257,41,9,1,14,.521,.78)
  b.step(-346,-336,304,17,1,21,.51)

  for(let i=0;i<4;i++){
    const a=i*Math.PI/2
    const p=(x,z,y)=>b.at(x*cos(a)-z*sin(a),x*sin(a)+z*cos(a),b.height(y))
    // Each wing splits from the rim to its fold. A tip-to-root split
    // paints the centre triangle twice with opposing normals and glints.
    const leaf=(u,v,w,h,energy,folded=false)=>b.face(p(...u),p(...v),p(...w),p(...h),1,1,22,energy,.716,0,folded)
    for(let j=-2;j<=2;j++){
      const x=j*25
      const drop=49*Math.abs(j)
      const tip=[x*.51,-41,-558+drop*.44],root=[x*1.62,-149,-319+drop*.2]
      const l=[x-12,-76,-432],r=[x+12,-76,-432]
      const fold=[x,-96,-426]
      leaf(tip,l,root,fold,.646,true)
      leaf(tip,fold,root,r,.341,true)
    }
    // Corner buttresses run down to the illuminated suites. Each
    // outer arris stands proud of a darker, faceted return.
    for(let j=0;j<3;j++){
      const k=22*j,t=-469+46*j
      const top=[131-k,-131,t],foot=[137-k,-151,-44+41*j]
      const edge=[136-k,-164,-297+29*j]
      const west=[122-k,-151,-344],east=[142-k,-150,-344]
      leaf(top,west,foot,edge,.378,true)
      leaf(top,edge,foot,east,.756,true)
      leaf(foot,west,[122-k,-117,-344],[137-k,-129,-44+41*j],.206)
      leaf(east,foot,[137-k,-129,-44+41*j],[142-k,-117,-344],.29)
    }
  }
}
