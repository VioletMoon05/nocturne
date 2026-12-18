import {HALF,sin,cos} from './draft.js'

const deep=0x10172c,slate=0x283c58,ink=0x170e1a,leather=0x591f29
const oak=0x643933,bronze=0x87512e,brass=0xb47b50,edge=0xe6ad68,gold=0xffbc65
const cream=0xffe5ac,teal=0x276368
const sides=[-1,1]

// Rolled green glass and two end cheeks on a small reading lamp.
function desk({line,block,panel,show,face},x,y,z,w){
  const end=x+.165
  block(x,y,z-.128,w,.068,.364,oak)
  show(-1,x,y+.006,z+.059,w,.014,.794,gold)
  for(let j=0;j<3;j++){
    const h=y+.068+j*.068
    block(x-.267+j*.028,h,z-.072,.293,.068,.156,j===1?leather:bronze)
  }
  line([end,y,z],[end,y+.464,z],.027,brass)
  const arch=(i,s)=>[end+s*.216,y+.433+.127*sin(i*HALF/2),z-.125*cos(i*HALF/2)]
  for(let i=0;i<4;i++){
    panel(38,[arch(i,-1),arch(i,1),arch(i+1,1),arch(i+1,-1)],.931,0x3de9ac)
    for(const s of sides){
      const edge=[arch(i,s),arch(i+1,s),[end+s*.216,y+.405,z]]
      face(s<0?edge:edge.reverse(),brass)
    }
  }
  panel(-1,[arch(0,-1),arch(0,1),arch(4,1),arch(4,-1)],2.341,cream)
}

// A small and a tall reading bay on the two sides of Arcadia. The
// outer hinges are turned to catch a view up the avenue. At the south
// end the roof clears both the stair landing and its drop ladder.
function bay(t,width,roof,depth) {
  const {face,line,panel,glow}=t
  const r=width*.5,angle=.882,low=6.923,seat=7.38,top=roof-.407
  const tall=roof>11,n=tall?3:2
  const trim=tall?leather:teal
  const edges=[[-r,.118],[-r,depth-angle]]
  for(let j=0;j<=n;j++)edges.push([(r-angle)*(j*2/n-1),depth])
  edges.push([r,depth-angle],[r,.118])
  for(let i=0;i<edges.length-1;i++){
    const [x,z]=edges[i],[u,v]=edges[i+1]
    const side=i===0||i===edges.length-2,turn=i===1||i===edges.length-3
    const point=(a,b)=>(y,l=0)=>[a+(Math.abs(a)===r?Math.sign(a)*l:0),y,b+l]
    const a=point(x,z),b=point(u,v)
    const normal=(p,y)=>[p,y,.041]
    const strip=(y,l,h,k=l)=>[a(y,l),b(y,l),b(h,k),a(h,k)]
    const beam=(y,l,s,c)=>line(a(y,l),b(y,l),s,c)
    const apron=(y,h,l,c)=>face(strip(y,l,h),c)
    if(!side){
      const base=[normal(x,low),normal(u,low),b(low,.247),a(low,.247)]
      face(base,ink)
      panel(13,base.map(([x,y,z])=>[x,y-.016,z]),.519,0xffddbc)
      face([normal(x,roof),normal(u,roof),b(roof,.132),a(roof,.132)].reverse(),slate)
      // Standing seams turn down over the rolled lip.
      line(normal(x,roof+.024),a(roof+.024,.167),.026,bronze)
      if(i===edges.length-3)line(normal(u,roof+.024),b(roof+.024,.167),.026,bronze)
    }
    apron(low,seat,.183,trim)
    panel(turn?21:30,strip(low+.077,.203,seat-.086),.982)
    beam(low+.031,.196,.054,edge)
    beam(seat-.067,.198,.054,brass)
    face(strip(seat-.046,.177,seat+.043,-.391),deep)
    if(side) {
      apron(seat-.013,top,-.204,oak)
    }else{
      if(turn){
        panel(26,strip(seat-.024,.029,top+.036),.987)
      }else{
        const focus=i===(tall?3:2)
        const room=focus?0:tall&&i===4?1:32
        panel(room,strip(seat-.063,-.441,top+.071),focus?1.754:1.319,0xffeddb,i%2===0)
        if(focus||room===1){
          panel(focus?4:6,strip(seat,-.319,seat+Math.min(top-seat,2.281)),.838,0xffdec4)
        }
        if(focus)desk(t,(x+u)*.5,seat+.521,depth-.128,u-x)
        panel(7,strip(seat+.019,.031,top),1.1)
      }
      if(tall){
        panel(39,strip(top-1.548,.061,top-.023),.901)
        beam(top-1.568,.064,.059,brass)
      }
      panel(22,strip(seat,.043,seat+.463),.596)
    }
    line(a(seat,.047),a(top,.047),.093,trim)
    line(a(seat,.129),a(top,.129),.03,edge)
    beam(seat+.49,.091,.043,brass)
    face(strip(top-.096,-.477,top,.183),oak)
    apron(top,roof,.179,deep)
    panel(turn?21:20,strip(top+.027,.196,roof-.115),.781)
    beam(roof-.057,.143,.071,brass)
    panel(-1,strip(top+.021,.202,top+.057),1.786,cream)
  }
  for(const s of sides){
    const x=s*(r-angle),a=[x,low,.265],b=[x,low,depth+.189]
    line(a,b,.089,slate)
    line([x,seat,.189],b,.044,brass)
    glow(x,low-.038,depth-.119,gold,2.233,.157)
  }
}

