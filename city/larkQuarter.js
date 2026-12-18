import { geometry, larkStreet } from './lark.js'
import { brass, rim, pine, gunmetal, iron, black, stencil } from './larkBrass.js'

// The street end of the elevated line. The lamps, fascia and supports are part
// of the station batch, so both the high and low approaches share one silhouette.
const enamel=0x163648, oldGold=0x715038, gilded=0xe2a65a, light=[1.8,1.01,.435]
const edgeLight=[.884,.43,.133]
const wingGlass=[[.166,.933,1.332],[.118,.563,.952],[.072,.353,.632]]
const wingShadow=[[.041,.337,.456],[.028,.19,.411],[.022,.106,.286]]
const {axis,span,arches}=larkStreet

function halo(ctx,d,x,y,z,tone,radius,strength){
  ctx.glow(...d.world(x,y,z),tone,radius,strength)
}

function pool(ctx,d,u,v,w,color,radius,strength) {
  const [x,y,z]=d.world(u,v,w)
  ctx.lights.push({x,y,z,color,radius,strength})
}

// A folded glass feather on a pressed brass backing, with a separately
// extruded rim. The center ridge is proud of the edge to catch raking light.
function blade(d,s,coords,z,c1,c2) {
  const [a,b,c,e]=coords.map(([x,y])=>[s*x,y,z])
  const skin=(v,tone,kind='metal')=>d.face(s===1?v:v.reverse(),tone,kind)
  const ridge=(a,b,h)=>[(a[0]+b[0])*.5,(a[1]+b[1])*.5,z+h]
  const f=ridge(a,e,.057),g=ridge(b,c,.106)
  skin([a,b,g,f],c2,'lamp')
  skin([f,g,c,e],c1,'lamp')
  const all=[a,b,c,e]
  for(let i=0;i<4;i++){
    const p=all[i], q=all[(i+1)%4]
    skin([p,[p[0],p[1],.003],[q[0],q[1],.003],q],i===2?rim:oldGold)
    d.rod(p,q,i===2?.043:.033,i===2?gilded:brass,'metal',6)
  }
}

function crown(d) {
  const y=7.738
  for(const s of [-1,1]){
    for(let n=0;n<3;n++){
      const dx=n*.287,t=n*.318
      blade(d,s,[[.487,7.925-t*.84],[3.093-dx,8.478-t],[3.312-dx,8.716-t],[.482,8.108-t*.84]],.188,wingGlass[n],wingShadow[n])
      d.rod([s*.578,8.078-t*.84,.219],[s*(3.194-dx),8.674-t,.219],.0135,[.625,1.098,1.086],'lamp',4)
      d.rod([s*(2.894-dx),8.433-t,.218],[s*(3.089-dx),8.61-t,.218],.028,gilded,'metal',6)
    }
    for(let i=0;i<4;i++){
      const a=i*.225+.071,b=a+.174
      const q=(r,t)=>[Math.sin(t)*r,y+Math.cos(t)*r]
      const r=[1.763,1.524,1.228,1.033][i]
      blade(d,s,[q(.675,a),q(.685,b),q(r-.075,b-.037),q(r,a+.01)],.235,light,edgeLight)
    }
  }
  const disk=(a,b,r,rt,color,kind='metal',n=40)=>d.rod([0,y,a],[0,y,b],r,color,kind,n,rt,true)
  disk(.004,.245,.826,.817,gunmetal)
  disk(.243,.278,.853,.833,rim)
  disk(.276,.293,.772,.765,light,'lamp')
  disk(.291,.336,.719,.714,pine)
  disk(.334,.378,.684,.652,oldGold)
  disk(.376,.387,.611,.601,enamel)
  for(let i=0;i<24;i++) {
    const point=(a,r,h=.399)=>[Math.cos(a)*r,y+Math.sin(a)*r,h]
    const angle=i*Math.PI/12
    const r=i%6===0?.751:i%3===0?.596:.511
    const a=point(angle-.154,.163),b=point(angle,r),c=point(angle+.154,.163),e=point(angle,.126,.535)
    d.face([a,b,e],i%3?brass:light,i%3?'metal':'lamp')
    d.face([e,b,c],i%3?gilded:edgeLight,i%3?'metal':'lamp')
  }
  disk(.383,.549,.214,.138,brass,'metal',12)
  disk(.547,.565,.117,.086,wingGlass[0],'lamp',12)
}

