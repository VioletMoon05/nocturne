import { tint, sin, cos } from './draft.js'
import { brick, plaque, planter, vines, glass, balcony, fan } from './madisonGlass.js'
import { parlour, seat } from './madisonParlour.js'
import { entranceFinish } from './madisonPanels.js'
import { cascade, pendant } from './southGarden.js'
import { winterBay } from './madisonConservatory.js'

// Door lacquer, limestone, roofing, brick bond, porches, night rooms.
// The last two storeys alternate projecting bays and recessed balconies.
const houses=[
  [0x315449,0xc29274,0x39615e,0,0,[1,4,5,0,7,8,9]],
  [0x732948,0xba9075,0x3c3e58,1,1,[3,6,10,11,2,5,4]],
  [0x31527b,0x96726c,0x3a555e,2,2,[8,5,3,9,4,7,6]],
  [0x554030,0xc0a78e,0x426865,3,3,[7,2,6,10,1,3,11]],
  [0x763540,0xa8826c,0x63373d,1,2,[9,4,1,8,5,11,2]],
  [0x214958,0xc1997b,0x334854,0,1,[0,6,2,9,10,7,4]],
  [0x7d3c2c,0x987865,0x46615a,2,0,[11,1,5,4,6,9,8]]
]
const sides=[-1,1]
const black=0x0c111e,coal=0x212433,iron=0x363748,brass=0xc98759,warm=0xfcb066
const lamp=tint(0xffd58b,1.883)

function brownstone(ctx,d,P) {
  const {w,hand,stone,bond,door,bay,roof}=P
  const a=door-1.063,b=door+1.063
  const block=(x,end)=>{
    d.block((x+end)/2,.006,10.896,end-x,3.613,2.147,0x47343b)
    brick(d,(x+end)/2,0,11.978,end-x,3.619,bond)
  }
  block(-w/2,a)
  block(b,w/2)
  d.block(door,.011,9.728,2.18,3.622,.296,0x231824)
  d.block(door,3.473,11.083,2.131,.216,2.591,coal)
  d.block(0,3.61,11.326,w-.014,.401,2.935,stone)
  d.block(0,3.67,12.617,w-.036,.066,.611,0x453237)
  d.block(0,3.844,12.657,w-.021,.174,.646,0x8d5c4a)
  for(const s of sides){
    const x=door+s*1.045
    d.block(x,.014,11.291,.115,3.557,2.829,0x533537)
    for(const y of [.631,.711,3.281])d.block(x-s*.062,y,11.271,.086,.056,2.792,stone)
    d.block(s*(w*.5-.094),.07,12.329,.176,3.551,.879,0x68443e)
    d.block(s*(w*.5-.094),.081,12.712,.173,.671,.335,stone)
    for(const h of [.636,3.287,3.465])d.block(s*(w*.5-.122),h,12.69,.217,.115,.397,stone)
  }
  bayWindow(ctx,d,P)
  entrance(ctx,d,P)
  if(P.id!==1&&P.id!==2)bonnet(d,P,door,3.35,12.808,roof)
  if(P.id%3===2)vines(d,P.id,bay+hand*.574,3.243,13.438,.527,.698)
}

