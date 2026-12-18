import * as THREE from 'three'
import { bays } from './riverBays.js'
import { Draft, HALF, random, cos, sin, tint } from './draft.js'
import { Stonework } from './skyline.js'
import { lamp } from './ornament.js'
import { glint, arch, railing, stone, slate, dark, iron, brass, copper, honey, pearl } from './tidework.js'
import { legend } from './passage.js'
import { bridgeZ } from './river.js'
import { openings } from './wharfPlan.js'
import { passageZ } from './lockPlan.js'
import { officeStock, offices, fascia, quayGlass } from './consulate.js'
import { Tidal, tideSkin } from './tideSkin.js'
import { cellarPrint } from './cellarPrint.js'
import { eastWindows } from './eastWindows.js'
import { seaHouses } from './eastHouses.js'
import { eastCellars } from './eastCellars.js'
import { lighter } from './eastBarge.js'
import { beaconLamp, dispatch } from './pierLantern.js'
import { starBerth } from './starBerth.js'
import { shoreWorks, starRailEnd } from './soundingQuay.js'


// The fan paving is based on one lamp interval. Inked reveals vary from
// stone to stone. Reflections on the polished strips come from the live lamps.
function setts(ctx) {
  if(typeof document==='undefined') {ctx.materials.setts=ctx.materials.marble; return}
  const c=document.createElement('canvas')
  c.width=512;c.height=1024
  const g=c.getContext('2d')
  const r=random(18283)
  const fill=(x,z,w,h,col)=>{g.fillStyle=col;g.fillRect(x,z,w,h)}
  fill(0,0,512,1024,'#0b0e20')
  for(let row=0;row<24;row++)for(let j=-1;j<8;j++){
    const x=j*68+34*(row%2),y=row*1024/24,q=Math.floor(8*r())
    const bg='rgb('+(28+q)+','+(29+q)+','+(48+q)+')'
    fill(x+1,y+1,66,40.666,bg)
    fill(x+1,y+1,66,.958,'#414666')
    fill(x+1,y+1,.971,40,'#353857')
    if(r()<.12)fill(x+19,y+2,13,1,'#676677')
  }
  for(const x of [51,427]){
    fill(x,0,37,1024,'#101324')
    for(const u of [0,36])fill(x+u,0,1.27,1024,'#af704a')
    for(let i=0;i<26;i++){
      const z=i*1024/26
      g.beginPath()
      g.moveTo(x+18,z)
      g.lineTo(x+32,z+19.82)
      g.lineTo(x+18,z+38.63)
      g.lineTo(x+4,z+19.82)
      g.closePath()
      g.strokeStyle=i%2?'#775351':'#503742'
      g.lineWidth=1.27
      g.stroke()
    }
  }
  const pattern=(x,z,rad)=>{
    for(let i=0;i<9;i++){
      g.beginPath()
      g.arc(x,z,rad+i*5,Math.PI*.5,Math.PI*1.5)
      g.lineWidth=1.6
      g.strokeStyle=i===0||i===8?'#98745d':'#111326'
      g.stroke()
    }
  }
  for(const z of [0,256,512,768,1024])pattern(418,z,83)
  for(const z of [128,384,640,896]){
    g.save()
    g.translate(512,z)
    g.rotate(Math.PI)
    pattern(418,0,83)
    g.restore()
  }
  function pool(x,z,r,color){
    const l=g.createRadialGradient(x,z,3,x,z,r)
    l.addColorStop(0,color);l.addColorStop(1,'rgba(0,0,0,0)')
    g.fillStyle=l
    g.fillRect(x-r,z-r,2*r,2*r)
  }
  g.globalCompositeOperation='lighter'
  for(const z of [0,1024]){
    pool(453,z,436,'rgba(154,73,31,.475)')
    pool(472,z,133,'rgba(255,124,61,.158)')
  }
  pool(0,505,387,'rgba(124,47,53,.287)')
  for(let i=0;i<4902;i++){
    const x=r()*512,z=r()*1024
    fill(x,z,2+r()*4,.4+r()*.78,'rgba(127,125,140,.083)')
  }
  const map=new THREE.CanvasTexture(c)
  map.wrapT=THREE.RepeatWrapping
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=8
  ctx.materials.setts=ctx.ink(0xffffff,{map,lit:.752,rim:.198,metal:.298,vertexColors:true,
    scan:ctx.materials.marble.userData.veins,profile:[.593,.944,.363,1.971]})
}

