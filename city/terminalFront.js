import {sin,cos,random,tint} from './draft.js'
import {lamp} from './ornament.js'
import {badge, ink, iron, glaze, shale, brass, copper, bright, gold, cherry, ice, cream, sides, arc, clock, light, lozenge} from './terminalCraft.js'
import {print} from './terminalPrint.js'

// A leaded wheel over the street. Each lancet is cut in three pieces with
// its own value. The darker ribs cast a second silhouette above the clock.
function glass(d) {
  const cy=8.981,r=7.013,N=25,f=random(904)
  const pt=(n,t,z)=>[r*t*cos(n*Math.PI/N),cy+r*t*sin(n*Math.PI/N),z]
  for(let i=0;i<N;i++) {
    const q=i-N*.5+.5
    const tone=[0xe97441,0xc64239,0xffac59,0xffd795,0xf29544][Math.abs(q)%5]
    const tintA=[0x586692,0x4891b0,0x92d2da,0x346795][Math.abs(q)%4]
    const a=pt(i,.37,.04),b=pt(i+1,.37,.04),e=pt(i,.94,.04),h=pt(i+1,.94,.04)
    const g=pt(i+.5,i%2?.79:.858,.078)
    d.face([a,e,g],tint(tone,f()*.32+.37),'diffuser')
    d.face([g,h,b],tint(tone,f()*.26+.53),'diffuser')
    d.face([a,g,b],tint(cherry,.74),'diffuser')
    d.face([g,e,h],tintA,'diffuser')
    d.face([e,pt(i,1,.021),pt(i+1,1,.021),h],tint(tintA,i%2?.43:.86),'diffuser')
    d.rod(pt(i,.29,.166),pt(i,1.012,.166),i%5===0?.099:.043,ink,'metal',5)
    d.rod(pt(i,.43,.255),pt(i,.994,.255),i%5===0?.047:.019,brass,'metal',5)
    d.chain([pt(i,.95,.122),pt(i+.5,i%2?.79:.858,.142),pt(i+1,.95,.122)],.045,ink)
    d.chain([pt(i,.363,.122),pt(i+.5,i%2?.79:.858,.142),pt(i+1,.363,.122)],.025,brass)
    d.rod(pt(i+.5,.43,.16),pt(i+.5,i%2?.712:.766,.16),.022,bright,'lamp',5,.057)
    lozenge(d,...pt(i+.5,.932,.159),.106,.132,cream,'lamp')
  }
  for(const [k,w,c,m] of [[.413,.11,brass],[.938,.063,ink],[1.014,.187,iron],[1.04,.043,gold,'lamp'],[1.076,.121,copper],[1.104,.036,brass],[1.12,.021,gold,'lamp']])
    arc(d,0,cy,.198,r*k,r*k,w,c,m,48)
  for(let i=0;i<45;i++){
    const a=(i+.5)*Math.PI/45
    const far=i%3===1?1.218:1.173
    d.rod([r*1.13*cos(a),cy+r*1.13*sin(a),.166],[r*far*cos(a),cy+r*far*sin(a),.166],i%3===1?.042:.022,brass,'metal',5)
  }
  for(const j of sides){
    // Enamel feathers flare out from the clock bezel like a pair of wings.
    for(let i=0;i<7;i++){
      const v=cy-2.42+i*.353
      const x=2.47-i*.062,u=5.01+i*.424
      const lift=.354+i*.37
      const z=.658-i*.041
      // A blue glass feather in a folded gold shoe. The raised central
      // ridge catches the light on one side and exposes a cooler return
      // to observers walking along the kerb.
      const pt=(t,f,h)=>[j*(x+(u-x)*t),v+lift*t+(.324+.196*t)*f,z+h]
      const side=(points,c,m)=>d.face(j<0?points.reverse():points,c,m)
      for(const [a,b] of [[0,.572],[.572,.845],[.845,1]]){
        const k=b===1?.674:a===0?.881:1
        side([pt(a,0,0),pt(b,0,0),pt(b,.442,.198),pt(a,.442,.198)],
          tint(i%2?0x2679a5:0x264874,k),'diffuser')
        side([pt(a,.442,.198),pt(b,.442,.198),pt(b,.962,.032),pt(a,.962,.032)],
          tint(i%2?0x7cdee9:0x56c1eb,k),'diffuser')
        if(b!==1)d.rod(pt(b,.027,.03),pt(b,.45,.221),.021,brass,'metal',5)
      }
      d.rod(pt(0,0,.026),pt(1,0,.026),.059,brass,'metal',6,.032)
      d.rod(pt(1,0,.032),pt(1,.442,.217),.042,gold)
      d.rod(pt(1,.442,.217),pt(1,.974,.059),.041,gold)
      d.rod(pt(.021,.442,.229),pt(.989,.442,.229),.019,ice,'lamp',5,.041)
      d.rod(pt(0,.974,.046),pt(1,.974,.046),.025,brass)
      d.ball(...pt(.846,.45,.248),.047,.048,.046,cream,'lamp',6)
    }
    for(let k=0;k<12;k++){
      const x=j*(2.8+k*.383)
      d.block(x,6.29,.059,.072,2.73,.244,k%3?iron:brass,'metal')
    }
  }
  for(let i=0;i<13;i++) {
    const a=i*Math.PI/12,h=2.844,k=i%3?.13:.201
    const pt=(r,v,z)=>[r*cos(a)-v*sin(a),cy+r*sin(a)+v*cos(a),z]
    const u=pt(h-k,0,.607),v=pt(h,-k,.622),w=pt(h+k,0,.607),q=pt(h,k,.622),o=pt(h,0,.803)
    for(const [j,[p,t]] of [[u,v],[v,w],[w,q],[q,u]].entries())d.face([p,t,o],j%2?bright:copper,'metal')
  }
}

