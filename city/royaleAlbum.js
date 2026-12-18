import * as THREE from 'three'
import { starlightPlate } from '../render/carltonPlate.js'
import { random, sin, cos } from './draft.js'

// A street impression of the same illustration visitors see in the guide.
// Registration scratches, a cream keyline and all type stay on the paper.
export function recordPrint(ctx){
  if(typeof document==='undefined')return ctx.materials.lamp
  const paper=document.createElement('canvas')
  paper.width=384
  paper.height=712
  const g=paper.getContext('2d'),unit=random(893116)
  const cream='#ffdda1',night='#170f1d',red='#b32c36'
  const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  box(night,0,0,384,512)
  box(cream,6,6,372,500)
  box(night,8,8,368,496)
  g.save()
  g.translate(13,13)
  g.scale(358/490,358/490)
  starlightPlate(g)
  g.restore()
  box(cream,13,389,358,98)
  const word=(text,y,w,h,ink,face='bold Georgia')=>{
    g.font=face.split(' ')[0]+' 90px '+face.split(' ')[1]
    const m=g.measureText(text)
    g.save()
    g.fillStyle=ink
    g.translate(192-w/2,y)
    g.scale(w/m.width,h/(m.actualBoundingBoxAscent||64))
    g.fillText(text,0,0)
    g.restore()
  }
  word('THE  STARLIGHT  TRIO',414,228,14,red,'bold Arial')
  word('Velvet Hour',458,314,35,night)
  for(const x of [26,311])box(red,x,405,47,2)
  box(red,14,470,356,16)
  word('S T A R L I G H T     R E C O R D S     •     7 8    R P M',481,211,8,cream,'bold Arial')
  for(let j=0;j<3540;j++)box(j%2?'#20112027':'#fff3b01e',unit()*384,unit()*512,.5+unit(),.6+unit()*1.97)
  for(let j=0;j<180;j++)box(j%2?'#2519340d':'#fff3ba10',unit()*384,unit()*512,1+unit()*121,1)
  // The enamel house notice and the printed bill share the same plate.
  // Leave a gutter at the join to keep the colour intact under mipmaps.
  g.save();g.translate(0,512)
  box(night,0,0,384,200)
  box(cream,6,7,372,186)
  box(red,10,11,364,178)
  box(night,19,20,346,160)
  for(const side of [1,-1]){
    g.save()
    g.translate(192,99);g.scale(side,1)
    for(let j=0;j<3;j++){
      box(cream,84,-58+j*5,55-j*7,2)
      box(cream,72,45+j*5,54-j*7,2)
    }
    g.translate(147,-53);g.rotate(Math.PI*.25);box(cream,-6,-6,12,12)
    g.restore()
  }
  word('S T A R L I G H T',54,141,14,cream,'bold Arial')
  word('HOUSE FULL',122,308,49,cream)
  word('T O N I G H T',159,119,16,cream,'bold Arial')
  for(let i=0;i<1536;i++)box(i%2?'#29152728':'#f8ddac1e',384*unit(),200*unit(),.5+unit(),.5+unit())
  g.restore()
  const map=new THREE.CanvasTexture(paper)
  map.name='Starlight Records • Velvet Hour'
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  map.userData.streetPrint=true
  return ctx.ink(0xffffff,{map,vertexColors:true,emissive:.847,lit:.141,rim:.116})
}

const bill=[[0,201/712],[1,201/712],[1,1],[0,1]]
const tag=[[0,0],[1,0],[1,198/712],[0,198/712]]

// Hanging enamel plaque on one side, the illustrated bill on the other.
// The chain, screw eyes and lip sit proud of the smoked glass. Both fit
// inside the pull handles, which are the furthest projection at 24 cm.
export function programme(d,s){
  const brass=0xb78040,gold=0xffce76,ink=0x141325
  const x=.321*s,y=s<0?1.697:1.638,w=s<0?.432:.303,h=s<0?.225:.404
  d.block(x,y-.009,.188,w+.023,h+.018,.018,brass,'metal',.008)
  d.block(x,y-.004,.196,w+.009,h+.009,.011,ink,'metal',.004)
  d.panel(x,y,.203,w,h,0xffefd1,'shellac',s<0?tag:bill)
  for(const k of [-1,1]){
    const u=x+w*.348*k,v=y+h+.011
    d.rod([u,v,.197],[x,2.239,.179],.004,gold,'metal',4)
    d.rod([u,v-.01,.188],[u,v-.01,.211],.01,brass,'metal',6,.007,true)
  }
  d.rod([x,2.24,.163],[x,2.24,.198],.014,gold,'metal',8,.011,true)
}

