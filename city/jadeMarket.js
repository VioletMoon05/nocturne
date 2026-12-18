import { TAU, cos, sin, random, tint } from './draft.js'
import { lamp } from './ornament.js'
import { patch, spot } from './pigment.js'
import { gold, brass, blue, ink, teal, claret, red, signs } from './jadeEaves.js'

function tile(d,key,x,y,z,w,h,c=0xffffff){
  d.panel(x,y,z,w,h,c,'lacquer',d.materials.lacquerUV[key])
}

// Turned ginger jars and printed tea canisters. The underglaze illustration
// repeats on opposite sides, with the seams along the flanks.
export function porcelainJar(d,x,y,z,r,h,kind='porcelain'){
  const ceramic=kind==='porcelain',n=ceramic?16:10
  const rings=ceramic?[[0,.58],[.15,.77],[.47,1],[.696,.931],[.787,.648],[.849,.513],[.96,.518],[1,.596]]:
    [[0,1],[.06,1],[.92,1],[.98,.824],[1,.767]]
  const [[l,b],[u],[,v]]=d.materials.lacquerUV[kind]
  for(let i=0;i<n;i++){
    const p=(k,j)=>{
      const [t,w]=rings[k],a=j*TAU/n
      return [x+r*w*sin(a),y+h*t,z-r*w*cos(a)]
    }
    for(let k=1;k<rings.length;k++){
      const low=rings[k-1][0],high=rings[k][0]
      const a=k===1||k===rings.length-1
      const f=((i+Math.floor(n/4))%(n/2))/(n/2)
      const s=u-(u-l)*f,t=b+(v-b)*low,q=s-(u-l)*2/n,m=b+(v-b)*high
      const angle=i*TAU/n
      const turn=.711+.272*sin(2.33*x+1.14*z+4.126*h)
      const light=(.52-.162*cos(angle)+.315*sin(angle+.18))*turn*(.284+.969*high)
      d.face([p(k-1,i),p(k,i),p(k,i+1),p(k-1,i+1)],
        a?brass:tint(ceramic?(h<.47?0x9fcccc:0xf9d7ac):0xffe5c8,light),a?'metal':'lacquer',[[s,t],[s,m],[q,m],[q,t]])
    }
  }
  d.column(x,y+h-.014,z,(ceramic?.618:.826)*r,.021,brass,'metal',r*(ceramic?.617:.82),n)
  if(ceramic)d.disc(x,y+h+.008,z,.494*r,.494*r,ink,'metal',n)
  else d.column(x,y+h+.006,z,r*.312,r*.196,gold,'metal',.319*r,7)
}

function flower(d,base,point,size,color,phase){
  const [x,y,z]=point
  d.rod(base,point,.0044,0x3c6244,'metal',4)
  for(let i=0;i<8;i++){
    const t=TAU*i/8+phase
    const edge=(a,r,o)=>[x+size*(r*cos(a)+o*cos(phase)),y+size*(o*.238-r*sin(a)*.623),z+size*(r*sin(a)*.732+o)]
    const leaf=((i%2)?.832:1)*(.89+.19*sin(i*1.63+phase))
    const center=edge(t,.61*leaf,.449)
    const a=edge(t-.479,.732*leaf,.124),b=edge(t+.479,.73*leaf,.16)
    const tip=edge(t,leaf,.37)
    patch(d,[point,a,center,b],[tint(color,.43),color,tint(color,1.23),tint(color,.77)],'shade')
    patch(d,[center,a,tip,b],[tint(color,1.24),color,tint(color,.83),tint(color,.79)],'shade')
  }
  d.ball(x,y+size*.161,z+size*.35,size*.246,size*.226,size*.162,gold,'shade',5)
  const a=[base[0]*.48+.52*x,base[1]*.48+.52*y,base[2]*.48+.52*z]
  const b=[a[0]+size*1.79*cos(phase),a[1]+size*.431,a[2]+size*1.317*sin(phase)]
  const c=[a[0]+size*2.13*cos(phase),a[1]+size*.023,a[2]+size*1.74*sin(phase)]
  const r=[b[0]+.43*size*sin(phase),b[1]-.219*size,b[2]+.34*size*cos(phase)]
  patch(d,[a,b,c,r],[0x1c3832,0x276240,0x4a8952,0x235436],'shade')
}