// Three runs of folded sheet bronze share a central spine like an open
// binding. The edge turns back to the wall beyond each block of letters.
function folio({face,block,panel,line,show}){
  block(0,6.881,.881,8.355,.243,1.916,slate)
  show(29,0,6.918,1.846,8.291,.163,.859)
  show(-1,0,7.024,1.865,8.257,.032,1.63,gold)
  for(const s of sides) {
    const span=s>0?3.71:4.221
    const x=s*4.067
    for(const [y,h] of [[7.062,1.383],[9.807,1.19]]){
      block(x,y,.854,.192,h,.983,leather)
      show(29,x,y+.021,1.359,.176,h-.049,1.161)
      show(-1,x,y+.123,1.369,.037,h-.214,1.449,cream)
    }
    for(let j=0;j<3;j++){
      const root=11.031+j*.123,depth=1.509-j*.146
      const node=(u,dy=0,dz=0)=>[
        s*u*(span-j*.187),
        root+.134*u+(.232+j*.174)*sin(.878*u*Math.PI)+dy,
        depth+.224*sin(u*Math.PI)+dz]
      for(let k=0;k<6;k++){
        const a=k/6,b=(k+1)/6
        const side=p=>s>0?p:p.reverse()
        const back=p=>[p[0],p[1],.147]
        const u=node(a),v=node(b)
        face(side([back(u),back(v),v,u]),oak)
        face(side([u,v,node(b,.163),node(a,.163)]),j===1?brass:leather)
        face(side([node(a,.163),node(b,.163),back(node(b,.163)),back(node(a,.163))]),j===2?teal:bronze)
        panel(-1,side([node(a,.019,.016),node(b,.019,.016),node(b,.054,.016),node(a,.054,.016)]),j===2?1.632:.956,j===2?cream:gold)
      }
      const u=node(1),v=node(1,.163)
      face(s>0?[v,u,[u[0],u[1],.134],[v[0],v[1],.134]]:[u,v,[v[0],v[1],.134],[u[0],u[1],.134]],brass)
      line(node(1,.024),[u[0],u[1],.141],.047,edge)
    }
  }
  block(0,10.892,.872,.544,.773,1.641,teal)
  show(21,0,10.913,1.707,.529,.713,1.126)
  for(let i=-1;i<=1;i++){
    const h=i?.521:.879
    block(i*.142,11.646,.819,.095,h,1.395,slate)
    show(-1,i*.142,11.671,1.531,.059,h-.07,1.394,gold)
  }
}

export function streetFolio(d,t) {
  d.at(35,0,0,-HALF,()=>{
    for(const [z,width,roof,depth] of [[8.796,4.646,10.017,1.906],[-8.471,5.704,11.948,2.391]]){
      const close=t.bounds()
      d.at(z,0,0,0,()=>bay(t,width,roof,depth))
      close()
    }
    const close=t.bounds()
    d.at(-.316,0,0,0,()=>folio(t))
    close()
  })
}
