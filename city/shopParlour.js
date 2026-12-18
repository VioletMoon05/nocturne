// The displays in the five passages sit just 65 cm in front of the
// painted back wall. Shallow folded screens leave the lights behind them
// visible. The staggered window dressing is part of the existing stock batch.
import { sin, cos, tint, TAU } from './draft.js'

const gold=0xffbf73,bronze=0x9a5533,jet=0x101322,oak=0x57252a
const cream=tint(0xffdfa1,2.3),milk=tint(0xffead6,4)
const dyes=[0x8a2136,0x203d4b,0x13535b,0x25564a,0x572532,0x59354d,0x0f4648]
const sides=[-1,1]

// Channel-set brass, refraction lines and a fluted opaline diffuser.
function drop(d,x,h,z) {
  d.column(x,h+.143,z,.008,2.26-h-.143,bronze,'metal',.008,5)
  for(const [v,r,k,t,c] of [
    [.133,.084,.06,.025,bronze],[.115,.088,.019,.084,gold],
    [-.01,.064,.125,.084,milk],[-.055,.02,.045,.065,cream],
    [-.095,.008,.044,.023,bronze]
  ]) d.column(x,h+v,z,r,k,c,'metal',t,10)
  for(const s of sides)d.rod([x+s*.055,h+.119,z+.061],[x+s*.042,h-.012,z+.051],.004,bronze,'metal',3)
}

function fan(d,x,y,z,r,c,disc) {
  const p=(i,s,b=0)=>[x+r*s*cos(i*TAU/40),y+r*s*sin(i*TAU/40),z+b]
  const ring=(i,a,b,u,v,t)=>d.face([p(i,a,u),p(i+1,a,u),p(i+1,b,v),p(i,b,v)],t,'metal')
  for(let i=0;i<40;i++){
    const f=.56+.55*sin(1.45+i*.309)**2
    ring(i,.92,1,.014,0,tint(gold,f))
    ring(i,.889,.925,.021,.014,bronze)
    ring(i,.275,.889,.022,.021,disc?jet:tint(c,.32+.42*(i%2)))
    if(disc) {
      ring(i,.753,.761,.024,.024,0x73536b)
      ring(i,.573,.582,.024,.024,0x54465d)
      if(i%19<3) d.face([p(i,.27,.026),p(i+.8,.89,.025),p(i+1.2,.89,.025)],0x77678c)
    }else if(i%2===0)d.face([p(i-.28,.85,.031),p(i,.27,.03),p(i+.28,.85,.031)],tint(gold,f),'metal')
    d.face([[x,y,z+.025],p(i,.283,.024),p(i+1,.283,.024)],disc?gold:cream)
  }
  if(disc)d.panel(x,y-.009,z+.029,.018,.018,jet)
}

// The bow tightens the vertical pleats. The silk rises from the hem,
// folds beneath the cord, then sweeps back across the top of the case.
function silk(d,s,c,reach) {
  const point=(i,j)=>{
    const f=i/14,par=[.2,.08,.14,reach*.8,reach][j]
    return [s*(1.26-f*par),[.023+.041*cos(i*2.19),.87,1.17+f*.16,2.07-f*.47,2.25][j],
      -.322+.044*cos(i*1.8)+.052*f+.026*j]
  }
  for(let i=0;i<14;i++)for(let j=0;j<4;j++){
    const a=point(i,j), b=point(i+1,j),u=point(i+1,j+1),v=point(i,j+1)
    const paint=tint(c,.44+.43*sin(i*1.8+.34)+.19*j)
    d.face([a,b,u],paint)
    d.face([a,u,v],paint)
    if(i===13){
      d.rod(b,u,.008,gold,'metal',4)
      const [x,y,z]=b
      d.rod([x+s*.029,y,z+.003],[u[0]+s*.029,u[1],u[2]+.003],.004,bronze,'metal',3)
    }
  }
  const a=1.14*s
  d.chain([[s*1.255,.926,-.204],[a,.88,-.207],[a-s*.048,.815,-.187],[a-s*.048,.676,-.187]],.013,gold,'metal',5)
  d.column(a-s*.048,.506,-.187,.041,.17,bronze,'metal',.017,7)
  d.column(a-s*.048,.636,-.187,.026,.031,gold,'metal',.018,7)
}

