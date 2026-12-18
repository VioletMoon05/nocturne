import { TAU, sin, cos, tint, random } from './draft.js'
import { patch } from './pigment.js'
import { worktop } from './shopDesks.js'
import { plate } from './shopGlass.js'

const navy=0x101528,ink=0x080e1d,blue=0x1c6580,red=0x831e35
const brass=0xab5a33,gold=0xffb859,honey=tint(0xffdd89,2.13),ivory=tint(0xfff4cb,3.11)
const pair=[-1,1]
const x=-.232,y=1.048

// The illustrator has cut her night sky into a circular tea-tray stage.
// The rear enamel, moon, skyline, car, bridge and books are six separate
// planes. The front edge of the bridge hides the bottom of the mechanism.
function enamel(d) {
  const n=48,r=.699
  const point=(i,r,z)=>[x+cos(i*TAU/n)*r,y+sin(i*TAU/n)*r,z]
  const band=(i,a,b,z,u,color)=>d.face([point(i,a,z),point(i,b,u),point(i+1,b,u),point(i+1,a,z)],color,'metal')
  const centre=tint(0x54dbec,2.318)
  for(let i=0;i<n;i++) {
    const p=point(i,r,-.188),q=point(i+1,r,-.188)
    const glow=p=>p[1]>y?navy:blue
    patch(d,[[x+.013,y+.093,-.188],p,q],[centre,glow(p),glow(q)])
    band(i,r,r,-.204,-.067,brass)
    band(i,r,.667,-.066,-.041,tint(gold,.539+sin(.183*i+.84)**2))
    band(i,.666,.627,-.041,-.162,navy)
    band(i,.651,.644,-.095,-.117,honey)
    const a=TAU*(i+.5)/n
    d.panel(x+.67*cos(a),y+.67*sin(a)-.006,-.036,.011,.012,i%4?gold:ivory)
  }
  const rand=random(7241)
  for(let i=0;i<45;i++){
    const a=.076+rand()*2.96,r=.217+rand()*.358
    const u=x+r*cos(a),v=y+r*sin(a),k=i%5?.006:.019
    if(i%5===0){
      d.face([[u-k,v,-.183],[u,v-k*.223,-.183],[u+k,v,-.183],[u,v+.223*k,-.183]],ivory)
      d.face([[u-k*.207,v,-.18],[u,v-k*1.47,-.18],[u+k*.207,v,-.18],[u,v+k*1.47,-.18]],ivory)
    }else d.panel(u,v,-.181,k,.008,honey)
  }
  // Two ruled arcs meet at the tips of an ivory crescent.
  const p=(i,j)=>{
    const a=i/24
    if(j===0)return [x-.049+.207*cos(-.7854+Math.PI*a),y+.302+.207*sin(-.7854+Math.PI*a),-.154]
    return [x-.118+.229*cos(-.348+2.267*a),y+.233+.229*sin(-.348+2.267*a),-.135]
  }
  for(let i=0;i<24;i++){
    const q=[p(i,0),p(i+1,0),p(i+1,1),p(i,1)]
    d.face(q,ivory,'metal')
  }
}

