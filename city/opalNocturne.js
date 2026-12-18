import { TAU, sin, cos, HALF } from './draft.js'
import { enamel, cabochon, glassDrop } from './opalGlass.js'
import { lamp } from './ornament.js'

const gilt=0xe8ac6b, bronze=0x805038, brass=0xc48545, light=0xffce81, orchid=0xce7551
const ink=0x131528, green=0x11646f, smoke=0x281c31, azure=0x81dbde, jade=0x318e91

// The hotel moth reappears above the Opal Room. This time it is
// seen from the gallery across the void, so its wings have a longer span
// and each feather is cut in large planes to catch the city light.
function plume(d,s,origin,elbow,tip,width,index) {
  const p=(v,t,z)=>[s*(v[0]-t*.11),v[1]+t,z]
  const c=index%2?0xd3964c:jade
  const a=p(origin,0,.331),b=p(elbow,-width,.281),e=p(elbow,width,.291)
  const m=p(elbow,0,.439),q=p(tip,0,.373)
  const lamp=index%2?light:azure
  enamel(d,[a,b,m],[0x291933,ink,c])
  enamel(d,[a,m,e],[index%2?0x734639:0x13404e,lamp,c])
  enamel(d,[b,m,q],[smoke,c,0x333547])
  enamel(d,[m,e,q],[lamp,index%2?bronze:green,c])
  d.chain([a,e,q,b,a],.021,bronze,'metal',5)
  d.chain([a,m,q],.016,index%2?gilt:0x7ab8b5,'metal',4)
  const x=elbow[0]*.58+tip[0]*.42,h=elbow[1]*.58+tip[1]*.42
  const r=.064*width/.17
  const eye=[x*s,h,.441]
  const l=[s*(x-.194),h-.041,.427],u=[s*(x+.203),h+.042,.427]
  for(const k of [-1,1]){
    const p=[x*s,h+r*k,.428]
    enamel(d,[l,p,eye],[k>0?bronze:smoke,gilt,k>0?lamp:brass])
    enamel(d,[p,u,eye],[gilt,k>0?lamp:bronze,k>0?light:jade])
  }
}

export function opalNocturne(ctx,d) {
  for(const s of [-1,1]){
    d.block(s*.622,5.509,.212,.052,.836,.229,bronze,'metal',.016)
    for(let i=0;i<6;i++){
      const t=i*.2
      plume(d,s,[.624,5.566+.131*i],[1.639+.796*t,5.822+.322*i],[2.547+1.843*t,5.732+.443*i],.118+.052*t,i)
    }
    for(let i=0;i<4;i++){
      const u=.619+i*.438,h=2.881-i*.328
      const l=[s*.383,h-.321,.261],m=[s*(u+1.347),h-.451,.282],r=[s*(u+1.483),h-.351,.254]
      d.chain([l,m,r,[s*4.058,h+.071,.22]],.022,gilt,'metal',5)
      d.rod([s*4.058,h+.071,.22],[s*4.378,h+.071,.18],.016,brass,'metal',4)
    }
    for(let i=0;i<11;i++){
      const x=s*(.785+.352*i),t=i*.1,h=2.894-.512*sin(Math.PI*t)
      d.block(x,2.046,.158,.067,h-2.046,.129,bronze,'metal')
      d.block(x,h-.123,.247,.031,.119,.023,i%2?0xa05936:jade,'shade')
    }
    for(let i=0;i<5;i++){
      const x=s*(5.03+.588*i),b=5.947+.396*i
      for(const k of [-1,1])d.block(x+k*.161,.443,.334,.021,7.096,.024,brass,'metal')
      d.block(x,b-.102,.351,.311,.217,.052,ink,'metal',.018)
      cabochon(d,x,b,.386,.104,.129,gilt,light,bronze,10)
      d.block(x,.772,.341,.301,.023,.041,gilt,'metal')
    }
    for(let i=-1;i<=1;i++){
      const w=.031+.022*(i===0?1:0)
      d.block((4.576+i*.103)*s,3.217+.231*Math.abs(i),.413,w,2.171-.462*Math.abs(i),.075,gilt,'metal',.013)
    }
    for(const y of [3.36,5.241]){
      d.ball(4.527*s,y,.438,.073,.074,.036,brass,'metal',7)
    }
  }
  for(const y of [3.215,5.386]){
    d.block(0,y,.39,9.177,.024,.054,brass,'metal')
    for(let i=-17;i<=17;i++){
      const x=i*.244
      d.ball(x,y+.009,.429,.023,.026,.026,0xffd691,'shade',6)
    }
  }
  const y=6.124
  for(let j=0;j<21;j++){
    const a=TAU*(j-10)/38,b=TAU*(j-9)/38
    const pt=(t,r,h)=>[sin(t)*r,y+cos(t)*r,h]
    const r=1.731-.047*Math.abs(j-10),q=pt((a+b)*.5,r,.447)
    enamel(d,[pt(a,.661,.292),q,pt(b,.661,.292)],[bronze,j%2?orchid:light,0x713a29])
    d.rod(pt((a+b)*.5,.688,.391),q,.012,gilt,'metal',4)
  }
  d.rod([0,y,.061],[0,y,.386],.675,ink,'metal',36,.716,true)
  cabochon(d,0,y,.427,.733,.636,gilt,azure,green,28)
  glassDrop(d,0,2.174,.326,.746,1.265,jade,ink)
  for(const s of [-1,1])d.chain([[s*.293,3.094,.227],[s*.539,2.396,.331],[0,1.127,.336]],.026,gilt,'metal',5)
  d.rod([0,2.011,.102],[0,2.011,.376],.151,bronze,'metal',10)
  lamp(ctx,...d.world(0,y,.736),0x62b4bd,4.934,.223)
}

