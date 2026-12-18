import { Draft, TAU, sin, cos, tint, random } from './draft.js'
import { eveningGown, dinnerJacket } from './shopAtelier.js'
import { plate, silkRow } from './shopGlass.js'
import { wireless } from './shopReceivers.js'
import { enamelDisc } from './shopRadio.js'
import { paint } from './lapidary.js'

const gold=0xffc57b,trim=0xc17950,bronze=0x783d38,honey=0xffdaa3,sable=0x1b172b
const ox=0x872535,blue=0x235061,green=0x206055,rust=0xc14e3e
const pair=[-1,1]

// The whole collection shares one painted surface. Swept sections use
// the neutral centre of the silk swatch. Broad faces sample the direction
// of the grain, and the price slips have their own small engraved plates.
export class Cabinet extends Draft {
  batch(){return super.batch('stock')}
  vertex(batch,x,y,z,nx,ny,nz,col,u,v) {
    super.vertex(batch,x,y,z,nx,ny,nz,col,this.broad?u:.411,this.broad?v:silkRow)
  }
  face(points,color,kind,uv) {
    this.broad=!!uv||points.length===4
    const grain=kind==='metal'?'brass':'silk'
    super.face(points,color,'stock',uv||(this.broad?plate(grain):undefined))
    this.broad=false
  }
  print(id,x,y,z,w,h,c=0xffffff){this.panel(x,y,z,w,h,c,'stock',plate(id))}
}

function record(d,x,y,width,c,key='album') {
  const z=.037
  d.face([[x-width/2,y,z+.071],[x+width/2,y,z+.071],[x+width/2,y+width,z],[x-width/2,y+width,z]],c,'stock',plate(key))
  d.block(x,y-.002,z+.079,width+.036,.018,.028,gold,'metal')
  d.rod([x,y,z-.124],[x,y+width*.72,z+.019],.014,bronze,'metal',4)
}

function gramophone(d) {
  d.block(0,0,0,.712,.178,.368,bronze,'stone',.047)
  d.print('walnut',0,.022,.185,.586,.139,0xe69a68)
  d.print('rail',0,.042,.19,.317,.096)
  for(const y of [.014,.166])d.panel(0,y,.19,.63,.009,gold)
  d.column(-.081,.178,.013,.159,.023,trim,'metal',.159,20)
  d.column(-.081,.201,.013,.159,.014,sable,'metal',.163,24)
  // A black shellac side on the turntable. The pickup rests outside the
  // centre label, on a double joint anchored in a brass collar.
  const [[l,b],[r],[,t]]=plate('sideA'),disc=[],uv=[]
  for(let j=0;j<24;j++){
    const a=j*TAU/24,u=cos(a),v=sin(a)
    disc.push([-.081+.162*u,.216,.013-.162*v])
    uv.push([l+(r-l)*(.5+.5*u),b+(t-b)*(.5+.5*v)])
  }
  d.face(disc,tint(0xffffff,2.194),'stock',uv)
  d.column(-.081,.216,.013,.008,.016,gold,'metal',.006,6)
  d.column(.154,.178,-.017,.038,.032,trim,'metal',.032,8)
  d.column(.154,.21,-.017,.018,.055,honey,'metal',.018,8)
  d.chain([[.154,.265,-.017],[.127,.282,.043],[.037,.261,.113],[.017,.239,.109]],.011,gold,'metal',6)
  d.rod([.017,.239,.109],[.017,.239,.133],.022,honey,'metal',7,.018,true)
  // Sweep the lip along the curved bore. An eccentric flange puts the
  // bell just behind the glass and exposes the ridges in its throat.
  let prior
  for(const [x,y,z,r,t] of [
    [.222,.171,-.097,.026,0],[.251,.383,-.101,.035,.06],
    [.186,.516,-.117,.047,.756],[.065,.597,-.092,.079,1.043],
    [-.051,.663,-.056,.139,1.133],[-.156,.71,-.019,.224,1.163]]){
    const row=[]
    for(let i=0;i<20;i++){
      const a=i*TAU/20,u=r*cos(a),v=r*sin(a),k=i%2===0?1.032:.976
      row.push([x+.87*u*cos(t)+.489*v,y+u*sin(t),z+v*.87*k-.489*u*cos(t)])
    }
    if(prior)for(let i=0;i<20;i++){
      const n=(i+1)%20
      const color=i%3===0?gold:i%2===0?0xd07b3d:0xeaa059
      d.face([prior[i],prior[n],row[n],row[i]],tint(color,Math.min(1.32,.038+r*5.57)),'metal')
      if(i%2===0&&r>.137)d.rod(prior[i],row[i],.0028,honey,'metal',3)
    }
    prior=row
  }
  d.chain(prior.concat([prior[0]]),.006,gold,'metal',5)
}

