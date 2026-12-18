import * as THREE from 'three'
import { Draft, HALF, TAU, sin, cos, tint } from './draft.js'
import { paint, stroke } from './lapidary.js'
import { hoop, wheel } from './movement.js'
import { shellac, marquee, strip, sleeve, groove, record } from './heronShellac.js'

const dark=0x091329,ink=0x142840,reed=0x15616d,enamel=0x2a969b
const brass=0xc88355,burnished=0x844727,gold=0xffc067,paper=0xffedbf,cyan=0x85eef9,rose=0xc1433e
const pair=[-1,1],cx=6.042,cy=8.552

function foil(d,x,y,z,w,h,c,kind='shade'){
  d.face([[x-w,y,z],[x,y-h,z],[x+w,y,z],[x,y+h,z]],c,kind)
}

function turntable(d,r,uv,n=56){
  const p=a=>[r*cos(a),r*sin(a),0]
  for(let i=0;i<n;i++){
    const a=TAU*i/n,b=TAU*(i+1)/n
    d.face([[0,0,0],p(a),p(b)],0xffffff,'shellac',
      [uv(0,0),uv(cos(a),sin(a)),uv(cos(b),sin(b))])
  }
}

// Six lost-wax fins on each side of a cast iron escutcheon. The lowest
// point of the disc clears the old two-sided shop blade below it.
function sculpture(d) {
  for(const s of pair)for(let i=0;i<6;i++) {
    const x=s*(2.729+.341*(5-i))
    const a=9.561-i*.393,b=a-.224,y=a-.089
    const z=.894+i*.026
    const pt=(x,y,z)=>[cx+x,y,z]
    const left=pt(x,a+.224,z),right=pt(x+s*.307,a+.382,z-.107)
    const bottom=pt(x,b,z)
    const u=pt(s*1.628,a,z),v=pt(s*1.628,b,z)
    paint(d,[v,bottom,left,u],[0x195462,0x164459,i%2?cyan:gold,i%2?enamel:brass])
    paint(d,[bottom,right,left],[dark,gold,i%2?burnished:enamel])
    stroke(d,cx+x,y+.039,cx+s*1.644,y-.064,z+.021,.034,i%2?paper:cyan)
    d.block(cx+.5*x,a-.133,z-.221,Math.abs(x),.174,.351,i%2?brass:reed,'metal')
  }
  d.at(cx,cy,0,0,()=>{
    wheel(d,0,0,1.089,2.308,.891,dark,'metal',48)
    wheel(d,0,0,1.188,2.266,.184,brass,'metal',48)
    hoop(d,0,0,1.208,2.248,.183,enamel,'shade',56)
    hoop(d,0,0,1.219,2.211,.063,cyan,'shade',56)
    wheel(d,0,0,1.247,2.115,.084,ink,'metal',56)
    hoop(d,0,0,1.256,2.069,.022,gold,'shade',56)
    d.at(0,0,1.267,0,()=>turntable(d,2.008,groove))
    wheel(d,0,0,1.311,.089,.043,gold,'metal',12)
    hoop(d,0,0,1.326,.078,.043,paper,'shade',12)
  })
  d.block(cx+2.449,cy+.537,.74,.557,.593,1.125,ink,'metal',.071)
  wheel(d,cx+2.449,cy+.817,1.449,.257,.314,brass,'metal',16)
  hoop(d,cx+2.449,cy+.817,1.461,.222,.068,cyan,'shade',16)
  wheel(d,cx+2.449,cy+.817,1.651,.106,.214,burnished,'metal',12)
}

function pickup(d){
  const tail=[.367,0,.103],bend=[-1.473,.041,.091],shoe=[-1.949,-.047,.037]
  d.rod(tail,bend,.088,brass,'shade',9,.067)
  d.rod(bend,shoe,.069,gold,'shade',9,.051)
  stroke(d,.348,.021,-1.479,.076,.182,.041,paper)
  stroke(d,-1.477,.076,-1.914,-.011,.152,.039,paper)
  wheel(d,0,0,.242,.165,.227,0x67332d,'shade',14)
  wheel(d,0,0,.278,.103,.051,gold,'shade',14)
  d.block(.394,-.142,.093,.361,.287,.266,ink,'shade',.057)
  for(let i=0;i<3;i++)d.panel(.303+.087*i,-.138,.237,.031,.272,gold,'shade')
  wheel(d,-1.977,-.051,.186,.179,.336,brass,'shade',12)
  wheel(d,-1.977,-.051,.209,.149,.039,dark,'shade',12)
  hoop(d,-1.977,-.051,.221,.128,.065,cyan,'shade',12)
  d.rod([-1.977,-.051,-.127],[-2.057,0,-.203],.038,paper,'shade',6,.0011)
}