// Two flanges on each rolled rib, with the ridge facing the promenade.
// The caps at the high points return into the upright and the mid-rail.
function fanRail(d,w) {
  const ribbon=(a,b,h,k,width,color,z)=>{
    const s=width*.5/Math.hypot(h-a,k-b),x=(b-k)*s,y=(h-a)*s
    const p=[a,b,z-.019],q=[h,k,z-.019]
    d.face([[a-x,b-y,z],[h-x,k-y,z],q,p],tint(color,.71),'shade')
    d.face([p,q,[h+x,k+y,z],[a+x,b+y,z]],tint(color,1.23),'shade')
  }
  const n=Math.max(2,Math.round(w/1.296))
  d.block(0,.171,0,w,.105,.161,iron,'metal')
  d.block(0,.942,0,w,.079,.128,copper,'metal')
  // A centimetre of overhang keeps the bright cap's end faces clear of
  // the darker rail beneath at both ends of each promenade run.
  d.block(0,1.01,0,w+.02,.027,.141,brass,'metal')
  for(let j=0;j<=n;j++){
    const x=-w/2+j*w/n
    d.block(x,.223,0,.053,.763,.104,iron,'metal')
    d.block(x,.582,-.024,.091,.09,.117,copper,'metal')
    d.block(x,.781,-.023,.087,.086,.129,brass,'metal')
  }
  for(let j=0;j<n;j++){
    const x=-w/2+(j+.5)*w/n,r=.5*w/n
    d.block(x,.262,-.02,.057,.698,.091,iron,'metal')
    d.block(x,.284,-.039,.147,.093,.109,copper,'metal')
    for(const s of [-1,1]){
      const p=x+s*r
      ribbon(x,.318,x+r*s*.354,.844,.037,0xa67655,-.036)
      ribbon(x,.317,x+r*s*.747,.859,.033,0x785344,-.038)
      ribbon(x,.469,p,.559,.031,0x936049,-.027)
      ribbon(x,.652,x+r*s*.32,.793,.041,0xab7049,-.047)
      ribbon(x+.32*r*s,.793,p,.621,.04,0x774036,-.047)
      ribbon(x,.36,p,.812,.032,0xd69358,-.052)
      d.face([[x,.419,-.088],[x+r*s*.152,.593,-.066],[x,.854,-.088]],s>0?0xae7042:0x604047,'shade')
    }
    d.rod([x,.352,-.124],[x,.352,-.077],.043,brass,'metal',6,.049,true)
  }
  d.block(0,.844,0,w-.018,.032,.116,brass,'metal')
  d.block(0,.277,0,w,.032,.109,copper,'metal')
  return n
}

function terminalPanel(ctx,d) {
  // The retaining wall has a ceramic compass in the centre, with period
  // shipping posters taken from the same ticket stock as the ferry hall.
  d.block(0,.699,-.466,6.052,2.733,.151,0x172236,'metal',.061)
  for(const y of [.731,3.328]) {
    d.block(0,y,-.362,6.096,.109,.119,copper,'metal',.023)
    d.block(0,y+.056,-.296,6.017,.016,.027,brass,'metal')
  }
  for(const s of [-1,1]) {
    const x=s*2.072
    for(const k of [-1,1])d.block(x+k*.64,.842,-.315,.027,2.432,.046,brass,'metal')
    for(const y of [.841,3.255])d.block(x,y,-.312,1.307,.034,.046,brass,'metal')
    d.rod([x-.591,3.313,-.239],[x+.591,3.313,-.239],.051,copper,'metal',7)
    d.rod([x-.547,3.266,-.219],[x+.547,3.266,-.219],.025,pearl,'lamp',5)
    glint(ctx,d,x,3.248,-.212,0xffc581,.417,1.764,.312)
    for(let i=0;i<3;i++)d.block(s*(1.189+.05*i),1.389+i*.112,-.336,.021,1.747-i*.184,.039,i===1?brass:copper,'metal')
  }
  const y=2.33
  d.rod([0,y,-.379],[0,y,-.297],.891,brass,'metal',32,.868,true)
  d.rod([0,y,-.294],[0,y,-.273],.826,dark,'metal',32,.811,true)
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,r=[.779,.377,.601,.377][i%4]
    const tip=[r*sin(a),y+r*cos(a),-.217]
    const hub=[0,y,-.103]
    for(const s of [-1,1]){
      const k=a+s*Math.PI/16
      const p=[hub,tip,[.215*sin(k),y+.215*cos(k),-.263]]
      d.face(s<0?p:p.reverse(),s===1?0xe49249:0x805441,'metal')
    }
  }
  d.rod([0,y,-.168],[0,y,-.059],.101,tint(0xffd183,1.464),'lamp',10,.062,true)
  for(let i=0;i<3;i++)d.block(0,1.084+i*.087,-.364,1.62+.251*i,.026,.084,i===1?brass:copper,'metal')
}