function city(d) {
  const rand=random(201)
  for(let i=-6;i<=6;i++) {
    const u=x+i*.087,v=y-.158,w=.0855
    const height=.21+rand()*.119+([3,-4].includes(i)?.171:0)
    const c=i%3?navy:0x173242
    d.block(u,v,-.105,w,height,.037,c)
    if(height>.329) {
      d.block(u,v+height,-.099,w*.7,.038,.038,c)
      d.panel(u,v+height+.036,-.092,.009,.066,gold)
    }
    for(let j=0;j<8;j++) {
      const h=v+.034+j*.041
      if(h>v+height-.029)break
      for(const s of pair)if(rand()>.417)d.panel(u+.019*s,h,-.083,.012,.022,i%3?gold:honey)
    }
  }
  // Five shallow planes of water catch the crossing reflection marks.
  for(let j=0;j<29;j++){
    const v=.239+.339*rand(),u=(rand()-.5)*Math.sqrt(.361-v*v)
    d.panel(x+u,y-v,-.131+.003*(j%5),.024+rand()*.126,.004+rand()*.009,j%4?0x66b0af:honey)
  }
  const rail=y-.159
  d.block(x,rail-.036,-.004,1.296,.044,.127,ink,'metal')
  d.panel(x,rail-.018,.062,1.29,.012,honey)
  d.panel(x,rail+.189,-.027,1.319,.005,gold)
  for(let j=-1;j<=1;j++){
    const p=(i,r)=>[x+j*.372+.184*r*cos(i*Math.PI/10),rail-.268+.214*r*sin(i*Math.PI/10),.051]
    for(let i=0;i<10;i++) {
      d.face([p(i,1),p(i+1,1),p(i+1,.81),p(i,.81)],brass,'metal')
      d.rod(p(i,.81),p(i+1,.81),.005,gold,'metal',3)
    }
    d.panel(x+j*.372,rail-.069,.055,.376,.034,navy)
  }
  for(const dx of [-.541,-.186,.186,.541]){
    const u=x+dx,b=rail-.272
    d.block(u,b,.019,.048,.114,.071,brass,'metal')
    d.block(u,b-.01,.023,.068,.021,.076,gold,'metal')
    d.panel(u,b+.011,.056,.021,.084,ink)
  }
  for(const s of pair){
    d.block(x+.569*s,rail-.246,.002,.076,.475,.139,ink,'metal',.008)
    d.block(x+.569*s,rail+.201,.004,.103,.023,.147,brass,'metal')
    d.column(x+.569*s,rail+.224,.011,.03,.069,ivory,'metal',.023,6)
    d.panel(x+.569*s,rail-.131,.074,.009,.316,gold)
    d.block(x+.362*s,.295,-.117,.09,.275,.14,navy,'metal')
    d.panel(x+.362*s,.296,-.038,.023,.153,brass)
  }
}

function books(d,h) {
  const u=.653,w=.513,a=u-w*.5,b=u+w*.5,top=h+.704
  d.block(u,h-.004,.052,w+.036,.71,.117,red,'metal',.012)
  d.print('leaf',u,h+.681,.117,w+.002,.021)
  d.face([[a,h,.186],[b,h,.186],[b,top,.121],[a,top,.121]],tint(0xffffff,2.58),'stock',plate('cover'))
  d.block(u,h,.187,w+.088,.024,.052,brass,'metal')
  for(let i=0;i<3;i++){
    const x=-.622+.016*sin(13*i),v=h+.063*i
    d.block(x,v,.105,.534,.063,.227,[red,blue,navy][i])
    d.print('leaf',x,v+.012,.221,.491,.039,0xffceb4)
    d.panel(x-.121,v+.006,.225,.028,.058,red)
  }
  d.print('folio',0,.046,.189,.652,.155,tint(0xfff1d5,2.218))
}

function diorama(d){
  const h=worktop(d,0,0,1.903,.241,navy)
  enamel(d)
  city(d)
  books(d,h)
}

// A clockwork car follows the groove under the bridge in both directions.
// It can be watched from the very close end of the case during the turn.
function car(d) {
  d.block(0,.011,0,.284,.121,.059,red,'metal',.016)
  d.block(0,.129,0,.296,.014,.062,navy,'metal',.011)
  d.block(0,.136,0,.255,.013,.048,brass,'metal',.012)
  d.panel(0,.052,.032,.27,.071,ink)
  for(let i=-3;i<=3;i++)d.panel(i*.037,.062,.034,.028,.054,i%2?ivory:honey)
  d.panel(0,.034,.033,.275,.007,gold)
  for(const s of pair) {
    const u=s*.094
    d.panel(.13*s,.021,.034,.013,.018,ivory)
    d.rod([u,.013,.013],[u,.013,.033],.019,ink,'metal',7,.018,true)
    d.rod([.057*s,.147,0],[.009,.186,0],.004,brass,'metal',4)
  }
  d.panel(.009,.18,.002,.083,.008,ink)
}

export function bookStage(piece,u,sill) {
  piece('river crossing',diorama,u,sill,-.108,39)
  piece('clockwork tram',car,u+x,sill+y-.149,-.086,39).animate=shuttle
}

function shuttle(){
  return (dt,t,src,dst,first)=>{
    // An eccentric cam eases the car to rest just short of each post.
    const dx=.371*sin(t*.743)
    for(let i=0;i<src.count;i++)dst.setX(first+i,src.getX(i)+dx)
  }
}
