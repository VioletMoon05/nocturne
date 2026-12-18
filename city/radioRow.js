import {TAU,sin,cos} from './draft.js'
import {paint} from './lapidary.js'
import {awning} from './awning.js'

const sides=[-1,1]
const amber=0xf2af56,honey=0xffd477,cream=0xffeeb1,brass=0xa66c3e,bronze=0x844032
const wine=0x680c27,black=0x111321,coal=0x0a1018,blue=0x143247
const iris=0x83edeb,scarlet=0xf35640,walnut=0x522c25
const glowUV=[[0,0],[1,0],[1,1],[0,1]]
const colours=[[0x4a1326,0xeca65d,0xbd372d],[0x591c32,0xffb37d,0xb94459],
               [0x192f3f,0x74d7d5,0x277b84],[0x0d3340,0xffbb75,0x257573]]

// Building fronts face the park. The closed shops retain their own
// original lettering and window sets. All fittings return to the jambs
// inside the existing collision margin, even on the two diagonal lots.
function infill(d,k) {
  const [casework,edge,stain]=colours[k]
  const cloth=k===1
  for(const s of sides) {
    for(let j=1;j<=4;j++) {
      const u=s*j*3.017
      d.block(u,.138,.262,.443,.439,.231,blue,'marble',.073)
      d.block(u,.584,.311,.277,5.613,.131,casework,'shell',.031)
      d.block(u,1.052,.403,.122,2.556,.051,stain,'inlay',.017)
      for(const t of sides){
        const a=u+t*.146
        d.rod([a,.58,.363],[a,3.98,.363],.028,brass,'brass',6)
        d.rod([a,4.43,.437],[a,6.374,.437],.06,bronze,'metal',7,.034)
      }
      for(const h of [.167,.483,.559,.863,3.134,4.237,6.31])
        d.block(u,h,.313,.474,.058,.197,h===.559?edge:brass,h===.559?'inlay':'metal',.022)
      d.block(u,3.152,.412,.239,.946,.125,black,'shell',.048)
      d.block(u,3.239,.486,.128,.775,.08,edge,'diffuser',.027)
      for(const a of sides)d.rod([u+a*.094,3.213,.543],[u+a*.062,4.022,.543],.017,(k===2?iris:amber),'brass',6)
      if(j>2) {
        const top=13.423+(k%3)-.87*j
        d.block(u,6.313,.33,.368,top-6.313,.446,blue,'marble',.071)
        d.block(u,6.643,.568,.106,top-7.352,.056,edge,'inlay')
        d.column(u,top-.039,.368,.182,.813,brass,'metal',.051,6)
        d.ball(u,top+.737,.368,.072,.109,.079,edge,'shade',6)
      }
    }
    for(let j=0;j<3;j++) {
      const a=s*(4.524+j*3.017)
      if(cloth)awning(d,a,1.315,{red:1,trim:edge,shade:stain})
      else{
        d.block(a,4.202,.32,2.734,.171,.642,casework,'shell',.114)
        d.block(a,4.309,.573,2.745,.063,.186,brass,'brass',.037)
        d.panel(a,4.264,.651,2.48,.018,edge,'inlay')
        d.block(a,4.117,.57,1.266,.094,.154,cream,'diffuser',.036)
      }
      d.block(a,.125,.264,2.711,.329,.135,casework,'marble',.04)
      for(const h of [.334,.417])d.panel(a,h,.344,2.616,.017,h>.4?(k===2?iris:amber):brass,'inlay')
      for(let i=-4;i<=4;i++){
        const h=.194+.321*(.5+.5*cos(i*1.526+j*1.168+k*1.13))
        const b=a+.242*i
        d.panel(b,.148,.341,.144,.124,stain,'shell')
        if(k===1)continue
        d.block(b,5.259-h,.353,.118,2*h,.107,i%2?stain:edge,'inlay',.037)
        d.rod([b,5.228-h,.462],[b,5.311+h,.462],.014,i%2?edge:brass,i%2?'shade':'metal',4)
      }
      for(const h of [4.628,5.974]){
        d.panel(a,h,.426,2.661,.029,edge,'inlay')
        d.panel(a,h+.084,.429,2.427,.013,brass,'inlay')
      }
    }
    // The first two orders of the carved cornice form a pair of wings.
    for(let i=0;i<4;i++){
      const L=11.87-i*1.02
      d.block((.117+L*.5)*s,6.174+.107*i,.381,L,.086,1.006-.084*i,
        i%2?casework:brass,i%2?'shell':'brass',.032)
      if(i===0)d.panel(s*6,6.217,.893,11.773,.027,edge,'shade')
    }
    for(const q of sides){
      const x=s*2.244+q*.153
      d.block(x,.53,.32,.079,2.614,.17,casework,'enamel',.022)
      for(const y of [.774,2.573]){
        d.rod([x,y,.409],[x,y,.427],.066,brass,'brass',10,.05,true)
      }
    }
    // Individual glass beads on sockets under the canopy.
    for(let i=0;i<=9;i++) {
      const x=(.17+i*.285)*s
      d.column(x,3.416,1.696,.069,.151,brass,'metal',.067,7)
      d.ball(x,3.414,1.696,.059,.048,.058,i===7?edge:cream,'shade',8)
    }
  }
  d.block(0,3.523,1.138,5.762,.119,1.451,black,'shell',.161)
  d.block(0,3.562,1.867,5.494,.067,.073,brass,'brass',.036)
  d.panel(0,3.572,1.908,5.391,.022,edge,'shade')
  for(const s of sides){
    d.rod([2.646*s,3.592,1.797],[2.646*s,5.9,.211],.033,bronze,'metal')
    d.rod([2.646*s,4.182,1.389],[2.646*s,4.412,1.24],.06,brass,'brass')
  }
}

