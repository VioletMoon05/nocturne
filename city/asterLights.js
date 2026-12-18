import { BRASS, LIGHT, TAU, cos, sin, tint } from './draft.js'
import { paint, stroke } from './lapidary.js'

const sides=[-1,1]
const bronze=0x805139, gilt=0xe5ac68, umber=0x3c2428, ink=0x0a1422
const sea=0x579da4, flame=0xd86543, opal=0xffd995, ice=0xa5eadf
const rose=0x702438, teal=0x175463
const bar=(d,x,y,z,w,h,b,c,cut=0)=>d.block(x,y,z,w,h,b,c,'metal',cut)

// The street guards and gallery newels share a turned fitting. A narrow
// ring of ribbed opal sits inside the finial, below the enamel crown.
export function finial(d,x,y,z){
  const rim=[[0,.073],[.034,.095],[.049,.094],[.068,.077],
    [.141,.086],[.156,.102],[.178,.087],[.195,.042],[.208,.026]]
  const colours=[bronze,gilt,ink,opal,bronze,gilt,umber,BRASS]
  for(let i=0;i<colours.length;i++){
    const [h,r]=rim[i],[top,rt]=rim[i+1]
    d.column(x,y+h,z,r,top-h,colours[i],i===3?'lamp':'metal',rt,10,0,false)
  }
  d.disc(x,y+.208,z,.026,.026,bronze,'metal',10)
  for(let i=0;i<10;i+=2){
    const a=i*TAU/10
    d.rod([x+.078*cos(a),y+.065,z+.078*sin(a)],[x+.09*cos(a),y+.151,z+.09*sin(a)],.008,ink,'metal',4)
  }
}

// Tall wall lights have a recessed frame and a stepped bronze shade
// at each end. The open central panel keeps the original warm spill.
export function cage(d,x,y,h,deep,cool){
  const z=deep+.011
  for(const s of sides){
    const u=x+s*.091
    d.rod([u,y,z-.026],[u,y+h,z-.026],.01,bronze,'metal',4)
    for(const t of sides){
      const v=t>0?y:y+h
      d.rod([u,v+t*h*.091,z-.026],[x,v+t*h*.258,z],.009,umber,'metal',4)
    }
  }
  for(const side of sides){
    const v=side>0?y:y+h
    const face=side>0?v-.066:v+.01
    bar(d,x,face,z+.008,.267,.056,.018,umber)
    d.panel(x,face+.018,z+.02,.197,.018,gilt,'metal')
    const rim=[x,v-side*.152,z-.109]
    for(const t of sides){
      const a=[x+t*.129,v-side*.069,z-.018]
      const b=[x,v-side*.069,z+.006]
      paint(d,[a,b,rim],[umber,cool?sea:flame,ink])
      d.rod(a,rim,.009,BRASS,'metal',4)
    }
  }
}

// Smaller storefronts have a winged bronze casting in place of a
// lettered fascia. Its enamel centre picks up the colours of its gate.
export function lintel(d,x,w,cool){
  const span=Math.min(2.687,(w-.908)*.5),y=5.061
  const color=cool?sea:flame
  const p=(j,r,z)=>[x+r*cos(j*TAU/20),y+r*sin(j*TAU/20),z]
  for(let i=0;i<20;i++){
    const a=p(i,.468,.296),b=p(i+1,.468,.296)
    const tip=p(i+.5,i%2?.224:.323,.381)
    paint(d,[[x,y,.39],a,b],[color,ink,cool?teal:rose])
    d.rod(a,b,.017,gilt,'metal',4)
    if(!(i%2))d.rod(tip,p(i+.5,.428,.313),.012,BRASS,'metal',4)
  }
  for(const s of sides){
    const rim=[x+s*.156,y,.418]
    for(const t of sides) {
      const tip=[x,y+t*.269,.386]
      paint(d,[[x,y,.469],rim,tip],[cool?ice:opal,color,bronze])
      d.rod(rim,tip,.015,gilt,'metal',4)
    }
    for(let j=0;j<4;j++){
      const a=x+s*(.429+.027*j),r=x+s*(span-.084*j),h=y+.199-.137*j
      const tip=[r,h+.181,.278],root=[a,h,.296]
      paint(d,[root,[r,h+.066,.272],tip],[bronze,ink,umber])
      d.rod(root,tip,.014,j%2?bronze:BRASS,'metal',4)
    }
  }
}

