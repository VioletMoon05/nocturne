import {rounded,cos,sin,tint,TAU,random} from './draft.js'
import {glint} from './tidework.js'
import {paint,wash} from './lapidary.js'
import {suiteUV,brassUV} from './shipPaint.js'
import {legend} from './passage.js'
import {arc} from './terminalCraft.js'

const ink=0x10182b,steel=0x24354b,blue=0x165665
const bronze=0x754032,gold=0xf2ae5e,cream=0xffebc2,porcelain=0xe1c3aa
const frost=0x88ded7,sepia=0xa77054,ruby=0xb5242e,twins=[-1,1]
const centre=-1.52

// Caulked planks fitted to the actual rounded edge. The narrow luminous
// band is only a cove on the side, never a light across the roof itself.
function teak(d,x,y,w,beam,r,tone) {
  const rand=random(3861)
  const half=beam*.5
  const extent=z=>{
    const tip=Math.max(0,Math.abs(z)-half+r)
    return .5*w-r+Math.sqrt(Math.max(0,r*r-tip*tip))
  }
  const n=Math.ceil(beam/.296),pitch=beam/n
  for(let j=0;j<n;j++){
    const lo=-half+j*pitch+.005,hi=lo+pitch-.01
    const a=extent(lo),b=extent(hi),ab=Math.max(a,b)
    let left=-ab
    while(left<ab){
      const right=Math.min(ab,left+(left===-ab?2.866+5.14*rand():7.893))
      const bracket=(k,r)=>Math.max(-r,Math.min(k,r))
      const x0=bracket(left,a),x1=bracket(left,b),x2=bracket(right-.015,b),x3=bracket(right-.015,a)
      if(x3-x0>.01&&x2-x1>.01){
        const grain=(u,v)=>[u*.233+j*.574,v*.641+j*.393]
        d.face([[x+x0,y,lo],[x+x1,y,hi],[x+x2,y,hi],[x+x3,y,lo]],tint(tone,.766+.489*rand()),'timber',
          [grain(x0,lo),grain(x1,hi),grain(x2,hi),grain(x3,lo)])
      }
      left=right
    }
  }
}

// The two long promenades are open to the sea air. The suite lights sit
// behind the awning posts so the entire arcade reads in parallax at the
// launch's eye height. Lower deck is wood panelled, upper deck is painted.
function pilaster(d,x,y,z,h,k,c){
  d.block(x,y,z,.181,h,.181,porcelain,'shell')
  d.block(x,y+.274,z+.112,.078,h-.534,.052,c,'nickel')
  d.block(x,y+.023,z,.321,.379,.304,bronze,'nickel',.043)
  d.block(x,y+h-.351,z,.37,.304,.343,brass(k),'nickel',.06)
  for(const s of twins){
    const p=(u,v,w)=>[x+u*s,y+h-v,z+w]
    const a=[p(.061,.731,.022),p(.599,.093,.022),p(.061,.093,.022)]
    d.face(s<0?a.reverse():a,steel,'metal')
    d.rod(p(.081,.664,.084),p(.696,.057,.084),.054,c,'nickel',4)
  }
  if(k%2===0){
    d.block(x,y+h-.857,z+.156,.249,.461,.184,ink,'metal',.045)
    d.panel(x,y+h-.807,z+.26,.186,.351,tint(cream,2.76),'glass')
  }
}
function brass(i){return i%2?bronze:gold}

function buoy(d,x,y,z,r) {
  // Thread a painted life ring through two small brass dogs.
  const p=(t,h,v)=>[x+r*h*cos(t),y+r*h*sin(t),z+r*v]
  for(let k=0;k<20;k++){
    const a=(k+.5)*TAU/20,b=a+TAU/20,c=(k%5===0||k%5===4)?cream:ruby
    const w=1.+.038*sin(a*4)
    for(const [low,hi,u,v,col] of [[.972,1,.015,.267,c],[1,.631,.267,.296,c],[.631,.58,.296,0,tint(c,.52)]]){
      d.face([p(a,low,u),p(b,low,u),p(b,hi,v),p(a,hi,v)],col,'shell')
    }
    d.rod(p(a,w+.149,.026),p(b,w+.149,.026),.017,sepia,'nickel',4)
  }
  for(const s of twins)d.rod([x+r*.683*s,y+r*.67,z-.194],[x+r*.683*s,y+r*.67,z+.114],.022,bronze,'nickel',4)
}

