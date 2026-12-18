import * as THREE from 'three'
import { alphabet } from '../render/transoms.js'
import { Draft, sin, cos, tint } from './draft.js'
import { paint } from './lapidary.js'
import { gilding, tenor } from './royaleReed.js'
import { bends, electrics } from './royaleTubes.js'
import { bandstand } from './royaleSoiree.js'
import { overture } from './royaleOverture.js'
import { returns, records } from './royaleShellac.js'
import { recordPrint, recordWindow, programme } from './royaleAlbum.js'

const bronze=0xa05d38, gilt=0xffb759, ivory=0xffedb8, peach=0xff9362
const night=0x171628, cherry=0xd92944, mulberry=0x4e1427, plum=0x290e20
const sides=[-1,1]
const X=60.535,Z=12.535,yaw=Math.PI/4

// A return on the corner of the record store. The block has a deep public
// footway on the diagonal, but just 25 cm to dress the old corner pier.
function names(d,text,y,z,w,h,r,color){
  const pitch=w/text.length
  for(let i=0;i<text.length;i++){
    if(text[i]===' ')continue
    const cx=(i-(text.length-1)*.5)*pitch
    for(const line of bends(alphabet[text[i]])){
      const path=line.map(([x,v])=>[cx+(x-9)*pitch*.045,y+(29-v)*h/29,z])
      if(r>.02){
        d.chain(path.map(([x,v,z])=>[x,v,z-r*2]),r*2.21,0x7e2434,'metal',5)
        for(const j of [0,path.length-1]){
          const [x,v]=path[j]
          d.rod([x,v,z-3*r],[x,v,z],r*1.298,bronze,'metal',6,r*.823)
        }
        const uv=d.batch('gilt').uv,start=uv.length
        d.chain(path,r,color,'gilt',8)
        for(let j=start;j<uv.length;j+=2){uv.data[j]=i;uv.data[j+1]=7}
      }else d.chain(path,r,color,'lamp',6)
    }
  }
}
// On the return to Vincent the same cast note repeats in the narrow
// corner reveal. The projection stops behind the glass lantern lip.
function echo(d,s){
  d.at(s*1.703,0,-.352,s*Math.PI*.5,()=>{
    d.block(0,.261,-.014,.598,3.132,.081,night,'metal',.026)
    for(const k of sides){
      const u=k*.269
      d.block(u,.27,.044,.029,3.127,.039,bronze,'metal')
      d.panel(u,.286,.067,.011,3.072,gilt,'metal')
      for(let i=0;i<3;i++){
        const a=k*(.047+i*.067),v=.69+i*.183
        d.block(a,v,.044,.024,2.812-.328*i,.041,i===1?bronze:gilt,'metal')
        d.panel(a,v+.036,.069,.011,.278,i===1?cherry:peach,'lamp')
        d.panel(a,2.632-.152*i,.069,.011,.516,i===1?cherry:peach,'lamp')
      }
    }
    for(const h of [.384,.482,.521,3.097,3.249,3.319])
      d.block(0,h,.062,.593,.029,.041,h>3?bronze:gilt,'metal',.009)
    const y=1.871
    d.rod([0,y,.016],[0,y,.091],.239,bronze,'metal',16,.247,true)
    d.rod([0,y,.094],[0,y,.103],.226,plum,'metal',16,.219,true)
    d.rod([-.036,y-.087,.104],[-.036,y-.087,.125],.063,gilt,'gilt',12,.061,true)
    d.rod([.015,y-.091,.114],[.015,y+.147,.114],.012,gilt,'gilt',6)
    d.chain([[.015,y+.137,.114],[.114,y+.065,.114],[.127,y+.02,.114],[.11,y-.027,.114]],.013,gilt,'gilt',6)
  })
}

