import { HALF, TAU, cos, sin, tint } from './draft.js'
import { hoop, wheel } from './movement.js'
import { lamp } from './ornament.js'
import { spot } from './pigment.js'
import { print } from './quarterEngraving.js'
import { pair,lead,slate,coal,iron,bronze,brass,lapis,oxidized,gilt,ivory,mint,lagoon,orrery } from './morrowMechanism.js'
import { buttress, piercedBay, sconce, tradeBlade } from './morrowStone.js'
import { globe, astrolabe } from './morrowCabinets.js'

function telescope(d){
  const center=[0,.923,0],stays=[]
  for(const x of [-.481,0,.481]){
    const foot=[x,.044,x===0?-.267:.162]
    const at=t=>foot.map((a,i)=>a+(center[i]-a)*t)
    d.rod(foot,center,.03,0x844024,'walnut',6,.046)
    for(const t of [.027,.327,.798])d.rod(at(t),at(t+.047),.038+t*.015,brass,'metal',7,.036+t*.015,true)
    d.ball(...foot,.063,.056,.067,brass,'metal',8)
    stays.push(at(.347))
  }
  d.chain([...stays,stays[0]],.011,brass,'metal',5)
  for(const p of stays)d.rod(p,[0,.479,0],.009,bronze,'metal',4)
  d.column(0,.436,0,.038,.414,oxidized,'metal',.034,8)
  d.column(0,.743,0,.083,.076,brass,'metal',.079,10)
  const axis=t=>[t,.923+t*.523,t*.086]
  for(const [a,b,r,c] of [[-.687,-.521,.071,slate],[-.521,.16,.089,brass],[.16,.689,.124,bronze],[.689,.828,.161,brass],[.828,.853,.129,lapis]]){
    d.rod(axis(a-.004),axis(b),r,c,'metal',16,r,true)
    d.rod(axis(b-.033),axis(b-.009),r*1.076,c===brass?oxidized:gilt,'metal',16,r*1.076,true)
  }
  d.rod(axis(-.719),axis(-.677),.088,oxidized,'metal',12,.086,true)
  d.rod(axis(.842),axis(.871),.117,coal,'metal',16,.112,true)
  d.rod(axis(.868),axis(.876),.101,lapis,'shade',16,.099,true)
  // Drawtube, knurled focuser and edge bands on the leather sleeve.
  for(const t of [-.419,-.314,.241,.611]){
    const r=t<0?.097:.135
    d.rod(axis(t),axis(t+.014),r,t<0?bronze:brass,'metal',14,r,true)
  }
  const [u,v,w]=axis(-.348)
  d.rod([u,v,w],[u,v,w+.149],.024,bronze,'metal',6)
  wheel(d,u,v,w+.157,.045,.039,gilt,'metal',12)
  wheel(d,u,v,w+.164,.024,.011,oxidized,'metal',8)
  d.ball(...center,.113,.121,.131,brass,'metal',9)
  wheel(d,0,.923,.142,.121,.096,bronze,'metal',18)
  wheel(d,0,.923,.151,.103,.018,lapis,'metal',18)
  hoop(d,0,.923,.157,.102,.009,gilt,'shade',18)
  for(let i=0;i<10;i++){
    const theta=TAU*i/10
    d.rod([.051*cos(theta),.923+.051*sin(theta),.155],[.083*cos(theta),.923+.083*sin(theta),.155],.005,brass,'metal',4)
  }
  wheel(d,0,.923,.169,.045,.037,brass,'metal',8)
  const finder=t=>[t,1.19+.523*t,.086*t]
  d.rod(finder(-.241),finder(.144),.028,brass,'metal',8)
  for(const t of [-.191,.083])d.rod(axis(t),finder(t),.014,oxidized,'metal',6)
  for(const t of [-.245,.119])d.rod(finder(t),finder(t+.032),.037,bronze,'metal',8,.043,true)
}

function mantelpiece(d){
  d.block(0,.025,0,1.232,.136,.433,iron,'marble',.047)
  d.block(0,.151,0,1.112,.054,.412,brass,'metal',.036)
  d.block(0,.195,0,.928,.639,.321,lapis,'marble',.027)
  wheel(d,0,.841,.162,.476,.332,bronze,'metal',32)
  hoop(d,0,.841,.184,.448,.067,brass,'metal',28)
  print(d,'dial',0,.43,.191,.822,.822)
  for(const s of pair){
    d.column(s*.477,.232,.064,.082,.556,brass,'metal',.063,8)
    d.ball(s*.477,.809,.064,.082,.092,.082,brass,'metal',8)
  }
  d.ball(0,1.321,0,.084,.084,.084,gilt,'shade',8)
}