function hat(d,h,c,brim) {
  const r=brim?.245:.198
  d.column(0,0,0,.121,.031,trim,'metal',.109,10)
  d.column(0,.031,0,.076,.088,bronze,'metal',.029,8)
  d.column(0,.119,0,.017,h-.124,gold,'metal',.017,6)
  d.column(0,h-.129,0,.023,.109,bronze,'metal',.097,7)
  // A curled brim of felt, its side walls rolling over a silk ribbon.
  const ring=(i,row)=>{
    const a=TAU*i/16,u=cos(a),v=sin(a),left=brim?.022:-.017
    const [rx,rz,y]=[
      [r,.187,-.026],[r-.008,.178,-.017],[.146,.148,.011],
      [.141,.144,.083],[.127,.133,.137],[.109,.113,brim?.154:.174],
      [.063,.093,brim?.147:.196],[.003,.006,brim?.139:.201]
    ][row]
    const crease=brim&&row>3?-.026*Math.max(0,v)*Math.abs(u):0
    const curl=row<2?.043*u*u+left*u-.023*v:row>3?.011*u:0
    return [rx*u,h+y+curl,rz*v+crease]
  }
  for(let j=0;j<7;j++)for(let i=0;i<16;i++){
    const k=j===0?.582:j===5?1.343:j>5?.86:1
    d.face([ring(i,j),ring(i+1,j),ring(i+1,j+1),ring(i,j+1)],tint(c,k))
  }
  const band=brim?0x2b1c29:0x91343b
  d.column(0,h+.015,0,.148,.04,band,'stone',.146,16)
  d.column(0,h+.053,0,.148,.004,trim,'metal',.147,16)
  const x=brim?-.087:.079
  d.panel(x,h+.018,.135,.054,.036,trim)
  d.panel(x,h+.025,.137,.04,.022,band)
  for(let j=0;j<7;j++) {
    const p=(i,v)=>[x*(1+i*.159)+v,h+.037+i*.022,.136-i*.0065]
    const f=.017*sin((j+.5)*.415)
    d.face([p(j,0),p(j+1,.001),p(j+1.3,f),p(j+.1,f)],honey)
    d.face([p(j,0),p(j+.07,-f*.81),p(j+1.5,-f),p(j+1,.001)],trim)
  }
}

function hatbox(d,c) {
  d.column(0,0,0,.179,.19,c,'stone',.18,12)
  d.column(0,.183,0,.193,.045,trim,'metal',.193,12)
  for(const x of [-.137,.137])d.rod([x,.19,.122],[0,.046,.196],.008,honey,'metal',4)
  d.panel(0,.054,.183,.134,.066,bronze)
  d.panel(0,.064,.186,.105,.043,gold)
  d.panel(0,.068,.188,.099,.034,0x42223a)
  d.print('vent',0,.071,.19,.097,.031)
}

