import * as THREE from 'three'
import { BLACK, BRONZE, BRASS, CREAM, WINE, TAU, cos, sin, random, tint, rounded } from './draft.js'
import { lamp, rose, fan } from './ornament.js'
import { label } from './finishes.js'
import { openingTime } from './movement.js'
import { deskBell, fountainPen, guestBook, portage } from './opalRegister.js'
import { readingLamp } from './opalUpholstery.js'

const oxblood=0x47132a, walnut=0x422934, gilt=0xa26a48, dark=0x080d1b
const bone=0xb7a8a9, sapphire=0x1e3754
const uv=[[0,0],[1,0],[1,1],[0,1]]

function pool(d,x,y,z,w,h,col) {
  d.face([[x-w,y,z+h],[x+w,y,z+h],[x+w,y,z-h],[x-w,y,z-h]],col,'bloom',uv)
}

function tile(d,w,h,n,m,pigment,other) {
  const dx=w/n,dz=h/m
  for(let i=0;i<n;i++) for(let j=0;j<m;j++) {
    const x=-w*.5+i*dx,z=7.57-h*.5+j*dz
    const c=(i+j)%2===0?pigment:other
    d.face([[x,.019,z+dz-.011],[x+dx-.011,.019,z+dz-.011],[x+dx-.011,.019,z],[x,.019,z]],c,'marble')
  }
}

function standingLamp(ctx,d,x,z) {
  d.column(x,.008,z,.236,.101,bronze,'metal',.186,12)
  d.column(x,.104,z,.129,.123,walnut,'metal',.051,8)
  d.column(x,.226,z,.037,1.427,gilt,'metal',.031,10)
  d.column(x,1.639,z,.086,.196,BRONZE,'metal',.219,12)
  if(ctx.art)d.at(x,0,z,0,()=>readingLamp(d))
  else d.column(x,1.828,z,.205,.566,0xf0a15e,'shade',.343,12)
  d.ring(x,2.392,z,.342,.013,bronze,'metal',12)
  for(let i=0;i<12;i++) {
    const a=i*TAU/12,u=sin(a),v=cos(a)
    d.rod([x+.21*u,1.831,z+.21*v],[x+.344*u,2.392,z+.344*v],.011,BRONZE,'metal',4)
  }
  lamp(ctx,...d.world(x,2.191,z),0xff9744,2.235,.413,3.126,1.13)
}

const bronze=0x744039
function casework(d,x,y,z,w,h,dep,c) {
  d.block(x,y,z,w,h,dep,c,'velvet',.029)
  if(d.materials.opalLetter)portage(d,x,y,z+dep*.5+.0015,w,h)
  d.block(x,y+h*.69,z,w+.013,.016,dep+.013,0x2c1e2a,'metal',.029)
  for(const s of [-1,1]) {
    d.block(x+s*w*.331,y-.006,z,.031,h+.011,dep+.017,0x453039,'metal')
    d.block(x+s*w*.331,y+h*.526,z+dep*.5,.056,.072,.019,BRASS,'metal')
    d.block(x+s*.079,y+h*.433,z+dep*.5+.022,.022,.078,.036,BRONZE,'metal')
    for(const t of [-1,1]) d.block(x+s*(w*.5-.018),y+.008,z+t*(dep*.5-.021),.057,.043,.062,gilt,'metal',.013)
  }
  d.block(x,y+h*.438,z+dep*.5+.048,.161,.026,.027,BRONZE,'metal')
}