function esplanade(ctx,d,lanterns) {
  setts(ctx)
  const v=z=>(37.75-z)/13.5
  for(const [lo,hi] of [[-145,-1],[35,155]]){
    d.face([[205.438,.129,hi],[212,.129,hi],[212,.129,lo],[205.438,.129,lo]],0xffffff,'setts',
      [[0,v(hi)],[1,v(hi)],[1,v(lo)],[0,v(lo)]])
    d.face([[205.438,.133,hi],[212,.133,hi],[212,.133,lo],[205.438,.133,lo]],0xffffff,'quayGlass')
  }
  const [[a,b],[c,e]]=openings
  for(const [z0,z1] of [[-145,-101.83],[-93.113,-73.158],[-67.859,a],[b,c],[e,45.731],[starRailEnd,155]]){
    if(z0===e||z0===b)continue // bespoke shell railings at the fish dock and launch
    const z=(z0+z1)*.5,w=z1-z0
    d.at(211.926,.121,z,HALF,()=>{
      d.block(0,0,-.089,w,.161,.38,0x42394c,'marble')
      d.block(0,.152,-.079,w+.02,.041,.389,0xb68e72,'metal')
      const bays=fanRail(d,w)
      for(let i=4;i<bays;i+=4){
        const x=i*w/bays-w*.5
        d.block(x,.185,0,.276,.921,.219,stone,'stone',.033)
        d.block(x,1.059,0,.336,.061,.297,0xb98a58,'metal')
        d.block(x,.227,0,.303,.091,.243,iron,'metal',.029)
        d.block(x,.313,0,.294,.034,.247,brass,'metal',.028)
        d.block(x,.983,0,.312,.083,.264,copper,'metal',.048)
        for(const s of [-1,1])d.panel(x+s*.088,.379,-.112,.018,.562,brass,'metal')
        d.face([[x,.392,-.114],[x-.061,.683,-.114],[x,.946,-.114],[x+.061,.683,-.114]],0xd88f57,'metal')
        d.face([[x,.528,-.117],[x-.028,.682,-.117],[x,.816,-.117],[x+.028,.682,-.117]],0x141627,'metal')
      }
    })
  }
  for(let j=-13;j<=8;j++){
    const z=37.75+13.5*j
    if(Math.abs(z-bridgeZ)<7.6||Math.abs(z+70.5)<3.51||Math.abs(z-passageZ)<4.03)continue
    const x=211.619
    d.at(x,.129,z,0,()=>{
      if(z>e&&z<starRailEnd||z===-110.75){
        // The cast lamps at the foundry and Blackwater use the same halo,
        // pool of light and nav wall as the original park standard.
        glint(ctx,d,0,3.619,0,0xffb863,1.849,4.173,.69)
        ctx.lights.push({x,y:3.733,z,color:0xffbd71,radius:6.63,strength:.967})
        return
      }
      d.block(0,0,0,.505,.179,.537,0x695064,'stone',.13)
      d.column(0,.166,0,.183,.546,slate,'metal',.147,8)
      d.column(0,.684,0,.158,.087,brass,'metal',.154,8)
      d.column(0,.757,0,.098,2.589,0x463746,'metal',.055,8)
      for(const s of [-1,1]){
        d.rod([0,2.656,0],[0,3.235,s*.438],.044,copper,'metal',5)
        d.rod([0,3.061,0],[0,3.235,s*.438],.039,brass,'metal',5)
        d.ball(0,3.214,s*.434,.057,.092,.061,brass,'metal',6)
      }
      d.column(0,3.283,0,.219,.107,brass,'metal',.186,8)
      d.column(0,3.393,0,.137,.428,tint(0xffd391,1.617),'lamp',.249,6)
      d.column(0,3.823,0,.281,.154,copper,'metal',.088,6)
      for(let k=0;k<6;k++){
        const a=k*Math.PI/3
        d.rod([.143*sin(a),3.317,.143*cos(a)],[.26*sin(a),3.852,.26*cos(a)],.018,iron,'metal',4)
      }
      glint(ctx,d,0,3.619,0,0xffb863,1.849,4.173,.69)
      ctx.lights.push({x,y:3.733,z,color:0xffbd71,radius:6.63,strength:.967})
    })
    ctx.nav.wall(x,0,z,.46,3.894,.46,true)
  }
  for(const z of [-144.19,154.29])d.at(208.825,.129,z,z<0?0:Math.PI,()=>{
    terminalPanel(ctx,d)
    lanterns.at(208.825,.129,z,z<0?0:Math.PI,()=>{
      for(const k of [-1,1]){
        beaconLamp(lanterns,k*2.911)
        dispatch(lanterns,k*2.072,(z<0?1:0)+(k>0?1:0))
      }
    })
    railing(d,-3.178,3.178,.051,0,1.128,.173)
    for(const f of [-1,1]) {
      d.block(f*2.911,0,0,.461,1.37,.412,slate,'stone',.065)
      glint(ctx,d,f*2.911,1.573,0,honey,.721,2.641,.493)
    }
    d.block(0,.536,0,3.01,.718,.211,iron,'metal')
    legend(d,z<0?'AURELIA':'SOUTH POINT',0,.653,.114,2.712,.471)
  })
}

