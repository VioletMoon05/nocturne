import { TAU, cos, sin, tint, rounded } from './draft.js'
import { lamp } from './ornament.js'
import { spot } from './pigment.js'
import { enamel } from './plazaInlays.js'

const pair=[-1,1],ink=0x0c1427,jade=0x193936,patina=0x2e5a58
const copper=0x744238,brass=0xb27845,pearl=0xffdf9f,honey=0xff975e,night=0x271627

function letters(d,cut){
  // Returning brass tubes sit on a dark raised letter and its retaining
  // clips. The amber halo just behind them stays tied to the enamel sign.
  const A=[[[0,0],[.365,1.096],[.724,0]],[[.145,.38],[.585,.38]]]
  const P=[[0,0],[0,1.094],[.367,1.094]]
  for(let i=1;i<=9;i++){
    const a=Math.PI*i/9
    P.push([.367+.319*sin(a),.801+.293*cos(a)])
  }
  P.push([0,.508])
  const alphabet=[[P],[[[0,1.096],[0,0],[.627,0]]],A,
    [[[.013,1.084],[.667,1.084],[.018,0],[.692,0]]],A]
  for(let i=0;i<5;i++){
    const u=(i-2)*1.093-.357
    for(const path of alphabet[i]){
      const at=(v,z)=>[u+v[0],4.228+v[1],z]
      const p=path.map(v=>at(v,.991))
      d.chain(path.map(v=>at(v,.917)),.084,brass,'metal',7)
      d.chain(path.map(v=>at(v,.945)),.069,night,'metal',7)
      d.chain(p,.043,pearl,'lamp',8)
      for(const j of [0,path.length-1]){
        d.ball(...p[j],.044,.044,.044,pearl,'lamp',6)
        d.rod(at(path[j],.846),at(path[j],.964),.057,copper,'metal',6)
      }
    }
    spot(d,u+.321,4.713,.87,.976,.87,0x583620,true,13)
    cut('letters')
  }
  enamel(d,'vendor',0,3.709,.867,1.731,.306,tint(0xffffff,1.217))
  for(const s of pair){
    for(let k=-1;k<=1;k++){
      const w=1.613-.163*Math.abs(k)
      d.panel(s*1.912,3.839+.059*k,.877,w,.021,k?brass:pearl,k?'metal':'shade')
    }
  }
}