function foyer(d,face){
  d.block(0,.115,-.513,3.395,3.579,1.094,night,'metal',.061)
  d.block(0,.127,.119,1.54,.076,.241,bronze,'metal',.032)
  d.block(0,.183,.103,1.375,2.521,.071,mulberry,'metal')
  for(const s of sides){
    // Smoked rose glass and the same feathered brass motif as the tower.
    const x=s*.321
    d.panel(x,.278,.142,.627,2.315,night,'metal')
    d.panel(x,.321,.151,.582,2.213,bronze,'metal')
    const w=.269
    for(let j=0;j<6;j++){
      const a=x-w+j*w/3,b=a+w/3-.006
      face([[a,.636,.156],[b,.636,.156],[b,2.478,.156],[a,2.478,.156]],
        [0x6c2531,0x311227,0xac4740,0xf9ab67])
    }
    for(let j=-3;j<=3;j++) {
      const a=j*.088
      const base=[x,.812,.164],peak=[x+a,1.37+Math.abs(a)*3.48,.162]
      d.chain([base,peak,[x+a,2.49,.162]],.009,gilt,'metal',4)
    }
    d.block(x,.946,.175,.608,.028,.016,bronze,'metal')
    d.block(x,.455,.172,.608,.096,.024,bronze,'metal')
    d.block(x,.484,.189,.556,.012,.017,gilt,'metal')
    d.block(s*.109,.992,.176,.069,.501,.038,bronze,'metal',.015)
    d.rod([.109*s,1.05,.221],[.109*s,1.435,.221],.021,gilt,'gilt',7)
    for(const y of [1.051,1.437])d.rod([.109*s,y,.173],[.109*s,y,.221],.029,gilt,'gilt',7,.018)
    echo(d,s)
    programme(d,s)
    // A rolled plate protects the lower oak panel. The raised chevrons
    // catch light from the two lanterns low in the walking camera.
    d.block(x,.224,.154,.599,.201,.053,night,'metal',.014)
    d.block(x,.239,.188,.57,.169,.019,bronze,'metal',.008)
    for(let j=-3;j<=3;j++) {
      const u=x+j*.071
      const h=.298+.022*Math.abs(j)
      d.rod([u,h,.202],[u,.39,.202],.013,gilt,'metal',5)
      d.rod([u,.267,.197],[u,.267,.211],.008,gilt,'metal',5,.006,true)
    }
    const lock=s*.109
    d.rod([lock,1.247,.194],[lock,1.247,.21],.051,night,'metal',10,.049,true)
    for(const v of [1.047,1.155,1.341,1.434])
      d.column(lock,v,.221,.025,.016,bronze,'metal',.025,8)
    for(const v of [.624,2.489]){
      d.block(x,v,.176,.609,.037,.033,bronze,'metal',.009)
      d.panel(x,v+.012,.195,.603,.009,gilt,'metal')
    }
    const key=s*.712
    d.block(key,.159,.117,.117,2.917,.204,bronze,'metal',.025)
    for(let j=-1;j<=1;j++)d.block(key+j*.028,.278,.223,.018,2.362,.016,gilt,'metal')
    // Receding side returns frame the narrow doorway. Each lantern uses
    // a folded opalescent lens with a separate socket and wire cage.
    d.at(1.218*s,.13,.021,.128*s,()=>{
      d.block(0,0,-.148,.951,3.537,.365,mulberry,'metal',.047)
      for(let j=-4;j<=4;j++)d.block(j*.103,.119,.035,.043,3.128,.07,bronze,'metal',.009)
      for(const j of [-1,1])d.block(j*.378,.032,.021,.046,3.531,.126,gilt,'metal',.01)
      for(const [y,h,w] of [[.013,.412,.804],[.426,.048,.859],[.494,.056,.73],[2.759,.073,.887],[2.93,.442,.791]])
        d.block(0,y,.039,w,h,.151,bronze,'metal',.043)
      for(const j of [-1,1]){
        const x=j*.26
        d.block(x,.096,.123,.032,.239,.018,gilt,'metal',.007)
        d.block(x,3.017,.123,.028,.277,.018,gilt,'metal',.007)
      }
      for(const h of [.219,3.126]){
        for(let j=-2;j<=2;j++){
          const x=j*.088,r=.036-.005*Math.abs(j)
          const p=[[x,h-.089,.13],[x+r,h,.13],[x,h+.089,.13],[x-r,h,.13]]
          d.face(p,j%2?mulberry:night,'metal')
          const q=[x,h,.148]
          for(let i=0;i<4;i++)d.face([p[i],p[(i+1)%4],q],i%2?bronze:gilt,'metal')
        }
      }
      for(const s of sides){
        face([[0,.677,.167],[s*.227,1.317,.099],[s*.196,2.283,.099],[0,2.707,.167]],
          [0x5b1123,peach,ivory,tint(gilt,.624)])
        d.chain([[0,.656,.175],[s*.243,1.314,.117],[s*.214,2.307,.117],[0,2.709,.175]],.025,gilt,'metal',5)
        d.chain([[0,1.273,.181],[s*.131,1.709,.142],[0,2.354,.181]],.015,bronze,'metal',5)
      }
      d.rod([0,.681,.182],[0,2.713,.182],.016,bronze,'metal',5)
      d.rod([0,1.747,.116],[0,1.747,.178],.116,bronze,'metal',8,.077,true)
      d.rod([0,1.747,.176],[0,1.747,.206],.066,ivory,'lamp',8,.037,true)
    })
  }
  d.block(0,2.622,.108,1.662,.469,.199,bronze,'metal',.042)
  d.panel(0,2.673,.214,1.498,.366,night,'metal')
  names(d,'MUSIC HALL',2.764,.226,1.306,.188,.008,ivory)
  for(const h of [2.677,3.034]){
    d.block(0,h,.222,1.514,.018,.017,gilt,'metal',.006)
    for(const s of sides)d.rod([.78*s,h,.208],[.78*s,h,.235],.022,gilt,'metal',7,.016,true)
  }
  for(const s of sides)d.block(.747*s,2.685,.222,.014,.349,.017,gilt,'metal',.005)
  for(let j=-7;j<=7;j++){
    const a=j*.184
    d.rod([.04*j,3.143,.093],[a,3.561,.106],.019,gilt,'metal',5)
  }
}