function bag(d,x,y,z,w,h,c,stacked=false) {
  const b=z+.136
  // Seat the case into its stand, so there is one visible contact plane.
  d.block(x,y-.004,z,w,h+.004,.265,c,'stone',.029)
  d.print('case',x,y+.01,b,w-.041,h-.018,c===green?0x86ffcf:0xffd4aa)
  if(w>.635&&h>.31)d.print('rail',x+.013,y+h*.362,b+.003,.173,.065,0xffedc6)
  d.panel(x,y+h*.8,b+.003,w-.023,.017,sable)
  for(const s of pair){
    const u=x+s*w*.319
    d.panel(u,y+.011,b+.009,.046,h-.015,sable)
    d.panel(u,y+h*.625,b+.012,.077,.07,trim)
    d.panel(u,y+h*.647,b+.014,.04,.051,sable)
    d.panel(u,y+h*.661,b+.017,.03,.038,gold)
    for(const v of [y+.017,y+h-.052])d.panel(x+s*(w*.5-.048),v,b+.005,.069,.044,trim)
  }
  if(!stacked){
    const a=y+h
    d.chain([[x-.101,a,z],[x-.074,a+.062,z],[x+.074,a+.062,z],[x+.101,a,z]],.012,gold,'metal',5)
  }
}

function volume(d,x,y,z,w,c,flat) {
  if(flat) {
    d.block(x,y,z,w,.06,.286,c)
    d.print('leaf',x,y+.011,z+.144,w-.032,.041)
    return
  }
  const a=x-w*.5,b=x+w*.5,h=w*1.294
  // Both covers rest at the same inclination. A flat stand protrudes
  // through the leather at the head of the book.
  const p=(u,t,dz=0)=>[u,y+t*h,z+.031-.061*t+dz]
  d.face([p(a,0),p(b,0),p(b,1),p(a,1)],tint(0xffebc6,1.98),'stock',plate('cover'))
  d.face([p(a,.99,-.011),p(b,.99,-.011),p(b,.99,-.062),p(a,.99,-.062)],honey,'stock',plate('leaf'))
  for(const u of [a,b]){
    d.face([p(u,0),p(u,0,-.069),p(u,1,-.069),p(u,1)],c)
    d.rod(p(u,0),p(u,1),.006,trim,'metal',4)
  }
  for(const s of pair)d.block(x+s*w*.34,y-.003,z+.019,.023,.022,.069,gold,'metal')
}

// A double rosette. The two rows have different pitch and overlap, with
// colour following the curl from the throat to the edge of each petal.
export function flower(d,base,tilt,bearing,r,shade){
  const [x,y,z]=base
  const s=sin(bearing),c=cos(bearing),rise=cos(tilt),out=sin(tilt)
  const p=(a,width,reach)=>{
    const side=r*width*cos(a),drop=r*width*sin(a)
    const forward=out*reach*r+rise*drop
    return [x+side*c+s*forward,y+reach*r*rise-out*drop,z-side*s+c*forward]
  }
  for(let row=0;row<2;row++){
    const n=row?5:7
    const reach=row?.636:1.037
    const foot=row?p(0,0,.157):base
    for(let i=0;i<n;i++){
      const a=i*TAU/n+bearing*.893+row*.663
      const q=(s,u,v)=>p(a+s*3.63/n,u*reach,v)
      const lip=(row?.899:.503)+.089*sin(5*a+tilt)
      const bloom=1.019+.073*cos(2.646*a)
      const c=q(0,.624,lip*.641)
      const l=q(-.994,.656,lip*.823),v=q(.937,.692,lip*.767)
      const L=q(-.769,bloom*.848,lip+.041),R=q(.733,bloom*.871,lip-.027)
      const t=q(-.427,bloom*.977,lip-.006),tip=q(.119,bloom,lip-.051)
      const cusp=q(.498,bloom*.962,lip-.034)
      const main=tint(shade,.911+.167*sin(2*a)+.116*row)
      const rim=tint(main,1.47),under=tint(main,.472),heart=tint(main,.206)
      paint(d,[foot,c,l],[heart,main,under])
      paint(d,[foot,v,c],[heart,tint(main,.653),main])
      paint(d,[c,tip,t,L,l],[main,rim,tint(main,1.362),tint(main,1.171),under])
      paint(d,[c,v,R,cusp,tip],[main,under,tint(main,.899),tint(main,1.093),rim])
    }
  }
  const crown=p(0,0,.676)
  for(let j=0;j<7;j++) {
    const a=j*TAU/7+tilt
    const left=p(a+.449,.288,.596),right=p(a-.449,.288,.596)
    const high=.728+.075*sin(bearing+3*a)
    const crest=p(a,.223,high),anther=p(a-.073,.166,high+.065)
    paint(d,[crown,left,crest],[0xbf5532,tint(shade,1.442),gold])
    paint(d,[crown,crest,right],[0x934427,0xe69a37,tint(shade,.552)])
    paint(d,[crest,p(a-.281,.134,high-.025),anther,p(a+.304,.132,high-.035)],
      [gold,0xd57827,honey,0xe9942f])
  }
  d.rod(crown,p(0,0,.825),.076*r,0xdb7730,'stone',5,.049*r,true)
}

