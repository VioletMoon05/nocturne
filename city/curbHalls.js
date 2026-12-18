import { HALF, tint } from './draft.js'

const ink=0x101929,iron=0x2a3b49,leaf=0x236060,rubine=0x79233f
const maple=0x955436,walnut=0x522d28,bronze=0xb37b55,honey=0xf9b26e
const cream=0xf8daa5
const pair=[-1,1]

export function cabStand(kit){
  const {d,card,block,wire,light,seat,stop,foil}=kit
  d.at(-.409,0,-.012,0,()=>seat(2.159))
  for(const x of [-1.467,.744,1.578]){
    block(x,0,-.282,.171,.163,.197,ink,.027)
    block(x,.156,-.282,.097,2.266,.106,leaf,.014)
    wire([x,.247,-.222],[x,2.202,-.222],.018,bronze)
    d.chain([[x,1.718,-.244],[x,2.112,-.024],[x,2.321,.214],[x,2.465,.522]],.032,bronze,'metal',6)
    stop(x,0,-.283,.165,2.418,.192)
    stop(x,1.864,-.074,.078,.419,.371)
  }
  for(const h of [.203,.997,1.253,1.788,2.256])block(-.361,h,-.305,2.215,.037,.054,iron)
  for(let i=0;i<3;i++){
    const x=-1.111+i*.742
    card(15,x,1.025,-.308,.734,.771,.644)
    wire([x-.377,.936,-.322],[x-.377,2.37,-.322],.021,leaf)
  }
  stop(-.361,.849,-.313,2.237,1.457,.077)
  block(1.158,.424,-.255,.814,1.883,.132,leaf,.046)
  stop(1.154,.412,-.257,.822,1.893,.154)
  for(const s of pair)d.at(1.156,0,-.255,s===1?0:Math.PI,()=>{
    card(1,0,.479,.071,.724,1.183,1.949)
    card(s===1?0:20,0,1.723,.071,.735,.489,s===1?1.967:1.329)
    block(0,1.685,.078,.742,.027,.053,bronze)
  })
  // The copper half-barrel is scalloped at the gutter. It projects clear
  // of the bench without a second column in the path of umbrellas.
  const arc=t=>{
    const z=-.412+1.679*t
    return [2.453+.283*Math.sin(t*Math.PI)-.049*t,z,1.86-.17*(2*t-1)**6]
  }
  for(let j=0;j<10;j++){
    const [y,z,w]=arc(j*.1),[q,b,v]=arc((j+1)*.1)
    d.face([[-w,y,z],[-v,q,b],[v,q,b],[w,y,z]],j%2?0x254749:leaf,'metal')
    d.face([[-w,y-.091,z],[w,y-.091,z],[v,q-.091,b],[-v,q-.091,b]],walnut,'metal')
    for(const s of pair){
      const cap=[[s*w,y,z],[s*v,q,b],[s*v,q-.091,b],[s*w,y-.091,z]]
      d.face(s===1?cap:cap.reverse(),bronze,'metal')
      wire([s*w,y-.087,z],[s*v,q-.087,b],.022,honey,5)
    }
    for(let k=-2;k<=2;k++)wire([k*.732,y-.103,z],[k*.732,q-.103,b],.021,bronze,4)
  }
  for(const z of [-.406,1.26]){
    const h=z<0?2.348:2.292
    block(0,h,z,3.412,.118,.061,leaf,.024)
    wire([-1.699,h+.02,z],[1.699,h+.02,z],.021,bronze)
  }
  block(0,2.523,.474,2.76,.076,.246,bronze,.039)
  foil(19,[[-1.311,2.514,.351],[1.311,2.514,.351],[1.311,2.514,.587],[-1.311,2.514,.587]],tint(cream,2.748))
  stop(0,2.244,.434,3.718,.505,1.694)
  // Both faces of the roof beacon remain readable down the avenue.
  for(const x of [-1.02,.059])block(x,2.635,.439,.179,.15,.186,bronze,.017)
  block(-.48,2.687,.441,1.34,.492,.137,iron,.029)
  block(-.48,3.168,.441,1.459,.048,.211,bronze,.023)
  for(const s of pair)d.at(-.48,0,.441,s===1?0:Math.PI,()=>card(0,0,2.724,.074,1.256,.414,1.614))
  stop(-.48,2.679,.44,1.44,.541,.211)
  light(-.364,2.311,.485,0xffbf76,5.788,1.144,3.023)
  light(1.174,1.857,-.451,0xffae6c,3.837,.569,1.566)
}

