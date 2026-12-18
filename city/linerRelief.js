import {cos,sin,TAU,tint} from './draft.js'
import {brassUV} from './shipPaint.js'
import {paint,wash} from './lapidary.js'
import {glint} from './tidework.js'

const night=0x101425,iron=0x253141,russet=0x893c32,patina=0x235364
const brass=0xd58142,gold=0xf4ba63,ivory=0xffdfa1,pearl=0xffedc5,mint=0x64e0cf
const side=[-1,1]

// Pressed scuttles with glass visibly behind the storm rim. The glazing
// atlas is clipped inside each casting so no flat cards float off the hull
// when viewed along the plate at tender height.
export function scuttle(d,x,y,r,tone,slot){
  d.panel(x,y-r,.046,r*2,r*2,tone,'starPaint',brassUV[slot])
  if(d.fine)d.fine(()=>rim(d,x,y,r,slot))
  else rim(d,x,y,r,slot)
}

function rim(d,x,y,r,slot){
  const n=12
  const loop=(j,t,h)=>[x+cos(j*TAU/n)*r*t,y+sin(j*TAU/n)*r*t,h]
  const profile=[[1.018,-.03],[.949,.091,iron],[.799,.143,slot?brass:russet],[.677,.064,0x523535]]
  for(let j=0;j<n;j++)for(let k=1;k<profile.length;k++){
    const [a,h]=profile[k-1],[b,q,c]=profile[k]
    d.face([loop(j,a,h),loop(j+1,a,h),loop(j+1,b,q),loop(j,b,q)],j<5?tint(c,1.761):c,'nickel')
  }
}

function feather(d,i,s){
  // Hollow, folded sheet metal. A bright nickel knife edge, darker
  // underside and a fin of green glass set into the upper channel.
  const roots=[2.006,2.441,2.508,2.525,2.251,1.923]
  const x=roots[i],u=10.282-i*1.019
  const y=1.262-i*.554,v=y+.781+.069*i
  const p=(a,b,h)=>[a*s,b,.133+i*.039+h]
  const lo=p(x,y-.479,.029),tip=p(u-.697,v-.438,.026)
  const ridge=p(x,y-.146,.199),wing=p(u-.111,v-.132,.113)
  const top=p(x,y,.029),end=p(u,v,.018)
  const plate=(q,t,c)=>{
    if(s<0){q.reverse();t.reverse()}
    paint(d,q,t,c)
  }
  plate([lo,tip,wing,ridge],[0x361b24,0x632729,brass,russet],'nickel')
  plate([ridge,wing,end,top],[ivory,gold,brass,gold],i%3===1?'glass':'nickel')
  d.rod(ridge,wing,.041,i===0?ivory:gold,'glass',5)
  d.rod(lo,tip,.039,russet,'metal',4)
  d.rod(p(x,y-.254,.043),p(x,y-.247,-.298),.123,iron,'metal',5)
  d.rod(p(u-.897,v-.214,.036),p(u-.897,v-.214,-.492),.126,iron,'metal',5)
  if(i===0)d.rod(p(x+.276,y+.106,0),p(u+.529,v+.171,0),.053,mint,'glass',5)
}

export function wingedDial(ctx,d,rose){
  d.at(-1.52,4.818,11.956,0,()=>{
    for(const s of side)for(let j=0;j<6;j++)feather(d,j,s)
    const bevel=[
      [-.318,2.869],[.191,2.916,iron],[.334,2.813,brass],
      [.349,2.704,russet],[.45,2.566,gold],[.474,2.477,night],
      [.548,2.419,mint],[.517,2.374,patina],[.463,2.064,night]
    ]
    const point=(i,r,z)=>[r*cos(i*TAU/56),r*sin(i*TAU/56),z]
    for(let i=0;i<56;i++){
      for(let j=1;j<bevel.length;j++){
        const [a,r]=bevel[j-1],[b,q,col]=bevel[j]
        const tone=j===7&&i%2===1?0x1c3553:col
        d.face([point(i,r,a),point(i+1,r,a),point(i+1,q,b),point(i,q,b)],tone,j===6||j===4?'glass':'nickel')
      }
      const p=point(i,2.114,.538)
      d.rod(p,point(i,i%7===0?2.336:2.231,.529),i%7===0?.042:.026,i%7===0?pearl:brass,'glass',4)
    }
    d.face(Array.from({length:56},(_,k)=>point(k,2.065,.457)),night,'shell')
    rose(d,0,0,.531,2.083)
    d.rod([0,0,.811],[0,0,.956],.398,brass,'nickel',20,.303,true)
    d.rod([0,0,.949],[0,0,1.094],.231,tint(0xffffdc,2.746),'glass',10,.161,true)
    glint(ctx,d,0,0,1.142,pearl,1.813,4.162,.419)
  })
}