function bayWindow(ctx,d,P) {
  const {w,id,stone,bay,roof,bond}=P
  const width=w-2.76
  const a=width*.5,e=Math.min(.873,width*(id===2||id===4?.147:.228)),deep=1.292
  const outline=[[-a,-.087],[a,-.087],[a,.483],[a-e,deep],[-a+e,deep],[-a,.483]]
  d.at(bay,0,11.989,0,()=>{
    const ledge=(y,h,spread,c,kind='stone')=>d.solid(0,y,0,outline.map(([x,z])=>[x*(1+spread*.46),z*(1+spread*.56)]),h,c,kind)
    ledge(0,.988,.01,0x6d5047)
    ledge(.01,.152,.089,stone)
    ledge(.793,.093,.045,0x38262b)
    ledge(.871,.128,.091,stone)
    ledge(3.046,.423,.049,roof,'metal')
    ledge(3.013,.102,.106,stone)
    ledge(3.163,.058,.066,brass,'metal')
    ledge(3.374,.098,.101,stone)
    d.solid(0,3.464,0,outline,.403,roof,'metal',.779)
    for(const [i,[x,z]] of outline.entries()){
      if(i<2)continue
      d.rod([x,3.443,z],[x*.779,3.862,z*.779],.036,brass,'metal',4)
    }
    // The canted bays share one real room behind all three sashes.
    parlour(ctx,d,id,a)
    const left=[-a,.504],midL=[-a+e,deep],midR=[a-e,deep],right=[a,.504]
    const facet=([x,z],[X,Z],u,v,n)=>{
      const length=Math.hypot(X-x,Z-z)
      d.at((x+X)*.5,0,(z+Z)*.5,-Math.atan2(Z-z,X-x),()=>{
        brick(d,0,.151,.017,length,.614,bond,.657)
        glass(d,0,1.014,-.077,length,1.986,null,1,u,v,n,id%3)
        d.panel(0,.241,.025,length*.831,.417,0x412632)
        d.panel(0,.272,.035,length*.767,.364,id%2?0x2b2126:0x171926)
        for(let j=0;j<4;j++)d.panel(0,.289+.083*j,.043,length*.744,.032,0x68493d,'metal')
        for(const s of sides)d.panel(s*length*.261,.274,.046,.027,.387,brass,'metal')
      })
    }
    for(const s of sides)d.block(s*a,1.00,.273,.072,2.046,.542,stone)
    facet(left,midL,0,.211,1)
    facet(midL,midR,.211,.789,w>7?3:2)
    facet(midR,right,.789,1,1)
    if(id%2===1){
      const span=Math.min(width*.427,1.604)
      const x=id===3?-.144:.142
      planter(d,id+1,x,.997,deep+.094,span,.683)
      for(let k=-1;k<=1;k++)cascade(d,x+span*.29*k,1.038,deep+.253,
        .317+.221*cos(id+k*3.572),id*4+k,id===1)
    }
    if(id!==2)ctx.glow(...d.world(0,1.811,deep+.014),0xff9146,3.637,.128,'porch')
  })
}

