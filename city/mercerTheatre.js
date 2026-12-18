import { HALF, sin, cos, tint, random } from './draft.js'
import { paint, wash } from './lapidary.js'
import { transfer } from './viaductSigns.js'
import { linerModel, compass } from './mercerLiner.js'
import { pane } from './mercerGlass.js'
import { print } from './mercerPrint.js'

const k='leaded',gold=0xe3a15a,brass=0xa25f37,dark=0x211522,ink=0x111930
const jade=0x15545e,teal=0x32919b,pearl=tint(0xffd68e,2.512),surf=tint(0x85ebde,1.93)

// Three planes of cut harbour scenery behind the model. The painted
// dusk, flock and windows are in world geometry and separate at a rake.
function scenery(d){
  wash(d,0,1.127,-1.066,6.758,1.404,0xffbf57,0xd2523e,k)
  wash(d,0,2.531,-1.066,6.758,1.128,0xd2523e,0x271953,k)
  d.rod([1.479,2.48,-1.06],[1.479,2.48,-1.046],.684,pearl,k,52,.684,true)
  const rand=random(119913)
  for(let j=0;j<48;j++){
    const x=rand()*6.538-3.269,y=2.653+rand()*.912
    if((x-1.479)**2+(y-2.48)**2<.54)continue
    const r=.003+rand()*.014
    d.panel(x,y,-1.042,r,r,rand()<.5?0xef9a78:pearl,k)
  }
  for(let j=0;j<8;j++){
    const x=rand()*5.691-2.841,y=2.36+.549*rand(),z=-1.036+j*.001
    const w=.25+.62*rand(),p=.008+.052*rand()
    d.face([[x-w,y,z],[x+.561*w,y-p,z],[x+w,y+p*.28,z],[x-.321*w,y+p*.91,z]],0xf9b371,k)
  }
  for(let j=0;j<7;j++){
    const x=-2.76+j*.298,y=2.851+.315*sin(j*.927)
    for(const s of [-1,1]){
      const z=-1.026
      const w=(.104+.053*cos(j*2.741))*s
      d.face([[x,y,z],[x+.484*w,y+Math.abs(w)*.635,z],[x+w,y+Math.abs(w)*.643,z],[x+.436*w,y+Math.abs(w)*.427,z]],ink,k)
    }
  }
  for(let row=0;row<2;row++){
    const z=-1.02+row*.035,tone=row?0x171b38:0x722645
    for(let i=-15;i<=15;i++){
      const x=i*.218,y=1.791
      const h=.05+rand()*.177+Math.abs(i/15)**3*(.154+.567*rand())+(1-row)*.193
      const width=.141+rand()*.102
      d.panel(x,y,z,width,h,tone,k)
      d.panel(x,y+h-.018,z,width*.681,.09,tone,k)
      if(i%3===1)d.panel(x,y+h+.07,z,.014,.167,honey(),k)
      for(let a=0;a<4;a++)for(let b=-1;b<=1;b++)if(rand()>.473)
        d.panel(x+b*.048,y+h-a*.081-.03,z+.002,.019,.036,honey(),k)
    }
  }
  function honey(){return rand()>.85?pearl:0xffae64}
  // A waterline with short flecks of reflected windows. The illumination
  // falls away into the pleats at each side of the shallow stage.
  const H=1.833
  for(let i=0;i<24;i++){
    const low=(j,h)=>[j*.28-3.36,h,-.969]
    const lit=j=>tint(0x468188,.077+.674*cos((j-12)*HALF/12))
    paint(d,[low(i,1.115),low(i+1,1.115),low(i+1,H),low(i,H)],
      [ink,ink,lit(i+1),lit(i)],k)
  }
  for(let i=0;i<29;i++){
    const u=(i-14)*.207
    const color=i%4===0?pearl:0xe99364
    for(let j=0;j<5;j++){
      const h=H-j*.024-.027*rand(),z=-.963+.002*j
      const x=u+.093*(rand()-.5),w=.013+.061*rand()
      const hit=rand()>.43?color:0x67b7ae
      d.panel(x,h,z,w,.005+.008*rand(),tint(hit,(1-j*.142)*.81),k)
    }
  }
  // Fans of wine velvet close the oblique views that used to reveal
  // a straight edge of the scenery. Clear of the fully travelling ship.
  for(const s of [-1,1]){
    const at=(j,y)=>[s*(3.286-.161*j/12-.037*(j%2)+.044*cos(y*4.2)),y,-.059-.078*j]
    for(let j=0;j<12;j++){
      for(const [a,b] of [[1.184,2.059],[2.059,2.899],[2.899,3.565]]){
        const c=j%2?0x481025:0x2c1024
        const top=j%2?0x9a1f37:0x5c1836
        paint(d,[at(j,a),at(j+1,a),at(j+1,b),at(j,b)],[c,top,top,c],k)
      }
      for(const y of [2.054,2.082,3.326])d.rod(at(j,y),at(j+1,y),.011,brass,k,4)
    }
    const up=at(0,3.364),down=at(0,1.219),mid=at(0,2.059)
    d.chain([up,mid,down],.013,gold,k,5)
    const x=mid[0]-s*.093
    d.rod(mid,[x,2.039,-.071],.012,gold,k,5)
    d.rod([x,2.039,-.071],[x,1.964,-.071],.018,gold,k,7,.027,true)
    d.rod([x,1.964,-.071],[x,1.891,-.071],.011,brass,k,7,.033,true)
  }
}