function crown(ctx,d) {
  // Three setbacks and raked finials break the skyline above the barrel roof.
  for(const [i,y,w,h] of [[0,16.684,14.0,1.31],[1,17.946,10.25,1.14],[2,19.051,6.11,1.03]]) {
    const z=-1.46-i*.304
    d.block(0,y,z,w,h,3.252,iron,'ashlar',.19)
    d.block(0,y+h-.152,z,w+.147,.142,3.425,copper,'metal',.17)
    d.block(0,y+h-.21,z,w+.069,.035,3.398,bright,'lamp',.15)
  }
  for(let i=-9;i<=9;i++) {
    const j=Math.abs(i),y=17.52+5.4*(1-j/10)**1.32,x=.529*i
    const z=.201-.031*j
    d.block(x,16.58,z,.424,y-16.58,.71,j%2?shale:glaze,'marble',.061)
    d.block(x,17.021,z+.376,.086,y-17.22,.083,j%2?gold:ice,'diffuser')
    d.block(x,y-.18,z,.468,.162,.762,brass,'metal')
    d.column(x,y-.02,z,.202,.374,brass,'metal',.014,4,Math.PI/4)
  }
  d.column(0,22.72,.18,.083,2.293,brass,'metal',.042,8)
  d.ball(0,24.96,.18,.142,.228,.142,gold,'lamp')
  lamp(ctx,...d.world(0,24.96,.18),0xff7450,4.4,.36)
}

