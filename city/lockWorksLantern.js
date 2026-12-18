import { TAU, cos, sin, tint } from './draft.js'
import { bridgeZ, customsZ } from './river.js'
import { ink, blue, steel, pine, brass, bronze, amber, sides } from './lockWorksSkin.js'

function lantern(d,x,y,z,h,r=1){
  d.at(x,y,z,0,()=>{
    // The original point and pool remain at 0.973 h. Wrap the milky core
    // with eight hand-ground panels so the light falls off inside the cage.
    const up=h*.903,cap=h*1.044
    for(let j=0;j<8;j++){
      const a=TAU*(j-.5)/8,b=TAU*(j+.5)/8
      const at=(u,v,f=0)=>{
        const radius=r*(.192+.037*v+f)
        return [radius*((1-u)*cos(a)+u*cos(b)),up+(cap-up)*v,radius*((1-u)*sin(a)+u*sin(b))]
      }
      d.face([at(0,0),at(1,0),at(1,1),at(0,1)],0xffffff,'globe',[[0,0],[1,0],[1,1],[0,1]])
      d.rod(at(0,-.037,.005),at(0,1.011,.007),.016,ink,'iron',5,.018)
      d.rod(at(.004,-.037,.022),at(.002,1.009,.022),.006,bronze,'copper',5)
      d.face([at(.06,.916,.005),at(.5,1,.006),at(.936,.916,.005),at(.5,.763,.006)],pine,'enamel')
      d.rod(at(.5,.763,.007),at(.5,.766,.026),.013,brass,'brass',5,.011)
      d.rod(at(.053,.018,.004),at(.5,.195,.004),.009,bronze,'copper',5)
      d.rod(at(.947,.018,.004),at(.5,.195,.004),.009,bronze,'copper',5)
      d.rod(at(.5,.195,.004),at(.5,.277,.006),.007,ink,'iron',4)
    }
    for(const [v,a,b,h,c,k] of [
      [up-.217,.071,.084,.164,blue,'enamel'],[up-.107,.082,.192,.092,steel,'iron'],
      [up-.071,.159,.166,.063,brass,'brass'],[up-.039,.186,.209,.049,ink,'iron'],
      [up-.002,.204,.202,.027,brass,'brass'],[cap-.022,.249,.251,.036,ink,'iron'],
      [cap+.007,.256,.254,.024,brass,'brass'],[cap+.027,.291,.266,.041,steel,'iron'],
      [cap+.065,.261,.101,.096,pine,'verdigris'],[cap+.158,.096,.081,.042,bronze,'copper'],
      [cap+.197,.066,.04,.108,brass,'brass']]){
      d.column(0,v,0,a*r,h,c,k,b*r,8,Math.PI/8)
    }
    for(const s of sides){
      d.rod([s*.041,up-.556,0],[s*.213,up-.082,0],.026,bronze,'copper',7,.017)
      d.rod([s*.206,up-.094,0],[s*.15,up-.028,0],.019,brass,'brass',6)
      d.rod([s*.16,up-.237,0],[s*.042,up-.184,0],.024,pine,'verdigris',6)
      d.rod([s*.201,up-.107,-.022],[s*.201,up-.107,.028],.029,brass,'brass',8,.03,true)
    }
    for(const t of [.135,.177,.81,.837])d.column(0,t*h,0,.097*r,.052,bronze,'copper',.096*r,9)
    d.column(0,h*.139,0,.087*r,.188,blue,'enamel',.08*r,9)
  })
}

