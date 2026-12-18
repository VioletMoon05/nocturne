import { cos, sin, tint } from './draft.js'
import { patch } from './pigment.js'
import { amber, ice, pearl, iron, bronze, copper, brass, navy, sides } from './southWharfAlloy.js'
import { longPlay } from './southWharfBrass.js'
import { florist, floristWindow } from './southWharfFlowers.js'
import { neonBlade } from './southWharfNeon.js'
import { bookings } from './southWharfUnion.js'
import { music, milliner, wirelessSets, paperShop } from './southWharfCounters.js'

const scarlet=0xff462a,blood=0xce472d,citrine=0xffae37,sapphire=0x207488

// The radio shop's emblem rises above a slice of sea. A cluster of
// concentric broadcast arcs sits above each end of its receiver grille.
function sunrise(d){
  d.boss(0,.369,-.241,1.829,navy,'plate',29,.169)
  d.boss(0,.384,-.076,1.671,0xc0392c,'glass',30,.084)
  for(let j=-6;j<=6;j++){
    const a=j*.219,r=2.197+(1-Math.abs(j)/7)*1.023+(j%2?.344:0)
    const p=(v,u,h)=>[v*sin(a+u),.431+v*cos(a+u),h]
    const left=p(1.661,-.082,-.071),right=p(1.661,.081,-.071)
    const tip=p(r,0,-.203),fold=p(1.673,0,.091)
    d.face([left,fold,tip],j%2?blood:citrine,'sail')
    d.face([fold,right,tip],brass,'screw')
    d.rod(left,tip,.028,citrine,'wake',5)
    d.rod(right,tip,.034,brass,'bronze',5)
  }
  const point=(x,y)=>[x,.352+y,.072]
  for(let k=-3;k<=7;k++){
    const y=k*.181+.056,r=Math.sqrt(2.164-y*y)
    d.rod(point(-r,y),point(r,y),.066,tint(k>3?citrine:k>0?scarlet:blood,1.119),'sail',8)
  }
  for(let k=0;k<3;k++){
    const p=x=>[x*.263,.341-.16*k+.088*sin((x+k)*.867),.199]
    for(let j=-11;j<11;j++)d.rod(p(j),p(j+1),.036,k===0?pearl:k===1?ice:sapphire,k<2?'wake':'bronze',5)
  }
  d.bezel(0,.371,.092,1.583,.058,citrine,'bulb',30,0,Math.PI)
  for(const s of sides){
    d.rod([s*.724,1.331,-.196],[s*.721,1.493,-2.179],.078,bronze,'plate',6)
    d.bar(s*.673,.263,-.296,.123,2.793,.192,copper,'bronze')
    for(let j=0;j<5;j++){
      const x=s*(2.231+j*.179)
      d.bar(x,-.469,-.247,.137,1.492-j*.213,.289,bronze,'bronze')
      d.bar(x,-.449,-.089,.052,1.323-j*.206,.037,j%2?ice:copper,j%2?'wake':'bronze')
    }
  }
}

function radio(ctx,d){
  d.at(129.353,0,110.441,-.851,()=>{
    neonBlade(d,'DAYBREAK',6.756,1.114,0xff5121,tint(0xffaf6b,1.922),.741)
    d.at(0,16.181,.01,0,()=>sunrise(d))
    // Fluted convex speaker screens and a pair of Bakelite tuning knobs.
    for(const s of sides){
      d.at(s*1.83,0,-.38,s*.586,()=>{
        const p=(i,y)=>[.684*sin(i*.147),y,-.358+.708*cos(i*.147)]
        for(let k=-7;k<=7;k++){
          d.rod(p(k,6.941),p(k,11.923),.044,k%2?copper:brass,'bronze',6)
        }
        for(let j=0;j<6;j++){
          const y=[6.773,7.131,7.45,11.51,11.73,11.912][j]
          for(let k=-7;k<7;k++){
            d.rod(p(k,y),p(k+1,y),.062,j%2?navy:amber,j%2?'plate':'wake',6)
            if(!j)d.face([p(k,y),p(k+1,y),p(k+1,11.916),p(k,11.916)],0x4b1623,'plate')
          }
        }
        for(let j=0;j<3;j++){
          const u=12.488+j*1.041
          d.boss(0,u,.058,.461,brass,'bronze',16,.193)
          d.boss(0,u,.24,.403,navy,'plate',16,.262)
          d.bezel(0,u,.519,.314,.031,brass,'bronze',16)
          const a=s*(.78*j-.932)
          d.rod([.14*sin(a),u+.14*cos(a),.561],[.323*sin(a),u+.323*cos(a),.561],.043,pearl,'bulb',5)
        }
        d.bar(0,12.246,-.319,1.174,5.01,.821,iron,'plate')
        for(const h of [7.361,11.662,14.256])d.bar(0,h,-.963,.259,.324,1.91,bronze,'plate')
      })
    }
    for(const s of sides){
      const x=s*.556
      for(const h of [7.341,15.064])d.bar(x,h,-2.042,.181,.317,2.474,bronze,'plate')
      d.bar(x,4.236,-.507,.114,3.437,.241,copper,'bronze')
      d.bar(x,4.233,-.362,.067,2.342,.092,amber,'wake')
      d.rod([x,4.179,-.501],[x*1.953,6.419,-.297],.064,bronze,'bronze',6)
    }
    for(let i=0;i<3;i++){
      const p=k=>[1.26*k,4.236+i*.396+.384*Math.abs(k),-.284]
      for(const k of sides)d.rod(p(0),p(k),.054,i===2?ice:amber,'wake',6)
    }
  })
  ctx.nav.air(129.712,5.946,109.935,5.881,14.533,5.917)
  ctx.glow(129.023,10.208,110.881,scarlet,5.453,.392)
  ctx.glow(129.217,17.359,110.768,citrine,4.521,.383)
}

