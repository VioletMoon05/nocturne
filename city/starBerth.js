import { HALF, TAU, sin, cos, tint } from './draft.js'
import { plaque } from './cellarPrint.js'

const sides=[-1,1],r=3.827
const ink=0x131929,dark=0x292136,wood=0x683427,mint=0x81ddd8,leaf=0x236059
const brass=0xf4af5d,copper=0xa7633f,ruby=0xc82a28,pearl=0xffdfaa

// The ship's eight-point star in relief. The compass on each pillar and
// the smaller plates along the handrail have the same three-piece casting.
function rose(d,x,y,z,w){
  const p=(a,h,t)=>[x+h*w*sin(a),y+h*w*cos(a),z+t*w]
  d.rod([x,y,z-w*.211],[x,y,z],w*1.19,copper,'brass',24,w*1.106,true)
  d.rod([x,y,z-.014*w],[x,y,z+.055*w],w*1.014,ink,'enamel',22,w*.972,true)
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    for(const s of sides)d.face([p(a,0,.432),p(a,i%2?.617:.931,.107),p(a+s*TAU/16,.319,.081)],
      s<0?0x9c462d:s===1&&i%2===1?pearl:brass,s===1?'milk':'brass')
  }
  d.button(x,y,z+w*.383,w*.129,pearl,'light')
}

function pendant(d,x,h){
  d.at(x,h,.001,0,()=>{
    for(const [y,a,b,w,id] of [
      [-.423,.039,.061,.191,ink],[-.386,.049,.194,.147,copper],
      [-.341,.017,.152,.159,brass],[.097,.027,.24,.267,brass],
      [.123,.054,.267,.219,copper],[.172,.079,.214,.106,leaf],
      [.249,.046,.127,.078,brass],[.289,.042,.081,.041,dark],
    ])d.column(0,y,0,b,a,id,id===leaf?'enamel':'brass',w,12)
    d.column(0,.325,0,.019,.293,copper,'brass',.023,7)
    d.ball(0,-.447,0,.053,.087,.052,brass,'brass',8)
    const p=(i,v)=>{
      const a=TAU*i/10,u=.144+.088*v
      return [sin(a)*u,-.329+.429*v,cos(a)*u]
    }
    for(let j=0;j<10;j++){
      const a=p(j,0),b=p(j+1,0),c=p(j+1,1),q=p(j,1)
      d.face([a,b,c,q],pearl,'globe',[[0,0],[1,0],[1,1],[0,1]])
      d.rod(a,q,.011,ink,'iron',5)
      const mid=[(q[0]+c[0])*.469,-.048,(q[2]+c[2])*.469]
      d.rod(mid,q,.006,copper,'brass',4)
      d.rod(mid,c,.006,copper,'brass',4)
      d.rod(q,[.078*sin(j*TAU/10),.262,.078*cos(j*TAU/10)],.009,brass,'brass',4)
    }
  })
}

function post(d,s){
  d.at(s*r,0,0,0,()=>{
    d.block(0,.241,-.043,.331,4.532,.274,ink,'iron',.048)
    for(const y of [.323,.552,1.079,1.199,2.361,2.471,3.039,3.721,4.229,4.587,4.736]){
      d.block(0,y,-.038,.391,.079,.314,copper,'brass',.031)
      d.block(0,y+.071,-.034,.379,.023,.307,brass,'brass',.033)
      for(const f of sides)d.button(f*.12,y+.04,.121,.019,ink,'iron',6)
    }
    for(const f of sides){
      d.block(f*.107,.414,.107,.027,4.196,.021,brass,'brass')
      d.block(f*.153,1.264,.077,.018,1.085,.047,leaf,'enamel')
    }
    d.block(0,1.313,.106,.147,1.011,.031,leaf,'enamel')
    for(let j=0;j<6;j++){
      const y=1.337+j*.156
      for(const f of sides)d.ridge([0,y,.128],[f*.083,y+.081,.139],.016,j%2?mint:brass,'brass')
    }
    rose(d,0,2.754,.154,.219)
    d.column(0,4.816,-.048,.121,.166,brass,'brass',.059,8)
    d.column(0,4.981,-.048,.055,.23,ink,'iron',.047,8)
    d.ball(0,5.212,-.051,.097,.094,.097,brass,'brass',10)
    // Tapered brackets tie the arch to the posts on both faces.
    for(const f of sides){
      const z=-.052+f*.137
      d.rod([0,2.844,z],[-.951*s,3.969,z],.037,copper,'brass',6)
      d.rod([0,3.28,z],[-.958*s,3.97,z],.028,brass,'brass',5)
      d.rod([0,3.749,z],[-.834*s,3.785,z],.034,brass,'brass',6)
      for(let j=0;j<3;j++){
        const x=-s*(.214+j*.109)
        d.rod([x,3.085+j*.129,z],[x,3.709,z],.018,ink,'iron',5)
      }
    }
    pendant(d,-.558*s,3.154)
    rose(d,0,.873,.131,.131)
  })
}