function glazedHouse(ctx,d,b,x,z,width,angle,number,quay) {
  const tickets=number%4===0
  const body=[0x413449,0x333551,0x2e334e,0x423550][number%4]
  const sill=quay?.126:3.693
  const pier=quay?.351:.422
  const h=quay?6.711:6.563
  const count=quay?4:5
  const stride=width/count
  const lit=[0xffb770,0xfc9463,0xdb795f,0xecbb83]
  const depth=quay?.741:2.4
  const bright=tickets&&z> -143&&z<135
  // Joints between old parcels disappear behind subtly projecting stepped
  // party walls. The skyline rises from the second and third cornices.
  if(!quay)seaHouses(b,x,z,width,number)
  d.at(x,sill,z,angle,()=>{
    d.block(0,-.138,-depth*.5,width-.008,h+.298,depth,0x211834)
    for(const [y,t,thick,c] of [[0,.35,.22,0x523447],[.324,.062,.306,0xa77360],[h-.921,.517,.313,body],[h-.574,.108,.439,0x966669],[h-.434,.397,.465,0x362439],[h-.096,.193,.631,0x855a61]])
      d.block(0,y,.111,width-.015-thick*.037,t,thick,c,'metal')
    for(let i=0;i<=count;i++){
      // The two banks face opposite ways. Let the next arcade own the
      // common pier, except at the ends and after Lanternfish Market.
      if(i===count&&(quay?number!==0&&number!==10:number!==14))break
      const a=-width*.5+i*stride
      d.block(a,.18,.262,pier+.071,h-.772,.371,body,'stone',.098)
      d.block(a,.172,.259,pier+.19,.614,.541,slate,'stone',.089)
      d.block(a,3.127,.271,pier+.156,.182,.526,brass,'metal',.072)
      d.block(a,h-.972,.237,pier+.231,.228,.526,0x8b5c58,'metal',.072)
      for(const s of [-1,1])d.panel(a+.106*s,.83,.452,.043,2.239,edgeGold,'metal')
      if(i===count)break
      const u=a+stride*.5,w=stride-pier
      const c=i%3===0&&number%3===0?0x84a89f:lit[(number+i)%4]
      arch(d,u,.32,.388,w,2.821,1.46,h-1.117,.323,body,0x90616a,10)
      if(quay) {
        offices(d,u,w,i,number)
        if(i%2===0){
          glint(ctx,d,u,2.903,.481,c,.812,1.436,.103)
          const [X,Y,Z]=d.world(u,2.728,.577)
          ctx.lights.push({x:X,y:Y,z:Z,radius:5.517,strength:.913,color:c})
        }
        continue
      }
      // The vaulted shops and bays share a finish and reflection pass.
      if(i%2===0)glint(ctx,d,u,2.671,.422,c,1.184)
    }
    const trim=number%3===1?0x574259:0x493138
    if(quay&&Math.abs(z-bridgeZ)>13){
      fascia(d,width,number)
    } else if(bright) {
      const y=4.719
      d.block(0,y,.423,width-.18,.979,.194,trim,'metal')
      const name=quay?['CUSTOMS','NORTH QUAY','EAST GATE','RIVER LINE'][Math.floor(number/4)%4]:
        ['AURELIA','SOUTH POINT','NORTH STAR','RIVER LINE'][Math.floor(number/4)%4]
      legend(d,name,0,y+.054,.534,quay?4.552:6.34,.881,0xffcb86)
      for(const side of [-1,1])for(let j=-1;j<=1;j++) {
        const w=width*(.264-.035*Math.abs(j))
        d.block((width*.491-w*.5)*side,y+.442+j*.161,.546,w,.063,.081,j===0?honey:copper,j===0?'lamp':'metal')
      }
    }
    if(number%2!==0&&Math.abs(z-bridgeZ)>14) {
      const w=width*.907,v=quay?1.347:2.23
      d.face([[-w*.5,3.188,v],[w*.5,3.188,v],[w*.5,4.275,.39],[-w*.5,4.275,.39]],shade(number),'shade')
      d.block(0,2.966,v,w,.244,.087,shade(number),'velvet')
      d.block(0,2.978,v+.057,w-.036,.064,.059,edgeGold,'metal')
      for(const s of [-1,1]){
        d.rod([w*.46*s,2.413,.33],[w*.46*s,3.156,v],.039,copper,'metal',4)
        d.rod([w*.46*s,4.284,.39],[w*.46*s,3.156,v],.039,copper,'metal',4)
      }
      for(let j=0;j<11;j++) {
        const u=(j-5)*w/11
        d.panel(u,3.098,v+.056,.061,.084,0xffd895,'lamp')
      }
    }
  })
}

