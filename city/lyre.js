import { HALF, TAU, sin, cos, tint, random, BLACK, BRONZE } from './draft.js'
import { mould } from './fanlight.js'
import { curtain, lanternPier } from './wings.js'
import { lamp } from './ornament.js'
import { festoon } from './ballroomGlass.js'

const brass=0xac764b, dark=0x201428, plum=0x341625, gold=0xecac5d

function curve(p,q,r,s,n=12) {
  const xy=(t,j)=>p[j]*(1-t)**3+3*q[j]*t*(1-t)**2+3*r[j]*t*t*(1-t)+s[j]*t**3
  return Array.from({length:n+1},(_,i)=>[xy(i/n,0),xy(i/n,1)])
}

function lyre(d) {
  const hair=(p,z=.319,w=.027,c=brass)=>mould(d,p,z,w,.042,c,gold)
  for(const s of [-1,1]) {
    const edge=[
      ...curve([0,1.954],[1.54,2.082],[1.902,2.942],[1.417,3.978]),
      ...curve([1.417,3.978],[1.164,4.56],[.999,5.072],[1.582,5.632]).slice(1),
      ...curve([1.582,5.632],[1.981,5.952],[2.412,5.298],[1.876,5.348]).slice(1)
    ].map(([x,y])=>[s*x,y])
    mould(d,edge,.329,.176,.193,0x704230,0xc58345)
    hair(edge,.439,.036,0xe0a45b)
    hair(edge.map(([x,y])=>[x*.891,y+.056]),.376,.025,gold)
    for(let i=0;i<3;i++) {
      const x=.721+i*.243
      hair(curve([s*(x-.098),4.712-.195*i],[s*(x+.572),5.416-i*.197],[s*(x+.642),5.053-i*.214],[s*(2.694+.179*i),5.047-.264*i]),.284,.042,0x98673e)
    }
    for(let i=0;i<2;i++) {
      hair(curve([0,2.46-.117*i],[.396*s,2.46-.117*i],[2.013*s,2.771],[1.969*s,3.554+.131*i]),.286,.024)
    }
    hair([[s*.178,1.786],[s*1.058,1.786],[s*1.184,1.664],[s*1.466,1.664]],.341,.084)
    hair(curve([0,1.113],[s*.778,1.213],[s*1.531,1.63],[s*1.752,2.188]),.318,.037)
  }
  for(let j=-7;j<=7;j++) {
    const x=j*.141,y=4.846-.174*cos(j*.221)
    const h=2.027+.227*(j/7)**2
    const c=j%3?0xd18a49:0xffc869
    d.rod([x,h,.352],[x,y,.352],j%3?.008:.012,c,'shade',4)
    d.ball(x,y+.079,.362,.047,.067,.051,brass,'metal',6)
  }
  hair(curve([-1.34,4.896],[-.437,4.629],[.437,4.629],[1.34,4.896],20),.409,.109,gold)
  hair(curve([-1.31,4.791],[-.43,4.533],[.43,4.533],[1.31,4.791],20),.431,.029,0x9a6746)
  for(const s of [-1,1])d.face([[0,5.267,.366],[s*.211,5.613,.366],[0,6.123,.366]],s>0?0xeaab52:0x96623b,'shade')
  for(const [u,h,w,H] of [[-2.266,3.591,.081,.112],[2.266,3.591,.081,.112]]) {
    d.face([[u-w,h,.359],[u,h+H,.359],[u+w,h,.359],[u,h-H,.359]],gold,'shade')
  }
}

