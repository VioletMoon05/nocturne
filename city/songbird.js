import {TAU,sin,cos} from './draft.js'
import {paint} from './lapidary.js'

// Enamel and spun brass on a wire armature. The cut tips rise clear of
// one another. The rear flight has its own pivot behind the breast.
const teal=0x087f8c, celadon=0x7cdbb7, emerald=0x167155, midnight=0x0e2437, ash=0x20334a
const ruby=0xd34b42, wine=0x6a112a, amber=0xff9c46, honey=0xffce72, pearl=0xffebc8
const gold=0xe6a05e,bronze=0xa34a2b,rose=0xcc4461
const flight=[
  [midnight,teal,celadon,pearl],
  [ash,0x255694,0x48accd,celadon],
  [0x48152e,0xa32841,0xf37050,honey],
  [0x113439,emerald,0x5ec593,pearl]
]

function plume(d,a,b,w,fold,colors,marked,stem=true){
  const u=b[0]-a[0],v=b[1]-a[1],inv=1/Math.hypot(u,v)
  const tip=(f,h,t=0)=>[
    a[0]+u*f-v*h*inv,a[1]+v*f+u*h*inv,
    a[2]+(b[2]-a[2])*f+Math.sin(f*Math.PI)*fold+t
  ]
  const edge0=tip(.454,w),edge1=tip(.581,-w*.866)
  const spine=tip(.62,.043*w,.441*w)
  const left=tip(.877,.573*w),right=tip(.903,-.412*w)
  const [shadow,dye,glaze,point]=colors
  paint(d,[a,spine,edge0],[shadow,glaze,dye],'inlay')
  paint(d,[a,edge1,spine],[shadow,shadow,dye],'shell')
  paint(d,[spine,left,edge0],[glaze,point,dye],'shade')
  paint(d,[spine,edge1,right],[dye,shadow,glaze],'inlay')
  paint(d,[left,spine,b],[point,glaze,point],'shade')
  paint(d,[b,spine,right],[glaze,dye,shadow],'inlay')
  if(stem){
    d.chain([a,edge0,left,b],Math.min(.026,w*.112),gold,'brass')
    d.chain([a,spine,b],Math.min(.018,w*.092),honey,'inlay')
  }
  if(marked){
    const m=tip(.795,0,.317*w)
    d.ball(...m,w*.333,w*.333,w*.175,midnight,'shell',8)
    d.ball(m[0],m[1],m[2]+w*.161,w*.193,w*.193,w*.06,point,'shade',7)
  }
}

export function wing(d,back) {
  // A common hinge at the shoulder, two ranks of primaries and coverts.
  const span=back?.828:1
  for(let j=0;j<13;j++){
    const a=.12+j*.107+(back?.643:0)
    const r=span*(3.106+1.923*sin(.279+j*.102))
    const b=[-r*cos(a),r*sin(a),.029*j+.076*sin(j*.48)]
    const base=[-.19*cos(a),.18*sin(a),.034*j]
    plume(d,base,b,r*.062,.166,(back?[1,2,2,0]:[3,0,1,0]).map(i=>flight[i])[j%4],j%2===0)
  }
  for(let j=0;j<9;j++){
    const a=.134+j*.151+(back?.643:0)
    const r=span*(1.884+.96*sin(a+.42))
    plume(d,[-.09,.114,.61],[-r*cos(a),r*sin(a),.764],r*.083,.074,flight[j===4?2:(j%2?0:1)],true)
  }
  for(let j=0;j<7;j++){
    const a=.314+j*.179+(back?.643:0),r=span*(1.204+j*.103)
    plume(d,[0,.1,.885],[-r*cos(a),r*sin(a),.955],.161,.032,[wine,rose,amber,pearl],false)
  }
  d.rod([0,0,.706],[0,0,1.12],.342,bronze,'brass',24,.266,true)
  d.bezel(0,0,1.147,.222,.047,gold,'brass',24)
  d.ball(0,0,1.151,.177,.177,.08,celadon,'shade',10)
}

export function nightingale(d){
  // A curved neck, breast and tail formed around a bent keel. Each
  // transverse ring has an elliptical section so the bird reads in profile.
  const ribs=[[-2.271,-.831,.062],[-1.579,-.832,.31],[-.516,-.59,.641],[.134,-.232,.85],[.609,.307,.86],[.888,.629,.633],[1.206,.917,.488],[1.609,1.095,.21]]
  const sample=(i,j)=>{
    const [x,y,r]=ribs[i],a=TAU*j/18
    return [x-.472*r*sin(a),y+.914*r*sin(a),.971*r*cos(a)]
  }
  const bands=[honey,teal,emerald,teal,celadon,midnight,wine,bronze,ruby,rose,honey]
  for(let i=0;i<ribs.length-1;i++)for(let j=0;j<18;j++){
    const a=j<9?j:18-j
    const b=(j+1)<9?j+1:17-j
    const c=(k,a)=>k===0?gold:k>3&&a>=6?flight[2][a%4]:bands[Math.min(9,a)]
    paint(d,[sample(i,j),sample(i,j+1),sample(i+1,j+1),sample(i+1,j)],
      [c(i,a),c(i,b),c(i+1,b),c(i+1,a)],a===0?'shade':'inlay')
  }
  for(const j of [0,3,7,11,16])d.chain(ribs.map((r,i)=>sample(i,j)),.02,gold,'brass')
  for(let i=0;i<6;i++){
    const h=i/5
    plume(d,[-1.167,-.67,-.26+h*.47],[-5.473+h*2.623,-1.042-2.146*h,.143+h*.401],
      .308,.124,flight[[1,0,3,0,2,1][i]],true)
  }
  d.ball(1.148,.967,.096,.691,.634,.616,teal,'brass',20)
  for(let j=0;j<4;j++){
    const q=j*.21
    plume(d,[1.07,1.183,.107],[-.089+q*.576,1.387+q,.151],.115,.072,flight[j%2?1:3],false)
  }
  // Two individually tapered halves of the beak, slightly parted.
  d.rod([1.56,1.046,.168],[2.881,1.756,.214],.157,gold,'inlay',8,.013,true)
  d.rod([1.482,.906,.135],[2.659,1.28,.19],.119,amber,'brass',7,.02,true)
  d.rod([1.629,1.175,.254],[2.73,1.687,.227],.034,honey,'shade',6,.009)
  for(let i=0;i<5;i++){
    const h=i/4
    plume(d,[1.531,.92,.356],[.353-h*.597,-.481+.739*h,.74],.156,.126,flight[h<.67?2:1],false)
  }
  d.rod([1.364,1.134,.632],[1.364,1.134,.722],.194,midnight,'shell',18,.176,true)
  d.bezel(1.364,1.134,.742,.175,.029,gold,'inlay',24)
  d.ball(1.364,1.134,.753,.097,.1,.06,0xffcc75,'shade',9)
  d.ball(1.389,1.158,.817,.049,.051,.019,midnight,'marble',8)
  for(let i=0;i<4;i++){
    const x=2.94+i*.514,y=1.901+sin(.777*i)*.613
    d.ball(x,y,.24,.138,.093,.062,i%2?gold:mintColor,'shade',9)
    d.rod([x+.117,y,.238],[x+.117,y+.513,.238],.022,edgeColor,'brass')
  }
  for(const j of [0,2]){
    const a=j===0?1.901:2.513,b=1.901+sin(.777*(j+1))*.613
    const x=3.057+j*.514
    d.rod([x,a+.513,.236],[x+.514,b+.513,.236],.049,honey,'inlay')
  }
}
const edgeColor=0xd38240,mintColor=0x98cfbc
