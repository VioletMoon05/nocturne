import { TAU, cos, sin } from './draft.js'
import { ink, iron, brass, copper, bright, ice, cream, sides, lozenge, bend } from './terminalCraft.js'
import { wheel } from './movement.js'

// A continuous bend at the long ends of the tube. The darker jacket
// stays behind the opal core when seen at street height and in profile.
const letters={
  H:[[-.51,.786,-.51,-.786],[.51,.786,.51,-.786],[-.51,-.079,.51,-.079]],
  T:[[-.63,.787,.63,.787],[0,.787,0,-.787]],
  E:[[.489,.778,-.506,.778,-.506,-.778,.512,-.778],[-.506,-.087,.31,-.087]],
  L:[[-.485,.778,-.485,-.778,.574,-.778]],
  J:[[-.328,.777,.463,.777,.463,-.436,.372,-.664,.192,-.775,-.195,-.775,-.394,-.672,-.509,-.43]],
  A:[[-.588,-.781,-.083,.79,.074,.79,.584,-.781],[-.362,-.241,.362,-.241]],
  Z:[[-.499,.782,.509,.782,.509,.66,-.51,-.686,-.51,-.782,.51,-.782]],
  O:[Array.from({length:24},(_,i)=>[.548*cos(i*TAU/24),.795*sin(i*TAU/24)]).flat()],
}
function tube(d,letter,y,z,core,glass){
  for(const [k,line] of letters[letter].entries()){
    const path=[]
    for(let i=0;i<line.length;i+=2)path.push([line[i],y+line[i+1],z+.033*k])
    bend(d,path,.111,glass,'diffuser',letter==='O')
    bend(d,path.map(([x,h,w])=>[x,h,w+.113]),.051,core,'lamp',letter==='O')
    if(letter!=='O')for(const e of [path[0],path.at(-1)]){
      d.ball(...e,.112,.112,.112,glass,'diffuser',6)
      d.ball(e[0],e[1],e[2]+.113,.05,.05,.058,core,'lamp',6)
    }
  }
}
const wine=0x4b1a32,flame=0xff4953,sky=0x61d2ee,cobalt=0x264561
function cartouche(d,y,z,shade){
  for(const j of sides){
    for(let i=0;i<5;i++){
      const u=j*(.278+i*.163),h=y+.067-i*.102
      d.block(u,h,z,.117,1.118-.116*i,.113,i%2?copper:brass,'metal')
      d.panel(u,h+.085,z+.068,.044,.915-.121*i,shade,'diffuser')
    }
    d.chain([[0,y-.673,z+.139],[j*.472,y+.171,z+.139],[0,y+1.019,z+.139]],.074,bright)
  }
  lozenge(d,0,y+.183,z+.139,.429,.796,shade,'diffuser')
  lozenge(d,0,y+.183,z+.171,.228,.573,cream,'lamp')
}
export function blade(ctx,d,title,red) {
  const h=title.length*2.124+.605
  const glass=red?flame:sky,deep=red?wine:cobalt
  d.block(0,0,0,2.222,h+.418,.78,ink,'metal',.141)
  d.block(0,h-.026,0,1.462,1.582,.581,copper,'metal',.137)
  d.block(0,-.448,0,1.342,.673,.652,brass,'metal',.139)
  for(const j of sides){
    d.block(j*1.119,.086,0,.115,h+.354,.681,brass,'metal',.047)
    d.block(j*1.182,.167,0,.047,h+.147,.129,glass,'lamp')
    for(let i=0;i<4;i++){
      const y=.471+i*(h-1.056)/3
      d.block(j*1.174,y,0,.148,.116,.774,copper,'metal')
    }
  }
  for(const j of sides)d.at(0,0,0,j>0?0:Math.PI,()=>{
    d.panel(0,.105,.406,2.055,h+.142,deep,'metal')
    for(const k of sides){
      d.block(k*.909,.526,.426,.057,h-.67,.069,glass,'diffuser')
      d.rod([k*1.011,.643,.44],[0,-.097,.44],.042,brass)
      d.rod([k*1.082,h-.291,.443],[0,h+.579,.443],.037,glass,'lamp')
      for(let i=0;i<14;i++)
        wheel(d,k*1.052,.772+i*(h-1.354)/13,.467,.043,.057,bright,'metal',6)
    }
    for(let i=0;i<title.length;i++)tube(d,title[i],h-1.441-2.124*i,.542,red?0xffcc8d:0xfff3c7,glass)
    cartouche(d,h+.59,.471,red?sky:flame)
    for(const k of [1.951,h*.545,h-.949])
      ctx.glow(...d.world(0,k,.957),glass,5.713,.219,'railway')
  })
}
function sconce(ctx,d,x,h,z) {
  d.at(x,h,z,0,()=>{
    for(const j of sides)for(let i=0;i<3;i++){
      const u=(.361+.139*i)*j
      d.block(u,-.786+.21*i,.041,.113,1.682-.417*i,.146,i%2?brass:iron,'metal')
      d.panel(u,-.586+.198*i,.143,.032,1.253-.377*i,ice,'diffuser')
    }
    d.column(0,-1.172,0,.111,.516,copper,'metal',.294,8)
    d.column(0,-.721,0,.267,1.626,cream,'diffuser',.26,8)
    for(const f of [-.746,.897])d.column(0,f,0,.336,.079,brass,'metal',.319,8)
    d.column(0,.963,0,.324,.276,iron,'metal',.062,8)
    for(let i=0;i<4;i++) {
      const a=i*Math.PI/3
      d.column(.267*cos(a),-.677,.267*sin(a),.026,1.628,brass,'metal',.022,6)
    }
    ctx.glow(...d.world(0,.105,.29),0xffb96a,4.367,.26,'railway')
  })
}

