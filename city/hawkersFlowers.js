import { TAU, sin, cos, tint, random } from './draft.js'
import { patch } from './pigment.js'
import { lamp } from './ornament.js'
import { plate } from './hawkersPrint.js'

const iron=0x142236,jade=0x123737,brass=0xb3794c,ochre=0xe5ae72
const bottle=0x255754,ink=0x15162b,linen=0xecc090

// One folded leaf and its narrow, light-catching central rib.
function leaf(d,x,y,z,a,len,rise,width,color) {
  const c=cos(a),s=sin(a)
  const pt=(t,h,w=0)=>[x+len*t*c+w*s*width,y+rise*t+h*width,z+len*t*s-w*c*width]
  const stem=pt(0,0),tip=pt(1,0),ridge=pt(.46,.93)
  for(const t of [-1,1]){
    const edge=pt(.447,.577,t),base=tint(color,t<0?.747:.32),light=tint(color,1.16)
    patch(d,[stem,edge,ridge],[tint(color,.12),base,light],'shade')
    patch(d,[edge,tip,ridge],[base,tint(color,.793),light],'shade')
  }
}

// Tilt each rosette independently, then curl the inner petals towards
// the bud. A skewed five-petal corolla gives the violets a lower lip.
function blossom(d,x,y,z,r,a,tilt,col,rand,violet=false){
  const c=cos(a),s=sin(a),m=cos(tilt),n=sin(tilt)
  const pt=(q,h,v)=>{
    const u=r*v*cos(q),w=r*v*sin(q),l=r*h
    return [x+c*(u*m+l*n)-s*w,y+l*m-u*n,z+s*(u*m+l*n)+c*w]
  }
  const low=tint(col,.141),lit=tint(col,.95),pollen=violet?0xf9ae51:0xffaf69
  const count=violet?5:7
  for(let j=0;j<(violet?1:2);j++){
    const inset=j?.623:1
    for(let i=0;i<count;i++){
      const angle=TAU*i/count+.517*j+.13*rand(),delta=2.43/count
      const high=.132+.212*rand()+.375*j,outer=inset*(.926+.103*rand())
      const shade=.62+.19*cos(angle)+.29*rand(),tip=tint(col,shade),outerRim=tint(col,shade*1.23)
      const base=pt(angle,-.36+.488*j,.11),left=pt(angle-delta,high,outer*.81)
      const edge=pt(angle,high+.028,outer),right=pt(angle+delta,high+.023,outer*.824)
      const centre=pt(angle,high-.275,.60*inset)
      patch(d,[base,left,centre],[low,tip,tint(col,.293)],'shade')
      patch(d,[left,edge,right,centre],[tip,outerRim,lit,tint(col,.298)],'shade')
      patch(d,[centre,right,base],[tint(col,.4),tip,low],'shade')
    }
  }
  const y0=violet?.08:.424
  for(let i=0;i<5;i++){
    const a=i*TAU/5,b=a+TAU/5
    patch(d,[pt(a,y0,.24),pt(b,y0,.24),pt(a,y0+.112,0)],
      [tint(pollen,.356),tint(pollen,.49),pollen],'shade')
  }
}

function bouquet(d,f,rand,x,z,lift,r,h,col,violet=false) {
  const metal=0x52616f,water=0x0e2334
  d.column(x,lift,z,r*.67,h,metal,'metal',r,12)
  d.column(x,lift+h-.019,z,r*1.089,.022,brass,'metal',r*1.089,12)
  d.disc(x,lift+h+.006,z,r,r,water,'metal',12)
  f.column(x,lift+.021,z,r*.717,.012,iron,'metal',r*.726,12)
  f.column(x,lift+h-.034,z,r*.974,.006,0x9d7656,'metal',r*.979,12,0,false)
  const bail=Array.from({length:10},(_,i)=>{
    const a=i*Math.PI/9
    return [x+r*cos(a),lift+h-.037-r*.644*sin(a),z+r*sin(a)]
  })
  f.chain(bail,.0037,brass,'metal',4)
  const n=violet?17:9,base=lift+h
  for(let j=0;j<11;j++){
    const a=j*2.3994
    const len=.117+.103*rand()
    const tip=.067+.124*rand()
    leaf(d,x+.07*cos(a),base,z+.07*sin(a),a,len,tip,.037,rand()<.44?0x407b5c:0x235849)
  }
  for(let i=0;i<n;i++){
    const a=i*2.39996+.191*rand(),c=cos(a),s=sin(a)
    const k=Math.sqrt((i+.077)/n),lean=r*k*(violet?1.31:1.019)
    const H=(violet?.528:.346)-.167*k+.061*rand()
    const u=x+c*lean,v=z+s*lean
    const bottom=[x+c*.15*lean,base,z+s*.15*lean]
    f.rod(bottom,[u,base+H,v],.0033,0x305336,'metal',4,.002)
    const turn=a+.27*rand()
    leaf(f,x+c*lean*.58,base+H*.53,z+s*lean*.58,turn,.051+.067*rand(),.11,.021,0x437763)
    const size=(violet?.033:.064)*(.86+.226*rand())
    const color=tint(col,.67+rand()*.42)
    blossom(f,u,base+H,v,size,a,.172+k*.954,color,rand,violet)
    // The low, distant mass sits behind the tips of the close petals.
    d.ball(u,base+H-size*.41,v,size*.716,size*.396,size*.694,tint(color,.37),'shade',5)
    if(violet&&i%2===0){
      for(let j=0;j<2;j++){
        const tilt=turn+j*2.46
        const x0=u-.018*c+.03*cos(tilt),z0=v-.018*s+.03*sin(tilt)
        blossom(f,x0,base+H-.056-j*.052,z0,size*.849,tilt,.971,color,rand,true)
      }
    }
  }
}