// A suspended gold pressing in the last, narrow display. A real edge,
// spindle, stamped grooves and hooks are visible through the side pane.
function presentation(d){
  const rim=0xe9a14e,bright=0xffd693,gilt='gilt',ink=0x1d0f24,red=0xb31832
  const P=(a,r,z)=>[r*cos(a),1.854+r*sin(a),z]
  const n=44,T=Math.PI*2/n
  d.rod(P(0,0,.028),P(0,0,.073),.364,ink,'metal',n,.373,true)
  d.rod(P(0,0,.071),P(0,0,.082),.365,rim,'metal',n,.363)
  const band=(i,r,s,h,color)=>{
    d.face([P(i*T,r,h),P(i*T,s,h),P((i+1)*T,s,h),P((i+1)*T,r,h)],color,gilt)
  }
  for(let i=0;i<n;i++){
    band(i,.128,.363,.083,i%11===3||i%11===4?bright:i%11===7?0xb26641:rim)
    for(const r of [.141,.196,.244,.311,.357])band(i,r-.004,r,.087,r===.357?bright:0xad4d2a)
  }
  d.rod(P(0,0,.062),P(0,0,.096),.132,red,gilt,24,.129,true)
  d.rod(P(0,0,.088),P(0,0,.112),.027,ink,'metal',12,.024,true)
  d.rod(P(0,0,.106),P(0,0,.128),.011,rim,gilt,8,.007,true)
  for(const s of [-1,1]){
    const x=s*.277
    const hook=.129*s
    d.rod([x,2.068,.059],[hook,2.892,.059],.008,rim,'metal',5)
    d.rod([x,2.075,.034],[x,2.075,.103],.019,rim,gilt,8,.018,true)
    d.rod([hook,2.843,.061],[hook,2.935,.061],.027,ink,'metal',8,.038,true)
    for(let k=0;k<3;k++){
      const y=1.854+s*(.059+.017*k)
      d.panel(0,y,.103,.182-.014*k,.008,k===0?bright:rim,gilt)
    }
  }
}

export function recordWindow(d){
  const walnut=0x501f25,bronze=0x9a5831,gilt=0xffc36d,night=0x0e1022
  d.at(-10.172,0,0,0,()=>presentation(d))
  d.at(-4.5255,0,0,0,()=>{
    d.block(0,.736,.177,1.481,2.121,.169,walnut,'metal',.026)
    d.block(0,.817,.257,1.427,1.932,.028,bronze,'metal')
    d.panel(0,.893,.282,1.344,1.792,0xffffff,'shellac',bill)
    for(const s of [-1,1]){
      d.block(s*.707,.843,.284,.045,1.903,.051,gilt,'metal',.009)
      for(const y of [.866,2.712])d.rod([s*.707,y,.311],[s*.707,y,.334],.029,gilt,'gilt',6,.019,true)
      // Faceted lights slotted in the dark side flutes.
      d.block(s*.902,.911,.208,.163,1.819,.144,walnut,'metal',.014)
      d.block(s*.902,1.219,.266,.066,1.233,.051,0xf5bb82,'lamp')
      for(const y of [1.204,1.296,2.365,2.448])d.block(s*.902,y,.243,.118,.042,.126,bronze,'metal')
    }
    d.block(0,2.759,.246,1.586,.071,.148,night,'metal',.031)
    d.block(0,2.804,.26,1.616,.021,.154,gilt,'metal',.009)
    d.block(0,.565,.265,2.015,.11,.258,walnut,'metal',.026)
    d.block(0,.656,.294,2.033,.025,.238,gilt,'metal',.018)
    // 10-inch shellac singles in printed sleeves propped on the shelf.
    for(let i=-2;i<=2;i++){
      const x=i*.351,y=.819
      d.block(x,.681,.318,.288,.281,.027,i%2?bronze:walnut,'metal')
      d.rod([x,y,.331],[x,y,.352],.132,night,'metal',22,.128,true)
      d.rod([x,y,.353],[x,y,.362],.059,i%2?0x287c80:0xc73447,'lamp',12,.055,true)
      d.rod([x,y,.363],[x,y,.368],.013,gilt,'gilt',6,.011,true)
      for(let j=-1;j<=1;j++){
        const u=i*.416+j*.061
        d.rod([x+.057*cos(u),y+.057*sin(u),.355],[x+.12*cos(u),y+.12*sin(u),.355],.004,bronze,'metal',4)
      }
      d.block(x,.682,.37,.296,.04,.031,bronze,'metal')
      d.panel(x,.698,.389,.217,.012,gilt,'metal')
    }
  })
}