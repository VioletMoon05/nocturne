import { edition } from './streetwear.js'
import * as THREE from 'three'
import { Form, sin, cos, smooth, TAU } from './form.js'
import { reach } from './reach.js'

const span=(t,a,b,r)=>smooth((t-a)/r)*smooth((b-t)/r)
const navy=0x15203d,ink=0x211828,copper=0x86482b,amber=0xde994a
const ivory=0xecc794,red=0x962b31
const sides=[-1,1]

function bind(house,f,name,root,material=house.cloth) {
  const mesh=new THREE.Mesh(f.surface(),material)
  mesh.name=name
  root.add(mesh)
  house.release.push(()=>{mesh.removeFromParent();mesh.geometry.dispose()})
  return mesh
}

function folio(house,reader) {
  const f=new Form()
  const mat=house.ink(0xffffff,{lit:.659,vertexColors:true,side:THREE.DoubleSide,rim:.075,emissive:.094})
  // The inkwork spans two folded leaves. A small map of the winter
  // constellations is bound opposite a gilt initial and verse.
  function page(f,s,moving=false) {
    const point=(x,z,y=0)=>[s*x,.21*x+.011*sin(16*x)+y,z]
    function bar(x,z,w,h,col,y){
      f.patch([point(x,z,y),point(x,z+h,y),point(x+w,z+h,y),point(x+w,z,y)],col,s<0)
    }
    if(!moving){
      bar(0,-.135,.18,.271,navy,-.026)
      bar(.152,-.121,.015,.242,copper,-.025)
      for(const sign of sides) {
        const z=sign*.128
        f.patch([point(0,z,-.024),point(.17,z,-.024),point(.17,z),point(0,z)],0xb58d60,sign<0)
        f.patch([point(.17,-.128,-.024),point(.17,.128,-.024),
          point(.17,.128),point(.17,-.128)],ivory)
        bar(0,z-.0007,.169,.0011,copper,.001)
      }
    }
    for(let i=0;i<8;i++)bar(i*.0211,-.128,.02116,.256,moving?0xffdaa4:ivory,0)
    for(const z of [-.111,.099,.104])bar(.018,z,.134,.002,red,.002)
    bar(.04,.081,.083,.008,ink,.002)
    if(s<0||moving){
      for(let k=0;k<18;k++) {
        const r=k<4?.034:0
        bar(.021+r,.064-k*.0091,.115-r+.008*cos(k*2.55),.0034,0x5b372a,.002)
      }
      bar(.02,.036,.026,.03,red,.002)
      bar(.026,.04,.005,.022,ivory,.003)
    }else{
      bar(.023,-.08,.123,.15,navy,.002)
      const star=(u,v,n,stroke) => {
        for(let k=0;k<n;k++){
          const a=k*TAU/n,b=(k+1)*TAU/n
          const p=(a,r)=>point(u+cos(a)*r,v+sin(a)*r,.003)
          f.patch([p(a,.017),p(b,.017),p(b,stroke),p(a,stroke)],amber)
        }
      }
      star(.083,.019,12,.003)
      for(let k=0;k<24;k++)bar(.027+.111*(.5+.5*cos(k*1.44)),.054-.129*((k*.773)%1),.003,.003,ivory,.0035)
      bar(.039,-.094,.096,.004,red,.002)
    }
  }
  for(const s of sides)page(f,s)
  f.sweep([[0,-.018,-.138],[0,-.018,.137]],.014,0x31233b,8)
  const cover=bind(house,f,'Arcadia • winter stars',reader.mesh,mat)
  const loose=new Form()
  page(loose,1,true)
  const leaf=bind(house,loose,'Arcadia • turning leaf',cover,mat)
  leaf.position.y=.005
  reader.afterPose=(a,time)=>{
    const t=time%12.68
    const move=smooth((t-4.254)/1.424)
    const watch=span(t,8.731,11.675,.829)
    const lift=span(t,3.89,6.71,.54)
    const open=Math.PI*move
    const {bones,rig}=a
    const head=bones[rig.head],chest=bones[rig.chest]
    head.rotation.set(.669-.69*watch+.011*cos(t*4.91),
      .141*sin(t*3.08)+.072*lift-.845*watch,.043*sin(t*1.91))
    chest.rotation.set(.089-.051*watch,-.193*watch,.018*sin(t*2.21))
    cover.position.set(-.02-.026*watch,1.134+.042*lift-.112*watch,.331-.014*lift)
    cover.rotation.set(-.437-.062*lift+.144*watch,-.19*watch,.061*sin(time*.813))
    leaf.rotation.z=open*.862
    leaf.visible=t>3.88&&t<5.794
    const p=cover.position
    for(const s of sides) {
      reach(a,s,[p.x+s*.153,p.y-.046,p.z-.109],[s*.639,-1,-.24],
        [-1.52,-.184*s,.018],1,.501)
    }
    const catchPage=span(t,3.84,6.46,.424)
    // In the model's own frame the reader's left hand is positive X.
    reach(a,1,[p.x+.143*cos(open)+.041,p.y+.146*sin(open)+.049,p.z-.109],
      [.953,-1,-.225],[-1.268,-.657,-.197],catchPage,.381)
    a.speech=watch*span(t,9.53,10.66,.25)*(.539+.382*sin(t*16.808))
  }
}

