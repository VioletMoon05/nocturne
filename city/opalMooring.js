import { TAU, HALF, sin, cos, tint } from './draft.js'
import { enamel, glassDrop, cabochon } from './opalGlass.js'
import { lamp } from './ornament.js'

const brass=0xd39652,copper=0x94593d,bark=0x57332d,shadow=0x13192a
const ice=0x71c8d0,glint=0xfbc477,sides=[-1,1]

// Port and starboard lights with a folded circular vent, Fresnel
// glass belts and a removable guard bolted to the existing mooring posts.
export function beaconGuard(d,side) {
  const x=side*1.791
  for(const [h,r,w,c] of [[.936,.119,.039,copper],[1.126,.121,.022,brass],[1.258,.148,.047,shadow],
    [1.316,.174,.012,brass],[1.358,.149,.016,copper],[1.583,.143,.027,copper],[1.61,.159,.027,shadow],
    [1.631,.154,.012,brass],[1.719,.077,.032,bark],[1.74,.083,.019,brass],[1.759,.049,.036,copper]]){
    d.column(x,h,0,r,w,c,'metal',r,12)
  }
  for(let j=1;j<=4;j++){
    const y=1.368+j*.044
    d.column(x,y,0,.124,.014,side<0?0x2f6866:0x963126,'shade',.127,10,0,false)
  }
  for(let j=0;j<8;j++) {
    const a=TAU*j/8
    const p=(y,r)=>[x+r*sin(a),y,r*cos(a)]
    d.chain([p(1.278,.133),p(1.382,.153),p(1.589,.152),p(1.715,.068)],.008,copper,'metal',5)
    d.ball(...p(1.343,.171),.011,.012,.011,brass,'metal',5)
    d.rod(p(1.022,.108),p(1.248,.103),.009,brass,'metal',5)
  }
  d.ball(x,1.81,0,.027,.037,.027,brass,'metal',8)
  for(let j=1;j<=5;j++){
    const u=side*(.594+j*.203)
    const b=.626+.038*(j%2)
    for(const s of sides) {
      d.rod([u+s*.036,.906,.031],[u,b,.036],.008,brass,'metal',5)
      d.rod([u,b,.036],[u+s*.08,.401,.033],.007,copper,'metal',5)
      d.rod([u+s*.08,.401,.033],[u,.211,.028],.007,copper,'metal',5)
      d.rod([u+s*.036,.906,.031],[u,.946,.016],.006,brass,'metal',4)
    }
    d.block(u,.201,.027,.014,.402,.019,copper,'metal')
    glassDrop(d,u,b,.051,.051,.127,j%2?glint:ice,0x60332d)
  }
  const u=side*.577
  for(const y of [.876,1.021,1.091])d.block(u,y,0,.156,.023,.172,y>.9?brass:copper,'metal',.028)
  d.block(u,.164,.067,.037,.711,.037,copper,'metal',.013)
  d.block(u,.198,.103,.016,.534,.018,brass,'metal')
  for(const y of [.263,.394,.786,.904]){
    d.rod([u-.034,y,.096],[u+.034,y,.096],.012,brass,'metal',7,.012,true)
  }
}

// Share rings along each strand. Open-ended straight segments otherwise
// leave little black triangles across the outer turn of every coil.
function hawser(d,x,z){
  const g=d.batch('metal')
  const steps=106,segments=5,turns=5.07
  for(const s of sides){
    const hue=tint(s<0?0x825840:0xb77952,1)
    for(let j=0;j<=steps;j++){
      const t=j/steps,a=(turns*t+.726)*TAU,b=t*TAU*18
      const r=.113+s*.009*cos(b),y=.089+.243*t+s*.009*sin(b)
      const base=g.p.length/3
      for(let i=0;i<=segments;i++){
        const q=TAU*i/segments,c=cos(q),h=sin(q)
        const pitch=(.243*h+s*.009*18*TAU*(cos(b)*h-sin(b)*c))/(r*turns*TAU)
        const k=1/Math.sqrt(1+pitch*pitch)
        d.vertex(g,x+(r+.014*c)*sin(a),y+.014*h,z+(r+.014*c)*cos(a),
          (c*sin(a)-pitch*cos(a))*k,h*k,(c*cos(a)+pitch*sin(a))*k,hue,.072*q,.076*a)
        if(j&&i){
          const n=base+i,m=n-segments-1
          g.i.push(m-1,n-1,n,m-1,n,m)
        }
      }
    }
  }
}

// The routed cap reprises the compass on the deck between the bitts.
export function cleat(d,x,z) {
  hawser(d,x,z)
  d.column(x,.378,z,.138,.012,bark,'metal',.129,16)
  d.column(x,.389,z,.122,.006,shadow,'metal',.121,16)
  d.ring(x,.396,z,.113,.005,brass,'metal',16)
  d.ring(x,.397,z,.061,.003,copper,'metal',12)
  const m=[x,.413,z]
  for(let i=0;i<8;i++){
    const p=(j,r)=>[x+r*cos(j*TAU/8),.398,z+r*sin(j*TAU/8)]
    const tip=p(i,i%2?.059:.104)
    d.face([m,tip,p(i-.5,.022)],brass,'metal')
    d.face([m,p(i+.5,.022),tip],copper,'metal')
  }
  d.column(x,.408,z,.018,.008,glint,'metal',.014,8)
}