function luggage(ctx,d,x,z,a,obstacle) {
  d.at(x,0,z,a,()=>{
    for(const s of [-1,1]) for(const t of [-1,1]) d.rod([.52*s,.094,.253*t],[.52*s,.094,.253*t+.061],.084,BLACK,'metal',10,.084,true)
    d.block(0,.166,0,1.288,.109,.764,gilt,'metal',.081)
    d.block(0,.25,0,1.251,.036,.723,oxblood,'velvet',.081)
    const arc=[]
    for(let i=0;i<=18;i++) arc.push([.58*cos(i*Math.PI/18),1.641+.391*sin(i*Math.PI/18),0])
    d.chain(arc,.029,BRASS,'metal',6)
    for(const s of [-1,1]) {
      d.column(s*.581,.26,0,.031,1.392,BRASS,'metal',.029,8)
      d.column(s*.581,.264,0,.051,.182,BRONZE,'metal',.043,8)
    }
    d.ball(0,2.106,0,.058,.083,.058,BRASS,'metal',8)
    casework(d,0,.293,0,1.008,.326,.613,0x71392d)
    casework(d,-.06,.631,0,.841,.264,.539,0x251b2a)
    casework(d,-.148,.901,0,.556,.219,.419,0x813932)
    d.disc(0,.024,0,.849,.475,BLACK,'shadow')
  })
  obstacle(ctx,d,x,z,1.371,1.961,.889)
}

function bell(d,x,y,z) {
  if(d.materials.opalLetter)return deskBell(d,x,y,z)
  d.column(x,y,z,.09,.017,0x372837,'metal',.087,12)
  d.ball(x,y+.034,z,.069,.052,.069,BRASS,'metal',12)
  d.column(x,y+.074,z,.008,.033,BRONZE,'metal',.008,6)
  d.column(x,y+.103,z,.019,.011,BRASS,'metal',.023,8)
}

function ledger(d,x,y,z) {
  d.at(x,y,z,.29,()=>{
    if(d.materials.opalLetter)return guestBook(d)
    d.block(0,0,0,.464,.021,.293,0x411227,'velvet')
    d.block(0,.02,0,.443,.022,.277,0xc5ad83,'stone')
    d.block(0,.041,0,.009,.004,.277,0x684c3d,'metal')
    for(const s of [-1,1]) for(let i=0;i<10;i++)
      d.block(s*.113,.044,i*.022-.091,.177,.001,.0022,0x75524b,'dark')
  })
  if(d.materials.opalLetter)return fountainPen(d,x+.409,y,z)
  d.column(x+.409,y,z,.034,.011,BRONZE,'metal',.032,8)
  d.rod([x+.403,y+.009,z],[x+.474,y+.151,z-.039],.007,BRASS,'metal',6,.005)
}

function banker(ctx,d,x,y,z) {
  d.column(x,y,z,.116,.022,bronze,'metal',.101,12)
  d.column(x,y+.022,z,.069,.051,gilt,'metal',.028,8)
  d.column(x,y+.073,z,.014,.271,BRASS,'metal',.014,8)
  d.rod([x-.163,y+.341,z],[x+.163,y+.341,z],.019,gilt,'metal',6)
  d.ball(x,y+.348,z+.037,.153,.069,.081,0x176359,'metal',12)
  d.ball(x,y+.308,z+.041,.139,.03,.071,0xffdfa1,'lamp',10)
  lamp(ctx,...d.world(x,y+.296,z+.048),0xffbc72,.889,.37,1.391,1.18)
}

function wallClock(d,x,y,z,city) {
  d.rod([x,y,z-.219],[x,y,z+.052],.417,BRONZE,'metal',32,.416,true)
  d.rod([x,y,z+.052],[x,y,z+.062],.403,BRASS,'metal',32,.404,true)
  d.rod([x,y,z+.062],[x,y,z+.071],.385,0xefba7b,'shade',32,.385,true)
  for(let i=0;i<12;i++) {
    const a=i*TAU/12,u=sin(a),v=cos(a)
    d.rod([x+.305*u,y+.305*v,z+.079],[x+.363*u,y+.363*v,z+.079],.012,BLACK,'metal',4)
  }
  d.ball(x,y,z+.107,.032,.032,.024,BRONZE,'metal',8)
  d.block(x,y-.692,z-.102,.782,.192,.191,gilt,'metal',.016)
  d.block(x,y-.681,z,.755,.171,.033,0x0e1426,'velvet',.009)
  label(d,48+city,x,y-.675,z+.02,.742,.155,0xffdd93)
}