function shelved(d,x,y,kind,level){
  const z=-.276
  d.block(x,y-.047,z-.039,.786,.042,.226,oak,'stone',.042)
  d.panel(x,y-.027,z+.075,.726,.009,gold)
  d.panel(x,y-.008,z+.078,.709,.007,bronze)
  if(kind===3){
    const k=level+(x<0?3:0)
    for(let j=0;j<2;j++){
      const u=x+(j-.5)*.346
      d.column(u,y,z,.061,.149,j?0x6b3741:0x1b665a,'metal',.107,9)
      d.column(u,y+.143,z,.11,.012,bronze,'metal',.11,9)
      for(let i=0;i<9;i++){
        const a=i*2.39+k,h=y+.23+.048*sin(a*2.377)
        const tip=[u+.114*sin(a),h,z+.077*cos(a)]
        d.rod([u,y+.124,z],tip,.018,i%2?0x577349:0x164846,'metal',3,.004)
        d.ball(...tip,.037,.033,.031,[0xed7771,0xe7be83,0xce364b,0xffefd9][(k+i*j)%4],'stone',4)
      }
    }
  }else if(kind===2||kind===4||kind===5||kind===6){
    const w=kind===2?.281:.253
    for(const s of sides) {
      const t=x+s*.169
      if(s*Math.sign(x)===(level===1?-1:1)){
        d.block(t,y,z,w,.261,.108,jet)
        for(let i=0;i<16;i++){
          const u=t+(i-7.5)*w/16
          d.panel(u,y,z+.057,w/17,.263+.025*sin(i+.824*level),dyes[(i+level)%7])
          d.panel(u,y+.224,z+.061,w/18,.006,i%2?gold:bronze)
          if(i%3===0)d.panel(u,y+.034,z+.061,w/18,.074,0xefcb9c)
        }
      }else{
        d.block(t,y,z,w,.291,.094,oak)
        const id=kind===5?(s>0?'chapter':'cover'):kind===6?(s>0?'news':'sailings'):
          ['album','score','sleeve','score','sleeve','album'][level+(x<0?3:0)]
        d.print(id,t,y+.004,z+.049,w-.008,.281,level?0xe6c2c5:0xffedc4)
      }
      d.panel(t,y+.014,z+.076,.149,.019,gold)
    }
  }else{
    if(level===1){
      for(const s of sides){
        const u=x+s*.177
        for(let i=0;i<3;i++){
          const w=.306-i*.034
          d.block(u,y+i*.087,z,w,.084,.164,dyes[(i+(s<0?2:0)+(x<0?2:0))%7],'stone',.009)
          d.panel(u,y+i*.087+.066,z+.083,w-.01,.006,bronze)
          d.panel(u,y+i*.087,z+.084,.024,.081,gold)
        }
      }
      return
    }
    for(let j=0;j<5;j++){
      const a=x+(j-2)*.125,t=sin(j*1.587+level*2.01+x*2),h=.113+.047*t
      const col=[0xb63244,0x378587,0xfca544,0x572434,0x6e9c81][(j+level*2)%5]
      d.column(a,y,z,.05,h,col,'metal',.048,7)
      d.column(a,y+h,z,.048,.052,col,'metal',.019,7)
      d.column(a,y+h+.052,z,.017,.031,gold,'metal',.02,6)
      d.ball(a,y+h+.111,z,.034,.036,.031,tint(gold,.71+.39*t),'metal',6)
      d.print('flacon',a,y+.028,z+.051,.069,.046)
      d.panel(a-.021,y+h-.014,z+.048,.004,.028,cream)
    }
  }
}

// A miniature laser-cut skyline on two rails, in silhouette against the
// illuminated blinds, with irregularly lit clerestories in the copper.
function cutout(d,id,hue){
  for(let i=-8;i<=8;i++){
    const x=i*.071,z=i%2?-.433:-.401
    const h=.62+.199*cos(i*1.77+id)+.197*sin(2.18*i+id*2)+Math.abs(x)*.37
    d.panel(x,.006,z,.09,h,jet)
    d.panel(x,h,z,.066,.048,jet)
    d.panel(x,h+.047,z,.037,.047,jet)
    d.panel(x,h-.03,z+.004,.081,.007,bronze)
    d.panel(x,.012,z+.005,.047,h-.056,tint(hue,.54))
    if(i%3===0)d.panel(x,h+.066,z+.005,.004,.095,bronze)
    for(let j=0;j<6;j++)if(sin(i*3.72+j*1.21+id)>.12){
      d.panel(x+(j%2?1:-1)*.013,h-.096-.046*Math.floor(j*.5),z+.007,.009,.026,j%3?gold:0xa36449)
    }
  }
}

