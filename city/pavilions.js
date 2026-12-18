import { Draft, BLUE, HALF, sin, cos, tint } from './draft.js'
import { WALK, eachTerminus } from './navigation.js'
import { buildTerminal } from './terminal.js'
import { lamp } from './ornament.js'
import { enamel } from './enamel.js'
import { pane, paneUV } from './glazing.js'

// Facing an end street, the eye meets either a civic portico, an overhead
// goods railway, or the glass roof of a market. The paired stations occupy
// the two rail mouths left out of this table.
const identities=[
  [25,21,26,24,22,27,30,29],
  [31,27,28, 0,21,25,29,20],
  [30,29,20,22,26,31,24,27],
  [28,26,31,24, 0,30,27,25],
]
const typeOf=id=>[20,21,30,31].includes(id)?1:[25,26,27,29].includes(id)?2:0
const slate=0x242f49, plum=0x372337, bronze=0x724435, gold=0xb77a4e, ivory=0xffce81
const wine=0x4a192a, china=0x22394a, copper=0x274246
const night=0x0d1429, soot=0x0c101d, ink=0x100f1f

function archPoints(x,y,z,w,h,n) {
  const p=[]
  for(let i=0;i<=n;i++) {
    const t=i*Math.PI/n
    p.push([x+w*cos(t),y+h*sin(t),z])
  }
  return p
}

function palmette(d,x,y,z,h,col=bronze) {
  for(let j=-3;j<=3;j++) {
    const t=j*.333, k=cos(t)
    const p=(a,b)=>[x+h*(sin(t)*a+k*b),y+h*(k*a-sin(t)*b),z]
    d.face([p(0,0),p(.721,.118),p(1,0),p(.721,-.118)],j%2===0?col:tint(col,.64),'metal')
  }
}

function sconce(d,x,scale,col) {
  const y=3.604
  d.block(x,y-scale*.86,.34,.116,scale*1.73,.542,bronze,'metal',.033)
  d.column(x,y-.398*scale,.526,.141,scale*.792,col,'lamp',.254,7)
  d.column(x,y-.582*scale,.526,.051,scale*.203,bronze,'metal',.182,7)
  d.column(x,y+.378*scale,.526,.274,scale*.118,gold,'metal',.233,7)
  for(let i=0;i<4;i++)d.rod([x+.148*sin(i*HALF),y-scale*.397,.526+.148*cos(i*HALF)],
    [x+.262*sin(i*HALF),y+scale*.396,.526+.262*cos(i*HALF)],.022,night,'metal',4)
}

// At street distances the instance batch supplies the raised door leaves
// and the cast fanlight. Beyond that range the rear reveal must still
// read as a pair of doors. Cut the old flat light into contiguous panes
// at its original depth so no two layers can fight at the far junction.
function civicScreen(d,x,bay,light){
  const z=-.223
  const lit=bay===0?0xffdc95:Math.abs(bay)===1?0xe8ab72:0xc07851
  d.panel(x,.931,z,3.184,.442,night,'stone')
  d.panel(x,1.373,z,.397,2.397,soot,'stone')
  for(const s of [-1,1]){
    pane(d,s<0?1:6,x+s*.687,1.373,z,.977,2.397,lit)
    d.panel(x+s*1.27,1.373,z,.189,2.397,soot,'stone')
    d.panel(x+s*1.47825,1.373,z,.2275,2.397,light,'lamp')
  }
  d.panel(x,3.77,z,3.184,.384,night,'stone')
  pane(d,0,x,4.154,z,3.184,1.413,tint(light,.795))
  d.panel(x,5.567,z,3.184,.203,bronze,'stone')
}