function marque(d) {
  d.block(0,5.876,.161,5.498,1.104,.073,brass,'metal',.029)
  d.block(0,5.922,.199,5.412,1.013,.048,enamel,'metal',.014)
  d.block(0,5.984,.221,5.306,.889,.035,black,'metal',.014)
  stencil(d,'LARKSPUR',0,5.963,.256,4.3,.943,[2.235,1.42,.661])
  for(const s of [-1,1]){
    const x=2.388*s
    blade(d,s,[[2.162,6.432],[2.388,6.103],[2.619,6.432],[2.388,6.76]],.264,wingGlass[1],wingShadow[1])
    d.rod([x,6.431,.311],[x,6.431,.397],.093,light,'lamp',8,.051,true)
  }
  for(const y of [5.832,7.032]) {
    d.block(0,y-.035,.177,5.559,.067,.098,oldGold,'metal',.018)
    for(let j=-21;j<=21;j++){
      const c=j%7===0?[.684,.392,.191]:light
      d.rod([j*.127,y,.223],[j*.127,y,.263],.032,c,'lamp',7,.023,true)
    }
  }
  crown(d)
}

function sign(ctx,d) {
  d.block(0,5.768,0,5.614,1.327,.286,iron,'metal',.094)
  for(const s of [-1,1]){
    const x=s*2.365
    d.column(x,6.911,0,.086,4.777,gunmetal,'metal',.109,8)
    for(const y of [7.202,8.996,9.442,10.73]){
      d.column(x,y,0,.169,.108,brass,'metal',.138,8)
      d.column(x,y+.083,0,.125,.191,oldGold,'metal',.098,8)
    }
    d.rod([x,9.208,0],[s*.875,11.582,0],.058,brass,'metal',6)
    d.rod([x,9.597,0],[x,11.561,s*1.113],.047,oldGold,'metal',6)
    d.block(s*2.81,5.807,0,.177,1.247,.321,brass,'metal',.059)
    d.block(s*2.926,5.978,0,.113,.904,.238,gilded,'metal',.054)
    d.block(s*3.031,6.122,0,.124,.611,.148,oldGold,'metal',.045)
    halo(ctx,d,s*2.39,6.433,s*.374,0xffc179,.972,.312)
  }
  d.block(0,7.082,0,5.826,.079,.474,oldGold,'metal',.07)
  d.block(0,5.684,0,5.922,.097,.476,gilded,'metal',.053)
  d.block(0,5.572,0,5.436,.119,.344,gunmetal,'metal',.082)
  d.block(0,5.528,0,5.222,.047,.276,light,'lamp',.021)
  for(const side of [0,Math.PI])d.at(0,0,0,side,()=>{
    marque(d)
    halo(ctx,d,0,7.744,.742,0x64bbed,6.53,.284)
    halo(ctx,d,0,6.33,.295,0xffaf49,4.562,.157)
  })
  pool(ctx,d,0,5.454,0,0xffbf7f,10.348,2.238)
}

