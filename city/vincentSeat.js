import { sin, rounded, tint } from './draft.js'

// The five chairs are fixed to the original hydraulic spindles. Upholstery
// rolls around the brass frame on both faces, including the one visible
// from the street. The binding at the shoulder follows the actual pleats.
const sides=[-1,1]
const wine=0x692232, ox=0x481829, dark=0x1f1620, red=0xa14a3c
const green=0x214143, ivory=0xe1c598, bright=0xf2bc78
const nickel=0xb7a9a3, gold=0xc78949, copper=0x98543a, iron=0x282235
const metal='metal',hide='hide',enamel='enamel'

function back(d,t){
  const n=18
  // Padded leather pinched between the seams of the front and back.
  const p=(i,v,f)=>{
    const u=2*i/n-1,edge=u*u
    const pleat=(i%2)*(.012+.017*sin(Math.PI*v))
    const h=.717+v*(.726-.089*edge**3)
    const z=(f>0?.346:.204)+.066*v-.064*edge+f*pleat
    return [.386*u*(1-.117*v**4),h,z]
  }
  const levels=[0,.118,.641,.914,1]
  for(let i=0;i<n;i++){
    for(const f of sides){
      const points=levels.map(v=>p(i,v,f))
      for(let j=0;j<levels.length-1;j++){
        const a=levels[j],b=levels[j+1]
        const q=[p(i,a,f),p(i+1,a,f),p(i+1,b,f),p(i,b,f)]
        d.face(f>0?q:q.reverse(),tint(wine,(i%2?.91:1.11)*(j===0?.67:1)),hide)
      }
      if(i%2===0&&i)t.chain(points,.0045,ox,hide,4)
      if(i%4===0&&i){
        const [x,y,z]=p(i,.641,f)
        t.rod([x,y,z-f*.013],[x,y,z+f*.016],.015,copper,metal,7,.011,true)
      }
      d.rod(p(i,1,f),p(i+1,1,f),.011,red,hide,5)
    }
    d.face([p(i,1,1),p(i+1,1,1),p(i+1,1,-1),p(i,1,-1)],wine,hide)
    d.face([p(i,0,-1),p(i+1,0,-1),p(i+1,0,1),p(i,0,1)],dark,hide)
  }
  for(const s of sides){
    const j=s<0?0:n
    for(let i=1;i<levels.length;i++){
      const a=levels[i-1],b=levels[i]
      const q=[p(j,a,1),p(j,a,-1),p(j,b,-1),p(j,b,1)]
      d.face(s>0?q:q.reverse(),ox,hide)
      for(const f of sides)d.rod(p(j,a,f),p(j,b,f),.012,copper,metal,6)
    }
    const u=s*.146
    d.column(u,1.364,.309,.018,.221,nickel,metal,.018,7)
    t.column(u,1.424,.309,.032,.047,gold,metal,.029,7)
    d.rod([0,1.559,.316],[s*.229,1.559,.316],.103,wine,hide,12,.109)
    d.rod([s*.228,1.559,.316],[s*.266,1.559,.316],.11,ox,hide,12,.078,true)
    t.rod([s*.246,1.559,.316],[s*.257,1.559,.316],.095,red,hide,12,.092)
    t.rod([s*.257,1.559,.316],[s*.279,1.559,.316],.051,bright,metal,10,.041,true)
    t.rod([s*.274,1.559,.316],[s*.287,1.559,.316],.027,dark,metal,8,.021,true)
  }
  // Inlaid pull plate and finger bar at the rear of the seat.
  for(const s of sides){
    d.rod([s*.183,1.226,.356],[s*.183,1.226,.448],.023,gold,metal,7,.031)
    t.rod([s*.183,1.226,.395],[s*.183,1.226,.429],.049,copper,metal,8,.038)
    t.rod([s*.183,1.226,.424],[s*.183,1.226,.437],.039,nickel,metal,8,.038)
  }
  d.rod([-.218,1.226,.449],[.218,1.226,.449],.016,gold,metal,7,.016,true)
  const pin=(x,y,z)=>[x,1.019+y,z]
  d.rod(pin(0,0,.363),pin(0,0,.415),.087,gold,metal,12,.081,true)
  t.rod(pin(0,0,.413),pin(0,0,.424),.067,green,enamel,12,.063,true)
  for(const s of sides)t.rod(pin(s*.031,.027,.427),pin(0,-.032,.427),.006,bright,metal,4)
}

