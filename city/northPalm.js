import { TAU, sin, cos, tint, random } from './draft.js'
import { wheel } from './movement.js'
import { arc,bend } from './terminalCraft.js'
import { dark,blue,jade,bronze,brass,pearl,celadon,sides,sign,poster,strip,glow,opal,bulbs,prism } from './northCraft.js'
const petal=0xff6584, pink=0xff9e98, magenta=0xe12c6a, ruby=0x611d44, opalGreen=0x239782
const pi=Math.PI

// The neck follows a ribbon of smoothly curved sections in the display
// window. Its two folds have separate values: enamel and the brass return.
function neck(d,j) {
  // Keep both heads below the rail soffit when viewed along the block.
  const curve=[[6.692,7.655,.399],[6.019,7.776,.296],[5.719,8.079,.207],
    [5.683,8.461,.186],[5.918,8.801,.165],[6.467,9.064,.152],[6.755,9.299,.149],
    [6.854,9.621,.143],[6.762,9.943,.139],[6.542,10.151,.176],[6.181,10.213,.208],[5.81,10.077,.244]]
  const edges=[[],[],[]]
  for(let i=0;i<curve.length;i++){
    const [u,v,r]=curve[i],a=curve[Math.max(0,i-1)],b=curve[Math.min(i+1,curve.length-1)]
    const t=Math.atan2(b[1]-a[1],b[0]-a[0])
    for(const k of [-1,0,1])edges[k+1].push([j*(u-sin(t)*k*r),v+cos(t)*k*r,k===0?1.496:1.284])
    for(let k=0;k<2&&i>0;k++){
      const e=edges[k],f=edges[k+1],p=[e[i-1],e[i],f[i],f[i-1]]
      d.face(j>0?p:p.reverse(),k===0?petal:pink,'diffuser')
    }
  }
  for(const k of [0,2])bend(d,edges[k],.048,k?pearl:bronze,k?'lamp':'metal',false)
  d.ball(j*5.761,10.099,1.392,.459,.313,.162,petal,'diffuser',12)
  wheel(d,j*5.778,10.153,1.569,.114,.057,brass,'metal',12)
  wheel(d,j*5.778,10.153,1.592,.073,.057,dark,'metal',10)
  wheel(d,j*5.751,10.196,1.627,.026,.031,pearl,'lamp',6)
  d.rod([j*5.522,10.109,1.429],[j*5.11,9.817,1.419],.191,pearl,'diffuser',8,.181)
  d.rod([j*5.11,9.817,1.419],[j*5.055,9.272,1.417],.183,dark,'metal',8,.022)
}
function plumes(d,j) {
  d.ball(7.071*j,7.453,1.238,1.427,.771,.353,magenta,'diffuser',16)
  for(let i=0;i<8;i++){
    const x=9.746-.247*i,y=6.964+i*.417
    const A=[6.016*j,7.571,.968+i*.102],B=[x*j,y,1.121+i*.098]
    const P=[(x-.516)*j,y+.289,1.311+i*.089],Q=[(x-1.428)*j,y+.087-.235*i,1.698+i*.031]
    const R=[(x-.817)*j,y-.271,1.194+i*.083]
    const side=q=>j>0?q:q.reverse()
    d.face(side([A,Q,P]),i%2?pink:petal,'diffuser')
    d.face(side([P,Q,B]),pearl,'diffuser')
    d.face(side([A,R,Q]),i%2?ruby:magenta,'diffuser')
    d.face(side([R,B,Q]),i%2?magenta:petal,'diffuser')
    strip(d,P,B,brass,.039)
    strip(d,A,Q,brass,.041)
    strip(d,Q,B,pink,.028,true)
  }
  d.chain([[j*7.254,7.063,1.222],[j*7.208,6.056,1.141],[j*7.143,4.378,.722]],.061,brass,'metal',6)
  d.chain([[j*6.769,7.041,1.204],[j*6.162,5.578,1.093],[j*7.114,5.4,1.064]],.076,petal,'diffuser',6)
}
function frond(d,x,y,z,angle,length,bend,c) {
  const p=(t,r)=>[x+length*(t*sin(angle)+r*cos(angle)),y+length*(t*cos(angle)-r*sin(angle)-t*t*bend),z+.417*t]
  for(let k=0;k<8;k++){
    const t=k*.125,v=t+.125
    const a=p(t,0),b=p(v,0)
    strip(d,a,b,c,.024)
    if(k===0)continue
    for(const j of sides){
      const u=p(v+.093,.137*j*sin(pi*t))
      const q=[a,u,b]
      d.face(j<0?q.reverse():q,tint(c,j>0?.64:.87),'diffuser')
    }
  }
}
function orchids(d,x,y,z,r) {
  const pet=(a,b)=>[x+r*b*sin(a),y+r*b*cos(a),z+b*.097]
  for(let i=0;i<5;i++){
    const a=i*TAU/5
    const p=[pet(a,.01),pet(a+.476,.573),pet(a,.98),pet(a-.476,.742)]
    d.face(p,i%2?petal:pink,'diffuser')
  }
  d.ball(x,y,z+.032,.19*r,.19*r,.085,pearl,'lamp',6)
}
function planter(ctx,d,j) {
  const r=random(j<0?5361:9022)
  for(let k=0;k<2;k++){
    const x=j*(4.107+k*4.072)
    d.block(x,.272,.098,3.897,.738,.462,blue,'metal',.139)
    d.block(x,.963,.099,3.958,.108,.539,brass,'metal',.136)
    for(let i=-4;i<=4;i++)
      prism(d,x+.381*i,.644,.343,.128,.214,bronze,i%2?celadon:pearl)
    for(let n=0;n<3;n++){
      const u=x-.936+n*.941
      for(let i=-2;i<=2;i++)
        frond(d,u,1.024,.12,i*.462,1.257+r()*.951,.291+r()*.093,[0x52c39a,opalGreen,0x277865][n])
      for(let i=0;i<3;i++)orchids(d,u+.721*(r()-.5),1.239+r()*.489,.64,.124+r()*.212)
    }
    for(let k=0;k<2;k++){
      const u=x+(k?1:-1)*1.427
      strip(d,[u,5.894,-.26],[u,3.774,-.26],bronze,.019)
      opal(ctx,d,u,3.463,-.26,.503,.208,k?pink:pearl,0)
    }
  }
}
export function palmCourt(ctx,d) {
  // This smaller conservatory beneath the Lark is a separate business
  // from the glasshouse further west at the Vander intersection.
  d.block(0,6.778,.516,14.793,1.994,.36,jade,'metal',.091)
  sign(d,'PALM COURT',0,6.936,.841,10.881,1.756,ruby)
  for(const y of [6.779,8.737]){
    d.block(0,y,.926,11.611,.067,.101,brass,'metal')
    bulbs(d,0,y+.03,.984,11.363,29,celadon,.041)
  }
  arc(d,0,4.387,.424,2.176,2.24,.066,petal,'lamp',23)
  for(let i=-5;i<=5;i++){
    const a=i*.282
    strip(d,[.233*sin(a),4.397+.21*cos(a),.379],[1.854*sin(a),4.406+1.94*cos(a),.365],brass,.027)
  }
  d.block(0,4.187,1.372,5.874,.484,2.483,jade,'metal',.47)
  for(const y of [4.164,4.635])d.block(0,y,1.399,5.961,.064,2.52,brass,'metal',.479)
  for(const j of sides)bulbs(d,j*1.909,4.399,2.675,1.016,5,pearl,.051)
  sign(d,'ALL NIGHT',0,4.32,2.682,2.629,.56,jade)
  for(const j of sides) {
    const x=8.426*j
    d.block(x,8.803,.131,4.167,.316,.821,bronze,'metal')
    d.block(j*10.087,6.891,.256,.614,3.451,.716,jade,'metal',.107)
    for(let k=0;k<5;k++){
      const u=j*(7.015+k*.683)
      d.block(u,9.145,.237,.258,3.104-k*.421,.389,jade,'metal')
      d.block(u,9.19,.443,.063,2.834-k*.415,.054,celadon,'lamp')
      d.ball(u,12.25-k*.421,.244,.141,.161,.144,pearl,'diffuser',6)
    }
    for(const y of [4.424,5.982])d.block(j*6.183,y,.349,8.294,.067,.109,brass,'metal')
    for(let n=0;n<2;n++)arc(d,j*(4.127+n*4.119),4.377,.411,1.978,2.073,.05,celadon,'lamp',16)
    d.block(x,4.322,.814,3.629,.194,1.296,bronze,'metal',.031)
    poster(d,j>0?'lily':'cargo',j*5.284,2.706,.228,.841)
    strip(d,[j*1.611,6.498,.46],[j*1.611,4.681,2.524],bronze,.03)
    opal(ctx,d,j*2.472,3.787,1.753,.614,.164,pearl,1.847)
    planter(ctx,d,j)
    neck(d,j)
    plumes(d,j)
    for(const [u,v] of [[6.39,9.638],[8.1,7.819],[7.5,1.881]])
      glow(ctx,d,u*j,v,1.866,petal,6.842,8.616,1.423,.26)
  }
  for(let n=0;n<5;n++){
    const x=(n-2)*1.57,v=9.34+.29*Math.abs(n-2)
    strip(d,[x,10.444,2.86],[x,v+.341,2.86],bronze,.027)
    opal(ctx,d,x,v,2.86,.369,.164,celadon,0)
  }
  // Leaded skylight mirrored into the soffit of the existing rail mouth.
  // Viewed from the near pavement this is the underside, not a billboard.
  const q=(a,t,y)=>[3.734*t*cos(a),y,3.183+1.968*t*sin(a)]
  d.block(0,10.166,3.182,8.353,.111,5.349,jade,'metal')
  for(let k=0;k<22;k++){
    const a=k*TAU/22,b=(k+1)*TAU/22
    const u=q(a,.212,10.076),v=q(b,.212,10.076),w=q((a+b)*.5,.79,10.135)
    d.face([u,w,v],k%2?opalGreen:0x164766,'diffuser')
    d.face([u,q(a,.991,10.091),w],k%2?jade:0x4e9f90,'diffuser')
    d.face([v,w,q(b,.991,10.091)],jade,'metal')
    strip(d,q(a,.149,10.035),q(a,1,10.06),brass,.027)
    strip(d,q(a,1,10.06),q(b,1,10.06),bronze,.048)
  }
  d.column(0,9.962,3.183,.493,.121,bronze,'metal',.568,12)
  d.column(0,9.911,3.183,.349,.063,pearl,'diffuser',.421,12)
  glow(ctx,d,0,7.938,.961,ruby,8.429,9.628,1.973,.159)
  ctx.nav.air(-24,4.241,-177.443,5.948,.697,2.607)
  for(const j of sides)ctx.nav.air(-24+7.783*j,7.046,-177.973,5.801,4.368,1.685)
}