function heading(ctx,d,cut){
  d.block(0,3.604,.513,6.339,2.064,.667,ink,'marble',.136)
  for(const [y,w,t,c] of [[3.568,6.241,.063,copper],[4.012,6.043,.038,brass],[5.489,6.209,.036,brass],[5.561,6.372,.151,copper]]){
    d.block(0,y,.729,w,t,.437,c,'metal',.082)
  }
  cut(null)
  lamp(ctx,...d.world(0,4.736,1.322),0xffbd72,4.914,.112,6.822,.793,'plate')
  letters(d,cut)
  cut(null)
  for(const s of pair){
    for(let j=0;j<4;j++){
      const x=s*(2.832+.102*j),h=1.341-.121*j
      d.block(x,4.11,.747,.081,h,.477,j%2?copper:brass,'metal',.028)
      if(j%2)continue
      d.rod([x,4.138,.991],[x,4.026+h,.991],.019,honey,'shade',5)
    }
    for(let j=0;j<5;j++){
      const u=s*(.437+.571*j)
      const a=[u*.33,5.641,.988],b=[u,6.583-.134*j,.783]
      d.rod(a,b,.046,brass,'metal',5,.027)
      d.ball(...b,.062,.081,.064,j%2?brass:pearl,j%2?'metal':'shade',6)
    }
  }
  d.solid(0,3.295,1.003,rounded(6.081,2.139,.337,5),.232,jade,'metal')
  d.solid(0,3.311,1.027,rounded(6.166,2.171,.358,5),.043,brass,'metal')
  d.solid(0,3.463,1.029,rounded(6.141,2.21,.351,5),.033,copper,'metal')
  for(const k of pair){
    d.rod([2.844*k,3.496,1.786],[2.952*k,4.175,.717],.051,copper,'metal',6)
    d.rod([2.917*k,3.496,1.831],[3.126*k,4.548,.652],.041,brass,'metal',5)
    d.ball(2.865*k,3.476,1.773,.095,.108,.094,brass,'metal',8)
    for(const u of [2.844,1.394]){
      d.block(u*k,3.204,1.116,.109,.116,1.763,copper,'metal')
      d.block(u*k,3.197,1.105,.033,.016,1.789,brass,'metal')
    }
    const tag=k<0?'wire':'hours'
    d.block(2.062*k,1.079,.155,.549,.783,.272,ink,'metal',.04)
    d.block(2.062*k,1.094,.289,.523,.756,.042,brass,'metal',.005)
    enamel(d,tag,2.062*k,1.12,.317,.465,.713)
    for(const y of [1.163,1.793])for(const u of pair)
      d.ball(2.062*k+.216*u,y,.322,.011,.011,.013,brass,'metal',5)
    d.panel(k*2.068,1.884,.147,.617,1.326,jade,'marble')
    for(const offset of [-.298,-.243,.243,.298])d.column(k*2.068+offset,1.833,.154,.016,1.376,brass,'metal',.022,5)
    for(let j=-4;j<=4;j++){
      const u=k*2.068+j*.05,h=2.613-.094*Math.abs(j)
      d.rod([2.068*k,1.914,.185],[u,h,.186],.014,j%2?copper:brass,'metal',4,.019)
    }
    d.column(k*2.531,1.678,.26,.16,.172,copper,'metal',.111,8)
    d.column(k*2.531,2.769,.268,.146,.151,brass,'metal',.09,8)
    for(const v of [-.093,.093])d.rod([2.531*k+v,1.791,.338],[2.531*k+v,2.811,.374],.018,copper,'metal',5)
  }
  for(let k=-1;k<=1;k++){
    const x=k*2.119,w=k?1.331:2.653
    const f=x-w*.5,t=x+w*.5
    d.face([[f,3.271,.418],[t,3.271,.418],[t,3.271,1.934],[f,3.271,1.934]],k?0xde977a:0xffdfb6,'plaza',d.materials.plazaUV.glass)
    for(const y of [.383,1.987])d.block(x,3.222,y,w,.093,.081,brass,'metal')
  }
  cut(null)
  for(let k=-11;k<=11;k++){
    const x=.236*k
    d.rod([x,3.409,2.066],[x,3.409,2.117],.043,brass,'metal',6)
    d.ball(x,3.409,2.129,.032,.033,.038,pearl,'lamp',6)
    cut('fringe')
  }
  spot(d,0,.132,1.828,3.177,1.771,0x8e361b)
  spot(d,0,.135,1.419,1.803,1.146,0x8c4826)
}

// A tailored outer cover tracks the nine scallops already fitted to the
// shop. Keep the old lining visible below. The ribs return into a brass
// pocket at the edge of each fabric panel.
function stripedSilk(d,sign){
  const origin=7.5*sign-4.188,w=8.376/9
  for(let i=0;i<9;i++){
    const x=origin+w*i
    const at=(u,j)=>{
      const a=j*Math.PI/16
      return [x+w*u,2.922+1.339*cos(a),.157+1.759*sin(a)]
    }
    const cloth=i%2?0x890f34:0x47172d
    for(let j=0;j<8;j++){
      d.face([at(0,j+1),at(1,j+1),at(1,j),at(0,j)],cloth,'brocade')
      if(i||sign===1)d.rod(at(0,j),at(0,j+1),.014,brass,'metal',4)
    }
    const lip=[[0,2.928],[0,2.759],[.351,2.609],[.649,2.609],[1,2.759],[1,2.928]]
      .map(([u,y])=>[x+u*w,y,1.919])
    d.face(lip,cloth,'brocade')
    d.chain(lip.slice(1,-1),.016,brass,'metal',4)
    enamel(d,'foil',x+.5*w,2.727,1.931,.512,.173,tint(0xffffff,i%2?.937:.716))
    if(i%3===1)for(const u of [.187,.813])d.ball(x+u*w,2.831,1.943,.021,.023,.019,honey,'shade',6)
  }
  d.rod([origin,2.922,1.917],[origin+8.376,2.922,1.917],.028,copper,'metal',6)
  d.rod([origin,2.932,1.942],[origin+8.376,2.932,1.942],.008,pearl,'shade',4)
  for(const s of pair){
    const x=7.5*sign+4.158*s
    d.rod([x,2.64,.207],[x,2.886,1.906],.041,copper,'metal',6)
    d.rod([x,2.601,.347],[x,2.884,1.122],.024,brass,'metal',6)
    d.rod([x,2.518,.231],[x,2.971,.229],.045,brass,'metal',5)
  }
}