function entrance(ctx,d,P) {
  const {hand,door,id,stone,lacquer,stair}=P
  const {nose,run,rise,count,back}=stair
  const lampSide=id===2||id===5?-hand:hand
  const floor=rise*count
  const stop=nose-(count-1)*run
  const y=2.914
  d.at(door,0,0,0,()=>{
    const base=tint(stone,.496)
    for(let i=0;i<count;i++){
      const top=(i+1)*rise,z=nose-run*i
      const depth=i===count-1?stop-back+.064:run
      d.block(0,.001,z-depth*.5,1.909,top-.021,depth,base)
      d.block(0,top-.022,z-depth*.5+.007,1.952,.023,depth+.026,stone)
      d.panel(0,top-.058,z+.006,1.673,.017,tint(brass,.636),'metal')
      for(const s of sides)d.block(s*.858,top-.031,z-.042,.161,.036,.079,0x403039,'metal')
      if(i===count-1){
        d.block(0,top+.002,back+.511,1.183,.006,.663,0x2c1a23)
        d.block(0,top+.01,back+.511,1.119,.004,.605,0x775141)
        d.block(0,top+.015,back+.511,1.079,.004,.565,0x976c55,'runner')
      }
    }
    // Raised and fielded panels, beveled glass, fan and brass fittings.
    d.block(0,floor+.005,back+.035,1.418,y-floor-.01,.134,lacquer)
    for(const s of sides){
      const x=s*.328
      d.panel(x,floor+.098,back+.116,.558,.699,0x171523)
      d.panel(x,floor+.132,back+.129,.501,.645,lacquer)
      d.panel(x,floor+.196,back+.142,.397,.528,tint(lacquer,.59))
      d.panel(x,floor+.926,back+.122,.527,.867,black)
      d.block(s*.768,floor,back+.098,.123,y-floor,.166,stone)
      d.block(s*.742,floor+.013,back+.183,.027,y-floor-.026,.042,brass,'metal')
    }
    entranceFinish(ctx,d,P,floor)
    fan(d,0,y,back+.172,1.626,.467,id%2===0)
    d.panel(0,floor+.005,back+.211,1.349,.044,brass,'metal')
    ctx.glow(...d.world(0,3.244,11.113),warm,1.306,.211,'porch')
    for(const s of sides) {
      const x=s*.866,X=s*1.026
      const bottom=.137
      // Lamp-lit terra-cotta cheeks and dado are sheltered by the hood.
      d.at(s*.975,0,11.17,-s*Math.PI/2,()=>{
        brick(d,0,.787,0,2.383,2.432,P.bond,.913)
        d.block(0,1.563,.011,2.333,.097,.067,stone)
        d.block(0,1.617,.049,2.29,.021,.047,brass,'metal')
        d.block(0,3.122,.021,2.411,.11,.07,tint(stone,.743))
        for(let j=0;j<3;j++) {
          const u=.739*(j-1)
          d.panel(u,.812,.052,.673,.639,0x281926)
          d.panel(u,.864,.057,.591,.537,lacquer)
          d.panel(u,.911,.063,.496,.459,tint(lacquer,.614))
        }
      })
      const rail=(z,bump=0)=>[x,bottom+.842+(nose-z)*rise/run+bump,z]
      d.rod(rail(nose+.084),rail(stop),.041,brass,'metal',7)
      d.rod(rail(stop),[x,floor+.842,back+.218],.047,brass,'metal',7)
      d.rod([x,floor+.842,back+.218],[x-s*.147,floor+.842,back+.218],.047,brass,'metal',6)
      for(let k=1;k<4;k++){
        const z=stop-.324*k
        d.rod([x,floor-.068,z],[x,floor+.839,z],.039,iron,'metal',4)
      }
      d.rod(rail(nose,-.626),rail(stop,-.626),.035,iron,'metal',4)
      for(let i=0;i<count;i++) {
        const z=nose-i*run-.042
        const t=(i+1)*rise
        d.rod([x,t-.073,z],rail(z),.036,coal,'metal',5)
        d.column(x,t+.183,z,.061,.083,brass,'metal',.037,5)
        d.column(x,t+.557,z,.054,.122,iron,'metal',.029,5)
      }
      // Fluted portico supports and paired stone newels.
      d.block(X,.05,12.396,.186,.889,.262,stone)
      d.column(X,.823,12.396,.116,2.435,stone,'stone',.084,7)
      d.column(X,3.202,12.396,.103,.197,stone,'stone',.188,7)
      d.block(X,3.365,12.396,.355,.132,.405,base)
      const z=13.062
      d.block(x,.001,z,.286,.701,.328,base,'stone',.031)
      d.block(x,.004,z,.317,.116,.352,tint(stone,.771),'stone',.034)
      d.block(x,.674,z,.313,.092,.354,stone,'stone',.043)
      d.column(x,.749,z,.121,.344,iron,'metal',.076,7)
      d.column(x,1.018,z,.132,.079,brass,'metal',.089,7)
      d.rod([x,1.014,z],rail(nose+.084),.044,brass,'metal',5)
      if(s===lampSide) {
        plaque(d,id,x,.213,z+.172,.254)
        gasLamp(ctx,d,x,z,id)
      }else{
        d.column(x,1.077,z,.077,.112,brass,'metal',.034,7)
      }
    }
  })
}