function promenade(ctx,d,idx) {
  const upper=idx===1
  const [cx,y,w,beam,h,n]=upper?[-2.018,11.918,92.164,15.576,2.947,19]:[-2.402,9.027,101.66,16.95,2.891,21]
  const end=2.607
  const shell=rounded(w,beam,end,5)
  const left=cx-w*.5+end,right=cx+w*.5-end
  const rand=random(822702+idx)
  // Solid room backs turn the corners. The deck heads are separate, with
  // visible dark undersides and a recessed warm running light at the lip.
  d.solid(cx,y,.012,shell,h-.145,upper?steel:0x583238,'shell')
  const edge=upper?10.89:11.255
  const radius=upper?4.481:5.374
  for(const [a,b,offset,c,kind] of [
    [-.439,.125,-.254,0x572f31,'shell'],[-.319,.214,-.092,porcelain,'shell'],
    [-.239,.083,.019,upper?blue:bronze,'nickel'],[-.103,.107,.057,ink,'metal'],
    [-.061,.087,.131,upper?frost:gold,'glass']
  ])d.solid(cx,y+h+a,0,rounded(w+2.74+2*offset,2*(edge+offset),radius+offset,7),b,c,kind,1,kind!=='glass')
  teak(d,cx,y+h+.018,w+2.986,2*(edge+.127),radius+.114,upper?0x92614c:0xac7651)
  for(let i=0;i<shell.length;i++){
    const a=shell[i],b=shell[(i+1)%shell.length]
    if(a[1]<-1.1&&b[1]<-1.1)continue
    const len=Math.hypot(a[0]-b[0],a[1]-b[1])
    const count=Math.max(1,Math.round(len/(upper?1.789:2.251)))
    const yaw=-Math.atan2(a[1]-b[1],a[0]-b[0])
    d.at(cx+b[0],y,b[1]+.012,yaw,()=>{
      const unit=len/count
      for(let j=0;j<count;j++){
        const x=(j+.5)*unit
        const station=cx+b[0]+x*cos(yaw)
        if(Math.abs(station-centre)<8.402)continue
        const dim=rand()<.271,bright=!dim&&rand()<.378
        const crew=upper&&Math.abs(station)>36
        const service=(j%8===1&&count>4)||crew
        if(service){
          const porthole=crew?.792:.597
          d.block(x,.057,.058,unit*.852,2.346,.171,crew?porcelain:blue,'shell',.04)
          d.panel(x,1.528-porthole*.5,.181,porthole,porthole,0xffffff,'starPaint',brassUV[crew&&j%4===0?0:5])
          if(!crew)d.block(x+.294,.955,.18,.214,.047,.086,gold,'nickel')
        }else{
          const offset=dim?0:1+Math.floor(rand()*7)
          const curtain=upper?0:8
          const co=upper&&j%9>4?0x9ce7ef:j%12===9?0xffba85:0xfff6d8
          const paneH=upper?1.428:1.859
          d.block(x,.384,.061,unit*.893,2.043,.196,bronze,'nickel')
          d.panel(x,2.359-paneH,.212,unit*(upper?.696:.811),paneH,
            tint(co,dim?.517:bright?2.61:.74+.46*rand()),'starPaint',suiteUV[curtain+offset])
          if(!upper||j%2===0)d.block(x,2.283,.153,unit*.91,.135,.289,porcelain,'shell',.041)
          if(j%4===1&&!dim)glint(ctx,d,x,1.572,.283,upper?frost:gold,.828)
        }
      }
    })
  }
  const pitch=(right-left)/n
  const archZ=edge-.337
  const plinth=upper?blue:bronze
  // The inner shadows are broken by vertical pools under the downlights.
  for(let i=0;i<=n;i++){
    const x=left+pitch*i
    if(Math.abs(x-centre)>8.947)pilaster(d,x,y+.003,archZ,h-.328,i,plinth)
    if(i===n||Math.abs(x+pitch*.5-centre)<8.847)continue
    const mid=x+pitch*.5
    d.block(mid,y+h-.492,archZ,pitch-.258,.103,.219,brass(i),'nickel')
    // An opaline bowl tucked into a metal housing. The old single long
    // bar read as fluorescent strip lighting from the launch.
    const q=y+h-.463
    const gz=archZ-.835
    d.column(mid,q-.036,gz,.449,.081,bronze,'nickel',.468,10)
    d.column(mid,q-.164,gz,.286,.132,tint(upper?0xffc378:0xfda963,1.361),'glass',.381,10)
    d.column(mid,q-.217,gz,.137,.058,gold,'nickel',.269,10)
    d.column(mid,q-.257,gz,.044,.074,bronze,'nickel',.101,6)
    if(i%2===0){
      d.block(mid,y+h-.524,archZ+.14,.326,.161,.316,bronze,'nickel')
      d.column(mid,y+h-.868,archZ+.14,.133,.33,tint(0xffca88,1.721),'glass',.115,6)
      glint(ctx,d,mid,y+h-.678,archZ+.351,gold,.744,1.586,.284)
    }
    if(i%5===1)buoy(d,mid,y+.921,edge+.188,.431)
    if(i%4===2) {
      const z=archZ-.956
      d.block(mid,y+.416,z,2.131,.103,.479,sepia,'metal',.059)
      d.block(mid,y+.419,z-.256,2.131,.574,.063,sepia,'metal')
      for(const s of twins)d.block(mid+s*.827,y+.023,z,.072,.413,.4,0x43333b,'metal')
    }
  }
  if(upper){
    // A continuous upper cap with alternating rail and solid apron.
    for(const s of twins){
      const a=s<0?left:centre+8.372,b=s<0?centre-8.372:right
      const sp=Math.ceil((b-a)/1.18),dx=(b-a)/sp
      const mid=(a+b)*.5
      for(const [u,z,thick,c] of [[.229,edge,.078,steel],[.572,edge,.049,porcelain],[1.016,edge,.087,gold]]){
        d.block(mid,y+u,z,b-a,thick,.086,c,'nickel')
      }
      for(let j=0;j<=sp;j++){
        const u=a+j*dx
        d.block(u,y+.027,edge-.046,.057,1.037,.081,porcelain,'shell')
        if(j%7===0&&j+2<=sp){
          d.block(u+dx,y+.071,edge-.101,dx*2,.72,.071,porcelain,'shell')
          d.panel(u+dx,y+.623,edge+.067,dx*1.728,.047,bronze,'nickel')
        }
      }
    }
  }
}

