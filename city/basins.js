import * as THREE from 'three'
import { openingTime, wheel, hoop } from './movement.js'
import { Draft, HALF, TAU, rectangle, cos, sin, random, tint } from './draft.js'
import { riverX, riverLimit } from './river.js'
import { glint, railing, post, brass, copper, stone, iron, slate, dark, red, pearl } from './tidework.js'
import { legend } from './passage.js'

const gold=0xffb562, claret=0x75273a, ivory=0xe1b78a, masonry=0x493645

// Illuminated timber booms coincide with the navigable limits. The lock
// and freight terminal remain a little way off beyond the lights.
function boom(ctx,d) {
  for(let i=-7;i<=7;i++) {
    const x=i*7.741
    d.column(x,-3.1,-.391,.384,4.795,0x362739,'metal',.347,9)
    d.column(x,.487,-.391,.387,.746,claret,'metal',.384,9)
    d.column(x,.854,-.391,.404,.179,ivory,'metal',.395,9)
    d.column(x,1.43,-.391,.401,.162,brass,'metal',.396,9)
    d.column(x,1.592,-.391,.179,.356,tint(red,1.337),'lamp',.176,7)
    glint(ctx,d,x,1.777,-.381,red,.821,2.993,.633)
    if(i===7)continue
    const mid=x+3.871
    d.rod([x+.344,-.156,-.269],[x+7.397,-.156,-.269],.193,0x733441,'metal',7)
    d.rod([x+.334,.162,-.223],[x+7.384,.162,-.223],.114,0xbf753e,'metal',7)
    for(let k=-2;k<=2;k++) {
      const u=mid+1.507*k
      d.rod([u-.246,-.157,-.269],[u+.246,-.157,-.269],.205,0xe4b07e,'metal',7)
      d.block(u,.038,-.212,.226,.349,.267,claret,'metal')
    }
    const point=t=>[x+t*7.741,1.16-.668*sin(t*Math.PI),-.397]
    for(let k=0;k<7;k++)d.rod(point(k/7),point((k+1)/7),.048,iron,'metal',5)
  }
}

