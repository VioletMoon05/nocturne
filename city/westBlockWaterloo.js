import { TAU, HALF, cos, sin, random, tint } from './draft.js'
import { patch } from './pigment.js'
import { jet, copper, antique, gilt, ivory, sides, stamp, cut,
  arc, piping, cabochon, star, stud } from './westBlockMetal.js'
import { imprint } from './westBlockProof.js'
import { typewriter } from './westBlockType.js'

const spruce=0x174644,bordeaux=0x702335,mint=0x65cebd,amber=0xffbe66

// Rounded calfskin spines. Each headcap, label and gilt band sits on a
// curved section, retaining its relief at a low angle to the window.
function volume(d,x,y,z,w,h,c,rng){
  const p=(j,t,dz=0)=>[x+w*.5*sin(j*HALF),y+t*h,z+w*.34*cos(j*HALF)+dz]
  const band=(l,u,offset,color,kind)=>{
    for(let i=0;i<6;i++){
      const a=i/3-1,b=a+1/3
      d.face([p(a,l,offset),p(b,l,offset),p(b,u,offset),p(a,u,offset)],color,kind)
    }
  }
  band(0,1,0,c,'hide')
  band(.599,.826,.005,rng()>.47?bordeaux:jet,'inlay')
  for(const t of [.052,.134,.61,.793,.892,.947])band(t,t+.019,.008,gilt,'inlay')
  d.panel(x,y+.671*h,z+w*.34+.013,w*.612,.009,ivory,'shade')
  d.panel(x,y+.717*h,z+w*.34+.013,w*.457,.008,amber,'shade')
  d.block(x,y+.019,z-.03,w*.809,h-.028,.071,0xcea766,'walnut',.011)
}

function readingRoom(d){
  const rng=random(9501)
  const dyes=[0xa1342b,0x236b6b,0x8b672c,0xa25635,0x293b58,0x643c45]
  d.block(0,0,.147,1.976,1.823,.083,antique,'walnut',.022)
  for(const s of sides){
    d.block(.938*s,.009,.243,.086,1.824,.221,copper,'walnut',.016)
    d.panel(s*.94,.052,.363,.019,1.718,gilt,'inlay')
  }
  for(let i=0;i<4;i++){
    const y=.037+i*.587
    d.block(0,y,.249,1.964,.052,.25,0xab7044,'walnut',.016)
    d.panel(0,y+.003,.381,1.929,.016,gilt,'inlay')
    if(i===3)continue
    let left=-.857
    const end=i===1?-.017:.863
    while(left<end-.078){
      const w=Math.min(.089+.086*rng(),end-left)
      const h=.329+.177*rng(),z=.291+.025*rng()
      volume(d,left+w*.5,y+.052,z,w,h,dyes[Math.floor(dyes.length*rng())],rng)
      left+=w+.009
    }
    if(i===1){
      const q=cut(.461,.704,.718,.472,.041)
      stamp(d,q,.35,.076,bordeaux,'inlay')
      piping(d,q,.359,.018,gilt,'inlay')
      imprint(d,'tram',.461,.721,.37,.667,.413)
    }
  }
  for(const s of sides){
    const x=.916*s
    for(let i=0;i<5;i++)stud(d,x,.187+.346*i,.398,.017)
  }
}

function shop(d){
  const board=cut(0,4.577,6.482,1.604,.274)
  stamp(d,board,.812,.761,jet)
  piping(d,board,.843,.053,copper,'inlay')
  piping(d,cut(0,4.651,6.317,1.471,.189),.856,.016,ivory,'shade')
  imprint(d,'waterloo',0,4.701,.869,6.138,1.357)
  for(const s of sides){
    const u=s*7.486,shape=cut(u,4.881,2.624,.907,.172)
    stamp(d,shape,.422,.333,spruce)
    piping(d,shape,.449,.037,gilt,'inlay')
    imprint(d,s>0?'library':'rare',u,4.954,.478,2.48,.795)
    for(const i of [1,2,3]){
      const x=3.017*s*i
      d.block(x,.42,.301,.102,2.521,.167,antique,'walnut',.037)
      for(const r of sides)d.panel(x+r*.041,.451,.401,.018,2.451,gilt,'inlay')
      for(const y of [.621,.753,1.927,2.418])d.panel(x,y,.411,.143,.051,gilt,'inlay')
    }
    for(const x of [4.57*s,10.553*s]){
      // Original page corners made as alternating raised strips.
      for(const j of sides)for(let k=0;k<3;k++){
        const path=[]
        for(let i=0;i<=10;i++){
          const t=i*.1
          path.push([x+j*(.037+.781*t),4.969+.126*k+.126*t+.185*sin(Math.PI*t),.642-.065*t])
        }
        d.chain(path,.024,k===2?ivory:gilt,k===2?'shade':'inlay',5)
      }
      d.rod([x,4.943,.603],[x,4.943,.106],.084,copper,'brass',6)
      star(d,x,5.734,.679,.172,.284,amber)
    }
    for(let i=0;i<3;i++){
      d.block(s*7.529,6.099+.126*i,.499,8.301-.284*i,.065,.491,i===1?mint:copper,i===1?'silkGlass':'inlay',.027)
    }
  }
  d.at(4.541,.786,0,0,()=>readingRoom(d))
}

