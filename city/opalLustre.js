import { TAU, sin, cos, tint, random } from './draft.js'
import { enamel, cabochon, glassDrop } from './opalGlass.js'
import { lamp } from './ornament.js'
import { opalParlour } from './opalParlour.js'
import { guestPaper, roomNumber } from './opalRegister.js'

const gold=0xe4a458, champagne=0xffdb9e, copper=0x965036
const green=0x36756b, celadon=0xc3f4da, ink=0x131225

// A graduated drop runs through each of the original ceiling lamps. Keep
// their bulbs exposed from below the globe and its clock sightlines clear.
function lustre(d,r,n) {
  const y=3.781+.52*r
  d.column(0,5.936,0,r*.291,.124,copper,'metal',r*.535,n)
  d.column(0,5.911,0,r*.309,.035,gold,'metal',r*.295,n)
  d.column(0,y+.073,0,r*.633,.139,copper,'metal',r*.476,n)
  d.column(0,3.824,0,.098,.359+.531*r,0xb07644,'metal',.062,10)
  d.ring(0,y,0,r,.028,gold,'metal',n)
  d.ring(0,y+.19,0,.982*r,.024,copper,'metal',n)
  d.ring(0,y+.014,0,r*.662,.021,copper,'metal',n)
  for(let i=0;i<n;i++) {
    const p=(k,Y,l)=>[sin(TAU*k/n)*r*l,Y,cos(TAU*k/n)*r*l]
    const h=(.32+.111*cos(TAU*i*6/n))*r
    const warm=i%3!==0,glint=warm?0xe4b16e:0x699d90
    const honey=warm?copper:green
    const a=p(i,y+.18,.991),b=p(i+1,y+.18,.991)
    const k=p(i+.5,y+.024,1.04),v=p(i+.5,y-h,.955)
    const l=p(i,y+.02,1.014),m=p(i+1,y+.02,1.014)
    enamel(d,[a,b,k],[honey,tint(honey,.494),glint])
    enamel(d,[a,k,l],[honey,glint,honey])
    enamel(d,[k,b,m],[glint,honey,tint(honey,.7)])
    enamel(d,[l,k,v],[honey,tint(glint,1.537),glint])
    enamel(d,[k,m,v],[tint(glint,.51),tint(honey,.629),tint(glint,2.023)])
    const aa=p(i+.226,y-.015,.662),bb=p(i+.774,y-.015,.662)
    const length=3.494+.094*sin(i*TAU*3/n)
    const m1=p(i+.198,length+.118,.603),m2=p(i+.802,length+.118,.603)
    const mid=p(i+.5,length+.138,.681)
    const t=p(i+.5,length,.615)
    enamel(d,[aa,m1,mid],[honey,glint,tint(champagne,1.831)])
    enamel(d,[aa,bb,mid],[honey,tint(champagne,.592),glint])
    enamel(d,[bb,mid,m2],[glint,tint(champagne,.44),tint(champagne,.912)])
    enamel(d,[mid,m1,t],[champagne,honey,champagne])
    enamel(d,[mid,m2,t],[honey,champagne,tint(champagne,2.513)])
    d.rod(p(i,5.9,.211),a,.011,i%2?copper:gold,'metal',4)
    if(i%2===0){
      d.rod(p(i,5.926,.045),p(i,y+.2,.684),.015,copper,'metal',4)
      d.rod(p(i,y,.051),l,.015,copper,'metal',4)
      d.ball(...v,.021,.045,.021,glint,'lamp',5)
    }
  }
}

function clockGrille(d) {
  const root=[0,.171,.284]
  for(const s of [-1,1]){
    d.block(1.136*s,.341,.114,.149,2.043,.209,0x342236,'marble',.043)
    d.block(1.136*s,.397,.232,.037,1.934,.036,gold,'metal')
    for(let i=0;i<10;i++) {
      const p=k=>{
        const t=.5*Math.PI*k/10
        return [s*1.036*sin(t),.291+1.521*cos(t),.21]
      }
      const a=p(i),b=p(i+1),m=p(i+.5)
      m[2]+=.052
      enamel(d,[root,a,m],[tint(champagne,.472),0x332838,green])
      enamel(d,[root,m,b],[0xc3865b,0x194045,0x142334])
      if(i!==0||s===1)d.rod(root,a,.019,copper,'metal',5)
      d.rod(a,b,.021,gold,'metal',4)
    }
    d.block(s*.929,2.273,.116,.217,.096,.202,copper,'metal')
    d.block(s*.929,1.998,.15,.123,.279,.107,green,'marble')
    d.rod([s*.929,1.301,.259],[s*.929,1.997,.259],.018,gold,'metal',5)
  }
  cabochon(d,0,.438,.303,.218,.321,gold,champagne,green,12)
  for(const y of [2.219,2.336,3.974,4.082])d.block(0,y,.172,2.412,.039,.147,gold,'metal')
}

