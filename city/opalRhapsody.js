import { cos, sin, HALF, TAU, tint } from './draft.js'
import { enamel, cabochon, glassDrop, aureole } from './opalGlass.js'
import { lamp } from './ornament.js'

const pair=[-1,1]
const bronze=0x8c4a38,brass=0xd38b46,gold=0xffbf70,pearl=0xffe1b7
const rose=0xe76243,garnet=0x771738,peach=0xff8956
const night=0x10162b,ink=0x071224,foam=0xc1f2df,lake=0x16475c,mint=0x5ac4c5

// Bent sections of ivory keyboard flank a gilded concert lyre. The white
// keys rise in two sweeps. Black notes are shorter and two steps proud.
function keyboard(d,s){
  const key=(t,r,z)=>{
    const a=.147+1.237*t
    return [s*(.874+r*sin(a)),7.436-r*cos(a),z]
  }
  const n=14
  for(let j=0;j<n;j++){
    const a=(j+.028)/n,b=(j+.97)/n,t=(a+b)*.5
    const m=key(t,2.577,.419)
    const hot=tint(pearl,.91+.197*sin(8*t))
    const p=key(a,2.422,.379),q=key(a,2.996,.391),r=key(b,2.996,.391),u=key(b,2.422,.379)
    enamel(d,[p,q,m],[bronze,hot,pearl])
    enamel(d,[q,r,m],[gold,pearl,hot])
    enamel(d,[r,u,m],[pearl,bronze,hot])
    enamel(d,[u,p,m],[brass,bronze,pearl])
    enamel(d,[q,key(a,2.996,.239),key(b,2.996,.239),r],[brass,night,bronze,gold])
    if([0,1,3,4,5].includes(j%7)){
      const h=(j+.754)/n,k=(j+1.246)/n
      const a=key(h,2.408,.499),b=key(h,2.771,.482)
      const c=key(k,2.771,.482),e=key(k,2.408,.499)
      enamel(d,[a,b,c,e],[lake,ink,night,ink])
      enamel(d,[c,b,key(h,2.767,.41),key(k,2.767,.41)],[lake,ink,ink,night])
      d.rod(a,b,.012,bronze,'metal',4)
    }
    const l=j/n,v=(j+1)/n
    for(const [r,h,z,c] of [[2.388,.028,.374,brass],[3.031,.026,.376,brass],[3.115,.014,.341,peach]]){
      d.rod(key(l,r,z),key(v,r,z),h,c,c===peach?'shade':'metal',4)
    }
    const a1=key(l,2.339,.266),a2=key(v,2.339,.266)
    const h=1.762-.559*cos(t*TAU-.881)
    const m1=key(l,h,.259),m2=key(v,h,.259)
    enamel(d,[a1,m1,m2,a2],[j%2?gold:mint,night,lake,j%2?bronze:lake])
    d.rod(a1,m1,.014,brass,'metal',4)
    if(j%2===0)d.ball(...key(t,3.132,.357),.034,.034,.043,tint(pearl,2.52),'shade',6)
  }
}

