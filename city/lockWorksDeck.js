import { HALF,TAU,sin,cos,tint } from './draft.js'
import { ink,blue,steel,pine,brass,bronze,amber,bone,sea,sides } from './lockWorksSkin.js'
import { chart } from './lockWorksType.js'
import { stamp } from './lockEtch.js'
import { bridgeZ } from './river.js'
import { bridgeDetails } from './lockWorksLantern.js'

const jade=0x13897f, shell=0xcb9a59, iron=0x262d37, claret=0x752528
const archX=j=>215.006+5.59*j

// An enamel wind rose in a lead bed. Keep its raised edges within the
// thickness of the heel; the deck and both bridge leaves stay traversable.
function compass(d,x){
  d.at(x,5.185,bridgeZ,0,()=>{
    const p=(a,r,h=.024)=>[r*sin(a),h,r*cos(a)]
    const ring=(r,u,h,c,k='brass')=>{
      for(let i=0;i<48;i++){
        const a=TAU*i/48,b=TAU*(i+1)/48
        d.face([p(a,r,h),p(b,r,h),p(b,u,h),p(a,u,h)],c,k)
      }
    }
    d.disc(0,.009,0,2.094,2.094,ink,'iron',48)
    d.disc(0,.013,0,1.979,1.979,blue,'enamel',48)
    ring(2.064,1.997,.016,shell)
    ring(1.956,1.879,.017,bronze,'copper')
    ring(1.519,1.493,.017,brass)
    ring(.718,.691,.017,shell)
    for(let j=0;j<48;j++){
      const a=TAU*j/48
      const r=j%6===0?1.52:j%3===0?1.676:1.761
      d.face([p(a-.012,r,.018),p(a+.012,r,.018),p(a+.012,1.856,.018),p(a-.012,1.856,.018)],
        j%6===0?bone:brass,j%6===0?'ivory':'brass')
    }
    for(let j=0;j<16;j++){
      const c=j%4===0,a=TAU*j/16,r=c?1.618:j%2===0?1.319:.871
      for(const s of sides){
        const u=p(a,.206,.029),v=p(a+s*.318,.419,.02),w=p(a,r,.023)
        const color=c?s>0?amber:brass:s>0?jade:pine
        d.face([u,v,w],color,c?s>0?'ivory':'brass':'enamel')
      }
    }
    d.disc(0,.03,0,.244,.244,bronze,'copper',16)
    d.disc(0,.033,0,.199,.199,brass,'brass',16)
    d.disc(0,.034,0,.151,.151,pine,'verdigris',16)
    d.disc(0,.035,0,.063,.063,amber,'ivory',12)
  })
}

function deck(d){
  for(const x of [218.127,225.538,232.949])compass(d,x)
  for(const s of sides)d.at(226.629,5.185,bridgeZ,s>0?0:Math.PI,()=>{
    // Heel plates and paired drains in the seams by each outer rail.
    for(let j=-10;j<=10;j++){
      const u=1.341*j
      d.bar(u,.009,5.798,1.331,.016,.189,iron,'iron')
      for(let k=-5;k<=5;k++)d.bar(u+.107*k,.019,5.801,.042,.014,.163,bronze,'copper')
      d.bar(u,.009,2.637,1.311,.016,.214,j%2?blue:pine,'enamel')
      d.bar(u,.017,2.777,1.335,.013,.048,shell,'brass')
      for(const f of sides)d.disc(u+f*.572,.021,2.637,.027,.027,brass,'brass',6)
    }
    for(let j=-3;j<=3;j++)for(const v of [3.124,4.864]){
      const x=j*4.007
      const c=[x,.012,v]
      for(const f of sides){
        d.face([c,[x+f*.914,.014,v],[x,.014,v+.163]],bronze,'copper')
        d.face([c,[x+f*.914,.014,v],[x,.014,v-.163]],brass,'brass')
      }
      d.disc(x,.019,v,.054,.054,ink,'iron',10)
    }
    for(let j=-6;j<=6;j++){
      const x=j*2.128
      if(s<0&&j<=-3)continue // leave the stair landing at x234 open
      d.rod([x-.86,.031,6.435],[x,.419,6.447],.037,bronze,'copper',6)
      d.rod([x+.86,.031,6.435],[x,.419,6.447],.037,bronze,'copper',6)
      d.rod([x,.129,6.408],[x,.87,6.416],.046,pine,'enamel',7)
      for(const h of [.194,.761])d.column(x,h,6.416,.064,.079,brass,'brass',.063,7)
      d.column(x,.896,6.421,.063,.089,j%3?bronze:amber,j%3?'brass':'opal',.049,9)
    }
  })
}