function bouquet(d,x,y,z,r,h,n,rand){
  porcelainJar(d,x,y,z,r,h)
  const colors=[0xffefd7,0xef5a5a,0xffac3c,0xff8b83,0xd32c48,0xdd7790]
  const phase=TAU*rand()
  for(let i=0;i<n;i++){
    const a=TAU*(i*.618+phase),s=Math.sqrt(i/n)
    const px=x+cos(a)*s*r*1.553,pz=z+sin(a)*s*r*1.402,py=y+h+(.356-.172*s*s)*h+.103+rand()*.154
    flower(d,[x+.032*cos(a),y+h-.093,z+.041*sin(a)],[px,py,pz],.044+.043*rand(),colors[i%colors.length],a)
  }
}

function parasol(d,x,y,z,r,tilt,turn){
  const p=(a,u)=>{
    const v=.419*(1-u**1.897)
    const k=sin(a)*u
    return [x+r*(u*cos(a)*cos(turn)+sin(turn)*(k*cos(tilt)+v*sin(tilt))),
      y+r*(v*cos(tilt)-k*sin(tilt)),
      z+r*(cos(turn)*(k*cos(tilt)+v*sin(tilt))-u*cos(a)*sin(turn))]
  }
  const [[l,b],[u],[,v]]=d.materials.lacquerUV.parasol
  const uv=(a,t)=>[(l+u)*.5+cos(a)*(u-l)*.493*t,(b+v)*.5+sin(a)*(v-b)*.493*t]
  for(let i=0;i<24;i++){
    const a=i*TAU/24,c=(i+1)*TAU/24
    for(const [b,e] of [[.088,.44],[.44,.816],[.816,1]]){
      const face=[p(c,b),p(c,e),p(a,e),p(a,b)]
      d.face(face,tint(0xffdfb5,i%2?.859:1.116),'lacquer',[uv(c,b),uv(c,e),uv(a,e),uv(a,b)])
      d.face(face.reverse(),i%2?claret:red,'velvet')
      d.rod(p(a,b),p(a,e),.009,brass,'metal',4)
    }
    d.rod(p(a,1),p(c,1),.013,gold,'metal',4)
  }
  d.ball(...p(0,0),.052,.051,.052,brass,'metal',8)
}

function table(d,x,w){
  for(const s of signs){
    d.block(x+s*(w*.47),.055,.821,.139,.806,.687,0x7a3324,'walnut',.029)
    d.block(x+s*(w*.47),.051,.87,.189,.136,.776,brass,'metal',.033)
  }
  d.block(x,.638,.822,w-.15,.236,.712,0x84372c,'walnut')
  tile(d,'stamps',x,.627,1.199,w-.174,.249,tint(0xffc788,.71))
  d.block(x,.866,.842,w,.069,.787,brass,'metal',.018)
  d.block(x,.934,.821,w-.067,.034,.711,ink,'marble',.029)
  d.block(x,.024,.842,w-.102,.127,.731,blue,'metal',.028)
  for(const u of [-.33,0,.33]){
    d.block(x+u*w,.171,.891,.514,.335,.479,0x924c33,'walnut',.016)
    for(let j=0;j<3;j++)d.block(x+u*w,.213+j*.116,1.132,.531,.019,.031,brass,'metal')
  }
}