function blade(d,h,x,z,c){
  const p=(t,y,a=0)=>[x*t-z*a,h+y,z*t+x*a]
  const base=p(0,-.031),tip=p(1.22,.243)
  const stem=p(.687,.168),fold=p(.987,.254)
  const back=tint(c,.412),light=tint(c,1.537)
  for(const s of pair){
    const a=p(.607,.134,.176*s),b=p(.933,.226,.143*s)
    const tone=s>0?c:tint(c,.734)
    paint(d,[base,stem,a],[back,light,tone])
    paint(d,[a,stem,fold,b],[tone,light,c,back])
    paint(d,[b,fold,tip],[back,c,light])
  }
}

function vase(d,h,col,seed) {
  const rand=random(seed)
  // Glazed, fluted body between a rolled brass foot and a hollow mouth.
  const profile=[[0,.112],[.089,.103],[.17,.121],[.491,.16],[.662,.152],
    [.836,.104],[.901,.089],[.985,.109]]
  const at=(a,y,r)=>[r*sin(a),h*y,r*cos(a)]
  for(let i=0;i<16;i++){
    const a=i*TAU/16,b=(i+1)*TAU/16
    const spark=cos(a-.49)
    const c=tint(col,.696+.344*(i%2)+.288*spark)
    for(let j=1;j<profile.length;j++){
      const [y,r]=profile[j-1],[v,R]=profile[j]
      const bright=.431+1.163*sin(v*Math.PI)
      const warm=i%4===0&&j===4?tint(trim,.814):tint(c,bright*.61)
      paint(d,[at(a,y,r),at(b,y,r),at(b,v,R),at(a,v,R)],
        [tint(c,.521),warm,tint(c,bright),tint(c,bright+.51)])
    }
    paint(d,[at(a,.985,.109),at(b,.985,.109),at(b,1,.084),at(a,1,.084)],
      [trim,bronze,gold,honey],'metal')
  }
  d.disc(0,h*.952,0,.097,.097,0x131b26,'stone',16)
  d.column(0,0,0,.116,h*.058,trim,'metal',.114,16,0,false)
  d.column(0,h*.481,0,.163,.009,gold,'metal',.164,16,0,false)
  d.column(0,h*.939,0,.113,h*.052,trim,'metal',.112,16,0,false)
  for(let i=0;i<8;i++){
    const t=i*TAU/8,a=(.23+rand()*.086)*cos(t),b=.127*sin(t)
    const c=[a,h+.13+rand()*.319,b]
    blade(d,h,a,b,tint(i%2?green:0x8daa61,.71+rand()*.277))
    if(i===3||i===6)continue
    d.rod([0,h-.028,0],c,.007,0x8d984e,'stone',4)
    const tone=(seed+i*11)%5
    const shade=tone===0?honey:tone<3?0xd94860:tone===3?0xff9687:0xffe4ba
    const open=b>-.04
    const tilt=open?.715+rand()*.552:.421+rand()*.352
    const turn=Math.atan2(a*.52,b+.092)+rand()*.391-.195
    flower(d,c,tilt,turn,(open?.071:.051)+rand()*.021,shade)
  }
}