// The hollow frame has a broad, tapering enamel shoulder and two curls.
// Strings terminate at individual pins on a narrow arched tuning rail.
function lyre(ctx,d){
  for(const s of pair){
    const edge=[
      [0,4.723,.232],[.579,4.853,.191],[.883,5.149,.162],[.973,5.46,.136],
      [.962,5.697,.118],[.836,5.933,.123],[.683,6.198,.124],[.646,6.455,.117],
      [.701,6.707,.104],[.907,6.963,.091],[1.101,7.066,.082],
      [1.237,7.028,.081],[1.322,6.911,.073],[1.285,6.743,.065],[1.151,6.681,.054]
    ]
    const end=(k,f,t)=>{
      const [x,y,r]=edge[k],a=edge[Math.max(k-1,0)],b=edge[Math.min(k+1,edge.length-1)]
      const u=b[0]-a[0],v=k===0?0:b[1]-a[1],n=Math.hypot(u,v)
      return [s*(x+f*r*v/n),y-f*r*u/n,t]
    }
    for(let i=1;i<edge.length;i++){
      const a=end(i-1,1,.543),b=end(i,1,.543),l=end(i-1,-1,.528),m=end(i,-1,.528)
      const c=end(i-1,0,.689),q=end(i,0,.689)
      const hi=i%4<2?pearl:gold,lo=i%4===0?rose:bronze
      enamel(d,[a,c,q,b],[lo,gold,hi,lo])
      enamel(d,[l,c,q,m],[bronze,hi,hi,brass])
      enamel(d,[a,b,end(i,1,.372),end(i-1,1,.372)],[brass,bronze,ink,garnet])
      enamel(d,[l,m,end(i,-1,.381),end(i-1,-1,.381)],[gold,rose,night,ink])
      d.rod(c,q,.024,pearl,'shade',5)
      d.rod(l,m,.023,brass,'metal',5)
    }
    cabochon(d,s*1.141,6.692,.691,.113,.113,gold,mint,lake,10)
    d.rod([s*.671,6.446,.284],[s*.671,6.446,.589],.097,bronze,'metal',6)
    d.rod([s*.747,5.224,.271],[s*.747,5.224,.568],.126,bronze,'metal',6)
    for(let i=0;i<8;i++){
      const a=i*.077,b=a+.077
      const rail=(x,y)=>[s*x,y+.183*x*x,y>6.46?.601:.549]
      d.rod(rail(a,6.46),rail(b,6.46),.062,brass,'metal',6)
      d.rod(rail(a,6.47),rail(b,6.47),.025,pearl,'shade',5)
      if(a===0&&s===1)continue
      const r=rail(a,6.419)
      d.rod([r[0],4.719+1.044*a*a,r[2]],r,.014,i%2?gold:pearl,'shade',5)
      d.ball(r[0],r[1]+.044,.612,.026,.026,.041,mint,'shade',5)
    }
    d.chain([[0,4.548,.417],[s*.804,4.49,.417],[s*1.012,4.336,.417]],.043,brass,'metal',5)
    for(let j=0;j<3;j++){
      const x=s*(.191+j*.166)
      d.rod([x,6.821,.312],[x+.115*s,7.401-.133*j,.32],.026,brass,'metal',5,.006)
    }
  }
  d.block(0,4.239,.284,1.903,.079,.394,bronze,'metal',.039)
  d.block(0,4.312,.305,1.687,.131,.357,ink,'metal',.039)
  d.block(0,4.442,.324,1.746,.051,.432,brass,'metal',.031)
  d.rod([0,4.319,.371],[0,4.733,.546],.381,bronze,'metal',10,.173)
  cabochon(d,0,4.721,.699,.291,.321,brass,foam,lake,16)
  glassDrop(d,0,7.105,.461,.457,.817,pearl,garnet)
  d.rod([0,6.436,.492],[0,6.851,.548],.036,brass,'metal',5)
  aureole(d,0,5.671,.432,3.85,4.107,rose,.086)
  lamp(ctx,...d.world(0,4.739,.825),0xffa455,.983,.317)
}

function frieze(ctx,d){
  // Leave enough of the veined stone visible to carry the movement of
  // the keys. All of the broad surfaces use the suite's scan materials.
  d.block(0,4.203,.148,8.223,3.616,.127,night,'marble',.048)
  for(const [h,w,m,c]of [[4.197,.061,.187,bronze],[4.287,.036,.137,brass],
    [7.634,.043,.159,brass],[7.707,.119,.267,ink],[7.844,.068,.246,bronze],[7.938,.066,.319,night]]) {
    d.block(0,h,.202,8.427,w,m,c,'metal',.025)
  }
  for(const s of pair){
    d.block(s*4.059,4.219,.25,.125,3.469,.187,ink,'metal',.024)
    d.block(s*4.047,4.332,.342,.029,3.218,.037,brass,'metal')
    for(let j=0;j<6;j++){
      const x=s*(2.705+.212*j),h=.21+.268*j
      d.block(x,4.358,.277,.133,h,.144,j%2?bronze:ink,'metal',.016)
      d.block(x,4.367,.358,.044,h-.127,.017,j%2?gold:mint,'shade')
    }
    keyboard(d,s)
  }
  lyre(ctx,d)
}