function hotelTime(ctx,d) {
  const offsets=[-3,-1,0,5,6,14]
  const centers=[-5.789,-4.933,-4.077,4.077,4.933,5.789]
  const y=3.481,z=2.394
  const hands=new THREE.InstancedMesh(new THREE.BoxGeometry(),ctx.ink(0xffffff),18)
  hands.name='The concierge • six time zones'
  hands.position.set(...d.world(0,y,z+.089))
  hands.boundingSphere=new THREE.Sphere(new THREE.Vector3(),6.25)
  hands.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  const m=new THREE.Matrix4()
  const enamel=new THREE.Color(dark),vermilion=new THREE.Color(0xb22b25)
  for(let i=0;i<6;i++){
    wallClock(d,centers[i],y,z,i)
    for(let n=0;n<3;n++)hands.setColorAt(i*3+n,n===2?vermilion:enamel)
  }
  ctx.scene.add(hands)
  function hand(i,n,angle,w,h) {
    const u=sin(angle),v=cos(angle)
    const len=n===2?h+.079:h
    const r=h-len*.5
    m.set(v*w,u*len,0,centers[i]+u*r, -u*w,v*len,0,v*r, 0,0,.007,n*.009, 0,0,0,1)
    hands.setMatrixAt(3*i+n,m)
  }
  ctx.updates.push(()=>{
    const eye=ctx.camera.position
    hands.visible=eye.y<12 && Math.abs(eye.x)<24 && Math.abs(eye.z-3)<42
    if(!hands.visible)return
    const t=ctx.clock.elapsed,tick=ctx.clock.tick
    for(let i=0;i<6;i++){
      hand(i,0,(openingTime+t+3600*offsets[i])*TAU/43200,.036,.212)
      hand(i,1,(openingTime+t)*TAU/3600,.022,.299)
      hand(i,2,tick*TAU/60,.011,.333)
    }
    hands.instanceMatrix.needsUpdate=true
  })
}

export function hotelDetails(ctx,d,obstacle) {
  hotelTime(ctx,d)
  d.solid(0,.017,9.291,rounded(6.524,5.274,.514),.009,0x381428,'velvet')
  for(const s of [-1,1]) {
    for(const offset of [.019,.142]) {
      d.block((3.109-offset)*s,.026,9.291,.032,.007,4.615,gilt,'metal')
      d.block(0,.026,9.291+s*(2.459-offset),5.936,.007,.033,gilt,'metal')
    }
    for(let i=0;i<7;i++) {
      d.at(2.823*s,.029,7.368+i*.646,Math.PI/4,()=>d.block(0,0,0,.146,.009,.146,bronze,'metal'))
    }
    d.disc(8.729*s,.021,7.719,.681,.576,BLACK,'shadow')
    d.disc(8.729*s,.021,5.654,2.11,1.082,BLACK,'shadow')
    standingLamp(ctx,d,10.871*s,5.966)
    obstacle(ctx,d,10.871*s,5.966,.464,2.44,.464,true)
    banker(ctx,d,2.469*s,1.153,5.481)
    for(let i=-3;i<=3;i++) d.block(s*8.84+i*.616,1.04,2.237,.051,3.667-.4*Math.abs(i),.221,bronze,'metal')
    if(!d.materials.opalLetter)d.at(8.729*s,0,5.63,0,()=>{
      for(const u of [-1,1]) d.block(u*1.461,.399,0,.248,.613,1.191,0x40142a,'velvet',.111)
      for(let j=-4;j<=4;j++) d.block(j*.277,.875,-.32,.019,.329,.063,bronze,'metal')
    })
  }
  rose(d,0,.028,9.291,1.809,.464,32,0x936050)
  ledger(d,-.531,1.153,5.702)
  bell(d,.393,1.153,5.792)
  luggage(ctx,d,-8.753,10.671,-.312,obstacle)
  d.disc(0,.018,5.491,3.836,.93,BLACK,'shadow')
}

