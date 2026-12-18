import { HALF, TAU, cos, sin, tint, random } from './draft.js'
import { patch } from './pigment.js'
import { copper, bronze, brass, pearl, navy, iron, ice, amber, sides } from './southWharfAlloy.js'
import { board } from './southWharfUnion.js'

const wood=0x873f22,black=0x191224,green=0x24403e,claret=0x8b1d31

function corbel(d,u,y){
  d.at(u,y,.24,0,()=>{
    d.bar(0,-.21,0,.116,.577,.16,bronze,'bronze')
    for(const s of sides){
      const x=.048*s
      d.rod([x,-.464,.068],[x,0,.47],.016,brass,'bronze',5)
      for(let j=0;j<4;j++){
        const p=k=>[x,-.302+.232*sin(k*HALF/4),.379-.239*cos(k*HALF/4)]
        d.rod(p(j),p(j+1),.019,copper,'bronze',5)
      }
    }
    d.boss(0,-.408,.077,.042,navy,'plate',6)
  })
}

function ledge(d,u,y,hue){
  d.block(u,y-.097,.393,5.744,.161,.544,hue,'walnut',.041)
  d.bar(u,y+.038,.677,5.716,.058,.047,brass,'bronze')
  d.bar(u,y-.069,.616,5.758,.041,.113,copper,'bronze')
  for(const t of [-1,0,1])corbel(d,u+t*2.346,y-.09)
}

function keyboard(d,u){
  d.at(u,3.674,.635,0,()=>{
    d.block(0,-.364,-.09,5.95,.766,.233,black,'plate',.042)
    const w=5.746/28
    for(let k=0;k<28;k++){
      const x=w*(k-13.5)
      d.bar(x,-.027,.052,w-.011,.513,.077,tint(pearl,.599+.167*sin(.713*k)),'glass')
      if(k%7===2||k%7===6)continue
      const a=x+w*.5
      d.block(a,-.049,.104,.112,.311,.113,black,'plate',.026)
      d.bar(a,.096,.163,.084,.239,.015,0x2f2639,'walnut')
    }
    for(const f of sides){
      d.bar(0,.339*f,.069,6.067,.081,.167,copper,'bronze')
      d.bar(0,.329*f,.161,5.818,.022,.021,brass,'bronze')
      d.bar(2.928*f,-.016,.047,.096,.586,.187,bronze,'bronze')
      d.boss(2.926*f,-.018,.164,.047,amber,'bulb',7,.018)
    }
  })
}

function folder(d,x,y,z,rng){
  d.at(x,y,z,rng()*.167-.084,()=>{
    const c=[0x6b4336,0x485268,0x794835,0x834a34][Math.floor(rng()*4)]
    d.block(0,0,0,.851,.141,.304,wood,'walnut')
    for(let k=0;k<5;k++){
      const a=.116-.059*k,h=.243+.041*k
      d.block(.026*k-.05,.076,a,.609,h,.021,tint(c,.758+rng()*.476),'hide')
    }
    d.panel(0,.191,.133,.476,.118,0xecd899,'plate')
    for(let j=0;j<5;j++)d.panel(.022,.217+j*.016,.136,.31,.006,black,'plate')
    d.bar(0,.126,.156,.824,.034,.027,brass,'bronze')
    d.boss(0,.082,.151,.041,brass,'bronze',7,.024)
  })
}

export function music(ctx,d){
  const rng=random(56271)
  d.at(157,0,96,HALF,()=>{
    for(const s of sides){
      const u=s*7.389
      keyboard(d,u)
      d.print(26,s*3.856,2.89,.479,1.116,.551,pearl)
      for(const y of [2.859,3.467])d.bar(s*3.856,y,.386,1.244,.051,.246,copper,'bronze')
      // A projecting dial survives at +6.04. Hang the other end card
      // between the lamps and use the same print on the reverse side.
      if(s<0)board(d,-7.132,4.074,1.374,1.371,.687,26,26)
      for(let k=-5;k<=5;k++)d.stud(s*7.392+k*.503,4.221,.561,.038,k%2?amber:pearl)
    }
    d.front={s:1,c:0,mid:d.batch('plate').i.length}
    for(const s of sides){
      ledge(d,6.896*s,.617,wood)
      for(let j=-2;j<=2;j++){
        const u=6.896*s+j*1.032
        folder(d,u,.682,.464,rng)
      }
      ctx.nav.wall(157.476,.12,96-6.896*s,.442,1.134,5.727)
    }
    ctx.nav.air(158.374,3.446,103.132,1.923,2.247,.284)
  })
}

