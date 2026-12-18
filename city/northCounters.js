import { random, sin, cos, tint } from './draft.js'
import { wheel,hoop } from './movement.js'
import { enamel } from './northPrint.js'
import { dark,blue,jade,bronze,brass,pearl,coral,celadon,sides,sign,poster,strip,garland,glow,opal,prism } from './northCraft.js'

const night=0x19182a,walnut=0x763b2c,wax=0xb72f24,amber=0xff9742,wine=0x67192f,smoke=0xb08b71

// A metal-edged terrazzo inset in the existing ring walk. The plate ends
// short of the curb and the passing footway retains the same height.
function threshold(d,col,count=9) {
  const w=5.037,z=1.592
  d.block(0,.001,z,w,.005,1.588,night,'metal')
  const at=(a,r,h)=>[1.856*r*cos(a),h,z+.633*r*sin(a)]
  for(let i=0;i<count*2;i++){
    const a=-i*Math.PI/count,b=a-Math.PI/count
    const point=at((a+b)*.5,.946,.014)
    d.face([at(a,.196,.014),point,at(b,.196,.014)],i%2?col:bronze,'metal')
    strip(d,at(a,1,.017),at(b,1,.017),brass,.019)
  }
  for(const j of sides) {
    d.block(j*2.468,.008,z,.044,.011,1.497,brass,'metal')
    d.block(0,.008,z+j*.769,w,.011,.041,brass,'metal')
    for(let i=0;i<4;i++)
      d.block(j*(2.022+.087*i),.009,z,.032,.012,1.183-i*.143,i%2?brass:col,'metal')
    for(let n=0;n<8;n++){
      const x=j*(2.706+n*.31)
      d.block(x,.003,z,.021,.008,1.451,bronze,'metal')
    }
  }
  d.column(0,.013,z,.171,.012,brass,'metal',.161,12)
}
function letter(d,x,y,z,angle,w=.28,c=pearl) {
  d.at(x,y,z,angle,()=>{
    d.block(0,0,0,w,w*.673,.017,c,'diffuser')
    for(const j of sides) {
      strip(d,[j*w*.483,w*.636,.011],[0,w*.256,.011],bronze,.0039)
      strip(d,[j*w*.478,w*.037,.012],[j*w*.129,w*.346,.012],smoke,.0031)
    }
    wheel(d,0,w*.267,.018,.024,.016,wax,'metal',8)
    enamel(d,'stamp',w*.366,w*.419,.024,w*.192,w*.202)
  })
}
function scale(d,x,y,z) {
  d.block(x,y,z,.546,.124,.293,blue,'metal',.028)
  d.block(x,y+.099,z,.581,.036,.323,brass,'metal',.03)
  wheel(d,x,y+.361,z+.047,.259,.179,jade,'metal',16)
  wheel(d,x,y+.361,z+.063,.233,.039,brass,'metal',20)
  wheel(d,x,y+.361,z+.078,.193,.033,pearl,'diffuser',24)
  for(let i=-6;i<=6;i++){
    const a=i*.354
    strip(d,[x+.194*sin(a),y+.361+.194*cos(a),z+.081],
      [x+.142*sin(a),y+.361+.142*cos(a),z+.082],dark,.007)
  }
  strip(d,[x,y+.361,z+.089],[x+.089,y+.483,z+.09],wax,.009)
  d.column(x,y+.584,z-.062,.04,.09,bronze,'metal')
  d.column(x,y+.66,z-.062,.114,.058,brass,'metal',.296,12)
}
function parcel(d,x,y,z,w,h,l,c,angle) {
  d.at(x,y,z,angle,()=>{
    d.block(0,0,0,w,h,l,c,'hide',.017)
    for(const j of sides){
      d.block(j*w*.287,-.007,0,.022,h+.015,l+.028,smoke,'metal')
      d.block(0,h*j*.211+h*.5,0,w+.016,.019,l+.013,smoke,'metal')
    }
    const u=w*.094,zf=l*.5+.016
    d.panel(u,h*.36,zf,w*.297,h*.254,tint(pearl,.56),'diffuser')
    for(let n=0;n<3;n++)d.panel(u-w*.02,h*(.396+n*.077),zf+.004,w*(.159+n*.023),h*.019,blue,'metal')
    enamel(d,'stamp',w*.379,h*.689,zf,w*.132,w*.132)
  })
}

