import {HALF,sin,cos,tint,random} from './draft.js'
import {lamp} from './ornament.js'
import {wheel,hoop} from './movement.js'
import {BAYS,CENTRAL} from './terminalPlan.js'
import {printUV} from './terminalPrint.js'
import {baggage,entranceWall} from './terminalBaggage.js'
import {badge, ink, iron, glaze, shale, brass, copper, bright, gold, oak, ice, cream, sides, arc, bend, clock, framed, light, lozenge} from './terminalCraft.js'
const spring=9.262
const arch=(a,z,t=1)=>[10.18*cos(a)*t,spring+7.12*sin(a)*t,z]

function barrel(d) {
  const n=28,l=31.31
  for(let i=0;i<n;i++) {
    const a=i/n,b=(i+1)/n
    for(let j=0;j<2;j++){
      const z=-1.19-j*(l-1.19)/2,t=z-(l-1.19)/2
      const p=arch(Math.PI*a,z),q=arch(Math.PI*b,z)
      const r=arch(Math.PI*b,t),s=arch(Math.PI*a,t)
      d.face([p,q,r,s],tint(0x99cede,i%2===0?.761:.608),'terminalInk',
        [printUV('stars',a,0),printUV('stars',b,0),printUV('stars',b,1),printUV('stars',a,1)])
      d.face([p,s,r,q],i%2?glaze:iron,'metal')
    }
    d.rod(arch(Math.PI*a,-1.216,.996),arch(Math.PI*a,-l,.996),i%4===0?.075:.04,brass,'metal',4)
    d.face([[0,spring,-31.155],arch(Math.PI*a,-31.155),arch(Math.PI*b,-31.155)],iron,'ashlar')
  }
  for(let i=0;i<7;i++) {
    const z=-1.28-i*4.94
    arc(d,0,spring,z,10.134,7.094,.147,ink,'metal',n)
    arc(d,0,spring,z,9.941,6.824,.061,brass,'metal',n)
    arc(d,0,spring,z,9.564,6.546,.058,copper,'metal',n)
    if(i%2===1)arc(d,0,spring,z+.022,9.48,6.46,.029,gold,'lamp',n)
    for(let k=0;k<n;k++) {
      const a=k*Math.PI/n,b=a+Math.PI/n
      const mid=(a+b)*.5
      d.chain([arch(a,z,.93),arch(mid,z,.987),arch(b,z,.93)],.046,brass,'metal',4)
    }
  }
}

