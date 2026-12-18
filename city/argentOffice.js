import { sin,cos,HALF,TAU } from './draft.js'
import { crop } from './argentPrint.js'
import { patch } from './pigment.js'

const ebony=0x111528,brass=0xcc8246,patina=0x166057,copper=0x945333,gilt=0xffcc89
const dark=0x351d26,milk=0xfff3cd,pearl=0xffdf9c,jade=0x8efcd6,ruby=0x9a2834
const sides=[-1,1]

function greenShade(d) {
  // Ribbed, curved cased glass with a white lining, hung between two forks.
  d.column(0,0,0,.129,.025,brass,'metal',.117)
  d.column(0,.026,0,.096,.021,ebony,'metal',.073)
  d.column(0,.047,0,.041,.254,brass,'metal',.017,10)
  d.column(0,.07,0,.027,.052,gilt,'metal',.044,10)
  for(const s of sides){
    const end=s*.231
    d.chain([[0,.25,0],[s*.066,.297,0],[s*.184,.303,0],[end,.367,0],[end,.452,0]],.009,gilt,'metal',5)
    d.rod([end,.453,0],[end-s*.044,.453,0],.028,brass,'metal',7)
  }
  d.block(0,.39,0,.384,.086,.153,milk,'diffuser',.038)
  for(let i=0;i<11;i++){
    const a=-.54+i*.35,b=a+.35
    const pt=(x,a)=>[x,.411+.119*sin(a),.126*cos(a)]
    const c1=[0x056752,0x09a476,0x0c7868,0x0d745f,0x1b9174,0x40c497,0x4bf3c2,0x348d7a,0x106459,0x047163,0x034237][i]
    patch(d,[pt(-.201,a),pt(.201,a),pt(.201,b),pt(-.201,b)],[patina,c1,c1,0x137758])
    for(const s of sides)d.rod(pt(s*.193,a),pt(s*.193,b),.005,brass,'metal',4)
  }
  d.rod([.148,.401,.055],[.148,.212,.055],.003,gilt,'metal',4)
  d.ball(.148,.211,.055,.011,.017,.011,brass,'metal',6)
  d.panel(0,.256,.168,.54,.278,0x369778,'bloom',[[0,0],[1,0],[1,1],[0,1]])
}
function ticker(d,col){
  for(const [y,w,h,colour,k='metal'] of [[0,.217,.061,dark],[.061,.211,.024,brass],[.085,.19,.121,ebony],[.206,.193,.026,gilt],[.232,.183,.276,0x99b5be,'crystal']]){
    d.column(0,y,0,w,h,colour,k,w,18)
  }
  d.ball(0,.51,0,.183,.141,.183,0xc5bca2,'crystal',13)
  for(const s of sides){
    d.column(s*.122,.236,0,.046,.203,brass,'metal',.033,7)
    d.rod([.077*s,.438,.002],[.137*s,.438,.002],.119,brass,'metal',13)
    d.rod([.137*s,.438,.002],[.157*s,.438,.002],.071,dark,'metal',13)
  }
  d.rod([-.076,.438,.002],[.076,.438,.002],.09,0xffd885,'shade',10)
  d.column(0,.651,0,.059,.011,brass,'metal')
  d.ball(0,.68,0,.033,.037,.033,col,'metal',8)
  for(const s of sides)d.column(s*.17,.212,.027,.01,.273,gilt,'metal',.01,5)
  for(let i=0;i<8;i++){
    const a=TAU*i/8
    d.column(.182*sin(a),.103,.182*cos(a),.014,.09,col,'metal',.014,4)
  }
  // Printed ribbon looping over the edge of the marble ledge.
  const ribbon=t=>[.36*(sin(t*2.1)-.69*t),.351-.35*t+.156*sin(TAU*t),.046+.481*t]
  const pt=(x,t)=>{const [u,v,w]=ribbon(t);return [u+x,v,w]}
  for(let i=0;i<18;i++){
    const a=i/18,b=(i+1)/18
    d.face([pt(-.035,a),pt(.035,a),pt(.035,b),pt(-.035,b)],pearl,'shade')
    d.rod(pt(-.021,a),pt(.021,a),.003,ebony,'metal',3)
  }
}
function books(d,s,i) {
  for(let j=0;j<=3;j++){
    const color=[dark,patina,brass,ruby][(j+i)%4]
    d.at(.08*j,.057*j,0,s*(j-.94)*.098,()=>{
      d.block(0,.001,0,.283,.055,.238,color,'metal',.008)
      d.block(0,.009,.008,.274,.04,.232,0xefd39b,'stone')
      d.block(-.119,.008,.116,.042,.036,.026,dark,'metal')
      d.panel(-.119,.01,.131,.021,.025,gilt,'metal')
    })
  }
}
function slip(d){
  d.block(0,.001,0,.291,.021,.272,0x9c7a65,'metal')
  d.block(0,.022,0,.288,.004,.273,0xfaddaf,'slab')
  for(let j=0;j<12;j++){
    const w=j%3?.121:.193
    d.block(w*.5-.111,.0265,j*.016-.08,w,.0007,.003,ebony,'metal')
  }
  d.block(-.057,.027,-.092,.124,.001,.012,ruby,'metal')
  d.rod([.031,.034,.146],[.107,.034,-.044],.005,ebony,'metal')
  d.rod([.107,.034,-.044],[.112,.034,-.057],.005,gilt,'metal',5,.001)
}