function lockhouse(ctx,d) {
  d.block(0,-1.74,-9.4,137.826,7.517,12.903,slate,'stone',1.175)
  d.block(0,4.51,-8.911,136.31,.508,12.941,0x7b5963,'metal',.163)
  d.block(0,5.013,-10.069,137.156,1.337,14.17,dark)
  d.block(0,6.265,-9.783,137.471,.417,14.423,stone)
  d.block(0,6.643,-9.739,137.551,.19,14.522,brass,'metal')
  for(const s of [-1,1]) {
    // Twin spillways separated by the clock house.
    d.at(s*24.815,0,0,0,()=>{
      d.block(0,-.723,-3.092,30.83,9.021,1.813,0x1a1a2c,'metal')
      for(let j=-6;j<=6;j++){
        d.block(j*2.239,-.66,-1.792,.339,8.794,.786,0x593241,'metal')
        d.panel(j*2.239,.462,-1.371,.066,5.976,copper,'metal')
        if(j===6)continue
        for(const y of [.11,2.571,5.006]){
          d.rod([j*2.239,y,-1.708],[(j+1)*2.239,y+2.407,-1.708],.134,0x4b3041,'metal',4)
          d.rod([(j+1)*2.239,y,-1.711],[j*2.239,y+2.407,-1.711],.126,0x63323b,'metal',4)
        }
      }
      for(const y of [-.078,2.369,4.808,7.277]) {
        d.block(0,y,-1.52,30.012,.336,.479,0x6c4040,'metal')
        d.block(0,y+.308,-1.381,30.066,.064,.308,0xc47f59,'metal')
      }
      d.block(0,8.107,-3.181,31.94,.664,4.884,0x6c4b4e,'metal')
      d.block(0,8.765,-3.062,31.771,.243,4.769,0xa97656,'metal')
      railing(d,-15.761,15.761,9.006,-.864,.837,.48)
      for(let j=-2;j<=2;j++)post(ctx,d,j*6.241,9.008,-.887,2.794,0xffc269,1.088,4.087)
    })
    for(const x of [9.347,40.187,51.815])d.at(s*x,0,-3.441,0,()=>{
      const w=x>48?5.567:5.033,k=x<40?1.316:1
      d.solid(0,-1.417,0,rectangle(w,6.472,.529),7.474,0x4c4057,'stone',.891)
      d.block(0,5.914,0,w*.952,.714,6.411,0x735057,'metal',.396)
      d.block(0,6.594,0,w*.883,8.767*k,5.704,0x534057,'stone',.481)
      const H=6.594+8.767*k
      d.block(0,H-.427,0,w,.638,5.934,0x875d52,'metal',.42)
      for(let i=-2;i<=2;i++) {
        d.block(i*.613,6.837,2.914,.239,H-7.326,.437,0x956655,'metal')
        d.panel(i*.613,H-3.451,3.142,.102,2.789,0xffbd63,'lamp')
      }
      d.column(0,H+.117,0,1.277,1.881,tint(gold,1.576),'lamp',1.267,8)
      d.column(0,H+1.941,0,1.627,1.077,copper,'metal',.262,8)
      d.column(0,H+2.944,0,.188,1.832,0x9d6959,'metal',.086,8)
      for(let j=0;j<8;j++)d.column(1.269*sin(j*HALF/2),H,1.269*cos(j*HALF/2),.089,2.023,iron,'metal',.074,5)
      glint(ctx,d,0,H+1.22,0,gold,2.019,7.458,.577)
      glint(ctx,d,0,2.23,2.1,red,.673,2.671,.441)
    })
  }
  d.block(0,-1.049,-6.473,16.643,24.313,13.594,0x49334b,'stone',.791)
  for(const [w,u,y,h,col] of [[16.46,12.2,6.38,.314,copper],[16.171,13.703,9.425,.266,brass],[16.029,13.819,18.941,.318,copper],[14.933,12.741,22.734,2.294,stone],[10.883,10.978,24.938,1.734,0x91645d],[7.862,9.759,26.592,1.789,0x4a3146]])
    d.block(0,y,-5.822,w,h,u,col,'stone',.343)
  for(let i=-3;i<=3;i++) {
    d.block(i*1.069,22.698,.386,.556,6.739-Math.abs(i)*.658,.738,0x865750,'metal',.074)
    d.block(i*1.069,24.095,.793,.205,5.259-Math.abs(i)*.661,.094,gold,'lamp')
  }
  for(const s of [-1,1]) {
    d.block(s*6.973,1.031,.241,.611,22.123,.701,0x895858,'metal')
    d.block(s*6.969,2.872,.608,.157,16.941,.106,brass,'metal')
    d.block(s*6.043,4.55,.314,.519,18.625,.71,copper,'metal')
  }
  d.block(0,6.557,.426,12.156,2.529,.419,dark,'metal')
  legend(d,'NORTH QUAY',0,6.779,.657,10.886,2.093,tint(pearl,1.483))
  legend(d,'GATE   II',0,3.057,.442,6.667,1.461,gold)
}