function plaque(d) {
  const r=random(84625)
  for(const [u,h,w,H,c] of [[0,0,10.041,7.821,0x1c1928],[0,.388,9.461,7.17,0x2d202d],[0,.606,9.009,6.71,0x18192c]]) {
    d.block(u,h,h*.227,w,H,.098,c,'marble',.031)
  }
  const C=3.72
  const p=(i,r)=>[r*cos(i),C+r*sin(i)]
  const circles=[]
  for(const radius of [2.264,2.316,2.789,2.821,3.292]) {
    const points=[]
    for(let j=0;j<=60;j++)points.push(p(j*TAU/60,radius))
    circles.push(points)
    mould(d,points,.24,radius===2.821?.05:.024,.053,0x74503e,0xcc925a)
  }
  for(let j=0;j<60;j++) {
    const A=circles[1][j], B=circles[1][j+1],out=circles[4][j]
    const mid=p((j+.5)*TAU/60,j%5===2?3.194:2.729)
    d.face([[...A,.204],[...mid,.204],[...B,.204]],tint(0x633b31,j%5===2?1.32:.621+.28*cos(j)),'shade')
    if(j%2) {
      const x=p(j*TAU/60,2.832)
      d.rod([...x,.209],[...out,.209],.008,0xa26c43,'shade',4)
    }
  }
  for(let i=0;i<60;i++) {
    const a=TAU*r(),R=2.838+.399*r()
    const x=R*cos(a),h=C+R*sin(a),k=.007+.014*r()
    d.face([[x-k,h,.227],[x,h+k*1.39,.227],[x+k,h,.227],[x,h-k*1.39,.227]],0xbb8251,'shade')
  }
  for(const s of [-1,1]) {
    for(let j=0;j<4;j++) {
      const k=j*.133
      const p=[[s*2.901,.726+k],[s*(3.763-k),1.883],[s*(3.763-k),5.869],[s*2.696,7.16-k]]
      mould(d,p,.209,.029,.071,0x71452e,0x956039)
    }
  }
  lyre(d)
}

export function musicWall(ctx,d) {
  d.at(58.464,96,-48,-HALF,()=>{
    // The gilt strings of an orchestral lyre above a low semicircular dais.
    // Its silhouette is legible from the far side of the dance floor.
    plaque(d)
    for(const [y,h,w,v,c] of [[.009,.112,4.546,1.537,dark],[.121,.031,4.537,1.511,brass],
      [.152,.131,4.414,1.35,plum],[.283,.031,4.398,1.349,brass],[.314,.159,4.286,1.227,0x282031]]) {
      const rim=[]
      for(let j=0;j<=24;j++)rim.push([w*cos(j*HALF/12),v*sin(j*HALF/12)])
      d.solid(0,y,.134,rim,h,c,c===brass?'metal':'marble')
    }
    ctx.nav.wall(...d.world(0,0,.604),1.249,.502,9.113)
    ctx.nav.wall(...d.world(0,0,1.395),.568,.497,6.425)
    for(const s of [-1,1]) {
      d.at(s*5.254,0,-.138,0,()=>lanternPier(ctx,d))
      d.at(s*9.712,0,-.138,0,()=>lanternPier(ctx,d))
      for(const j of [-1,1]) {
        curtain(d,s*7.496+2.02*j,j,.208,.101,7.391,2.147)
      }
      d.block(s*7.492,0,.081,4.209,7.436,.044,0x26172b,'velvet')
      for(let j=-7;j<=7;j++) {
        const x=s*7.487+j*.229
        const h=2.1+3.208*(1-Math.abs(j)/8)
        d.block(x,.429,.181,.154,h,.106,0x543343,'marble',.026)
        d.block(x,.477,.243,.029,h-.067,.042,0xb77639,'metal')
      }
      d.block(s*7.487,7.383,.169,4.491,.157,.664,0x674238,'metal',.028)
      ctx.nav.wall(...d.world(7.487*s,0,.191),.663,7.581,4.235)
      curtain(d,s*4.987,s,.451,.204,7.419,1.826)
      ctx.nav.wall(...d.world(s*4.687,0,.361),.779,7.66,.998)
      for(let i=0;i<3;i++) {
        const w=2.313+.59*i,x=w*s
        d.column(x,.476,.697,.143,.093,BRONZE,'metal',.122,8)
        d.column(x,.571,.697,.091,.098,0xffbd6e,'lamp',.111,8)
        d.column(x,.669,.697,.089,.051,0x85583b,'metal',.049,8)
      }
      lamp(ctx,...d.world(s*2.903,.617,.725),0xff9b4a,1.015,.232,4.585,1.249)
    }
    d.block(0,7.696,.174,20.715,.379,.521,marbleColor,'marble',.069)
    d.block(0,8.075,.188,20.719,.074,.558,0x704938,'metal')
  })
}