function pier(ctx,d,j) {
  const x=j*9.144
  d.block(x,.084,-.401,3.49,16.299,2.129,0x403f58,'ashlar',.161)
  d.block(x,14.51,-.621,3.08,3.04,2.415,glaze,'marble',.213)
  d.block(x,17.452,-.767,2.141,.99,2.108,iron,'marble',.127)
  for(const [y,w,h,c] of [[.182,3.61,.547,ink],[.744,3.55,.113,copper],[4.074,3.52,.157,brass],[6.119,3.55,.162,shale],[14.78,3.569,.205,copper],[16.196,3.551,.275,shale],[17.411,3.218,.084,brass]]) {
    d.block(x,y,-.34,w,h,2.424,c,'metal',.213)
    d.block(x,y+h,-.34,w-.164,.032,2.395,brass,'metal',.202)
  }
  for(let k=-3;k<=3;k++) {
    const a=x+.392*k,z=.902-.065*Math.abs(k)
    const h=18.87-.87*Math.abs(k)
    d.block(a,.861,z,.327,h-.861,.382,iron,'marble',.04)
    d.block(a,6.74,z+.203,.181,h-7.19,.049,k===0?0xffcc79:0x5e7b91,'diffuser')
    d.block(a,7.014,z+.232,.049,h-7.807,.061,k%2===0?bright:gold,'lamp')
    d.column(a,h,z,.157,.559,brass,'metal',.015,5)
    for(const y of [1.214,6.544,h-.362])d.block(a,y,z,.382,.16,.463,brass,'metal',.042)
  }
  d.block(x,.187,1.031,1.663,.79,.501,ink,'marble',.123)
  d.block(x,.962,1.038,1.743,.093,.536,brass,'metal',.121)
  light(ctx,d,x,2.461,1.081,.296,2.168,0xffdb8a,1.45)
  for(const k of sides){
    d.rod([x+k*.72,1.03,1.197],[x+k*.466,3.943,1.197],.085,copper)
    d.rod([x+k*.666,1.03,1.274],[x+k*.422,3.728,1.274],.021,gold,'lamp')
    // Travellers' enamel cabinets sit between the lamp and the jamb.
    // The outer pair holds advertisements, the inner pair a route plan.
    const u=x+k*1.172
    d.block(u,.832,1.026,.812,2.771,.253,iron,'marble',.081)
    d.block(u,1.321,1.179,.784,1.359,.142,copper,'metal',.043)
    d.block(u,1.36,1.247,.712,1.297,.071,ink,'metal',.018)
    print(d,j===k?(j>0?'mail':'pearl'):'atlas',u,1.456,1.303,.623,1.046,0xffebd2)
    for(const v of [1.247,2.712,3.316])
      d.block(u,v,1.167,.826,.074,.331,brass,'metal',.032)
    for(let n=0;n<3;n++){
      d.panel(u,.948+.078*n,1.166,.614,.036,ink,'metal')
      d.panel(u,2.893+.119*n,1.178,.198+.184*n,.039,k===j?ice:cream,'diffuser')
    }
    d.column(u,2.665,1.258,.126,.043,cream,'diffuser',.115,10)
    for(const l of sides)d.rod([u+l*.338,1.414,1.295],[u+l*.338,2.569,1.295],.018,bright)
  }
  lamp(ctx,...d.world(x,10.73,1.19),ice,6.34,.263)
}