export function sconce(d,x,y,h){
  for(const s of sides){
    const u=x+s*.129
    d.rod([u,y,.677],[u,y+h,.677],.014,gilt,'metal',4)
    for(const k of sides){
      const v=k>0?y:y+h
      d.chain([[x,v+k*.211,.766],[x+s*.077,v+k*.074,.742],[x+s*.081,v,.743]],.012,bronze,'metal',4)
    }
  }
  d.column(x,y-.207,.623,.032,.113,bronze,'metal',.147,8)
  d.column(x,y-.229,.623,.033,.034,opal,'lamp',.041,7)
  d.column(x,y+h+.095,.624,.144,.109,bronze,'metal',.077,8)
}

// Clipped panes under the marquee, each with a pressed metal reveal.
// The hanging opal drop sits below the ribs, so the edge catches light
// at a grazing angle even before the glass is visible from the street.
export function rosette(d,x,y,z,w,b,cool,pendant=false){
  const u=w*.5,v=b*.5
  const color=cool?sea:flame,edge=cool?teal:rose,hot=cool?ice:opal
  const drop=(pendant?.142:.072)*Math.min(1,v/.37)
  const spot=(i,k,h)=>[x+cos(i*TAU/8)*u*k,y-h,z+sin(i*TAU/8)*v*k]
  const rim=(i,h)=>[x+[1,.72,0,-.72,-1,-.72,0,.72][i&7]*u,y-h,
    z+[0,1,1,1,0,-1,-1,-1][i&7]*v]
  for(let i=0;i<8;i++){
    const foot=spot(i,.205,drop*.72),side=spot(i+1,.205,drop*.72)
    const a=spot(i,i%2?.714:.903,.024),c=spot(i+1,i%2?.903:.714,.024)
    const l=rim(i,.011),r=rim(i+1,.011)
    paint(d,[l,r,c,a],[ink,edge,color,edge])
    paint(d,[foot,a,c,side],i%2?[hot,color,opal,LIGHT]:[LIGHT,opal,color,hot])
    d.rod(foot,a,.011,bronze,'metal',4)
    d.rod(a,c,.012,gilt,'metal',4)
    if(i%2)d.rod(a,l,.009,gilt,'metal',4)
  }
  const r=Math.min(u,v)*.276
  d.column(x,y-drop,z,r,.81*drop,bronze,'metal',r*1.31,8)
  d.column(x,y-drop*1.74,z,r*.28,drop*.79,tint(opal,1.36),'lamp',r*.84,8)
  if(pendant)d.column(x,y-drop*1.86,z,r*.29,.037,gilt,'metal',r*.36,8)
}

// Framed leadlight with a second coloured reveal. All the soffits share
// a common setting line, including the return over the inside of a gate.
export function coffer(d,x,y,z,w,b,cool){
  const cut=Math.min(w,b)*.135
  bar(d,x,y-.031,z,w,.047,b,bronze,cut)
  bar(d,x,y-.049,z,w-.07,.024,b-.072,ink,cut)
  rosette(d,x,y-.05,z,w-.158,b-.135,cool,true)
  for(const s of sides){
    const k=z+s*(b*.5-.056)
    d.rod([x-w*.5+cut,y-.054,k],[x+w*.5-cut,y-.054,k],.011,gilt,'metal',4)
  }
}

