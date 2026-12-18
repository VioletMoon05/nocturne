import { Draft, HALF, TAU, tint, sin, cos } from './draft.js'
import { paint } from './lapidary.js'

const sides=[-1,1]
const midnight=0x0d1022,blue=0x13213b,iron=0x333556,sea=0x305658
const jade=0x75cfb0,sand=0xffbb6e,copper=0x9b5337,bronze=0xe59659
const ivory=0xffdfa2,opal=0x89bed1,ice=0x9dead8
const metal='metal',lit='shade'

// The far end of the passage looks straight into a small bookseller's.
// The blades and the swinging room signs belong to the surrounding shops.
// Keep the old name and work to the individual bays of the black stone.
function star(d,x,y,r,z,c){
  const p=i=>[x+cos(i*HALF*.5)*(i%2?.26:.73)*r,y+sin(i*HALF*.5)*(i%2?.26:1)*r,z]
  for(let i=0;i<8;i++)
    d.face([p(i),p(i+1),[x,y,z+r*.31]],i%2?c:tint(c,.591),lit)
}

function lunette(d){
  // The illuminated crescent is cut from two offset arcs which share
  // endpoints. A rolled copper return gives the shape a readable edge
  // from the pavement and the two tram approaches.
  const n=40,r=1.126,h=7.343
  const point=(i,inner,z)=>{
    const a=Math.PI+(i/n-.5)*2*(inner?1.375:2.039)
    const radius=inner?r*sin(2.039)/sin(1.375):r
    const x=inner?-r*cos(2.039)+radius*cos(1.375):0
    const u=x+radius*cos(a),v=radius*sin(a)
    return [u*.85+v*.527,h+v*.85-u*.527,z]
  }
  for(let i=0;i<n;i++){
    const a=point(i,false,1.059),b=point(i+1,false,1.059)
    const c=i===n-1?b:point(i+1,true,1.143),e=i===0?a:point(i,true,1.143)
    const rim=tint(sand,.897+.17*sin(i*.37))
    if(!i)paint(d,[a,b,c],[rim,rim,ivory],lit)
    else if(i===n-1)paint(d,[a,b,e],[rim,rim,0xfff0c0],lit)
    else paint(d,[a,b,c,e],[rim,rim,ivory,0xfff0c0],lit)
    for(const [k,A,B] of [[false,a,b],[true,e,c]]){
      const side=[A,point(i,k,.721),point(i+1,k,.721),B]
      d.face(k?side.reverse():side,i%5?bronze:copper,metal)
      d.rod(A,B,k?.021:.042,k?ivory:bronze,metal,6)
    }
  }
  star(d,.421,h+.084,.365,.921,ice)
  star(d,.018,h+.627,.152,.907,ivory)
  star(d,-.338,h+.344,.088,.892,opal)
  const curve=(r,i,z)=>[r*cos(TAU*i/n),h+r*sin(TAU*i/n),z]
  for(let i=0;i<n;i++){
    const a=curve(1.374,i,.662),b=curve(1.374,i+1,.662)
    paint(d,[a,b,[0,h,.667]],[blue,i%2?blue:sea,0x181026],lit)
    d.rod(a,b,.049,bronze,metal,6)
    d.rod(curve(1.438,i,.601),curve(1.438,i+1,.601),.061,iron,metal,6)
    if(i%2===0)d.rod(curve(1.377,i,.655),curve(1.377,i,.72),.041,i%10?bronze:ivory,i%10?metal:lit,6,.032,true)
  }
  for(const s of sides){
    d.rod([s*.913,h-.842,.606],[s*.913,h-.842,.073],.108,iron,metal,6)
    d.rod([s*.836,h+.937,.606],[s*.836,h+.937,.029],.092,copper,metal,6)
  }
}

// The sign was made as an open book. Four individually curled leaves on
// each side run all the way to the spine, with gilt edges and lit vellum.
function pages(d){
  for(const s of sides){
    for(let i=0;i<4;i++){
      const p=(a,z)=>{
        const u=a/12,curl=sin(u*2.572)*(.156+i*.059)
        return [s*(.008+u*(2.594-.249*i)),5.452+i*.105+curl+u*(.016+.118*i),z]
      }
      for(let j=0;j<12;j++){
        const a=p(j,1.29),b=p(j+1,1.29)
        const low=t=>[t[0],t[1]-(i?.061:.138),t[2]]
        const face=[low(a),low(b),b,a],lip=[a,b,p(j+1,.219),p(j,.219)]
        d.face(s<0?face.reverse():face,i?i===2?bronze:ivory:sea,i?lit:metal)
        d.face(s<0?lip.reverse():lip,i?0xdfb677:blue,metal)
        d.rod(a,b,i?.014:.039,i?bronze:sand,metal,5)
        if(!i) {
          const leaf=[low(b),low(a),low(p(j,.219)),low(p(j+1,.219))]
          d.face(s<0?leaf.reverse():leaf,sea,metal)
          d.rod(low(a),low(b),.022,copper,metal,5)
        }
      }
      d.rod(p(12,1.285),p(12,.291),.024,i?bronze:iron,metal,5)
    }
    for(let j=0;j<4;j++){
      const a=[s*(1.621+.278*j),6.53+.543*j,.559]
      const b=[s*(2.903+.154*j),7.316+.558*j,.527]
      star(d,a[0],a[1],.067+j*.021,a[2],ivory)
      star(d,b[0],b[1],.11+j*.028,b[2],ice)
      d.rod(a,b,.015,bronze,metal,5)
      d.rod(b,[b[0],b[1],-.134],.036,midnight,metal,5)
    }
  }
  d.rod([0,5.314,1.254],[0,5.836,1.254],.062,bronze,metal,8)
}

