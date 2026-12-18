import { TAU, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'

function bloom(d,id){
  d.ball(0,.002,0,.019,.025,.018,0x6f1124,'velvet',6)
  const rim=[0xf0926f,0xe76071,0xd1594f,0xef7751,0xce5260][id]
  for(let i=0;i<11;i++){
    const theta=i*2.399+id
    const radius=.007+.0031*i, tip=.044-.0024*i
    const bright=.51+.45*cos(theta+.617)
    const p=(j,v)=>{
      const a=theta+(j-2)*(.62-.191*v)
      const u=1-Math.abs(j-2)*.5
      const r=.005+v*(radius-.004)+u*.006*sin(v*2.74)
      const y=-.017+v*(tip+.009+.009*u)+.004*sin(a+.72)*v
      return [r*cos(a),y-.286*r*sin(a),r*sin(a)]
    }
    for(let j=0;j<4;j++){
      const a=p(j,0),b=p(j+1,0),c=p(j+1,.747),e=p(j,.747)
      const m=p(j,1),n=p(j+1,1)
      const fade=tint(0x971a38,.41+.29*bright)
      patch(d,[a,b,c,e],[0x350b16,0x5b1528,fade,0xb92837])
      patch(d,[e,c,n,m],[fade,0x72122f,tint(rim,.48+.576*bright),tint(rim,.71)])
    }
  }
}

function leaf(d,point,theta){
  const [x,y,z]=point
  const p=(t,w)=>{
    const k=.076*t,r=.019*sin(Math.PI*t)*w
    return [x+k*cos(theta)-r*sin(theta),y+.024*sin(3.18*t)-.017*t-.008*Math.abs(w),z+k*sin(theta)+r*cos(theta)]
  }
  for(const s of [-1,1])for(let j=0;j<5;j++){
    const a=j/5,b=(j+1)/5,teal=s>0?0x357064:0x245145
    if(!j)patch(d,[point,p(b,s),p(b,0)],[0x0a231c,teal,0x597d4f])
    else if(j===4)patch(d,[p(a,0),p(a,s),p(1,0)],[0x517553,teal,0x386952])
    else patch(d,[p(a,0),p(a,s),p(b,s),p(b,0)],[0x284338,teal,0x0c2f2e,0x557652])
  }
}

// Garnet buds, folded petals and stems in scalloped bronze bud vases.
export function posy(d,x,z,turn,y=1.102){
  d.at(x,y,z,turn,()=>{
    d.disc(0,0,0,.068,.056,0x261622,'shadow',16)
    for(const [y,r,h,t,c] of [[0,.053,.017,.042,0xbc774e],[.017,.033,.081,.058,0x214349],[.098,.058,.047,.028,0x305458],[.145,.028,.024,.032,0xd49858]]){
      d.column(0,y,0,r,h,c,'metal',t,16)
    }
    for(let i=0;i<8;i++){
      const a=i*TAU/8
      const p=(r,h)=>[r*cos(a),h,r*sin(a)]
      d.chain([p(.034,.017),p(.059,.098),p(.029,.145)],.0016,0xe8a45a,'metal',4)
    }
    for(let i=0;i<5;i++){
      const a=i*2.399, h=.371-.024*i,r=.024+.021*i
      const x=r*cos(a),z=r*sin(a)
      const joint=[x*.434,.191+.014*(4-i),z*.434]
      d.rod([0,.146,0],joint,.002,0x385c39,'paint',5)
      d.rod(joint,[x,h,z],.002,0x385c39,'paint',5)
      leaf(d,joint,a+.68)
      d.at(x,h,z,a,()=>bloom(d,i))
    }
  })
}