export function parlour(d,kind,id,door){
  const hue=dyes[kind],sign=id%2===0?1:-1
  for(const s of sides){
    silk(d,s,hue,s===sign?.536:.38)
    d.print('walnut',s*1.226,.015,-.382,.106,2.223,0xaf7d72)
    d.panel(s*1.196,.015,-.375,.013,2.223,bronze)
  }
  d.block(0,2.152,-.18,2.56,.089,.351,jet)
  d.panel(0,2.165,.001,2.53,.013,gold)
  d.print('vent',0,2.186,.001,2.39,.053)
  if(door) {
    d.print('walnut',0,.003,-.421,2.5,2.178,0x692943)
    for(const s of sides){
      const x=s*.594
      for(let j=0;j<4;j++){
        const w=1.118-j*.05
        d.panel(x,.014+j*.018,-.406+j*.008,w,2.126-.036*j,[bronze,oak,gold,jet][j])
      }
      d.print('linen',x,.071,-.371,.917,2.004,tint(hue,.83))
      for(let i=0;i<3;i++)shelved(d,x,.198+i*.425,kind,i)
      if(kind===2){
        d.print('walnut',x,1.365,-.321,.708,.592,0x974232)
        d.print('cloth',x,1.411,-.311,.613,.494,0xc89f86)
        d.print(s>0?'dial':'quartet',x,1.51,-.308,.558,.18)
        for(const a of sides)d.column(x+.318*a,1.373,-.283,.023,.569,bronze,'metal',.021,6)
      }else fan(d,x,1.641,-.345,.296,hue,false)
      drop(d,x-s*.263,1.836,-.093)
    }
    return
  }
  // The illuminated centre is intentionally left open behind the main
  // silhouette. Offset the contrast of the darker wings on alternate bays.
  for(const s of sides){
    const u=s*.921
    d.print('walnut',u,.002,-.417,.548,2.219,0xa5574c)
    d.panel(u,.041,-.412,.468,2.124,bronze)
    d.print('linen',u,.057,-.406,.448,2.094,hue)
    for(let i=0;i<3;i++){
      const x=s*(.538+.061*i),v=.124*i
      d.panel(x,.004,-.405,.055,1.745+v,hue)
      d.panel(x,.004,-.394,.008,1.741+v,gold)
      d.panel(x,1.718+v,-.398,.042,.02,cream)
    }
    drop(d,u,s===sign?1.419:1.701,-.049)
  }
  const disc=kind===2||kind===4
  cutout(d,id,hue)
  if(disc||kind===3||kind===6||id<3){
    const r=disc?.396:.291
    const x=disc?-.173*sign:0,y=disc?1.266:1.404
    for(const s of sides) {
      const a=x+s*r*.617
      d.rod([a,2.17,-.362],[a,y,-.362],.008,bronze,'metal',4)
    }
    fan(d,x,y,-.372,r,hue,disc)
  }
  for(const s of sides) {
    d.block(s*.977,.023,-.293,.152,.715,.161,oak,'stone',.026)
    d.print('walnut',s*.977,.032,-.203,.136,.69,0xe4aa7a)
    d.panel(s*.977,.069,-.198,.091,.58,hue)
    d.print('reed',s*.977,.072,-.195,.069,.574,0xf2c276)
    for(let i=0;i<3;i++)d.panel(s*.977,.663+.029*i,-.201,.136,.009,gold)
    const x=s*.977
    d.column(x,.739,-.293,.081,.036,bronze,'metal',.049,8)
    d.column(x,.775,-.293,.049,.142,hue,'metal',.074,8)
    d.column(x,.917,-.293,.074,.087,tint(hue,2),'metal',.024,8)
    d.column(x,1.004,-.293,.024,.025,gold,'metal',.032,8)
    d.ball(x,1.051,-.293,.032,.034,.032,bronze,'metal',6)
  }
}