function waves(d){
  // Three linked travelling strips. The inlaid whitecap is a separate
  // bevel picking up the light, never alpha-sorted against the steamer.
  for(let j=0;j<3;j++){
    const z=-.078+.048*j
    const p=(i,f)=>{
      const x=i/122*6.71-3.355
      const a=x*3.31+j*2.171
      const y=1.712+.082*sin(a)+.022*cos(a*2)-.163*j
      return [x,f<0?1.149:y-.032*f,z+.011*f]
    }
    const phase=([x])=>x*4.3+j*2.05
    for(let i=0;i<122;i++){
      const strip=(a,b,c)=>pane(d,[p(i,a),p(i+1,a),p(i+1,b),p(i,b)],c,2,phase)
      strip(1,0,j===0?surf:j===1?0xa4c9b5:gold)
      strip(2,1,j===2?brass:teal)
      const f=[p(i,-1),p(i+1,-1),p(i+1,2),p(i,2)]
      const base=[jade,0x143b5b,ink][j]
      paint(d,f,[ink,ink,base,base],k,f.map(a=>[phase(a),82]))
    }
  }
}

function pilaster(d,x){
  d.at(x,0,0,0,()=>{
    d.block(0,1.066,-.481,.218,2.843,1.117,dark,'metal',.031)
    d.block(0,1.133,.093,.172,2.75,.054,brass,k,.015)
    d.panel(0,1.259,.121,.145,2.476,ink,k)
    d.panel(0,1.346,.122,.079,2.199,0xce7636,k)
    d.panel(0,1.414,.123,.048,2.06,pearl,k)
    for(const y of [1.27,1.388,3.503,3.626]){
      d.block(0,y,.107,.221,.031,.033,brass,k)
      d.panel(0,y+.007,.125,.214,.009,gold,k)
    }
    for(const y of [1.235,3.711])compass(d,0,y,.098,.096)
  })
}

function arch(d,reach,z){
  for(const side of [-1,1]){
    const v=(t,r,h)=>[side*(reach-.872+r*cos(t)),2.69+r*sin(t),h]
    const n=16
    for(let i=0;i<n;i++){
      const a=i*HALF/n,b=(i+1)*HALF/n
      const p=(t,extra=0)=>v(t,.892+extra,z+.015)
      const q=[side*reach,3.61,z-.185]
      const u=[side*reach,3.61,z+.012]
      d.face([q,v(a,.89,z-.185),v(b,.89,z-.185)],jade,k)
      d.face([u,p(a),p(b)],i%2?jade:ink,k)
      d.face([p(a),v(a,.892,z-.185),v(b,.892,z-.185),p(b)],brass,k)
      d.rod(p(a),p(b),.024,gold,k,5)
      d.rod(v(a,.867,z-.077),v(b,.867,z-.077),.018,pearl,k,4)
      if(i%2)d.rod(u,p(a),.009,brass,k,4)
    }
  }
}