// Dials are printed on a set-back glazed scale. The case is built around
// them from bent veneer, a brass rim and a row of Bakelite pushbuttons.
function wireless(d,x,turn){
  d.at(x,.689,.42,turn,()=>{
    d.block(0,0,0,.926,.644,.347,wood,'walnut',.059)
    d.block(0,.031,.086,.899,.543,.207,0x4a2820,'walnut',.032)
    d.bar(0,.062,.182,.84,.033,.041,brass,'bronze')
    d.print(27,0,.16,.198,.719,.35,tint(pearl,.971))
    for(const s of sides){
      d.boss(.299*s,.153,.223,.059,bronze,'bronze',12,.024)
      d.boss(.299*s,.153,.249,.046,black,'plate',12,.078)
      d.boss(.299*s,.153,.331,.029,copper,'bronze',10,.019)
    }
    for(let i=-2;i<=2;i++)d.bar(.072*i,.138,.217,.052,.044,.048,i===0?0xaa4434:pearl,'plate')
    d.bar(0,.646,0,.503,.021,.231,green,'plate')
    for(let i=-4;i<=4;i++)d.bar(i*.052,.657,0,.019,.017,.214,copper,'bronze')
  })
}

function grille(d,x){
  d.at(x,4.074,.441,0,()=>{
    d.block(0,-.742,-.087,2.782,1.443,.266,navy,'plate',.053)
    for(let j=-6;j<=6;j++){
      const h=.463+.679*cos(j*.207)
      d.bar(j*.186,0,.063,.126,h,.084,wood,'walnut')
      d.bar(j*.186,0,.107,.028,h-.041,.043,j%3===2?amber:brass,j%3===2?'wake':'bronze')
    }
    for(const s of sides)d.bar(0,.673*s,.082,2.796,.063,.076,brass,'bronze')
  })
}

export function wirelessSets(ctx,d){
  d.at(144,0,109,0,()=>{
    for(const s of sides){
      grille(d,8.323*s)
      d.bar(s*5.578,4.163,.333,2.214,1.331,.278,wood,'walnut')
      d.print(27,s*5.578,3.619,.491,2.046,1.11,pearl)
      for(const k of sides)d.bar(s*5.578,4.167+k*.571,.49,2.139,.071,.039,brass,'bronze')
      for(let j=0;j<21;j++){
        const u=s*(4.638+.249*j)
        d.stud(u,3.178,.511,.027,j%4?amber:ice,j%4?1.162:1.837)
      }
    }
    d.front={s:0,c:1,mid:d.batch('plate').i.length}
    for(const s of sides){
      ledge(d,s*6.811,.624,green)
      for(const k of [-1,0,1])wireless(d,s*(6.811+k*1.826),k*s*.092)
      ctx.nav.wall(144+s*6.811,.12,109.481,5.729,1.291,.511)
    }
  })
}

function bookcase(d,u,rng){
  const inks=[0x167161,0xd7ad66,0x982934,0xaa5d3b,0x4d728c,0xb4815c]
  d.at(u,0,.448,0,()=>{
    d.block(0,.617,-.066,2.384,.739,.293,0x201522,'walnut',.034)
    for(const s of sides){
      d.bar(s*1.158,1.002,.037,.102,.811,.369,wood,'walnut')
      d.bar(s*1.159,.998,.217,.021,.788,.047,brass,'bronze')
    }
    d.bar(0,1.378,.018,2.44,.086,.379,wood,'walnut')
    d.bar(0,1.331,.176,2.39,.021,.059,amber,'glass')
    let x=-1.091
    while(x<1.034){
      const w=.045+.067*rng(),h=.31+.198*rng(),z=.149+.024*rng()
      const color=inks[Math.floor(rng()*inks.length)]
      const v=x+w*.5
      d.block(v,.694,z-.121,w-.004,h,.249,color,'hide',.007)
      for(const t of [.096,.644,.848]){
        d.panel(v,.694+h*t,z+.006,w-.011,.011,tint(brass,.726+.316*rng()),'bronze')
      }
      if(w>.07){
        d.panel(v,.694+h*.388,z+.009,w*.719,h*.194,0x3e2521,'plate')
        for(let k=0;k<3;k++)d.panel(v,.694+h*(.412+.047*k),z+.012,w*.52,.006,brass,'bronze')
      }
      x+=w
    }
  })
}

function volumes(d,u){
  // The tips of the raised folios throw a small shadow on the binding.
  d.at(u,3.719,.501,0,()=>{
    d.bar(0,0,-.146,3.769,1.269,.398,green,'walnut')
    for(const s of sides){
      for(let j=0;j<5;j++){
        const point=a=>[s*.113+s*1.168*a,-.306+.247*sin(1.815*a)+.067*j,.153+.024*j-.063*a*a]
        d.rod(point(0),point(.5),.029,j===4?pearl:copper,j===4?'bulb':'bronze',5)
        d.rod(point(.5),point(1),.029,j===4?pearl:copper,j===4?'bulb':'bronze',5)
      }
      d.face([[0,-.192,.079],[s*.667,.367,.053],[s*.671,.221,.119]],copper,'bronze')
      d.bar(0,s*.602,.064,3.73,.041,.056,brass,'bronze')
      d.boss(s*1.557,.014,.071,.089,amber,'bulb',8)
    }
    d.boss(0,-.221,.299,.156,copper,'bronze')
    d.boss(0,-.217,.346,.111,pearl,'glass')
  })
}