// Shellac. A turned, multi-step label and a separate tone arm sit above
// a dark disc. The grooves only glint as the viewer walks beneath.
function shellac(d) {
  const y=8.873,z=2.214
  d.rod([0,y,.301],[0,y,z-.174],3.623,wine,'shell',56,3.714,true)
  for(const [i,r,col] of [[0,3.58,bronze],[1,3.431,black],[2,3.289,coal],[3,1.255,scarlet],[4,1.1,wine],[5,.92,amber],[6,.236,black]]){
    const h=z-.17+i*.073
    d.rod([0,y,h],[0,y,h+.084],r,col,i===3||i===5?'inlay':i===2?'marble':'shell',52,r-.027,true)
  }
  const p=(a,r,h)=>[sin(a)*r,y+cos(a)*r,h]
  for(let i=0;i<12;i++){
    const r=1.376+.154*i
    for(const s of sides){
      const a0=.52+TAU*.25*(1+s)
      const stop=a0+.196+.039*(i%4)
      let last=p(a0,r,z+.076)
      for(let j=1;j<=12;j++){
        const q=p(a0+(stop-a0)*j/12,r,z+.076)
        d.rod(last,q,.011,i%3?brass:amber,i%4?'inlay':'shade',4)
        last=q
      }
    }
  }
  for(const [r,col,k] of [[1.169,amber,'shade'],[3.319,brass,'brass'],[3.484,scarlet,'shade'],[3.612,bronze,'brass']])
    d.bezel(0,y,z+.047,r,.029,col,k,48)
  d.ball(0,y,z+.341,.14,.14,.139,honey,'brass',12)
  const arm=[[3.012,11.128,2.567],[3.284,10.917,2.656],[3.33,8.499,2.682],[2.521,7.8,2.712]]
  d.rod([3.05,11.107,.739],[3.05,11.107,2.575],.579,bronze,'metal',22,.424,true)
  d.chain(arm,.123,amber,'brass',10)
  d.chain(arm.map(([a,b,h])=>[a-.067,b+.018,h+.099]),.029,honey,'inlay',5)
  d.rod([2.513,7.82,2.433],[2.513,7.82,2.91],.382,wine,'metal',18,.307,true)
  d.bezel(2.513,7.82,2.937,.285,.036,amber,'brass',18)
  d.rod([2.513,7.626,2.479],[2.382,7.453,z+.085],.072,honey,'metal',5,.013)
  // Painted sheet music folds into the narrow space on either side.
  for(const s of sides)for(let j=0;j<5;j++){
    let last=[s*2.721,7.733+j*.282,1.362]
    for(let t=1;t<=20;t++){
      const a=t/20
      const end=[s*(2.721+a*8.941),7.725+j*.278+.652*sin(a*5.911)-.452*a,1.362-.641*a]
      d.rod(last,end,.024,j%2?bronze:amber,'inlay',4)
      if(j===2&&t%4===0){
        d.ball(...end,.197,.142,.109,cream,'inlay',8)
        d.rod([end[0]+.169,end[1],end[2]],[end[0]+.17,end[1]+.953,end[2]],.034,amber,'brass',5)
      }
      last=end
    }
  }
}

