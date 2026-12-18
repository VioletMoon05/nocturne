import { TAU, cos, sin, tint } from './draft.js'
import { bend, cable } from './crownWire.js'
import { patch } from './pigment.js'
import { fascia } from './marketType.js'
import { ledge } from './marketVeranda.js'
import { entrance, transoms } from './marketEntry.js'
import { greenhouse } from './marketLights.js'
import { milk, ink, pair, bronze, marine, honey, straw } from './marketGlass.js'

// Through the long gap between the Arcadia and the Atlas, the fan still
// spans 170 pixels at the far junction. Keep the actual channel letters.
// Each scaled casting becomes a single domed plate and each cut rose
// a small bunch in the footprint of its bucket.
const arch=(t,r,z)=>[10.949*r*sin(t),8.932+5.601*r*cos(t),z]
const opal=0x69ded8,midnight=0x12182d,copper=0x965535
const blooms=[0xc66750,0xe58e3f,0xffddb1,0x882448,0xca65ae,0xd63631,0xc4aa5b,0x9369cc]

function enamel(d){
  const p=(i,r,z)=>arch((i/40-.5)*Math.PI,r,z)
  for(let i=0;i<40;i++){
    const a=p(i,.991,.464),b=p(i+1,.991,.464)
    patch(d,[a,b,p(i,0,.137)],[marine,i%2?midnight:0x2d3f42,0x914334],'cloisons')
    d.rod(a,b,.143,0x8c6539,'hammered',4)
    d.rod(p(i,1.015,.758),p(i+1,1.015,.758),.044,honey,'diffuser',4)
    d.rod(p(i,.929,.509),p(i+1,.929,.509),.018,opal,'diffuser',4)
    d.ball(...p(i+.5,.956,.575),.065,.064,.061,tint(honey,1.68),'lamp',5)
  }
  for(let i=-7;i<=7;i++){
    const t=i*Math.PI/15,raised=i%2===0
    const r=raised?.74:.618,z=raised?.751:.511
    const point=(a,b,c)=>arch(t+a,b,z+c)
    const A=point(0,.069,0),T=point(0,r+.145,.042)
    const U=point(i<0?.039:-.039,.46,.161)
    const c=[0x1d967e,0x168694,0x208878,0x296582][(i+8)%4]
    for(const s of pair){
      const b=point(s*.103,r-.027,-.073)
      patch(d,[A,b,U],[straw,marine,tint(c,1.62)],'nacre')
      patch(d,[U,b,T],[c,marine,opal],'nacre')
      d.rod(A,b,.025,bronze,'hammered',4)
      d.rod(b,T,.036,straw,'hammered',4)
      for(let k=1;k<7;k++){
        const a=.08+k*(r-.173)/6,b=a+.079
        d.rod(point(.017*s,a,.194),point(.097*s,b,.143),.018,k%2?straw:opal,'diffuser',4)
      }
    }
    d.rod(A,U,.032,honey,'diffuser',4)
    const lens=(a,k,h)=>point(.068*k*cos(a)+(i<0?.018:-.018),r+.133*k*sin(a),.223+h)
    const layers=[[1,.007,bronze],[.799,.048,0x46c6ad],[.666,.107,0x70dcde],[.456,.156,0x332a6c],[0,.221,midnight]]
    for(let j=0;j<10;j++){
      const t=TAU*j/10,u=t+TAU/10
      for(let m=1;m<layers.length;m++){
        const [s,a,c]=layers[m-1],[v,b,g]=layers[m]
        const A=lens(t,s,a),B=lens(u,s,a),C=lens(u,v,b),D=lens(t,v,b)
        patch(d,v?[A,B,C,D]:[A,B,C],[c,tint(c,.834),g,tint(g,1.263)],m===1?'hammered':'nacre')
      }
    }
    d.ball(...lens(2.634,.29,.217),.05,.044,.038,milk,'diffuser',5)
  }
  d.ball(.178,12.053,1.106,1.36,1.36,.128,copper,'hammered',16)
  cable(d,.178,12.053,1.176,1.312,1.312,0,TAU,.034,honey,'diffuser',18)
  d.ball(-.129,9.851,1.453,1.365,.801,.426,0x15598c,'nacre',16)
  const line=[[.597,10.018,1.478],[.851,10.274,1.478],[.718,10.788,1.478],[-.002,11.268,1.478],
    [-.173,11.641,1.478],[-.038,12.02,1.478],[.278,12.227,1.478],[.692,12.247,1.478]]
  bend(d,line,.269,0x3995c2,'nacre',8)
  d.ball(.547,12.271,1.452,.437,.329,.296,0x1f8daa,'nacre',12)
  d.ball(.683,12.298,1.74,.13,.116,.061,honey,'diffuser',8)
  d.ball(.683,12.298,1.791,.092,.09,.036,ink,'nacre',6)
  d.rod([.911,12.256,1.582],[1.586,12.088,1.462],.109,straw,'hammered',6,.007)
  for(let i=-2;i<=2;i++){
    const P=[i*.371-.156,13.191-i*.143-.084*i*i,1.446]
    d.rod([.357,12.467,1.492],P,.036,bronze,'hammered',4)
    d.ball(...P,.116,.122,.071,opal,'nacre',6)
  }
  for(let j=0;j<6;j++){
    const A=[.491,9.951+j*.119,1.918],B=[-2.087-.049*j,9.162+.124*j,1.411]
    const C=[-.684,9.884+.123*j,1.821]
    patch(d,[A,C,B],[marine,tint(opal,.496),0x12413e],'nacre')
    d.chain([A,C,B],.023,bronze,'hammered',5)
  }
}