function pump(d,t){
  // Vitreous iron flares into an anchored foot. Expose the inner piston
  // and add a short stainless treadle on the aisle side of the column.
  for(const [h,y,r,u,c,m] of [
    [.025,.065,.353,.362,iron,metal],[.065,.093,.361,.35,gold,metal],
    [.092,.12,.348,.333,green,enamel],[.119,.19,.331,.204,ivory,enamel],
    [.188,.201,.214,.183,copper,metal],[.199,.327,.177,.158,green,enamel],
    [.325,.366,.176,.171,nickel,metal],[.363,.47,.119,.118,nickel,metal],
    [.461,.512,.142,.237,iron,metal],[.511,.531,.243,.268,gold,metal]
  ])d.column(0,h,0,r,y-h,c,m,u,18,0,h===.325||h===.119||h===.188)
  for(const [h,r,c] of [[.112,.34,nickel],[.236,.174,gold],[.304,.169,copper],[.408,.119,copper]])
    t.ring(0,h,0,r,.008,c,metal,16)
  for(const s of sides){
    const u=s*.118
    t.chain([[u,.303,.053],[u,.223,.344],[u,.226,.456]],.017,nickel,metal,6)
    const x=s*.294
    d.chain([[x,.537,-.179],[x,.134,-.398],[x,.103,-.607]],.022,copper,metal,7)
    t.rod([x,.154,-.364],[x,.156,-.435],.031,nickel,metal,8,.029,true)
  }
  t.rod([-.171,.226,.456],[.171,.226,.456],.033,iron,metal,10,.033,true)
  // Low, tilted stirrup meets the seated guest's soles at .119–.123 m.
  // Keep the first tread under his toes and clear of the walking lane.
  d.block(0,.066,-.493,.683,.026,.309,gold,metal,.04)
  d.block(0,.091,-.493,.626,.014,.293,iron,metal,.025)
  for(let j=0;j<=8;j++)t.block(0,.104,-.616+j*.031,.593,.01+.0033*j,.02,j%4?dark:nickel,metal,.005)
}

function arms(d,t){
  for(const s of sides){
    const x=s*.412
    d.solid(x,.819,.02,rounded(.144,.77,.061,3),.096,ivory,enamel,.91)
    d.solid(x,.906,.02,rounded(.143,.755,.059,3),.022,copper,metal)
    d.solid(x,.927,.02,rounded(.156,.746,.066,3),.05,wine,hide,.962)
    d.solid(x,.976,.02,rounded(.149,.73,.062,2),.024,ox,hide,.851)
    const A=[x,.562,-.187],B=[x,.803,-.284],C=[x,.868,.253],D=[x,.583,.26]
    d.chain([A,B,C,D],.029,copper,metal,7)
    for(const z of [-.226,.214]){
      t.column(x,.796,z,.04,.042,gold,metal,.049,7)
      t.column(x,.777,z,.035,.023,nickel,metal,.035,7)
    }
    t.chain([[x,.736,-.263],[x,.572,.026],[x,.797,.258]],.018,nickel,metal,5)
    t.rod([s*.425,.612,.167],[s*.468,.612,.167],.053,gold,metal,9,.046,true)
    t.rod([s*.468,.612,.167],[s*.479,.612,.167],.036,iron,metal,8,.027,true)
  }
}

export function clubChair(d,t,i){
  pump(d,t)
  const z=i===0?.069:-.021,shorten=i===0?.194:0
  d.solid(0,.511,z,rounded(.818,.782-shorten,.116,4),.059,iron,metal)
  d.solid(0,.564,z,rounded(.827,.79-shorten,.12,4),.025,gold,metal)
  d.solid(0,.587,z,rounded(.814,.785-shorten,.121,4),.11,ox,hide,1.027)
  d.solid(0,.692,z,rounded(.838,.813-shorten,.129,4),.021,red,hide)
  d.solid(0,.709,z,rounded(.836,.81-shorten,.129,4),.048,wine,hide,.896)
  back(d,t)
  arms(d,t)
}