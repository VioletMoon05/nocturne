import { sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { bronze, straw, honey, milk, marine, patina, ink, pair } from './marketGlass.js'

// The fan's half-oval repeats under the projecting glass canopy. A pair
// of curved corner stays land on each pilaster, leaving the walk open.
export function ledge(i,h,z=0){
  const t=i/12-1
  return [10.617*t,h+.129*t*t,z+2.418+.773*cos(Math.PI*t)]
}
function vaulted(i,u,h=0){
  const [x,y,z]=ledge(i,4.121)
  return [x,y+(4.994-y)*u+.175*sin(u*Math.PI)+h,z+( .13-z)*u]
}

function soffit(d,i){
  const clamp=i===0||i===23
  const at=(u,t,h=0)=>vaulted(i+u,t,h)
  for(let j=0;j<4;j++){
    const a=j*.25,b=a+.25
    const c=(i+j)%2?0x1e514b:0x234a4e
    patch(d,[at(0,a),at(1,a),at(1,b),at(0,b)],
      [tint(c,1.189),tint(c,.982),tint(c,.754),tint(c,.839)],'cloisons')
    d.rod(at(0,a,.017),at(0,b,.017),.041,bronze,'hammered',8)
    const tone=j===0?0x24554e:j%2?0xffad58:0xf9bf77
    const A=at(0,a,-.174),B=at(1,a,-.174),C=at(1,b,-.174),D=at(0,b,-.174)
    const middle=at(.5,a+.125,-.197)
    const field=[A,B,C,D]
    for(let k=0;k<4;k++)patch(d,[field[k],field[(k+1)%4],middle],
      [tint(tone,.277),tint(tone,.493),tint(tone,.973)],'cloisons')
    d.rod(A,D,.044,marine,'hammered',8)
    d.rod(at(.047,a,-.187),at(.047,b,-.187),.013,straw,'hammered',6)
    d.rod(A,B,.028,bronze,'hammered',6)
    if(j===2){
      // A pointed petal pressed into the centre pane of every second bay.
      const O=at(.5,.621,-.238)
      for(const k of pair){
        const tip=at(.5,.623+k*.284,-.241)
        const L=at(.222,.621+k*.057,-.214),R=at(.778,.621+k*.057,-.214)
        patch(d,[O,L,tip,R],[0x338776,0x184142,0x338372,0x112f36],'cloisons')
        d.chain([L,tip,R],.012,bronze,'hammered',4)
      }
      d.ball(...O,.073,.031,.073,straw,'diffuser',7)
    }
    if(clamp){
      const u=i===0?0:1
      patch(d,[at(u,a),at(u,b),at(u,b,-.174),at(u,a,-.174)],[bronze,straw,ink,patina],'hammered')
      if(i!==0)d.rod(B,C,.044,marine,'hammered',8)
    }
  }
  const edge=(u,h,z)=>ledge(i+u,h,z)
  const front=(y,z,h,w,b,c,material)=>patch(d,[edge(0,y,z),edge(1,y,z),edge(1,h,w),edge(0,h,w)],
    [tint(b,.857),b,c,tint(c,1.167)],material)
  front(4.121,.018,4.063,.077,straw,bronze,'hammered')
  front(4.063,.077,3.941,.002,patina,ink,'cloisons')
  front(3.941,.002,3.742,.017,marine,ink,'cloisons')
  front(3.742,.017,3.713,-.067,bronze,straw,'hammered')
  front(3.713,-.067,4.121,-.137,ink,marine,'hammered')
  for(const [y,z,r,c,k] of [[4.116,.068,.032,honey,'diffuser'],[3.947,.03,.027,straw],[3.741,.057,.034,bronze]]){
    d.rod(edge(0,y,z),edge(1,y,z),r,c,k??'hammered',6)
  }
  for(let j=0;j<3;j++){
    const u=(j+.5)/3
    d.rod(edge(u,3.846,.009),edge(u,3.846,.07),.07,bronze,'hammered',9,.064,true)
    d.ball(...edge(u,3.846,.082),.046,.047,.039,tint(j===1?honey:milk,j===1?1.397:1.053),'diffuser',7)
  }
}

function brace(d,s,x,index){
  const end=ledge(index,4.015,-.132)
  const p=(t,h=0)=>[x,2.736+1.284*(1-(1-t)**2.331)+h,.513+(end[2]-.513)*t]
  const path=Array.from({length:11},(_,i)=>p(i/10))
  d.chain(path,.072,marine,'hammered',8)
  d.chain(path.map(([u,y,z])=>[u+.054*s,y-.036,z]),.014,straw,'hammered',6)
  d.rod([x,4.36,.479],end,.068,bronze,'hammered',8)
  d.rod([x,2.832,.559],[x,4.271,.559],.083,bronze,'hammered',8)
  for(let i=1;i<=5;i++){
    const t=i*.131
    d.rod(p(t),[x,4.304-.254*t,p(t)[2]],.021,straw,'hammered',6)
  }
}

function column(d,s,u){
  const x=s*(2.051+4.128*u),z=.513
  d.column(x,.163,z,.156,3.847,marine,'hammered',.129,14)
  d.column(x,.017,z,.206,.704,marine,'marble',.173,12)
  d.column(x,3.726,z,.151,.273,bronze,'hammered',.306,14)
  for(const [y,r,h] of [[.043,.214,.061],[.522,.178,.032],[.718,.19,.053],[2.718,.179,.059],[3.712,.179,.062],[4.057,.362,.082]]) {
    d.column(x,y,z,r,h,bronze,'hammered',r,14)
    d.column(x,y+.011,z,r+.007,.012,honey,'hammered',r+.007,14)
  }
  for(let j=-2;j<=2;j++){
    const a=j*.671
    const p=(y,r)=>[x+sin(a)*r,y,z+cos(a)*r]
    d.rod(p(.769,.154),p(2.702,.14),.012,bronze,'hammered',6)
    d.rod(p(3.741,.163),p(3.972,.307),.026,straw,'hammered',5,.048)
  }
  brace(d,s,x,12+s*(2.32+4.666*u))
}

export function veranda(d){
  for(let i=0;i<24;i++)soffit(d,i)
  for(const s of pair)for(let j=0;j<3;j++)column(d,s,j)
  for(const j of [2,7,12,17,22]){
    const a=ledge(j,4.124),b=[a[0],5.836,.307]
    d.rod(a,b,.023,bronze,'hammered',6)
    const at=t=>a.map((v,i)=>v+(b[i]-v)*t)
    d.rod(at(.324),at(.412),.052,straw,'hammered',8)
    d.ball(...b,.089,.089,.084,straw,'hammered',8)
  }
}