// Return the open spandrels into existing portal sockets. Running lights
// follow the lower curve, with a hanging cut-glass lantern on the keystone.
function bays(ctx,d,off,close) {
  const key=9.771
  const strut=(t,s,h=0,v=0)=>[s*7.197*t,key-2.652*t*t*t+h,v]
  for(const s of [-1,1]){
    const foot=s*7.183
    d.block(foot,7.016,0,.451,4.891,.479,gunmetal,'metal',.079)
    d.block(foot,7.227,0,.581,.132,.646,oldGold,'metal',.069)
    d.block(foot,10.432,0,.667,.177,.801,rim,'metal',.129)
    d.column(foot,6.669,0,.126,.421,brass,'metal',.361,8)
    d.rod([foot,7.536,0],[s*10.681,9.918,0],.117,gunmetal,'metal',5)
    d.rod([foot,8.329,0],[s*10.28,9.859,0],.061,brass,'metal',5)
    d.rod([foot,10.208,0],[s*3.697,10.218,0],.13,gunmetal,'metal',4)
    d.rod([foot,10.163,0],[s*4.112,11.945,0],.104,oldGold,'metal',4)
    for(let i=0;i<12;i++){
      const a=i/12,b=(i+1)/12
      d.rod(strut(a,s),strut(b,s),.168,gunmetal,'metal',4)
      d.rod(strut(a,s,-.157),strut(b,s,-.157),.053,brass,'metal',5)
      for(const dir of [-1,1]){
        d.rod(strut(a,s,.04,dir*.16),strut(b,s,.04,dir*.16),.029,gilded,'metal',5)
        if(close&&i>0)d.rod(strut(a,s,.037,dir*.156),strut(a,s,.037,dir*.218),.063,edgeLight,'lamp',8,.046,true)
      }
      if(i<6) continue
      const p=strut(a,s,.106),q=strut(b,s,.097)
      const t=[(p[0]+q[0])/2,10.163,0]
      d.rod(p,t,.041,brass,'metal',4)
      d.rod(t,q,.041,brass,'metal',4)
    }
    d.rod([s*3.516,9.537,0],[s*2.224,10.819,0],.084,brass,'metal',6)
    d.rod([s*1.641,9.783,0],[s*1.641,10.827,0],.078,oldGold,'metal',5)
  }
  d.column(0,8.924,0,.21,1.984,gunmetal,'metal',.284,8)
  d.column(0,9.195,0,.419,.426,oldGold,'metal',.585,8)
  d.column(0,9.498,0,.582,.194,gilded,'metal',.611,8)
  d.column(0,7.441,0,.129,1.728,brass,'metal',.157,8)
  d.column(0,7.156,0,.571,.564,gunmetal,'metal',.19,10)
  d.column(0,7.107,0,.61,.139,rim,'metal',.568,10)
  d.column(0,6.392,0,.227,.744,close?light:wingGlass[0],'lamp',.47,10)
  d.column(0,6.262,0,.145,.199,brass,'metal',.298,10)
  d.column(0,6.064,0,.043,.217,oldGold,'metal',.163,10)
  for(let i=0;i<10;i++){
    const a=i*Math.PI*.2
    const p=(r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r]
    d.rod(p(.251,6.417),p(.489,7.164),.029,iron,'metal',4)
    d.rod(p(.58,7.174),p(.143,7.917),.032,brass,'metal',5)
  }
  const color=close?0xffb764:0x71caff
  halo(ctx,d,0,6.749,0,color,7.416,.41)
  pool(ctx,d,0,6.312,0,color,12.436,2.193)
  ctx.nav.air(-24,6.047,geometry.stops[0].z+off,15.22,3.783,1.292)
  for(const s of [-1,1])ctx.nav.air(-24+9.176*s,7.458,geometry.stops[0].z+off,3.176,2.438,.31)
}

function flightLamps(ctx,d,upper){
  const {first,second,high,low,base,middle,landing,steps,flight,tread,rise}=geometry
  d.at(upper?second:first,upper?middle:base,upper?low:high,upper?0:Math.PI,()=>{
    for(let k=0;k<2;k++) {
      const y0=k*steps*rise,z0=k*(flight+landing)
      for(let j=0;j<steps;j+=3) {
        const h=y0+j*rise+.057,z=z0+j*tread
        for(const s of [-1,1]){
          const x=s*.586
          d.block(x,h-.013,z-.007,.199,.093,.029,brass,'metal',.014)
          d.block(x,h-.002,z-.018,.168,.064,.019,black,'metal')
          d.block(x,h+.014,z-.029,.139,.034,.014,upper?[.323,.816,.969]:edgeLight,'lamp')
        }
      }
      pool(ctx,d,k?.317:-.392,y0+2.861,z0+1.639,upper?0x6699cc:0xe69350,4.046,1.053)
    }
  })
}

// The kiosk clerestory is seen nearly square-on from the other pavement.
// Carry the gate's radiating bird motif up into both leaded fanlights.
function fanlight(d,x,base,height) {
  for(const s of [-1,1]){
    d.block(x+s*.681,base-.031,.084,.058,height+.038,.067,brass,'metal',.013)
    d.block(x+s*.579,base,.093,.031,height-.054,.031,oldGold,'metal')
  }
  d.block(x,base+height-.033,.091,1.404,.053,.066,oldGold,'metal',.019)
  const p=(a,r,o=0)=>[x+.572*Math.sin(a)*r,base+.056+(height-.116)*Math.cos(a)*r,.081+o]
  for(let i=-6;i<6;i++){
    const a=i*Math.PI/12,b=a+Math.PI/12
    d.face([p(b,.379),p(b,1),p(a,1),p(a,.379)],i%2?wingShadow[2]:wingGlass[2],'lamp')
    d.rod(p(a,.354,.013),p(a,1,.013),.018,brass,'metal',5)
    d.rod(p(a,1,.025),p(b,1,.025),.029,oldGold,'metal',5)
    d.rod(p(a,.368,.018),p(b,.368,.018),.021,gilded,'metal',5)
  }
}