function ledger(house,clerk) {
  const f=new Form()
  f.sweep([[0,0,0,.0012],[-.007,.012,-.014,.005],[-.072,.104,-.126,.0055]],amber,8)
  f.sweep([[-.067,.098,-.12],[-.074,.107,-.131]],.006,ink,7)
  f.sweep([[-.074,.107,-.131],[-.08,.116,-.139]],.006,red,7)
  const pen=bind(house,f,'Arcadia • pencil',clerk.mesh)
  clerk.afterPose=(a,time)=>{
    const {bones,rig}=a
    const t=time%14.382,pass=t%2.764
    const pause=span(t,8.718,13.979,.923),note=span(pass,0,2.462,.177)
    const chest=bones[rig.chest],head=bones[rig.head]
    const glance=span(t,8.51,13.772,.696)
    chest.rotation.set(.241-.093*pause,-.122-.128*pause,.043*cos(t*1.129))
    head.rotation.set(.59-.637*glance+.046*pause*cos(6.578*time),
      -.006-.604*glance+.048*sin(pass*1.788),-.047+.06*glance)
    const x=-.119+.107*smooth(pass/2.59)+.006*cos(time*24.11)
    const z=.644-.017*((Math.floor(t/2.764)+1)%3)+.0037*sin(31.81*time)
    const height=1.039+.021*(1-note)+.175*pause
    pen.position.set(x-.052*pause,height,z-.147*pause)
    pen.rotation.set(0,.102*pause,.017*sin(t*16.73)+.114*pause)
    reach(a,-1,[pen.position.x-.083,height+.074,pen.position.z-.135],
      [-.681,-.944,-.081],[-1.136,.42,.042],1,.885)
    reach(a,1,[.135,1.084,.507],[.692,-1,-.09],[-1.268,.075,-.105],1,.183)
    a.speech=glance*span(t,10.68,12.178,.429)*(.629+.327*sin(16.788*time))
  }
}

export function bookstore(cast,worker) {
  const house=cast.house
  if(!house?.scene.getObjectByName('Arcadia • books by night'))return
  const dealer=worker('gent',4,44.008,.12,-10.269,0,332,{})
  const browser=worker('gown',4,39.821,.12,-2.61,-.317,335,{size:.959})
  ledger(house,dealer)
  folio(house,browser)
}

// A reporter's leather satchel and a fan of rolled extras. The front
// page is presented spine first, like the copies on the kiosk counter.
export function seller(lot,worker,house) {
  const {x,z,yaw,index}=lot
  const u=.311,v=-.056,side=sin(yaw),front=cos(yaw)
  const a=worker('supper',index===8?4:2,x+u*front+v*side,.12,z-u*side+v*front,yaw-.169,
    278+index,{hat:true,build:.958,size:index===8?.972:.908})
  const f=new Form()
  for(let j=0;j<5;j++){
    const x=-.225+.049*j,z=.232-.023*sin(1.4*j)
    const xt=x+.033*(j-2)
    const tip=[xt,1.254+.021*cos(j),z-.037]
    f.sweep([[x,.929,z],tip],.032,j%2?0xecd3a1:0xefcc97,10)
    f.sweep([[x,.939,z],[x-.011,1.009,z]],.033,0x704a36,9)
    const rim=tip.slice();rim[1]+=.003
    f.sweep([tip,rim],.02,0x9d7b5a,9)
    for(let k=0;k<5;k++) {
      const y=1.064+.021*k
      const t=.454+k*.057
      const dx=x*(1-t)+xt*t,dy=z-.037*t+.031
      f.sweep([[dx-.015,y,dy],[dx+.015,y,dy]],.0019,ink,4)
    }
  }
  f.sweep([[.096,1.479,.075],[.112,1.414,.142],[.036,1.253,.184],
    [-.047,1.151,.194],[-.225,.954,.167]],.014,0x442532,6)
  f.loft([[.777,.166,.072,.227,-.128],[.793,.193,.083,.226,-.133],
    [.967,.188,.096,.23,-.137],[.976,.196,.103,.227,-.135],
    [1.012,.191,.105,.224,-.136]],0x51282a,14)
  for(const i of [-.268,-.09]) {
    f.sweep([[i,.811,.297],[i,.986,.312]],.012,0x271623,6)
    f.oval(i,.914,.322,.015,.015,.004,amber,8,4)
  }
  bind(house,f,'Extra • satchel',a.mesh)
  const sheet=new Form()
  edition(sheet)
  const paper=bind(house,sheet,'Extra • front page',a.mesh,
    house.ink(0xffffff,{vertexColors:true,lit:.47,rim:.16,emissive:.21,side:THREE.DoubleSide}))
  a.afterPose=(a,time)=>{
    const t=(time+index*.531)%11.86
    const rise=span(t,1.021,5.709,.831)
    const shout=span(t,1.485,3.584,.452)+span(t,4.33,5.183,.307)
    const offer=span(t,7.681,10.85,.735)
    const {bones,rig}=a
    const nod=.117*cos(3.211*time)
    const distance=house.camera.position.distanceToSquared(a.position)
    const guest=distance<8?smooth((8-distance)*.153):0
    const courtesy=offer+(1-offer)*guest
    a.speech=shout*(.63+.35*sin(time*14.63))
    bones[rig.head].rotation.set(-.187*shout+.027+.12*offer+nod,
      .623*sin(t*.637)-.173*rise,.051-.063*shout)
    bones[rig.chest].rotation.set(.117*courtesy-.062*shout,.116*sin(time*1.37),-.064*rise)
    reach(a,-1,[-.291,1.109,.253],[-.673,-1,-.291],[-1.277,.987,.224],1,.56)
    const lift=rise*(.429+shout*.086)
    const x=.227+.045*rise-.113*offer
    const y=1.151+lift+.041*courtesy+.011*cos(3.392*time)
    const z=.243+.174*courtesy+.054*rise
    paper.position.set(x+.044,y+.049,z-.019)
    paper.rotation.set(-.231+.161*rise,-.308+.173*sin(time*1.011),-.059+.264*shout)
    reach(a,1,[x+.051,y-.041,z-.083],[.676,-1,-.299],
      [-1.828-.136*rise,-.57,.041],1,.906)
  }
}