function glassBays(ctx,d,j) {
  const f=random(j+43561)
  d.block(j*10.455,.113,-15.802,.542,9.229,31.441,iron,'ashlar')
  for(const [y,w,h,c] of [[.147,.876,.541,ink],[.704,.967,.083,copper],[3.48,.794,.123,brass],[3.618,1.016,.198,iron],[3.797,1.143,.073,brass],[8.824,.889,.154,copper],[8.99,1.038,.324,iron]]){
    d.block(j*10.266,y,-15.841,w,h,y===3.797?31.31:31.273,c,'metal')
  }
  for(let i=0;i<BAYS.length;i++) {
    const s=BAYS[i]
    if(i<BAYS.length-1)d.at(j*10.148,0,-s-2.47,-j*HALF,()=>{
      if(i>0) {
        d.block(0,.182,.008,4.191,3.231,.126,glaze,'marble',.05)
        for(const x of [-1.655,-.825,0,.825,1.655])
          d.block(x,.881,.083,.717,2.32,.082,iron,'marble',.027)
        if((i+j+1)%3===0) {
          framed(d,'board',0,1.192,.193,3.471,1.992)
        }else{
          framed(d,['mail','pearl','atlas'][(i+j+3)%3],0,1.091,.181,1.456,2.09)
          for(const x of [-1.389,1.389]) {
            lozenge(d,x,1.989,.145,.312,.858,brass)
            lozenge(d,x,1.989,.172,.259,.712,ink)
            light(ctx,d,x,2.04,.246,.089,.812,cream,0)
          }
        }
      }
      // Five bays of coloured leaded glass with a narrow amber leaf light.
      d.block(0,3.936,.014,4.162,4.842,.112,ink,'metal')
      for(let k=-3;k<=3;k++){
        const x=k*.551
        const b=i%3===0?0x7d96ce:0x75bdce
        for(let h=0;h<3;h++) {
          const base=4.123+h*1.486
          d.panel(x,base,.081,.505,1.418,tint(b,(h===1?.744:.374)*(.641+f()*.475)),'diffuser')
        }
        d.chain([[x-.219,5.172,.115],[x,7.48-.208*Math.abs(k),.119],[x+.219,5.172,.115]],.026,iron)
        lozenge(d,x,6.152,.15,.074,.51,k===0?gold:ice,'diffuser')
        d.block(x-.269,4.028,.126,.056,4.716,.095,copper,'metal')
      }
      for(const y of [4.041,5.539,7.033,8.542])d.block(0,y,.148,3.98,.092,.117,brass,'metal')
      for(const x of [-1.971,1.971])d.block(x,4.064,.181,.054,4.528,.085,gold,'diffuser')
    })
    if(i<2||i===BAYS.length-1)continue
    const u=j*9.633
    d.block(u,.118,-s,1.062,8.931,.911,iron,'marble',.182)
    for(const [y,w,h,c] of [[.152,1.158,.53,shale],[.724,1.145,.128,brass],[3.556,1.13,.148,copper],[8.358,1.19,.392,iron],[8.764,1.252,.094,brass],[8.89,1.352,.353,shale]]) {
      d.block(u,y,-s,w,h,w*.91,c,'metal',.121)
    }
    for(let k=-2;k<=2;k++) {
      const x=j*9.079,z=-s+k*.132
      d.rod([x,.852,z],[x,8.387,z],.044,k%2?copper:brass,'metal',5)
    }
    d.rod([u,6.72,-s],[j*7.09,10.146,-s],.108,brass)
    d.rod([u,6.827,-s],[j*7.09,9.182,-s],.082,copper)
    d.rod([j*9.698,9.182,-s],[j*7.09,9.182,-s],.1,brass)
    for(let k=0;k<3;k++) {
      const tx=7.09+.826*k,top=spring+7.105*Math.sqrt(1-(tx/10.177)**2)
      d.rod([j*tx,9.168,-s],[j*tx,top,-s],.081,brass)
      if(k>0)d.rod([j*tx,9.168,-s],[j*(tx-.826),top,-s],.039,copper)
    }
    d.rod([j*7.09,10.146,-s],[j*5.08,14.886,-s],.065,brass)
    light(ctx,d,j*8.994,3.521,-s,.156,1.946,0xffcf87,1.246)
  }
}

// Bookmatched walnut set within a fluted frame. The cut diamond in its
// centre is a smaller repeat of the grille in the station arch.
function writingDesk(d) {
  d.block(0,.14,1.023,4.454,.134,.096,ink,'marble',.048)
  d.block(0,.257,1.067,4.382,.026,.029,brass,'metal')
  for(let k=-1;k<=1;k++){
    const x=k*1.474
    d.block(x,.304,1.036,1.373,.575,.047,ink,'metal',.03)
    d.block(x,.322,1.059,1.327,.531,.021,copper,'metal')
    d.block(x,.344,1.073,1.278,.491,.024,k?0x7f4731:0x88462b,'walnut')
    d.block(x,.464,1.082,1.189,.243,.016,oak,'walnut')
    bend(d,[[x,.398,1.105],[x+.441,.585,1.105],[x,.772,1.105],[x-.441,.585,1.105]],.014,brass,'metal',true)
    for(const j of sides)for(const k of sides){
      const a=x+j*.441,b=.585+k*.179
      d.rod([a,b,1.102],[x+j*.583,.585+k*.022,1.102],.011,copper,'metal',5)
      wheel(d,x+j*.563,b,1.105,.021,.013,brass,'metal',6)
    }
    lozenge(d,x,.585,1.116,.148,.148,brass)
    lozenge(d,x,.585,1.12,.098,.098,ink)
    wheel(d,x,.585,1.136,.037,.026,gold,'metal',8)
  }
}