// A folded fan of silk and pierced gilt ribs, pinned under a cameo.
function couture(d){
  const y=5.656,z=1.521,n=14
  d.block(0,6.456,.671,3.615,3.227,1.372,wine,'shell',.211)
  const p=(v,r,dz)=>[sin(v*1.234)*r,y+cos(v*1.234)*r,z+dz+.117*r]
  for(let j=-n;j<n;j++){
    const t=j/n,m=(j+.5)/n,u=(j+1)/n
    const r=5.684-1.195*Math.abs(m)
    for(const [a,b] of [[t,m],[u,m]]){
      const c=a===t?0xe57e76:0x9b2343
      paint(d,[p(a,1.17,0),p(b,1.17,.021),p(b,r,.265),p(a,r-.119,0)],[wine,0x721630,c,0xffb297],'canvas')
      paint(d,[p(a,r-.215,.013),p(b,r-.11,.274),p(b,r,.276),p(a,r-.104,.022)],[brass,amber,honey,amber],'inlay')
    }
    d.rod(p(t,.664,0),p(t,r-.119,.037),.031,brass,'brass',6,.013)
    if(j%2===0)d.ball(...p(m,r-.56,.288),.072,.072,.058,cream,'diffuser',8)
  }
  for(const s of sides)for(let j=0;j<3;j++){
    const x=(4.518+3.015*j)*s
    const pos=t=>[x+s*1.311*t,5.371+.517*t*t,.557+.067*(1-t*t)]
    for(let i=-7;i<=7;i++)d.ball(...pos(i/7),i===0?.171:.089,.096,.098,0xffdbb3,'inlay',8)
    d.rod([x,4.891,.607],[x,5.331,.607],.01,amber,'metal')
    d.ball(x,4.833,.614,.092,.169,.116,0xc2243a,'inlay',8)
  }
  d.rod([0,y+1.009,1.837],[0,y+1.009,2.227],.771,bronze,'metal',24,.643,true)
  d.bezel(0,y+1.009,2.267,.627,.055,honey,'inlay',36)
  d.ball(0,y+1.009,2.343,.473,.471,.233,0xcc1341,'inlay',14)
}

// Three concentric orbital rings, set at different angles to the glass.
// A brass twin-engine passenger plane breaks the circle toward the river.
function atlas(d){
  const y=9.632,z=2.816
  d.block(0,6.31,.574,1.168,4.113,1.371,blue,'shell',.117)
  d.rod([0,y,.37],[0,y,z],.313,bronze,'metal',14)
  d.ball(0,y,z,2.583,2.583,1.593,blue,'enamel',32)
  const globe=(v,u,h)=>[2.627*cos(v)*sin(u),y+2.627*sin(v),z+1.648*cos(v)*cos(u)+h]
  for(let m=-3;m<=3;m++){
    const a=m*.355
    for(let j=-11;j<11;j++){
      const u=j*.14,v=u+.14
      d.rod(globe(u,a,0),globe(v,a,0),.025,brass,'metal',4)
      d.rod(globe(a,u,0),globe(a,v,0),.019,amber,'inlay',4)
    }
  }
  for(const [a,r,col,kind] of [[.18,2.966,brass,'brass'],[.69,3.541,iris,'shade'],[.74,3.64,amber,'inlay']]){
    const p=b=>[r*(cos(b)*cos(a)-sin(b)*sin(a)*.617),y+r*(cos(b)*sin(a)+sin(b)*cos(a)*.617),z+r*.79*sin(b)]
    let q=p(0)
    for(let j=1;j<=60;j++){
      const b=j/60*TAU,u=p(b)
      d.rod(q,u,.045,col,kind,6)
      q=u
      if(j%5===0)d.ball(...u,.073,.073,.073,cream,'shade',6)
    }
  }
  d.at(1.291,y+1.397,z+2.521,-.2,()=>{
    const p=(x,y,z)=>[x*.948-y*.318,y*.948+x*.318,z]
    d.rod(p(-1.87,0,0),p(.53,0,0),.084,amber,'brass',12,.258,true)
    d.rod(p(.51,0,0),p(1.69,0,0),.258,honey,'inlay',12,.136,true)
    d.ball(...p(1.623,0,0),.176,.158,.144,brass,'brass',9)
    for(const s of sides){
      paint(d,[p(-.672,-.174,0),p(.543,-.144,0),p(.328,.074,s*1.867),p(-.149,.073,s*1.839)],[bronze,honey,cream,amber],'inlay')
      paint(d,[p(-1.781,0,0),p(-1.226,0,0),p(-1.423,.132,s*.8),p(-1.736,.132,s*.752)],[bronze,amber,cream,honey],'inlay')
      d.rod(p(-.32,-.017,s*.875),p(.71,-.027,s*.875),.071,bronze,'metal',10,.19,true)
      d.rod(p(.73,-.34,s*.875),p(.73,.34,s*.875),.046,cream,'brass',6)
    }
    paint(d,[p(-1.86,0,0),p(-1.384,.05,0),p(-1.698,.539,0),p(-1.84,.557,0)],[brass,amber,cream,honey],'inlay')
    for(let j=0;j<6;j++)d.ball(...p(-.64+j*.312,.049,.247),.068,.076,.033,cream,'shade',7)
  })
  for(const s of sides){
    for(let i=0;i<5;i++){
      const h=7.023+i*.245
      d.rod([s*.592,h,1.674],[s*(9.523-.641*i),h,.708],.074,i%2?bronze:iris,i%2?'brass':'inlay',5,.022)
    }
  }
}

