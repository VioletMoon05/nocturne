import { Draft, TAU, HALF, cos, sin } from './draft.js'
import { paint } from './lapidary.js'
import { tailor } from './royaleTailor.js'

const sides=[-1,1]
const navy=0x0e1425,black=0x0b0d1a,maroon=0x38172a,iron=0x3a3947
const bronze=0x92543d,copper=0xc3784a,buff=0xffc97d,gold=0xf4b35d
const rose=0xe74643,plum=0x71172f,blush=0xff9763,jade=0x416868
const mint=0x88cec7,ice=0xbcf6e7,leaf=0x125663
const metal='metal',lit='shade'

// An oversize enamel rose brooch at either end of La Mode's shop sign.
// The raised crimp and hollow leaf sit in front of the stem, allowing
// a side glance to see how the four enamel courses were assembled.
function brooch(d,s){
  const origin=[s*3.571,5.47]
  const v=(a,r,h)=>[origin[0]+s*r*sin(a),origin[1]-r*cos(a),h]
  d.rod([...origin,.254],[...origin,.571],.388,maroon,metal,12,.561,true)
  const face=(p,c)=>paint(d,s>0?p:p.reverse(),s>0?c:c.reverse(),lit)
  for(let i=0;i<3;i++){
    const n=4+2*i,z=.773-.094*i,r=.244+.187*i
    for(let j=0;j<n;j++){
      const a=j*TAU/n+.643*i
      const base=v(a,r*.319,z),p=v(a-2.235/n,r*.746,z-.058)
      const q=v(a+2.407/n,r*.811,z-.069),tip=v(a,r,z+.068)
      const crease=v(a+.036,r*.68,z+.104)
      face([base,p,crease],[plum,rose,blush]);face([base,crease,q],[plum,rose,plum])
      face([p,tip,crease],[rose,blush,rose]);face([crease,tip,q],[blush,gold,plum])
      d.rod(p,tip,.014,copper,metal,5)
      d.rod(q,tip,.014,gold,metal,5)
    }
  }
  d.rod([...origin,.661],[...origin,.856],.119,gold,metal,12,.116,true)
  d.rod([...origin,.853],[...origin,.931],.104,buff,lit,10,.051,true)
  for(let j=0;j<6;j++){
    const a=.367+.447*j
    const x=5.052+.83*sin(a),h=5.488+1.016*cos(a)
    const p=[s*x,h,.579],b=[s*3.772,5.468,.411]
    const ridge=[s*((x+3.771)*.5+.262),5.473+.635*(h-5.479),.665]
    const t=[ridge[0]-s*.118,ridge[1]+.087,.444]
    const u=[ridge[0]+s*.074,ridge[1]-.121,.434]
    face([b,t,ridge],[jade,leaf,copper]);face([b,ridge,u],[leaf,jade,bronze])
    face([t,p,ridge],[jade,gold,leaf]);face([ridge,p,u],[jade,buff,bronze])
    d.rod(p,ridge,.014,gold,metal,5)
  }
}

// The tailor opposite uses pinstriped panels and a layered bow. These
// are shallow fittings in the same stonework, not projecting awnings.
function cravat(d){
  for(const s of sides){
    const q=(x,y,z)=>[s*x,5.333+y,z]
    const knot=q(2.948,0,.458)
    for(const k of sides){
      const a=q(4.057,k*.137,.754),b=q(5.788,k*.69,.418)
      const c=q(5.507,0,.392),e=q(4.636,k*.348,.531)
      paint(d,[knot,a,e],[black,mint,leaf],lit)
      paint(d,[e,a,b],[jade,leaf,mint],lit)
      paint(d,[a,c,b],[leaf,black,navy],lit)
      d.chain([knot,e,b,c],.031,bronze,metal,5)
      d.rod(a,b,.017,gold,metal,4)
      d.rod(a,knot,.016,copper,metal,5)
    }
    d.rod(q(3.113,0,.175),q(3.113,0,.642),.216,iron,metal,8,.267,true)
    d.rod(q(3.113,0,.623),q(3.113,0,.766),.238,bronze,metal,8,.19,true)
    d.rod(q(3.113,0,.758),q(3.113,0,.796),.179,ice,lit,8,.101,true)
  }
}

