import { TAU, sin, cos, tint } from './draft.js'
import { lamp } from './ornament.js'
import { enamel, cabochon, glassDrop, aureole } from './opalGlass.js'

const ink=0x0d1528, bronze=0x774536, gold=0xd99b5a, crimson=0x822036
const light=0xffdc98, opal=0x8ceae3, petrol=0x1e4754
const sides=[-1,1]

// Hand-bent neon. Each letter has its own tube, a wider copper channel,
// a return and a sliver of reflected light on the dark enamel behind it.
const letters={
  M:[1.026,[[0,0],[0,1],[.513,.301],[1.026,1],[1.026,0]]],
  E:[.692,[[.692,1],[0,1],[0,0],[.692,0]],[[.015,.566],[.497,.566]]],
  R:[.74,[[0,0],[0,1],[.486,1],[.611,.964],[.685,.871],[.694,.734],[.643,.618],[.536,.541],[.396,.522],[.036,.522]],[[.279,.522],[.74,0]]],
  I:[.114,[[.057,0],[.057,1]]],
  D:[.78,[[0,0],[0,1],[.318,1],[.521,.944],[.664,.823],[.751,.668],[.78,.513],[.746,.322],[.669,.191],[.548,.083],[.374,.014],[0,0]]],
  A:[.904,[[0,0],[.451,1],[.904,0]],[[.136,.298],[.767,.298]]],
  N:[.834,[[0,0],[0,1],[.834,0],[.834,1]]]
}

export function meridianScript(d,scale=1,y=.485,z=.401) {
  const sign=Array.from('MERIDIAN',c=>letters[c]),step=.338
  let x=-.5*(sign.reduce((a,[w])=>a+w,0)+(sign.length-1)*step)
  for(const [width,...paths] of sign){
    for(const path of paths){
      const points=offset=>path.map(([u,v])=>[(x+u)*scale,y+v*scale,z+offset*scale])
      d.chain(points(0),.071*scale,0x73323a,'metal',6)
      d.chain(points(.081),.038*scale,tint(0xffbd70,1.932),'shade',6)
      const ends=path[0][0]===path.at(-1)[0]&&path[0][1]===path.at(-1)[1]?[path[0]]:[path[0],path.at(-1)]
      for(const [u,v] of ends)d.ball((x+u)*scale,y+v*scale,z+.088*scale,.041*scale,.037*scale,.037*scale,light,'lamp',5)
    }
    x+=width+step
  }
}

function face(d,s) {
  d.at(0,0,0,s>0?0:Math.PI,()=>{
    meridianScript(d)
    for(const y of [.327,1.632]){
      d.rod([-4.206,y,.392],[4.206,y,.392],.018,gold,'metal',5)
    }
    for(const side of sides){
      const post=side*4.292
      d.rod([post,.243,.371],[post,1.722,.371],.041,gold,'metal')
      for(let j=0;j<4;j++){
        const x=post+side*(.182+.156*j),h=1.717-j*.32
        d.block(x,.997-h*.5,.262,.122,h,.286,j%2?bronze:ink,'metal',.021)
        const col=j===0?opal:j%2?0xdb8654:0x6dafbc
        d.panel(x,1.015-h*.5,.413,.047,h-.053,col,'shade')
      }
      cabochon(d,post,.978,.417,.157,.303,gold,opal,petrol,12)
      for(let j=0;j<24;j++)d.panel(side*(.119+j*.172),.222,.357,.046,.036,j%6?0xcb6e47:light,'shade')
    }
    aureole(d,0,1.066,.585,11.39,2.61,0xff7137,.105)
  })
}

// Behind the letters the glass facets make a short fan of aurora rays.
// Their height is limited to leave the observatory skyline open on both sides.
function aurora(d) {
  const point=(i,k,z)=>[i*.159,1.939+(1.439-.021*i*i)*k,z]
  for(let j=-8;j<8;j++){
    const x=j+.5
    const foot=[.031*x,1.921,.012]
    const a=point(j,1,.043),b=point(j+1,1,.043),m=point(x,1.113,.22)
    const q=point(x,.654,.206)
    enamel(d,[foot,a,q],[0x88412b,0x164565,j%2?0x4494a8:0xffbe6e])
    enamel(d,[foot,q,b],[light,j%2?opal:gold,bronze])
    enamel(d,[a,m,q],[petrol,j%2?opal:gold,bronze])
    enamel(d,[m,q,b],[light,tint(opal,.63),0x935235])
    d.rod(foot,a,.031,bronze,'metal',5)
    d.rod(a,m,.026,gold,'shade',4)
    d.rod(m,b,.017,gold,'metal',5)
  }
  for(const s of sides)d.at(0,0,0,s===1?0:Math.PI,()=>{
    cabochon(d,0,2.064,.352,.349,.349,gold,opal,0x153b6d)
    for(let j=-9;j<10;j++){
      const x=j*.226,h=1.927+1.014*(1-Math.abs(j)/10)**2
      d.rod([x,1.914,.223],[x,h,.223],.031,gold,'metal',4,.019)
      glassDrop(d,x,h+.061,.243,.088,.188,j%2?light:opal,bronze)
    }
  })
}

