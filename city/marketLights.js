import { TAU, cos, sin, random, tint } from './draft.js'
import { patch } from './pigment.js'
import { bend } from './crownWire.js'
import { marine, pair, straw, bronze, honey, ink } from './marketGlass.js'

// The window has its own physical recess. The opal panes are behind the
// vine, with the metal screen and the plate glass toward the street.
function opal(d,c,x,offset){
  const colour=(u,v)=>{
    const k=1.312/(1+2.618*((u-offset)**2+.78*(v-3.227)**2))
    return tint(c,.127+.042*sin(u*6.226)+k)
  }
  for(let j=-8;j<8;j++){
    const l=j*.244,r=l+.244
    const a=-.26+.012*(j%2),b=-.26+.012*((j+1)%2)
    for(let h=0;h<9;h++){
      const y=.647+h*.409,v=y+.409
      patch(d,[[x+l,y,a],[x+r,y,b],[x+r,v,b],[x+l,v,a]],
        [colour(l,y),colour(r,y),colour(r,v),colour(l,v)],'shade')
    }
  }
  const X=x+offset
  d.rod([X,3.484,-.161],[X,4.382,-.161],.012,bronze,'hammered',6)
  d.column(X,3.287,-.16,.167,.201,marine,'hammered',.106,16)
  d.ball(X,3.278,-.162,.153,.16,.12,tint(honey,1.394),'diffuser',12)
  d.column(X,3.292,-.16,.181,.028,straw,'hammered',.181,16)
  for(const j of pair){
    const h=x+j*.926
    d.block(h,1.204,-.141,.044,3.179,.107,marine,'hammered',.019)
    d.panel(h,1.316,-.082,.019,2.932,straw,'hammered')
    for(let i=0;i<4;i++) {
      const y=2.038+i*.421
      const w=.138-i*.009
      const a=[h-w,y,-.051],b=[h,y+.189,-.02],v=[h+w,y,-.051],p=[h,y-.164,-.02]
      patch(d,[a,b,v,p],[0x544e3d,0x568376,marine,0x35504d],'cloisons')
      d.chain([a,b,v,p,a],.009,bronze,'hammered',4)
    }
  }
  d.panel(x,.823,.139,3.794,3.501,0x617178,'crystal')
}

// Each of the sprays grows from one bronze stem, then bends into
// glass leaves which alternate in front of and behind the branch.
function sprig(d,p,seed){
  const r=random(seed)
  const points=Array.from({length:17},(_,j)=>p(j/16))
  bend(d,points,.017,0x73573c,'hammered',6)
  for(let j=2;j<16;j+=2){
    const u=j/16,[x,y,z]=p(u),[m,n]=p(u+.016)
    const t=Math.atan2(n-y,m-x)
    for(const s of pair){
      const a=t+s*(.445+r()*.683)
      const length=.127+.244*r(),width=.039+.036*r()
      const fig=(k,h)=>{
        const b=k*length,c=Math.sin(Math.PI*k)
        return [x+cos(a)*b-sin(a)*(h*width+.011)*c,y+sin(a)*b+cos(a)*(h*width+.011)*c-.056*k*k,
          z+.017*c+.028*h*c+.017*s*k]
      }
      const c=s===-1?0x1c423f:0x274d44
      for(const h of pair)for(let q=0;q<4;q++){
        const b=q/4,v=b+.25,A=fig(b,0),B=fig(v,0),C=fig(v,h),D=fig(b,h)
        patch(d,q===0?[A,B,C]:q===3?[A,B,D]:[A,B,C,D],
          [c,tint(c,1.559),h===1?0x446354:0x243531,tint(c,.464)],'cloisons')
      }
      d.rod(fig(0,0),fig(.762,0),.007,0x9b754a,'hammered',4,.003)
    }
    if(j%4===2){
      const radius=.067+.097*r()
      for(let k=0;k<8;k++){
        const a=k*TAU/8+u*1.327
        const petal=(v,h)=>[x+radius*(v*cos(a)-h*sin(a)),y+radius*(v*sin(a)+h*cos(a)),z+.037*v+.077]
        patch(d,[petal(.013,0),petal(.739,.303),petal(1,0),petal(.733,-.298)],
          [0x7a3332,honey,0xebab77,0xb56751],'cloisons')
      }
      d.ball(x,y,z+.089,.044,.043,.031,honey,'diffuser',7)
    }
  }
}

export function greenhouse(d,distant=false){
  const colours=[0xe98b54,0xd58b62,null,0xe9a85d,0xe47a51]
  for(const j of [-2,-1,1,2]){
    const x=4.117*j
    opal(d,colours[j+2],x,.497*sin(j*3.791)+.36)
    for(const s of pair){
      const k=j*31+s*61
      if(distant){
        const p=t=>[x+s*(1.701-1.138*t+.247*sin(t*5.912+k)),1.341+2.689*t,-.059+.045*s*sin(t*3.714)]
        bend(d,Array.from({length:9},(_,i)=>p(i/8)),.041,bronze,'hammered',4)
        for(const t of [.375,.625,.875])d.ball(...p(t),.104,.112,.017,0xe3b278,'cloisons',5)
        continue
      }
      sprig(d,t=>[x+s*(1.701-1.138*t+.247*sin(t*5.912+k)),1.341+2.689*t,-.059+.045*s*sin(t*3.714)],k)
      sprig(d,t=>[x+s*(1.791-1.546*t),4.316-.559*sin(t*2.441+k*.169)**2-.216*t,-.056+.071*sin(4.31*t)],k+17)
    }
    d.block(x,.124,.102,3.761,.517,.136,marine,'marble',.031)
    d.rod([x-1.81,.61,.221],[x+1.81,.61,.221],.033,bronze,'hammered',7)
    for(let i=-4;i<=4;i++){
      const u=x+i*.401
      d.block(u,.231,.177,.276,.281,.067,ink,'marketWalnut',.018)
      d.panel(u,.348,.217,.136,.012,straw,'hammered')
    }
  }
}