// A bent sheet of plate glass follows the dark end ribs. Low front profile
// leaves the long sightline to the arched shelves intact.
function vitrine(d) {
  d.at(-2.901,1.176,4.696,0,()=>{
    const half=.852
    const lip=rounded(1.759,.522,.055)
    d.solid(0,0,0,lip,.018,0x161329,'stone',.953)
    d.solid(0,.018,0,lip,.038,walnut,'velvet')
    d.solid(0,.056,0,lip,.005,0xb67f5c,'metal')
    d.solid(0,.061,0,lip,.016,0x221321,'velvet',.989)
    const profile=x=>{
      const line=[[x,.082,.234],[x,.239,.234]]
      for(let i=1;i<=9;i++){
        const a=TAU*i/36
        line.push([x,.239+.229*sin(a),.005+.229*cos(a)])
      }
      return [...line,[x,.468,-.22],[x,.076,-.22]]
    }
    const left=profile(-half),right=profile(half)
    for(let j=1;j<left.length;j++){
      d.face([left[j-1],right[j-1],right[j],left[j]],0x526a93,'glass')
    }
    d.face(left,0x5d77a4,'glass')
    d.face([...right].reverse(),0x5d77a4,'glass')
    for(const s of [-1,1]){
      const row=profile(s*(half+.002))
      d.chain(row,.017,0x281925,'metal',7)
      d.chain(profile(s*(half+.018)),.006,gilt,'metal',5)
      d.block(s*half,.074,.227,.063,.045,.055,bronze,'metal',.011)
    }
    for(const j of [0,10,11]) {
      d.rod(left[j],right[j],j===11?.014:.008,bronze,'metal',6)
    }
    d.block(0,.076,-.211,.023,.387,.014,bronze,'metal')
    // Three different silhouettes, cut sponge on a stemmed stand,
    // a low tart and a small chocolate pastry.
    for(let i=0;i<3;i++){
      const x=(i-1)*.551,r=i===2?.118:.144
      const base=[.075,.038,.126][i],rise=[.111,.046,.097][i],y=base+.098
      d.column(x,.077,0,r*.787,.012,bone,'stone',r*.869,12)
      d.column(x,.089,0,.039,base-.01,gilt,'metal',.018,7)
      d.column(x,y-.019,0,r*.965,.019,bone,'stone',r*1.2,14)
      if(i===1){
        d.column(x,y,0,r*.923,rise,0x834426,'stone',r,16)
        d.column(x,y+rise,0,r,.009,0x995c35,'stone',r*.992,16)
        d.disc(x,y+rise+.01,0,r*.8,r*.8,0x7b242c,'velvet',16)
        for(let k=0;k<7;k++){
          const a=k*TAU/7
          d.ball(x+r*.535*sin(a),y+rise+.011,r*.535*cos(a),.026,.016,.026,0x7c1923,'metal',5)
        }
      }else{
        const body=i===0?0x7e4133:0x381421
        const glaze=i===0?0xbc9073:0x452328
        const layers=[[0,body],[rise*.434,0xae6954],[rise*.531,body],[rise,glaze],[rise+.017]]
        const q=(k,h)=>[x+r*cos(k*TAU/14+.707),y+h,r*sin(k*TAU/14+.707)]
        const end=i===0?12:14
        for(let j=0;j<4;j++){
          const [h,c]=layers[j],h1=layers[j+1][0]
          for(let k=0;k<end;k++)d.face([q(k,h),q(k,h1),q(k+1,h1),q(k+1,h)],c,'stone')
          if(i===0)for(const k of [0,end]){
            const cut=[q(k,h),q(k,h1),[x,y+h1,0],[x,y+h,0]]
            d.face(k===0?cut.reverse():cut,c,'stone')
          }
        }
        for(let k=0;k<end;k++) d.face([[x,y+rise+.017,0],q(k+1,rise+.017),q(k,rise+.017)],glaze,'stone')
        const f=y+rise+.019
        d.ball(x+.043,f,.019,.021,.017,.021,0x921925,'metal',6)
        d.ball(x+.011,f,.046,.017,.016,.017,0x771323,'metal',6)
      }
    }
    d.disc(.043,.001,0,1.117,.277,BLACK,'shadow',14)
  })
}