function lockClock(ctx,d,root,x,z) {
  const y=16.232
  for(const [r,front,c,s] of [[5.927,.727,dark,'metal'],[5.681,.919,brass,'metal'],[5.329,1.119,iron,'metal'],[5.16,1.247,0x311629,'metal'],[4.877,1.303,0xffb557,'lamp']])
    wheel(d,0,y,front,r,.376,c,s,64)
  hoop(d,0,y,1.337,4.697,.084,0x834737,'metal',64)
  hoop(d,0,y,1.347,3.86,.041,0x8c4b42,'metal',64)
  hoop(d,0,y,1.347,3.68,.071,0x8c4b42,'metal',64)
  for(let i=0;i<60;i++) {
    const a=i*TAU/60,k=i%5===0,w=k?.106:.043
    const at=(r,a2=w)=>[r*sin(a)+cos(a)*a2,y+r*cos(a)-sin(a)*a2,1.365]
    d.face([at(k?3.816:4.347,-w),at(k?3.816:4.347),at(4.657),at(4.657,-w)],dark,'dark')
    if(k){
      const r=i%15===0?2.13:3.11
      d.face([at(r,0),at(3.47,.154),at(3.713,0),at(3.47,-.154)],0x713928,'metal')
      d.rod(at(4.954,0),at(5.666,0),.084,0xffc46e,'lamp',5)
    }
  }
  glint(ctx,d,0,y,1.381,gold,2.693,13.341,.266)
  function hand(name,len,w,v,c) {
    const q=new Draft(ctx.materials,'North Quay • '+name)
    q.face([[-w,-.616,0],[w,-.616,0],[w*.62,len-.433,0],[0,len,0],[-w*.62,len-.433,0]],c,'dark')
    q.face([[0,len*.536,.026],[w*1.269,len*.634,.026],[0,len*.739,.026],[-w*1.269,len*.634,.026]],c,'dark')
    const m=q.finish(root)
    m.position.set(x,y,z+v)
    return m
  }
  const hour=hand('hour',3.128,.151,1.387,dark)
  const minute=hand('minute',4.316,.11,1.432,dark)
  const second=hand('escapement',4.337,.041,1.492,0x9a243a)
  wheel(d,0,y,1.541,.239,.196,iron,'metal',16)
  ctx.updates.push(()=>{
    const time=openingTime+ctx.clock.elapsed
    hour.rotation.z=-time*TAU/43200
    minute.rotation.z=-time*TAU/3600
    second.rotation.z=-ctx.clock.tick*TAU/60
  })
}

// A travelling crane is built from two offset planes of bracing. A weighted
// short arm and fixed reeving on the opposite side keep the silhouette square.
export function crane(ctx,d,x,y,z,a,scale=1) {
  d.at(x,y,z,a,()=>{
    const w=scale, beam=(p,q,r,c)=>d.rod(p.map(t=>t*w),q.map(t=>t*w),r*w,c,'metal',5)
    for(const s of [-1,1]) {
      for(const t of [-1,1]){
        beam([s*3.671,0,t*2.456],[s*1.88,6.846,t*1.87],.264,claret)
        beam([s*3.45,.643,t*2.389],[-s*1.913,6.227,t*1.941],.119,0x6c3d41)
      }
      beam([0,7.674,1.538*s],[-2.344,18.879,.524*s],.212,claret)
      beam([-4.63,7.725,1.5*s],[-2.344,18.879,.524*s],.183,0x985341)
      beam([-7.91,8.171,1.28*s],[-2.344,18.879,.524*s],.054,copper)
      beam([-2.344,18.879,.524*s],[16.131,15.956,.833*s],.059,brass)
      beam([-2.344,18.879,.524*s],[5.314,12.219,1.058*s],.054,copper)
      for(let i=0;i<8;i++) {
        const node=(j,h)=>[2.069+1.753*j,8.101+.852*j+h,s*(1.259-j*.054)]
        beam(node(i,0),node(i+1,0),.138,0x794139)
        beam(node(i,1.167),node(i+1,1.167),.113,0xb96546)
        beam(node(i,0),node(i+1,1.167),.069,0x914837)
        beam(node(i,0),node(i,1.167),.057,copper)
      }
      beam([16.092,15.344,s*.331],[16.092,6.038,s*.214],.041,dark)
      beam([16.092,5.958,s*.236],[16.092,5.198,0],.141,brass)
      beam([-2.34,18.879,.524*s],[-2.34,18.879,-.524*s],.107,0xaf6344)
    }
    d.block(0,6.47*w,0,9.644*w,.726*w,5.112*w,0x562b39,'metal',.194)
    d.column(0,7.201*w,0,2.819*w,.662*w,0x82473e,'metal',2.739*w,10)
    d.block(-2.637*w,7.763*w,0,10.57*w,.769*w,3.616*w,copper,'metal',.173)
    d.block(-5.838*w,8.283*w,0,3.812*w,2.368*w,3.314*w,0x503247,'metal',.15)
    d.block(.29*w,8.393*w,0,1.81*w,2.147*w,2.329*w,0xb36747,'metal',.109)
    d.block(.29*w,9.233*w,0,1.94*w,.849*w,2.397*w,0xffb357,'lamp',.104)
    d.block(.304*w,10.457*w,0,2.226*w,.224*w,2.471*w,iron,'metal',.086)
    d.block(16.112*w,15.291*w,0,.533*w,.73*w,1.947*w,copper,'metal')
    d.column(-2.34*w,18.849*w,0,.114*w,.427*w,tint(red,1.906),'lamp',.137*w,8)
    glint(ctx,d,-2.34*w,19.112*w,0,red,.868,3.822,.628)
    glint(ctx,d,.29*w,9.526*w,0,gold,.906,3.247,.481)
  })
}