// Five dog clamps on a common spindle and a recessed compression wheel
// on each leaf. The closed doors sit in the steel mounting, clear of the
// water, so a launch can see the shaft and the raking braces from below.
function wheel(d,s){
  const u=.776*s,h=2.972
  d.rod([u,h,.352],[u,h,.463],.216,night,'metal',12,.197,true)
  d.rod([u,h,.416],[u,h,.586],.174,russet,'nickel',10,.086,true)
  d.rod([u,h,.556],[u,h,.656],.096,brass,'nickel',8,.081,true)
  d.bezel(u,h,.593,.351,.028,gold,'nickel',16)
  for(let i=0;i<6;i++) {
    const a=i*TAU/6+s*.174
    d.rod([u,h,.557],[u+.348*cos(a),h+.348*sin(a),.593],.031,brass,'nickel',5,.021)
  }
  for(const v of side){
    const y=h+v*1.164
    d.rod([u,h+v*.111,.43],[u,y,.43],.031,brass,'nickel',6)
    d.block(u,y-.078,.426,.148,.146,.157,iron,'shell',.025)
    d.rod([u,y,.478],[u,y,.526],.044,brass,'nickel',6,.041,true)
  }
}

export function cargoDoor(ctx,d,x){
  d.at(x,0,11.947,0,()=>{
    d.block(0,1.203,.016,4.752,4.802,.339,iron,'metal',.041)
    d.block(0,1.334,.174,4.589,4.346,.168,russet,'nickel',.054)
    d.panel(0,1.456,.291,4.391,4.091,night,'metal')
    for(const s of side){
      d.block(s*1.047,1.527,.306,2.014,2.971,.093,iron,'shell')
      d.fine(()=>wheel(d,s))
      d.column(2.121*s,1.596,.427,.049,2.532,iron,'metal',.047,7)
      for(let j=0;j<5;j++){
        const y=1.728+j*.512
        wash(d,1.046*s,y,.377,1.718,.442,0x131a29,0x34394c,'metal')
        d.column(2.121*s,y,.419,.089,.196,brass,'nickel',.081,7)
        d.block(s*2.265,y+.018,.374,.228,.147,.187,russet,'nickel',.036)
        d.block(s*1.859,y+.034,.418,.483,.113,.078,iron,'shell',.034)
        for(const u of [2.286,1.698])
          d.rod([u*s,y+.096,.454],[u*s,y+.096,.511],.039,gold,'nickel',6,.036,true)
      }
      d.block(.214*s,2.647,.388,.134,.62,.071,night,'shell',.032)
      d.rod([.214*s,2.759,.509],[.214*s,3.163,.509],.047,brass,'nickel',7,.044,true)
      for(const y of [2.79,3.133])d.rod([.214*s,y,.413],[.214*s,y,.522],.062,gold,'nickel',7,.047,true)
      d.block(2.421*s,4.389,.087,.358,.987,.518,iron,'metal',.091)
      d.column(2.421*s,4.548,.305,.119,.692,tint(ivory,2.136),'glass',.118,8)
      for(const y of [4.462,5.194])d.column(2.421*s,y,.312,.161,.121,brass,'nickel',.172,10)
      for(const y of [4.752,4.977])d.ring(2.421*s,y,.307,.119,.017,iron,'metal',8)
      glint(ctx,d,2.421*s,4.729,.531,ivory,.626,1.97,.41)
    }
    for(let j=0;j<8;j++){
      wash(d,(j-3.5)*.507,4.691,.326,.423,.601,j%3===0?brass:russet,
        j===4?gold:tint(pearl,1.731),'glass')
    }
    for(let i=0;i<3;i++)d.block(0,5.432+i*.121,.341-i*.124,4.545-i*.156,.097,.294,brass,'nickel')
    glint(ctx,d,0,4.775,.439,ivory,1.14,2.873,.38)
  })
}