function scroll(d,s) {
  // The end of the main cornice splits into three curling branches. Small
  // reflecting rivets denote the stars resting in the nocturnal fragments.
  for(let j=0;j<3;j++){
    const p=(k,y,z)=>{
      const t=k/16
      return [s*(4.684+t*(5.792-.461*j)),.862-j*.245+.963*t+(1.861-j*.409)*Math.sin(Math.PI*t)*(.3+t*.619)+y,z]
    }
    for(let k=0;k<16;k++){
      const a=p(k,0,.215),b=p(k+1,0,.215),u=p(k,.188,.129),v=p(k+1,.188,.129)
      const m=p(k+.5,.104,.279)
      enamel(d,[a,b,m],[0x1e313d,0x1e2836,j===0?opal:bronze])
      enamel(d,[a,u,m],[0x1b2034,gold,j===0?0x578b9a:gold])
      enamel(d,[u,v,m],[gold,j===0?light:0x74422c,bronze])
      enamel(d,[b,v,m],[0x122133,gold,j===0?0x30968a:gold])
      d.rod(u,v,.023,gold,'metal',5)
      d.rod(a,b,.03,bronze,'metal',4)
      if(!j&&k%3===1)d.ball(...m,.048,.046,.04,light,'lamp',5)
      if(j===2&&k>0){
        const x=a[0]
        d.rod([x,.025,0],a,.024,bronze,'metal',4)
        if(k%2===0){
          const h=a[1]*.532
          d.rod([x,.083,.057],[x,h,.139],.022,0xb1996d,'shade',4)
        }
      }
    }
  }
  for(let j=0;j<4;j++){
    const x=s*(10.394-j*.23),height=2.595-j*.404
    d.block(x,-.093,0,.216,height,.661,ink,'marble',.054)
    d.block(x,height-.092,0,.261,.069,.714,gold,'metal',.071)
    for(const k of sides){
      d.block(x,.156,.349*k,.048,height-.399,.038,j%2?0xdd7241:opal,'shade')
    }
    d.column(x,height-.022,0,.114,.427,gold,'metal',.018,7)
    d.ball(x,height+.39,0,.056,.079,.056,light,'lamp',6)
  }
}

function drapery(d) {
  // A pair of dark silk swags are confined to the two seating bays. The
  // theatre passage and the view through its central arch stay clear.
  for(const s of sides){
    let last
    for(let j=0;j<=20;j++){
      const u=j/20,fold=sin(u*TAU*4),light=.451+.328*cos(u*TAU*4)
      const row=[
        [s*(1.387-.31*u),.531+.066*fold,.342+.043*fold],
        [s*(1.388-.121*u),1.584+.048*fold,.349+.027*fold],
        [s*(1.39-.445*u),2.397+.354*u,.427+.066*fold],
        [s*(1.448-1.153*u),3.337+.439*u,.497+.099*fold],
        [s*(1.511-1.513*u),4.557,.492+.093*fold]
      ]
      if(last)for(let i=1;i<row.length;i++) {
        const q=[last[i-1],row[i-1],row[i],last[i]]
        d.face(s>0?q.reverse():q,tint(crimson,light*(.579+i*.213)),'velvet')
      }
      if(j===20)d.chain(row,.017,gold,'metal',4)
      last=row
    }
    d.rod([1.383*s,1.618,.419],[1.216*s,1.567,.42],.031,gold,'metal',5)
    glassDrop(d,1.202*s,1.476,.431,.068,.184,gold)
  }
}

export function meridianCrown(ctx,d){
  d.at(47.972,5.394,10.681,Math.PI,()=>{
    d.block(0,-.041,0,9.204,1.879,.698,ink,'marble',.242)
    for(const [h,w,z,c] of [[.015,9.462,.805,bronze],[.067,9.294,.787,gold],[1.817,9.177,.779,bronze],[1.911,8.494,.667,gold]]){
      d.block(0,h,0,w,.069,z,c,'metal',.081)
    }
    aurora(d)
    for(const s of sides){
      face(d,s)
      scroll(d,s)
      lamp(ctx,...d.world(4.326*s,1.002,.672),0xff7141,3.721,.154)
    }
  })
  for(const i of [1,4]){
    d.at(37.631+(i+.5)*3.447,0,10.681,Math.PI,()=>drapery(d))
  }
  ctx.nav.air(...d.world(47.972,5.39,10.681),21.28,2.528,1.131)
  ctx.nav.air(...d.world(47.972,7.89,10.681),2.83,1.328,1.131)
}
