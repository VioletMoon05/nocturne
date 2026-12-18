import { Draft, TAU, HALF, sin, cos } from './draft.js'
import { lamp, diffuser } from './ornament.js'
import { label } from './finishes.js'
import { runner } from './livery.js'
import { comet } from './gardenSkySigns.js'
import { opalPolish } from './opalPolish.js'

const dark=0x0a1123, copper=0x87553e, gilt=0xebaa5d, ochre=0xbd7d44
const warm=0xf4ad57, buff=0xffd499, slate=0x273452, bronze=0x493038

function side(d,length,span,bridge=false) {
  const width=bridge?.144:.198
  d.block(0,.003,0,length,.071,width,dark,'metal')
  d.block(0,.076,0,length,.015,width+.008,copper,'metal')
  d.block(0,.13,0,length,.013,.042,gilt,'metal')
  d.block(0,.88,0,length,.023,.053,ochre,'metal')
  d.block(0,.923,0,length,.013,width+.007,warm,'lamp')
  d.block(0,.936,0,length,.064,width,dark,'marble')
  d.block(0,1,0,length,.018,width+.009,slate,'metal')
  for(let i=0;i<=span;i++) {
    const u=length*(i/span-.5)
    d.block(u,.068,0,.061,.87,.077,dark,'metal')
    d.block(u,.078,.039,.019,.862,.011,ochre,'metal')
    d.block(u,.863,0,.089,.073,.094,copper,'metal')
  }
}

function fans(d,length,span) {
  const pitch=length/(span*5)
  const w=pitch*.5
  for(let i=0;i<span*5;i++){
    const x=pitch*(i+.5)-length*.5
    if(i%5) {
      d.block(x-w,.082,0,.019,.855,.034,ochre,'metal')
      d.block(x-w,.089,.016,.009,.801,.011,gilt,'metal')
    }
    d.block(x,.088,0,.014,.591,.021,copper,'metal')
    // Two sets of pointed interlocking fans in beaten brass. A second
    // course just above the sill ties the tall ribs together.
    const band=(pts,t,z,c)=>{
      for(let j=1;j<pts.length;j++) {
        const [u,v]=pts[j-1],[a,b]=pts[j]
        const w=t/Math.hypot(a-u,b-v),dx=w*(b-v),dy=w*(u-a)
        d.face([[x+u+dx,v+dy,z],[x+a+dx,b+dy,z],
          [x+a-dx,b-dy,z],[x+u-dx,v-dy,z]],c,'metal')
      }
    }
    for(const s of [-1,1]){
      band([[0,.578],[s*w*.36,.699],[s*w*.73,.818],[s*w,.852]],.0097,.021,gilt)
      band([[0,.818],[s*w*.49,.751],[s*w*.88,.653],[s*w,.551]],.0085,.018,ochre)
      band([[0,.206],[s*w*.19,.251],[s*w,.251]],.008,.021,ochre)
      band([[0,.165],[s*w*.27,.232],[s*w,.232]],.005,.021,copper)
    }
    d.face([[x,.711,.026],[x-.025,.657,.026],[x,.57,.026],[x+.025,.657,.026]],ochre,'metal')
  }
}