function doors(ctx,d) {
  // Recessed bronze scraper just behind the pavement cut. Bevels and
  // rounded strap ends catch the reflections under the marquee.
  d.block(0,.121,-.673,8.431,.014,1.089,ink,'metal',.051)
  for(const j of sides) {
    d.block(0,.133,-.673+j*.501,8.381,.007,.048,brass,'metal')
    for(let k=0;k<22;k++){
      const x=j*(.176+k*.187)
      d.block(x,.134,-.673,.038,.008,.929,k%5?copper:brass,'metal',.009)
    }
  }
  for(const j of sides) {
    d.block(j*7.473,.119,-.542,6.444,4.17,1.303,shale,'ashlar',.14)
    d.block(j*6.212,.142,.149,3.31,3.991,.322,ink,'marble',.061)
    for(let i=0;i<5;i++){
      const x=j*(4.968+i*.571)
      d.block(x,.265,.342,.467,3.16,.077,tint(0xe9a25e,i%2?.292:.633),'diffuser')
      d.block(x,.29,.41,.055,3.131,.062,iron,'metal')
      d.chain([[x-.206,1.1,.408],[x,2.738,.408],[x+.206,1.1,.408]],.025,brass)
      d.chain([[x-.206,2.75,.438],[x,2.305,.444],[x+.206,2.75,.438]],.02,copper)
      lozenge(d,x,1.399,.452,.186,.282,ink)
      lozenge(d,x,1.399,.461,.142,.216,i%2?copper:glaze)
      lozenge(d,x,1.399,.473,.044,.133,brass)
      d.block(x,.547,.397,.458,.337,.112,iron,'marble')
      for(let n=0;n<3;n++)d.block(x,.604+n*.081,.454,.342,.024,.025,brass,'metal')
    }
    for(const y of [.356,.93,2.929,3.398])d.block(j*6.126,y,.428,2.801,.051,.105,copper,'metal')
    d.block(j*4.49,.123,-.213,.407,4.21,1.722,glaze,'marble',.064)
    for(let k=0;k<4;k++)d.block(j*(4.313+k*.105),.129,.653,.041,3.94,.142,k%2===0?copper:brass,'metal')
    light(ctx,d,j*4.489,2.735,.798,.129,1.459,cream,.882)
    badge(d,j===1?'NIGHT  MAIL':'↓   SUBWAY',j*6.118,3.454,.471,2.671,.559)
    for(const h of [.511,1.007,2.911]){
      d.block(j*6.126,h,.5,2.782,.033,.051,brass,'metal')
    }
    d.block(j*6.167,.136,.583,3.108,.361,.26,ink,'marble',.054)
    d.block(j*6.167,.489,.591,3.146,.045,.322,brass,'metal',.047)
  }
  // Deep marquee with a coffered underside, shadow gap, two rows of bulbs.
  d.block(0,4.217,.01,17.44,1.689,3.509,ink,'marble',.329)
  d.block(0,4.07,.041,17.722,.176,3.693,copper,'metal',.396)
  d.block(0,5.933,.014,17.847,.217,3.665,iron,'marble',.382)
  for(const y of [4.278,5.84,6.142])d.block(0,y,.037,17.776,.039,3.67,gold,'diffuser',.37)
  for(let i=-33;i<=33;i++){
    const x=.24*i
    d.ball(x,4.153,1.896,.055,.058,.053,cream,'lamp',5)
    if(i%2===0)d.ball(x,6.04,1.867,.041,.041,.042,bright,'lamp',5)
  }
  for(let i=-5;i<=5;i++){
    d.block(i*1.338,4.035,.035,1.224,.056,3.331,ink,'metal',.08)
    for(const z of [-.91,.11,1.081]){
      d.column(i*1.338,4.003,z,.246,.04,copper,'metal',.246,8)
      d.column(i*1.338,3.989,z,.207,.024,0xffdfa3,'diffuser',.207,8)
    }
  }
  // A vertical reveal separates the inner grille from the shadowed
  // edge of the name-board. Continue the brass around both returns.
  for(const j of sides){
    for(let i=0;i<3;i++){
      const y=4.598+.318*i
      d.block(j*8.746,y,.012,.109,.108,2.731,i===1?gold:brass,'metal')
      d.block(j*8.818,y+.014,.043,.052,.067,2.238,i===1?cream:gold,'diffuser')
    }
    for(let i=0;i<9;i++){
      const z=-1.089+i*.283
      d.ball(j*8.886,4.145,z,.055,.056,.059,cream,'lamp',6)
    }
    for(let i=0;i<5;i++){
      const x=(7.943+.104*i)*j,y=4.509+.092*i
      d.block(x,y,1.78,.069,1.102-.176*i,.108,i%2?brass:gold,i===0?'diffuser':'metal')
    }
  }
  print(d,'name',0,4.381,1.788,13.477,1.396)
  for(const j of sides) {
    lozenge(d,7.206*j,5.043,1.79,.451,.608,brass)
    lozenge(d,7.206*j,5.043,1.817,.31,.478,ice,'diffuser')
    lamp(ctx,...d.world(4.413*j,4.037,1.93),0xffbf6f,5.49,.196,7.406,1.23)
  }
}
export function buildFront(ctx,d,parent) {
  d.block(0,4.192,-.769,20.81,12.95,1.18,iron,'ashlar',.124)
  d.block(0,16.4,-.912,20.96,.273,1.798,brass,'metal',.094)
  crown(ctx,d)
  glass(d)
  for(const j of sides) pier(ctx,d,j)
  clock(ctx,d,parent,0,8.981,1.042,2.414)
  lamp(ctx,...d.world(0,8.981,1.226),0xffbe58,11.443,.227)
  doors(ctx,d)
}