function wicket(d,k) {
  const x=k*1.474
  // The clerk's sorted ticket stock sits a full metre behind the grille.
  // Slightly different shelf contents show through each open hatch.
  const dice=random(891+k)
  d.block(x,1.122,.172,1.401,.04,.763,oak,'walnut')
  d.block(x,1.142,-.061,1.342,.284,.117,ink,'metal')
  for(let i=-3;i<=3;i++){
    const u=x+i*.184,h=.096+.028*Math.floor(dice()*5)
    d.block(u,1.148,.013,.153,h,.131,0x4f2e26,'walnut')
    d.block(u,1.164,.079,.103,.019,.012,brass,'metal')
    d.block(u,1.148+h,.018,.126,.019,.096,i%3?cream:gold,'slab')
  }
  for(const j of sides){
    d.block(x+j*.593,1.43,-.016,.281,1.649,.193,0x523029,'walnut')
    for(let i=0;i<8;i++){
      const y=1.461+i*.176
      d.block(x+j*.566,y,.087,.204,.117,.081,ink,'metal')
      if(dice()>.33)d.block(x+j*.566,y+.016,.139,.135,.034,.033,dice()>.5?copper:cream,'slab')
    }
    d.block(x+j*.424,1.399,.074,.041,1.715,.057,brass,'metal')
  }
  for(const y of [1.431,2.484,2.713,2.986])d.block(x,y,.022,.824,.041,.111,oak,'walnut')
  d.block(x,1.421,.031,.041,1.626,.052,copper,'metal')
  d.block(x,1.923,.008,.837,.049,.11,copper,'metal')
  // Voicing grille and pierced cover with a stepped escutcheon
  const v=1.784
  wheel(d,x,v,.89,.19,.074,copper,'metal',18)
  hoop(d,x,v,.895,.17,.018,bright,'metal',18)
  wheel(d,x,v,.901,.139,.019,ink,'metal',16)
  for(let j=-3;j<=3;j++){
    const width=.126-.007*j*j
    d.rod([x-width,v+j*.034,.91],[x+width,v+j*.034,.91],.009,brass,'metal',4)
  }
  for(const j of sides){
    d.rod([x+j*.238,1.472,.886],[x+j*.492,1.809,.886],.019,copper,'metal',5)
    d.rod([x+j*.492,1.809,.886],[x+j*.252,2.308,.886],.019,copper,'metal',5)
    d.rod([x+j*.038,2.483,.919],[x+j*.341,2.821,.919],.016,brass,'metal',5)
    wheel(d,x+j*.492,1.809,.919,.051,.056,brass,'metal',8)
  }
  // The brass bowl passes underneath the grille to the ticket office.
  d.block(x,1.133,.833,.369,.023,.454,copper,'metal',.072)
  d.block(x,1.15,.833,.323,.01,.407,ink,'metal',.056)
  d.at(x-.012,1.162,.941,-.36+.291*k,()=>{
    d.block(0,0,0,.129,.003,.069,k?cream:gold,'slab')
    d.block(-.032,.003,0,.006,.002,.069,oak,'metal')
  })
  d.at(x-.545,1.133,.914,k*.107,()=>{
    d.block(0,0,0,.187,.026,.125,ink,'metal',.027)
    d.block(0,.024,0,.121,.022,.071,oak,'walnut',.011)
    d.column(0,.046,0,.031,.068,brass,'metal',.014,7)
    d.ball(0,.119,0,.036,.046,.036,oak,'walnut',7)
  })
}