function footlight(ctx,d,x,z,bright) {
  d.block(x,0,z,.224,.826,.224,dark,'marble',.04)
  d.block(x,.815,z,.241,.058,.241,bronze,'metal',.038)
  d.block(x,.876,z,.257,.011,.257,gilt,'metal',.046)
  d.block(x,.887,z,.291,.19,.291,slate,'marble',.054)
  d.column(x,1.072,z,.137,.064,copper,'metal',.093,8)
  diffuser(d,x,1.139,z,.076,.329,.112,8,buff)
  // Turned foot and rolled seams support each of the eight separate lights.
  for(const [h,r,t,col] of [[1.064,.154,.012,copper],[1.081,.14,.008,gilt],
    [1.127,.105,.016,bronze],[1.143,.089,.008,ochre],[1.453,.121,.012,bronze],
    [1.465,.135,.008,gilt],[1.473,.138,.015,dark],[1.488,.14,.008,copper],
    [1.496,.134,.007,ochre],[1.574,.046,.01,bronze],[1.584,.039,.009,gilt]])
    d.column(x,h,z,r,t,col,'metal',r,8)
  for(let k=0;k<8;k++){
    const a=k*TAU/8,pt=(r,h)=>[x+r*sin(a),h,z+r*cos(a)]
    d.rod(pt(.079,1.146),pt(.114,1.461),.0052,bronze,'metal',6)
    d.rod(pt(.082,1.146),pt(.118,1.461),.0016,ochre,'metal',4)
    d.chain([pt(.132,1.503),pt(.103,1.519),pt(.074,1.551),pt(.039,1.579)],.0038,copper,'metal',5)
    d.ball(...pt(.138,1.48),.0045,.005,.0045,gilt,'metal',6)
  }
  d.column(x,1.502,z,.13,.016,dark,'metal',.1,8)
  d.column(x,1.518,z,.1,.032,slate,'metal',.071,8)
  d.column(x,1.55,z,.071,.03,dark,'metal',.036,8)
  d.column(x,1.593,z,.029,.021,copper,'metal',.014,16)
  d.ball(x,1.621,z,.022,.024,.022,ochre,'metal',16)
  d.column(x,1.637,z,.014,.028,gilt,'metal',.002,12)
  const p=d.world(x,1.374,z)
  lamp(ctx,...p,0xffac51,1.377,.32,bright?3.08:0,bright?1.14:0)
  ctx.nav.wall(p[0],96,p[2],.293,1.629,.293,true)
}

function bridge(ctx,d) {
  const z=6.4
  d.block(72,-.475,z,22.924,.475,4.116,0x1d2d49,'marble')
  d.block(72,-.579,z,22.924,.108,4.227,bronze,'metal')
  d.block(72,-.609,z,22.927,.049,4.251,ochre,'metal')
  d.block(72,-.758,z,22.927,.149,4.096,dark,'stone')
  runner(d,72,.013,z,2.635,22.768,16,HALF)
  ctx.nav.air(72,91.514,z,22.98,6.17,4.31)
  for(const s of [-1,1]) {
    const v=z+s*1.881
    d.at(72,0,v,s>0?Math.PI:0,()=>side(d,22.86,8,true))
    ctx.nav.wall(72,96,v,22.86,1.029,.14)
    for(const x of [60.681,66.318,72,77.682,83.301]) {
      footlight(ctx,d,x,v,x===72 || x===83.301)
    }
    for(const k of [1.218,1.277,1.514])d.block(72,.014,z+s*k,22.851,.007,.026,k>1.25?copper:gilt,'metal')
    const pt=i=>[60.734+i*1.408,-.947-3.476*((i-8)/8)**2,v]
    for(let i=0;i<16;i++) {
      const a=pt(i),b=pt(i+1)
      d.rod(a,b,.159,slate,'metal',6)
      d.rod([a[0],a[1],v+s*.141],[b[0],b[1],v+s*.141],.044,ochre,'metal',4)
      d.rod([a[0],a[1],v],[a[0]+.704,-.653,v],.058,0x18213c,'stone',5)
      d.rod([b[0],b[1],v],[a[0]+.704,-.653,v],.058,0x18213c,'stone',5)
    }
  }
  for(let j=0;j<16;j++){
    const x=61.392+1.415*j
    d.at(x,.014,z,Math.PI*.25,()=>{
      d.block(0,0,0,.209,.004,.209,copper,'metal')
      d.block(0,.004,0,.164,.004,.164,0x531936,'velvet')
    })
    for(const s of [-1,1]) {
      d.at(x,.015,z+s*1.257,Math.PI*.25,()=>{
        d.block(0,0,0,.119,.005,.119,copper,'metal')
      })
    }
  }
  // Polished enamel sign on the Meridian side of the crossing.
  d.at(61.643,0,z,-HALF,()=>{
    for(const s of [-1,1]){
      d.block(1.869*s,0,0,.197,3.328,.19,dark,'metal',.036)
      for(const a of [-1,1])d.block(1.869*s+a*.061,1.039,.094,.017,2.3,.021,ochre,'metal')
      for(const y of [1.092,1.211,2.89,3.131])d.block(1.869*s,y,0,.235,.043,.229,copper,'metal',.041)
      for(const q of [.63,.716,.812]){
        const p=[]
        for(let j=0;j<=12;j++)p.push([s*(1.879-q+q*cos(HALF*j/12)),3.319-q+q*sin(HALF*j/12),0])
        d.chain(p,.016,q===.716?ochre:copper,'metal',5)
      }
      const p=d.world(s*1.869,0,0)
      ctx.nav.wall(...p,.212,3.618,.231)
    }
    d.block(0,3.226,0,4.03,.619,.291,dark,'marble',.056)
    d.block(0,3.221,0,4.106,.023,.318,ochre,'metal',.061)
    d.block(0,3.842,0,4.106,.023,.318,gilt,'metal',.061)
    d.block(0,3.868,0,3.776,.07,.255,bronze,'metal',.041)
    d.block(0,3.938,0,3.133,.067,.273,dark,'metal',.052)
    label(d,'OBSERVATORY',0,3.24,.15,3.899,.586,buff)
    if(!ctx.art)d.at(0,0,0,Math.PI,()=>label(d,'NOCTURNE',0,3.24,.15,3.091,.586,buff))
    ctx.nav.wall(61.643,99.22,z,.32,.791,4.1)
    lamp(ctx,...d.world(0,3.22,.311),0xffb56a,3.719,.09,3.514,.31)
    if(ctx.art)comet(ctx,d)
  })
}