// The return of the portrait balcony is the view on the way back from
// the Aérostat pier. Both lanterns project no further than the coping.
export function loggiaReturn(ctx,d) {
  d.at(3.247,0,-14.68,-HALF,()=>{
    for(const x of [-1.094,0,1.094]){
      for(let i=-4;i<=4;i++){
        const u=x+i*.092,h=3.247-.083*Math.abs(i)
        const frame=0x79323d
        const p=(t,b,z)=>[u+t,b,z]
        const glow=i%2?0xb54d38:0x923139
        enamel(d,[p(-.036,h-.292,.088),p(.036,h-.292,.088),p(.036,h-.106,.089),p(-.036,h-.106,.089)],
          [0x3b1322,frame,glow,0xba5435])
        d.block(u,3.914,.139,.024,.417-.045*Math.abs(i),.038,i%2?brass:bronze,'metal')
        d.block(u,4.321-.045*Math.abs(i),.167,.013,.024,.022,i%2?0xcd7048:0x6e4d33,'shade')
      }
      for(const s of [-1,1]){
        const u=x+.436*s
        d.block(u,.937,.129,.037,2.48,.047,bronze,'metal')
        d.chain([[u,2.631,.146],[u,2.977,.146],[x+s*.148,3.364,.149],[x,3.381,.149]],.017,brass,'metal',4)
        d.chain([[u,1.666,.142],[x+s*.174,1.339,.145],[x,.973,.146]],.014,brass,'metal',5)
      }
      cabochon(d,x,3.252,.149,.117,.097,bronze,0xd57d58,0x47232d,10)
      d.block(x,.535,.146,.537,.019,.026,bronze,'metal')
      d.block(x,.452,.149,.339,.013,.037,brass,'metal')
    }
    for(const h of [.775,.879,3.454,4.598,4.962]){
      d.block(0,h,.175,3.682,.016,.037,brass,'metal')
    }
    for(const s of [-1,1]){
      const x=s*1.713
      d.block(x,.256,.203,.106,4.394,.058,bronze,'metal',.021)
      d.block(x,.305,.234,.021,4.286,.016,0x92533d,'shade')
      d.block(x,2.142,.239,.223,.868,.062,ink,'metal',.031)
      d.block(x,2.204,.274,.178,.712,.042,bronze,'metal',.017)
      d.column(x,2.316,.278,.064,.493,0xfbb974,'shade',.074,8)
      d.column(x,2.779,.278,.088,.146,brass,'metal',.019,8)
      d.column(x,2.171,.278,.027,.156,bronze,'metal',.094,8)
      for(const k of [-1,1])d.block(x+k*.036,2.314,.338,.009,.476,.018,bronze,'metal')
      lamp(ctx,...d.world(x,2.582,.365),0xff9850,.941,.427,1.71,.513)
    }
  })
}