export function postalCounters(ctx,d) {
  threshold(d,jade,8)
  for(const j of sides){
    // Both slots are clear of the door swing, in the locked side windows.
    const x=j*3.983
    for(const u of [-.891,.891]) {
      d.block(x+u,.447,.111,.135,.721,.582,jade,'metal')
      d.block(x+u,.543,.41,.076,.537,.041,brass,'metal')
      strip(d,[x+u,.661,.346],[x+u,1.149,.612],bronze,.033)
    }
    d.block(x,1.188,.238,2.639,.129,.963,walnut,'walnut',.045)
    d.block(x,1.297,.242,2.711,.039,.988,brass,'metal',.053)
    d.block(x,1.339,.016,2.694,.258,.143,jade,'metal')
    d.block(x,2.868,.089,2.863,.179,.349,bronze,'metal')
    for(let n=0;n<4;n++) {
      const u=x-.931+n*.596
      d.block(u,1.433,.046,.563,.332,.196,blue,'metal')
      d.block(u,1.551,.143,.432,.084,.036,dark,'metal')
      d.block(u,1.649,.148,.468,.023,.065,brass,'metal')
      if(n===1||n===3)letter(d,u,1.546,.186,-.157*j,.231,tint(pearl,.459))
    }
    const u=x+j*.621
    poster(d,'tariff',u,1.796,.12,.969,.969)
    scale(d,x-j*.817,1.336,.394)
    for(let n=0;n<3;n++)parcel(d,x+j*.215,1.339+n*.058,.484,.323,.054,.238,n%2?smoke:walnut,(n-1)*.248)
    for(let n=0;n<6;n++){
      const q=x-j*(.218+n*.196)
      strip(d,[q,1.737,.089],[q,2.862,.089],brass,.021)
    }
    opal(ctx,d,x-j*.681,2.879,.189,.488,.116,pearl,.772)
    // Postboxes mounted into two existing bronze piers.
    const u0=j*1.996
    d.block(u0,1.216,.53,.68,1.375,.218,wine,'metal',.049)
    d.block(u0,2.548,.537,.714,.099,.241,brass,'metal',.042)
    d.block(u0,2.167,.627,.519,.081,.051,dark,'metal')
    d.block(u0,2.266,.643,.561,.033,.107,brass,'metal')
    enamel(d,'stamp',u0,1.487,.649,.442,.452)
    wheel(d,u0,1.329,.666,.044,.044,brass,'metal',10)
    for(let k=0;k<6;k++){
      const b=j*(5.381+k*.189)
      d.block(b,.106,.579,.093,.517,.069,bronze,'metal')
    }
  }
}