function booth(d,direction){
  // One case holds the sailing board. The other holds a framed press
  // proof and a stack of stamped, bound passenger manifests.
  d.block(0,1.064,-.819,2.756,2.91,.39,dark,'metal')
  for(const s of [-1,1]){
    d.block(s*.979,1.102,-.402,.443,2.556,.461,jade,'metal',.021)
    for(let j=-2;j<=2;j++){
      const x=s*.984+j*.071
      d.block(x,1.303,-.161,.019,1.787,.023,j?brass:gold,k)
      for(const y of [1.304,2.867])
        d.rod([x,y,-.144],[s*.978,y+.186,-.138],.013,brass,k,5)
    }
    d.block(s*.987,1.686,-.139,.081,.863,.104,pearl,k,.028)
    for(const y of [1.651,2.545])d.block(s*.987,y,-.133,.203,.049,.173,brass,k,.037)
    d.block(s*.717,1.188,-.431,.146,1.956,.584,brass,k,.047)
    d.panel(s*.717,1.322,-.134,.031,1.765,gold,k)
  }
  d.panel(0,1.139,-.602,1.47,1.976,gold,k)
  print(d,direction===1?'board':'liner',0,1.278,-.597,1.24,1.705)
  for(const y of [1.129,3.089])d.block(0,y,-.274,2.504,.109,.657,dark,'metal',.028)
  d.block(0,1.214,-.269,2.588,.036,.733,brass,k,.018)
  d.panel(0,1.234,.099,2.573,.012,gold,k)
  for(let i=0;i<7;i++){
    const w=i*.298-.894
    const h=.029+.016*cos(i*2.366)
    for(let j=0;j<3;j++)d.at(w,1.25+h*j,-.262,.09*sin(i*1.73+j),()=>{
      d.block(0,0,0,.274,h,.314,[(i+j)%4?0x8d2526:0x151629,0x846434,0x315566][j],k,.009)
      d.panel(0,.009,.158,.198,.009,0xd7b58b,k)
    })
  }
  d.block(0,3.137,-.124,2.551,.551,.452,ink,'metal',.026)
  transfer(d,direction===1?2:1,0,3.114,.112,2.011,.629,tint(0xffeec9,1.57))
  for(const s of [-1,1])d.panel(s*1.142,3.181,.115,.061,.442,pearl,k)
}

export function theatre(ctx,d,{at,half,length,angle}){
  const mid=length*.5,yaw=angle+HALF
  d.at(...at(mid,-half,0),yaw,()=>{
    // The lower edge of the cutout is behind the tile dado, not an
    // opening into the road. A full-depth sill hides the model's drive.
    d.block(0,1.046,-.507,12.414,.123,1.192,dark,'metal')
    d.block(0,3.608,-.502,12.454,.306,1.206,dark,'metal')
    d.block(0,1.13,-.472,6.757,.077,1.151,brass,k)
    d.panel(0,1.16,.106,6.733,.021,gold,k)
    d.block(0,3.479,-.467,6.767,.136,1.142,jade,k)
    d.panel(0,3.485,.109,6.697,.027,gold,k)
    scenery(d)
    waves(d)
    arch(d,3.295,.054)
    for(const s of [-1,1]){
      d.at(s*4.764,0,0,0,()=>booth(d,s))
      for(const u of [3.376,6.122])pilaster(d,u*s)
      for(let i=0;i<6;i++){
        const x=s*(2.318+i*.164)
        d.panel(x,3.648,.111,.108,.163,brass,k)
        d.panel(x,3.661,.116,.081,.137,i%2?jade:gold,k)
      }
    }
    d.block(0,3.381,.115,4.428,.481,.113,ink,k,.051)
    print(d,'title',0,3.379,.175,3.184,.496,tint(0xfff4e2,1.678))
    for(const s of [-1,1])compass(d,s*1.911,3.616,.18,.215)
    for(const side of [-1,0,1]){
      const [x,y,z]=d.world(side*4.736,2.537,.241)
      const color=side?0xffc173:0xff8852
      ctx.lights.push({x,y,z,color,radius:side?3.188:4.57,strength:side?.268:.507})
      ctx.glow(x,y,z,color,side?1.94:3.451,side?.13:.231,'sconce')
    }
  })
  return linerModel(ctx,d.materials.leaded,at(mid,-half-.56,1.774),yaw)
}