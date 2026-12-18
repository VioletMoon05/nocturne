import { cos,sin,tint, TAU } from './draft.js'
import { opalCorner } from './opalCorner.js'
import { enamel, glassDrop } from './opalGlass.js'

const amber=0xe5a963,bronze=0x744335,gold=0xd59856,ebony=0x110e19
const cherry=0xe24555,orchid=0x7e1b39,mint=0x68b8ab,opal=0xffd297
const sides=[-1,1]

function pin(d,x,y,z,r) {
  d.rod([x,y,z],[x,y,z+.012],r,bronze,'metal',8,r*.944,true)
  d.rod([x,y,z+.012],[x,y,z+.024],r*.777,amber,'metal',8,r*.554,true)
  const v=.371*r
  d.rod([x-v,y+v*.663,z+.026],[x+v,y-v*.663,z+.026],.0019,ebony,'metal',4)
}

export function hallHardware(d,side) {
  const u=-side*.98
  for(const s of sides)d.at(u,0,0,s===1?0:Math.PI,()=>{
    for(const h of [1.038,1.607]){
      d.rod([0,h,.051],[0,h,.089],.055,bronze,'metal',10,.049,true)
      d.rod([0,h,.092],[0,h,.108],.046,gold,'metal',10,.031,true)
      d.rod([0,h,.096],[0,h,.138],.028,bronze,'metal',8,.033,true)
    }
    d.column(0,1.102,.127,.023,.419,0x59372c,'metal',.023,10)
    for(let j=0;j<16;j++){
      const h=1.098+j*.027
      d.column(0,h,.127,.026,.008,j===0||j===15?amber:0x88583c,'metal',.026,8,0,false)
    }
    for(const h of [1.082,1.533])d.column(0,h,.127,.029,.038,gold,'metal',.029,10)
    for(const sign of sides){
      const y=sign<0?.947:1.741
      d.rod([0,y,.054],[0,y+.136*sign,.056],.03,bronze,'metal',4,.004,true)
      pin(d,0,y,.067,.016)
    }
    // Corner shoes on the kick-plate, cut clear of the opening sweep.
    for(const t of sides){
      const x=s*(.424*side+t*.469)
      const p=(w,h)=>[x-s*t*w,.348-h,.095]
      enamel(d,[p(0,0),p(.168,.001),p(.052,.041),p(.001,.143)],[bronze,gold,amber,0x815033])
      pin(d,...p(.029,.019),.016)
    }
  })
}

// The leitmotif is cut into each of the four sidelights. Both flanks
// return to the original timber mullion, leaving the hinges untouched.
function rose(d,x) {
  d.at(x,0,13.061,0,()=>{
    for(const s of sides){
      const p=(u,h,z=.039)=>[s*u,h,z]
      for(const [h,q,c] of [[.579,1.176,0x7e2633],[1.308,2.035,0xb8464c],[2.156,2.876,0xb33d46],[3.011,3.508,0x7e2633]]){
        for(let i=0;i<4;i++){
          const left=.043+.072*i,right=left+.07
          enamel(d,[p(left,h,.009),p(right,h,.009),p(right,q,.009),p(left,q,.009)],
            [tint(c,.438+.084*i),tint(c,.83+.044*i),tint(c,1.036-.071*i),tint(c,.638-.047*i)])
        }
        const o=p(.323,h),u=p(.323,q)
        d.rod(o,u,.009,bronze,'metal',4)
      }
      for(const h of [1.231,2.096,2.946]){
        d.rod(p(.022,h,.129),p(.334,h,.129),.009,bronze,'metal',4)
      }
      for(const f of [-1,1]){
        const base=f>0?2.162:2.038
        const q=(u,v,z)=>p(u,base+v*f,z)
        const a=q(.031,.06,.036),b=q(.283,.605,.036),m=q(.236,.118,.036)
        const l=q(.356,.699,.026),t=q(.058,.639,.036)
        enamel(d,[a,b,m],[0x641837,0xfe9456,0xba2539])
        enamel(d,[b,l,m],[0xae312f,0x813336,0x862239])
        enamel(d,[a,t,b],[0x60143c,0x912449,0xdc654a])
        d.chain([t,b,m,a,b],.012,ebony,'metal',4)
        d.rod(a,m,.009,gold,'metal',4)
        d.rod(b,l,.011,bronze,'metal',4)
        d.rod(q(.086,.048,.046),q(.291,.318,.049),.01,bronze,'metal',4)
      }
      const q=(u,h,z=.039)=>[s*u,h,z]
      d.chain([q(.032,.676),q(.296,1.03),q(.163,1.237),q(.046,1.391)],.014,bronze,'metal',4)
      d.chain([q(.039,3.504),q(.306,3.218),q(.196,2.966),q(.036,2.831)],.012,bronze,'metal',4)
      const u=.218*s
      for(const h of [1.245,2.128,2.951])pin(d,u,h,.128,.018)
    }
    d.rod([0,2.118,.121],[0,2.118,.137],.141,bronze,'metal',10,.152,true)
    glassDrop(d,0,2.157,.144,.157,.35,opal,orchid)
    for(const h of [1.235,2.941])glassDrop(d,0,h,.117,.084,.189,mint,bronze)
    for(const h of [.62,3.448])d.panel(0,h,.127,.549,.018,amber,'metal')
    d.block(0,.207,.104,.543,.217,.081,ebony,'metal',.017)
    for(let j=-6;j<=6;j++)d.block(j*.038,.246,.156,.018,.133,.015,bronze,'metal')
    for(const s of sides)pin(d,s*.247,.307,.151,.017)
  })
}