function hood(d,face,bulb){
  // The corner curves in before the street lamp and joins the existing
  // Starlight fascia. Warm, ribbed underside visible from the pavement.
  const cap=(y,h,col,kind,k=1)=>{
    const shape=[[-2.531,-1.72],[2.531,-1.72],[2.531,1.371],[2.174,1.988],
      [1.663,2.29],[1.019,2.446],[0,2.54],[-1.019,2.446],[-1.663,2.29],
      [-1.996,1.988],[-2.197,1.414],[-2.531,.41]]
    d.solid(0,y,0,shape.map(([x,z])=>[x*k,z*k]),h,col,kind)
  }
  cap(3.573,.19,plum,'metal')
  cap(3.739,.537,night,'metal',1.013)
  for(let i=0;i<4;i++)cap(3.805+i*.094,.039,i===1||i===2?cherry:gilt,i===1||i===2?'lamp':'metal',1.029)
  cap(4.127,.11,bronze,'metal',.956)
  cap(4.214,.109,plum,'metal',.949)
  for(let j=-9;j<=9;j++){
    const a=j*.1571,b=a+.149,x=t=>2.096*sin(t),z=t=>.219+2.128*cos(t)
    const u=(t,r)=>[x(t)*r,3.559,z(t)*r]
    const v=(t,r)=>[x(t)*r,3.543,z(t)*r]
    face([u(a,.233),u(b,.233),u(b,.915),u(a,.915)],[cherry,gilt,tint(ivory,.719),peach])
    face([v(a,.307),v(a+.07,.453),v(a,.806),v(a-.07,.453)],[bronze,plum,bronze,mulberry])
    d.rod(u(a,.205),u(a,.935),.021,bronze,'metal',5)
    bulb(d,x(a),3.569,z(a),.049,Math.abs(j)%4,1.199,true)
  }
  d.block(0,3.981,1.962,4.922,1.741,.809,night,'metal',.088)
  for(let i=0;i<3;i++){
    const w=4.71+i*.186
    d.block(0,4.004+i*.031,2.474-i*.032,w,1.692-i*.062,.064,i===2?gilt:i?mulberry:bronze,'metal',.024)
  }
  d.panel(0,4.108,2.517,4.618,1.486,plum,'metal')
  for(const s of sides){
    const y=4.847+s*.653
    d.block(0,y-.086,2.527,4.53,.177,.04,bronze,'metal',.011)
    for(let j=0;j<25;j++)bulb(d,-2.136+j*.178,y,2.541,.041,(Math.abs(j-12)+1)%4,.844)
    for(let j=0;j<4;j++){
      const x=s*(2.394+.036*j)
      d.block(x,4.415+.233*j,2.211,.324+.268*j,.126,.43,bronze,'metal',.052)
      d.block(x,4.45+.233*j,2.318,.367+.271*j,.043,.251,j===2?peach:cherry,'lamp',.046)
    }
  }
  names(d,'STARLIGHT',4.353,2.627,4.42,.995,.029,tint(peach,1.632))
  d.block(0,5.72,.026,5.31,.146,3.661,bronze,'metal',.053)
}