function cabinet(d,w,type,l){
  const scope=type===0||type===2
  const x=w*.228
  d.block(0,.021,-.981,w,2.461,.141,lapis,'marble')
  for(const s of pair){
    d.block(s*w*.495,0,-.404,.138,2.49,1.041,0x77442c,'walnut')
    d.block(s*w*.454,.108,.116,.038,2.284,.056,brass,'metal')
    d.block(s*w*.384,.108,.133,.023,2.284,.063,bronze,'metal')
    const brace=[[s*w*.454,1.91,.139],[s*w*.384,2.303,.139]]
    d.rod(...brace,.017,brass,'metal',4)
    for(const [x,y] of brace)d.ball(x,y,.164,.026,.026,.023,gilt,'metal',6)
  }
  const posterX=l*x
  d.block(posterX,.247,-.595,.976,1.939,.076,brass,'metal',.022)
  print(d,scope?'scope':'crown',posterX,.279,-.553,.91,1.867,tint(0xffffff,.838))
  for(const s of pair)d.rod([posterX+s*.366,2.172,-.607],[posterX+s*.366,2.405,-.727],.011,brass,'metal',4)
  print(d,'stars',-posterX,.286,-.899,2.032,2.032,tint(0xffffff,.612))
  d.at(-posterX,.38,-.316,0,()=>{
    if(type===0)globe(d,0,0,-.087,.41)
    if(type===1)astrolabe(d,0,0,0,.536)
    if(type===2)telescope(d)
    if(type===3)mantelpiece(d)
  })
  d.block(-posterX,.103,-.329,1.537,.245,.71,lead,'velvet',.045)
  d.block(-posterX,.348,-.332,1.594,.046,.717,brass,'metal')
  for(const y of [.057,2.371]){
    d.block(0,y,-.324,w,.084,1.166,0x75362d,'walnut',.083)
    d.block(0,y+.036,.228,w,.043,.111,brass,'metal')
  }
  d.block(0,2.283,-.238,w-.192,.071,.22,ivory,'diffuser')
  spot(d,-posterX,.42,-.393,1.41,.73,0x722b09)
  spot(d,-posterX,2.223,-.883,w*.302,.807,0x783817,true)
}

// Folded brass over a triangular prism of rolled glass. Both ends of the
// stays land in bolted mounting plates. The underside is at eye level on
// the approach from the arcade and can be seen from below on the pavement.
function prism(d,x,moon){
  const hue=moon?lagoon:gilt
  const point=(u,t,y)=>[x+u*(1-t)*1.713,y,.777+t*1.386]
  for(const s of pair){
    const z=s*1.711
    d.block(x+z,3.665,.773,.246,.303,.301,oxidized,'metal',.043)
    for(const a of pair)d.ball(x+z+a*.061,3.716,.926,.021,.021,.018,gilt,'metal',6)
    d.rod([x+z,3.807,.791],[x,3.803,2.152],.057,brass,'metal',6)
    for(let j=0;j<4;j++){
      const a=s*j*.25,b=s*(j+1)*.25
      const pts=[point(a,.084,3.855),point(b,.084,3.855),point(b,.904,3.855),point(a,.904,3.855)]
      d.face(pts,tint(hue,j%2?.196:.39),'shade')
      d.rod(point(b,.079,3.835),point(b,.913,3.835),.024,bronze,'metal',5,.01)
      d.rod(point(b,.088,3.814),point(b,.657,3.818),.007,gilt,'metal',4)
    }
    for(const k of [.25,.427,.62])d.rod(point(0,k,3.839),point(s,k,3.839),.013,brass,'metal',4)
  }
  d.rod([x,3.807,.777],[x,3.807,2.152],.064,bronze,'metal')
  d.column(x,3.742,2.149,.122,.183,brass,'metal',.161,8)
  d.column(x,3.711,2.149,.109,.034,bronze,'metal',.127,8)
  d.ball(x,3.712,2.149,.068,.061,.068,hue,'shade',7)
}