function counter(ctx,d,s) {
  d.at(s*8.962,0,-4.426,-s*HALF,()=>{
    d.block(0,.132,-.634,5.216,4.584,.795,ink,'marble',.136)
    for(const j of sides) {
      d.block(j*2.449,.137,.343,.332,4.44,1.378,glaze,'marble',.106)
      d.block(j*2.232,.173,1.027,.083,4.22,.073,brass,'metal')
    }
    d.block(0,.153,.889,4.898,.847,.29,oak,'walnut',.087)
    d.block(0,.954,.873,5.122,.115,.395,brass,'metal',.056)
    d.block(0,1.041,.867,5.144,.092,.428,shale,'marble',.056)
    writingDesk(d)
    d.block(0,3.046,.71,5.021,1.059,.564,ink,'marble',.057)
    d.block(0,4.133,.548,5.196,.324,1.017,copper,'metal')
    d.block(0,4.44,.513,5.298,.156,1.069,brass,'metal')
    if(s>0) {
      d.block(0,1.091,.643,4.56,2.082,.491,ink,'metal',.036)
      framed(d,'board',0,1.199,.863,4.253,1.936)
    } else for(let k=-1;k<=1;k++){
      const x=k*1.474
      d.block(x,1.084,-.184,1.427,2.116,.121,k?0xbe7647:0xdd9955,'diffuser')
      for(let t=-5;t<=5;t++) {
        const u=x+t*.124,v=Math.abs(t)<4?1.149+.444*Math.sqrt(1-(t*.124/.387)**2):1.107
        d.rod([u,v,.877],[u,3.113,.877],.018,copper,'metal',6)
      }
      d.block(x-.711,1.12,.878,.082,1.922,.167,copper,'metal')
      arc(d,x,1.149,.891,.387,.444,.041,brass,'metal',24)
      for(const j of sides)d.column(x+j*.387,1.129,.891,.052,.069,copper,'metal',.045,8)
      arc(d,x,2.326,.91,.621,.643,.044,ink,'metal',24)
      for(let h=0;h<4;h++)
        d.block(x+.538,1.133+h*.021,.985,.181,.021,.153,h%2?cream:oak,h%2?'slab':'walnut',.012)
      lozenge(d,x,2.369,.883,.314,.326,ink)
      lozenge(d,x,2.369,.897,.178,.201,gold,'diffuser')
      wicket(d,k)
    }
    badge(d,s>0?'DEPARTURES':'TICKETS',0,3.189,1.027,3.952,.801)
    lamp(ctx,...d.world(0,3.119,1.416),0xffb260,5.77,.117,7.12,1.19)
  })
}

function chandelier(ctx,d,z,y,ceiling=16.36) {
  d.rod([0,y+1.512,z],[0,ceiling,z],.063,copper)
  for(const [v,w,h,c] of [[y,.512,1.981,cream],[y+.573,.94,.726,gold],[y+.69,1.446,.272,cream]]) {
    d.column(0,v,z,w,h,c,'diffuser',w*1.044,18)
    d.column(0,v+h,z,w*1.129,.111,brass,'metal',w*1.129,18)
    d.column(0,v-.11,z,w*1.076,.136,copper,'metal',w*1.076,18)
    for(let k=0;k<18;k++) {
      const a=k*Math.PI/9
      d.rod([w*cos(a),v,z+w*sin(a)],[w*1.044*cos(a),v+h,z+w*1.044*sin(a)],.032,ink,'metal',5)
    }
  }
  for(let k=0;k<6;k++) {
    const a=k*Math.PI/3
    d.rod([1.456*cos(a),y+1,z+1.456*sin(a)],[0,y+3.86,z],.036,brass,'metal',6)
  }
  d.ball(0,y-.193,z,.218,.318,.218,bright,'lamp')
  lamp(ctx,...d.world(0,y+.724,z+.721),0xffbc75,11.293,.243,13.66,2.17,'pendant')
}

// Parcel checks run along the rear cross aisle. Darkened handles sit
// over brass escutcheons and the fittings change at each counter bay.
function leftLuggage(d,u,x){
  for(const j of sides)d.block(u+j*.712,1.434,-30.805,.035,1.676,.045,copper,'metal')
  for(const y of [1.468,3.039])d.block(u,y,-30.793,1.421,.031,.052,brass,'metal')
  if(x===1.221||x===6.613) {
    const c=u>0?0x683629:0x572731
    for(let i=-1;i<2;i++)for(let k=0;k<4;k++){
      const a=u+.442*i,y=1.56+k*.351
      d.block(a,y,-30.779,.421,.324,.106,c,'walnut',.023)
      d.block(a,y+.161,-30.718,.224,.088,.026,brass,'metal')
      d.block(a,y+.177,-30.702,.193,.053,.014,k%3?oak:ink,'metal')
      if((u>0?i:k)!==0)d.block(a,y+.201,-30.692,.129,.012,.005,cream,'slab')
      d.block(a,y+.059,-30.703,.122,.027,.077,copper,'metal',.012)
    }
    badge(d,'PARCELS',u,.782,-30.756,1.429,.429)
  }else {
    for(let i=0;i<11;i++)d.block(u,1.6+i*.122,-30.783,1.311,.039,.07,0x412127,'walnut')
    for(const j of sides){
      d.block(u+j*.547,1.516,-30.737,.037,.411,.041,copper,'metal')
      wheel(d,u+j*.547,1.912,-30.694,.039,.051,brass,'metal',6)
      d.block(u+j*.178,1.529,-30.789,.066,.034,.141,brass,'metal')
    }
    d.block(u,1.519,-30.686,.517,.055,.175,copper,'metal',.014)
  }
}