// The velvet awning is seen straight down from the balloon. Pleats lap
// over one another across the rim and gather under a shallow brass boss.
function awning(d){
  const point=(j,r,h)=>[r*sin(TAU*j/24),h,r*cos(TAU*j/24)]
  d.ring(0,-.49,0,1.976,.027,bronze,'metal',48)
  d.ring(0,-.055,0,1.936,.023,brass,'metal',48)
  for(let j=0;j<24;j++){
    const a=point(j,1.923,.009),b=point(j+1,1.923,.009),low=point(j+.5,1.973,-.104)
    const p=point(j,.169,.221),q=point(j+1,.169,.221),m=point(j+.5,1.173,.183)
    const c=j%2?0x722336:0x531632
    d.face([a,b,m],c,'velvet')
    d.face([a,m,p],0x4b1221,'velvet')
    d.face([m,q,p],c,'velvet')
    d.face([b,q,m],0x822435,'velvet')
    enamel(d,[a,low,b],[0x211729,0x834434,0x241429])
    d.rod(a,p,.018,bronze,'metal',4,.011)
    d.rod(a,low,.013,brass,'metal',4)
    d.rod(b,low,.013,brass,'metal',4)
    const drop=point(j+.5,1.988,-.434)
    d.rod(low,drop,.023,bronze,'metal',5,.013)
    d.ball(...drop,.031,.043,.031,j%2?gold:0x854137,'shade',5)
  }
  d.column(0,.037,0,.276,.178,bronze,'metal',.244,16)
  d.column(0,.213,0,.254,.055,brass,'metal',.223,16)
  d.ball(0,.266,0,.124,.088,.124,0xe29651,'shade',8)
}

function parapet(d){
  for(let j=0;j<4;j++)d.at(0,0,0,HALF*j,()=>{
    const n=j===0?3.66:4.184
    d.block(0,-.038,n,8.299,.192,.223,ink,'metal',.057)
    d.block(0,.147,n,8.334,.053,.24,bronze,'metal',.059)
    d.block(0,.079,n+.117,8.132,.021,.019,0xcb8749,'shade')
    d.block(0,.006,n-.321,7.656,.027,.049,brass,'metal')
    for(let u=-3;u<4;u++){
      d.block(u,.008,n-.387,.083,.031,.133,bronze,'metal')
    }
  })
  d.at(0,0,-.236,0,()=>{
    d.ring(0,.032,0,2.657,.029,bronze,'metal',32)
    d.ring(0,.057,0,2.429,.023,brass,'metal',32)
    d.column(0,.004,0,2.398,.072,ink,'metal',2.419,32)
    for(let j=0;j<16;j++){
      const p=(i,r,y)=>[r*sin(i*TAU/16),y,r*cos(i*TAU/16)]
      const a=p(j,.273,.211),b=p(j-.474,1.671,.137),c=p(j,.782+1.531,.084),q=p(j+.474,1.671,.137)
      enamel(d,[a,b,c],[night,j%2?lake:bronze,j%2?brass:gold])
      enamel(d,[a,c,q],[0x1d2434,j%2?mint:pearl,j%2?night:0x4a1c21])
      d.chain([b,c,q],.021,brass,'metal',4)
      d.rod(a,c,.029,bronze,'metal',4)
    }
    d.column(0,.073,0,.37,.164,brass,'metal',.301,16)
    d.column(0,.236,0,.283,.031,0xd4ae7d,'shade',.249,16)
  })
}