export function leadlights(d) {
  for(const s of sides){
    rose(d,s*1.734)
    for(let j=0;j<=8;j++){
      const h=.182+j*.331
      pin(d,1.287*s,h,13.211,.021)
      pin(d,2.181*s,h,13.295,.014)
    }
    d.block(s*1.317,1.227,13.241,.103,.633,.041,bronze,'metal',.019)
    for(const h of [1.283,1.809])pin(d,s*1.317,h,13.263,.021)
    for(let i=0;i<4;i++){
      const angle=s*(i+.5)*TAU/16
      const p=(q,w,z)=>[sin(angle+q)*w,3.624+w*cos(angle+q),13.061+z]
      const tip=p(0,1.614,.062),root=p(0,1.339,.068)
      for(const t of sides){
        const l=p(.096*t,1.511,.067)
        enamel(d,[root,tip,l],[0x6a192e,t>0?amber:cherry,0x981a3b])
        d.chain([root,l,tip],.01,bronze,'metal',4)
        d.rod(tip,p(.181*t,1.932,.047),.009,gold,'metal',4)
      }
      for(let j=0;j<6;j++){
        const a=(j-3)*.059
        d.rod(p(a,1.829,.059),p(a+.059,1.829,.059),.012,bronze,'metal',4)
      }
      const root2=p(0,.464,.046)
      for(const t of sides){
        const q=p(.166*t,.936,.051)
        enamel(d,[root2,q,p(0,1.274,.047)],[0x3f0f20,cherry,0xe86240])
        d.rod(q,p(0,1.274,.057),.017,ebony,'metal',4)
      }
    }
  }
  for(const h of [3.046,3.453])d.block(0,h,13.19,2.514,.019,.047,bronze,'metal')
  for(let j=-5;j<=5;j++)glassDrop(d,j*.216,3.274,13.176,.076,.226,j===0?opal:gold,bronze)
}

export function hotelCoping(d,section=draw=>draw()) {
  section(()=>opalCorner(d))
  for(const s of sides)section(()=>{
    const u=s*10.069
    d.at(u,0,13.138,0,()=>{
      for(const t of sides){
        const x=t*1.252
        d.panel(x,.804,.051,.071,2.695,bronze,'metal')
        d.block(x,.761,.084,.147,.057,.087,bronze,'metal',.018)
        d.block(x,.819,.081,.088,2.676,.076,0x3c2825,'metal',.017)
        for(let j=0;j<4;j++)d.block(x,.862+.847*j,.091,.109,.021,.081,gold,'metal')
        for(const h of [1.003,2.48,3.443]){
          d.block(x,h,-.048,.044,.035,.267,bronze,'metal')
          pin(d,x,h,.118,.017)
        }
      }
      for(let j=0;j<15;j++){
        const x=.17*(j-7),y=.253+.027*Math.abs(j-7)
        d.rod([x,.146,.047],[x,y,.047],.018,bronze,'metal',4)
        d.rod([x,y,.047],[x,.423,.047],.012,gold,'metal',4)
      }
      d.panel(0,.419,.056,2.547,.021,bronze,'metal')
    })
    // The flute pattern continues up the occupied storeys. It catches the
    // edge of the canopy spill without competing with the hanging sign.
    for(const x of [2.72*s,8.285*s]){
      for(const [z,y,h,width] of [[13.53,11.939,8.719,.604],[13.319,21.997,12.42,.46]]) {
        d.block(x,y,z-.047,width,h,.154,0x16233f,'marble',.033)
        for(const offset of [-1,0,1]){
          const u=x+offset*width*.364
          d.block(u,y+.055,z+.053,.043,h-.156,.046,bronze,'metal')
          const point=t=>[u,y+.285+(h-.652)*t,z+.083]
          const hot=offset===0?0x764031:0xb1784a
          enamel(d,[point(0),[u+.018,y+.285,z+.083],[u+.018,y+h-.367,z+.083],point(1)],
            [hot,tint(hot,.81),0x231933,0x422132])
        }
        d.block(x,y+h-.612,z+.097,width+.081,.523,.108,0x142040,'marble',.034)
        for(const v of [-1,1])d.block(x,y+h-.36+v*.194,z+.155,width+.037,.031,.043,bronze,'metal')
        glassDrop(d,x,y+h-.343,z+.199,width*.264,.384,gold,bronze)
      }
    }
    // Deep sill rails, narrow brass transoms and geometric balcony quills.
    for(const y of [15.593,20.671]){
      const x=s*5.49
      d.at(x,y,13.111,0,()=>{
        d.block(0,0,.107,5.438,.121,.357,0x101931,'marble',.044)
        d.block(0,.117,.132,5.44,.046,.377,bronze,'metal',.047)
        for(const z of [.259,.309])d.block(0,.761,z,5.028,.031,.041,bronze,'metal')
        for(const x of [-2.379,0,2.379])d.block(x,.758,.091,.047,.046,.417,bronze,'metal')
        for(let j=-12;j<=12;j++){
          const x=j*.198
          const h=.307+.126*(j%3===0?1:0)
          d.block(x,.132,.284,.027,.654,.029,bronze,'metal')
          d.rod([x,h,.278],[x+.117,.623,.284],.011,gold,'metal',4)
          if(j%4===0)d.block(x,.163,.324,.014,.336,.036,0xab7045,'shade')
        }
      })
    }
  })
}