export function starlight(ctx,bulb){
  const clock={value:0},notes={value:new THREE.Vector4()}
  const glass=gilding(ctx,clock,notes)
  const sign=glass.userData.tubeSign={word:'STARLIGHT',
    center:[X+2.627*Math.SQRT1_2,4.8505,Z+2.627*Math.SQRT1_2],
    normal:[Math.SQRT1_2,0,Math.SQRT1_2],width:4.71,height:1.692,pitch:4.42/9,cap:.925}
  const voltage=electrics(glass,sign)
  const d=new Draft({...ctx.materials,gilt:glass,shellac:recordPrint(ctx)},'Starlight • music hall')
  const face=(p,c,phase=0,bank=2)=>paint(d,p,typeof c==='number'?p.map(()=>c):c,'gilt',p.map(()=>[phase,bank]))
  foyer(d,face)
  hood(d,face,bulb)
  bandstand(d,face)
  returns(d,face,names)
  d.at(0,9.843,.253,0,()=>tenor(d,face))
  d.at(0,0,0,-yaw,()=>d.at(61-X,0,-Z,Math.PI/2,()=>{
    records(d,face,bulb)
    recordWindow(d)
    overture(d,face,names)
  }))
  const g=d.finish(ctx.scene)
  g.position.set(X,0,Z)
  g.rotation.y=yaw
  g.updateMatrixWorld(true)
  const world=(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(g.matrixWorld).toArray()
  for(const [x,y,z,c,r,p] of [[0,1.919,.216,peach,1.928,.189],[-1.272,4.866,2.651,cherry,2.22,.126],[1.248,4.866,2.651,cherry,2.22,.126],
    [.14,8.038,1.388,gilt,4.595,.228],[-1.63,13.347,1.124,cherry,5.911,.206],[1.6,13.61,2.546,gilt,3.981,.264]])
    ctx.glow?.(...world(x,y,z),c,r,p,'plate')
  const [x,y,z]=world(0,3.51,.793)
  ctx.lights.push({x,y,z,color:peach,radius:5.3,strength:.491})
  ctx.lights.push({x:62.37,y:3.36,z:0,color:ivory,radius:4.329,strength:.427})
  for(const s of sides)ctx.glow?.(62.337,3.431,1.627*s,peach,1.414,.149,'plate')
  for(let j=-2;j<=2;j++){
    const u=j*1.17
    ctx.nav.air(...world(u,3.458,.896),2.057,6.531,2.057)
    ctx.nav.air(...world(u,3.458,2.116),1.849,2.364,1.849)
    ctx.nav.air(...world(j*1.309,9.609,.598),1.864,9.783-1.561*Math.abs(j),1.864)
    if(Math.abs(j)===2)ctx.nav.air(...world(j*1.358,9.48,1.851),1.359,.489,1.359)
  }
  for(const [u,y,h] of [[-2.277,15.389,1.604],[-1.106,12.347,4.642],[0,9.985,5.416],[1.198,9.985,3.927]])
    ctx.nav.air(...world(u,y,1.693),1.552,h,1.552)
  ctx.nav.air(...world(1.607,12.561,2.564),2.944,2.898,2.944)
  // Camera clearance follows the oblique sign rather than enclosing the
  // whole sidewalk. Leave the glass proud so unobstructed shots hit the
  // tubes before the support behind them.
  ctx.nav.air(61.701,6.384,6.591,1.581,4.424,7.561)
  ctx.nav.air(62.834,7.425,4.743,1.925,3.038,2.849)
  const f=Math.SQRT1_2
  for(const [y,h,z,half,radius] of [[3.501,6.295,.707,1.876,1.138],
    [3.501,.471,1.307,1.136,1.157],[3.937,1.811,2.052,2.051,.437]]){
    const span=2*(half*f+radius)
    ctx.nav.wall(...world(0,y,z),span,h,span,false,{tx:f,tz:-f,half,radius})
  }
  for(const s of sides)ctx.nav.wall(62.337,3.216,1.627*s,.418,.664,.418,true)
  for(let i=-2;i<=2;i++)ctx.nav.wall(...world(i*.666,.131,-.351),.796,3.446,.796)
  for(const mesh of g.children)if(mesh.material!==d.materials.gilt)ctx.reflectionLimits.push({mesh,x:X,z:Z,range:36})
  const still=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches
  const bulbs=g.children.find(m=>m.material===ctx.materials.royaleLight)
  ctx.updates.push((dt,t)=>{
    g.visible=ctx.camera.position.distanceToSquared(g.position)<142**2
    bulbs.visible=voltage[18]>.31
    if(!g.visible||still)return
    clock.value=t
    const band=ctx.sound?.performance
    const n=notes.value
    if(band)n.set(band.beat,band.reed-67,band.left*.43+band.right*.57,band.breath)
    else n.set(t*76/60,5*sin(t*1.317),.36+.21*sin(t*2.41),.51+.26*sin(t*1.83))
  })
}
