import * as THREE from 'three'
import { Draft, TAU, sin, cos, tint, random } from './draft.js'
import { wall } from './winterIron.js'
import { flowers, moths } from './winterWings.js'

const pair=[-1,1],jade=0x12483b,bronze=0x9c7047,ink=0x0a1621
const colors=[0x153e3b,0x256345,0x257565,0x3a8152,0x35846d,0x487747]
const honey=0xfcae4b,coral=0xc85436

// The sweep of a rachis and the taper of its paired leaflets are separate.
// Variations in pitch and droop keep the outline open against the glass.
function plume(d,x,y,z,length,pitch,droop,count,rng,bend=null) {
  const col=colors[Math.floor(rng()*colors.length)]
  const at=(t,k=0,q=0)=>{
    const point=[x+length*t,y+length*(t*pitch-t*t*droop+q),z+length*(k+.078*t*t)]
    return bend?bend(point):point
  }
  const ribs=[]
  for(let j=0;j<=7;j++)ribs.push(at(j/7))
  d.chain(ribs,length*.0052,0x547647,'dark',3)
  for(let j=0;j<count;j++)for(const s of pair){
    const t=.094+.881*(j+.423*rng())/count
    const shape=sin(t*Math.PI)**.56
    const span=s*(.153+.077*rng())*shape
    const v=t+.115*shape
    const a=at(t),b=at(t+.052),c=at(v+.068,span,-.136*shape)
    const left=at(t+.061,.54*span,.004),right=at(t+.118,.57*span,-.031)
    const f=tint(col,(.421+.416*rng())*(s>0?1:.881))
    d.face([a,b,right,left],f,'foliage',[[31,0],[33,0],[33,.51],[31,.51]])
    d.face([left,right,c],tint(f,1.307),'foliage',[[31,.51],[33,.51],[32,1]])
  }
}

// Fronds next to a pane bend up and grow along the glass. Apply the same
// curve to midribs and leaflets, including those against the clerestory.
function paneCurve(x,z,angle,tall){
  const c=cos(angle),s=sin(angle)
  const inset=(u,edge)=>{
    const t=Math.max(0,Math.abs(u)-edge)
    return -Math.sign(u)*t*t/(.764+t)
  }
  return point=>{
    const dx=inset(x+c*point[0]+s*point[2],tall?5.986:11.973)
    const dz=inset(z+c*point[2]-s*point[0],11.973)
    point[0]+=c*dx-s*dz
    point[1]+=.287*(Math.abs(dx)+Math.abs(dz))
    point[2]+=s*dx+c*dz
    return point
  }
}

function palm(ctx,d,x,z,h,r,lean,rng){
  d.at(x,0,z,0,()=>{
    wall(ctx,d,0,0,2.06*r,2.06*r,h+.242,0,true)
    d.column(0,.023,0,r*.983,.201,ink,'metal',r*.983,14)
    d.column(0,.207,0,r*.971,.436,jade,'metal',r,14)
    d.column(0,.626,0,r*1.033,.116,bronze,'metal',r*1.024,14)
    d.disc(0,.747,0,r*.958,r*.958,ink,'dark',14)
    for(let j=0;j<14;j++){
      const a=j*TAU/14
      d.rod([cos(a)*r*.943,.219,sin(a)*r*.943],[cos(a)*r,.638,sin(a)*r],.014,bronze,'metal',4)
    }
    const p=t=>[lean*(t*t*.491+t*.509),.711+(h-.71)*t,.267*t*t]
    for(let i=0;i<13;i++){
      const t=i/13,a=p(t),b=p((i+1)/13)
      d.rod(a,b,.171-t*.046,i%2?0x4d3731:0x603c35,'metal',8,.15-t*.041)
      if(i%2===0)d.rod(a,p(t+.022),.184-t*.047,0x392d32,'metal',8,.163-t*.038)
    }
    const reach=Math.min(3.821,h*.571)
    const head=p(1)
    d.ball(...head,.276,.316,.261,0x35512f,'foliage',8)
    const n=r>.88?12:10
    for(let j=0;j<n;j++){
      const a=j*2.4+rng()*.6
      const fan=(j%4)*.273
      const length=reach*(.673+rng()*.416)
      const bend=paneCurve(x+head[0],z+head[2],a,h>5.63)
      d.at(...head,a,()=>plume(d,0,0,0,length,.437+fan,.973+.174*rng(),r>.88?13:9,rng,bend))
    }
    agave(d,0,.733,0,r*.971,rng)
  })
}