const edgeGold=0xb98168
const shade=n=>n%4===1?0x59182b:0x18313e
function underpass(ctx,d) {
  d.block(208.873,4.479,bridgeZ,7.127,.692,13.26,0x443849)
  d.block(208.873,5.163,bridgeZ,7.122,.091,13.271,0x956553,'metal')
  for(const s of [-1,1])d.at(208.835,0,bridgeZ,s<0?Math.PI:0,()=>{
    arch(d,0,0,6.668,6.182,3.147,1.116,4.586,6.668,stone,0xaf7d65,17)
    d.block(0,4.552,6.634,6.81,.241,.262,stone)
    d.block(0,4.803,6.651,6.81,.063,.311,brass,'metal')
    railing(d,-3.39,3.39,5.259,6.394,.871,.302)
    for(const side of [-1,1]) {
      d.block(3.149*side,0,6.334,.384,4.679,.557,0x4c3d56,'stone',.033)
      d.block(3.156*side,2.986,6.323,.561,.189,.767,copper,'metal',.057)
    }
    // The caged glass pendants on this feed are part of Blackwater's
    // hydraulic arcade, in lockWorksArcade.js.
    lamp(ctx,...d.world(0,3.898,4.687),0xffb75a,3.991,.437,6.749,1.089)
  })
}

export function* boulevard(ctx,root) {
  ctx.materials.brokers=officeStock(ctx)
  ctx.materials.quayGlass=quayGlass(ctx)
  const stock=tideSkin(ctx,cellarPrint())
  const lanterns=new Tidal(stock,'lamps and lithographs')
  const b=new Stonework(ctx.nav)
  const d=new Draft(ctx.materials,'Rivergate • lantern arcade')
  for(let i=0;i<16;i++){
    if(i===8||i===9)continue // Lanternfish Market
    const z=i<10?-136+18*i:61+94/6*(i-9.5)
    glazedHouse(ctx,d,b,205.223,z,i<10?18:94/6,HALF,i,true)
  }
  yield .28
  underpass(ctx,d)
  esplanade(ctx,d,lanterns)
  const west=d.finish(root)
  const fixtures=lanterns.finish(root)
  const landing=new Tidal(stock,'North Star berth')
  starBerth(ctx,landing)
  const berth=landing.finish(root)
  yield .54
  ctx.materials.quayIron=shoreWorks(ctx,root)
  const masonry=new Tidal(stock,'Palace Pier and bonded stores')
  const wharf=new Tidal(stock,'fenders and gallery rails')
  eastCellars(masonry,wharf)
  lighter(masonry)
  eastWindows(masonry,wharf)
  const suites=masonry.finish(root),details=wharf.finish(root)
  yield .74
  const t=new Draft(ctx.materials,'Rivergate • Palace embankment')
  for(let j=0;j<15;j++){
    const z=-155+j*22.5
    glazedHouse(ctx,t,b,327.043,z,22.5,-HALF,j,false)
  }
  const east=t.finish(root)
  yield .93
  for(const group of [west,east,fixtures,suites,details])bays(group.children)
  bays([b.finish(root,ctx.waterFacade,'Rivergate • arcaded waterfront')])
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    west.visible=p.x>95&&Math.abs(p.z)<289&&p.y<107
    east.visible=p.x>119&&Math.abs(p.z)<361&&p.y<123
    fixtures.visible=west.visible&&p.x>138&&p.x<286&&Math.abs(p.z)>71
    berth.visible=west.visible&&Math.abs(p.x-212)<116&&Math.abs(p.z-57.5)<118
    suites.visible=east.visible&&p.x>179
    details.visible=east.visible&&p.x>245&&p.y<58
  })
}