function gasLamp(ctx,d,x,z,id) {
  d.column(x,1.054,z,.082,.742,coal,'metal',.041,8)
  d.column(x,1.642,z,.066,.107,brass,'metal',.077,6)
  d.column(x,1.781,z,.051,.086,iron,'metal',.187,6)
  d.column(x,1.858,z,.134,.314,lamp,'lamp',.171,6)
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3
    d.rod([x+.135*cos(a),1.856,z+.135*sin(a)],[x+.176*cos(a),2.181,z+.176*sin(a)],.016,iron,'metal',4)
  }
  d.column(x,2.165,z,.213,.039,brass,'metal',.212,6)
  d.column(x,2.201,z,.211,.142,coal,'metal',.041,6)
  d.column(x,2.341,z,.043,.086,brass,'metal',.003,6)
  const [X,Y,Z]=d.world(x,2.034,z+.175)
  ctx.glow(X,Y,Z,id%2?0xff9544:warm,2.76,.398,'porch')
  ctx.lights.push({x:X,y:Y,z:Z,color:warm,radius:4.726,strength:.68})
}

function bonnet(d,P,x,y,z,roof) {
  const {style,stone}=P
  const w=2.337
  d.block(x,y-.079,z-.376,w,.147,1.553,stone)
  d.block(x,y-.119,z+.291,w+.089,.064,.259,0x714537)
  d.block(x,y+.029,z+.317,w+.112,.056,.237,brass,'metal')
  if(style===1||style===3) {
    const h=style===1?.547:.392
    const pt=(u,v,t)=>[x+u,y+.081+v,z+t]
    const rim=[pt(-1.173,0,.43),pt(1.173,0,.43),pt(0,h,.43)]
    d.face(rim,style===3?stone:roof)
    for(const s of sides){
      const a=s*1.23
      const side=[pt(0,h,-.72),pt(0,h,.471),pt(a,0,.471),pt(a,0,-.72)]
      d.face(s<0?side.reverse():side,roof,'metal')
      d.rod(pt(0,h,.469),pt(a,0,.469),.067,stone,'stone',5)
      d.rod(pt(0,h*.703,.461),pt(a*.742,.058,.461),.02,brass,'metal',4)
    }
  }else{
    const n=12,h=style===2?.552:.409
    const pt=(j,b)=>[x-1.17*cos(j*Math.PI/n),y+.084+h*sin(j*Math.PI/n),z+b]
    const arc=[]
    for(let j=0;j<=n;j++){
      arc.push(pt(j,.49))
      if(j)d.face([pt(j-1,-.81),pt(j-1,.49),pt(j,.49),pt(j,-.81)],roof,'metal')
    }
    d.face(arc.map(([x,y,z])=>[x,y,z-.013]).reverse(),roof,'metal')
    d.chain(arc,.056,brass,'metal',6)
    if(style===2)fan(d,x,y+.089,z+.511,1.809,.503,false)
  }
}