// High banking halls and sorting offices at the end of the formal streets.
function civic(d,name,light,tone,height) {
  const o=7.9
  d.block(0,0,-9.634,22,height,18.781,tone,'stone')
  d.block(0,height,-9.634,22.271,.48,18.937,slate,'stone')
  d.block(0,o,-.347,22.12,.469,1.573,night,'stone')
  d.block(0,6.371,-.216,20.511,1.599,1.069,night,'stone')
  d.panel(0,7.611,.338,15.468,.091,gold,'stone')
  enamel(d,name,0,6.433,.339,11.631,1.183,0xffcf86)
  for(let j=-2;j<=2;j++) {
    const x=j*3.983
    civicScreen(d,x,j,light)
    d.panel(x,8.65,-.223,3.319,height-9.203,soot,'stone')
    for(let k=-1;k<=1;k++) {
      const lit=(j*11+k*13+name*7)%5
      pane(d,0,x+k*.958,8.919,-.19,.787,height-9.686,lit===0?0x75626d:tint(light,1.04+.291*((k+1+j)%2)))
    }
  }
  for(const side of [-1,1]) {
    d.block(side*9.944,0,-.621,1.974,height+.704,1.493,slate,'stone')
    d.panel(side*9.944,2.631,.141,.354,height-2.45,bronze,'stone')
    d.panel(side*9.944,10.342,.159,.159,height-10,light,'lamp')
  }
  d.block(0,height+.444,-5.924,17.577,1.272,11.683,tone,'stone')
  d.block(0,height+1.716,-6.004,13.357,.984,11.261,slate,'stone')
  for(let j=-3;j<=3;j++)d.panel(j*1.719,height+1.913,-.356,1.438,.516,j===1?0x493440:light,'lamp')
}
function civicDetail(d) {
  for(const [k,w] of [[0,19.73],[1,19.2],[2,18.92]]) {
    d.block(0,k*.146,.231-k*.179,w,.146,.852,slate,'stone',.031)
    d.panel(0,k*.146+.111,.664-k*.179,w-.124,.026,bronze,'metal')
  }
  for(let j=-2;j<=2;j++) {
    const x=j*3.983
    d.panel(x,.451,-.173,3.303,.701,plum,'stone')
    for(const s of [-1,1]) {
      const u=x+s*.687
      d.panel(u,.562,-.135,1.283,3.523,soot,'metal')
      pane(d,s<0?1:6,u,1.373,-.117,.977,2.397,j===0?0xffdc95:Math.abs(j)===1?0xe8ab72:0xc07851)
      for(const a of [-1,1])d.panel(u+a*.381,1.359,-.097,.043,2.443,bronze,'metal')
      d.panel(u,.686,-.111,1.079,.548,bronze,'metal')
      d.block(x+.211*s,1.454,-.015,.049,.806,.162,gold,'metal')
    }
    d.panel(x,3.966,-.096,3.03,.193,bronze,'metal')
    d.panel(x,4.154,-.087,2.942,1.413,0x733e31,'lamp')
    palmette(d,x,4.169,-.066,1.333,0xd79c54)
    d.block(x,5.811,-.074,3.994,.216,.352,bronze,'metal')
  }
  for(let i=0;i<6;i++) {
    const x=(i-2.5)*3.983
    d.block(x,0,.042,.927,6.596,.898,slate,'stone',.112)
    d.block(x,.077,.039,1.221,.599,1.074,night,'stone',.116)
    d.block(x,.68,.036,1.147,.115,1.056,bronze,'metal',.105)
    d.block(x,5.807,.042,1.179,.402,1.158,slate,'stone',.063)
    d.block(x,6.21,.044,1.263,.181,1.187,bronze,'metal',.079)
    for(let k=-1;k<=1;k++) d.panel(x+.177*k,.913,.511,.071,4.783,0x41445a,'metal')
  }
  for(const h of [6.368,7.857]) d.block(0,h,.195,20.708,.112,.759,bronze,'metal',.044)
  for(const s of [-1,1]) {
    sconce(d,s*5.971,1.63,ivory)
    for(let j=0;j<3;j++)d.panel(s*(7.697+j*.311),6.755+j*.283,.352,2.509-j*.622,.066,gold,'metal')
  }
}