function moving(root,mats){
  const paperLabel=new Draft(mats,'Long Play • Blue Star')
  turntable(paperLabel,.626,record)
  const disc=paperLabel.finish(root)
  disc.position.set(cx,cy,1.289)
  const arm=new Draft(mats,'Long Play • pickup')
  pickup(arm)
  const needle=arm.finish(root)
  const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
  return t=>{
    // A slow geared window display. Lift the stylus clear of the shellac
    // before swinging back to the outside, then lower onto the lead-in.
    disc.rotation.z=-TAU*(t%5.872)/5.872
    const cycle=t%22.5
    const lift=ease((cycle-20.3)/.391)-ease((cycle-22.087)/.41)
    needle.position.set(cx+2.449,cy+.817,1.471+.126*lift)
    const travel=Math.min(1,cycle/20.3)-ease((cycle-20.716)/1.36)
    needle.rotation.z=1.102-.524*travel
  }
}

function lettering(d){
  d.block(0,4.369,.391,7.617,1.326,.091,brass,'metal',.036)
  d.panel(0,4.436,.451,7.491,1.201,0xffffff,'shellac',marquee)
  for(const side of pair){
    const x=side*3.781
    for(let i=0;i<3;i++){
      const u=x+side*i*.159
      d.block(u,4.344+.129*i,.421,.119,1.362-.259*i,.189,i===1?reed:brass,'metal',.032)
      d.panel(u,4.415+.132*i,.528,.037,1.217-.267*i,i===1?cyan:gold,'shade')
    }
  }
  for(const x of [-7.492,9.417]){
    for(let i=-1;i<=1;i++){
      const w=(x<0?4.513:3.371)-.331*(i+1)
      d.panel(x,4.821+i*.205,.397,w,.046,i===0?cyan:burnished,'shade')
    }
  }
  d.block(-7.489,4.393,.39,1.649,1.473,.238,dark,'metal',.048)
  d.panel(-7.489,4.441,.523,1.566,1.397,0xffffff,'shellac',sleeve)
  for(let i=-1;i<=1;i++){
    const x=9.432+i*.488,y=5.062
    foil(d,x,y,.449,.268,.51-i*i*.119,burnished)
    foil(d,x,y,.466,.207,.41-i*i*.113,i===0?cyan:gold)
    foil(d,x,y,.483,.123,.278-i*i*.096,i===0?reed:dark)
  }
}

function ceiling(d){
  // Separate, leaded opal glass under each bay of the shallow canopy.
  for(let i=-4;i<4;i++){
    const x=.913*(i+.5)
    for(const s of pair){
      const p=(dx,dz,y=3.684)=>[x+dx,y,1.056+s*dz]
      const A=p(-.401,0),B=p(.401,0),F=p(0,.783)
      const L=p(-.18,0,3.659),R=p(.18,0,3.659),M=p(0,.239,3.649)
      paint(d,[A,F,M,L],[dark,enamel,cyan,reed])
      paint(d,[F,B,R,M],[reed,ink,rose,gold])
      d.face([L,M,R],paper,'shade')
      d.rod(A,F,.015,brass,'metal',4)
      d.rod(F,B,.014,brass,'metal',4)
      d.rod(L,M,.013,burnished,'metal',4)
      d.rod(M,R,.014,burnished,'metal',4)
    }
  }
  for(const [y,w,col] of [[3.811,.048,gold],[4.037,.066,cyan],[4.141,.031,brass]]) {
    d.panel(0,y,2.032,7.612,w,col,'shade')
    for(const s of pair)d.rod([3.795*s,y+w/2,2.039],[4.416*s,y+w/2,1.418],w*.59,col,'shade',5)
  }
  for(let i=-19;i<=19;i++){
    const x=i*.194
    foil(d,x,3.945,2.041,.074,.063,i%3?paper:cyan)
  }
  d.block(-3.739,6.093,2.468,6.155,.517,.242,dark,'metal',.066)
  d.panel(-3.739,6.097,2.603,6.137,.503,0xffffff,'shellac',strip)
  for(const s of pair) {
    const end=-3.739+3.124*s
    for(let k=-1;k<=1;k++)stroke(d,end,6.358+k*.113,end+s*(1.741-.345*Math.abs(k)),6.358+k*.113,2.569,.035,k?brass:cyan)
  }
}

