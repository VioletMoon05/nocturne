import { registerInk, drawRegisters, operateRegisters } from './larkRegister.js'
import { larkQuarter } from './larkQuarter.js'
import { affiche } from './lithographs.js'
import { trim } from './larkCraft.js'
import { Draft, HALF, sin, cos } from './draft.js'
import { iron, gunmetal, edge, slate, brass, rim, black, ivory, pine, red, hanging, badge, stencil } from './larkBrass.js'
import { geometry } from './lark.js'
import { ticketOffice, ticketDetails, windOffice, gate } from './larkOffice.js'
import { turnLamps, rest, stepsPressed, stepPlate, stairDetails, landingIron } from './larkStair.js'

const {platform:P,stops,first,second,half,lip,side,base,middle,high,low,turn,end,steps,tread,rise,flight,run,landing}=geometry
const pale=0xf1b878, midnight=0x0e1427
const brassRail=0xb17c50

// Divided into two half-flights with a resting place under the lamp.
// Draw the actual treads and front faces. Closed stringers carry an
// alternating diagonal fret behind paired brass and black handrails.
function staircase(ctx,d,upper) {
  const x=upper?second:first
  const floor=upper?middle:base
  d.at(x,floor,upper?low:high,upper?0:Math.PI,()=>{
    const w=half-.021
    const strip=(a,b,c,e,width,color,kind='stone')=>{
      d.face([[-width,a,c],[-width,b,e],[width,b,e],[width,a,c]],color,kind)
    }
    for(let k=0;k<2;k++) {
      const y0=k*steps*rise,z0=k*(flight+landing),z1=z0+flight,y1=y0+steps*rise
      for(let i=0;i<steps;i++){
        const z=z0+i*tread,y=y0+i*rise
        stepsPressed(d,w,z,y,k,i)
        d.face([[-w,y+rise+.003,z],[-w,y+rise+.003,z+.033],[w,y+rise+.003,z+.033],
          [w,y+rise+.003,z]],i%6===0?rim:0x8790a8,'metal')
      }
      if(!k) {
        d.block(0,y1-.21,z1+landing*.5,w*2,.21,landing,gunmetal)
        stepPlate(d,w,y1,z1)
        rest(ctx,d,y1,z1,upper)
      }
      if(upper)strip(y1-.251,y0-.251,z1,z0,w+.021,black)
      for(const sign of [-1,1]){
        const a=sign*w,b=sign*(w+.032)
        const rail=(height,r,col,material)=>{
          d.rod([a,y0+height,z0],[a,y1+height,z1],r,col,material,5)
          if(!k)d.rod([a,y1+height,z1],[a,y1+height,z1+landing],r,col,material,5)
        }
        rail(.117,.136,gunmetal,'stone')
        rail(.313,.033,brass,'metal')
        rail(.919,.039,gunmetal,'metal')
        rail(1.055,.056,brassRail,'metal')
        const poly=[[b,y0-.295,z0],[b,y0+.174,z0],[b,y1+.174,z1],[b,y1-.295,z1]]
        d.face(sign<0?poly.reverse():poly,slate,'stone')
        if(!upper){
          const panel=[[a,-.007,z0],[a,y0+.112,z0],[a,y1+.112,z1],[a,-.007,z1]]
          d.face(sign<0?panel.reverse():panel,iron)
        }
        for(let i=0;i<=6;i++){
          const z=z0+i*flight/6,y=y0+i*steps*rise/6
          d.rod([a,y+.09,z],[a,y+1.074,z],.038,slate,'metal',4)
          if(i===6)continue
          const om=flight/12,h=steps*rise/12
          d.rod([a,y+.317,z],[a,y+h+.856,z+om],.019,edge,'metal',4)
          d.rod([a,y+h+.856,z+om],[a,y+2*h+.317,z+2*om],.019,edge,'metal',4)
        }
      }
    }
    if(!upper) {
      d.block(0,.007,flight+landing*.5,w*2-.053,steps*rise-.099,landing-.044,iron)
      d.block(0,.008,run+.124,w*2,middle-.246,.294,iron)
    }
  })
}