function cargo(ctx,d) {
  const r=random(49411)
  d.block(0,-2.612,-19,153.711,4.014,27.336,0x31334f,'stone',.893)
  d.block(0,1.389,-18.826,155.716,.341,27.791,0x8d5a57)
  d.block(0,1.683,-18.796,154.061,.173,27.787,0x664552)
  for(let j=-5;j<=5;j++) {
    const u=j*10.539
    d.block(u,-1.171,-5.033,1.181,2.954,1.247,0x403142,'stone',.147)
    post(ctx,d,u,1.866,-5.398,3.412,0xffc272,1.061,4.771)
    for(let k=0;k<5;k++) {
      const height=1+Math.floor(r()*3)
      for(let i=0;i<height;i++){
        const x=u+k*1.771-3.747
        d.block(x,1.889+i*1.568,-11.44-j%3,1.736,1.513,2.118,i%2?0x814142:0x67393e,'stone',.062)
        d.panel(x,2.107+i*1.568,-10.361-j%3,1.372,.967,i%2?0x492732:0x6b3a3e)
        d.rod([x-.641,2.143+i*1.568,-10.306-j%3],[x+.645,3.035+i*1.568,-10.306-j%3],.046,0xb07a57,'metal',4)
      }
    }
  }
  for(const u of [-29.51,29.51])crane(ctx,d,u,1.901,-17.472,u>0?Math.PI+.39:-.541,1.437)
  for(let j=-2;j<=2;j++){
    const u=25*j
    d.block(u,1.77,-32.946,23.948,9.462,16.411,masonry)
    const hi=15+j%2
    d.face([[u-11.976,11.17,-24.722],[u+11.976,11.17,-24.722],[u,hi,-24.722]],0x533141)
    for(const s of [-1,1]){
      const p=[[u,hi,-24.571],[u+12.373*s,11.134,-24.571],[u+12.373*s,11.134,-41.533],[u,hi,-41.533]]
      d.face(s>0?p:p.reverse(),0x4c3a4b,'metal')
      d.rod(p[0],p[1],.123,0xd68858,'metal',5)
    }
    for(let i=-4;i<=4;i++){
      const x=u+i*2.453
      d.panel(x,8.311,-24.698,2.184,1.981,tint(gold,.246+.793*r()),'lamp')
      d.panel(x,8.301,-24.659,.137,2.109,dark)
      d.panel(x,9.388,-24.645,2.281,.119,dark)
    }
  }
  d.block(0,10.717,-24.323,18.941,3.069,.666,0x161428,'metal')
  legend(d,'SOUTH POINT',0,10.989,-23.947,17.482,2.487,tint(pearl,1.271))
}

export function basins(ctx,root) {
  for(const s of [-1,1]) {
    const z=s*(riverLimit+.23), x=riverX(z)
    const d=new Draft(ctx.materials,s<0?'North Quay • the tidal lock':'South Point • freight yard')
    const parent=new THREE.Group()
    parent.name=d.name
    root.add(parent)
    d.at(x,0,z,s<0?0:Math.PI,()=>{
      boom(ctx,d)
      if(s<0)d.at(0,0,-1.833,0,()=>{
        lockhouse(ctx,d)
        lockClock(ctx,d,parent,x,z-1.833)
      })
      else cargo(ctx,d)
    })
    d.finish(parent)
    ctx.updates.push(()=>{
      const p=ctx.camera.position
      parent.visible=s*p.z>97&&p.x>145
    })
  }
}