// Inclined boxes leave a finger of space between covers and partition.
function bin(kit,n,x,y,z,w){
  const {d,card,wire,block,foil}=kit
  const h=.336
  const w2=w*.5
  block(x,y,z,w,.062,.494,maple,.018)
  for(const s of pair){
    block(x+s*(w2-.015),y,z,.03,.203,.491,walnut)
    block(x,y+.043,z+s*.228,w+.012,.118,.033,bronze)
  }
  for(let j=0;j<5;j++){
    const b=z+.201-j*.069,u=h+.028*j,y2=y+u
    const tone=[0x2f6258,0x8a4534,0x493939,0x1c3b57,0x602938][j]
    const base=x-w2+.033,far=x+w2-.033
    block(x,y+.064,b-.053,w-.073,u-.061,.016,tone)
    if(j===0||j===4){
      foil(n,[[base,y+.093,b],[far,y+.093,b],[far,y2,b-.038],[base,y2,b-.038]],tint(0xffffff,j===0?1.68:.873))
    }
    wire([base,y2,b-.038],[far,y2,b-.038],.006,j%2?cream:bronze,4)
  }
  d.at(x,0,z,Math.PI,()=>card(9,0,y+.122,.192,w*.967,w*.622,.808))
}
function legs({block,stop,wire},w,h){
  for(const s of pair){
    const x=s*(w*.5-.139)
    for(const k of pair){
      block(x,0,k*.261,.129,.049,.132,iron,.021)
      wire([x,.034,k*.261],[x,h,-k*.191],.033,walnut)
    }
    wire([x,h-.071,-.293],[x,h-.071,.293],.036,bronze)
  }
  wire([-w*.469,h*.5,0],[w*.469,h*.5,0],.03,iron)
  block(0,h-.1,0,w+.051,.107,.638,walnut,.044)
  block(0,h-.016,0,w+.064,.029,.661,bronze,.035)
  stop(0,0,0,w+.05,h+.02,.648)
}
function books({block,wire},x,y,order){
  block(x,y,0,.691,.059,.54,walnut)
  for(const s of pair)block(x+s*.334,y,0,.021,.211,.536,maple)
  const cloth=[0x653e39,0x2e4456,0x477161,0x9b612a,0x623132]
  for(let j=0;j<9;j++){
    const i=(10+order*j)%5,u=x-.267+.066*j
    const w=.059-(i%3)*.003,h=.228+.031*i
    const c=cloth[i]
    block(u,y+.06,.043,w,h,.258,c)
    block(u,y+h+.056,.037,w-.013,.006,.236,cream)
    for(const k of [1,2,5])wire([u-w*.428,y+h+.044-k*.022,.174],[u+w*.428,y+h+.044-k*.022,.174],.0044,bronze,4)
  }
  block(x,y+.059,-.177,.636,.208,.129,walnut)
  for(const s of pair)wire([x-.345,y+.143,s*.225],[x+.345,y+.143,s*.225],.013,bronze)
}
export function bookStall(kit){
  const {block,stop,card,fern,wire}=kit
  legs(kit,1.504,.742)
  for(const s of pair){
    books(kit,s*.354,.751,s)
    wire([s*.601,.689,-.291],[s*.601,1.293,-.292],.027,bronze)
  }
  block(0,1.248,-.276,1.356,.067,.091,iron,.029)
  block(0,.231,-.201,1.218,.359,.063,maple,.024)
  card(18,0,.261,-.164,1.168,.308,1.039)
  kit.d.at(0,0,-.241,Math.PI,()=>card(18,0,.253,0,1.152,.313,.813))
  stop(0,.716,-.021,1.422,.591,.613)
  fern(-1.301,.02,false,1.309)
}
export function recordShop(kit){
  const {d,block,wire,card,foil,stop,light}=kit
  legs(kit,1.812,.846)
  for(let j=0;j<3;j++)bin(kit,[8,9,10][j],(j-1)*.556,.861,.021,.533)
  stop(0,.843,0,1.743,.437,.557)
  block(0,.281,-.163,1.41,.446,.121,walnut,.025)
  card(15,0,.307,-.092,1.33,.385,1.22)
  for(const s of pair){
    const x=s*.824
    wire([x,.044,-.247],[x,2.241,-.247],.043,iron,6)
    wire([x,1.658,-.247],[x,2.136,.35],.021,bronze)
    stop(x,1.268,-.217,.088,.912,.176)
  }
  block(0,1.326,-.253,1.613,.727,.071,walnut,.027)
  for(const s of pair)d.at(0,1.367,-.254,s===1?0:Math.PI,()=>{
    card(11,0,0,.042,1.513,.621,2.371)
    wire([-.781,.652,.049],[.781,.652,.049],.018,bronze)
  })
  stop(0,1.304,-.244,1.644,.765,.11)
  // The small scalloped brow follows the shop's lit red soffit.
  block(0,2.072,.012,2.049,.115,.806,rubine,.106)
  block(0,2.171,.012,1.948,.049,.731,bronze,.106)
  block(0,2.21,.012,1.872,.072,.663,rubine,.109)
  foil(19,[[-.814,2.067,.071],[.814,2.067,.071],[.814,2.067,.297],[-.814,2.067,.297]],tint(honey,2.819))
  stop(0,2.051,.046,2.064,.261,.799)
  const x=.777
  wire([x,2.258,0],[x,2.618,0],.04,bronze,6)
  d.rod([x-.042,2.584,0],[x+.042,2.584,0],.36,bronze,'metal',18,.36,true)
  for(const s of pair)d.at(x+s*.046,0,0,s*HALF,()=>{
    foil(9,[[-.373,2.236,0],[.373,2.236,0],[.373,2.931,0],[-.373,2.931,0]],tint(0xffffff,1.48),.0325)
  })
  stop(x,2.213,0,.153,.731,.741)
  // Angled end louvers and a brass run-out groove catch the cross street.
  for(const s of pair)d.at(.898*s,0,-.025,s*HALF,()=>{
    block(0,1.097,0,.517,.84,.04,rubine,.014)
    card(s===1?10:8,0,1.193,.026,.482,.556,1.839)
    for(const y of [1.124,1.809,1.89])block(0,y,.032,.536,.023,.051,bronze)
    for(const u of pair)wire([u*.258,1.036,.018],[u*.258,2.135,.018],.022,bronze)
    block(0,1.956,.001,.558,.097,.183,bronze,.024)
    foil(19,[[-.246,1.989,.096],[.246,1.989,.096],[.246,2.02,.096],[-.246,2.02,.096]],tint(honey,2.619))
    stop(0,1.016,.019,.555,1.045,.125)
  })
  for(const s of pair){
    for(let k=0;k<18;k++){
      const edge=(j,r)=>[x+s*.051,2.584+r*Math.cos(j*Math.PI/9),r*Math.sin(j*Math.PI/9)]
      foil(19,[edge(k,.336),edge(k+1,.336),edge(k+1,.356),edge(k,.356)],tint(cream,1.704))
    }
  }
  light(-.09,1.939,.177,0xffba79,4.61,.893,2.271)
  light(.973,1.845,.029,0xffb365,3.016,.488,1.596)
}