// The freight yards are set behind a tall wrought grille. The sawtooth
// roof and row of amber offices carry on behind it, visible over the truss.
function works(d,name,light,tone,height) {
  const arch=archPoints(0,1.677,.118,8.366,4.849,14)
  const y=height*.672
  // At a corner the two perpendicular halls meet on the diagonal.
  // Mitre just the street end, leaving the full bearing at the rear.
  const lintel=(base,z,w,h,depth,c,rebate)=>{
    const a=w*.5,t=z+depth*.5,q=z-depth*.5,cut=a+t-10.793+rebate
    d.solid(0,base,0,[[-a,q],[a,q],[a,t-cut],[a-cut,t],[-a+cut,t],[-a,t-cut]],h,c,'stone')
  }
  d.block(0,0,-17.14,22,y,7.261,tone,'stone')
  lintel(6.633,-6.547,22,2.714,13.546,tone,.084)
  // Preserve the back bearing and stop the freight lintel just inside the
  // enamel backing plate. The old front edge cut every name in two.
  lintel(7.801,-6.489,22.19,.129,13.647,night,.042)
  lintel(9.109,-6.416,22.26,.167,13.844,slate,0)
  d.block(0,9.381,-5.851,20.343,y-9.266,7.113,ink,'stone')
  for(let k=-5;k<=5;k++) {
    pane(d,2,k*1.802,9.626,-2.274,1.606,y-9.78,k===2||k===-3?0x654a53:tint(light,1.15+.22*(k%3)))
    pane(d,2,k*1.802,1.841,-13.472,1.209,3.967,k%4===2?0x674353:tint(light,.874+.137*(k%3)))
  }
  for(let k=-2;k<=2;k++) {
    const x=k*4.09
    d.face([[x-2.045,y,-2.303],[x+2.045,y,-2.303],[x+2.045,y+1.917,-2.303]],tone,'stone')
    d.face([[x-2.045,y,-2.303],[x+2.045,y+1.917,-2.303],[x+2.045,y+1.917,-13.75],[x-2.045,y,-13.75]],slate,'stone')
    d.face([[x+2.045,y,-2.303],[x+2.045,y,-13.75],[x+2.045,y+1.917,-13.75],[x+2.045,y+1.917,-2.303]],light,'lamp')
  }
  for(const s of [-1,1]) {
    d.block(9.635*s,0,-6.494,2.721,7.713,13.436,slate,'stone')
    d.panel(9.526*s,1.184,.242,2.1,4.877,ink,'stone')
    pane(d,2,9.526*s,1.623,.26,1.629,4.124,tint(light,1.55))
    d.block(s*6.182,0,-12.083,3.184,3.491,2.272,soot,'stone')
  }
  for(let i=0;i<arch.length-1;i++) {
    const a=arch[i],b=arch[i+1],cut=v=>[v[0],6.869,.118]
    d.face([b,a,cut(a),cut(b)],tone,'stone')
  }
  d.block(0,6.796,.169,10.93,1.842,.412,wine,'stone')
  enamel(d,name,0,6.948,.394,9.537,1.506,ivory)
  d.block(0,.024,-.268,16.703,.546,.761,slate,'stone')
  // A second, low-cost plane of ironwork inside the goods arch remains
  // after the outer lattice and its diagonal braces leave the near batch.
  for(let j=-5;j<=5;j++){
    const x=j*1.356
    const h=1.677+4.849*Math.sqrt(1-(x/8.366)**2)
    d.panel(x,.554,-.216,.101,h-.609,night,'metal')
  }
  d.panel(0,2.695,-.318,16.181,.104,night,'metal')
  d.panel(0,3.061,-.318,15.868,.089,night,'metal')
}
function worksDetail(d) {
  for(const [size,col] of [[.234,night],[.083,bronze]]) {
    d.chain(archPoints(0,1.677,size===.234?.106:.327,8.366,4.849,26),size,col,'metal',5)
  }
  for(let j=-23;j<=23;j++) {
    const x=j*.339
    const h=1.677+4.849*Math.sqrt(1-(x/8.366)**2)
    d.block(x,.339,-.08,j%4===0?.116:.056,h-.29,.119,night,'metal')
  }
  for(let j=-7;j<=7;j++) {
    const x=j*1.052
    for(const s of [-1,1]) {
      d.rod([x-.526,s<0?.683:2.673,-.029],[x+.526,s<0?2.673:.683,-.029],.041,bronze,'metal',4)
    }
  }
  for(const h of [.567,2.676,3.043])d.block(0,h,-.047,16.467,.127,.223,night,'metal')
  for(const y of [6.731,8.631])d.block(0,y,.272,11.244,.117,.418,bronze,'metal')
  for(const s of [-1,1]) {
    const x=s*9.535
    d.block(x,.097,.231,2.714,.686,.584,night,'metal',.056)
    for(let j=-1;j<=1;j++)d.panel(x+j*.431,1.508,.274,.056,4.25,night,'metal')
    for(const y of [2.293,3.019,4.366,5.209])d.panel(x,y,.281,1.72,.068,night,'metal')
    for(let j=0;j<4;j++) {
      const a=s*(5.919+j*1.121),b=a+s*1.114
      d.rod([a,6.788,.282],[b,8.799,.282],.064,bronze,'metal',4)
      d.rod([b,6.788,.282],[a,8.799,.282],.062,night,'metal',4)
    }
    d.block(8.162*s,0,.162,.452,3.538,.857,slate,'stone',.05)
    sconce(d,s*8.162,1.281,0xff9c55)
    for(let j=0;j<3;j++) {
      const w=1.637-.11*j,h=1.187
      const u=s*(1.866+j*1.576),z=-3.757-j*1.419
      const height=j===1?h*2.035:h
      d.block(u,0,z,w,height,1.186,0x533027,'stone')
      for(const t of [-1,1]) {
        d.panel(u+t*(w*.5-.18),0,z+.6,.082,height,ink,'metal')
        d.rod([u-t*w/2,.143,z+.615],[u+t*w/2,height*.891,z+.615],.056,bronze,'metal',4)
      }
    }
  }
}