function constellation(d,x,k){
  // Little star maps fitted between the vertical ribs of the old fascia.
  d.block(x,4.671,.269,2.15,1.647,.099,blue,metal,.047)
  for(const s of sides)d.rod([x+s*1.025,4.721,.35],[x+s*1.025,6.269,.35],.029,bronze,metal,6)
  for(const y of [4.699,6.293])d.block(x,y,.352,2.068,.039,.051,copper,metal)
  let last
  for(let i=-3;i<=3;i++){
    const u=x+i*.269,v=5.471+.276*sin(k*4.317+i*1.272)+.123*sin(i*2.412+k*.5)
    const p=[u,v,.383],r=i===0?.162:i%2?.069:.097
    if(last)d.rod(last,p,.009,bronze,metal,4)
    star(d,u,v,r,.391,i%2?sand:ice)
    last=p
  }
  d.rod([x,4.845,.344],[x,6.113,.344],.02,iron,metal,5)
  for(let i=0;i<7;i++){
    const v=i%2?6.011:4.953
    d.rod([x-.838+i*.28,v,.317],[x-.838+i*.28,v,.375],.014,bronze,metal,6,.018,true)
  }
}

// Brass quill pens set into the old glass laylight. A player under
// the marquee can look between the 537 mm ribs and see the individual
// barbs and gilded nibs. Nothing below the existing air reservation.
function laylight(d){
  const gold=0xd6924d,bone=0xf4bd79
  for(const s of sides)for(let i=0;i<=6;i++){
    const x=s*(i+.5)*.537
    const p=(u,z,h=3.608)=>[x+s*(u+.043*(z-.96)),h,z]
    const warm=i===0||i===3||i===6
    const a=warm?0xc26a44:0x4c7269,b=warm?bone:0x91cdc1
    d.block(x,3.613,.969,.479,.034,1.341,warm?0x793922:0x391e2d,lit,.038)
    const cut=(points,colors)=>paint(d,points,colors,lit)
    for(const k of sides){
      // The yellow nib has a central slit and breather hole.
      const ring=p(.016*k,.548),side=p(.076*k,.428)
      cut([p(0,.297),side,ring,p(0,.373)],[ivory,gold,bone,bronze])
      for(let j=0;j<6;j++){
        const z=.553+j*.138+(k<0?.019:0),w=[.11,.151,.176,.17,.142,.091][j]
        const start=p(k*.012,z),end=p(k*.011,z+.13)
        const tip=p(k*w,z+.286,3.593),flank=p(k*w*1.09,z+.189,3.603)
        cut([start,end,tip,flank],[a,b,j%3?a:b,j%2?gold:b])
      }
      d.rod(p(k*.18,.337,3.606),p(k*.18,1.634,3.606),.011,bronze,metal,4)
    }
    d.rod(p(0,.422,3.604),p(0,1.563,3.604),.014,gold,metal,5,.011)
    const cap=p(0,.516,3.57)
    d.column(cap[0],3.563,cap[2],.044,.054,bronze,metal,.052,7)
    d.column(cap[0],3.551,cap[2],.029,.016,warm?bone:opal,lit,.029,7)
    d.block(x,3.557,1.693,.498,.023,.047,copper,metal)
  }
  for(const k of [-1,1]) {
    d.block(0,3.581,.97+.68*k,7.321,.04,.056,bronze,metal)
    d.block(0,3.566,.97+.68*k,7.305,.017,.018,gold,metal)
  }
}