// A couture fan with lacquered leaves, a silk lining over its ribs, two
// peacock-eye motifs per fold, a carved guard stick and a hanging tassel.
function madeleine(ctx,d){
  d.at(177.783,8.327,85.669,-2.263,()=>{
    const p=(u,r,h)=>[sin(u)*r,cos(u)*r,h]
    const count=16
    for(let i=0;i<count;i++){
      const a=-1.091+.137*i,b=a+.137,t=(a+b)*.5,edge=4.283+.773*cos(t*2.19)
      const pen=p(a,edge-.06,.177)
      d.rod(p(a,0,.377),pen,.047,brass,'bronze',5)
      if(i===count-1)d.rod(p(b,0,.377),p(b,edge-.06,.177),.047,brass,'bronze',5)
      const shades=[0x790c32,0xb43652,0x1c3a53,0x539c98,0xffce8d]
      for(const s of sides){
        const u=s>0?a:b
        const layers=[.183,.439,.731,.924,1]
        for(let k=0;k<4;k++){
          const r=layers[k]*edge,q=layers[k+1]*edge
          const near=p(u,r,.104),far=p(u,q,.104),root=p(t,r,.369),end=p(t,q,.449)
          patch(d,[near,root,end,far],[tint(shades[k],.61),shades[k],shades[k+1],tint(shades[k+1],s>0?.897:.521)],'glass')
          if(k===3)d.rod(end,far,.034,pearl,'bulb',5)
        }
        d.rod(p(u,edge*.643,.139),p(t,edge*.856,.438),.024,ice,'wake',4)
      }
      d.boss(...p(t,edge*.738,.43),.154,brass,'bronze',10,.041)
      d.boss(...p(t,edge*.738,.481),.121,navy,'plate',10,.069)
      d.boss(...p(t,edge*.747,.558),.066,ice,'bulb',8)
      d.rod(p(t,.142,.314),p(t,edge*.604,.423),.037,copper,'bronze',6)
    }
    for(const s of sides){
      const u=s*1.109
      d.rod(p(u,0,.394),p(u,3.922,.331),.139,copper,'screw',8,.086,true)
      d.rod(p(u,.988,.531),p(u,3.848,.438),.041,amber,'wake',5)
      for(const k of [1.119,2.683,3.844]){
        const a=p(u,k,.567)
        d.boss(...a,.124,pearl,'bulb',10)
        d.rod([a[0],a[1],.199],[a[0],a[1]+.921,-3.127],.078,bronze,'bronze',6)
      }
      for(let j=0;j<3;j++){
        const x=s*(1.01+.261*j),height=5.779-.364*j
        d.bar(x,height*.47,-.492,.216,height,.722,navy,'plate')
        d.bar(x,height*.51,-.087,.075,height+.229,.113,brass,'bronze')
      }
      d.rod([s*.383,-.252,.374],[s*.416,.238,-2.519],.14,copper,'plate',6)
    }
    d.boss(0,0,.289,.683,brass,'bronze',16,.213)
    d.boss(0,0,.52,.589,navy,'plate',16,.182)
    // Faceted centre stone set in a beaded bezel. The deep cuts are
    // deliberately asymmetric so the light breaks up around the table.
    d.bezel(0,0,.731,.486,.046,brass,'bronze',24)
    const stone=(i,r,z)=>p(i*Math.PI/6,r,z)
    for(let j=0;j<12;j++){
      const a=stone(j,.439,.725),b=stone(j+1,.439,.725)
      const u=stone(j+.33,.244,.934),v=stone(j+1.33,.244,.934)
      d.face([a,b,u],j%3?0xde3153:0xff796f,'glass')
      d.face([u,b,v],j%2?0x8c193e:0xce4254,'petal')
      d.face([u,v,[.054,.027,.991]],j<3?0xff9584:j%2?0xb52853:0xe4526c,'glass')
      d.boss(...stone(j+.5,.547,.694),.037,j%3?brass:pearl,j%3?'bronze':'glass',6,.051)
    }
    d.rod([0,-.463,.46],[0,-.857,.482],.069,copper,'bronze',6)
    for(let k=-5;k<=5;k++){
      d.rod([k*.023,-.822,.447],[k*.074,-1.754+.149*cos(k*.948),.572+.052*sin(k*3.177)],.041,k%2?brass:amber,k%2?'bronze':'wake',5)
    }
  })
  ctx.nav.air(178.321,6.16,85.604,7.92,8.08,8.212)
  ctx.glow(177.141,10.322,84.73,0xf76e76,5.012,.261)
}

export function wharfCorners(batch){
  batch('Union box office',177.613,2.844,72,3.348,6.114,19.969,85,bookings)
  batch('Long Play stock',157.517,2.934,96,4.646,6.036,21.627,79,music)
  batch('Daybreak stock',144,2.513,109.271,20.932,5.16,2.067,69,wirelessSets)
  batch('Petal west milliner',130.579,2.524,144,2.161,5.129,21.363,77,milliner)
  batch('Paper stock',130.574,2.524,96,2.166,5.147,21.082,74,paperShop)
  batch('Daybreak receiver',130.53,11.352,109.412,8.63,18.153,8.981,143,radio,'x')
  batch('Petal and Stem',129.734,10.693,134.534,7.834,11.853,12.052,142,florist,'x')
  batch('Flower stall',144,2.327,130.664,20.501,4.972,1.783,46,floristWindow)
  batch('Long Play',158.032,11.449,86.206,9.643,13.964,13.679,143,longPlay,'z')
  batch('Maison Madeleine',178.41,10.921,85.423,10.29,9.869,10.724,132,madeleine,'z')
}