// An iron and glass winter garden. Beyond its gates, the planting reads
// against the panes. A narrow clerestory runs the length of the glazed roof.
function market(d,name,light,tone,height,lettering=name) {
  const opal=name===26||name===25
  const head=8.981
  d.block(0,0,-9.852,22.139,head,16.441,tone,'stone')
  d.block(0,0,-2.113,21.944,.644,4.213,night,'stone')
  d.block(0,6.822,-1.143,22.138,1.984,2.832,tone,'stone')
  d.block(0,6.742,-1.204,22.193,.099,3.047,bronze,'stone')
  d.block(0,8.782,-1.088,22.265,.144,3.017,bronze,'stone')
  d.panel(0,6.966,.289,14.472,1.637,night,'stone')
  if(lettering!==null)enamel(d,lettering,0,7.024,.313,12.218,1.502,opal?0x9cedcf:ivory)
  const r=height*.338
  const front=archPoints(0,head,-.186,10.933,r,14)
  const back=v=>[v[0],v[1],-18.058]
  d.face(front,opal?0x74a6ab:0xcc9468,'pane',front.map(([x,y])=>paneUV(4,.5+x/21.866,(y-head)/r)))
  d.face(front.map(back).reverse(),tone,'stone')
  for(let i=0;i<14;i++) {
    const a=front[i],b=front[i+1]
    d.face([b,a,back(a),back(b)],i%2?slate:copper,'stone')
  }
  d.block(0,head+r-.061,-8.877,2.641,.667,17.631,tone,'stone',.037)
  d.block(0,head+r+.624,-8.877,2.781,.129,17.741,bronze,'stone',.031)
  for(let j=-2;j<=2;j++) {
    const c=opal&&j!==0?0x89b8b9:j===2?0xb1694e:tint(light,1.496)
    pane(d,3,j*4.117,.323,-1.601,3.884,6.677,c)
    // The rear glazing has its own central mullion. Keep the three
    // smaller divisions clear of the heavy foreground gate posts.
    d.panel(j*4.117,.633,-.198,.082,6.114,night,'metal')
  }
  for(const y of [.806,4.381,5.968])d.panel(0,y,-.326,20.417,.067,bronze,'metal')
  for(const s of [-1,1]) {
    d.block(s*10.448,0,-.544,1.081,10.064,1.505,slate,'stone',.073)
    d.panel(s*10.448,1.117,.224,.389,8.543,bronze,'stone')
  }
}