function travelCoach(d) {
  // An empty, illuminated luggage van on the back siding. The freight
  // crates, iron grille and window mullions are separate layers in depth.
  const z=-8.427
  d.block(0,.777,z,14.766,3.237,2.89,jade,'metal',.217)
  d.block(0,3.987,z,15.217,.483,3.128,blue,'metal',.211)
  for(const y of [.774,1.347,1.737,3.678,3.929])
    d.block(0,y,z+1.461,14.646,.071,.127,brass,'metal')
  for(let n=-4;n<=4;n++){
    const x=n*1.517
    d.block(x,1.881,z+1.476,1.379,1.693,.156,bronze,'metal',.041)
    d.panel(x,1.954,z+1.559,1.214,1.539,n%3?0xf69741:0xab5232,'diffuser')
    d.panel(x,1.923,z+1.584,.087,1.586,night,'metal')
    d.panel(x,2.971,z+1.574,1.239,.041,night,'metal')
    d.panel(x,3.187,z+1.588,1.276,.283,wine,'metal')
    if(n%2===0){
      for(const j of sides)d.panel(x+j*.37,2.021,z+1.588,.28,.123,night,'metal')
    }
  }
  sign(d,'NIGHT MAIL',0,.947,z+1.568,3.676,.708,wine)
  for(const j of sides)for(const k of sides) {
    const x=j*5.512+k*.871
    wheel(d,x,.567,z+1.266,.543,.288,night,'metal',12)
    hoop(d,x,.567,z+1.279,.519,.065,bronze,'metal',16)
  }
}
export function yard(ctx,d) {
  const r=random(84271)
  travelCoach(d)
  threshold(d,wine,12)
  for(const j of sides) {
    for(let i=0;i<5;i++){
      const x=j*(2.559+i*.936),z=-1.549-r()*.896,h=.319+.268*r()
      for(let k=0;k<1+(i%3);k++){
        parcel(d,x,.114+k*h,z,.624+.124*r(),h,.691,r()<.5?walnut:0x976341,r()*.34-.17)
      }
    }
    // Hinged bronze grille, plus ticket and baggage windows in the outer
    // bays. Only the old entrance apron projects in front of the barrier.
    for(let i=0;i<=4;i++){
      const x=j*(.188+i*1.408)
      d.block(x,.542,.074,.176,3.525,.267,bronze,'metal',.025)
      d.block(x,3.956,.082,.192,.206,.311,brass,'metal',.028)
      d.column(x,4.064,.076,.104,.288,bronze,'metal',.014,6)
      if(i<4)garland(d,[x,3.747,.204],[x+j*1.408,3.747,.204],.296,.028,brass,'metal',6)
    }
    for(const y of [.551,.832,2.667])
      d.block(j*3.403,y,.156,6.782,.052,.118,brass,'metal')
    const x=j*4.394
    d.block(x,.621,.113,2.146,2.333,.319,night,'metal',.053)
    d.block(x,.638,.346,1.812,.701,.164,walnut,'walnut')
    d.block(x,1.274,.354,2.312,.103,.689,brass,'metal',.061)
    d.panel(x,1.394,.278,1.873,1.323,0xeb9045,'diffuser')
    for(let k=-4;k<=4;k++)d.block(x+k*.189,1.444,.337,.041,1.306,.117,bronze,'metal')
    sign(d,j<0?'TICKETS':'LUGGAGE',x,2.814,.293,2.359,.537,wine)
    if(j>0)parcel(d,x+.464,1.378,.46,.541,.373,.33,0x95642c,.126)
    else poster(d,'ticket',x-.386,1.494,.369,.968,.968)
    opal(ctx,d,x+j*.562,2.482,.472,.426,.138,pearl,1.108)
    glow(ctx,d,j*2.841,2.985,-3.371,amber,6.684,6.112,1.936,.268)
    glow(ctx,d,j*5.163,1.917,.897,coral,5.127,6.944,1.399,.207)
    strip(d,[j*.297,1.761,.236],[j*.297,2.335,.236],brass,.043)
  }
  d.block(0,1.844,.295,1.329,.063,.09,bronze,'metal',.03)
  d.block(0,1.483,.311,.283,.328,.156,brass,'metal',.039)
  wheel(d,0,1.686,.402,.042,.044,dark,'metal',8)
  glow(ctx,d,0,2.622,-4.937,celadon,5.947,8.676,1.638,.251)
}

export function palms(ctx,d) {
  threshold(d,0xd44468,10)
  for(const j of sides){
    const x=1.788*j
    d.block(x,.315,.292,.247,3.873,.286,jade,'metal',.043)
    d.block(x*.993,.367,.496,.093,3.676,.113,brass,'metal')
    d.block(x,.115,.267,.403,.518,.521,blue,'metal',.057)
    d.block(x,.624,.298,.449,.072,.536,bronze,'metal',.051)
    poster(d,'menu',1.184*j,1.735,.384,.824,.823)
    d.block(.886*j,.822,.264,1.356,.055,.122,brass,'metal')
    d.block(.886*j,2.833,.264,1.356,.059,.122,brass,'metal')
    d.block(.128*j,1.403,.353,.071,1.257,.131,brass,'metal',.016)
    for(let k=0;k<4;k++) {
      const u=j*(.247+k*.372)
      d.block(u,.867,.263,.031,.78,.073,bronze,'metal')
      prism(d,u,1.174,.314,.117,.283,brass,k%2?celadon:coral)
    }
    d.panel(.921*j,.36,.302,1.496,.327,jade,'metal')
    d.panel(.921*j,.41,.311,1.272,.193,walnut,'walnut')
    for(const k of sides)strip(d,[j*.128,2.033+.491*k,.296],[j*.128,2.033+.491*k,.511],brass,.038)
    strip(d,[j*.128,1.522,.511],[j*.128,2.544,.511],bronze,.035)
    for(let n=0;n<3;n++){
      const u=j*(.329+n*.442)
      d.block(u,4.081,1.441,.057,.133,2.218,bronze,'metal')
    }
    d.column(x,4.038,1.87,.316,.148,pearl,'diffuser',.41,10)
    d.column(x,4.021,1.87,.236,.043,brass,'metal',.27,10)
    glow(ctx,d,x,3.624,2.363,0xff8476,5.046,6.183,1.138,.249)
  }
  for(let n=-5;n<=5;n++){
    const angle=n*.242
    const high=3.074+.848*cos(angle)
    strip(d,[0,2.931,.392],[1.594*sin(angle),high,.384],brass,.033)
    d.ball(1.594*sin(angle),high,.383,.044,.079,.04,n%2?pearl:coral,'lamp',6)
  }
}
