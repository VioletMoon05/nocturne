import { TAU, sin, cos } from './draft.js'
import { lamp } from './ornament.js'
import { plate } from './hawkersPrint.js'

const navy=0x13192d,leather=0x3e1723,brass=0xb2794f,gold=0xe4af73
const black=0x101423,strap=0x452638,oak=0x82503d,canvas=0xbd8752

// Leather bellows, brass corners, a stitched lip, two straps and a buckle
// on either side of the lock. Each case carries a different destination.
function trunk(d,f,x,y,z,a,w,h,b,col,mark) {
  const p=w*.5,q=b*.5,lid=h*.717
  d.at(x,y,z,a,()=>{
    d.block(0,0,0,w,h,b,col,'metal',.026)
    d.block(0,lid,0,w+.011,.014,b+.011,strap,'metal',.032)
    for(const s of [-1,1]){
      d.block(p*.615*s,.003,0,.046,h+.006,b+.016,leather,'metal',.007)
      d.block(s*(p-.024),.004,0,.028,h,b+.012,strap,'metal',.007)
    }
  })
  f.at(x,y,z,a,()=>{
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        for(const level of [0,h-.042]){
          f.block((p-.036)*t,level,(q-.021)*s,.084,.042,.064,brass,'metal',.013)
          f.ball((p-.064)*t,level+.021,(q+.013)*s,.006,.006,.003,gold,'metal',6)
        }
      }
      f.at(0,0,0,s<0?Math.PI:0,()=>{
        for(const t of [-1,1]){
          const u=p*.615*t
          f.block(u,lid-.063,q+.01,.057,.077,.013,brass,'metal',.005)
          f.panel(u,lid-.053,q+.018,.04,.053,0x361722,'metal')
          f.panel(u,lid-.04,q+.019,.004,.032,gold,'metal')
          f.block(t*.093,lid-.015,q+.005,.034,.041,.026,brass,'metal',.004)
        }
        f.chain([[-.096,lid+.009,q+.017],[-.082,lid-.012,q+.064],[.082,lid-.012,q+.064],[.096,lid+.009,q+.017]],.011,leather,'metal',7)
        f.block(0,lid-.036,q+.011,.066,.061,.015,brass,'metal',.005)
        f.rod([0,lid-.006,q+.018],[0,lid-.006,q+.022],.009,black,'metal',8,.009,true)
        const labelW=Math.min(w*.381,.154,h*.551)
        const x0=w>.451?-p*.21*s:0,y0=h*.327,angle=mark==='opera'?.163:-.106
        const tag=(u,v)=>[x0+labelW*(u*cos(angle)-v*sin(angle)),y0+labelW*(u*sin(angle)+v*cos(angle)),q+.003]
        f.face([tag(-.5,-.349),tag(.5,-.349),tag(.5,.349),tag(-.5,.349)],0xeacab1,'lettering',plate(mark))
      })
    }
  })
}

function crate(d,f,x,y,z,a,w,h,b) {
  const p=w*.5,q=b*.5
  d.at(x,y,z,a,()=>{
    d.block(0,0,0,w-.066,h-.014,b-.066,0x2e2130,'metal')
    for(let i=0;i<5;i++){
      const c=[oak,0xab7250,0x905c42,0x84573c,0x996341][i]
      for(const s of [-1,1]){
        d.block(0,h*.2*i,s*(q-.033),w-.012,h*.2-.006,.031,c,'metal')
        d.block((p-.031)*s,h*.2*i,0,.032,h*.2-.006,b-.088,c,'metal')
      }
      d.block((i-2)*w*.2,h-.011,0,w*.2-.004,.013,b-.037,c,'metal')
    }
    for(const s of [-1,1])for(const t of [-1,1]){
      d.block((p-.044)*s,.001,(q-.01)*t,.071,h,.023,0xb67b52,'metal')
      d.block((p-.011)*s,.001,(q-.062)*t,.025,h,.074,oak,'metal')
    }
  })
  f.at(x,y,z,a,()=>{
    for(const side of [-1,1]){
      f.at(0,0,0,side===1?0:Math.PI,()=>{
        f.panel(0,h*.324,q-.016,w*.643,w*.304,0xdbab80,'lettering',plate('crate'))
        for(const v of [.017,h-.057]){
          f.block(0,v,q-.008,w-.163,.043,.026,oak,'metal')
          for(const t of [-1,1])f.ball(t*(p-.044),v+.021,q+.003,.006,.006,.006,navy,'metal',5)
        }
      })
      f.rod([(p-.004)*side,.018,q-.104],[(p-.004)*side,h-.017,-q+.104],.028,oak,'metal',4)
    }
  })
}

