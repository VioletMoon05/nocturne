import {cos,sin,TAU} from './draft.js'
import {paint,wash} from './lapidary.js'
import {crop} from './argentPrint.js'
import {ticket} from './empressPrint.js'

const steel=0x203242,ink=0x0d1523,night=0x090c18,wine=0x611428,brass=0x9e522b
const gold=0xed9952,brim=0xfec781,opal=0xffebbc
const sides=[-1,1]
const glowUV=[[0,0],[1,0],[1,1],[0,1]]

// The ticket booth is set in front of the triangular foot of the wheel.
// Its sill stays behind the promenade kerb. The plate, grille and counter
// have separate reveals and remain visible in a glancing view at the stop.
export function payWindow(d,x){
  d.at(x,0,0,0,()=>{
    d.block(0,.124,.068,7.226,4.016,.166,steel,'shell',.061)
    for(const s of sides){
      // Etched curved transoms and a faceted pedestal below each lamp.
      const a=s*2.568
      d.block(a,.132,.173,1.858,4.064,.237,ink,'marble',.051)
      d.panel(a,1.183,.319,1.504,2.625,0x613332,'inlay')
      for(let j=-3;j<=3;j++){
        const h=Math.abs(j)*.19
        const b=a+j*.192
        d.rod([b,1.304+h,.337],[b,3.683-h,.337],.046,j%2?brass:gold,j%2?'brass':'inlay',7,.019)
      }
      for(const v of sides){
        d.chain([[a,1.38,.397],[a+v*.752,2.459,.397],[a,3.51,.397]],.041,gold,'brass',5)
        d.chain([[a,1.581,.404],[a+v*.575,2.459,.404],[a,3.319,.404]],.018,brim,'inlay',5)
      }
      d.column(a,1.876,.379,.018,.278,brass,'metal',.123,9)
      d.column(a,2.113,.375,.15,.673,opal,'diffuser',.112,10)
      for(const h of [2.051,2.097,2.746,2.811])d.column(a,h,.372,.161,.043,brass,'brass',.143,10)
      for(const b of [-.119,0,.119])d.rod([a+b,2.133,.508],[a+.737*b,2.741,.479],.012,brass,'metal',4)
      d.panel(a,1.642,.534,1.774,1.872,0x712803,'bloom',glowUV)
      d.block(1.642*s,.124,.23,.22,3.997,.239,brass,'metal',.047)
      d.block(1.642*s,.23,.348,.116,3.695,.032,steel,'shell',.017)
      for(const t of sides)d.rod([1.642*s+.068*t,.231,.371],[1.642*s+.068*t,3.987,.371],.017,brim,'inlay')
      d.block(3.481*s,.12,.184,.277,4.016,.333,steel,'shell',.041)
      d.panel(3.481*s,.319,.358,.084,3.569,gold,'inlay')
      d.panel(2.613*s,.391,.321,1.419,.482,0xffffff,'empress',crop(...ticket(s>0?4:5)))
    }
    // Bookmatched black marble with a pale heel, walnut ticket return.
    d.block(0,.115,.251,3.178,.888,.163,ink,'marble',.036)
    for(let j=-3;j<=3;j++){
      const a=j*.433
      d.block(a,.227,.349,.382,.681,.069,steel,'shell',.021)
      d.panel(a,.298,.387,.29,.48,night,'marble')
      d.panel(a,.278,.392,.304,.013,gold,'inlay')
      d.face([[a,.404,.394],[a+.059,.538,.394],[a,.669,.394],[a-.059,.538,.394]],j===0?brim:brass,'inlay')
    }
    for(const h of [.136,.946,3.874,4.027]){
      d.block(0,h,.298,7.262,.083,.242,brass,'metal',.031)
      d.panel(0,h+.029,.424,7.113,.024,brim,'inlay')
    }
    d.block(0,1.019,.373,3.314,.115,.322,0x85502f,'walnut',.044)
    d.block(0,1.059,.544,3.235,.022,.026,gold,'brass')
    d.panel(0,1.137,.191,3.096,2.048,0x36161a,'shell')
    for(let j=-3;j<=3;j++){
      const a=j*.427
      const base=j%2?0xf3ac54:0xffd881
      wash(d,a,1.149,.23,.387,2.017,0x7d352b,base,'diffuser')
    }
    d.panel(0,1.149,.283,3.033,2.013,steel,'glass')
    // Teller grille is cut to a round speaking aperture, with a clear
    // slot below for passing tickets under the glass.
    for(let j=-12;j<=12;j++){
      const a=j*.118,r=.216
      const y=Math.sqrt(Math.max(0,r*r-a*a))
      const h=Math.abs(j)<=2?1.255:1.157
      const w=j%4===0?.023:.011
      d.rod([a,h,.349],[a,1.745-y,.349],w,brass,'brass',6)
      d.rod([a,1.745+y,.349],[a,3.156,.349],w,brass,'brass',6)
    }
    for(const h of [1.26,2.106,2.937,3.062])d.rod([-1.547,h,.358],[1.547,h,.358],.022,brass,'brass',6)
    for(const s of sides)for(let i=0;i<6;i++){
      const a=s*(.118+i*.236)
      d.chain([[a-.118,2.189,.361],[a,2.792,.362],[a+.118,2.189,.362]],.016,brass,'metal')
    }
    d.rod([0,1.745,.28],[0,1.745,.347],.204,night,'marble',24,.211,true)
    for(const r of [.209,.228,.244])d.bezel(0,1.745,.364,r,.012,gold,'brass',24)
    for(let j=-2;j<=2;j++){
      const w=Math.sqrt(.025-.0036*j*j)
      d.rod([-w,1.745+j*.06,.361],[w,1.745+j*.06,.361],.017,brass,'metal',6)
    }
    d.block(.93,1.157,.4,.641,.278,.081,wine,'shell',.017)
    d.panel(.93,1.163,.462,.609,.249,0xffffff,'empress',crop(...ticket(6)))
    // Stubs on the counter, partly unwound admission roll on the spindle.
    for(let i=0;i<4;i++)d.at(-.632+i*.011,1.137+i*.0039,.434,-.267+i*.13,()=>{
      d.block(0,0,0,.142,.0034,.061,i%2?0xdd8661:0xffcc84,'canvas')
      for(let k=0;k<4;k++)d.block(.048,.0038,-.023+k*.014,.004,.0005,.006,ink,'canvas')
    })
    d.rod([-.931,1.243,.382],[-.841,1.243,.382],.107,brim,'canvas',18,.11,true)
    d.rod([-1.05,1.243,.382],[-.769,1.243,.382],.023,brass,'metal',7)
    for(const a of [-.963,-.798])d.block(a,1.132,.384,.029,.133,.034,brass,'metal')
    d.block(0,3.147,.301,3.132,.689,.142,wine,'shell',.04)
    d.panel(0,3.184,.408,2.592,.597,0xffffff,'empress',crop(...ticket(6)))
    // Deep rain hood with folded fascia and individually wired lamps.
    d.block(0,3.794,.682,7.606,.187,1.371,ink,'shell',.24)
    for(const h of [3.796,3.931])d.block(0,h,.703,7.641,.033,1.398,brass,'brass',.236)
    for(let j=-7;j<=7;j++){
      d.column(j*.467,3.728,1.196,.078,.069,brass,'metal',.081,7)
      d.ball(j*.467,3.719,1.196,.058,.037,.058,j%3?opal:brim,'shade',7)
    }
  })
}

