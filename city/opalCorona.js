import { HALF, TAU, cos, sin, tint } from './draft.js'
import { enamel, cabochon, glassDrop, aureole } from './opalGlass.js'
import { lamp } from './ornament.js'

const brass=0xe79c51,pearl=0xffdc9d,bronze=0x894635,navy=0x101729,red=0xdc3c49
const opal=0xa2fff0,teal=0x197883,sapphire=0x28477e,ice=0xc4f3ff
const both=[-1,1]

// A mounted, eight-point cut crystal. Each point is a pair of separate
// panes set against the brass sub-frame, catching opposite reflections.
function star(d,x,y,z,w,h,gem,base) {
  const p=(i,r,k)=>[x+sin(TAU*i/8)*w*r,y+cos(TAU*i/8)*h*r,z+k]
  const m=[x,y,z+.145*w]
  for(let i=0;i<8;i++){
    const v=p(i,i%2?.548:1,0)
    const q=p(i,.273,.26*w),a=p(i-.5,.239,.02*w),b=p(i+.5,.239,.02*w)
    enamel(d,[a,v,q],[base,gem,tint(gem,.81)])
    enamel(d,[q,v,b],[gem,tint(gem,1.92),base])
    enamel(d,[a,q,b,m],[base,gem,pearl,gem])
    d.rod(a,v,.021*w,brass,'metal',5)
    d.rod(v,b,.023*w,pearl,'shade',4)
  }
  cabochon(d,x,y,z+.247*w,w*.212,w*.212,brass,ice,sapphire,12)
}

// The crescent hangs forward of the upper corbel. Its tilted inner arc
// tapers to a knife edge at each end. The night sky is visible through it.
function eclipse(ctx,d) {
  const count=40
  const p=(k,t=0,z=0)=>{
    const u=2*k/count-1,a=2.03*u-1.048
    const w=.977*cos(HALF*u)
    const r=2.928-t*w
    return [r*sin(a),r*cos(a),z+w*.298*sin(t*Math.PI)]
  }
  for(let j=0;j<count;j++){
    const a=p(j),b=p(j+1),c=p(j,1),f=p(j+1,1)
    const rib=p(j+.5,.49,.054)
    const hot=j%3?pearl:0xff9c57
    enamel(d,[a,b,rib],[bronze,brass,hot])
    enamel(d,[c,rib,f],[hot,pearl,j%3?0xe47b44:0x9d3942])
    if(j>0)enamel(d,[a,rib,c],[0x96353a,tint(hot,1.483),pearl])
    if(j+1<count)enamel(d,[b,f,rib],[0x572036,pearl,brass])
    d.rod(a,b,.053,bronze,'metal',6)
    d.rod(c,f,.041,pearl,'shade',6)
    d.rod(p(j,0,.049),p(j+1,0,.049),.021,brass,'shade',5)
    if(j%2===1&&j<count-1){
      const k=p(j,.5,.094)
      d.ball(...k,.049,.049,.063,pearl,'lamp',5)
    }
    if(j%6===3){
      const [x,y]=a
      d.rod([x,y,-1.513],a,.052,navy,'metal',6)
    }
  }
  // Long gilt rays and reflected blue on their return faces. Their
  // lengths graduate into the setbacks one storey up.
  for(let j=-8;j<=8;j++) {
    const a=.141*j
    const r=4.221-.098*Math.abs(j)+.113*cos(j*Math.PI)
    const c=(t,w,z)=>[t*sin(a)+w*cos(a),t*cos(a)-w*sin(a),z]
    const heel=c(1.163,0,-.489),top=c(r,0,-.538)
    const l=c(r-.262,-.098,-.331),q=c(r-.262,.098,-.331)
    const m=c(r-.267,0,-.244)
    const hue=j%3?0x85553d:teal
    enamel(d,[heel,l,m],[navy,hue,opal])
    enamel(d,[heel,m,q],[sapphire,tint(hue,1.618),bronze])
    enamel(d,[l,top,m],[teal,j%3?pearl:ice,pearl])
    enamel(d,[m,top,q],[brass,opal,teal])
    d.rod(heel,m,.017,brass,'metal',4)
    d.rod(top,c(r,0,-1.583),.029,navy,'metal',4)
  }
  for(const [x,y,r] of [[.757,.263,.887],[2.117,1.519,.281],[1.681,-.348,.173],[-.814,1.129,.195]]){
    d.rod([x,y,-1.789],[x,y,.121],r*.113,navy,'metal',7)
    star(d,x,y,.137,r,r*1.453,opal,teal)
  }
  lamp(ctx,...d.world(.757,.263,.682),0x7ed8ff,3.455,.212)
  aureole(d,-1.345,1.514,.637,6.228,5.128,0xfba43d,.057)
}

// Wrapped side pieces for the existing HOTEL blade at 45 degrees.
// They sit just beyond its lamps, clear of the two faces of lettering.
function blade(d) {
  const distance=(19.857+2.074/2)*Math.SQRT1_2
  d.at(distance,6.572,distance,HALF*.5,()=>{
    for(const side of both)d.at(side*.211,0,0,side*HALF,()=>{
      for(const s of both) {
        const x=s*1.128
        d.block(x,-.131,-.037,.148,11.749,.214,bronze,'metal',.028)
        d.block(x,.073,.084,.041,11.342,.046,brass,'metal',.013)
        for(let j=0;j<3;j++){
          const u=x+s*(.123+j*.114),h=10.985-.421*j
          d.block(u,.291+j*.217,-.135,.101,h,.14,navy,'metal',.019)
          const k=.31+j*.217
          enamel(d,[[u-.03,k,-.054],[u+.03,k,-.054],[u+.03,k+h*.511,-.054],[u-.03,k+h*.511,-.054]],
            [pearl,j===0?red:brass,0x813635,0x2d1639])
          enamel(d,[[u-.03,k+h*.511,-.054],[u+.03,k+h*.511,-.054],[u+.03,k+h,-.054],[u-.03,k+h,-.054]],
            [0x2d1639,0x813635,brass,j===1?opal:pearl])
          for(const y of [k,k+h])glassDrop(d,u,y,.053,.091,.321,j%2?pearl:red,bronze)
          for(const y of [k+.666,k+h-.666,5.735])d.rod([x,y,-.063],[u,y,-.121],.023,bronze,'metal',4)
        }
        for(const y of [.629,5.724,10.923]){
          for(let i=0;i<4;i++){
            const k=y+.139*(i-1.5),u=x+s*(.366+.199*(i===1||i===2?1:0))
            d.rod([x,k,.017],[u,k+.061,.017],.067,bronze,'metal',6,.024)
            d.rod([x,k,.073],[u,k+.062,.044],.031,i%3?pearl:red,'shade',4,.012)
          }
          cabochon(d,x+s*.211,y,.083,.147,.162,brass,opal,teal,12)
        }
      }
      for(const s of both){
        const y=s<0?-.419:11.919
        for(let j=0;j<5;j++){
          const w=1.168-.189*j,h=.117*j*s
          d.rod([-w,y+h,.041],[w,y+h,.041],.062,j%2?brass:navy,'metal',6)
          d.rod([-w,y+h,.11],[w,y+h,.11],.016,j%2?pearl:red,'shade',5)
        }
        star(d,0,y+s*.231,.132,.356,.592,opal,teal)
      }
    })
  })
}

export function opalCorona(ctx,d,section=draw=>draw()) {
  section(()=>d.at(5.858,16.004,14.446,0,()=>eclipse(ctx,d)))
  section(()=>blade(d))
}
