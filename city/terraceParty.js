import { TAU, sin, cos, tint } from './draft.js'
import { lamp } from './ornament.js'
import { chambord } from './cristal.js'
import { bay } from './sight.js'

const gold=0xb87c53, brass=0x694138, ink=0x101124, milk=0xffdfae

// Facet highlights on both sides of the stem remain legible in silhouette.
// The foot spans the lips of four coupes in the tier beneath it.
function coupe(d,x,y,z,k) {
  const bright=tint(milk,.81+.32*sin(13*k))
  d.column(x,y,z,.039,.004,0xd6bda0,'crystal',.034,12)
  d.column(x,y+.004,z,.017,.012,0xf6deb9,'crystal',.004,8)
  d.column(x,y+.015,z,.0036,.074,0xd5b698,'metal',.003,6)
  d.column(x,y+.089,z,.006,.022,0xe7c8ac,'crystal',.044,12,0,false)
  d.column(x,y+.111,z,.044,.031,0xffead0,'crystal',.056,12,0,false)
  const h=.019+.004*sin(k*8.1)
  d.column(x,y+.093,z,.012,.018,0xc3702e,'metal',.041,12)
  d.column(x,y+.111,z,.041,h,0xcb8039,'metal',.041+h*.4,12)
  d.disc(x,y+.1113+h,z,.041+h*.4,.041+h*.4,0xf5bc66,'lamp',12)
  for(let i=0;i<12;i++){
    const a=i*TAU/12
    const p=(t,r,v)=>[x+cos(t)*r,y+v,z+sin(t)*r]
    d.face([p(a,.056,.142),p(a,.056,.139),p(a+TAU/12,.056,.139),p(a+TAU/12,.056,.142)],i%3===1?bright:0xd89c69,'lamp')
    if(i===1||i===6||i===10)d.face([p(a,.057,.14),p(a+.074,.057,.14),p(a,.0448,.111)],bright,'lamp')
  }
}

function table(ctx,d,x,z,tall){
  const h=tall?.916:.558, r=tall?.595:.426
  ctx.nav.wall(...d.world(x,0,z),r*2,h,r*2,true)
  d.at(x,0,z,0,()=>{
    d.disc(0,.024,0,r*1.2,r*1.12,0x08091a,'shadow',28)
    d.column(0,.012,0,r*.69,.04,ink,'marble',r*.65,24)
    d.column(0,.052,0,r*.65,.009,gold,'metal',r*.64,24)
    d.column(0,.061,0,r*.64,.091,brass,'metal',r*.28,24)
    d.column(0,.149,0,r*.274,h-.219,ink,'metal',r*.196,16)
    for(let i=0;i<16;i++){
      const a=i*TAU/16
      d.rod([cos(a)*r*.277,.147,sin(a)*r*.277],[cos(a)*r*.2,h-.067,sin(a)*r*.2],.005,gold,'metal',4)
    }
    d.column(0,h-.136,0,r*.28,.078,brass,'metal',r*.85,24)
    d.column(0,h-.06,0,r,.06,0x493450,'marble',r,36)
    d.ring(0,h-.012,0,r,.009,gold,'metal',36)
    d.ring(0,h-.046,0,r,.006,gold,'metal',36)
    if(tall){
      ctx.nav.wall(...d.world(0,h,0),.612,.431,.612,true)
      ctx.nav.wall(...d.world(0,h+.431,0),.231,.281,.231,true)
      // Lightbox in the marble top.
      d.disc(0,h+.001,0,.424,.424,0xffce86,'lamp',40)
      d.ring(0,h+.002,0,.429,.007,brass,'metal',40)
      for(let n=5;n>0;n--)for(let i=0;i<n;i++)for(let j=0;j<n;j++)
        coupe(d,(i-(n-1)/2)*.114,h+.002+(5-n)*.142,(j-(n-1)/2)*.114,i+3*j+n)
      lamp(ctx,...d.world(0,h+.36,0),0xffaf4e,1.54,.26,2.08,.93)
      for(const s of [-1,1])chambord(d,.473,h,.118*s)
    }else{
      chambord(d,.19,h,.085)
      coupe(d,-.215,h,.092,1)
      coupe(d,.104,h,-.219,2)
      d.column(-.06,h,0,.073,.014,gold,'metal',.073,20)
      d.column(-.06,h+.014,0,.061,.135,0xffdcab,'crystal',.072,20,0,false)
      d.column(-.06,h+.018,0,.047,.053,0xffc99c,'lamp',.047,16)
      d.ball(-.06,h+.092,0,.009,.027,.01,0xffeccb,'lamp',6)
      lamp(ctx,...d.world(-.06,h+.104,0),0xffad55,.76,.27,1.4,.57)
    }
  })
}

// Paired swags with prismatic drops. Keep the centre clear for the
// observatory sightline and leave the existing bridge lamps underneath.
function swag(ctx,d,x1,x2,z,y,sag,n){
  const point=t=>[x1+(x2-x1)*t,y-4*sag*t*(1-t),z]
  let last=point(0)
  for(let i=1;i<=n;i++){
    const p=point(i/n)
    d.rod(last,p,.009,0x442936,'metal',5)
    last=p
    if(i===n)continue
    const [x,h]=p
    const big=i%4===0, drop=big?.207:.071
    d.column(x,h-drop,z,.012,drop,brass,'metal',.008,5)
    d.column(x,h-drop-.026,z,.033,.027,gold,'metal',.018,7)
    if(big){
      d.column(x,h-drop-.18,z,.011,.113,0xffb96b,'lamp',.067,8)
      d.column(x,h-drop-.067,z,.067,.046,milk,'lamp',.031,8)
      d.column(x,h-drop-.07,z,.07,.009,gold,'metal',.07,8)
      lamp(ctx,...d.world(x,h-drop-.08,z),0xffb568,.78,.27)
    }else d.ball(x,h-drop-.058,z,.033,.043,.033,milk,'lamp',6)
  }
}
export function terraceParty(ctx,d){
  bay(d,()=>table(ctx,d,10.76,-11.51,true))
  for(const x of [43.243,52.872])bay(d,()=>table(ctx,d,x,7.87,false))
  bay(d,()=>{
    for(const z of [-7.992,-4.008]){
      for(const x of [13.156,24,34.844]){
        // Twin uprights flank the glass of the existing lanterns.
        for(const s of [-1,1]){
          d.rod([x+.137*s,1.03,z],[x+.137*s,1.71,z],.016,gold,'metal',6)
          d.rod([x+.137*s,1.71,z],[x,1.96,z],.016,gold,'metal',6)
        }
        d.column(x,1.91,z,.043,2.35,brass,'metal',.027,10)
        for(const y of [1.94,2.043,3.96,4.193])d.column(x,y,z,.067,.043,gold,'metal',.058,10)
        d.ball(x,4.305,z,.064,.099,.064,milk,'lamp',8)
      }
      for(const x of [13.156,24])swag(ctx,d,x,x+10.844,z,4.19,.966,20)
    }
    for(let i=0;i<6;i++){
      const x=37.631+i*3.447
      swag(ctx,d,x,x+3.447,10.44,4.61,.68,8)
    }
  })
}