// The outside piers are not blind walls. At the level of a rider's eye
// the ribs open out, letting the street move in parallax beyond the rail.
export function saddle(d){
  d.block(0,.067,-1.236,3.159,.059,3.061,0x583833,'walnut')
  for(let j=-7;j<=7;j++)d.panel(j*.202,.077,.299,.014,.033,brass,'metal')
  for(let j=-6;j<=6;j++)d.block(j*.216,.125,-1.29,.008,.005,2.94,ink,'metal')
  d.at(0,0,-2.173,Math.PI,()=>{
    d.block(0,3.364,-.13,4.196,1.12,.378,wine,'shell',.065)
    d.panel(0,3.49,.068,3.154,.791,0xffffff,'empress',crop(...ticket(7)))
    for(const s of sides){
      // Reverse faces of the six-metre poster pylons seen on ascent.
      const a=s*7.93
      d.block(a,.145,-.784,4.123,4.317,.258,steel,'shell',.081)
      d.panel(a,.393,-.617,1.931,3.709,0xeed6ad,'empress',crop(s>0?1536:1024,0,512,1024))
      for(const t of sides){
        d.block(a+1.394*t,.087,-.578,.219,4.546,.274,brass,'brass',.069)
        d.block(a+1.394*t,.547,-.435,.109,3.489,.116,0xffb262,'diffuser')
      }
      for(const h of [.172,4.204])d.block(a,h,-.583,4.271,.129,.266,brass,'metal')
      for(let j=0;j<11;j++){
        const x=s*(1.851+j*.757)
        d.block(x,4.629,-.716,.618,1.741,.206,j%2?wine:steel,'shell',.04)
        for(const t of sides){
          const a0=[x,5.507,-.583],a1=[x+t*.263,5.519,-.583]
          paint(d,[[x,4.75,-.591],a0,a1],[t===1?steel:brass,gold,brass],'inlay')
          paint(d,[a0,[x,6.241,-.591],a1],[brass,opal,steel],'inlay')
        }
      }
    }
  })
}

// Embossed retaining ring for the ticket-hall crown. Glints are fixed
// to the castings and the screws, independently of the wheel behind it.
export function crownCollar(d,s){
  d.at(s*10.077,0,.163,0,()=>{
    d.block(0,.127,-.151,.748,6.833,.443,steel,'marble',.097)
    d.block(0,4.433,.053,.861,2.689,.561,brass,'metal',.103)
    d.block(0,4.49,.275,.709,2.563,.259,ink,'shell',.058)
    for(let j=-2;j<=2;j++){
      const a=j*.124
      d.block(a,4.587,.403,.076,2.323,.064,gold,'inlay')
    }
    for(let j=0;j<24;j++){
      const a=TAU*j/24
      const p=r=>[r*cos(a),5.716+r*sin(a),.507]
      const t=(r,w)=>[r*cos(a+w),5.716+r*sin(a+w),.489]
      paint(d,[p(.445),t(.746,-.077),t(.746,.077)],[steel,gold,j%2?opal:brass],'inlay')
    }
    d.rod([0,5.716,.413],[0,5.716,.503],.501,ink,'marble',24,.483,true)
    for(const r of [.38,.451])d.bezel(0,5.716,.511,r,.023,gold,'brass',24)
    d.ball(0,5.716,.518,.254,.254,.116,brim,'diffuser',12)
    for(const y of [.186,2.673,4.293,7.128])d.block(0,y,.196,.958,.136,.574,brass,'metal',.048)
  })
}