function box(d,f) {
  const x=-.324,y=1.049,z=.012
  d.column(x,y,z,.213,.218,0x812235,'metal',.214,21)
  d.column(x,y+.216,z,.228,.056,leather,'metal',.228,21)
  for(const u of [.018,.208,.259])f.column(x,y+u,z,.215+(u>.208?.014:0),.006,gold,'metal',.218+(u>.208?.014:0),21)
  f.chain([[x-.107,y+.269,z],[x-.082,y+.311,z],[x+.082,y+.311,z],[x+.107,y+.269,z]],.011,strap,'metal',7)
  for(const s of [-1,1]){
    f.rod([x,y+.121,z+s*.212],[x,y+.121,z+s*.219],.057,brass,'metal',14,.055,true)
    f.at(x,0,z+s*.221,s>0?0:Math.PI,()=>f.panel(0,y+.089,0,.079,.056,0xcca076,'lettering',plate('opera')))
  }
}

// A folded silk umbrella with the crook slipped over the side peg.
function umbrella(f) {
  const x=-.811,z=-.202
  f.rod([-.717,1.188,-.281],[-.765,1.188,-.175],.012,brass,'metal',7)
  f.ball(-.765,1.188,-.175,.016,.016,.016,gold,'metal',7)
  const hook=Array.from({length:13},(_,j)=>[x+.049-.049*cos(Math.PI*j/12),1.164+.052*sin(Math.PI*j/12),z])
  f.chain(hook,.013,oak,'metal',7)
  f.column(x,.309,z,.006,.858,brass,'metal',.009,6)
  f.column(x,1.035,z,.015,.136,oak,'metal',.013,7)
  for(let i=0;i<12;i++){
    const fold=(j,h,r)=>[x+r*cos(TAU*j/12-h*.73),h,z+r*sin(TAU*j/12-h*.73)]
    const point=(j,h)=>fold(j,h,.013+(h-.414)*(j%2===0?.088:.06))
    const top=j=>j%2===0?1.047:.991
    const a=i,b=i+1
    f.face([point(a,.414),point(a,top(a)),point(b,top(b)),point(b,.414)],i%2?0x3c3951:0x17152b,'metal')
    if(i%2===0)f.ball(...point(a,top(a)),.005,.009,.005,gold,'metal',5)
  }
  f.column(x,.386,z,.008,.035,navy,'metal',.015,9)
  f.column(x,.814,z,.049,.029,leather,'metal',.052,12)
  f.ball(x,.828,z-.052,.007,.007,.005,brass,'metal',6)
}