function canopy(d,x,w){
  for(let i=0;i<10;i++){
    const p=x+(i-4.5)*w/10
    const [[l,b],[r],[,t]]=d.materials.lacquerUV.fire
    const start=l+i*.1*(r-l),end=start+.1*(r-l)
    const pt=(u,j)=>[p+u*w/20,2.804-.154*j*j,.28+.537*j]
    for(let j=0;j<2;j++){
      const face=[pt(-1,j),pt(-1,j+1),pt(1,j+1),pt(1,j)]
      d.face(face,0xfcc49b,'lacquer',[[start,t],[start,b],[end,b],[end,t]])
      d.face(face.reverse(),i%2?red:claret,'velvet')
      d.rod(pt(-1,j),pt(-1,j+1),.013,brass,'metal',4)
    }
    d.panel(p,2.004,1.354,w/10,.199,i%2?claret:red,'velvet')
    d.panel(p,2.051,1.366,w/10,.027,gold,'metal')
  }
  d.rod([x-.52*w,2.186,1.35],[x+.52*w,2.186,1.35],.031,brass,'metal',7)
  for(const s of signs){
    d.rod([x+s*w*.481,2.179,1.328],[x+s*w*.481,1.861,.273],.027,brass,'metal',6)
  }
}

export function stalls(ctx,d,south){
  const rand=random(south?7339:548)
  const x=south?-9.67:-5.924
  table(d,x,2.396)
  if(south){
    canopy(d,x,3.641)
    for(let i=0;i<5;i++){
      const h=[.526,.341,.434,.592,.316][i]
      bouquet(d,x+(i-2)*.434,.97,.839+.118*sin(i*2.631),[.146,.138,.126,.17,.133][i],h,12,rand)
    }
    bouquet(d,x-1.386,.014,.836,.206,.782,17,rand)
    bouquet(d,x+1.427,.014,.74,.169,.561,14,rand)
  }else{
    for(const i of [-2,-1,0,1]){
      porcelainJar(d,x+i*.361,.977,.819,.142,.279+rand()*.146,i%2?'willow':'sachet')
    }
    d.block(x+.813,.971,.734,.551,1.052,.087,brass,'metal')
    tile(d,'handbill',x+.813,1.011,.789,.491,.969)
    d.rod([x-.683,.912,.61],[x-.683,2.579,.61],.029,brass,'metal',8)
    parasol(d,x-.683,2.173,.653,.961,.128,.202)
  }
  lamp(ctx,...d.world(x,1.949,1.223),south?0xffad66:0xffb15a,2.173,.074,4.926,1.827)
  spot(d,x,.027,.921,2.384,1.726,south?0x914121:0x8c3d16)
  // Registered as short bays attached to the wall, preserving the clear
  // path along the 2.2 m pavement centreline used by both crowds.
  const w=south?3.401:2.438
  ctx.nav.wall(...d.world(x,0,.861),south?w:.804,south?2.21:2.59,south?.821:w)
  if(south)ctx.nav.wall(...d.world(x,2.035,.91),3.656,.806,1.026)
  else ctx.nav.wall(...d.world(x-.683,2.018,.721),1.998,.613,1.971)
  lamp(ctx,...d.world(5.867,2.117,1.916),south?0xff9a53:0xff5d46,3.692,.088,6.381,1.477)
  lamp(ctx,...d.world(9.018,2.626,1.936),south?0xff6e59:0xff934e,4.187,.097,5.739,1.436)
}

export function decorCourt(ctx,d){
  const rand=random(1975)
  d.at(0,0,0,0,()=>{
    for(const [x,h,r] of [[-3.762,.937,.332],[3.848,.751,.304],[-3.315,.589,.228]]){
      bouquet(d,x,.02,-4.233,r,h,15,rand)
      ctx.nav.wall(...d.world(x,0,-4.233),r*2.171,h+1.067,r*2.171,true)
    }
  })
  for(const [x,z,h,r] of [[4.182,-3.648,1.046,.351],[4.262,-3.039,.61,.227]]){
    porcelainJar(d,x,.018,z,r,h)
    ctx.nav.wall(...d.world(x,0,z),r*2.084,h+.109,r*2.084,true)
  }
  for(const [x,z,r,t,a] of [[4.023,2.987,.754,1.234,-2.159],[-3.451,-3.628,.591,.977,.437]]){
    parasol(d,x,.014+r*sin(t),z,r,t,a)
    d.disc(x+.159*cos(a),.031,z+.159*sin(a),r*.711,r*.37,0x040b14,'shadow',13)
    ctx.nav.wall(...d.world(x,0,z),r*1.623,2*r,r*1.623,true)
  }
}
