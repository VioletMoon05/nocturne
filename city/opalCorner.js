import { tint, TAU, cos, sin, HALF } from './draft.js'
import { WALK } from './navigation.js'
import { enamel, glassDrop, cabochon } from './opalGlass.js'

const sides=[-1,1]
const gold=0xe1a461,bronze=0x835032,ice=0x8ed6d3,mint=0x3b9c93
const peach=0xffcc88,dark=0x100b1a,dusk=0x212039

// Between the last salon window and Atlas Radio, a narrow diagonal pier
// carries a pair of open brass lilies and a pressed-glass stone. Nothing
// extends far enough from the arris to encroach on the path around it.
function corner(d) {
  d.at(12.535,0,12.535,HALF*.5,()=>{
    d.block(0,-.011,.04,1.034,.136,.127,dark,'marble',.036)
    d.block(0,.119,.014,.963,3.535,.092,dusk,'marble',.028)
    for(const [h,w,r,c] of [[.124,1.021,.17,dark],[.296,1.026,.054,bronze],
      [.351,.99,.125,dark],[.476,.994,.046,gold],[3.554,1.013,.074,bronze]]){
      d.block(0,h,.06,w,r,.11,c,'metal',.019)
    }
    for(let j=-4;j<=4;j++){
      const x=j*.106
      d.block(x,.509,.093,.027,3.044,.04,j%2===0?bronze:dark,'metal')
      const level=1.973+Math.abs(j)*.102
      d.panel(x-.01,.546,.119,.01,.968- Math.abs(j)*.044,0x926040,'shade')
      d.panel(x,level,.119,.009,3.497-level,0x784433,'shade')
    }
    for(const s of sides){
      d.column(s*.431,.537,.117,.039,3.029,bronze,'metal',.031,8)
      for(const u of sides){
        const sign=u>0,h=sign?2.35:1.752
        const p=(x,y,v=.182)=>[x*s,h+u*y,v]
        for(let j=0;j<3;j++){
          const w=.036+.092*j,reach=1.052-j*.18
          const tip=p(w+.032,reach),left=p(w-.023,reach*.784),right=p(w+.094,reach*.74)
          const lower=p(.014+.023*j,0,.148),mid=p(w+.044,reach*.562,.217)
          enamel(d,[left,tip,mid],[bronze,peach,0x57312e])
          enamel(d,[tip,right,mid],[gold,bronze,gold])
          enamel(d,[right,lower,mid],[bronze,dark,0x996842])
          enamel(d,[left,mid,lower],[0x374058,0xd08349,bronze])
          d.chain([lower,left,tip,right],.011,bronze,'metal',4)
        }
        d.chain([p(0,-.255,.154),p(.327,-.217,.172),p(.389,.142,.182),p(.209,.418,.201)],.014,gold,'metal',5)
        glassDrop(d,s*.337,h+u*.424,.226,.08,.169,ice,dusk)
      }
    }
    d.rod([0,2.041,.08],[0,2.041,.203],.313,dark,'metal',12,.271,true)
    cabochon(d,0,2.041,.214,.252,.281,gold,ice,0x1f635f,14)
    for(const h of [.603,3.457])for(const x of [-.31,0,.31])d.rod([x,h,.051],[x,h,.137],.027,bronze,'metal',7,.02,true)
  })
}

function rosette(d,x,y,z,r) {
  d.at(x,y,z,0,()=>{
    const p=(j,a,v)=>[r*a*cos(j*TAU/16),v,r*a*sin(j*TAU/16)]
    for(let j=0;j<16;j++){
      const a=p(j,.758,0),b=p(j+1,.758,0),e=p(j,1,0),f=p(j+1,1,0)
      const m=p(j+.5,.416,-.034)
      enamel(d,[a,b,m],[j%2?mint:bronze,j%2?dark:dusk,peach])
      enamel(d,[e,f,b,a],[dark,bronze,gold,0x54303e])
      d.rod(e,f,.009,bronze,'metal',4)
    }
    d.column(0,-.056,0,r*.613,.054,bronze,'metal',r*.522,12)
    d.column(0,-.091,0,r*.358,.04,ice,'shade',r*.463,12)
    d.column(0,-.121,0,r*.203,.034,peach,'shade',r*.299,10)
  })
}

// The cast runner in the outer Atlas canopy is set six centimetres below
// its existing lights, on their exact centres. A brass return at each
// support gives the projecting lip some thickness seen from the hotel.
function canopy(d,s) {
  // Unlike the hotel, the Radio shop was placed from street datum.
  d.at(13,-WALK,-8.309*s,HALF,()=>{
    for(const q of sides){
      const z=.778+q*.529
      d.block(0,3.813,z,7.041,.05,.069,bronze,'metal',.014)
      d.block(0,3.804,z+.014*q,7.027,.01,.016,gold,'metal')
      for(let j=-5;j<=5;j++){
        const x=j*.613
        const p=(u,h,k=0)=>[x+u,3.798+k,.778+h*q]
        const a=p(-.297,.492),b=p(.297,.492),c=p(0,.316)
        const m=p(.024,.432,-.029)
        enamel(d,[a,b,m],[bronze,0x793430,peach])
        enamel(d,[a,c,m],[dusk,mint,0xc77f4c])
        enamel(d,[b,m,c],[dusk,bronze,dark])
        d.chain([a,c,b],.013,bronze,'metal',5)
      }
    }
    for(const x of [-2.677,2.677,0])rosette(d,x,3.794,.778,x===0?.301:.224)
    for(const q of sides){
      const x=q*3.374
      d.rod([x,3.28,.147],[x,3.819,1.364],.037,bronze,'metal',7)
      d.chain([[x,3.062,.183],[x,3.451,.519],[x,3.676,.93],[x,3.792,1.347]],.024,gold,'metal',5)
      d.block(x,2.985,.181,.224,.842,.236,dark,'metal',.027)
      d.block(x,3.378,.69,.106,.461,.107,bronze,'metal')
      d.column(x,3.172,.691,.017,.222,gold,'metal',.062,7)
    }
    for(let j=-16;j<=16;j++){
      const x=j*.206
      const a=[x-.093,4.188,1.479],b=[x,4.094,1.49],c=[x+.093,4.188,1.479]
      enamel(d,[a,b,c],[dusk,j%3?tint(mint,.711):gold,0x272a41])
    }
  })
}

export function opalCorner(d){
  corner(d)
  for(const s of sides)canopy(d,s)
}