function anchor(d){
  // Raised cast flukes over the warm glass of a sun disk. The stepped
  // wings are folded sheet metal with a bright return, not a flat banner.
  d.pin(0,.152,-.183,1.524,blue,'enamel',.267,36)
  d.rim(0,.152,.118,1.549,.115,.203,bronze,'copper',42)
  d.rim(0,.152,.159,1.519,.043,.069,brass,'brass',42)
  d.rim(0,.152,.143,1.387,.042,.061,amber,'opal',42)
  for(let j=0;j<32;j++){
    const a=j*TAU/32
    const p=(b,r,z)=>[r*cos(a+b),.152+r*sin(a+b),z]
    d.face([p(.005,.373,.088),p(.012,1.314,.082),p(.179,1.314,.082)],
      j%2?jade:pine,j%2?'pane':'enamel')
    d.pin(...p(.089,1.462,.117),.029,j%3?brass:bone,j%3?'brass':'opal',.038)
  }
  d.rail(0,1.176,.26,.191,.057,brass,'brass',20)
  d.rod([0,-.836,.244],[0,.998,.244],.132,bronze,'copper',9,.083,true)
  d.rod([0,-.836,.349],[0,.998,.321],.063,brass,'brass',7,.029)
  d.rod([-.617,.692,.253],[.617,.692,.253],.085,brass,'brass',9,.085,true)
  for(const s of sides){
    const line=t=>[s*.941*sin(t*1.33),-.843+.901*(1-cos(t*1.33)),.251]
    for(let i=0;i<12;i++){
      const u=line(i/12),v=line((i+1)/12)
      d.rod(u,v,.101,bronze,'copper',8)
      u[2]=v[2]=.347
      d.rod(u,v,.036,brass,'brass',6)
    }
    const q=[.896*s,-.192,.367],tip=[1.08*s,.381,.262]
    d.face([[.548*s,-.173,.264],q,tip],amber,'ivory')
    d.face([[1.135*s,-.371,.257],q,tip],brass,'brass')
    d.rod([1.135*s,-.371,.257],tip,.033,brass,'brass',6)
    d.pin(.604*s,.691,.241,.109,bronze,'copper',.103)
    d.pin(.602*s,.692,.343,.067,bone,'ivory',.028)
    for(let k=0;k<5;k++){
      const x=3.309-.206*k,h=1.217-.406*k
      const base=[s*(k===4?.884:1.197),h-.667,-.031]
      const crest=[s*x,h+.553,.116]
      const fold=[s*(x-.161),h+.261,.231]
      d.face([base,[base[0],h-.369,-.006],crest,fold],k%2?jade:brass,k%2?'pane':'brass')
      d.face([base,fold,[s*(x-.083),h-.036,.041]],k%2?pine:bronze,k%2?'verdigris':'copper')
      d.rod(fold,crest,.044,brass,'brass',6)
      d.rod([base[0],h-.369,.018],crest,.038,k%2?sea:amber,'opal',7)
      const z=-.059-.046*k
      d.rod([s*(x-.039),-1.216,z],[s*(x-.039),h+.489,z],.068,steel,'iron',7)
      d.rod([s*(x-.039),h+.371,z],[s*(x-.039),h+.371,.114],.056,bronze,'copper',6)
    }
    d.rod([1.174*s,-1.331,.019],[2.983*s,1.068,-.119],.134,steel,'iron',8)
    d.rod([1.214*s,-1.271,.073],[1.107*s,.703,-.062],.127,bronze,'copper',7)
  }
}