function landing(d,x){
  d.at(x,1.999,-79.431,0,()=>{
    // Blue iron jamb and a pair of folded light screens. Both stop inside
    // the existing reveal, beyond the edge of the landing walk.
    d.mould(0,1.247,.149,.623,2.411,.199,0x75665a,'stone',.059)
    d.mould(0,1.214,.208,.414,2.337,.171,pine,'verdigris',.082)
    for(const s of sides){
      d.bar(s*.173,1.134,.211,.043,2.047,.09,bronze,'copper')
      d.bar(s*.071,1.139,.229,.072,1.201,.082,s>0?amber:0xffdd9e,'pane')
    }
    for(const h of [.173,.31,.501,1.811,1.921,2.217]){
      d.mould(0,h,.273,.512,.081,.177,steel,'iron',.029)
      d.pin(0,h,.266,.038,brass,'brass',.023,6)
    }
    for(let j=0;j<5;j++){
      const k=(j-2)*.133,v=2.417-.141*Math.abs(j-2)
      d.mould(k,v,.221,.081,.387,.181,brass,'brass',.039)
    }
  })
}

function thresholds(d){
  const wall=bridgeZ+13.114
  d.at(212.241,0,wall,0,()=>{
    for(let k=0;k<4;k++){
      const x=1.772+k*3.37
      d.bar(x,1.804,.131,3.297,.127,.176,ink,'iron')
      d.bar(x,1.853,.226,3.219,.033,.028,brass,'brass')
      d.bar(x,1.733,.195,2.783,.051,.044,amber,'pane')
      for(const s of sides){
        d.bar(x+1.26*s,1.691,.156,.134,.169,.171,bronze,'copper')
        d.pin(x+1.261*s,1.699,.231,.033,brass,'brass')
      }
    }
    for(let j=0;j<5;j++){
      const x=.087+j*3.37
      d.mould(x,2.464,.061,.218,1.137,.448,pine,'verdigris',.044)
      for(const y of [2.034,2.193,2.771,2.886])
        d.mould(x,y,.124,.281,.066,.438,bronze,'copper',.029)
      d.column(x,2.956,-.13,.151,.099,steel,'iron',.168,10)
      d.column(x,3.039,-.13,.126,.34,amber,'opal',.114,12)
      for(let i=0;i<6;i++)d.column(x+.133*cos(i*TAU/6),3.002,-.13+.133*sin(i*TAU/6),.014,.407,ink,'iron',.011,5)
      d.column(x,3.347,-.13,.174,.073,brass,'brass',.178,10)
      d.column(x,3.401,-.13,.192,.114,ink,'iron',.048,9)
      d.ball(x,3.517,-.13,.042,.058,.042,bronze,'copper',5)
    }
  })
}

function paving(d){
  // Dark, jointed stone shoulders. Each tread retains the hydraulic datum,
  // the thin metal diamonds are bedded above it and the middle stays open.
  for(const s of sides){
    for(let j=0;j<25;j++)for(let k=0;k<4;k++){
      const x=212.691+j*1.119,z=bridgeZ+s*(2.819+k*.681)
      const c=tint(k%2?0x484758:0x424652,.873+.164*cos(j*13.467+k*3.971))
      const p=(u,v)=>[x+u,5.191,z+s*v]
      d.face([p(0,.061),p(.042,0),p(1.038,0),p(1.098,.064),p(1.098,.597),p(1.03,.663),p(.059,.663),p(0,.591)],c,'stone')
    }
    for(const u of [-.101,.101]){
      d.bar(226.612,5.194,bridgeZ+s*(6.212+u),27.926,.013,.049,bronze,'copper')
      for(let j=0;j<34;j++)d.disc(213.087+.819*j,5.203,bridgeZ+s*(6.212+u),.019,.019,brass,'brass',6)
    }
  }
}

export function bridgeDetails(d){
  for(let j=0;j<4;j++)for(const s of sides)
    lantern(d,215.189+j*7.981,5.18,bridgeZ+s*6.493,2.914)
  lantern(d,226.611,1.988,bridgeZ+13.095,2.926)
  lantern(d,240.97,5.237,bridgeZ+12.53,2.459,.91)
  for(const u of [1.11,11.03,25.554])lantern(d,212+u,.143,customsZ+2.397,2.984)
  for(let j=0;j<4;j++)landing(d,217.803+5.59*j)
  thresholds(d)
  paving(d)
}