function surround(d,x,y,h){
  // All of the metal below the blind sits within the 425 mm shopfront
  // return. The rim stays outside the clear portion of the live plate.
  for(const s of pair){
    const u=x+s*1.231
    d.panel(u,y,.234,.081,h,patina,'marble')
    d.block(u,y,.282,.037,h,.042,brass,'metal',.009)
    for(const v of [y+.036,y+h-.054])d.ball(u,v,.318,.019,.019,.017,brass,'metal',6)
    for(const v of [1.228,2.011])d.block(u,v,.274,.061,.083,.114,copper,'metal',.018)
  }
  d.block(x,.133,.223,2.635,.271,.196,jade,'marble',.031)
  d.block(x,.404,.304,2.677,.047,.143,copper,'metal',.018)
  enamel(d,'sill',x,.163,.338,2.464,.212,tint(0xffffff,.758))
}

function lamps(d,x){
  d.rod([x,3.197,.362],[x,3.197,1.063],.026,copper,'metal',5)
  d.column(x,3.089,1.063,.044,.784,copper,'metal',.038,6)
  d.column(x,3.181,1.063,.088,.143,brass,'metal',.048,6)
  d.column(x,3.046,1.063,.294,.143,jade,'metal',.067,10)
  d.column(x,3.017,1.063,.301,.036,brass,'metal',.287,10)
  d.ball(x,3.035,1.063,.169,.143,.171,pearl,'lamp',8)
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    d.rod([x+.287*cos(a),3.051,1.063+.287*sin(a)],
      [x+.066*cos(a),3.196,1.063+.066*sin(a)],.013,copper,'metal',4)
  }
  spot(d,x,.14,1.034,1.282,.832,0x633019)
}

function lightwell(d,x,n){
  d.block(x,4.37,.262,2.781,1.558,.752,jade,'marble',.098)
  enamel(d,['bud','fern','rose'][n],x,4.537,.652,2.509,1.236,tint(0xffffff,.791+.104*n))
  for(const s of pair){
    d.block(x+1.268*s,4.415,.661,.062,1.464,.155,brass,'metal',.018)
    for(const y of [4.674,5.638])d.ball(x+1.266*s,y,.746,.029,.033,.027,brass,'metal',5)
    for(let j=0;j<3;j++){
      const u=x+s*(.309+j*.277),rise=.192+j*.054
      d.rod([u,4.544,.697],[x,4.544+rise,.724],.022,copper,'metal',4)
    }
  }
  for(const y of [4.417,5.784])d.block(x,y,.613,2.711,.093,.283,copper,'metal',.047)
  d.rod([x,4.509,.689],[x,5.836,.691],.021,brass,'metal',4)
}

export function plazaEntry(ctx,d,cut){
  for(const sign of pair){
    stripedSilk(d,sign)
    cut(null)
    for(let j=0;j<3;j++){
      const x=sign*(j+1.5)*3.017
      surround(d,x,.531,2.491)
      cut(null)
      lamps(d,x)
      if(j===1)lamp(ctx,...d.world(7.472*sign,2.719,1.236),0xffb56b,3.991,.081,5.814,.601,'plate')
      cut(sign<0?'south':'north')
      lightwell(d,x,j)
      cut(null)
    }
    const m=7.517*sign
    d.block(m,5.903,.405,9.157,.309,.919,ink,'marble',.114)
    d.block(m,6.111,.421,9.295,.081,1.101,copper,'metal',.052)
    d.panel(m,5.963,.882,8.991,.032,brass,'shade')
    d.block(m,4.266,.377,9.143,.125,.713,copper,'metal',.06)
    for(let j=1;j<=4;j++){
      const u=3.016*j*sign
      for(const s of pair){
        d.rod([u+.09*s,.517,.365],[u+.09*s,j===2?1.583:2.681,.361],.022,brass,'metal',5)
        d.rod([u+.101*s,.538,.369],[u,.807,.379],.017,copper,'metal',4)
      }
      d.ball(u,.781,.373,.058,.082,.036,brass,'metal',6)
      d.block(u,4.261,.297,.235,1.808,.649,patina,'metal',.076)
      for(const y of [4.328,5.781])d.block(u,y,.415,.303,.226,.536,brass,'metal',.048)
      d.panel(u,4.678,.627,.057,.947,brass,'metal')
    }
    cut(null)
  }
  heading(ctx,d,cut)
  cut(null)
}