const marbleColor=0x29243b
function chandelier(ctx,d) {
  d.at(46,96,-48,0,()=>{
    const n=32
    // A graduated octagonal plaster rose in the soffit.
    for(const [r,h,c] of [[4.781,8.552,marbleColor],[4.428,8.508,0x452b31],[4.322,8.447,0x1a182e],
      [3.465,8.378,0x452e31],[3.362,8.335,0x18162b],[2.927,8.301,BRONZE],[2.883,8.24,0x1c203b]]) {
      d.column(0,h,0,r,.092,c,'metal',r,16,TAU/32)
    }
    for(let i=0;i<24;i++)d.at(0,0,0,i*TAU/24,()=>{
      const r=i%2?3.937:4.281
      d.face([[-.404,8.439,3.418],[0,8.439,r],[.404,8.439,3.418]],0x62402e,'shade')
    })
    for(const [r,h,H,t,c] of [[.483,7.83,.419,.709,BRONZE],[.181,6.951,.922,.181,0x7a4733],
      [2.016,6.92,.087,2.016,brass],[2.191,6.831,.092,2.191,dark],[2.211,6.729,.102,2.188,brass],
      [2.204,6.401,.328,2.204,0xbc723d],[2.233,6.307,.094,2.233,brass],[2.233,6.247,.06,2.233,0x452731],
      [1.792,6.191,.056,1.792,gold],[1.182,5.914,.277,1.792,0xe3984e],
      [1.153,5.838,.076,1.193,BRONZE],[.488,5.577,.261,1.151,0xffca74],[.469,5.524,.053,.494,brass],
      [.107,5.409,.115,.468,0x8c5134]]) {
      d.column(0,h,0,r,H,c,c===0xbc723d||c===0xe3984e||c===0xffca74?'shade':'metal',t,n,TAU/64)
    }
    for(let i=0;i<n;i++)d.at(0,0,0,(i+.5)*TAU/n,()=>{
      festoon(d,i)
      d.rod([0,6.288,2.236],[0,6.843,2.236],.031,0x743c26,'metal',5)
      d.rod([0,5.898,1.126],[0,6.228,1.851],.016,BRONZE,'metal',4)
      const h=6.119-(i%2)*.139
      d.block(0,h,2.011,.093,6.264-h,.109,0xf4b353,'shade',.032)
      d.column(0,h-.072,2.012,.008,.072,gold,'metal',.063,5)
      if(i%4===0) {
        d.rod([0,6.959,1.517],[0,8.271,1.586],.022,brass,'metal',4)
        d.rod([0,5.557,.407],[0,5.919,1.169],.019,0x935a38,'metal',4)
      }
    })
    lamp(ctx,...d.world(0,5.901,0),0xffac57,4.617,.144,7.214,.798)
  })
}

export function ceiling(ctx,d) {
  chandelier(ctx,d)
  d.at(48,96,-47.62,0,()=>{
    for(let i=0;i<4;i++)d.at(0,0,0,HALF*i,()=>{
      const v=i%2===0?10.83:10.36
      const w=i%2===0?20.71:21.69
      for(const [y,h,t,c] of [[7.866,.053,.309,0x754134],[7.919,.172,.314,marbleColor],[8.091,.054,.521,0xab7146],
        [8.145,.131,.566,dark],[8.276,.071,.691,0x482a2b],[8.347,.122,.823,marbleColor],[8.469,.164,.941,0x2a2234]]) {
        d.block(0,y,v-.5*t,w,h,t,c,'metal')
      }
      for(const t of [1.218,1.391,1.665])d.block(0,8.616,v-t,w-2*t,.016,t===1.391?.074:.036,0x71442f,'metal')
    })
  })
}
