import { cos, sin, tint } from './draft.js'
import { patch } from './pigment.js'
import { bronze, straw, honey, milk, marine, ink, pair } from './marketGlass.js'

// Rebated walnut stall doors, a cut marble tray and a narrow water
// channel below the lip. Brass feet touch the same pavement as the stall.
export function counter(d,n,r){
  const wood=n?0x8b4c38:0x6b3527
  d.block(0,.15,0,3.248,.552,1.077,wood,'marketWalnut',.033)
  for(let j=-9;j<=9;j++){
    const tone=tint(wood,.914+.816*r())
    d.block(j*.169,.178,.539,.16,.484,.026,tone,'marketWalnut',.011)
  }
  for(const h of [.133,.649]){
    d.block(0,h,0,3.327,.061,1.138,bronze,'hammered',.018)
    d.rod([-1.62,h+.052,.574],[1.62,h+.052,.574],.009,straw,'hammered',6)
  }
  d.block(0,.711,0,3.349,.015,1.157,0x74675b,'marble',.021)
  d.block(0,.719,-.226,3.386,.217,.493,wood,'marketWalnut',.024)
  d.block(0,.937,-.209,3.421,.043,.565,0x817061,'marble',.029)
  d.rod([-1.637,.951,.077],[1.637,.951,.077],.016,bronze,'hammered',7)
  for(const s of pair){
    d.block(1.577*s,.009,.027,.119,.742,1.118,marine,'hammered',.026)
    for(const k of pair){
      d.column(1.577*s,.003,.486*k,.083,.103,bronze,'hammered',.074,10)
      d.column(1.577*s,.031,.486*k,.084,.028,straw,'hammered',.083,10)
    }
    const x=s*1.57,z=-.348
    d.column(x,.079,z,.041,2.197,bronze,'hammered',.037,8)
    d.column(x,2.263,z,.078,.081,bronze,'hammered',.038,9)
    d.ball(x,2.356,z,.046,.051,.046,honey,'hammered',9)
    for(const y of [1.004,1.411,2.137,2.236])d.column(x,y,z,.053,.031,straw,'hammered',.052,9)
    for(const h of [.232,.316,.544,.628]){
      d.ball(x,h,.598,.018,.018,.008,straw,'hammered',6)
    }
    if(!n)continue
    // A pair of narrow counter doors rather than a second pair of signs.
    const u=s*.767
    d.block(u,.236,.556,1.408,.343,.047,marine,'hammered',.022)
    d.block(u,.267,.583,1.336,.282,.022,0x75422d,'marketWalnut',.009)
    for(const j of pair){
      d.rod([u-.591,.407+.113*j,.599],[u+.591,.407+.113*j,.599],.007,bronze,'hammered',5)
    }
    d.block(u,.372,.601,.391,.091,.027,bronze,'hammered',.011)
    d.block(u,.393,.616,.325,.049,.017,ink,'cloisons',.007)
    for(const j of [-1,0,1])d.panel(u+.044*j,.401,.63,.016,.03,straw,'hammered')
    d.chain([[u-.131,.333,.599],[u-.121,.347,.652],[u+.121,.347,.652],[u+.131,.333,.599]],.013,straw,'hammered',6)
  }
  d.rod([-1.57,2.251,-.348],[1.57,2.251,-.348],.031,bronze,'hammered',7)
}

export function workLight(ctx,d,x){
  const z=.136
  const A=[x,2.244,-.348],B=[x,2.451,-.286],C=[x,2.491,z]
  d.chain([A,B,C],.018,bronze,'hammered',7)
  d.ball(...C,.044,.043,.044,straw,'hammered',9)
  d.column(x,2.421,z,.051,.079,bronze,'hammered',.048,11)
  d.column(x,2.308,z,.168,.104,marine,'hammered',.069,20)
  d.column(x,2.289,z,.171,.023,straw,'hammered',.174,20)
  d.ball(x,2.291,z,.146,.037,.143,tint(milk,1.86),'diffuser',14)
  ctx.glow(...d.world(x,2.299,.176),0xffb869,1.317,.155,'porch')
}

// Fallen outer petals along the front of the table. They lie on
// separate planes with curled tips rather than sharing the slab surface.
export function spill(d,seed){
  const palette=[0xb3474d,0x822343,0x9a485b,0xe58373,0xb28c6c,0x386041]
  for(let j=0;j<19;j++){
    const a=seed*3.667+2.381*j,k=sin(a*.53)
    const shelf=j%3===1
    const c=palette[j%6]
    const x=1.407*cos(a*.944),y=shelf?.73:.006
    const z=shelf?.497+.063*k:.684+.093*k
    const v=(u,b,h)=>[x+.052*(u*cos(a)-b*sin(a)),y+.02*h,z+.058*(u*sin(a)+b*cos(a))]
    const spine=v(.443,0,.124),root=v(0,0,0),tip=v(.841,0,.441)
    for(const s of pair)patch(d,[spine,root,v(.481,s*.367,.091),v(.803,s*.211,.251),tip],[c,tint(c,.403),tint(c,.764),tint(c,1.314),c],'orchid')
  }
}