function ironwork(d){
  // Open elliptical truss. Keep the centre of the sight line clear above
  // the rail and let the liner's flags pass beneath the lower flange.
  const n=42
  const p=(i,h,z)=>{
    const a=(i/n-.5)*2.36
    return [r*sin(a)/sin(1.18),3.356+(cos(a)-cos(1.18))*1.593+h,z]
  }
  for(let i=0;i<n;i++){
    for(const [h,z,w,c] of [[0,-.04,.084,ink],[.089,.058,.043,copper],[.15,.064,.013,pearl],
      [.412,.03,.073,ink],[.492,.043,.043,copper],[.541,.039,.027,brass]]){
      d.rod(p(i,h,z),p(i+1,h,z),w,c,c===ink?'iron':c===pearl?'light':'brass',6)
    }
    d.rod(p(i,.133,.014),p(i+.5,.391,.027),.019,brass,'brass',5)
    d.rod(p(i+1,.133,.014),p(i+.5,.391,.027),.019,copper,'brass',5)
    if(i%2===0){
      const [x,y,z]=p(i,.255,.037)
      d.button(x,y,z,.036,i%6===2?mint:pearl,'milk',8)
    }
  }
  for(const s of sides){
    post(d,s)
    for(let k=0;k<4;k++){
      const x=s*(1.294+.081*k)
      d.block(x,3.561+.096*k,.027,.054,.57-.071*k,.186,k%2?copper:brass,'brass')
    }
    const x=s*1.162
    d.rod([x,3.637,.013],[x,4.581,.001],.026,copper,'brass',6)
  }
  d.block(0,3.497,.076,2.57,.561,.184,ink,'iron',.043)
  plaque(d,5,0,3.533,.175,2.447,.489)
  for(const h of [3.48,4.044])d.block(0,h,.062,2.637,.051,.259,brass,'brass')
}

// Braided grab line, canvas bindings and four faded red quarters wrap
// around a hollow cork ring. Keep the hardware behind the pedestrian edge.
function lifering(d,x){
  d.at(x,.756,-.032,0,()=>{
    const u=(i,k,g=0)=>{
      const t=i*TAU/48,a=k*TAU/10,r=.294+(.087+g)*cos(a)
      return [sin(t)*r,cos(t)*r,.161+(.073+g)*sin(a)]
    }
    for(let i=0;i<48;i++){
      for(let j=0;j<10;j++){
        const stripe=(i+2)%12<4
        const c=stripe?0xffdeaf:ruby
        d.face([u(i,j),u(i+1,j),u(i+1,j+1),u(i,j+1)],tint(c,.88+.131*sin(i*2.621)),stripe?'cloth':'enamel')
        if((i+2)%12===0||(i+2)%12===4)d.rod(u(i,j,.002),u(i,j+1,.002),.0045,wood,'cloth',4)
      }
      const p=i=>{
        const t=TAU*i/48,r=.384+.044*Math.abs(sin(2*t))
        return [r*sin(t),r*cos(t),.173+.029*sin(t*4)]
      }
      d.rod(p(i),p(i+1),.011,0xddbb8d,'cloth',6)
      if(i%12===0){
        d.rod(u(i,0),p(i),.025,wood,'oak',6)
        d.rod(u(i,3),u(i,1),.014,copper,'brass',6)
      }
    }
    for(const s of sides){
      d.block(.181*s,-.391,.082,.044,.791,.117,ink,'iron')
      d.block(s*.187,.321,.117,.062,.062,.207,copper,'brass')
      d.button(.177*s,.363,.218,.02,brass,'brass',6)
    }
  })
}

export function starBerth(ctx,d){
  d.at(211.971,0,57.511,-HALF,()=>{
    ironwork(d)
    lifering(d,2.26)
    // The solid handrail returns a warm reflection at hip height.
    d.block(0,1.151,.044,2*r,.031,.169,wood,'oak',.013)
    d.rod([-r,1.198,.042],[r,1.198,.042],.027,brass,'brass',10)
    for(let i=-4;i<=4;i++){
      const x=i*.839
      d.block(x,1.132,.043,.049,.061,.18,copper,'brass')
      d.button(x,1.162,.137,.014,brass,'brass',6)
    }
  })
  for(const s of sides){
    ctx.nav.air(211.975,1.101,57.511+s*r,.431,4.317,.44)
    ctx.glow(211.763,3.094,57.511+s*(r-.558),pearl,1.88,.337)
  }
  ctx.nav.air(211.969,2.612,57.511,.649,2.694,7.519)
}
