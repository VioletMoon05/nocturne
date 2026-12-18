import * as THREE from 'three'
import { Form, sin, cos, abs, smooth, tint } from './form.js'
import { facing, print } from './tramPaint.js'
import { wetWindows } from './tramSpill.js'

const sides=[-1,1]
const pale=0xa3c2d4,blue=0x446082,pearl=[1.092,1.218,1.336],brass=[1.571,1.127,.651]

function windows() {
  const f=new Form(),alpha=[]
  for(const s of sides) {
    const windscreen=facing(f,0,4.945*s,0,-s)
    windscreen.panel(0,2.2,2.03,.99,blue)
    for(let i=0;i<4;i++)alpha.push(.019)
    const face=facing(f,s*1.069,0,-s,0)
    for(let index=-4;index<=4;index++) {
      const centre=index*.817,glint=.68+.297*cos(index*4.727+s)
      f.grid(6,4,(a,j,i)=>{
        const offset=.055*j
        const u=[-.371,-.344,-.247+offset,-.221+offset,-.182+offset,.327,.371][i]
        return face.at(centre+u,[1.68,1.784,2.307,2.536,2.706][j],.005*cos(3.887*u)*sin(.793*j))
      },(a,j,i)=>{
        const edge=i===0||i===6
        const line=i===3
        const band=[.142,.019,.012,.047,.193][j]
        alpha.push(band+(edge?.091:line?.059*glint:0))
        return tint(j===0?0x8a4b31:0x354369,line?0xb8b6bf:0x996745,glint*(line?.64:j>2?.91:.032))
      },false)
    }
  }
  // Ground the fittings, shoes and luggage on the same transparent pass.
  function contact(x,y,z,rx,rz,k) {
    f.grid(12,2,(a,j)=>{
      const r=[.019,.49,1][j]
      return [x-sin(a)*rx*r,y,z+cos(a)*rz*r]
    },(a,j)=>{
      alpha.push([k,.59*k,0][j])
      return 0x030615
    })
  }
  for(const [x,z]of [[.295,4.217],[-.436,4.417]])contact(x,.666,z,.381,.378,.88)
  for(const [x,z]of [[-.731,2.706],[.731,2.587],[.727,-2.845],[-.742,-.728],[.736,.074]]){
    contact(x*.443,.666,z,.379,.467,.91)
    contact(x*.964,1.111,z,.171,.342,.831)
  }
  for(const [x,z]of [[.757,1.539],[-.757,-.016]])contact(x,1.111,z,.177,.363,.86)
  contact(-.406,.666,-1.576,.324,.359,.936)
  const g=f.surface(),rgb=g.attributes.color.array
  const rgba=new Float32Array(alpha.length*4)
  for(let i=0;i<alpha.length;i++){
    for(let j=0;j<3;j++)rgba[4*i+j]=rgb[i*3+j]
    rgba[4*i+3]=alpha[i]
  }
  g.setAttribute('color',new THREE.BufferAttribute(rgba,4))
  return g
}