// Curved leaves and separate leaflets make the silhouette of each palm
// legible against the glazed roof. The end of each stem meets its crown.
function leaves(d,x,y,z,side,h) {
  for(let j=-5;j<=5;j++) {
    const a=j*.328+.109*sin(side*3.412)
    const k=(.787+.163*sin(j*35.417+side))*h
    const col=[0x111e29,0x152d35,0x0a1723][Math.abs(j)%3]
    const p=(t,b)=>[x+k*(t*sin(a)+b*cos(a)),y+k*(t*cos(a)-b*sin(a)-t*t*.581),z+j*.002]
    for(let i=0;i<4;i++) {
      const t=i*.25,u=t+.25
      const w=t=>.052*sin(Math.PI*t)+.009
      d.face([p(t,w(t)),p(u,w(u)),p(u,-w(u)),p(t,-w(t))],col,'metal')
      const b=i%2?1:-1
      const blade=[p(t+.092,0),p(t+.268,b*.118),p(t+.206,0)]
      if(b<0)blade.reverse()
      d.face(blade,col,'metal')
    }
  }
}

function marketDetail(d) {
  for(let j=-5;j<=5;j++) {
    const x=j*2.0585
    const main=Math.abs(j)%2===1
    const w=main?.233:.079
    d.block(x,.589,.044,w,6.202,.246,night,'metal')
    if(!main)continue
    d.block(x,0,.052,.434,.857,.466,copper,'metal',.048)
    d.block(x,6.268,.039,.478,.438,.511,copper,'metal',.028)
    d.panel(x,.791,.177,.066,5.554,gold,'metal')
  }
  for(const y of [.792,4.373,5.953])d.block(0,y,.046,20.688,.083,.256,bronze,'metal')
  for(let j=-2;j<=2;j++) {
    const x=j*4.117
    d.chain(archPoints(x,4.437,.181,1.985,2.138,12),.071,night,'metal',5)
    for(let k=-2;k<=2;k++) {
      const a=k*.53
      d.rod([x,4.428,.198],[x+1.979*sin(a),4.426+2.124*cos(a),.198],.029,bronze,'metal',4)
    }
    if(j!==0) {
      const u=x-.294*cos(2.186*j),v=u+.252*sin(j*3.791)
      const h=3.169+.785*sin(j*1.761)
      d.rod([u,.901,-.781],[v,h,-.767],.106,soot,'metal',6,.062,true)
      d.rod([u,.912,-.717],[u+.335,1.862,-.461],.069,soot,'metal',5,.034,true)
      d.block(u,.527,-.847,1.04,.531,.899,plum,'stone',.141)
      d.block(u,1.056,-.847,1.202,.136,.993,bronze,'metal',.143)
      leaves(d,v,h,-.767,j,1.987)
      leaves(d,u+.335,1.862,-.461,-j,1.31)
      leaves(d,u,1.147,-.368,j,1.159)
    }
  }
  for(const s of [-1,1]) {
    d.block(s*.963,.61,.089,1.896,3.784,.176,copper,'metal')
    pane(d,s>0?1:6,s*.963,1.241,.187,1.609,2.881,0xf4b077)
    for(let j=0;j<4;j++)d.panel(s*(.417+j*.361),1.207,.196,.047,2.981,bronze,'metal')
    d.block(s*.158,1.467,.236,.051,1.094,.098,gold,'metal')
    sconce(d,s*2.058,1.216,ivory)
  }
  for(let j=-10;j<=10;j++) {
    const x=j*.972
    const upper=8.976+5.394*Math.sqrt(1-(x/10.933)**2)
    d.panel(x,8.893,-.079,j%3===0?.143:.066,upper-8.893,night,'metal')
  }
  for(const [x,y] of [[.689,11.419],[.359,13.212]]) {
    d.panel(0,y,-.092,x*25,.088,night,'metal')
  }
  for(let i=-3;i<=3;i++) {
    const a=i*.411
    d.rod([0,8.848,.016],[10.716*sin(a),8.953+5.402*cos(a),.016],.066,bronze,'metal',4)
  }
}