function rail(d,a,b,{long=false,omitFirst=false,omitLast=false}={}) {
  const m=Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[2]-b[2])/(long?2.142:1.41)))
  const p=(i,y)=>[a[0]+(b[0]-a[0])*i/m,a[1]+y,a[2]+(b[2]-a[2])*i/m]
  for(const [h,r,col] of [[.104,.099,slate],[.411,.028,iron],[.881,.033,edge],[1.061,.062,brassRail]])
    d.rod(p(0,h),p(m,h),r,col,'metal',5)
  for(let i=0;i<=m;i++){
    if(!(i===0&&omitFirst||i===m&&omitLast))d.rod(p(i,0),p(i,1.121),.052,gunmetal,'metal',5)
    if(i===m)break
    for(const sign of [-1,1]){
      d.rod(p(i+.5,.14),p(i+.5+sign*.384,.533),.021,brass,'metal',4)
      d.rod(p(i+.5+sign*.384,.533),p(i+.5,.897),.021,brass,'metal',4)
    }
  }
}

// The lower flight occupies less than half the pavement. A booth built
// into the tall end and a pair of enamel route plates make the entry
// readable from either approach without a floating marker.
// Pressed copper panels conceal the little parcels office below the
// stairs. The posters step down with the headroom. Keep the rail end
// nearest the entrance open to the pavement on both sides.
function undercroft(d,index) {
  const tone=index?red:pine
  for(const facing of [-1,1]){
    const distance=facing>0?.006:.003
    d.at(first+facing*(half+distance),0,0,HALF*facing,()=>{
      const direction=facing>0?-1:1
      const frame=(x,z,span,y,h,c=brass)=>d.block(x,y,z,span,h,.037,c,'metal')
      for(let i=0;i<6;i++){
        const x=direction*(-1.988+i*1.668)
        const height=[5.412,4.39,3.306,2.81,2.491,1.203][i]
        const top=height-.08
        d.panel(x,.163,.001,1.663,height-.164,tone)
        for(const s of [-1,1]){
          const u=x+s*.803
          frame(u,.028,.074,.132,top-.017,gunmetal)
          frame(u,.037,.017,.21,top-.136,brass)
          frame(u,.042,.089,.17,.384,edge)
        }
        frame(x,.043,1.6,.534,.071,brass)
        frame(x,.042,1.622,top,.069,edge)
        if(i<4){
          const id=(facing<0?(index?3:1):(index?5:0))+i
          const h=1.719,w=1.25
          d.panel(x,.612,.018,1.501,2.081,black)
          for(const s of [-1,1]){
            frame(x+s*.671,.045,.034,.708,1.892)
            frame(x,.046,w+.113,.739+(s+1)*.914,.032)
          }
          if(d.materials.advert){
            affiche(d,id%8,x,.801,.053,w,h,0xc7baa9)
          }else{
            d.panel(x,.761,.056,w,h,pine)
            badge(d,x,1.662,.061,.361)
          }
          frame(x,.066,1.392,2.606,.061,gunmetal)
          frame(x,.064,1.012,2.573,.021,pale)
        } else {
          const ht=top-.719
          d.panel(x,.646,.021,1.45,ht,black)
          for(let n=0;n<8;n++){
            const y=.667+n*ht/8
            d.panel(x,y,.027,1.361,.036,edge)
          }
        }
        if(i<3){
          const h=top-2.921
          d.panel(x,2.757,.022,1.463,h,midnight)
          if(h>.59){
            d.panel(x,2.796,.026,1.312,h-.093,0xaf5f30,'lamp')
            for(let a=-2;a<=2;a++)d.panel(x+a*.248,2.75,.034,.031,h,gunmetal)
            for(const n of [.251,.793])d.panel(x,2.747+h*n,.046,1.348,.038,iron)
          }
        }
      }
      d.panel(0,.203,.043,5.743,.057,slate)
    })
  }
  // A boxed column and an inclined knee take the return landing above
  // the curb lane. Both run past the sill into the full depth of the wall.
  for(const z of [turn+.243,low-.217]){
    d.block(first+half-.073,.137,z,.228,6.21,.296,gunmetal,'stone',.049)
    d.rod([first+half-.063,4.562,z],[second+half-.119,6.286,z],.162,gunmetal,'metal',4)
    d.rod([first+half-.063,5.336,z],[second+half-.112,6.286,z],.088,brass,'metal',4)
    d.block(second,6.089,z,2*half+.239,.183,.367,iron)
  }
}