function canopy(d){
  const edge=(i,y,z)=>ledge(i,y,z)
  const a=(x,y,z)=>[x,y,z]
  for(let i=0;i<24;i++){
    const P=edge(i,3.769,.067),Q=edge(i+1,3.769,.067)
    const A=edge(i,4.112,.068),B=edge(i+1,4.112,.068)
    patch(d,[A,B,Q,P],[marine,ink,marine,ink],'cloisons')
    patch(d,[P,Q,a(Q[0],4.928,.139),a(P[0],4.928,.139)],[marine,marine,copper,copper],'cloisons')
    d.rod(A,B,.033,honey,'diffuser',4)
    d.rod(P,Q,.028,bronze,'hammered',4)
    for(let j=0;j<3;j++)d.ball(...edge(i+(j+.5)/3,3.861,.083),.049,.044,.037,milk,'diffuser',4)
  }
  for(const s of pair){
    d.block(10.44*s,.22,.356,.588,8.649,.539,marine,'hammered')
    for(let j=-1;j<=1;j++)d.panel(10.44*s+.152*j,3.966,.639,.082,3.381,j?honey:opal,'diffuser')
    for(const i of [1,5])d.ball(...ledge(12+s*i,3.662,-.283),.212,.284,.212,milk,'diffuser',6)
  }
  transoms(d)
}

export function marketRoof(_,d){
  fascia(d)
  enamel(d)
  canopy(d)
}

export function lateMarket(_,d){
  entrance(d)
  greenhouse(d,true)
  d.panel(0,1.243,.138,3.683,2.871,0x855137,'shade')
  for(const s of pair){
    for(const u of [2.051,6.179]){
      d.rod([s*u,.07,.511],[s*u,4.114,.503],.144,marine,'hammered',6)
    }
    for(let n=0;n<2;n++){
      const x=s*(n?8.01:4.161),z=n?1.34:1.721
      d.block(x,.119,z,3.265,.591,1.19,0x582d1f,'marketWalnut')
      d.block(x,.701,z+.029,3.294,.059,1.172,straw,'hammered')
      d.block(x,.756,z-.194,3.287,.217,.609,0x714639,'marketWalnut')
      if(!n)d.panel(x,.244,z+.622,1.903,.228,tint(honey,.311),'diffuser')
      for(const k of pair)d.rod([x+k*1.57,.731,z-.346],[x+k*1.57,2.341,z-.346],.031,bronze,'hammered',6)
      d.rod([x-1.57,2.251,z-.348],[x+1.57,2.251,z-.348],.033,bronze,'hammered',6)
      d.ball(x,2.296,z+.133,.136,.059,.141,milk,'diffuser',6)
      for(let j=-2;j<=2;j++){
        const X=x+.619*j
        const rim=1.114+.054*sin(X)
        d.column(X,.734,z+.306,.127,rim-.734,0x5b524c,'hammered',.185,7)
        d.column(X,rim-.021,z+.306,.197,.046,honey,'cloisons',.194,8)
        if((j+6+n)%4<2)d.column(X,rim+.016,z+.306,.118,.187,0xefcc9e,'cloisons',.214,6)
        for(let k=0;k<11;k++){
          const t=X*2.458+k*3.708
          const c=blooms[(j+7+n*2+s*2+(k%2)*3)%8]
          const P=[X+.211*cos(t),1.734+.347*sin(t),z+.311*sin(3.3*t)]
          const root=[X,1.04,z+.273*sin(3.3*t)]
          d.rod(root,P,.024,0x315b43,'orchid',4,.011)
          d.ball(...P,.109,.101,.116,tint(c,1.54),'cloisons',5)
        }
      }
    }
  }
}