export function windowArcade(ctx,d,main){
  for(const s of pair){
    for(let i=0;i<2;i++){
      const x=s*(5.214+i*4.418)
      const type=(main?0:1)+(s<0?1-i:2+i),item=type%4
      d.block(x,0,-.181,4.472,.516,.944,lead,'marble')
      d.block(x,.383,.052,4.478,.166,.633,bronze,'metal',.066)
      d.at(x,.476,.021,0,()=>cabinet(d,4.247,item,s))
      // The front rail stands 52 cm ahead of the plate. Keep the clock
      // cases on the same optical and fracture pass as the avenue shops.
      const [px,py,pz]=d.world(0,.612,0)
      const cases=ctx.arcadeCases??=[]
      cases.push({x:px,z:pz,a:Math.atan2(d.s,d.c),
        panes:[{u:x,y:py,z:.111,w:4.075,h:2.24,lip:.592}]})
      d.block(x,2.862,-.167,4.453,3.902,.788,lead,'ashlar')
      d.block(x,2.888,.131,4.416,.14,.526,brass,'metal',.054)
      d.panel(x,3.099,.258,3.079,.664,0xffefda,'company',d.materials.companyUV['label'+item])
      d.panel(x,.048,.299,3.634,.282,0xdda982,'company',d.materials.companyUV.filigree)
      for(const k of [-1,0,1])piercedBay(d,x+k*1.187,4.051,.26,1.105,2.373,(i+k)%2?'moon':'sun')
      d.block(x,3.826,.472,4.329,.149,.859,oxidized,'metal',.031)
      d.block(x,3.886,.838,4.314,.052,.134,brass,'metal')
      spot(d,x,.028,1.006,2.421,2.531,item%2?0x632d0f:0x163e4d)
      if(i===0&&main)prism(d,x,s<0)
    }
    for(const x of [3.072,7.435,11.767])buttress(d,x*s,6.649,.278,x===3.072?.656:.432)
    for(const x of [3.073,7.435,11.767])sconce(ctx,d,x*s,2.012,.892,s<0?mint:ivory,x!==11.767)
    const [lx,ly,lz]=d.world(s*5.259,2.526,1.561)
    ctx.lights.push({x:lx,y:ly,z:lz,color:s<0?0x93dfff:0xffbd6f,radius:6.691,strength:1.371})
    d.block(7.517*s,6.502,.19,9.042,.228,.921,oxidized,'metal',.082)
  }
  d.block(0,4.089,-.148,6.37,2.657,.931,lapis,'marble')
  d.block(0,4.059,.411,6.631,.147,1.277,brass,'metal')
  d.block(0,4.095,.642,6.829,.194,1.31,iron,'metal')
  for(const s of pair){
    d.block(2.911*s,0,-.511,.389,4.311,1.289,lapis,'marble')
    d.rod([2.794*s,3.129,.319],[2.003*s,4.12,.319],.173,bronze,'metal',5)
    d.rod([2.731*s,3.278,.441],[1.989*s,4.069,.441],.035,gilt,'shade',5)
  }
  if(main){
    d.block(0,4.254,.771,9.148,1.943,1.236,coal,'metal',.187)
    print(d,'makers',0,4.453,1.408,8.895,1.611,tint(0xffffff,1.346))
    for(const y of [4.226,6.099])d.block(0,y,.677,9.614,.146,1.794,brass,'metal',.131)
    for(const s of pair){
      d.block(4.424*s,4.109,.725,.231,2.112,1.661,oxidized,'metal')
      d.rod([4.557*s,4.143,1.582],[4.557*s,6.302,1.582],.031,mint,'lamp',5)
    }
    print(d,'instrument',0,3.421,-.633,5.584,.577)
    d.block(0,3.332,-.811,5.636,.862,.301,iron,'metal')
    d.block(0,4.035,.727,6.251,.072,.584,ivory,'diffuser')
    tradeBlade(ctx,d,-9.874,4.309,2.142)
  }else{
    d.block(0,0,-.434,5.723,4.196,.628,lead,'marble')
    for(let i=-2;i<=2;i++)piercedBay(d,1.071*i,.438,-.073,.997,3.11,i%2?'moon':'sun')
    print(d,'instrument',0,3.327,.31,5.302,.691)
    d.block(0,.086,.139,5.716,.271,.705,bronze,'metal')
    tradeBlade(ctx,d,9.442,4.41,2.062)
  }
  lamp(ctx,...d.world(0,4.73,1.592),gilt,6.542,.287,8.613,1.104)
}