function entrance(ctx,d,index,office) {
  const color=index===0?pine:red
  const x=first
  const ym=middle
  const start=first-half, to=second+half
  d.block((start+to)/2,ym-.318,(turn+low)*.5,to-start,.318,low-turn,gunmetal)
  turnLamps(ctx,d)
  rail(d,[start,ym,low],[start,ym,turn])
  rail(d,[start,ym,turn],[to,ym,turn],{omitFirst:true,omitLast:true})
  rail(d,[to,ym,turn],[to,ym,low])
  // The lower stair points straight at this rail. Follow a right arrow,
  // then turn back above the pavement for the second flight.
  d.at(first+.081,ym+.485,turn+.083,0,()=>{
    d.block(0,0,0,1.417,.329,.048,brass,'metal',.019)
    d.panel(0,.016,.027,1.39,.298,color)
    for(const y of [.038,.281])d.panel(0,y,.031,1.311,.008,rim,'metal')
    stencil(d,'TO TRAINS',-.123,.045,.032,1.035,.235,ivory)
    d.panel(.461,.148,.039,.138,.034,ivory,'lamp')
    d.face([[.513,.096,.032],[.621,.165,.032],[.513,.232,.032]],ivory,'lamp')
    for(const u of [-.67,.67])d.rod([u,.167,.024],[u,.167,.046],.012,rim,'metal',6,.01,true)
  })
  ticketOffice(ctx,d,index,office)
  d.at(x-half,0,(turn+low)*.5,-HALF,()=>{
    d.panel(0,.224,.011,1.673,3.701,color)
    d.block(0,1.114,.045,1.592,1.557,.071,midnight)
    for(const c of [-1,1])d.panel(0,1.844+c*.596,.118,1.291,.018,brassRail,'metal')
    stencil(d,index+2,0,1.674,.101,1.488,.311)
    stencil(d,9,0,1.367,.102,1.257,.214,pale)
    badge(d,0,2.214,.106,.399)
  })
  // Gate in front of the stairs. Posts terminate outside the climbing
  // lane clear of the head of the returning flight.
  for(const s of [-1,1]){
    const u=x+(half-.065)*s
    d.block(u,.119,high+.084,.176,3.349,.227,iron)
    d.block(u,.118,high+.084,.241,.695,.31,slate)
    d.block(u,.787,high+.085,.281,.117,.343,brass,'metal')
    d.column(u,2.282,high+.085,.139,.563,0xffc578,'lamp',.158,8)
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3
      d.rod([u+.134*cos(a),2.291,high+.085+.134*sin(a)],
            [u+.153*cos(a),2.846,high+.085+.153*sin(a)],.012,iron,'metal',4)
    }
    for(const h of [2.192,2.816])d.column(u,h,high+.086,.157,.108,brass,'metal',.177,8)
    d.block(u,2.845,high+.081,.267,.19,.382,gunmetal,'metal',.048)
  }
  d.block(first,3.034,high+.083,1.911,.691,.258,color,'stone',.072)
  for(const h of [3.087,3.637])d.panel(first,h,high+.217,1.798,.026,rim,'metal')
  stencil(d,'THE LARK',first,3.222,high+.221,1.813,.377)
  badge(d,first,3.938,high+.252,.563,true)
  gate(ctx,d,index,office)
  const n=stops[index].z
  ctx.glow(first,2.59,n+high+.321,0xffab54,2.12,.39)
  ctx.lights.push({x:first,y:2.47,z:n+high+.51,radius:index?3.92:5.71,color:0xffb362,strength:index ? .783 : 1.771})
}