// Three buildings which end a road on one side also face the water on
// the other. Continue the same bays round to the quay. Their first storey
// is largely hidden behind the lower River Line colonnade.
function unionQuay(d,h){
  d.block(0,5.258,.239,22.137,.487,.794,night,'stone')
  d.block(0,h-.66,.187,22.089,.682,.653,slate,'stone')
  for(let i=-4;i<=4;i++) {
    const x=i*2.184
    const heat=[0xc97a53,0x4c3546,0xe69452,0x563444,0xfdb465][(i+5)%5]
    d.panel(x,5.677,.061,1.954,h-6.33,soot,'stone')
    for(const s of [-1,1]){
      const u=x+s*.427
      pane(d,0,u,6.037,.086,.729,4.482,tint(heat,.923+.153*s))
      pane(d,0,u,12.932,.088,.729,h-14.311,tint(heat,.694-.156*s))
    }
    d.block(x,10.623,.225,2.163,2.146,.468,i%2===0?ink:slate,'stone')
    for(const side of [-1,1])d.panel(x+side*.669,10.834,.465,.116,1.597,bronze,'metal')
    d.block(x-1.024,5.703,.213,.176,h-6.217,.568,slate,'stone')
    d.panel(x-1.031,5.991,.507,.05,h-6.465,bronze,'metal')
    palmette(d,x,h-1.271,.138,.466)
  }
  for(const side of [-1,1]){
    const x=side*10.216
    d.block(x,5.321,.294,1.56,h-4.171,.822,china,'stone',.13)
    d.block(x,5.398,.628,.837,h-3.711,.327,slate,'stone',.06)
    d.block(x,6.124,.755,.487,h-4.126,.214,ink,'stone')
    d.panel(x,6.337,.867,.191,h-4.61,0xc78550,'lamp')
    d.block(x,h+1.831,.551,.694,.352,.851,bronze,'metal',.156)
  }
  for(const y of [5.595,10.566,12.831,h-.753]){
    d.block(0,y,.593,20.971,.138,.314,china,'stone')
    d.panel(0,y+.068,.756,20.98,.05,gold,'metal')
  }
  d.block(0,10.618,.707,8.337,2.198,.362,night,'stone',.076)
  d.panel(0,10.831,.896,7.986,1.837,plum,'stone')
  enamel(d,'UNION',0,10.947,.911,6.172,1.458,0xffc783)
}
function arcadedQuay(d,works,height){
  const h=works?height*.672:8.981
  const light=works?0xde7850:0x5fafa8
  for(let k=-4;k<=4;k++){
    const x=k*2.239
    d.panel(x,4.384,.064,2.214,h-4.486,ink,'stone')
    pane(d,works?2:5,x,4.643,.086,1.816,h-5.281,k===1||k===-3?0x624456:tint(light,.784+.152*(k%3)))
    d.block(x-1.07,4.228,.14,.164,h-4.362,.373,copper,'stone')
    if(works)d.panel(x,9.157,.347,2.242,.259,ink,'stone')
  }
  d.block(0,h-.449,.181,22.144,.406,.737,slate,'stone')
  d.block(0,h-.149,.438,22.217,.146,.481,copper,'metal')
  for(const s of [-1,1]){
    d.block(s*10.634,4.138,.233,.819,h-3.506,.638,china,'stone')
    d.panel(s*10.634,4.829,.563,.226,h-4.581,bronze,'metal')
  }
  if(works)return
  // The glass market has a barrel vault.
  const r=height*.338
  const arch=archPoints(0,h,.064,10.919,r-.018,14)
  d.face(arch,0xcd825b,'pane',arch.map(([x,y])=>paneUV(4,.5+x/21.866,(y-h)/r)))
  for(let i=0;i<14;i++) {
    const a=arch[i],b=arch[i+1]
    d.rod([a[0],a[1],.127],[b[0],b[1],.127],.129,china,'metal',5)
    if(i>0&&i%2===1)d.rod([0,h,.107],[a[0],a[1],.107],.084,slate,'metal',5)
  }
  d.block(0,h-.038,.211,22.134,.146,.496,bronze,'metal')
  d.block(0,h-.588,.378,7.1,1.896,.481,china,'stone',.123)
  d.panel(0,h-.433,.629,6.781,1.583,night,'stone')
  enamel(d,'MARKET',0,h-.332,.649,5.73,1.337,0xf3b971)
}

