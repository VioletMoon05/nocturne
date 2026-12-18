import { CanvasTexture, SRGBColorSpace } from 'three'
import { sin,cos,tint,TAU } from './draft.js'
import { enamel, cabochon } from './opalGlass.js'
import { lamp } from './ornament.js'

const copper=0x774029,brass=0xb47645,cream=0xffdfa8,ink=0x12212c
const opal=0xa3eee1,jade=0x235762,sea=0x183d4a
const pair=[-1,1]

// A vitreous enamel line map riveted into the streetcar pole. The two
// sides are read in the direction of travel from the same platform.
function route(ctx,d) {
  if(typeof document==='undefined'||!ctx.ink)return
  const canvas=document.createElement('canvas')
  canvas.width=224;canvas.height=896
  const g=canvas.getContext('2d',{alpha:false})
  const gold='#ffca7c',milk='#fff3d7',navy='#112535',green='#1d534d',rouge='#9f2f3b'
  function bar(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function dot(c,x,y,r){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
  function type(c,x,y,text,size,space=0,face='Trebuchet MS'){
    g.textAlign='center';g.fillStyle=c;g.font='700 '+size+'px "'+face+'", sans-serif'
    g.letterSpacing=space+'px';g.fillText(text,x,y,184)
  }
  bar(navy,0,0,224,896)
  for(const m of [6,13]){g.strokeStyle=gold;g.lineWidth=m===6?3:1;g.strokeRect(m,m,224-2*m,896-2*m)}
  bar(green,19,19,186,149)
  type(milk,112,55,'S T A R',28,1)
  type(gold,112,87,'AVENUE',33,1.4)
  type(milk,112,124,'ELECTRIC',19,3)
  type(milk,112,151,'RAILWAY',19,3)
  dot(navy,112,213,58);dot(gold,112,213,53);dot(rouge,112,213,49)
  type(milk,112,237,'24',67,.5,'Georgia')
  bar(gold,43,285,4,417)
  for(const [j,name] of ['WEST 144','WEST 96','MONARCH','OPAL ROOM','THE ROYALE','EAST 96','EAST 144'].entries()){
    const y=285+j*69
    if(j===3)bar(rouge,20,y-22,184,45)
    dot(gold,45,y,j===3?16:11);dot(j<3?green:navy,45,y,j===3?11:7)
    if(j===3)dot(milk,45,y,6)
    type(j<3?'#ccc2a3':milk,128,y+7,name,21,.33)
  }
  bar(green,20,749,184,127)
  type(milk,112,781,'EAST',24,4)
  type(gold,112,815,'BOUND',25,3)
  for(let i=0;i<4;i++){bar(milk,112-(i+1)*6,854-7*i,(i+1)*12,7)}
  const texture=new CanvasTexture(canvas)
  texture.colorSpace=SRGBColorSpace;texture.anisotropy=4
  texture.name='Line 24 • eastbound stops'
  d.materials.opalStops=ctx.ink(0xffffff,{map:texture,vertexColors:true,lit:.312,emissive:.723})
  for(const s of pair)d.at(0,0,0,s<0?Math.PI:0,()=>{
    d.panel(0,1.023,.092,.188,.752,0xfff6eb,'opalStops',[[0,0],[1,0],[1,1],[0,1]])
  })
}

// Rim, wings and the scalloped lamp stay inside the existing station
// marker's envelope. The metalwork does not cover the service direction.
export function opalRoundel(ctx,d) {
  d.at(-2.571,0,31.121,0,()=>{
    route(ctx,d)
    d.block(0,.988,0,.227,.826,.171,ink,'metal',.011)
    for(const y of [.328,.416,.898,.947,1.817,1.857,1.898]){
      const r=y<.5?.091:.078
      d.column(0,y,0,r,.029,brass,'metal',r+.006,10)
    }
    for(const s of pair)d.at(0,0,0,s<0?Math.PI:0,()=>{
      for(const j of pair){
        d.block(j*.103,1.007,.082,.011,.792,.046,brass,'metal',.003)
        for(const y of [1.009,1.792])d.ball(j*.103,y,.104,.008,.008,.006,cream,'shade',5)
        const u=j*.523
        d.block(u,2.114,.043,.024,.516,.041,brass,'metal',.006)
        // Paired little fins fit the shoulder of the existing roundel.
        for(let i=0;i<4;i++){
          const y=2.701+i*.051,x=.522-.021*i
          const m=[x*j,y+.077,.067]
          const a=[.241*j,y-.058,.044],b=[.441*j,y+.011,.079]
          enamel(d,[a,m,b],[copper,i%2?cream:opal,jade])
          d.rod(a,m,.011,brass,'metal',4,.006)
        }
        d.rod([j*.481,2.115,.035],[j*.039,1.917,.029],.013,brass,'metal',5)
        d.rod([j*.393,2.116,.052],[j*.073,2.007,.057],.009,cream,'shade',5)
      }
      for(const y of [2.125,2.622])d.block(0,y,.063,1.032,.014,.027,brass,'metal')
      for(const y of [1.006,1.792])d.block(0,y,.091,.213,.008,.014,copper,'metal')
      cabochon(d,0,1.981,.094,.07,.101,brass,opal,jade,10)
      // Shield the original 24 and TRAM lettering at the centre.
      for(let j=0;j<36;j++){
        const p=(k,r,z)=>[r*sin(TAU*k/36),3.048+r*cos(TAU*k/36),z]
        const m=p(j,.422,.103),v=p(j+1,.422,.103)
        const q=p(j,.461,.073),w=p(j+1,.461,.073)
        enamel(d,[m,v,w,q],[j%2?brass:sea,cream,ink,j%2?jade:copper])
        d.rod(q,w,.012,copper,'metal',4)
        d.rod(m,v,.011,brass,'metal',4)
        if(j%2===0){
          const point=p(j+.5,.429,.122)
          d.ball(...point,.014,.014,.014,tint(j%4?cream:opal,1.78),'shade',5)
        }
      }
    })
    lamp(ctx,...d.world(0,3.13,0),0xffbd71,1.471,.086)
  })
}