export function marquee(d,w,head,width,shade,cool){
  const edge=.51+shade*.735
  const v=cool?1.015:.857,depth=cool?.788:.451
  const color=cool?ice:opal
  const n=cool?7:5,cell=(width-.366)/n
  const low=head-.088
  bar(d,0,head-.038,v,width-.118,.046,depth+.094,bronze,.056)
  bar(d,0,head-.071,v,width-.196,.039,depth+.052,ink,.043)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*cell
    rosette(d,x,head-.069,v,cell-.105,depth-.04,cool,i===(n-1)*.5)
    if(i){
      const u=x-cell*.5
      bar(d,u,low-.006,v,.055,.037,depth+.079,BRASS)
      d.column(u,low-.035,v,.038,.039,color,'lamp',.049,6)
    }
  }
  for(const side of sides){
    const z=v+side*(depth*.5+.01)
    bar(d,0,low,z,width-.189,.027,.047,gilt)
    bar(d,0,head-.024,z+.029*side,width-.129,.021,.021,umber)
  }
  // A folded stripe of lacquer between the canopy and the rear wall.
  // Carry the narrow gold key line over the three corbel returns.
  const span=2*w-(cool?2.24:1.23)
  const base=cool?-.459:-.065
  bar(d,0,head-.026,.026,span+.083,.033,.936,bronze)
  bar(d,0,head-.043,.026,span,.025,.878,ink)
  for(const z of [-.377,.421]){
    bar(d,0,head-.053,z,span-.071,.017,.022,gilt)
    d.block(0,head-.045,z*.85,span-.219,.016,.023,tint(color,.469),'lamp')
  }
  const count=cool?7:3,t=span/count
  for(let i=0;i<count;i++){
    const x=t*(i-(count-1)/2)
    const l=[x-t*.497,head-.051,.018],r=[x+t*.497,head-.051,.018]
    const a=[x,head-.052,.298],b=[x,head-.052,-.268]
    paint(d,[l,a,r,b],[ink,cool?teal:rose,ink,cool?0x1d3e4f:0x582632])
    for(const s of sides){
      const p=[x+s*t*.181,head-.077,.018]
      for(const v of [a,b])d.rod(v,p,.013,BRASS,'metal',4)
    }
    d.column(x,head-.097,.018,.054,.043,opal,'lamp',.087,6)
  }
  for(let j=0;j<3;j++)for(const s of sides){
    const r=cool?.279:.208,y=head-(j+1)*r
    const end=w+.385-(3-j)*(cool?.48:.317)
    const x=s*(end+.061)
    bar(d,x,y+.002,.152,.068,r-.018,.891,bronze)
    d.panel(x,y+.111,.588,.043,r-.142,gilt,'metal')
    bar(d,x,y-.016,.079,.119,.033,.989,BRASS)
    d.rod([x,y-.016,base+.089],[x,y-.016,.501],.019,tint(color,.551),'lamp',5)
    if(j<2)bar(d,s*(end+.25),y-.017,.198,.298,.032,.346,bronze,.047)
  }
  // Individual lenses along the nose read against the shop cornice
  // without flooding the nameplate with another strip of white light.
  const bulbs=cool?37:21
  for(let i=0;i<bulbs;i++){
    const x=(i/(bulbs-1)-.5)*(width-.172)
    d.rod([x,head+.126,edge-.001],[x,head+.126,edge+.033],.037,umber,'metal',6,.029)
    d.rod([x,head+.126,edge+.029],[x,head+.126,edge+.047],.027,i%4===2?color:opal,'lamp',6,.021,true)
  }
  if(!cool)return
  const y=head+1.054
  for(let j=-9;j<=9;j++){
    const x=j*.174,h=.509-.042*Math.abs(j)
    bar(d,x,y,.578,.103,h,.124,j%2?bronze:gilt)
    d.panel(x,y+.018,.646,.023,h-.031,j%2?ice:opal,'lamp')
  }
  for(const s of sides){
    for(let j=0;j<3;j++){
      const x=s*(1.72+j*.047)
      bar(d,x,y+j*.109,.583,.061,.102,.163,BRASS)
      const w=width*.5-1.807-.362*j
      bar(d,x+s*w*.5,y+j*.109+.013,.558,w,.047,.081,j?bronze:gilt)
    }
  }
}

export function transom(d,w,base,h,span,cool){
  const inked=cool?teal:rose
  const edge=span*.5+.072,tip=w-.274,mid=base+h*.5
  if(tip-edge<.227)return
  for(const s of sides){
    const x=s*(edge+tip)*.5,b=tip-edge
    bar(d,x,base+.004,.012,b,h-.008,.147,bronze,.025)
    d.panel(x,base+.034,.091,b-.078,h-.068,ink,'metal')
    const a=s*(edge+.071),r=s*(tip-.087)
    for(const side of sides){
      const y=mid+side*h*.36
      paint(d,[[a,mid,.097],[r,y,.097],[r,mid,.097]],[ink,inked,bronze],'metal')
      stroke(d,r,y,a,mid+.031*side,.107,.023,gilt,'metal')
      stroke(d,r,mid+side*h*.186,a,mid+.012*side,.109,.016,cool?sea:flame,'lamp')
    }
    d.panel(a,mid-.046,.115,.037,.092,gilt,'metal')
    d.panel(r,mid-.103,.115,.056,.206,cool?ice:opal,'lamp')
  }
}