function counter(d,x,y,w,h,c) {
  d.block(x,y,-.013,w,h,.425,0x321c29)
  d.print('walnut',x,y+.004,.204,w-.008,h-.01,c)
  d.panel(x,y+h-.027,.21,w-.018,.013,trim)
  d.panel(x,y+h-.012,.212,w-.042,.006,gold)
  for(const dx of pair)d.panel(x+dx*(w*.5-.024),y+.013,.21,.007,h-.042,trim)
  return y+h
}

function bindings(d,x,y,n,seed) {
  const rand=random(722+seed)
  let u=x
  for(let i=0;i<n;i++){
    const w=.061+.031*rand(),h=.309+.179*rand()
    const col=[ox,bronze,blue,green,rust][Math.floor(rand()*5)]
    d.block(u+w*.5,y,-.007,w-.002,h,.254,col)
    d.panel(u+w*.5,y+h-.066,.122,w*.801,.013,gold)
    d.panel(u+w*.5,y+h-.088,.122,w*.801,.006,trim)
    d.panel(u+w*.5,y+.033,.122,w*.801,.012,trim)
    d.panel(u+w*.5,y+h*.416,.122,.008,h*.276,honey)
    u+=w
  }
}

// Paper sleeves leaning in a dealer's wooden bin, opposite a single
// exposed shellac side on a gilt easel.
function records(d){
  const h=counter(d,0,0,1.721,.223,0xf6b896)
  const x=-.393,y=h+.536
  for(const s of pair) {
    d.rod([x+s*.183,h,-.134],[x+s*.119,y,-.068],.012,trim,'metal',5)
    d.rod([x+s*.183,h,.093],[x+s*.139,h+.166,.047],.011,trim,'metal',5)
    d.block(x+s*.143,h+.122,-.006,.055,.027,.134,trim,'metal',.012)
  }
  const p=z=>[x,y,z]
  d.rod(p(-.008),p(.023),.414,sable,'metal',36,.412)
  enamelDisc(d,'sideA',x,y,.024,.412,tint(0xffffff,2.236),36)
  d.rod(p(.024),p(.037),.013,gold,'metal',7,.011,true)
  for(let i=0;i<10;i++){
    const u=.442+.036*cos(i*1.922),v=h+.581-.023*i+.121*cos(i*.186)
    const z=(i-4.1)*.032
    d.block(u,h-.005,z,.619,v-h+.005,.023,[ox,green,blue,bronze][i%4])
    d.panel(u,v-.036,z+.013,.617,.022,i%3?trim:honey)
  }
  d.block(.439,h+.181,.178,.528,.526,.014,bronze)
  d.print('sleeve',.439,h+.189,.187,.516,.516,tint(0xffecd8,1.813))
  d.block(.444,h,.182,.778,.204,.042,bronze)
  d.print('walnut',.444,h+.014,.204,.746,.185,0xf3c48b)
  d.print(0,.444,h+.055,.209,.236,.097)
  for(const s of pair)d.block(.444+s*.378,h,.001,.044,.207,.4,trim,'metal')
}