function upstairs(ctx,d,P) {
  const {id,w,stone,bond,rooms,roof,door,bay}=P
  for(let k=0;k<3;k++) {
    const y=3.979+k*3.075
    const z=k?14.016:13.344
    const front=w-.027
    const out=k===0?11.431:12.523
    d.block(0,y-.014,(out+z)/2,front,3.069,z-out,0x603c38)
    brick(d,0,y,z+.013,front,3.042,bond,k===0?1:.887)
    d.block(0,y-.114,z-.134,w,.203,.617,tint(stone,.743))
    d.block(0,y+.033,z+.127,w-.031,.083,.247,stone)
    for(const s of sides){
      const x=s*(w*.5-.145)
      d.block(x,y+.093,z+.041,.187,2.917,.149,tint(stone,.668))
      d.block(x,y+2.763,z+.107,.278,.196,.337,stone)
    }
    const style=(id+k)%3
    const B=w>7?2.91:2.049
    const doorW=w>7?1.621:1.274
    const center=door*.832
    const t=rooms[1+k*2],room=rooms[2+k*2]
    const light=t===4||t===8||t===10?.646:.879+.237*((id+k)%2)
    glass(d,bay,y+.351,z+.04,B,2.107,t,light,0,1,w>7?3:2,style)
    glass(d,center,y+.414,z+.041,doorW,1.979,room,k===2?.647:1.03,0,1,2,(style+1)%3)
    const balconyFloor=(k<2||id%3===2)&&!(k===0&&id===1)
    if(balconyFloor){
      const span=(id+k)%3===0&&k!==0
      const length=span?w-.711:B+.616
      const key=(id+k)%4
      const x=span?0:bay
      balcony(d,x,y+.239,z+.121,length,.97+(k%2)*.148,key)
      if(id===2&&k===0){
        seat(ctx,d,'neighbour',x,y+.245,z+.668)
        for(const s of sides){
          const u=x+s*1.037
          d.rod([u,y+2.582,z+.209],[u,y+2.582,z+.781],.028,brass,'metal',5)
          pendant(ctx,d,u,y+2.582,z+.746,.842,0xffdbab,1.064)
          cascade(d,x+s*.803,y+1.163,z+.942,.832,id+s)
        }
      }
      if(id===5&&k===0)winterBay(ctx,d,x,y+.239,z+.121)
      if(id===0&&k===0||id===4&&k===1||id===6&&k===0){
        for(let j=0;j<3;j++)cascade(d,x-.831+.361*j,y+1.144,z+1.124,.679+.177*j,id*11+j,k!==0)
      }
      if((id+k)%3!==2)planter(d,id+2*k,x-.219,y+1.059,z+1.116+(k%2)*.148,1.022,.769)
    }
    if((id+k)%3===1)planter(d,id+3,center,y+.397,z+.249,doorW+.123,.748)
    if(k===0&&t!==4&&t!==8&&t!==10)
      ctx.glow(...d.world(bay,y+1.21,z+.273),0xff9447,3.05,.153,'porch')
    for(const [x,width] of [[bay,B],[center,doorW]]) {
      d.block(x,y+2.542,z+.13,width+.23,.187,.394,tint(stone,.792))
      d.block(x,y+2.699,z+.136,width+.439,.068,.436,stone)
      d.block(x,y+2.481,z+.226,.217,.286,.277,stone)
    }
  }
  const top=13.174
  // Worn party walls punctuate the neighbouring runs of ironwork.
  for(const sign of sides){
    const x=(w*.5-.134)*sign
    d.block(x,6.887,14.048,.193,6.411,.263,tint(stone,.83))
    for(const h of [6.918,9.981,12.981]) {
      d.block(x,h,14.116,.227,.176,.338,stone)
      d.block(x,h+.157,14.189,.251,.066,.272,tint(stone,1.123))
    }
  }
  d.block(0,top-.122,13.467,w,.193,1.814,stone)
  d.block(0,top+.058,13.289,w-.04,.167,1.961,roof,'metal')
  if(id===1||id===4||id===6) {
    const X=door*.795
    for(const y of [4.03,7.123,10.221]) {
      const z=y<5?13.404:14.069
      for(const s of sides) {
        const x=X+s*(w>7?1.041:.829)
        d.block(x,y,z,.128,2.93,.138,stone)
        d.block(x,y+.076,z+.048,.154,.233,.19,tint(stone,.762))
      }
      d.block(X,y+2.809,z+.102,w>7?2.263:1.847,.184,.227,stone)
    }
  }
  const steps=6+id%4
  for(let j=0;j<steps;j++){
    const x=w*((j+.5)/steps-.5)
    d.block(x,top-.284,14.152,.231,.191,.319,tint(stone,.713))
  }
  if(id===0||id===3||id===5) {
    bonnet(d,P,bay,top+.216,13.723,roof)
  }else {
    d.block(bay,top+.196,13.998,w*.532,.454,.46,tint(stone,.784))
    d.block(bay,top+.623,14.029,w*.573,.082,.559,stone)
    d.panel(bay,top+.298,14.241,w*.437,.214,0x403239)
  }
}

export function buildHouse(ctx,d,home,stair) {
  const [lacquer,stone,roof,bond,style,rooms]=houses[home.id]
  const P={...home,stair,lacquer,stone,roof,bond,style,rooms,
    door:home.entry-home.center,bay:home.bay-home.center}
  brownstone(ctx,d,P)
  upstairs(ctx,d,P)
}
