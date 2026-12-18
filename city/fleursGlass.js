import { sin, cos, tint } from './draft.js'
import { paint } from './lapidary.js'
import { sweep as bend } from './quarterMould.js'

const blue=0x103478,sea=0x117272,azure=0x408ed0,ice=0xa7ede1,mint=0x7edbba,
  cream=0xffeca6,pearl=0xfff3df,rose=0xeb5961,dark=0x16233a,night=0x081328,
  gold=0xcc824a,bronze=0x724039,honey=0xffac47
const pair=[-1,1]

// One side of a ruby damselfly. The span, camber and tip all differ
// between the two wing pairs. A dark leading edge and the tiny copper
// cross pieces are separate castings at every join in the opalescent glass.
function wing(d,project,s,front,little=false){
  const length=front?6.28:s<0?4.269:5.447
  const span=front?.756:.993
  const p=(t,k,rise=0)=>{
    const m=sin(Math.PI*t)
    const width=.037+span*Math.pow(Math.max(m,0),.569)*(.48+.846*t)
    const sweep=front?.286+1.67*t+.281*m:-.247-(s<0?.963:1.142)*t-.229*m
    const u=s*(.186+t*length+.136*width*k)
    const v=.116+.413*t*t+.769*m-.397*m*k*k+.171*m*k
    return project(sweep+width*k,u,v+rise)
  }
  const cuts=[0,.066,.133,.217,.309,.411,.503,.589,.684,.743,.836,.888,.953,1]
  const edges=[-1,-.722,-.394,.034,.473,.786,1]
  function node(j,i,v=0){
    const t=cuts[j],bias=sin(Math.PI*t)*(.039*sin(i*7.176+j*1.61)+.033*cos(1.51*i))
    const shift=i===0||i===6?0:sin(Math.PI*t)*.097*cos(i*8.32+t*6.28)
    return p(t+bias,edges[i]+shift,v)
  }
  for(let j=0;j<cuts.length-1;j++){
    for(let i=0;i<6;i++){
      const a=node(j,i),b=node(j+1,i),c=node(j+1,i+1),e=node(j,i+1)
      const v=sin(j*5.613+i*7.167+s*.712)
      const root=front?[dark,sea,azure,ice,sea,azure]:[blue,azure,sea,ice,azure,mint]
      const mist=front?[blue,ice,azure,pearl,mint,ice]:[sea,mint,ice,azure,ice,mint]
      const tip=front?[dark,sea,azure,mint,honey,rose]:[blue,ice,mint,azure,cream,honey]
      const col=j<3?root[i]:j<9?mist[i]:tip[i]
      const k=(j===0?.41:j===1?.64:j===12?.714:.989)*(1+.31*v)
      paint(d,[a,b,c,e],[tint(col,k*.52),tint(col,k),tint(col,k*1.124),tint(col,k*.886)],'shade')
      const reed=i===3||i===5
      if(i&&(reed||j>2))d.rod(a,b,(little?.013:.019)*(reed?1.12:.776),reed?bronze:night,'brass',4)
      if((j+i)%2===1||i===0||i===5)d.rod(a,e,little?.009:.014,i===5?gold:dark,'brass',4)
    }
    for(const i of [0,6]){
      const a=node(j,i),b=node(j+1,i)
      const c=node(j+1,i,-.117),e=node(j,i,-.117)
      d.face([a,b,c,e],dark,'shell')
      d.rod(a,b,little?.027:.049,gold,'inlay',5)
      if(!little)d.rod(c,e,.032,bronze,'brass',5)
    }
  }
  const tip=p(.87,.683,.063)
  d.ball(...tip,little?.057:.101,little?.066:.117,little?.057:.123,pearl,'shade',7)
}