function study(d,kind,t) {
  if(kind===2&&t===5)return records(d)
  const x=t===4?-.394:.396,u=-x*(kind===2||kind===4?1.414:1.326)
  const y=counter(d,x,0,1.07,t===5?.283:.125,0xc88d67)
  if(kind<2){
    d.at(x,y,0,[.117,-.194,.127][t-3],()=>kind===0?eveningGown(d,t):dinnerJacket(d,t))
    const b=counter(d,u,0,.691,.247,0xcc8472)
    d.at(u,b,0,0,()=>t===5?hatbox(d,ox):hat(d,.467,t===4?rust:blue,t===3))
  }else if(kind===2||kind===4){
    if(t===4) d.at(x,y,0,-.113,()=>wireless(d,false))
    else {
      d.at(x+.159,y,0,-.182,()=>record(d,0,0,.571,tint(0xffeed0,1.836),'sleeve'))
      d.at(x-.209,y,-.147,.143,()=>record(d,0,0,.651,0xc197bb))
    }
    const b=counter(d,u,0,.815,t===3?.097:.217,0xc48174)
    d.at(u,b,0,0,()=>t===3?gramophone(d):record(d,0,0,.461,0x82d6dc))
  }else if(kind===3){
    d.at(x,y,0,0,()=>vase(d,t===4?.731:.621,t===4?blue:green,99+t))
    d.at(u,0,0,0,()=>vase(d,.325,0x882638,11*t))
  }else if(kind===5){
    bindings(d,x-.391,y,9,t)
    const b=counter(d,u,0,.739,t===5?.173:.294,0xb47768)
    volume(d,u,b,.034,t===4?.417:.56,blue,false)
  }else{
    bag(d,x,y,0,t===4?.551:.847,t===4?.724:.473,blue)
    const b=counter(d,u,0,.714,t===4?.117:.285,0xab6f74)
    bag(d,u,b,0,.549,.323,green)
  }
}

// Alternate a single high exhibit with paired low runs. Keep half the bay
// free for the hanging fittings and silhouettes in the deeper room.
export function exhibit(d,kind,t) {
  if(t>=3)return study(d,kind,t)
  const sign=t===1?-1:1
  const hues=[ox,blue,green,rust]
  const leaf=hues[(kind+t)%4]
  const x=sign*(t===2?.362:.471)
  const y=counter(d,x,0,t===2?1.193:1.007,t===2?.16:.276,t===0?0xe1aba2:0xb88f96)
  const u=sign*-.63, v=counter(d,u,0,.692,.116,0xac7d7b)
  let card=kind===2?0:kind===3||kind===5?1:kind===6?3:2
  if(kind<2) {
    d.at(x-.131,y,0,[.419,-.243,.108][t],()=>hat(d,.597,leaf,kind===1))
    d.at(x+.207,y,0,-.078,()=>hatbox(d,t===1?green:ox))
    d.at(u,v,0,t===0?-.382:.195,()=>t===2?hatbox(d,green):hat(d,t===0?.404:.269,kind===1?0x685657:0xbd593a,kind===1&&t===0))
  } else if(kind===2||kind===4) {
    d.at(x,y,0,0,()=>t===2||kind===2&&t===0?gramophone(d):wireless(d,t===1))
    const radio=kind===4
    d.at(u-.103,v,0,t===0?.193:.112,()=>record(d,0,0,.352,tint(0xffe9c8,1.824),radio?'album':'sleeve'))
    d.at(u+.126,v,-.107,t===0?-.169:-.247,()=>record(d,0,0,.41,0xd1c4a3,radio?'sleeve':'album'))
    if(kind===4)card=3
  } else if(kind===3) {
    d.at(x,y,0,0,()=>vase(d,t===1?.513:.374,leaf,t+814))
    d.at(u,v,0,0,()=>vase(d,.236,t===1?green:blue,t+16))
  } else if(kind===5) {
    for(let k=0;k<5;k++)volume(d,x+sin(k*17)*.022,y+.06*k,-.06,.52,hues[(k+t)%4],true)
    if(t===0)bindings(d,x-.187,y+.3,4,207)
    volume(d,u,v,.082,.531,ox,false)
  } else {
    bag(d,x,y,-.037,.809,.384,leaf,t!==1)
    if(t!==1)bag(d,x+.05,y+.384,.013,.506,.266,rust)
    bag(d,u,v,0,.564,.345,green)
  }
  if(t===1)return
  const p=kind===2?u-.113:x-sign*.31,a=kind===2?v:y
  d.print(card,p,a+.024,.232,.176,.072,0xf7dbb7)
  d.block(p,a-.018,.209,.202,.123,.027,bronze)
  d.panel(p,a+.015,.231,.21,.009,gold)
}