function platforms(d,index) {
  const tone=index?red:pine
  const width=lip-side,center=(lip+side)/2
  // The rolled edge wraps the platform rather than sharing its outside
  // plane. Inset the concrete bed, and wrap the tie straps over the rim.
  d.block(center-.078,P-.438,0,width-.156,.438,2*end,slate)
  for(let i=-4;i<4;i++) {
    const a=i*end*.25,b=a+end*.25,y=P+.003
    trim(d,[[side,y,a],[side,y,b],[lip-.247,y,b],[lip-.247,y,a]],5)
  }
  d.block(second,P-.471,(high+end)/2,half*2,.471,end-high,gunmetal)
  const outer=first-half+.0795, joint=second-half
  d.block((outer+joint)*.5,P-.339,(high+end)/2,joint-outer,.339,end-high,iron)
  // Recess the fascia only along the stair opening, clear of the top
  // tread and the return landing. Their walking surface stays at P.
  d.block(side-.116,P-.314,(high-end)/2,.292,.292,end+high,slate)
  d.block(lip-.116,P-.241,0,.232,.254,2*end+.052,rim,'metal')
  d.block(lip-.397,P,0,.053,.009,2*end,ivory,'shade')
  d.block(lip-.532,P,0,.03,.009,2*end,brass)
  for(let i=-22;i<=22;i++){
    const z=i*.491
    d.block(center,P+.001,z,width-.474,.007,.021,iron)
    if(i%2===0)d.block(lip-.22,P+.012,z,.294,.009,.191,black)
  }
  for(const x of [side+.471,side+.508])d.block(x,P+.013,0,.017,.006,2*end,brass,'metal')
  for(const s of [-1,1]){
    const u=s>0?first-half+.082:side
    rail(d,[u,P,end*s],[lip,P,end*s])
  }
  // A guarded return over the foot of the stair. Headroom stays clear.
  rail(d,[first-half+.082,P,high],[first-half+.082,P,end],{omitLast:true})
  rail(d,[first-half+.082,P,high],[second-half,P,high],{omitFirst:true})
  rail(d,[side,P,-end],[side,P,high],{long:true,omitFirst:true})
  for(const seam of [-8.68,-2.34,2.34,8.68]) {
    for(const s of [-1,1])d.block(lip-.753,P+.015,seam+s*.744,.789,.007,.053,rim,'metal')
    const x=lip-.827
    d.face([[x-.126,P+.022,seam-.174],[x-.126,P+.022,seam+.174],[x+.169,P+.022,seam]],ivory,'shade')
  }
  for(let i=-2;i<=2;i++){
    const z=i*4.283
    for(const h of [P-.22,P-.079])d.block(center+.023,h,z,width+.094,.049,.263,brass,'metal')
    d.block(center,12.297,z,width+.066,.313,.211,gunmetal)
    d.rod([side,12.381,z],[lip+.193,11.155,z],.164,slate,'metal',4)
    if(!i)continue
    d.block(side-.076,P+1.241,z,.084,.731,2.378,tone)
    for(const sign of [-1,1]){
      d.block(side-.074,P+.928,z+sign*.89,.056,.417,.066,gunmetal)
      d.block(side-.074,P+1.209,z+sign*.89,.091,.049,.102,brass,'metal')
      d.block(side-.074,P+1.587+sign*.323,z,.092,.026,2.293,brass,'metal')
      d.block(side-.074,P+1.258,z+sign*1.137,.092,.653,.031,brass,'metal')
    }
    for(const sign of [-1,1])d.at(side-.075,P+1.324,z,HALF*sign,()=>{
      stencil(d,index+2,0,.066,.061,2.286,.404)
    })
  }
}