function crest(d){
  d.at(208.835,6.919,-79.432,0,()=>{
    anchor(d)
    d.bar(0,-1.427,.021,6.521,.172,.736,iron,'iron')
    for(const s of sides)for(const x of [1.176,2.86]){
      d.mould(s*x,-1.543,.396,.673,.517,.681,blue,'enamel',.092)
      d.bar(s*x,-1.609,.039,.751,.158,.843,bronze,'copper',.048)
      d.rod([s*x,-1.732,-.441],[s*x,-.209,-.106],.097,iron,'iron',8)
    }
  })
  d.at(212.209,5.192,bridgeZ,HALF,()=>{
    d.mould(0,1.066,.156,6.718,1.264,.322,pine,'enamel',.169)
    d.mould(0,1.083,.197,6.476,1.116,.116,bronze,'copper',.107)
    stamp(d,'title',0,.69,.211,6.249,.736,tint(bone,1.058))
    for(const s of sides){
      for(const h of [.527,1.581])d.bar(0,h,s===1?.209:-.176,6.401,.063,.067,brass,'brass')
      for(let i=0;i<5;i++){
        const x=(3.398+i*.221)*s,h=1.451-.234*i
        d.bar(x,.657,.103,.168,h,.312,blue,'enamel')
        d.bar(x,.657,.263,.063,h-.052,.041,brass,'brass')
        d.pin(x,.657+h*.41,.271,.052,sea,'pane')
      }
    }
    for(let i=-3;i<=3;i++)d.bar(i*.914,.647,-.174,.128,1.35,.166,ink,'iron')
  })
}

function bay(d,j){
  d.at(archX(j),2.006,-79.976,0,()=>{
    // Set the machinery behind half-open louvers in the reveal of the
    // viaduct. Both paths across the face keep their full original width.
    chart(d,'glow',0,.073,.157,4.177,1.284,j%2?0x947667:0xddba8d)
    for(let k=-6;k<=6;k++)d.bar(.328*k,.711,.249,.047,1.471,.162,ink,'iron')
    for(let i=0;i<3;i++)d.bar(0,.366+.297*i,.254,4.186,.051,.161,blue,'enamel')
    for(const f of sides){
      const x=f*2.006
      d.mould(x,.669,.396,.191,1.347,.309,steel,'iron',.061)
      d.column(x,.072,.421,.057,1.224,bronze,'copper',.053,10)
      for(const h of [.133,.818,1.079])d.column(x,h,.421,.089,.091,brass,'brass',.087,8)
      if(j%2){
        d.mould(x*.726,.703,.407,.794,1.164,.169,ink,'iron',.043)
        chart(d,f>0?'shipping':'notice',x*.726,.169,.421,.737,1.049)
      }
    }
    d.mould(0,1.427,.482,4.153,.171,.441,bronze,'copper')
    d.mould(0,1.811,.458,3.338,.717,.381,pine,'enamel',.087)
    if(j%2)stamp(d,j===3?'bridge':'exit',0,1.593,.474,2.744,.462,bone)
    else chart(d,j===2?'pumps':'bank',0,1.536,.476,2.825,.524)
    for(const f of sides){
      for(let k=0;k<5;k++){
        const t=(2.437+.314*k),p=(r,z)=>[f*r*cos(t*.285),.526+1.837*sin(t*.285),z]
        d.rod(p(1.312,.401),p(2.084,.36),.043,shell,'brass',6)
      }
    }
  })
}

function seaChest(d,x,j){
  // Relief service hatches sit flush to the wall against the lower timber
  // pier. Rivets and sloping louvres throw shallow shadows across enamel.
  d.at(x,0,bridgeZ+13.113,0,()=>{
    d.mould(0,.905,.041,2.917,1.492,.154,ink,'iron',.092)
    d.mould(0,.91,.059,2.769,1.343,.132,j%2?blue:claret,'enamel',.068)
    d.mould(0,.909,.073,2.333,1.116,.091,iron,'iron',.05)
    chart(d,'glow',0,.447,.083,2.164,.917,j%2?0x8d5a47:0x6f8588)
    for(let k=-3;k<=3;k++){
      const v=.908+.123*k
      d.face([[-1.102,v-.034,.119],[1.102,v-.034,.119],[1.102,v+.049,.091],[-1.102,v+.049,.091]],
        k%3?blue:steel,'iron')
    }
    for(const s of sides){
      d.bar(1.189*s,.91,.109,.066,1.102,.063,bronze,'copper')
      for(let k=0;k<5;k++)d.pin(s*1.294,.393+k*.246,.053,.028,brass,'brass',.044,6)
      d.mould(1.489*s,.947,.112,.142,1.526,.236,0x695550,'stone',.037)
    }
    d.mould(0,.918,.141,.578,.365,.087,brass,'brass',.041)
    chart(d,j%2?'brass':'serial',0,.756,.149,.518,.314)
  })
}

export function hydraulicDeck(d){
  deck(d)
  bridgeDetails(d)
  crest(d)
  for(let j=0;j<4;j++){
    bay(d,j)
    seaChest(d,214.01+j*3.37,j)
  }
}