function thorax(d,project){
  const p=project
  // Lacquered thorax, vitreous compound eyes and two curled palps.
  d.rod(p(-.783,0,0),p(.711,0,0),.273,night,'shell',14,.326,true)
  for(const a of [-.69,-.54,.32,.513,.642,.738])
    d.rod(p(a,0,0),p(a+.081,0,0),a<0?.336:.395,gold,'inlay',12,a<0?.351:.364)
  for(const s of pair){
    d.ball(...p(-.063,.162*s,.119),.441,.381,.365,bronze,'brass',12)
    d.ball(...p(-.038,.183*s,.231),.39,.331,.361,sea,'shade',12)
    for(let i=0;i<3;i++){
      const start=-.49+i*.399
      const ring=Array.from({length:9},(_,j)=>{
        const t=j*Math.PI/8
        return p(start+.109*sin(t),.449*s*sin(t),.571*cos(t))
      })
      bend(d,ring,.029,gold,'inlay',5)
    }
    d.ball(...p(.921,s*.239,.032),.327,.347,.329,dark,'brass',13)
    d.ball(...p(.949,s*.277,.116),.313,.283,.309,honey,'shade',13)
    d.ball(...p(.971,s*.307,.297),.206,.168,.15,rose,'inlay',10)
    d.ball(...p(1.046,s*.351,.392),.093,.063,.067,cream,'shade',9)
    const stalk=t=>p(1.036+.906*t-.316*t*t,s*(.161+.476*t*t),-.031+.185*t)
    bend(d,Array.from({length:9},(_,k)=>stalk(k/8)),.022,gold,'inlay',5)
    d.ball(...stalk(1),.053,.061,.061,pearl,'shade',7)
    // Fine hinged brass legs reach down through the wing roots. The
    // chased trim on the thorax follows the pin for each folded hinge.
    for(let j=-1;j<=1;j++){
      const hip=p(.061+.283*j,.243*s,.463)
      const knee=p(.33+.671*j,.583*s,.429)
      const ankle=p(-.166+.587*j,.731*s,-.271)
      const toe=p(.157+.556*j,.668*s,-.416)
      d.rod(hip,knee,.055,gold,'inlay',6,.031)
      d.rod(knee,ankle,.039,bronze,'brass',5,.026)
      d.rod(ankle,toe,.024,gold,'inlay',5,.013)
      d.ball(...knee,.052,.051,.066,honey,'inlay',7)
      d.ball(...hip,.066,.065,.054,ice,'shade',7)
    }
    const trace=Array.from({length:11},(_,k)=>{
      const a=k*Math.PI/10
      return p(-.043+.403*cos(a),s*(.057+.192*sin(a)),.357+.254*sin(a))
    })
    bend(d,trace,.028,gold,'inlay',5)
  }
  const tail=t=>p(-.724-4.91*t,-.164*sin(t*4.687)+.704*Math.pow(t,4),.153*sin(2.478*t)-.481*t)
  for(let j=0;j<11;j++){
    const t=j/11,r=.214-.108*t+.111*t**7
    d.rod(tail(t),tail(t+.081),r,j%3?sea:blue,'shell',10,r*.913)
    d.rod(tail(t+.076),tail(t+1/11),r*1.042,gold,'inlay',10,r*1.052)
    d.rod(tail(t+.058),tail(t+.074),r*1.047,j>8?rose:ice,'shade',10,r*1.035)
    const line=v=>tail(v).map((x,k)=>k===2?x+r*.914:x)
    d.rod(line(t+.007),line(t+.064),.023,mint,'shade',5)
  }
  d.ball(...tail(1),.191,.19,.219,honey,'shade',9)
}

export function demoiselle(ctx,d){
  // A sloped, cupped plane of flight. The underside can be read from
  // the west tram, the convex brass edge from the kerb below the sign.
  const project=(u,v,w)=>[.647+.822*u-.536*v-.093*w,
    9.913+.569*u+.805*v-.174*w,1.974+.087*u+.116*v+w]
  for(const s of pair)for(const f of [false,true])wing(d,project,s,f)
  thorax(d,project)
  // The outer pair of stays is pinned through the leading ribs, above
  // the balcony. The two heels of the bracket land on the projecting cornice.
  for(const q of [[-.272,0,0],[-4.557,.042,-.35],[1.681,4.746,.812],[1.597,-4.36,.808]]){
    const a=project(...q)
    const [x,y]=a
    d.rod([x,y,.017],a,.075,bronze,'brass',7,.051)
    d.rod([x+.643,y-.798,.037],a,.054,dark,'brass',6,.04)
    d.block(x,y-.146,.199,.314,.296,.331,bronze,'brass',.037)
  }
  for(const s of pair){
    ctx.glow(...d.world(...project(.751,4.013*s,1.191)),s<0?0x59e9a8:0x679cff,5.137,.237,'plate')
  }
  ctx.glow(...d.world(...project(.957,0,.557)),0xff8e48,3.415,.291,'plate')
}

// A specimen seen edge-on from the eastern approach. The arc of the
// smaller vitrine returns into the wall higher than the folded awning.
export function eastWing(ctx,d){
  const center=8.899
  const t=1.742
  d.at(center-.171,5.802,2.853,t,()=>{
    const p=(u,v,h)=>[.613*u-.188*v,.831*v+.153*u,.191*h]
    wing(d,p,1,true,true)
    wing(d,p,1,false,true)
    d.rod(p(.271,.157,0),p(-.173,.637,.036),.127,bronze,'brass',9,.079)
    d.ball(.095,.122,.067,.267,.361,.342,cream,'shade',12)
    for(let j=0;j<8;j++){
      const a=j*Math.PI*.25
      const arc=Array.from({length:7},(_,i)=>{
        const u=i*Math.PI/6
        return [.095+.278*cos(a)*sin(u),.122+.366*cos(u),.067+.357*sin(a)*sin(u)]
      })
      bend(d,arc,.021,bronze,'brass',4)
    }
    ctx.glow(...d.world(-.199,2.946,.438),0x7decf6,3.976,.252,'plate')
  })
  for(const [u,v] of [[.083,.108],[-.495,1.017],[-.721,5.347]]){
    const y=5.802+v,x=center-.171+u*cos(t),z=2.853-u*sin(t)
    d.block(x,y-.218,.402,.379,.479,.687,night,'shell',.093)
    d.rod([x,y,.32],[x,y,z],.076,bronze,'brass',7,.052)
    d.rod([x,y+.273,.524],[x,y,z-.178],.038,gold,'brass',6)
  }
}