export function promenade(ctx) {
  const shell=new Draft(opalPolish(ctx),'The Observatory • bronze promenade')
  const d=new Draft(opalPolish(ctx,'crest'),'The Observatory • gilded fans')
  shell.at(0,96,0,0,()=>{
    shell.block(96,-.913,0,26.134,.798,26.134,dark,'stone',.537)
    shell.block(96,-.144,0,26.268,.066,26.268,copper,'metal',.541)
    shell.block(96,-.088,0,26.069,.089,26.069,0x172741,'marble',.531)
    shell.block(96,-.447,0,26.561,.044,26.561,0xffbf6a,'lamp',.567)
    shell.block(96,-.393,0,26.584,.171,26.584,slate,'metal',.572)
    ctx.nav.air(96,95,0,26.59,2.08,26.59)
    for(const [x,z,a,len,n] of [
      [96,-12.634,0,25.268,10],[96,12.634,Math.PI,25.268,10],[108.634,0,-HALF,25.264,10],
      [83.366,-4.061,HALF,17.142,7],[83.366,10.461,HALF,4.342,2]
    ]){
      const turned=sin(a)
      shell.at(x,0,z,a,()=>side(shell,len,n))
      d.at(x,96,z,a,()=>fans(d,len,n))
      ctx.nav.wall(x,96,z,Math.abs(turned)>.5?.199:len,1.021,Math.abs(turned)>.5?len:.199)
    }
    for(const x of [83.366,95.981,108.634])for(const z of [-12.634,12.634]){
      if(x===83.366 && z<0) continue
      footlight(ctx,shell,x,z,true)
    }
    bridge(ctx,shell)
    for(const s of [-1,1])d.at(72,96,6.4+1.881*s,s>0?Math.PI:0,()=>fans(d,22.86,8))
  })
  const broad=shell.finish(ctx.scene)
  const close=d.finish(ctx.scene)
  ctx.updates.push(()=>{
    const eye=ctx.camera.position
    const x=Math.max(0,Math.abs(eye.x-84.31)-24.33),z=Math.max(0,Math.abs(eye.z)-12.69)
    const dist=x*x+z*z+(eye.y-96)**2
    broad.visible=dist<161**2
    close.visible=dist<38**2
  })
  return [broad,close]
}