export function backOffice(ctx,d,i) {
  for(const s of sides) {
    const x=s*1.416
    d.at(x,1.233,-.152,-s*.213,()=>{
      if(s===1)greenShade(d)
      else ticker(d,i===1?jade:pearl)
    })
    d.at(s*.831,1.225,-.123,.073*s,slip)
    d.at(s*2.021,1.228,-.186,-s*.213,()=>books(d,s,i))
    d.block(2.337*s,1.261,-1.88,.714,2.098,.551,dark,'metal',.023)
    for(let k=0;k<10;k++){
      d.block(2.337*s,1.288+.21*k,-1.585,.648,.163,.055,k%2?copper:brass,'metal',.013)
      d.block(2.337*s,1.308+.21*k,-1.538,.19,.108,.045,ebony,'metal')
      d.panel(2.337*s,1.329+.21*k,-1.511,.15,.064,pearl,'diffuser')
    }
    // A folded, deco-pressed corner escutcheon beside each teller.
    const l=s*2.733
    d.block(l,1.315,.043,.269,1.846,.204,ebony,'metal',.028)
    d.panel(l,1.387,.149,.193,1.683,gilt,'diffuser')
    for(let j=0;j<4;j++)d.block(l,1.731+j*.291,.155,.266,.029,.104,copper,'metal')
    for(let j=-1;j<=1;j++)d.block(l+j*.076,1.351,.187,.014,1.737,.031,brass,'metal')
    for(let k=0;k<2;k++)d.block(l,1.321+k*1.729,.183,.367,.108,.327,gilt,'metal',.04)
  }
  d.block(0,3.21,-1.478,5.367,.137,1.722,dark,'metal')
  d.block(0,3.152,-1.056,4.135,.073,.382,ivoryTint(i),'diffuser')
  d.panel(0,2.516,-.176,.911,.613,0x704129,'argent',crop(1024,0,1024,1024))
  d.block(0,2.362,-.177,1.349,.072,.327,brass,'metal')
  // Inset light and upright edge handles visible by the customer's hand.
  for(const s of sides){
    d.rod([s*.666,1.286,-.087],[s*.666,2.352,-.087],.026,gilt,'metal')
    d.block(.42*s,.839,.065,.819,.019,.039,0xf7b666,'shade')
  }
  const [x,y,z]=d.world(1.375,1.54,.126)
  ctx.lights.push({x,y,z,radius:2.011,strength:.634,color:0x51e8aa})
}
function ivoryTint(i){return i===1?0xffdfa1:0xe8b170}

export function lustre(ctx,d) {
  // Stacked rings of etched flint glass. Stays above the normal sight line.
  for(const [r,h,a,b] of [[1.67,5.391,.458,0xfde8ab],[1.284,5.002,.52,0xe9bf89],[.87,4.771,.446,0xfcca75],[.503,4.521,.48,0xffcc83]]){
    d.column(0,h+a,0,r+.063,.062,brass,'metal',r+.041,28)
    d.column(0,h,0,r*.908,a,b,'diffuser',r,28)
    d.column(0,h-.063,0,r*.916,.064,brass,'metal',r*.927,28)
    for(let j=0;j<28;j++){
      const u=j*TAU/28,x=sin(u),z=cos(u)
      d.rod([x*r*.912,h-.019,z*r*.912],[x*r,h+a,z*r],.013,copper,'metal',5,.023)
      if(j%2===0) {
        const v=u+.113,p=[sin(v)*r*.926,h,cos(v)*r*.926]
        d.rod(p,[p[0],h-.192,p[2]],.047,j%4?pearl:jade,'shade',5,.001)
      }
    }
  }
  d.column(0,4.274,0,.163,.208,brass,'metal',.374,16)
  d.ball(0,4.203,0,.135,.176,.135,jade,'diffuser',9)
  for(let j=0;j<8;j++){
    const a=j*TAU/8
    d.rod([1.702*sin(a),5.881,1.702*cos(a)],[.472*sin(a),6.472,.472*cos(a)],.021,brass,'metal')
  }
  glowSupport(ctx,d)
}
function glowSupport(ctx,d) {
  const [x,y,z]=d.world(0,3.672,0)
  ctx.lights.push({x,y,z,color:0xffba70,radius:7.812,strength:1.286})
  for(let j=0;j<4;j++)d.at(0,0,0,j*HALF,()=>{
    d.panel(0,3.392,.024,5.497,3.34,0x73370d,'bloom',[[0,0],[1,0],[1,1],[0,1]])
  })
}