// A little silvered likeness in the glass. Leave the dark planes clear so
// the street remains visible through the face under the peak of the cap.
function conductor() {
  const f=new Form()
  const face=facing(f,-1.064,0,1,0)
  const cut=face.shape
  const stroke=(pts,r,c)=>face.line(pts,r,c,.004,5)
  const shade=p=>tint(0x030514,blue,smooth((p[1]-1.729)*3.821))
  cut([[-.267,1.761],[-.219,2.01],[-.161,2.056],[-.072,2.089],[.057,2.067],
    [.187,2.013],[.249,1.799],[.033,1.887]],shade)
  cut([[-.236,1.789],[-.216,2.008],[-.16,2.05],[-.083,2.075],[-.113,2.026],[-.186,1.977]],blue)
  // The silver braid and high collar belong to the old conductor.
  cut([[-.191,1.98],[-.113,2.064],[-.135,2.126],[-.082,2.105],[-.031,2.029]],blue)
  cut([[-.132,2.121],[-.049,2.075],[-.056,2.066]],pale)
  cut([[-.188,1.989],[-.125,2.039],[-.138,2.008]],pale)
  cut([[-.078,2.098],[-.029,2.078],[.03,1.933],[.04,1.816],[-.081,2.008],[-.126,2.037]],blue)
  cut([[-.064,2.111],[-.012,2.081],[.026,1.988],[.032,1.946],[-.081,2.06]],pale)
  cut([[.037,1.944],[.056,2.058],[.086,2.075],[.108,2.039]],pale)
  cut([[-.011,2.071],[.054,2.068],[.037,2.039]],brass)
  cut([[-.006,2.038],[.021,2.014],[.017,1.982]],blue)
  cut([[-.06,2.097],[-.036,2.136],[.048,2.1],[.057,2.06],[-.027,2.084]],blue)
  cut([[-.083,2.207],[-.089,2.264],[.097,2.283],[.093,2.226],[.126,2.183],
    [.094,2.178],[.086,2.112],[.048,2.098],[-.03,2.113]],blue)
  cut([[.046,2.238],[.089,2.24],[.079,2.222],[.124,2.183],[.084,2.185],[.061,2.204]],0x90acc0)
  cut([[-.018,2.187],[.023,2.175],[.062,2.123],[.025,2.121]],0x5185b3)
  cut([[.013,2.224],[.043,2.226],[.066,2.221],[.045,2.217]],pearl)
  cut([[.061,2.155],[.093,2.16],[.079,2.152]],pale)
  cut([[.052,2.104],[.087,2.116],[.077,2.11]],pearl)
  cut([[-.066,2.214],[-.089,2.209],[-.079,2.177],[-.059,2.17]],pale)
  cut([[-.087,2.228],[-.073,2.151],[-.048,2.131],[-.082,2.114],[-.123,2.147]],0x405474)
  cut([[-.076,2.237],[-.093,2.216],[-.107,2.158],[-.126,2.144],[-.116,2.201]],0x69819c)
  cut([[-.106,2.209],[-.151,2.275],[-.092,2.328],[.067,2.344],[.124,2.32],
    [.092,2.247],[-.01,2.227]],blue)
  cut([[-.152,2.275],[-.092,2.334],[.065,2.346],[.091,2.336],[-.071,2.319]],pale)
  cut([[-.099,2.228],[.086,2.267],[.094,2.258],[-.093,2.22]],brass)
  cut([[-.062,2.219],[.088,2.25],[.158,2.238],[.031,2.234]],pale)
  stroke([[.056,2.315],[.037,2.316],[.03,2.301],[.035,2.286],[.055,2.283],[.069,2.297]],.003,pearl)
  stroke([[-.211,2.001],[-.175,2.037],[-.106,2.062]],.004,brass)
  stroke([[-.184,1.998],[-.16,2.021],[-.115,2.04]],.003,pale)
  stroke([[-.177,2.003],[-.151,1.931],[-.102,1.908],[-.047,1.91]],.0027,pale)
  stroke([[-.169,2.001],[-.146,1.955],[-.104,1.934],[-.056,1.934]],.0024,brass)
  for(let j=0;j<3;j++)face.disc(-.047,1.973-.068*j,.009,j===2?blue:pale,.006,7)
  // The conductor's gloved hand lifts one ticket into the pool of light.
  cut([[.168,1.779],[.243,1.831],[.227,2.012],[.169,2.027],[.145,1.911]],shade)
  cut([[.195,1.82],[.235,1.839],[.225,2.017],[.209,2.006]],blue)
  cut([[.169,2.012],[.215,2.001],[.219,2.027],[.166,2.036]],pale)
  cut([[.163,2.035],[.13,2.082],[.15,2.104],[.182,2.105],[.215,2.076],[.21,2.031]],blue)
  const ticket={shape:(pts,c)=>cut(pts.map(([u,v])=>[.143+u*.071-v*.024,2.084+u*.019+v*.083]),c)}
  ticket.shape([[0,0],[1,0],[1,1],[0,1]],[.763,.412,.12])
  for(const y of [.051,.911])ticket.shape([[.046,y],[.954,y],[.954,y+.051],[.046,y+.051]],brass)
  print(ticket,'24',.5,.542,.776,.383,brass,0,.192)
  for(let i=1;i<5;i++) {
    const u=i*.19
    ticket.shape([[u,.16],[u+.091,.16],[u+.091,.208],[u,.208]],brass)
  }
  stroke([[.151,2.104],[.147,2.088],[.163,2.073]],.006,pale)
  for(let j=0;j<3;j++)stroke([[.205,2.092-j*.011],[.187,2.087-j*.01],[.174,2.079-j*.009]],.005,pale)
  for(const [u,y,r]of [[.251,2.286,.019],[-.155,2.168,.013],[.019,2.437,.016],[-.227,2.372,.025]]) {
    for(const s of sides) {
      cut([[u-r*.219,y],[u,y+s*1.611*r],[u+r*.219,y]],pearl)
      cut([[u,y-r*.221],[u+r*s,y],[u,y+r*.221]],pale)
    }
  }
  return f.surface()
}

export function reflections(ink,carriage) {
  const panes=new THREE.Mesh(windows(),ink(0xffffff,{
    name:'24 • window rain',vertexColors:true,transparent:true,depthWrite:false}))
  const paneTime=wetWindows(panes.material)
  panes.name='24 • interior windows'
  const ghost=new THREE.Mesh(conductor(),ink(0xffffff,{
    name:'24 • punched ticket',vertexColors:true,transparent:true,depthWrite:false,
    side:THREE.DoubleSide,blending:THREE.AdditiveBlending}))
  ghost.name='24 • conductor in the glass'
  ghost.material.forceSinglePass=true
  ghost.visible=false
  carriage.add(panes,ghost)
  return {
    update(x,time){
      paneTime.value=time
      const t=(x+24)/11.26
      ghost.visible=abs(t)<1
      if(!ghost.visible)return
      ghost.position.set(0,.009*sin(2.06*time),2.378+.081*t)
      const light=.5-.5*cos(9.11*t)
      ghost.material.opacity=(.141+.112*light)*smooth(1.83*(1-abs(t)))
    },
    dispose(){
      panes.geometry.dispose()
      ghost.geometry.dispose()
    }
  }
}