export function streetEnds(ctx,repeat) {
  const d=new Draft(ctx.materials,'Beyond the ring • public elevations')
  const quays=ctx.rivergate?new Draft(ctx.materials,'Queen Street • river elevations'):null
  const sites=[[],[],[]]
  const halls=[civic,works,market], details=[civicDetail,worksDetail,marketDetail]
  const colors=[0xcd8049,0xffbc71,0xc87341,0xa35d42,0xe09953,0x915149]
  const tones=[0x1a243c,china,plum,slate,copper,BLUE]
  eachTerminus((x,z,angle,i,k)=>{
    if(ctx.art&&i===0&&k===4)return
    if(ctx.art&&i===2&&k===5){buildTerminal(ctx);return}
    const id=identities[i][k],type=typeOf(id)
    const height=type===2?16.64:16.78+(5*i+7*k)%7
    const color=colors[(3*i+5*k)%6],tone=tones[(5*i+7*k)%6]
    const u=x-3.793*sin(angle),v=z-3.793*cos(angle)
    sites[type].push([u,v,angle])
    if(quays&&i===1&&z>0) {
      const rear=u+[19.0245,20.7705,18.0725][type]
      quays.at(rear,WALK,v,HALF,()=>{
        if(type===0)unionQuay(quays,height)
        else arcadedQuay(quays,type===1,height)
      })
    }
    d.at(u,WALK,v,angle,()=>{
      // The northern Palm Court has its own fascia. Riverside's
      // citrus hall opposite Fleurs keeps the same green glass.
      const lettering=ctx.art&&i===2&&k===4?null:i===0&&k===2?'THE ORANGERY':id
      halls[type](d,id,color,tone,height,lettering)
      const dx=[5.971,8.162,2.058][type]
      for(const s of [-1,1])lamp(ctx,...d.world(s*dx,3.609,.847),type===1?0xff8f4e:0xffb65a,3.246,.513,6.304,1.44)
    })
    ctx.nav.air(x-13*sin(angle),0,z-13*cos(angle),i%2?21.5:22.6,height+3.67,i%2?22.6:21.5)
  })
  if(quays){
    const fronts=quays.finish(ctx.scene)
    fronts.userData.river=true
    ctx.updates.push(()=>{
      fronts.visible=ctx.camera.position.x>143&&ctx.camera.position.z>-118
    })
  }
  const outside=d.finish(ctx.scene)
  ctx.reflectionLimits.push({mesh:outside,border:94})
  for(let i=0;i<sites.length;i++)repeat(ctx,['Civic halls','Night depots','The glass market'][i],details[i],sites[i],97,WALK)
}