// A second valance faces the audience. Broad drapes are lifted clear
// of the window, preserving the framed view across the garden bridge.
function hangings(ctx,d){
  d.block(0,3.61,.177,8.258,.133,.226,night,'metal',.017)
  d.block(0,3.651,.291,8.211,.023,.052,brass,'metal')
  for(const x of [-2.676,0,2.676])d.at(x,0,0,0,()=>{
    d.block(0,5.038,.161,2.529,2.577,.136,night,'marble',.023)
    for(let i=-4;i<=4;i++){
      const u=.24*i,h=.631+.267*(4-Math.abs(i))
      d.block(u,5.741,.239,.112,h,.063,ink,'metal',.013)
      d.block(u,5.899,.278,.019,h-.186,.018,bronze,'metal')
    }
    const n=36
    const p=(i,k)=>{
      const t=2*i/n-1,sag=1-t*t
      const dip=[.977,.834,.736,.63,.54,.372,.211,0][k]
      const fold=.056*cos(k*2.419)+.024*cos(29.14*t+.26*k)
      return [1.341*t,4.897-sag*dip+.069*k,.293+sag*(.061+fold)+.012*sin(i*.945)]
    }
    for(let i=0;i<n;i++){
      d.rod(p(i,0),p(i+1,0),.019,brass,'metal',4)
      for(let k=0;k<7;k++){
        const a=.483+.256*cos(k*2.431)+.08*sin(i*.36)
        d.face([p(i,k),p(i+1,k),p(i+1,k+1),p(i,k+1)],
          tint(0x8b1d38,a),'velvet',[[i/n,k/8],[(i+1)/n,k/8],[(i+1)/n,(k+1)/8],[i/n,(k+1)/8]])
      }
      if(i%2===1){
        const [x,y,z]=p(i,0)
        d.rod([x,y,z],[x,y-.111,z+.011],.012,bronze,'metal',4,.005)
        glassDrop(d,x,y-.12,z+.017,.042,.088,gold,bronze)
      }
    }
  })
  for(const x of [-4.014,-1.338,1.338,4.014]){
    d.block(x,3.719,.212,.174,3.921,.238,bronze,'metal',.046)
    d.block(x,3.745,.314,.097,3.754,.105,ink,'metal',.033)
    d.block(x,5.299,.372,.024,2.119,.028,brass,'metal')
    d.rod([x,4.003,.281],[x,4.003,.568],.053,brass,'metal',6)
    d.column(x,3.757,.535,.031,.162,bronze,'metal',.166,8)
    d.column(x,3.916,.535,.151,.431,0xf0ae69,'shade',.223,8)
    d.column(x,4.342,.535,.231,.081,bronze,'metal',.236,8)
    for(let i=0;i<8;i++){
      const p=(r,y)=>[x+r*sin(i*TAU/8),y,.535+r*cos(i*TAU/8)]
      d.rod(p(.154,3.891),p(.229,4.374),.017,ink,'metal',4)
      d.rod(p(.237,4.416),p(.037,4.673),.021,brass,'metal',4)
    }
    d.ball(x,4.679,.535,.067,.094,.067,bronze,'metal',6)
    lamp(ctx,...d.world(x,4.024,.588),0xff9d52,1.261,.36)
  }
}

export function rhapsody(ctx,d,section=draw=>draw()){
  section(()=>d.at(-3.82,0,-6.25,HALF,()=>frieze(ctx,d)))
  section(()=>d.at(-3.82,0,-6.25,-HALF,()=>hangings(ctx,d)))
  section(()=>d.at(4.57,5.905,-15.704,0,()=>awning(d)))
  section(()=>d.at(-8.16,8.35,-6.25,0,()=>parapet(d)))
  ctx.nav.air(-8.16,104.35,-6.25,8.94,.28,8.9)
  ctx.nav.air(4.57,101.905,-15.704,3.81,.355,3.81)
}