// Narrow cast standards leave the radio window visible behind the cut-out
// speaker grille. The status plate is a fixed enamel sign, lit from within.
export function relay({d,block,posts,wire,card,stop,light}){
  block(0,0,0,.966,.114,.588,ink,.083)
  block(0,.107,0,.87,.077,.527,bronze,.061)
  block(0,.183,0,.796,.951,.416,rubine,.064)
  block(0,1.117,0,.907,.075,.52,bronze,.06)
  block(0,1.189,0,.731,.726,.338,iron,.037)
  for(const s of pair)d.at(0,0,0,s===1?0:Math.PI,()=>{
    card(15,0,.242,.212,.581,.805,1.409)
    card(16,0,1.263,.179,.639,.579,2.618)
    for(const u of [-.325,.325]){
      wire([u,.22,.213],[u,1.063,.213],.022,bronze)
      d.rod([u,1.022,.183],[u,1.022,.251],.037,bronze,'metal',8,.037,true)
    }
  })
  posts(0,1.91,0,.178,.307,ink,.084,10)
  for(let j=0;j<5;j++)posts(0,1.912+.064*j,0,.204-j*.031,.025,bronze,.217-j*.031,12)
  posts(0,2.221,0,.02,.328,bronze,.014)
  d.ball(0,2.571,0,.052,.064,.052,honey,'metal',7)
  stop(0,0,0,.869,1.19,.513)
  stop(0,1.192,0,.749,.724,.35)
  stop(0,1.905,0,.299,.673,.31,true)
  light(0,1.474,-.262,0xee8662,3.394,.614)
}
export function flowers(kit){
  const {d,posts,card,wire,fern,stop}=kit
  legs(kit,1.536,.457)
  for(let j=-1;j<=1;j++){
    const x=j*.491
    const h=.368+(j-1)**2*.064
    posts(x,.461,0,.14,h,j===1?bronze:leaf,.212,10)
    posts(x,.447+h,0,.22,.042,bronze,.22,10)
    for(let k=0;k<4;k++)d.at(x,h+.478,0,k*Math.PI/4+j*.32,()=>{
      const w=.508+k%2*.12,b=.489+.113*(k%2)
      card((j+k)%2?17:14,0,-.043,0,w,b,.861+.132*k)
    })
  }
  for(const s of pair)wire([s*.729,.482,-.223],[s*.729,1.018,-.207],.027,maple)
  wire([-.734,1.007,-.207],[.734,1.007,-.207],.028,bronze)
  stop(0,.457,0,1.556,1.154,.651)
  fern(1.318,.017,true,.968)
}
// The Atlas counter carries a street chart and a pair of folios held open
// on its skids. Two small shaded lamps pick out the return edges by the road.
export function atlasDesk(kit){
  const {block,stop,card,wire,d,foil,light}=kit
  legs(kit,1.971,.752)
  const h=1.276
  for(const s of pair){
    const x=.831*s
    block(x,.748,-.151,.067,1.594,.081,leaf,.012)
    wire([x,.746,.271],[x,1.532,-.127],.028,bronze)
    const count=s===1?3:5
    for(let j=0;j<count;j++){
      const tone=[leaf,walnut,rubine,iron,maple][j]
      const y=.764+.061*j
      block(x*.559,y,-.031,.67,.061,.431,tone)
      block(x*.559,y+.015,.187,.653,.032,.017,cream)
    }
    d.at(x*.559,.765+.061*count,-.031,s*.073,()=>{
      for(const side of pair)wire([side*.292,.013,.169],[side*.292,.094,-.173],.017,bronze,4)
      block(0,0,-.167,.582,.099,.059,walnut,.013)
      foil(s===1?12:23,[[-.306,.019,.195],[.306,.019,.195],[.306,.123,-.188],[-.306,.123,-.188]],tint(0xffffff,1.071))
      wire([-.314,.011,.193],[.314,.011,.193],.016,bronze,4)
    })
    block(x,2.123,.023,.348,.155,.437,leaf,.072)
    foil(19,[[x-.106,2.117,-.114],[x+.106,2.117,-.114],[x+.106,2.117,.156],[x-.106,2.117,.156]],tint(cream,2.938))
    stop(x,.857,-.056,.147,1.355,.394)
  }
  block(0,h,-.132,1.64,.895,.102,walnut,.047)
  for(const s of pair)d.at(0,h,-.132,s===1?0:Math.PI,()=>{
    card(23,0,.053,.059,1.562,.782,1.128)
    wire([-.791,.866,.063],[.791,.866,.063],.018,bronze)
  })
  block(0,2.219,-.118,1.89,.084,.226,leaf,.048)
  stop(0,.752,0,1.83,.503,.512)
  stop(0,h,-.127,1.707,.929,.127)
  stop(0,2.092,-.017,1.998,.249,.478)
  light(.609,1.987,.075,0xffb66c,3.715,.758,1.687)
}
// Fluted reading standard at the end of the bench beneath Heartbeat.
export function listening({d,wire,posts,stop,light,foil},x){
  posts(x,0,0,.19,.144,iron,.15)
  posts(x,.14,0,.118,.491,leaf,.071)
  posts(x,.628,0,.063,.786,iron,.059)
  for(const y of [.574,.636,1.328,1.423])posts(x,y,0,.089,.033,bronze)
  posts(x,1.398,0,.094,.154,bronze,.201)
  for(let j=0;j<8;j++){
    const pos=(k,h,r)=>[x+r*Math.sin(k*Math.PI*.25),h,r*Math.cos(k*Math.PI*.25)]
    foil(19,[pos(j,1.548,.16),pos(j+1,1.548,.16),pos(j+1,1.861,.218),pos(j,1.861,.218)],tint(cream,2.477))
    wire(pos(j,1.515,.173),pos(j,1.925,.241),.018,iron,5)
  }
  posts(x,1.861,0,.257,.053,bronze,.259)
  posts(x,1.911,0,.267,.119,leaf,.063)
  d.ball(x,2.058,0,.041,.066,.041,bronze,'metal',6)
  light(x,1.741,.224,0xffbd7c,3.916,.686,1.972)
  stop(x,0,0,.304,1.523,.304,true)
  stop(x,1.458,0,.526,.589,.526,true)
}