function endWall(ctx,d,parent) {
  d.block(0,.107,-31.363,20.586,9.183,.499,iron,'ashlar')
  d.block(0,.117,-31.002,20.361,1.278,.301,ink,'marble')
  for(let i=-13;i<=13;i++) {
    const x=i*.704,h=3.619+5.44*(1-(i/14)**2)
    const c=Math.abs(i)%3===0?0xd4793c:0xecab69
    d.block(x,4.587,-31.051,.564,h,.199,c,'diffuser')
    d.block(x,4.604,-30.883,.066,h,.104,glaze,'metal')
    d.rod([x-.336,4.669,-30.827],[x-.336,4.581+h,-30.827],.043,copper)
  }
  for(const y of [4.522,5.738,7.06,8.62,10.062,11.378,12.887]) {
    const w=y>11.4?10.61:y>10?14.5:19.038
    d.block(0,y,-30.867,w,.124,.223,iron,'metal')
  }
  for(const j of sides)for(const x of [1.221,3.917,6.613,9.309]){
    const u=x*j
    d.block(u,1.298,-31.027,1.952,2.947,.211,glaze,'marble',.056)
    for(const k of sides)d.block(u+k*.884,1.284,-30.898,.059,2.981,.107,brass,'metal')
    d.block(u,3.226,-30.836,1.917,.088,.136,copper,'metal')
    d.block(u,1.431,-30.891,1.473,1.692,.164,oak,'walnut',.037)
    leftLuggage(d,u,x)
    for(let k=-2;k<=2;k++)d.block(u+k*.261,3.371,-30.881,.204,.709,.115,tint(0xfcc681,.534),'diffuser')
    if(x!==9.309)light(ctx,d,u+1.227*j,2.457,-30.849,.12,1.34,cream,.545)
  }
  clock(ctx,d,parent,0,9.648,-30.247,1.712)
  badge(d,'NIGHT  MAIL',0,5.981,-30.013,7.517,1.344)
  lamp(ctx,...d.world(0,10.4,-29.991),gold,7.148,.157)
}

export function buildHall(ctx,d,parent) {
  barrel(d)
  endWall(ctx,d,parent)
  entranceWall(ctx,d)
  baggage(d)
  for(const j of sides) {
    glassBays(ctx,d,j)
    counter(ctx,d,j)
    d.at(0,0,-1.204,Math.PI,()=>{
      framed(d,j===1?'atlas':'pearl',j*6.027,1.119,.026,1.773,2.639)
    })
  }
  chandelier(ctx,d,-6.21,8.373)
  chandelier(ctx,d,-26.347,11.997)
  for(const j of sides)d.at(j*4.653,0,0,0,()=>chandelier(ctx,d,-16.41,8.837,15.481))
  for(const x of [2.92,6.461])d.rod([x,4.51,-8.81],[x,12.536,-8.81],.042,brass)
  badge(d,'PLATFORM  1',CENTRAL.track,4.222,-8.81,4.734,.844)
  // Fill from the high windows and the lamps under the marquee also reaches
  // faces at ground level, even when the high chandeliers are out of range.
  for(const [x,y,z,r,c,k] of [[-.901,2.49,.914,7.951,0xffb985,1.851],[.11,3.16,-2.16,8.612,0xffcb85,1.476],
    [-2.98,2.63,-6.01,7.41,0xffbe76,1.177],[2.52,3.71,-7.661,8.78,0x96b8fe,1.534],
    [.046,3.12,-14.942,8.94,0x94c4f1,1.797],[.338,2.845,-21.34,8.418,0xffb674,1.553],
    [-3.691,3.119,-26.612,8.321,0xffad72,1.283]]) {
    const [u,v,w]=d.world(x,y,z)
    ctx.lights.push({x:u,y:v,z:w,radius:r,color:c,strength:k})
  }
}