function sconces(d){
  for(const s of pair) {
    const x=s*2.361
    for(const r of pair){
      const u=x+.091*r
      d.block(u,2.143,.311,.054,1.486,.126,brass,'metal',.016)
      d.panel(u,2.186,.385,.017,1.393,gold,'shade')
    }
    for(const y of [2.138,3.554]){
      d.block(x,y,.298,.289,.086,.193,brass,'metal',.027)
      d.panel(x,y+.027,.409,.266,.028,cyan,'shade')
    }
    for(let i=0;i<3;i++){
      const h=.252-.064*i
      d.block(x,2.059-.069*i,.308,h,.052,.141,i%2?reed:brass,'metal',.016)
    }
    for(const k of [1,2,3]){
      const x=s*3.017*k
      d.block(x,.161,.267,.251,.315,.162,reed,'metal',.028)
      d.block(x,.466,.289,.276,.049,.133,brass,'metal',.024)
      d.panel(x,.518,.288,.021,2.532,brass,'shade')
      foil(d,x,1.292,.31,.054,.233,0xf4ac66)
      foil(d,x,1.292,.328,.035,.161,ink)
    }
  }
}

// Two rows of twelve-inch sleeves against the roller blind in the last
// window. The display record turns slightly toward the side street.
function presentation(d){
  d.at(10.559,0,0,0,()=>{
    d.block(0,.629,.156,2.147,.164,.159,dark,'metal',.018)
    d.panel(0,.737,.244,2.052,.034,brass,'shade')
    for(const side of pair){
      const x=side*.973
      d.block(x,.773,.137,.068,2.525,.069,brass,'metal',.012)
      d.panel(x,.793,.178,.021,2.483,0xa46b49,'shade')
      d.block(x,3.129,.157,.154,.219,.133,ink,'metal',.019)
      foil(d,x,3.242,.231,.048,.084,gold)
    }
    for(const h of [.896,1.347]){
      d.block(0,h,.177,2.018,.054,.146,reed,'metal')
      d.panel(0,h+.017,.261,2.028,.013,gold,'shade')
      for(let i=-2;i<=2;i++){
        const x=i*.364
        const order=(i+(h<1?1:0)+2)%5
        const col=[0xc6723a,0x206579,0x1c1b32,0xaa3346,0x7e4646][order]
        d.block(x,h+.051,.166,.317,.321,.066,0x3b1d1a,'metal')
        if(order===2){
          d.panel(x,h+.056,.204,.311,.312,0xffffff,'shellac',sleeve)
        }else {
          d.panel(x,h+.053,.204,.318,.318,col,'shade')
          for(const v of [-1,1])d.panel(x,h+.206+v*.133,.208,.286,.005,order===1?cyan:gold,'shade')
          d.at(x,h+.213,.216,0,()=>turntable(d,.115,groove,20))
          d.at(x,h+.213,.221,0,()=>turntable(d,.046,record,12))
        }
        d.panel(x,h+.039,.244,.148,.032,paper,'shade')
        for(const v of [-1,1])d.panel(x+.029*v,h+.049,.248,.047,.008,burnished,'shade')
      }
    }
    const corners=[
      [-.906,2.838,.12],[-.718,2.984,.13],[-.459,3.137,.14],
      [-.18,3.219,.15],[0,3.244,.16],[.18,3.219,.15],
      [.459,3.137,.14],[.718,2.984,.13],[.906,2.838,.12]
    ]
    for(let j=0;j<corners.length;j++) {
      const pt=corners[j]
      if(j)d.rod(corners[j-1],pt,.021,brass,'metal',6)
      d.rod([0,2.149,.116],pt,.008,j%2?reed:brass,'shade',4)
      foil(d,pt[0],pt[1],pt[2]+.023,.037,.056,paper)
    }
    d.block(0,1.811,.169,1.227,.036,.143,brass,'metal')
    d.block(0,1.846,.156,.728,.139,.111,reed,'metal',.024)
    d.at(0,2.438,.226,.064,()=>{
      wheel(d,0,0,-.018,.591,.101,dark,'metal',32)
      hoop(d,0,0,-.006,.58,.049,brass,'shade',36)
      turntable(d,.516,groove,36)
      d.at(0,0,.009,0,()=>turntable(d,.192,record,24))
      wheel(d,0,0,.035,.017,.034,gold,'shade',8)
    })
  })
}

export function longPlay(ctx,bridge){
  const root=new THREE.Group()
  root.position.set(11,0,1)
  root.rotation.y=-HALF
  root.name='Mercer • Long Play'
  bridge.add(root)
  const mats={...ctx.materials,shellac:shellac(ctx.ink)}
  const d=new Draft(mats,'Long Play • listening booths')
  sculpture(d)
  lettering(d)
  ceiling(d)
  sconces(d)
  presentation(d)
  const frontage=d.finish(root)
  const update=moving(root,mats)
  for(const mesh of frontage.children)ctx.reflectionLimits.push({mesh,x:82,z:0,range:51})
  ctx.nav.air(82.047,6.226,6.041,1.906,4.681,6.197)
  return (p,t)=>{
    root.visible=p.x<84.3&&p.y<35&&(p.x-82)**2+p.z*p.z<7744
    if(root.visible)update(t)
  }
}