// Light from the hotel lounge spills between a bronze balcony and the
// masonry. The return to the corner is a separate flight of railings.
export function lounge(ctx,d,width,bays=4,red=false) {
  const pitch=width/bays
  d.block(0,-.449,.348,width+.466,.522,1.778,ink,'metal',.146)
  for(const y of [-.394,-.177,.978,1.076])d.block(0,y,1.22,width+.391,.062,.114,brass,'metal')
  d.panel(0,-.293,1.263,width+.233,.069,red?flame:sky,'diffuser')
  for(let i=0;i<bays;i++){
    const x=(i+.5-bays*.5)*pitch
    d.at(x,0,0,0,()=>{
      const a=pitch*.495
      d.block(0,.042,.267,pitch-.012,3.254,.552,iron,'metal')
      d.panel(0,.129,.562,pitch-.237,2.941,i%3?0x351826:0x291e2c,'metal')
      for(const j of sides){
        const u=j*(a-.239)
        d.panel(u,.147,.588,.127,2.793,i%3?0xc87c58:0x834445,'diffuser')
        d.rod([u,.178,.622],[u,3.252,.622],.039,brass)
        d.block(u,.192,1.033,.152,.803,.226,copper,'metal',.037)
      }
      for(let k=-2;k<=2;k++){
        const x=k*a*.296
        d.panel(x,.227,.599,a*.238,2.403+.301*cos(k*.89),
          [0x995933,0xd89660,0xab5940,0xdca668,0x8d3f30][(i+4+k)%5],'diffuser')
        d.block(x+a*.144,.181,.634,.058,2.834,.088,copper,'metal')
      }
      d.panel(0,1.728,.664,pitch-.379,.084,ink,'metal')
      d.block(0,.048,.931,.133,1.074,.594,brass,'metal')
      for(let n=-2;n<=2;n++){
        const u=n*pitch*.202
        const r=.087*pitch
        bend(d,[[u,.901,1.243],[u+r,.543,1.243],[u,.164,1.243],[u-r,.543,1.243]],.027,copper,'metal',true)
        lozenge(d,u,.535,1.279,.069,.126,n===0?bright:brass,n===0?'diffuser':'metal')
      }
    })
  }
  d.block(0,3.201,.284,width+.226,.294,1.418,iron,'metal',.143)
  d.block(0,3.289,.953,width+.052,.073,.193,brass,'metal')
  for(const j of sides)sconce(ctx,d,(width*.5+.029)*j,1.87,.818)
}