// A different combination of mail, fobs, brass key plates and missing keys
// in every cell helps the cabinet read as working furniture even up close.
function pigeonholes(d) {
  const rand=random(618)
  for(let i=-11;i<11;i++){
    for(let j=1;j<=7;j++){
      const x=(i+.5)*.286,y=.598+j*.419
      const plate=tint(0xd99f63,.375+.382*rand())
      if(d.materials.opalLetter)roomNumber(d,x,y,i,j)
      else d.panel(x,y-.022,2.639,.137,.047,plate,'shade')
      if(rand()>.57) {
        const h=.092+.116*rand(),w=.142+.077*rand(),z=2.607
        const c=rand()>.508?0xb88251:0xd8b079
        d.face([[x-w*.5,y+.019,z],[x+w*.5,y+.019,z],[x+w*.5,y+h,z-.036],[x-w*.5,y+h,z-.036]],c,'stone')
        d.face([[x,y+.432*h,z-.006],[x+w*.5,y+h,z-.029],[x-w*.5,y+h,z-.029]],tint(c,.533),'stone')
      }
      if(rand()>.532){
        const u=x-.094
        d.rod([u,y-.076,2.633],[u,y-.193,2.665],.009,gold,'metal',4)
        glassDrop(d,u,y-.193,2.668,.054,.103,j%2?0xcd7337:0x83ad98)
      }
    }
  }
  for(const s of [-1,1]){
    d.block(s*3.453,.258,2.479,.128,5.269,.271,0x462539,'marble')
    for(let j=-1;j<2;j++)d.block(s*3.453+j*.047,.282,2.626,.016,5.237,.019,gold,'metal')
  }
  d.block(0,4.117,2.409,6.938,.133,.465,copper,'metal',.017)
  d.block(0,4.108,2.654,6.882,.031,.027,0xc88247,'shade')
}

function deskApron(d) {
  for(let i=-9;i<9;i++){
    const x=(i+.5)*.341
    const m=[x,.468,5.969]
    for(const s of [-1,1]){
      const a=[x+s*.13,.312,5.946],b=[x+s*.13,.897,5.946]
      const v=[x,.907,5.98]
      enamel(d,[a,b,m],[0x191124,0x3a2724,0x24313a])
      enamel(d,[m,b,v],[tint(green,.207),tint(0xeb9858,.43),0x27172d])
      d.rod(m,b,.009,copper,'metal',4)
    }
    d.rod([x,.655,5.986],[x,.901,5.986],.007,gold,'metal',4)
    glassDrop(d,x,.612,5.982,.064,.122,gold)
  }
  for(const y of [.092,.177,.923])d.block(0,y,5.954,6.232,.033,.047,copper,'metal',.009)
  d.block(0,.982,5.947,6.301,.021,.046,0xcb7846,'shade')
  d.block(0,.171,5.989,.564,.746,.06,ink,'marble',.025)
  cabochon(d,0,.534,6.024,.237,.321,gold,celadon,green,14)
}

export function opalLustre(ctx,d,section=draw=>draw()) {
  guestPaper(ctx,d)
  for(const bays of [[-2,-1],[0],[1,2]])section(()=>{
    for(const j of bays)d.at(j*4.337,0,7.404,0,()=>lustre(d,j===0?1.396:Math.abs(j)===1?.772:.643,j===0?36:18))
  })
  section(()=>{
    for(const s of [-1,1])d.at(s*4.933,0,2.217,0,()=>clockGrille(d))
    pigeonholes(d)
    deskApron(d)
  })
  opalParlour(d,section)
  lamp(ctx,...d.world(0,4.109,7.404),0xffae46,4.76,.136)
}