function urn(d,x,y,z,small) {
  d.at(x,y,z,0,()=>{
    const r=small?.134:.151
    const neck=small?.524:.671
    const copper=0x805447
    const mount=(h,r0,h1,r1,color)=>d.column(0,h,0,r*r0,h1-h,color,'metal',r*r1,12,0,false)
    mount(0,1.096,.037,1.033,bronze)
    mount(.037,1.033,.069,.719,0x392637)
    mount(.069,.719,.224,.704,0x251423)
    mount(.224,.704,.258,.961,copper)
    mount(.258,.961,.284,1.053,0x1c1421)
    mount(.284,1.054,.312,1.053,0x956856)
    mount(.312,.96,neck,.96,0x382336)
    mount(neck-.043,1,neck-.031,1,copper)
    mount(neck,1,neck+.029,1.069,copper)
    d.ball(0,neck+.039,0,1.031*r,.056,1.031*r,0x58302e,'metal',10)
    d.column(0,neck+.086,0,.012,.038,gilt,'metal',.019,7)
    d.ball(0,neck+.136,0,.021,.026,.021,0x17111e,'metal',7)
    const n=.348
    d.rod([0,n,r-.021],[0,n,r+.065],.017,bronze,'metal',6)
    d.column(0,n-.062,r+.066,.016,.112,gilt,'metal',.018,7)
    d.rod([-.033,n+.046,r+.066],[.033,n+.046,r+.066],.01,dark,'stone',6)
    for(const s of [-1,1]){
      d.chain([[.951*r*s,neck-.071,0],[1.397*r*s,neck-.072,.001],[1.531*r*s,neck-.119,0],
        [1.45*r*s,neck-.174,0],[r*.921*s,neck-.191,0]],.014,0x161122,'metal',6)
      d.rod([.54*s*r,.346,.78*r],[.54*s*r,neck-.059,.78*r],.005,s>0?0x342337:0x8b6962,'stone',4)
    }
    d.disc(0,.001,.013,r*1.32,r*1.43,BLACK,'shadow',12)
  })
}

function rail(d) {
  const ends=5.472
  d.rod([-ends,.216,5.726],[ends,.216,5.726],.026,0x71463d,'metal',8)
  for(let k=-4;k<=4;k++){
    const x=k*1.306
    d.rod([x,.216,5.726],[x,.214,5.467],.016,0x503034,'metal',5)
    d.rod([x,.216,5.513],[x,.216,5.532],.037,0x271926,'metal',7)
    d.rod([x-.027,.216,5.726],[x+.027,.216,5.726],.032,0x3b2533,'metal',8)
  }
  for(const s of [-1,1]){
    const points=[]
    for(let j=0;j<=5;j++){
      const a=j/5*TAU*.25
      points.push([s*(ends+.104*sin(a)),.216,5.622+.104*cos(a)])
    }
    d.chain([...points,[s*(ends+.104),.216,5.471]],.026,0x543338,'metal',8)
  }
}

export function caféDetails(ctx,d,obstacle) {
  tile(d,22.586,9.696,28,12,0x271d30,0x18192c)
  rail(d)
  vitrine(d)
  urn(d,2.837,1.176,4.697,false)
  urn(d,3.424,1.176,4.697,true)
  for(const s of [-1,1]) {
    for(const x of [4.431,8.821]) {
      banker(ctx,d,x*s,.764,10.606)
      d.disc(x*s,.027,10.673,1.421,.648,BLACK,'shadow',16)
    }
    if(!ctx.art)d.block(8.936*s,.986,3.01,4.531,.952,.683,0x441428,'velvet',.127)
    d.block(8.936*s,1.879,3.011,4.477,.036,.627,0x392735,'metal')
    d.block(8.936*s,2.291,2.283,3.694,2.619,.118,0x392735,'metal')
    d.panel(8.936*s,2.348,2.354,3.576,2.507,0x151827,'stone')
    fan(d,8.936*s,2.828,2.397,1.473,1.371,1.157)
  }

}

