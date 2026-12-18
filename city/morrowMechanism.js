import { Draft, TAU, cos, sin, tint } from './draft.js'
import { wheel, hoop, openingTime } from './movement.js'
import { lamp } from './ornament.js'
import { print } from './quarterEngraving.js'

export const lead=0x17192f,slate=0x283454,coal=0x080d19,iron=0x363052,bronze=0x89503b,brass=0xc48b50
export const lapis=0x163759,oxidized=0x245261,gilt=0xffd384,ivory=0xffefbe,mint=0xbfffee,lagoon=0x42c6de
export const pair=[-1,1]

// The watchmaker has a 24-hour chapter ring. Sidereal glass, the solarium
// arm and the minute index each run at their own rate on the city's clock.
export function planisphere(ctx,parent,d,x,y,z,r){
  const [X,Y,Z]=d.world(x,y,z)
  const rotor=(title,dz,draw,read)=>{
    const m=new Draft(d.materials,'Morrow • '+title)
    draw(m)
    const axle=m.finish(parent)
    axle.position.set(X,Y,Z+dz)
    ctx.reflectionLimits.push({mesh:axle,x:X,z:Z,range:46})
    ctx.updates.push(()=>{
      if(parent.visible)axle.rotation.z=read(ctx.clock.elapsed+openingTime+43200)
    })
  }
  wheel(d,x,y,z-.08,r*1.061,.964,coal,'metal',72)
  print(d,'planisphere',x,y-r,z,r*2,r*2,tint(0xffffff,1.5))
  hoop(d,x,y,z+.027,r*1.056,r*.045,brass,'metal',72)
  hoop(d,x,y,z+.036,r*1.031,r*.009,gilt,'shade',72)
  hoop(d,x,y,z+.039,r*.991,r*.009,mint,'shade',72)
  const pt=(a,p,v)=>[x+p*r*sin(a),y+p*r*cos(a),z+v]
  for(let i=0;i<48;i++){
    const a=TAU*i/48
    d.rod(pt(a,.983,.04),pt(a,i%2?1.08:1.127,.07),i%2?.032:.063,i%2?bronze:brass,'metal',5)
    if(i%2===0){
      d.ball(...pt(a,1.091,.078),.071,.071,.067,ivory,'lamp',7)
      for(const s of pair)d.rod(pt(a+s*.026,1.027,.079),pt(a,1.131,.063),.019,brass,'metal',5)
    }
  }
  rotor('Sidereal sky',.042,m=>{
    const q=r*.548
    print(m,'stars',0,-q,0,2*q,2*q,tint(0xffffff,1.64))
  },t=>-t*TAU/86164)
  for(const [q,dx,dy] of [[.519,0,0],[.415,.056,.104],[.238,-.206,.173]]){
    hoop(d,x+dx*r,y+dy*r,z+.113,q*r,.036,brass,'metal',64)
  }
  rotor('Sun and moon',.149,m=>{
    const gap=.431*r
    m.rod([0,-gap,0],[0,.737*r,0],.062,brass,'metal',6,.028)
    m.rod([0,.54*r,0],[0,.684*r,.063],.049,ivory,'lamp',5,.009)
    m.ball(0,gap,.018,.401,.401,.21,gilt,'diffuser',16)
    for(let i=0;i<16;i++){
      const a=i*TAU/16,p=i%2?.488:.591
      m.rod([.339*cos(a),gap+.339*sin(a),.056],[p*cos(a),gap+p*sin(a),.055],.047,ivory,'lamp',4,.006)
    }
    m.ball(0,-gap,.021,.327,.327,.236,mint,'diffuser',16)
    m.ball(.078,-gap+.041,.056,.283,.283,.243,lapis,'metal',16)
    hoop(m,0,-gap,.219,.38,.018,brass,'metal',32)
    hoop(m,0,0,.043,r*.266,.027,brass,'metal',56)
    for(let i=0;i<12;i++){
      const a=i*TAU/12
      m.ball(.266*r*cos(a),.266*r*sin(a),.058,.054,.054,.037,i%3?brass:ivory,'lamp',6)
    }
  },t=>-t*TAU/86400)
  rotor('Minute index',.332,m=>{
    // The tip reaches the inner sixty subdivisions of the chapter ring.
    m.rod([0,-.798,0],[0,r*.695,0],.069,brass,'metal',6,.041)
    for(const s of pair){
      m.rod([0,r*.506,0],[s*.132,r*.589,0],.027,gilt,'lamp',5)
      m.rod([s*.132,r*.589,0],[0,r*.696,0],.026,gilt,'lamp',5,.012)
    }
    hoop(m,0,-.659,.013,.182,.048,gilt,'shade',16)
    m.ball(0,0,.043,.204,.204,.113,brass,'metal',12)
    m.ball(0,0,.124,.113,.113,.066,tint(mint,1.47),'lamp',10)
  },t=>-t*TAU/3600)
  lamp(ctx,X,Y,Z+.714,lagoon,10.32,.24,13.061,.613)
  lamp(ctx,X,Y-r*.685,Z+.32,gilt,7.47,.18)
}