function tripleLamp(ctx,d,x,y,z){
  d.block(x,y,z,.732,4.911,.521,steel,'shell',.212)
  for(const s of [-1,0,1]){
    const h=s===0?3.897:3.267
    const u=x+s*.177,v=z+(s===0?.441:.36)
    d.rod([u,y+2.42-.5*h,v],[u,y+2.42+.5*h,v],.091,s===0?tint(cream,2.589):gold,'glass',5)
    for(const a of twins)d.column(u,y+2.388+a*h*.5,v,.109,.125,bronze,'nickel',.111,5)
  }
  d.block(x,y+4.664,z,.909,.237,.706,bronze,'nickel',.197)
  d.block(x,y+.014,z,.837,.297,.676,bronze,'nickel',.145)
  glint(ctx,d,x,y+2.409,z+.413,gold,2.117,3.642,.461)
}

// A two-storey, swept ballroom with a half-sun of fluted cast glass. Each
// spoke has a lit and a cold side and stands off the pane behind it.
function ballroom(ctx,d){
  const y=9.054,z=11.116,h=5.766
  d.at(centre,y,z,0,()=>{
    d.block(0,.013,-1.159,17.794,h,2.954,blue,'shell',.901)
    for(const s of twins){
      tripleLamp(ctx,d,s*8.137,.296,.556)
      d.block(s*6.533,.243,.339,2.355,4.926,.359,ink,'shell',.135)
      for(const j of [-1,0,1]){
        const x=s*6.522+j*.679
        const ht=3.74-j*s*.43
        wash(d,x,.818,.597,.513,ht,0x81252a,0xffce71,'glass')
        d.panel(x,1.982,.681,.612,.11,ink,'metal')
        d.rod([x-.275,.566,.692],[x-.275,ht+.947,.692],.043,gold,'nickel',5)
      }
    }
    const pt=(u,r,t)=>[5.311*cos(u)*r,.413+4.696*sin(u)*r,t]
    for(let j=0;j<20;j++){
      const a=Math.PI*j/20,b=Math.PI*(j+1)/20,m=.5*(a+b)
      for(const [lo,hi,hueTop,hueBase] of [
        [.122,.446,0xffd58a,0xe47b3e],[.45,.69,0x5aa19f,0x174457],[.71,.926,0x9eebd8,0x1d6384]
      ]){
        const color=j%2?hueBase:tint(hueBase,1.25)
        const high=j%2?hueTop:tint(hueTop,1.41)
        paint(d,[pt(a,lo,.502),pt(a,hi,.497),pt(m,hi,.734),pt(m,lo,.672)],[color,color,high,high],'glass')
        paint(d,[pt(m,lo,.672),pt(m,hi,.734),pt(b,hi,.497),pt(b,lo,.502)],[color,hueBase,high,color],'glass')
      }
      d.rod(pt(a,.264,.731),pt(a,.973,.787),.067,gold,'nickel',5)
    }
    for(const [r,w,c,k] of [[.448,.074,bronze,'nickel'],[.687,.037,cream,'glass'],[.939,.084,bronze,'nickel'],[.992,.043,cream,'glass']])
      arc(d,0,.413,.824,5.311*r,4.696*r,w,c,k,24)
    d.block(0,.104,.971,16.433,.586,.384,blue,'shell',.117)
    for(const s of twins)d.block(0,.36+s*.223,1.18,16.249,.058,.081,brass(s+1),'nickel')
    d.block(0,.288,1.236,6.987,.957,.329,ink,'shell',.135)
    legend(d,'NORTH STAR',0,.414,1.434,6.286,.741,tint(cream,2.327))
    d.block(0,h-.546,.459,17.293,.298,.872,bronze,'nickel',.273)
    d.block(0,h-.209,.571,17.641,.167,.938,porcelain,'shell',.307)
    d.block(0,h-.326,.976,17.222,.118,.189,tint(gold,1.348),'glass')
    glint(ctx,d,0,1.624,1.048,cream,1.848,4.14,.372)
    for(const s of twins)glint(ctx,d,3.14*s,3.217,.981,frost,1.382,3.376,.443)
  })
}