export function barberDetails(ctx,d) {
  tile(d,22.924,9.763,34,14,0x485467,0x273544)
  const r=random(496)
  for(let i=-2;i<=2;i++) {
    const x=i*3.699
    d.disc(x,.028,5.879,.92,.918,dark,'shadow')
    if(ctx.art)continue // The fitted suite in vincentStudio uses the same footprints.
    d.ring(x,.103,5.879,.325,.034,gilt,'metal',16)
    d.block(x,.336,5.381,.403,.201,.117,0x694352,'metal',.043)
    d.block(x,.289,5.122,.73,.069,.511,bronze,'metal',.038)
    d.block(x,.351,5.122,.638,.029,.41,BLACK,'stone')
    d.block(x,.806,6.312,.729,.602,.069,0x381929,'velvet',.023)
    for(let j=-3;j<=3;j++) d.block(x+j*.099,.848,6.352,.017,.482,.024,0x763943,'metal')
    for(const sign of [-1,1]) {
      d.rod([x+sign*.454,.513,5.602],[x+sign*.454,.86,5.602],.018,BRASS,'metal',6)
      d.rod([x+sign*.454,.52,6.174],[x+sign*.454,.868,6.174],.022,BRONZE,'metal',6)
      d.block(x+sign*.42,.943,5.899,.164,.057,.742,WINE,'velvet',.037)
      d.column(x+sign*.147,1.353,6.187,.017,.236,gilt,'metal',.016,6)
    }
    d.solid(x,1.012,2.891,rounded(.842,.488,.214,4),.146,0x8c8a93,'marble',1.061)
    d.solid(x,1.158,2.891,rounded(.716,.387,.18,4),.011,0x242235,'marble')
    d.chain([[x,1.092,2.655],[x,1.433,2.655],[x,1.481,2.729],[x,1.423,2.811]],.023,BRASS,'metal',6)
    for(let j=0;j<4;j++) {
      const u=x-.678-j*.164,h=.123+.148*r()
      d.column(u,1.007,2.909,.049,h,[0x764c36,0x114241,0x553041,0x222539][j],'metal',.043,8)
      d.column(u,1.007+h,2.909,.026,.053,BRONZE,'metal',.025,6)
      d.column(u,1.052,2.909,.05,h*.424,0xb69877,'stone',.05,8)
    }
    for(let j=0;j<3;j++) d.solid(x+.941,1.011+.061*j,2.811,rounded(.461,.297,.018,2),.063,j%2?0x6d7283:bone,'velvet')
    d.block(x,.169,2.607,2.713,.604,.651,0x1c2537,'marble')
    for(let j=-1;j<=1;j++) {
      d.block(x+j*.863,.24,2.951,.821,.367,.05,0x322d3a,'marble')
      d.block(x+j*.863,.459,2.994,.229,.042,.043,BRASS,'metal')
    }
  }
  label(d,8,0,4.499,2.256,5.439,.907,0xe8c496)
}

export function accentWindows(ctx,d,s) {
  const cool=s.role==='showroom' || s.role==='barber'
  const tone=cool?0x879ec9:0xff994b
  for(const x of [-8.799,-3.382,3.382,8.799]) {
    const y=1.43,z=12.812
    d.panel(x,.49,z,5.717,3.579,tint(tone,.115),'bloom',uv)
    pool(d,x,.028,12.519,3.759,2.547,tint(tone,.143))
  }
  for(const x of s.doors) {
    pool(d,x,.029,14.433,3.681,2.412,tint(0xff9b4a,.199))
    lamp(ctx,...d.world(x,3.393,14.535),0xffb668,4.454,.173,4.336,1.379)
  }
}