function interlock(d,s,court){
  for(const j of [1,2,4]){
    const x=s*j*3.017
    for(const t of sides){
      const u=x+t*.127
      for(const [h,l] of [[.691,.178],[1.071,.253],[3.34,.18],[3.741,.144]]){
        d.block(u,h,.342,.062,l,.079,copper,metal,.012)
        d.panel(u,h+.023,.387,.026,l-.046,court?gold:mint,lit)
      }
      d.block(u,.851,.357,.03,2.976,.027,bronze,metal,.013)
    }
  }
  for(const j of [1,2,3]){
    const x=s*(j+.5)*3.017
    // Faint pools of warm light under the lifted rim. Keep the coloured
    // glass inside the existing bay, clear of the smaller hanging signs.
    d.block(x,.438,.322,2.373,.107,.167,black,metal,.028)
    d.panel(x,.486,.412,2.218,.022,court?0xaa5c39:0x467487,lit)
    for(const h of [4.482,6.177]){
      const r=j===1?1.012:1.163
      d.block(x,h,.341,2*r,.054,.101,bronze,metal,.023)
    }
    if(j===1)continue
    for(const t of sides) {
      d.block(x+t*1.107,4.698,.313,.038,1.324,.059,copper,metal,.013)
      d.panel(x+t*1.107,4.904,.346,.013,.921,court?gold:ice,lit)
    }
    if(j===2)continue
    for(let i=-4;i<=4;i++){
      const u=x+i*.151,h=.571-.083*Math.abs(i)
      const a=[u,5.296+h,.393],b=[u+.074,5.297,.406],z=[u,5.297-h,.394],e=[u-.074,5.297,.406]
      const q=[u,5.297,.471]
      paint(d,[a,b,q],[bronze,court?plum:leaf,court?blush:mint],lit)
      paint(d,[a,e,q],[bronze,court?blush:mint,bronze],lit)
      paint(d,[e,q,z],[court?plum:leaf,bronze,copper],lit)
      paint(d,[q,b,z],[court?rose:leaf,bronze,court?buff:ice],lit)
    }
  }
}

// Chamfered border around the existing letterpress. No paint overlaps
// the name or the lettering on the two side screens.
function binding(d,court){
  const trim=court?blush:mint
  for(const s of sides) {
    interlock(d,s,court)
    if(court)brooch(d,s)
    for(let i=0;i<5;i++){
      const low=i*.113
      const x=s*(2.823+low)
      d.block(x,4.631+low,.347,.057,1.387-low*2,.094,i%2?copper:bronze,metal,.021)
      d.panel(x,4.68+low,.398,.018,1.252-low*2,trim,lit)
    }
    for(let i=0;i<3;i++){
      const y=4.651-.066*i
      const w=5.691-.308*i
      if(s<0) {
        d.block(0,y,.319,w,.054,.173,i===1?black:bronze,metal,.017)
        d.block(0,10.666-y,.319,w,.054,.173,i===1?black:bronze,metal,.017)
      }
    }
    for(let j=0;j<22;j++){
      const x=(.22+.493*j)*s
      d.rod([x,6.263,.317],[x,6.263,.439],.042,copper,metal,7,.037)
      d.rod([x,6.263,.439],[x,6.263,.47],.033,j%3?trim:buff,lit,7,.021,true)
    }
  }
  if(!court)cravat(d)
}

export function couture(ctx){
  for(const [x,z,yaw,court] of [[48,83,Math.PI,true],[61,48,HALF,false]]){
    const d=new Draft(ctx.materials,court?'Mercer • La Mode':'Mercer • Marlowe')
    d.at(x,0,z,yaw,()=>{
      binding(d,court)
      if(!court)tailor(ctx,d)
    })
    const mesh=d.finish(ctx.scene)
    ctx.nav.air(x+.499*sin(yaw),4.243,z+.499*cos(yaw),court?12.083:1.041,2.411,court?1.041:12.083)
    ctx.nav.air(x+.231*sin(yaw),3.472,z+.231*cos(yaw),court?24.825:.537,3.213,court?.537:24.825)
    ctx.reflectionLimits.push({mesh,x,z,range:59})
    ctx.updates.push(()=>{
      const p=ctx.camera.position
      mesh.visible=p.y<47&&(p.x-x)**2+(p.z-z)**2<93**2
    })
  }
}