function arch(ctx,d,f) {
  const X=-.103,z=-.281,r=.614
  const arc=Array.from({length:21},(_,i)=>[X-r*cos(Math.PI*i/20),1.176+r*.956*sin(Math.PI*i/20),z])
  d.chain(arc,.023,brass,'metal',7)
  for(const s of [-1,1]){
    const x=X+r*s
    d.column(x,.268,z,.022,.914,brass,'metal',.023,8)
    d.column(x,.296,z,.036,.126,navy,'metal',.025,8)
    for(const h of [.409,.924,1.153])d.column(x,h,z,.029,.03,gold,'metal',.028,8)
    d.rod([x,.289,.224],[x,.904,z],.017,brass,'metal',6)
    d.rod([x,.305,.24],[x,.305,z],.017,navy,'metal',6)
  }
  d.rod([X-r,1.306,z],[X+r,1.306,z],.015,brass,'metal',6)
  for(const s of [-1,1]){
    f.chain([[X+s*.205,1.716,z],[X+s*.205,1.601,z],[X+s*.192,1.59,z]],.006,gold,'metal',5)
  }
  d.block(X,1.407,z,.612,.214,.047,brass,'metal',.018)
  for(const s of [-1,1])d.at(X,0,z,s>0?0:Math.PI,()=>{
    d.panel(0,1.414,.025,.589,.202,0xeed5ab,'lettering',plate('lark'))
  })
  d.column(X,1.751,z,.037,.089,brass,'metal',.029,8)
  d.column(X,1.821,z,.076,.033,navy,'metal',.087,8)
  d.column(X,1.853,z,.065,.138,0xff9f56,'shade',.074,8)
  for(let i=0;i<4;i++){
    const a=i*TAU/4+.785
    d.rod([X+.067*sin(a),1.842,z+.067*cos(a)],[X+.079*sin(a),1.991,z+.079*cos(a)],.006,navy,'metal',5)
  }
  d.column(X,1.989,z,.091,.021,navy,'metal',.093,8)
  d.column(X,2.008,z,.091,.049,brass,'metal',.034,8)
  d.ball(X,2.061,z,.02,.027,.02,gold,'metal',6)
  lamp(ctx,...d.world(X,1.925,z+.041),0xff9654,.713,.317,3.171,.971,'sconce')
}

export function luggage({ctx,main:d,close:f,wheels,wall,shadow}) {
  const x=-.113
  shadow(.023,0,1.312,.553)
  d.block(x,.189,0,1.496,.054,.582,navy,'metal',.036)
  d.block(x,.242,0,1.521,.038,.602,brass,'metal',.037)
  d.block(x,.278,0,1.5,.02,.581,leather,'metal',.019)
  for(const u of [-.649,.428]){
    d.block(u,.124,0,.094,.092,.557,navy,'metal')
    wheels(u,.135,.311,0x82644c)
  }
  arch(ctx,d,f)
  umbrella(f)
  trunk(d,f,-.287,.295,.023,-.067,.719,.416,.414,0x663332,'ferry')
  trunk(d,f,-.307,.716,.037,.069,.666,.326,.382,0x704538,'opera')
  trunk(d,f,.288,.296,.027,.01,.398,.546,.42,0x1e393f,'ticket')
  box(d,f)
  crate(d,f,.234,.845,.019,.074,.422,.339,.381)
  crate(d,f,.887,0,.035,-.043,.431,.418,.439)
  shadow(.89,0,.467,.455)
  d.at(.867,.418,.025,-.14,()=>{
    d.block(0,0,0,.376,.241,.349,canvas,'metal',.014)
    d.at(0,0,0,Math.PI,()=>d.panel(0,.071,.176,.191,.098,0xf3cc97,'lettering',plate('parcel')))
    for(const s of [-1,1])d.block(.139*s,0,0,.009,.245,.358,leather,'metal')
    d.block(0,0,.022,.378,.244,.011,leather,'metal')
  })
  d.at(.866,.663,.027,.17,()=>{
    d.block(0,0,0,.291,.154,.241,navy,'metal',.009)
    d.block(0,.137,0,.304,.026,.254,brass,'metal',.009)
    d.at(0,0,0,Math.PI,()=>d.panel(0,.024,.122,.22,.093,0xe2c18c,'lettering',plate('cocoa')))
  })
  wall(-.117,0,0,1.562,1.368,.714)
  wall(-.104,1.369,-.281,1.281,.427,.065)
  wall(-.103,1.785,-.281,.186,.293,.186,true)
  wall(.89,0,.022,.475,.839,.477)
}