// Cabinet radio with a quarter-round veneer shell, a silk cone, brass
// slats, three knobs and an engraved tuning scale.
function wireless(d){
  const y=8.769
  d.block(0,6.34,1.069,5.846,2.478,2.144,walnut,'walnut',.107)
  d.rod([0,y,.019],[0,y,2.126],2.937,walnut,'walnut',42,2.912,true)
  d.rod([0,y,2.161],[0,y,2.237],2.599,bronze,'brass',42,2.615,true)
  d.rod([0,y,2.237],[0,y,2.279],2.489,black,'canvas',42,2.493,true)
  for(const s of sides)for(let j=0;j<=4;j++){
    const a=(.326+j*.469)*s
    const h=Math.sqrt(2.482**2-a*a)
    d.block(a,y-1.054,2.349,.176,1.041+h,.214,walnut,'walnut',.056)
    d.rod([a,y-.479,2.462],[a,y+h-.084,2.462],.038,amber,'brass',5)
  }
  for(const r of [2.514,2.658,2.815])d.bezel(0,y,2.256,r,.041,r===2.514?iris:brass,r===2.514?'shade':'brass',48)
  d.block(0,5.888,2.265,5.793,2.382,.503,walnut,'walnut',.146)
  d.block(0,6.394,2.541,3.74,1.029,.273,black,'shell',.081)
  d.panel(0,6.573,2.697,3.414,.74,0xfaa550,'diffuser')
  for(let i=-24;i<=24;i++){
    const a=.067*i
    d.panel(a,7.17-(i%3?.203:.386),2.704,.019,i%3?.203:.386,black,'shell')
    if(i%6===0)d.panel(a,6.694,2.713,.096,.062,black,'shell')
  }
  d.panel(.619,6.559,2.741,.053,.781,0xc82e25,'inlay')
  for(const s of sides){
    const a=s*2.341
    d.rod([a,6.96,2.468],[a,6.96,2.867],.372,brass,'metal',20,.309,true)
    d.bezel(a,6.96,2.889,.303,.028,honey,'inlay',20)
    d.panel(a,6.961,2.893,.037,.233,cream,'shade')
    for(let j=0;j<=5;j++){
      const x=s*(3.428+j*.347),h=1.091+j*.284
      d.rod([x,9-h,.793],[x,9+h,.793],.117,bronze,'metal',7)
      d.rod([x,9-h,.926],[x,9+h,.926],.048,iris,j%2?'shade':'inlay',6)
    }
    for(let i=0;i<3;i++){
      let last
      for(let j=0;j<=19;j++){
        const x=3.979+j*.383
        const p=[x*s,7.382+.137*i+sin(x*2.234)*.215,.624]
        if(last)d.rod(last,p,.023,i%2?iris:brass,'inlay',5)
        last=p
      }
    }
  }
}

export function radioRow(d){
  for(const [k,x,z,draw] of [[0,0,157,shellac],[1,48,157,couture],[2,0,109,atlas],[3,48,109,wireless]]){
    d.at(x,0,z,0,()=>{
      infill(d,k)
      draw(d)
      d.panel(0,5.159,2.741,11.598,6.347,k<2?0x49100b:0x063741,'bloom',glowUV)
    })
  }
}