// An orrery presents a smaller version of the outdoor map. Gear ratios
// here are the periods engraved into the model, sped up together for display.
export function orrery(ctx,parent,d){
  const [x,y,z]=d.world(0,2.983,-8.891)
  const rotor=(name,radius,speed,size,color,phase)=>{
    const draft=new Draft(d.materials,'Morrow • '+name)
    draft.rod([0,0,0],[radius,0,0],.027,brass,'metal',6,.015)
    draft.ball(radius,0,0,size,size,size,color,'diffuser',14)
    draft.ball(-.21,0,0,.077,.077,.057,brass,'metal',7)
    if(size>.21)hoop(draft,radius,0,0,size*1.5,.026,ivory,'lamp',24)
    const planet=draft.finish(parent)
    planet.position.set(x,y,z+.076*radius)
    ctx.updates.push((dt,t)=>{if(parent.visible)planet.rotation.z=phase+t*speed})
  }
  wheel(d,0,2.983,-9.313,2.482,.513,lead,'metal',64)
  print(d,'stars',0,.572,-9.306,4.822,4.822,tint(0xffffff,1.12))
  for(let j=0;j<36;j++){
    const a=TAU*j/36
    d.rod([2.38*cos(a),2.983+2.38*sin(a),-9.27],[2.562*cos(a),2.983+2.562*sin(a),-9.22],.062,brass,'metal',5,.044)
    if(j%3===0)d.ball(2.449*cos(a),2.983+2.449*sin(a),-9.17,.09,.09,.068,gilt,'lamp',7)
  }
  hoop(d,0,2.983,-9.262,2.478,.123,bronze,'metal',72)
  hoop(d,0,2.983,-9.23,2.306,.028,mint,'shade',72)
  hoop(d,0,2.983,-9.245,2.41,.018,gilt,'shade',72)
  const periods=[.241,.615,1,1.88,11.86,29.46]
  for(const [i,name] of ['Mercury','Venus','Earth','Mars','Jupiter','Saturn'].entries()){
    const r=.578+i*.312
    hoop(d,0,2.983,-9.146+i*.02,r,.021,i%2?brass:lagoon,'shade',52)
    rotor(name,r,.263/periods[i],[.073,.117,.135,.107,.213,.184][i],
      [0xeca183,ivory,0x7accf3,0xfb6040,0xf4af78,gilt][i],i*2.413)
  }
  d.rod([0,2.983,-9.25],[0,2.983,-8.641],.126,brass,'metal')
  d.ball(0,2.983,-8.627,.377,.377,.377,tint(gilt,2.21),'diffuser',24)
  lamp(ctx,x,y,z+.632,0xffad54,6.9,.47,6.871,1.596)
  lamp(ctx,x,y+1,z+.172,lagoon,7.4,.163,6.44,.986)
}