function hangingLamp(ctx,d,f){
  const x=-.615,z=-.25
  d.column(x,.349,z,.019,1.655,iron,'metal',.014,8)
  const hoop=Array.from({length:20},(_,i)=>[x+.277-.277*cos(i*Math.PI/19),2+.239*sin(i*Math.PI/19),z])
  d.chain(hoop,.014,bottle,'metal',6)
  const curl=Array.from({length:16},(_,i)=>{
    const a=i*.476,r=.143-.0076*i
    return [x+.148-r*cos(a),1.904+r*sin(a),z]
  })
  f.chain(curl,.01,brass,'metal',5)
  d.column(x,1.723,z,.027,.069,brass,'metal',.032,8)
  d.column(x,1.978,z,.023,.031,brass,'metal',.023,8)
  d.at(x+.554,0,z,0,()=>{
    d.column(0,1.964,0,.036,.064,brass,'metal',.025,8)
    d.column(0,1.864,0,.145,.104,jade,'metal',.036,8)
    d.column(0,1.851,0,.146,.016,brass,'metal',.145,8)
    d.column(0,1.679,0,.062,.173,0xffdd9e,'shade',.119,8)
    for(let k=0;k<8;k++) {
      const a=TAU*k/8
      d.rod([.063*cos(a),1.671,.063*sin(a)],[.121*cos(a),1.856,.121*sin(a)],.005,brass,'metal',4)
    }
    d.column(0,1.651,0,.047,.029,iron,'metal',.069,8)
    d.ball(0,1.639,0,.023,.033,.023,brass,'metal',6)
    lamp(ctx,...d.world(0,1.781,.026),0xffbd75,1.119,.342,2.689,1.13,'sconce')
  })
}

export function flowerBarrow({ctx,main:d,close:f,wheels,wall,shadow}) {
  const rand=random(299542)
  shadow(.034,0,1.385,.516)
  d.block(.077,.345,0,1.421,.08,.498,iron,'metal',.027)
  d.block(.077,.424,0,1.417,.294,.516,jade,'metal',.035)
  d.block(.077,.717,0,1.464,.04,.546,brass,'metal',.016)
  d.block(.077,.754,0,1.451,.028,.53,bottle,'metal',.014)
  for(const s of [-1,1]){
    d.at(.071,0,0,s<0?Math.PI:0,()=>{
      d.panel(-.179*s,.456,.264,.878,.24,0xffebcb,'lettering',plate('florist'))
      d.panel(0,.436,.26,1.317,.007,ochre,'metal')
      d.panel(0,.706,.26,1.317,.007,ochre,'metal')
    })
    const z=.204*s
    d.rod([-.565,.008,z],[-.42,.434,z],.019,bottle,'metal',6,.026)
    d.rod([-.531,.112,z],[-.145,.364,z],.012,iron,'metal',5)
    d.column(-.565,0,z,.031,.031,brass,'metal',.024,7)
    d.rod([-.47,.382,z],[-1.143,.768,z],.021,bottle,'metal',7,.019)
    d.rod([-1.019,.696,z],[-1.158,.776,z],.022,0x693336,'metal',8,.026,true)
    d.rod([-.587,.457,z],[-.587,.723,z],.012,brass,'metal',6)
    shadow(-.565,z,.114,.061)
  }
  wheels(.508,.352,.322,0x264847)
  hangingLamp(ctx,d,f)
  for(const [x,z,h,col,violet] of [
    [-.421,-.123,.226,0x8871ce,true],[-.063,-.122,.296,0xff96a1],
    [.298,-.139,.31,0xffdfa0],[.636,-.128,.226,0xba193e],
    [-.506,.158,.177,0xfec283],[-.221,.137,.152,0xe9284c],
    [.085,.149,.211,0xd6577d],[.391,.144,.146,0x826dd5,true],[.666,.156,.166,0xffac8e]
  ])bouquet(d,f,rand,x,z,.78,z>0?.118:.125,h,col,violet)
  for(const [x,key] of [[-.326,'roses'],[.421,'violets']]) {
    f.at(x,0,.297,-.096,()=>{
      f.rod([0,.753,-.042],[0,1.113,0],.005,ochre,'metal',5)
      f.block(0,1.073,0,.151,.102,.013,0x593a39,'metal')
      f.panel(0,1.076,.008,.146,.096,linen,'lettering',plate(key))
      f.ball(0,1.165,.009,.006,.006,.006,brass,'metal',6)
    })
  }
  for(const side of [-1,1]){
    const x=side<0?-.592:.751
    const vine=Array.from({length:9},(_,j)=>[x+side*.042*sin(.56*j),.962-.053*j,.294-.133*Math.exp(-.64*j)])
    f.chain(vine,.0034,0x324e40,'metal',4)
    for(let j=0;j<9;j++)leaf(f,...vine[j],j%2===0?2.783:.392,.068,-.061,.031,0x459164)
  }
  wall(.071,0,0,1.51,1.44,.727)
  wall(-.883,0,0,.568,.802,.49)
  wall(-.612,1.445,-.244,.07,.794,.07)
  wall(-.061,1.607,-.25,.288,.431,.288,true)
  wall(-.336,1.998,-.25,.586,.243,.061)
}