// A pair of bow pulls fastened to the existing door roses. The pale
// inlay on each stile follows the fold of a miniature open book and
// clears the lock, letter slot and hours transfer on the original doors.
function bindings(d){
  for(const s of sides){
    const x=s*.182
    for(const y of [1.22,1.819]){
      d.rod([x,y,-.153],[x,y,-.074],.054,copper,metal,10,.052,true)
      d.rod([x,y,-.078],[x,y,-.033],.039,bronze,metal,10,.026,true)
      for(const i of sides){
        const t=y+.032*i
        d.rod([x,t,-.074],[x,t,-.068],.005,ivory,metal,6)
      }
    }
    const path=[[x,1.22,-.048],[x,1.266,.006],[x,1.318,.037],[x,1.721,.037],[x,1.772,.006],[x,1.819,-.048]]
    d.chain(path,.023,sand,metal,9)
    d.column(x,1.355,.037,.028,.327,blue,metal,.028,10)
    for(const y of [1.345,1.371,1.475,1.535,1.651,1.679])
      d.column(x,y,.037,.029,.013,bronze,metal,.029,10)
    d.rod([x,1.514,.048],[x,1.514,.079],.036,bronze,metal,10,.031,true)
    d.rod([x,1.514,.076],[x,1.514,.09],.026,jade,lit,8,.017,true)
    const u=.819*s
    for(const a of sides){
      const A=[u+a*.431,.938,-.191],B=[u,1.011,-.191]
      const C=[u+a*.421,1.057,-.191],D=[u+a*.169,1.034,-.185]
      d.chain([A,B,D,C],.011,bronze,metal,5)
      d.rod(C,[u+a*.431,1.786,-.19],.007,sand,metal,5)
      for(const y of [.966,1.011])d.rod([u+a*.281,y,-.217],[u+a*.281,y,-.192],.009,sand,metal,5)
    }
    star(d,u,1.104,.062,-.184,ivory)
  }
}

function shop(d){
  lunette(d)
  bindings(d)
  laylight(d)
  pages(d)
  for(const s of sides){
    for(let k=1;k<=3;k++)constellation(d,s*(k+.5)*3.017,k*s)
    for(let k=1;k<=4;k++){
      const x=s*k*3.017
      // Flush side mouldings. Keep the top and bottom of every wall
      // fitting inside the 425 mm shopkeeper's strip at foot level.
      for(const t of sides) {
        const u=x+t*.213
        d.block(u,.914,.363,.039,3.203,.061,bronze,metal,.013)
        d.panel(u,1.132,.398,.015,2.736,k%2?0x976844:0x779795,lit)
        d.block(u,4.243,.337,.038,1.186,.093,sea,metal,.013)
      }
      for(const y of [1.131,3.916,5.337]){
        d.block(x,y,.357,.463,.043,.071,bronze,metal,.013)
      }
      d.block(x,5.618,.384,.269,.559,.042,midnight,metal,.016)
      star(d,x,5.901,.162,.407,k%2?ice:ivory)
    }
    // Stepped upper and lower margins leave the original name untouched.
    for(let i=0;i<3;i++){
      const x=s*(2.861+.139*i),h=4.359+.069*i
      d.block(x,h,.459,.063,.679-.138*i,.071,i?bronze:jade,i?metal:lit,.014)
    }
    for(let i=0;i<8;i++){
      const u=s*(.412+i*.425)
      d.rod([u,3.909,1.799],[u,3.907,1.845],.054,i%2?ivory:sand,lit,8,.038,true)
    }
    for(const h of [1.066,3.813]) {
      d.block(s*2.529,h,.373,.622,.041,.059,bronze,metal,.018)
    }
    for(const j of [-2,-1,0,1,2]){
      const u=s*2.53+j*.144
      d.block(u,1.237+.147*Math.abs(j),.38,.027,.825-.146*Math.abs(j),.064,bronze,metal,.009)
    }
  }
  for(const [y,w,z,h,c] of [[4.16,7.625,.473,.032,bronze],[5.139,7.157,.46,.049,sand],
    [3.731,6.83,1.891,.027,ice],[4.048,6.744,1.808,.047,bronze]]){
    d.block(0,y,z,w,h,.038,c,metal,.012)
    d.panel(0,y+.003,z+.024,w-.043,.017,c,lit)
  }
  for(const s of sides){
    d.block(s*7.612,4.521,.289,8.809,.057,.162,bronze,metal)
    d.panel(s*7.612,4.535,.374,8.68,.018,0xd8854d,lit)
    d.panel(s*7.612,6.527,.454,8.698,.019,opal,lit)
  }
}

export function bookshop(ctx){
  const d=new Draft(ctx.materials,'Mercer • Paper Moon')
  d.at(131,0,0,-HALF,()=>shop(d))
  const group=d.finish(ctx.scene)
  ctx.nav.air(130.068,3.51,0,1.986,1.776,7.746)
  ctx.nav.air(130.346,5.179,0,1.559,4.188,7.134)
  ctx.nav.air(130.803,3.472,0,.529,3.334,24.943)
  ctx.reflectionLimits.push({mesh:group,x:131,z:0,range:54})
  ctx.glow?.(129.831,7.108,-.493,0xffbb69,4.332,.184,'plate')
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    group.visible=p.y<69&&(p.x-131)**2+p.z*p.z<123**2
  })
}