// Raised opals in stamped shields. The glass and its bezel must fit
// inside the 42 mm door section so the sliding leaves clear both rails.
export function latch(d) {
  const p=(i,h)=>[.041*sin(i*TAU/10),.077*cos(i*TAU/10),h]
  for(let i=0;i<10;i++){
    const a=p(i,.009),b=p(i+1,.009),m=[0,.013,.02]
    d.rod(a,b,.006,brass,'metal',4)
    d.face([m,b,a],i%3===0?0x925032:i%3===1?glint:0xe0894d,'lamp')
    d.face([p(i,-.013),p(i+1,-.013),b,a],copper,'metal')
    d.face([[0,.013,-.016],p(i,-.013),p(i+1,-.013)],bark,'metal')
  }
  for(const s of sides){
    d.chain([[0,.213,0],[s*.052,.055,.009],[0,-.203,0]],.005,brass,'metal',4)
  }
}

// The companionway corners stay open. Slender tubes and bright bead
// seams are soldered to the inside face of the existing ironwork.
export function companionway(d) {
  for(const s of sides){
    const z=s*1.815
    d.block(-16.077,.917,z,6.701,.019,.136,copper,'metal')
    d.block(-16.081,.951,z,6.695,.014,.141,brass,'metal')
    d.block(-16.075,.209,z,6.694,.013,.043,brass,'metal')
    for(let i=0;i<3;i++){
      const x=-14.601-i*1.49
      d.column(x,1.111,z,.114,.015,brass,'metal',.097,8)
      d.column(x,1.327,z,.125,.018,bark,'metal',.118,8)
      d.column(x,.916,z,.111,.035,copper,'metal',.114,8)
      d.column(x,.272,z,.094,.612,shadow,'metal',.097,8)
      for(let j=-1;j<=1;j++)d.block(x+j*.034,.335,z-s*.094,.009,.487,.019,brass,'metal')
    }
    for(let i=0;i<3;i++){
      const x=-16.071+(i-1)*2.232
      const v=z-s*.041
      for(const side of sides){
        const p=(t,r)=>[x+side*(1.041-r*cos(t)),.913-r*sin(t),v]
        for(const r of [.341,.422]){
          const arc=Array.from({length:8},(_,j)=>p(j*HALF/7,r))
          arc.push([x+side*1.093,.913-r,z-s*.015])
          d.chain(arc,.009,brass,'metal',4)
        }
        d.rod([x+.178*side,.893,v],[x+.178*side,.733,v],.007,copper,'metal',4)
        d.rod([x+.178*side,.733,v],[x,.622,v],.008,copper,'metal',4)
      }
      d.rod([x,.643,v],[x,.274,v],.007,copper,'metal',4)
      d.at(x,0,v,s<0?0:Math.PI,()=>cabochon(d,0,.624,.009,.094,.091,brass,ice,0x1a4156,10))
    }
  }
}

export function musicWindow(ctx,d) {
  d.at(-3.82,0,-6.25,HALF,()=>{
    for(let i=0;i<5;i++){
      const x=-3.398+i*1.7
      const base=3.534
      d.block(x,base,.151,1.577,.057,.131,shadow,'metal')
      d.block(x,base+.036,.222,1.609,.017,.022,copper,'metal')
      for(let j=-5;j<=5;j++) {
        const h=.316-.169*Math.abs(j*.2),u=x+j*.124
        d.block(u,3.632,.157,.093,h,.084,shadow,'metal')
        d.block(u,3.651,.208,.021,h-.036,.018,j%2?copper:brass,'metal')
        const m=[u,3.607,.18]
        const a=[u-.034,3.714+h*.808,.197],b=[u+.034,3.714+h*.808,.197]
        const p=[u,3.682+h*.535,.222]
        enamel(d,[m,a,p],[0x1b293c,copper,j%2?0x724431:0x397582])
        enamel(d,[m,p,b],[bark,j%2?copper:0x3a7371,0x1b283d])
      }
      for(const s of sides){
        const u=x+s*.736
        d.block(u,.746,.041,.015,2.71,.019,brass,'metal')
        for(const k of [1.216,2.58])d.rod([u,k,.078],[u-s*.165,k+.166,.081],.009,brass,'metal',4)
        d.rod([u,3.044,.074],[u-s*.315,3.253,.074],.012,copper,'metal',5)
        d.rod([u,3.114,.087],[u-s*.236,3.253,.087],.008,brass,'metal',4)
        d.block(x+s*.417,.613,.056,.792,.021,.023,copper,'metal')
      }
      for(const y of [.389,.463])d.block(x,y,.156,1.619,.018,.026,copper,'metal')
      d.block(x,.055,.132,1.372,.237,.034,shadow,'metal')
      for(const y of [.087,.245])d.block(x,y,.154,1.211,.011,.014,brass,'metal')
    }
    for(const i of [-1,1]){
      const u=i*2.551
      d.block(u,2.194,.144,.19,.813,.077,shadow,'metal',.019)
      d.rod([u,2.288,.208],[u,2.78,.208],.041,0xeca563,'shade',8,.056)
      d.column(u,2.776,.208,.072,.165,copper,'metal',.004,7)
      d.column(u,2.159,.208,.006,.158,copper,'metal',.067,7)
      for(const h of [2.285,2.779])d.column(u,h,.207,.068,.021,brass,'metal',.066,7)
      lamp(ctx,...d.world(u,2.511,.279),0xf19256,.816,.354)
    }
  })
}

// Strings of gilt diamonds in the pavement, darkly pointed at both turns.
export function approachLine(d) {
  for(const z of [-10.894,-12.454]){
    d.block(-8.33,.001,z,8.344,.013,.019,copper,'metal')
    d.block(-8.33,.001,z+.058,8.347,.013,.012,brass,'metal')
    for(let j=-4;j<=4;j++){
      const x=-8.326+.917*j
      d.at(x,.001,z+.024,Math.PI/4,()=>{
        d.block(0,0,0,.099,.016,.099,brass,'metal')
        d.block(0,.016,0,.071,.002,.071,shadow,'metal')
      })
    }
  }
}