function streetWindows(ctx,d){
  const {first,half}=geometry
  d.at(first+half+.006,0,0,Math.PI/2,()=>{
    fanlight(d,1.988,2.791,2.319)
    fanlight(d,.32,2.791,1.296)
    for(let i=0;i<4;i++){
      const x=1.988-1.668*i
      for(const s of [-1,1]){
        d.block(x+s*.614,.81,.071,.015,1.699,.009,brass,'metal')
        for(const y of [.792,2.505])d.block(x+s*.559,y,.074,.124,.017,.015,gilded,'metal')
      }
      d.rod([x-.699,2.637,.144],[x+.699,2.637,.144],.041,brass,'metal',6,.041,true)
      d.block(x,2.619,.153,1.33,.017,.137,edgeLight,'lamp')
      d.block(x,2.633,.155,1.409,.043,.184,gunmetal,'metal',.022)
    }
    for(const x of [-3.851,-.514,2.824]){
      const pt=(y,z)=>[x,y,z]
      d.column(x,1.203,.097,.034,1.056,oldGold,'metal',.047,8)
      d.column(x,1.714,.15,.061,.411,light,'lamp',.074,8)
      d.column(x,1.656,.15,.038,.062,brass,'metal',.077,8)
      d.column(x,2.123,.15,.085,.069,gunmetal,'metal',.046,8)
      d.rod(pt(1.303,.119),pt(1.721,.208),.018,gilded,'metal',5)
      halo(ctx,d,x,1.916,.24,0xffb569,1.882,.398)
      pool(ctx,d,x,1.906,.46,0xf7a56a,4.531,1.147)
    }
    pool(ctx,d,1.197,4.481,.352,0x58bafa,5.926,1.732)
  })
}

// Each opal panel sits between two turned
// collars, with individual ribs reaching past the small upper gallery.
function platformLights(ctx,d) {
  const {postX,endPost,platform,side}=geometry
  for(let i=-3;i<=3;i++){
    const x=i===3?endPost:postX,z=i*3.682
    for(const [y,h,r,rt,m] of [[14.684,.114,.074,.121,brass],[14.794,.049,.124,.126,gilded],
         [15.029,.018,.117,.114,gunmetal],[15.418,.064,.118,.123,gilded],[15.483,.092,.12,.067,brass]])
      d.column(x,y,z,r,h,m,'metal',rt,10)
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3
      const p=(r,y)=>[x+r*Math.cos(a),y,z+r*Math.sin(a)]
      d.rod(p(.111,14.837),p(.108,15.422),.009,brass,'metal',5)
    }
    halo(ctx,d,x,15.095,z,0xffbb6a,1.232,.228)
    if(i%2)pool(ctx,d,x+.239,15.074,z,0xffb262,4.528,.936)
  }
  for(const i of [-2,-1,1,2])for(const s of [-1,1])d.at(side-.075,platform+1.324,i*4.283,s*Math.PI/2,()=>{
    for(const k of [-1,1]){
      const x=k*1.041
      d.block(x,.041,.057,.018,.459,.026,oldGold,'metal')
      d.block(x,.131,.063,.032,.276,.026,rim,'metal')
      for(const m of [-1,1]){
        const y=.267+m*.266
        d.block(k*.994,y,.06,.206,.017,.024,rim,'metal')
        d.rod([k*1.067,y,.059],[k*1.067,y,.086],.024,gilded,'metal',7,.019,true)
      }
    }
    for(const m of [-1,1]){
      const y=.267+m*.257
      for(let k=0;k<3;k++){
        const h=y+m*k*.023
        const w=.673-k*.159
        d.block(0,h,.061,w,.013,.017,k===1?rim:oldGold,'metal')
      }
      const a=.423
      for(const k of [-1,1])d.block(k*(a+.208),y,.055,.413,.013,.021,brass,'metal')
    }
  })
  pool(ctx,d,-30.809,14.529,10.647,0x77c8ff,4.817,1.369)
}

export function larkQuarter(ctx,d) {
  d.at(axis,0,span,0,()=>sign(ctx,d))
  ctx.nav.air(axis,5.516,geometry.stops[0].z+span,6.734,4.015,1.189)
  ctx.nav.air(axis,9.529,geometry.stops[0].z+span,5.041,2.154,2.321)
  for(const z of arches)d.at(-24,0,z,0,()=>bays(ctx,d,z,z===arches[0]))
  flightLamps(ctx,d,false)
  flightLamps(ctx,d,true)
  const {first,high}=geometry
  pool(ctx,d,first+.801,1.221,high+1.346,0xffbb77,3.842,.779)
  pool(ctx,d,first+1.618,2.465,high+4.272,0x69b3f9,5.448,1.882)
  pool(ctx,d,first-1.742,2.614,high+4.883,0xffbe83,5.743,1.537)
  pool(ctx,d,first,1.974,high-3.793,0x85c8ff,4.662,.718)
  streetWindows(ctx,d)
  platformLights(ctx,d)
}