function agave(d,x,y,z,r,rng){
  for(let i=0;i<18;i++){
    const spread=.486+rng()*.512,height=.37+(1-spread)*1.622+rng()*.373
    const tone=colors[i%colors.length]
    d.at(x,y,z,i*2.407,()=>{
      const p=(u,s)=>[u*spread*r,(u*height+sin(u*2.411)*.392-.163*u*u-.093*Math.abs(s)*sin(u*Math.PI))*r,s*.158*sin(u*Math.PI)*r]
      for(let j=0;j<4;j++){
        const t=j/4,v=(j+1)/4
        for(const s of pair){
          const poly=[p(t,0),p(v,0)],uv=[[32,t],[32,v]]
          if(j!==3){poly.push(p(v,s));uv.push([32+s,v])}
          if(j!==0){poly.push(p(t,s));uv.push([32+s,t])}
          d.face(poly,tint(tone,(s>0?.937:.586)*(.486+.61*t)),'foliage',uv)
        }
      }
    })
  }
}

function bloom(d,x,y,z,r,col){
  for(let k=0;k<6;k++)d.at(x,y,z,k*TAU/6,()=>{
    const h=.68+.115*sin(k*7+x*3.14)
    for(const s of pair){
      const ridge=[.611*r,.361*r,0],edge=[.456*r,.377*r,.291*s*r]
      const lip=[.874*r,(h+.03)*r,.192*s*r]
      d.face([[0,0,0],ridge,edge],tint(col,.71),'foliage')
      d.face([ridge,edge,lip,[r,h*r,0]],tint(col,s<0?1.26:1.69),'foliage')
    }
  })
  d.ball(x,y+.265*r,z,.243*r,.297*r,.243*r,honey,'lamp',6)
}

export function planting(ctx,d){
  const rng=random(15284)
  for(const s of pair){
    for(const k of pair){
      palm(ctx,d,s*5.814,k*4.463,5.686+rng()*1.5,.884,-s*.539,rng)
      d.at(s*5.08,.789,k*10.831,0,()=>{
        agave(d,0,0,0,.817,rng)
        for(let j=0;j<7;j++){
          const x=.487*cos(j),z=.54*sin(j),y=.62+rng()*.437
          d.rod([x*.7,0,z*.7],[x,y,z],.016,jade,'metal',4)
          bloom(d,x,y,z,.164,j%2?coral:honey)
        }
      })
    }
    palm(ctx,d,10.313,8.244*s,4.483+rng()*.513,1.241,-.289,rng)
    palm(ctx,d,5.759,s*7.665,4.637,.792,-.041,rng)
    palm(ctx,d,s<0?-11.438:-9.881,s*11.661,4.289,.792,-.511,rng)
    palm(ctx,d,s*5.677,-1.681,4.912,.716,-.267*s,rng)
    d.at(12.084,0,s*4.228,0,()=>{
      d.block(0,.037,0,.85,.489,6.89,ink,'metal')
      d.block(0,.49,0,.924,.127,6.925,bronze,'metal')
      wall(ctx,d,0,0,1.158,7.113,1.986)
      for(let i=0;i<6;i++){
        const z=(i-2.5)*1.109
        agave(d,-.134,.617,z,.594,rng)
        for(let j=0;j<4;j++){
          const flower=[-.177+j*.077,.991+rng()*.381,z+.31*sin(j)]
          d.rod([-.134,.617,z],flower,.011,jade,'metal',3)
          bloom(d,...flower,.131,j%3?honey:coral)
        }
      }
    })
  }
}

function branch(d,start,control,end,r) {
  const point=t=>start.map((v,i)=>v*(1-t)*(1-t)+2*control[i]*t*(1-t)+end[i]*t*t)
  for(let j=0;j<19;j++){
    const t=j/19
    d.rod(point(t),point(t+1/19),r*(1-.557*t),0x286751,'metal',8,r*(1-.557*(t+1/19)),true)
  }
}

export function moonOrchid(ctx,parent,mats,X,Y,Z){
  const root=new THREE.Group()
  root.name='Vander • moon orchids'
  parent.add(root)
  root.position.set(X,Y,Z)
  const d=new Draft(mats,'Vander • curling stems')
  const rng=random(9862)
  d.column(0,.493,0,1.043,.209,ink,'metal',.723,14)
  agave(d,0,.632,0,1.914,rng)
  branch(d,[.183,.61,0],[-1.497,2.712,-.316],[.583,4.486,.732],.181)
  branch(d,[-.143,.614,-.147],[1.951,3.827,.318],[-1.136,6.247,-.517],.154)
  for(const s of pair)for(let j=0;j<4;j++){
    const tip=[s*(1.534+.556*cos(j*1.52+s*.793)),1.186+j*.597+rng()*.317,1.149*sin(j*2.661+.786*s)]
    branch(d,[0,.643,0],[s*1.074,tip[1]*.593,tip[2]*.273],tip,.069)
    d.at(tip[0]*.691,tip[1]*.721+.237,tip[2]*.651,j+s,()=>{
      plume(d,0,0,0,.767,.449,.83,7,rng)
    })
    bloom(d,...tip,.243,j%2?0xf3814d:0x79d8c2)
  }
  d.finish(root)
  const flower=flowers(root),flight=moths(root)
  root.userData.turn=(t,bloom)=>{
    flower(t,bloom)
    flight(t,bloom)
  }
  return root
}