// An oversized pair of pince-nez below a lapis brow. Shallow lens
// facets catch the neighbouring marquees while preserving transparency.
function spectacles(d){
  const back=cut(0,-1.248,4.716,2.532,.837)
  stamp(d,back,.278,.22,spruce)
  piping(d,back,.288,.041,gilt,'inlay')
  for(const s of sides){
    const x=s*1.061
    d.rod([s*1.851,2.518,.079],[s*1.851,.613,1.511],.036,gilt,'inlay',5)
    d.rod([s*1.851,2.324,.072],[s*1.851,.665,.068],.064,copper,'brass',6)
    d.rod([s*1.85,.641,.258],[s*1.85,.641,1.582],.067,gilt,'inlay',5)
    const rim=a=>[x+.893*cos(a),.893*sin(a),1.565+.011*sin(a)]
    for(let i=0;i<34;i++)d.rod(rim(i*TAU/34),rim((i+1)*TAU/34),.079,copper,'inlay',6)
    arc(d,x,0,1.629,.913,.913,.042,0,TAU,ivory,'shade',34)
    const p=(a,r)=>[x+.851*r*cos(a),.849*r*sin(a),1.579+.188*(1-r*r)]
    for(let j=0;j<28;j++){
      const a=j*TAU/28,b=a+TAU/28
      const h=j>6&&j<12?.98:.39
      patch(d,[p(a,0),p(a,1),p(b,1)],[0x0c1d29,tint(0x60c5be,h),0x285650],'silkGlass')
    }
    d.chain([p(2.638,.839),p(1.961,.806),p(1.74,.773)].map(([x,y,z])=>[x,y,z+.053]),.021,mint,'shade',6)
    d.block(1.994*s,.09,1.586,.324,.197,.141,gilt,'inlay',.032)
    cabochon(d,2.111*s,.196,1.651,.079,ivory)
  }
  const band=Array.from({length:14},(_,i)=>[.556*(i/13-.5),.104+.277*sin(Math.PI*i/13),1.676+.026*cos(Math.PI*i/13)])
  d.chain(band,.072,gilt,'inlay',7)
  star(d,0,.679,1.561,.162,.297,ivory)
}

function stacks(d){
  const volumes=[[-.003,3.941,.79,spruce],[-.081,3.726,.861,0x253957],
    [.212,4.183,.882,bordeaux],[-.098,3.61,.721,0x815737],[.239,3.284,.633,spruce]]
  let y=0
  for(const [x,w,h,c] of volumes){
    const z=1.569+.284*x
    for(const b of [y,y+h-.109]){
      d.block(x,b,z,w,.101,2.9,c,'shell',.072)
      d.panel(x,b+.034,z+1.461,w-.148,.029,amber,'inlay')
    }
    d.block(x,y+.083,z-.023,w-.204,h-.157,2.74,0xe2ab6a,'silkGlass',.078)
    for(const s of sides)for(let i=0;i<4;i++){
      d.block(x+s*(w*.5-.093),y+.168+i*.076,z-.025,.034,.021,2.575,copper,'inlay')
    }
    d.block(x,y+.092,z+1.36,w-.058,h-.181,.296,c,'inlay',.123)
    for(const s of sides)for(let i=0;i<2;i++)
      d.panel(x+s*(w*.5-.334-.116*i),y+.111,z+1.523,.042,h-.222,gilt,'shade')
    if(c===bordeaux)imprint(d,'books',x,y+.126,z+1.532,w*.635,h-.237)
    else for(let i=-1;i<=1;i++)star(d,x+i*.447,y+h*.5,z+1.539,.15,.19,gilt)
    y+=h
  }
  // Library catalogue tabs visible from either end of Mercer.
  for(const s of sides)d.at(s*2.159,0,1.589,s*HALF,()=>{
    const label=cut(0,1.223,2.64,.999,.158)
    stamp(d,label,.192,.287,bordeaux)
    piping(d,label,.217,.041,gilt,'inlay')
    imprint(d,'books',0,1.258,.228,2.531,.934)
  })
}

export function waterloo(d){
  shop(d)
  typewriter(d)
  d.at(-8.86,8.238,.194,0,()=>spectacles(d))
  d.at(9.312,6.566,.114,0,()=>stacks(d))
}