export function meridianHall(ctx,parent,d){
  d.block(0,.005,-5.093,8.589,.009,10.191,lead,'marble')
  d.block(0,6.294,-5.069,8.74,.406,10.282,iron,'ashlar')
  d.block(0,0,-9.989,8.83,6.488,.367,lead,'marble')
  for(const s of pair){
    // The display cases return 1.031 m behind the shop front. Bring the
    // reveals, first bay and skirting in behind both constellation plates.
    d.block(s*3.644,0,-1.271,1.291,6.496,.371,lapis,'marble')
    d.block(s*4.402,0,-5.664,.293,6.443,9.11,lead,'ashlar')
    for(let i=0;i<5;i++){
      const z=i===0?-1.947:-1.691-i*1.73
      d.at(s*4.223,0,z,-s*HALF,()=>{
        piercedBay(d,0,.481,.052,i===0?1.169:1.541,4.746,i%2?'sun':'moon')
        buttress(d,i===0?-.57:-.813,5.237,.213,.311)
        if(i%2)sconce(ctx,d,-.817,1.849,.741,i===1?mint:ivory,true)
      })
      d.block(s*3.757,4.193,z,.496,.164,.186,bronze,'metal')
      const arc=[]
      for(let j=0;j<=8;j++){
        const a=j*HALF/8
        arc.push([s*3.844*cos(a),4.286+1.793*sin(a),z-.834])
      }
      d.chain(arc,.082,brass,'metal',5)
    }
    d.block(s*3.742,0,-5.542,.671,.538,8.861,lead,'marble')
    d.block(s*3.711,.515,-5.571,.769,.114,8.921,brass,'metal')
    for(const z of [-2.218,-5.901,-8.951]){
      d.at(3.362*s,0,z,-s*HALF,()=>{
        d.block(0,.001,.09,1.815,.096,.798,0x291629,'walnut',.024)
        d.block(0,.076,.09,1.896,.831,.841,0x783429,'walnut',.077)
        for(const j of [-1,1])for(let row=0;row<3;row++){
          const x=j*.428,y=.137+row*.224
          d.block(x,y,.528,.827,.206,.051,0x98513a,'walnut',.021)
          d.block(x,y+.066,.558,.218,.079,.036,brass,'metal',.014)
          const tag=(row*2+(j>0)+(z===-2.218?2:z===-5.901?0:4)+(s>0?2:0))%8
          d.panel(x,y+.079,.578,.167,.041,0xe2c59d,'company',d.materials.companyUV['tag'+tag])
          for(const s of [-1,1])d.ball(x+s*.158,y+.101,.58,.026,.026,.031,brass,'metal',6)
        }
        d.block(0,.843,.093,1.932,.087,.852,brass,'metal',.054)
        d.at(0,.924,.071,0,()=>{
          if(z===-5.901)telescope(d)
          else if(z===-8.951)astrolabe(d,0,0,0,.53)
          else if(s<0)mantelpiece(d)
          else globe(d,0,0,0,.448)
        })
      })
    }
    for(const x of [2.379,2.451,2.991])d.block(s*x,.017,-5.097,.018,.004,9.697,brass,'metal')
    d.block(s*2.864,3.746,-.518,.333,2.793,1.101,slate,'ashlar')
    for(let j=0;j<7;j++){
      const r=1.116+j*.239
      d.rod([s*r,.021,-5.164],[s*(r+.161),.02,-5.151],.014,brass,'metal',4)
    }
    piercedBay(d,s*3.261,.357,-9.721,1.453,4.996,s<0?'moon':'sun')
  }
  for(const r of [1.047,1.147,2.121,2.218])d.ring(0,.021,-5.124,r,.009,brass,'metal',56)
  for(let i=0;i<24;i++){
    d.at(0,.022,-5.124,TAU*i/24,()=>{
      d.face([[0,0,.216],[-.089,0,1.08],[0,0,i%2?1.534:2.124],[.089,0,1.08]],i%2?oxidized:brass,'metal')
    })
  }
  for(const [z,r] of [[-2.172,1.01],[-5.11,1.67],[-8.366,1.045]]){
    const p=[[-r,6.127,z-r],[r,6.127,z-r],[r,6.127,z+r],[-r,6.127,z+r]]
    d.face(p,0xffffff,'work',d.materials.uv.stars)
    d.disc(0,6.14,z,r,r,lapis,'metal',40)
    d.ring(0,6.084,z,r,.068,brass,'metal',44)
    d.ring(0,5.988,z,r*.929,.033,mint,'shade',44)
    spot(d,0,.031,z,r*1.188,r*1.343,0x123552)
  }
  for(const s of pair){
    lamp(ctx,...d.world(1.932*s,3.32,-4.353),s<0?0xffca6f:0x85efff,2.837,.048,7.393,1.225)
    spot(d,s*2.37,.027,-4.213,1.76,3.11,s<0?0x622f1a:0x174266)
  }
  spot(d,0,.027,-7.237,2.117,2.83,0x7c3922)
  orrery(ctx,parent,d)
}