function skyline(ctx,d,x,y,w,beam,h,wheel) {
  const hull=rounded(w,beam,Math.min(2.677,beam*.262),6)
  d.solid(x,y,0,hull,h-.197,wheel?0x123249:porcelain,'shell')
  // Long, partially shaded casings around the upper deck, high coaming
  // at the wheelhouse and a shade on the corners of the bridge.
  for(const [u,p,ht,tone,k] of [
    [h-.294,.179,.133,bronze,'nickel'],[h-.16,.332,.158,wheel?frost:porcelain,'shell'],
    [h+.004,.153,.137,steel,'metal'],[h+.141,.23,.064,wheel?frost:gold,'glass']
  ])d.solid(x,y+u,0,rounded(w+p*2,beam+p*2,Math.min(2.666,beam*.26)+p,6),ht,tone,k,1,k!=='glass')
  teak(d,x,y+h+.187,w+.441,beam+.437,Math.min(2.666,beam*.26)+.218,0x8b6150)
  const rand=random(21242)
  for(let j=0;j<hull.length;j++){
    const a=hull[j],b=hull[(j+1)%hull.length]
    if(a[1]<-1&&b[1]<-1)continue
    const len=Math.hypot(b[0]-a[0],b[1]-a[1])
    const yaw=-Math.atan2(a[1]-b[1],a[0]-b[0])
    d.at(x+b[0],y,b[1],yaw,()=>{
      const n=Math.max(1,Math.ceil(len/(wheel?1.346:1.809))),bw=len/n
      const trim=wheel||len<6
      if(trim)d.panel(len*.5,.443,.027,len,h-.907,ink,'metal')
      for(let i=0;i<n;i++) {
        const u=(i+.5)*bw
        if(trim) {
          const color=wheel?0x93e7e7:0xffd799
          const tile=wheel?5:1+Math.floor(6*rand())
          d.panel(u,.621,.127,bw*.816,h-1.151,tint(color,rand()<.171?.352:.984+rand()*1.921),'starPaint',suiteUV[tile])
          d.block(u-.5*bw,.412,.152,.077,h-.786,.205,bronze,'nickel')
          if(wheel&&i%4===1)glint(ctx,d,u,h*.611,.237,color,.691,1.872,.38)
        }else{
          if(i%9===0){
            d.block(u,.071,.084,.947,2.194,.299,steel,'shell',.091)
            d.panel(u,1.207,.279,.599,.599,cream,'starPaint',brassUV[6])
          }else if(i%5!==0){
            d.panel(u,1.137,.13,.592,.592,cream,'starPaint',brassUV[rand()>.8?0:3])
          }
          if(i%4===0)d.block(u-.5*bw,.082,.147,.11,h-.334,.254,sepia,'nickel')
        }
      }
    })
  }
}

export function linerSalon(ctx,d){
  promenade(ctx,d,0)
  promenade(ctx,d,1)
  ballroom(ctx,d)
  skyline(ctx,d,-3.064,14.885,84.379,14.691,2.761,false)
  skyline(ctx,d,35.684,17.825,11.371,17.884,2.862,true)
  skyline(ctx,d,-34.873,17.804,9.71,12.385,2.327,true)
}