export function paperShop(ctx,d){
  const rng=random(10743)
  d.at(131,0,96,-HALF,()=>{
    for(const s of sides){
      volumes(d,6.847*s)
      for(const k of sides)d.bar(s*6.821,3.766+k*.819,.444,5.486,.049,.117,brass,'bronze')
    }
    d.front={s:-1,c:0,mid:d.batch('plate').i.length}
    for(const s of sides){
      ledge(d,6.822*s,.629,wood)
      for(const k of sides)bookcase(d,6.822*s+1.338*k,rng)
      ctx.nav.wall(130.517,.12,96+6.822*s,.453,1.301,5.794)
    }
  })
}

function rose(d,x,y){
  d.at(x,y,.637,0,()=>{
    for(let k=0;k<11;k++){
      const p=(i,t,h)=>[sin((i+k)*TAU/11)*t,cos((i+k)*TAU/11)*t,h]
      const root=[0,0,.032],tip=p(0,.452,.057)
      for(const s of sides){
        const q=p(.427*s,.286,.093)
        patch(d,[root,q,tip],[0xb82c4a,0xff951f,pearl],'glass')
        d.rod(q,tip,.013,brass,'bronze',4)
      }
    }
    d.boss(0,0,.104,.112,pearl,'sail',10,.069)
  })
}

// Leather fittings, brass clasps and little hat cases below the fluted
// canopy. Keep all entrances open and preserve the stock behind the pane.
function hatBox(d,x,y,r,c){
  const height=r*1.367
  d.at(x,y,.427,0,()=>{
    d.column(0,0,0,r,height,c,'hide',r*.992,16)
    d.column(0,height-.017,0,r+.008,.058,tint(c,1.21),'hide',r+.01,16)
    for(const k of [.027,height-.019,height+.027])d.ring(0,k,0,r+.014,.007,brass,'bronze',16)
    d.bar(0,height-.032,r+.009,.04,.105,.023,brass,'bronze')
    d.boss(0,height-.036,r+.019,.013,black,'plate',6)
    for(const s of sides){
      const p=t=>[r*s*cos(t),height+.021+.11*sin(t),0]
      for(let i=0;i<4;i++)d.rod(p(i*HALF/4),p((i+1)*HALF/4),.009,0x522923,'hide',5)
      d.boss(.841*r*s,height+.039,0,.021,bronze,'bronze',7)
    }
  })
}

function fabric(d,u){
  d.at(u,3.974,.498,0,()=>{
    d.bar(0,.091,-.063,6.582,.93,.161,claret,'hide')
    const n=22
    for(let j=0;j<n;j++){
      const x=(j+.5-n*.5)*.286
      const c=j%2?0x27504a:0x377272
      const curve=(p,v)=>[x+.286*p,.458-.784*v-.123*v*sin(Math.PI*(p+.5)),.063+.119*v+.063*sin(Math.PI*(p+.5))]
      for(let k=0;k<3;k++){
        const a=k/3-.5,b=(k+1)/3-.5
        patch(d,[curve(a,0),curve(b,0),curve(b,1),curve(a,1)],[iron,c,c,tint(c,1.412)],'hide')
        d.rod(curve(a,1),curve(b,1),.016,brass,'bronze',5)
      }
    }
    for(const h of [-.556,.57])d.bar(0,h,.049,6.489,.043,.08,brass,'bronze')
    for(const f of sides){
      for(let k=0;k<4;k++){
        const x=f*(1.119+.243*k)
        d.rod([f*1.048,-.381,.292],[x,.398,.277],.019,brass,'bronze',5)
      }
    }
  })
}

export function milliner(ctx,d){
  d.at(131,0,144,-HALF,()=>{
    for(const s of sides){
      const x=s*6.891
      fabric(d,x)
      rose(d,x,4.073)
      for(const f of sides){
        d.rod([x+f*.853,3.647,.682],[x+f*2.647,4.287,.761],.034,amber,'glass',5)
        d.rod([x+f*.891,3.758,.712],[x+f*2.217,4.336,.737],.017,brass,'bronze',5)
      }
    }
    d.front={s:-1,c:0,mid:d.batch('plate').i.length}
    for(const s of sides){
      const u=s*6.896
      ledge(d,u,.623,wood)
      for(let j=0;j<5;j++)hatBox(d,u+(j-2)*1.065,.688,.207+.019*sin(j*2.34),[claret,green,0xb55838,0x32233a,0x902737][j])
      ctx.nav.wall(130.511,.121,144+u,.445,1.173,5.734)
    }
  })
}
