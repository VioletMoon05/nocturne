import { HALF, TAU, BRASS, cos, sin } from './draft.js'
import { label } from './finishes.js'

const gold=0xc28a54, pewter=0x8d9cae, dark=0x0b1122, garnet=0x5d2030
const sides=[-1,1]

// A stamped shell in graduated blue enamel. Keep the lower half in shadow
// so that the leading edge of the bonnet still picks up the eye.
function shell(d){
  const point=(a,r,z)=>[r*sin(a),1.072+.859*r*cos(a),z]
  for(let j=-8;j<=8;j++){
    const a=j*.166,b=a-.078,c=a+.078
    const inner=point(a,.47,2.475)
    const peak=point(a,2.59,2.478)
    const fold=point(a,2.14,2.59)
    const l=point(b,2.41,2.474),r=point(c,2.41,2.474)
    d.face([inner,fold,l],0x254a69,'diffuser')
    d.face([inner,r,fold],0x14304b,'metal')
    d.face([fold,peak,l],0x95694c,'metal')
    d.face([fold,r,peak],0x583f3a,'metal')
    d.rod(inner,fold,.012,0xb99165,'metal',4)
    d.rod(l,peak,.009,0xaf754e,'shade',4)
    d.rod(r,peak,.009,0xaf754e,'shade',4)
  }
  for(const [r,w,c] of [[2.64,.028,gold],[2.716,.012,0x8d6553],[2.83,.033,0x805139]]){
    const arc=Array.from({length:49},(_,j)=>point((j-24)*.0605,r,2.477))
    d.chain(arc,w,c,'metal',5)
  }
  for(let i=-16;i<=16;i++)d.ball(...point(i*.087,2.77,2.488),.019,.019,.01,0xd59861,'shade',5)
  for(const s of sides){
    for(let k=0;k<6;k++){
      const h=1.79-k*.171
      const x=s*(2.873+.089*k)
      d.panel(x,.241,2.444,.044,h,0x735039,'metal')
      d.panel(x,.241+h,2.445,.044,.084,0xd0a16a,'shade')
    }
    for(let j=0;j<14;j++){
      if(j===7)continue // the fluted column takes this bay
      const u=s*(3.598+j*.364),h=5.191-Math.abs(j-3)*.213
      for(const f of sides){
        d.panel(u+f*.082,.241,2.566,.019,h-.2,0x925832,'metal')
        d.panel(u+f*.133,.19,2.436,.028,h-.16,0x366275,'metal')
      }
      for(const y of [.264,h-.164])d.block(u,y,2.576,.184,.062,.087,gold,'metal',.022)
      d.block(u,h-.085,2.547,.156,.27,.068,0x473742,'metal',.036)
      d.face([[u,h-.04,2.59],[u+.06,h+.043,2.59],[u,h+.132,2.59],[u-.06,h+.043,2.59]],0xd09660,'shade')
    }
  }
  for(const h of [3.61,4.925]){
    d.panel(0,h,2.456,6.634,.024,0x926440,'metal')
    d.panel(0,h+.053,2.459,6.242,.01,0x745046,'shade')
  }
  d.panel(0,3.765,2.425,6.433,1.03,0x422619,'bloom')
}

// Radial knock-off wheel with crossed spokes, rubber bead and whitewall.
function wireWheel(d){
  const p=(a,r,z)=>[r*sin(a),1.518+r*cos(a),z]
  for(const [r,w,z,col] of [[.44,.082,0,0x161725],[.434,.043,.059,0xcfc0ab],[.374,.026,.063,pewter],[.341,.009,.076,gold]]){
    d.chain(Array.from({length:41},(_,i)=>p(i*TAU/40,r,z)),w,col,'metal',7)
  }
  for(let i=0;i<32;i++){
    const a=i*TAU/32
    d.rod(p(a,.357,.054),p(a+(i%2?.62:-.62),.071,i%2?.129:.067),.0065,pewter,'metal',4)
  }
  d.rod([0,1.518,-.08],[0,1.518,.12],.103,gold,'metal',14,.085,true)
  d.ball(0,1.518,.128,.066,.066,.046,pewter,'metal',12)
  for(const s of sides)d.rod([0,1.518,.124],[s*.158,1.518+s*.082,.136],.025,pewter,'metal',6,.014,true)
}

function luggage(d){
  for(const [h,w,c] of [[1.05,1.731,0x562731],[1.438,1.422,0x92553f]]){
    d.block(0,h,0,w,.381,.62,c,'velvet',.062)
    d.block(0,h+.234,0,w+.012,.017,.633,0x3b1e22,'metal',.062)
    for(const s of sides){
      d.block(s*w*.351,h-.003,0,.078,.387,.636,0x361520,'velvet')
      d.block(s*w*.351,h+.178,.326,.106,.101,.016,BRASS,'metal',.007)
      d.block(s*.211,h+.179,.331,.064,.079,.024,BRASS,'metal')
    }
    d.chain([[-.21,h+.218,.335],[-.156,h+.216,.411],[.156,h+.216,.411],[.21,h+.218,.335]],.027,0x421622,'velvet',7)
  }
}

function cabinet(ctx,d,s){
  d.block(0,.959,0,2.378,.069,1.115,0x221320,'marble',.107)
  d.block(0,1.027,0,2.214,.02,.94,garnet,'velvet',.09)
  d.block(0,1.032,-.474,2.269,1.135,.055,0x173346,'velvet')
  d.panel(0,1.047,-.44,2.164,1.099,0x623b22,'bloom')
  for(const side of sides){
    d.block(side*1.14,1.021,0,.013,1.175,.977,0xaaccff,'glass')
    for(const f of sides)d.column(side*1.149,1.018,f*.495,.026,1.181,gold,'metal',.024,7)
  }
  d.panel(0,1.021,.501,2.269,1.167,0x88bbdd,'glass')
  d.block(0,2.179,0,2.359,.069,1.082,gold,'metal',.093)
  d.block(0,2.242,0,2.299,.133,1.016,dark,'marble',.099)
  d.block(0,2.135,.267,2.106,.044,.253,0xffcd89,'diffuser',.03)
  d.block(0,2.372,0,2.064,.032,.886,BRASS,'metal',.079)
  label(d,12,0,2.244,.514,.827,.129,0xf5c685)
  for(let k=-4;k<=4;k++)d.block(k*.231,.118,.533,.028,.698,.041,gold,'metal')
  for(const y of [.123,.785])d.block(0,y,.539,2.101,.026,.054,BRASS,'metal')
  ctx.glow(...d.world(0,2.125,.271),0xffd495,.79,.18)
  if(s<0)wireWheel(d)
  else luggage(d)
}

export function motorSalon(ctx,d){
  shell(d)
  for(const s of sides){
    d.at(s*9.623,0,5.578,0,()=>cabinet(ctx,d,s))
    // Swept wings of the marque, repeated on the return walls.
    d.at(s*11.737,0,7.381,-s*HALF,()=>{
      for(let i=-4;i<=4;i++){
        const h=3.1-Math.abs(i)*.351
        const x=i*.943
        d.block(x,.532,0,.863,h,.133,0x182e42,'marble',.05)
        for(const u of [-.362,0,.362])d.panel(x+u,.582,.074,.024,h-.112,gold,'metal')
        d.panel(x,.51+h,.075,.756,.041,0xba8251,'shade')
      }
      d.block(0,1.716,.084,4.102,.661,.089,dark,'marble',.04)
      label(d,12,0,1.814,.136,2.934,.461,0xe1ae78)
    })
  }
}