function roof(ctx,d,index){
  const tone=index?red:pine
  const top=16.218
  // Double return in the standing seam roof with a clerestory over each bay.
  const front=lip+.021,back=second-half-.107
  const shape=[[back,16.38],[back+.307,16.585],[back+1.104,16.712],
    [back+1.131,16.962],[(back+front)*.5,17.239],[front-.407,16.678],[front,16.466]]
  let m=shape[0]
  for(const n of shape.slice(1)){
    const [a,y]=m,[b,h]=n,w=end+.223
    const points=[[a,y,-w],[a,y,w],[b,h,w],[b,h,-w]]
    d.face(points,slate)
    d.face([...points].reverse(),m===shape[2]?pale:iron,m===shape[2]?'lamp':'stone')
    m=n
  }
  for(const u of [front,back]){
    d.block(u,top-.092,0,.173,.396,2*end+.493,tone)
    d.block(u,top-.008,0,.198,.057,2*end+.527,brassRail,'metal')
    d.block(u,top+.246,0,.266,.109,2*end+.656,edge,'metal')
  }
  // Open ribs and a scalloped bracket around each lit post.
  for(let i=-3;i<=3;i++){
    const z=i*3.682
    // At the last rib the post bears on the outside of the return.
    // This keeps the entire cross-passage open on the way off the stairs.
    const x=i===3?geometry.endPost:geometry.postX
    const ht=top-P+.041
    d.column(x,P+.379,z,.08,ht-.379,gunmetal,'metal',.069,6)
    d.column(x,P,z,.137,.459,slate,'metal',.108,6)
    d.column(x,top-.488,z,.093,.518,brass,'metal',.162,6)
    d.column(x,top-1.391,z,.108,.632,0xffc173,'lamp',.101,6)
    d.block((front+back)*.5,top-.067,z,front-back,.147,.128,gunmetal)
    for(const s of [-1,1]){
      const open=i===1&&s>0
      if(i!==3||s>0)d.rod([x,top-(open?.381:.806),z],[x+(open?.388:1.121)*s,top,z],.077,edge,'metal',4)
      if(i*s!==3)d.rod([x,top-.599,z],[x,top,z+s*1.052],.053,brass,'metal',4)
    }
    for(let j=1;j<shape.length;j++){
      const a=shape[j-1],b=shape[j]
      d.rod([...a,z],[...b,z],.064,iron,'metal',4)
    }
    if(i===1)continue
    if(i%2!==0){
      d.block((front+back)*.5,top-.445,z,2.192,.45,.111,tone)
      for(const s of [-1,1])d.at((front+back)*.5,top-.224,z,s>0?0:Math.PI,()=>{
        stencil(d,'THE LARK',0,-.204,.068,1.867,.383,ivory)
      })
    }else{
      hanging(d,lip-1.163,15.765,z,.196)
      ctx.glow(lip-1.163,15.765,stops[index].z+z,0xffb95f,2.25,.431)
      ctx.lights.push({x:lip-1.163,y:15.63,z:stops[index].z+z,radius:4.97,color:0xffae5c,strength:.78})
    }
  }
}

export function platformsAndStairs(ctx) {
  registerInk(ctx)
  stops.forEach(({name,z},i)=>{
    const mechanisms=[]
    const office={lenses:[]}
    const d=new Draft(ctx.materials,'The Lark • '+name)
    d.at(0,0,z,0,()=>{
      staircase(ctx,d,false)
      staircase(ctx,d,true)
      entrance(ctx,d,i,office)
      undercroft(d,i)
      landingIron(ctx,d,i)
      platforms(d,i)
      roof(ctx,d,i)
      drawRegisters(d,i,mechanisms)
      if(!i)larkQuarter(ctx,d)
    })
    const far=new Map([...d.data].map(([key,b])=>[ctx.materials[key],b.i.length]))
    d.at(0,0,z,0,()=>{
      stairDetails(d,false)
      stairDetails(d,true)
      ticketDetails(d,i)
    })
    const group=d.finish(ctx.scene)
    windOffice(ctx,group,i,office)
    operateRegisters(ctx,group,i,mechanisms)
    let detailed=true
    ctx.reflectionLimits.push({mesh:group,range:78,x:-27,z})
    ctx.updates.push(()=>{
      const p=ctx.camera.position
      group.visible=Math.abs(p.x+28)<198&&Math.abs(p.z-z)<211
      const close=(p.x+31)**2+(p.y-6)**2+(p.z-z)**2<47**2
      if(detailed!==close) {
        detailed=close
        for(const m of group.children)m.geometry.setDrawRange(0,close?Infinity:far.get(m.material))
      }
    })
  })
}
