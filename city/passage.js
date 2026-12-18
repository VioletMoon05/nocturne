import * as THREE from 'three'
import { Draft, HALF, cos, sin, tint } from './draft.js'
import { lamp } from './ornament.js'
import { arch, dark, brass, iron, bronze, honey, pearl } from './tidework.js'

const wine=0x481429, navy=0x0c1827, jade=0x1a3543, fine=0xbca07a
const legends=[
  'RIVERGATE', 'VESPER', 'EAST GATE', 'THE LANDING',
  'PIER  1', 'NIGHT LAUNCH', 'SOUTH POINT', 'NORTH QUAY',
  'L I N E     2 4', 'CUSTOMS', 'NORTH STAR', 'AURELIA',
  'RIVER LINE', 'GATE   II', 'EASTERN NAVIGATION', 'PROMENADE',
]

export function shipping(ctx) {
  if(typeof document==='undefined') {
    ctx.materials.shipping=ctx.materials.ticket=ctx.materials.lamp
    return
  }
  const c=document.createElement('canvas')
  c.width=2048
  c.height=512
  const g=c.getContext('2d')
  g.textAlign='center'
  g.textBaseline='middle'
  g.fillStyle='#fff'
  for(let i=0;i<legends.length;i++){
    const word=legends[i],n=word.length
    const size=Math.min(101,Math.floor(611/n)),roman=i===1||i===11||i===14
    g.font=(roman?'500 ':'600 ')+size+'px '+(roman?'"Times New Roman",serif':'"Trebuchet MS",sans-serif')
    const widths=[...word].map(s=>g.measureText(s).width)
    const gap=(474-widths.reduce((a,b)=>a+b))/(n-1)
    let u=(i%4)*512+19
    for(let j=0;j<n;j++){
      g.fillText(word[j],u+widths[j]*.5,(i>>2)*128+69)
      u+=widths[j]+gap
    }
  }
  const map=new THREE.CanvasTexture(c)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  ctx.materials.shipping=ctx.ink(0xffffff,{map,vertexColors:true,emissive:.83,alphaTest:.28})
  const art=new THREE.TextureLoader().load(new URL('./porters.jpg',import.meta.url).href)
  art.colorSpace=THREE.SRGBColorSpace
  art.anisotropy=6
  ctx.materials.ticket=ctx.ink(0xffffff,{map:art,vertexColors:true,lit:.39,emissive:.38})
}

export function legend(d,text,x,y,z,w,h,tone=pearl) {
  const i=legends.indexOf(text),u=(i%4)*.25,v=1-((i>>2)+1)*.25
  if(i<0)throw Error('Unregistered shipping line '+text)
  d.panel(x,y,z,w,h,tone,'shipping',[[u,v],[u+.25,v],[u+.25,v+.25],[u,v+.25]])
}

function ticket(ctx,d,id) {
  const a=(id+.008)/3,b=(id+.992)/3
  d.block(0,.597,0,1.627,2.814,.077,0x121226,'velvet',.035)
  d.block(0,.646,.05,1.552,2.726,.066,0x81504b,'metal',.022)
  d.block(0,.699,.094,1.461,2.623,.041,dark,'metal')
  d.panel(0,.739,.119,1.341,2.53,0xe2d8d9,'ticket',[[a,.007],[b,.007],[b,.993],[a,.993]])
  for(const s of [-1,1]){
    d.block(s*.687,.722,.139,.028,2.571,.036,fine,'metal')
    d.block(0,s>0?3.269:.713,.137,1.412,.039,.036,fine,'metal')
    d.rod([s*.355,3.379,.085],[s*.355,3.554,.339],.021,brass)
  }
  d.rod([-.579,3.55,.335],[.579,3.55,.335],.074,brass,'metal',9,.072,true)
  d.rod([-.521,3.491,.339],[.521,3.491,.339],.033,pearl,'lamp',6)
  lamp(ctx,...d.world(0,3.453,.36),0xffc778,1.763,.172,3.143,.866)
}

function crest(d,x,y,z,r) {
  const curve=(w,n=29)=>Array.from({length:n},(_,k)=>{
    const a=k*Math.PI*2/(n-1)
    return [x+r*w*sin(a),y+r*w*cos(a),z]
  })
  d.chain(curve(1),r*.048,brass,'metal',4)
  d.chain(curve(.871),r*.021,fine,'metal',4)
  const gilt=0xe7a152
  const points=[]
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,k=i%2?.216:i%4?.548:.814
    points.push([x+r*k*sin(a),y+r*k*cos(a),z+.037])
  }
  for(let i=0;i<16;i++)d.face([[x,y,z+.118],points[(i+1)%16],points[i]],i%2?gilt:0xffc875,'metal')
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const l=r*(1.724-.269*j)
    d.block(x+s*(r+l*.5),y+r*(.184-.301*j),z,l,r*.114,.083,j===0?brass:bronze,'metal')
  }
}

function portal(ctx,d,side) {
  const far=side>0
  const x=far?205.03:178.932
  d.at(x,0,48,side*HALF,()=>{
    arch(d,0,0,.087,8.32,3.288,1.886,6.812,.281,0x292035,0xc0906e,28)
    for(const s of [-1,1]) {
      d.block(s*8.536,.021,-.131,8.714,6.776,.144,navy)
      d.block(s*8.578,.036,.08,8.778,.753,.369,0x543947,'marble',.061)
      d.block(s*8.549,.783,.111,8.704,.147,.366,0xa27560,'metal',.086)
      for(const u of [5.428,9.018,11.467]){
        const X=s*u
        arch(d,X,.852,.101,2.31,2.174,1.267,4.753,.172,0x27223b,0x825456)
        if(far){
          // The quay side backs onto the hall's solid end wall. Keep the
          // printed cards inside the glazing, just ahead of that wall.
          const id=u<6?(s<0?0:2):u<10?1:s<0?2:0
          const a=(id+.008)/3,b=(id+.992)/3
          d.panel(X,.916,.028,2.26,2.171,0x975738,'velvet')
          d.panel(X,.954,.035,1.184,2.081,0xd3b3a1,'metal')
          d.panel(X,.994,.041,1.065,2.002,0xffe3c8,'ticket',[[a,.007],[b,.007],[b,.993],[a,.993]])
        }else d.panel(X,.916,-.017,2.26,2.171,u<10?0x75423c:0x432239,'lamp')
        for(const k of far?[-.631,.631]:[-.631,0,.631])d.block(X+k,.912,.07,.051,2.157,.182,bronze,'metal')
        d.block(X,2.476,.041,2.27,.079,.164,copperGold,'metal')
      }
      for(const u of [4.478,6.918,7.791,10.261,12.163]) {
        const X=s*u
        d.block(X,.118,.058,.657,5.292,.579,0x37344c,'stone',.13)
        for(const k of [-.172,0,.172])d.block(X+k,.368,.362,.073,4.991,.078,0x8b614f,'metal')
        d.block(X,.153,.123,.718,.36,.69,0x463449,'marble',.124)
        d.block(X,5.249,.129,.716,.268,.684,brass,'metal',.068)
      }
      d.block(s*4.188,.117,.173,.187,3.188,.317,0xcf8154,'metal')
      d.block(s*4.629,2.158,.418,.346,1.411,.323,0x38202b,'metal',.031)
      d.column(s*4.628,2.318,.672,.174,1.043,tint(0xffc976,1.31),'lamp',.214,6)
      for(const y of [2.258,3.344])d.column(s*4.628,y,.672,.236,.086,brass,'metal',.241,6)
      lamp(ctx,...d.world(s*4.628,2.813,.734),0xffbb6b,3.471,.58,6.084,1.081)
    }
    for(const [y,h,c,v] of [[5.588,.249,0x6b4747,.357],[5.841,.524,0x1e2138,.279],[6.365,.089,brass,.344],[6.464,.225,0x433549,.47],[6.689,.141,0x987868,.379]])
      d.block(0,y,v*.5-.052,24.82,h,v,c,'metal',.078)
    d.block(0,5.134,.393,9.46,1.401,.341,bronze,'metal',.118)
    d.block(0,5.187,.546,9.233,1.277,.247,0x07212c,'metal',.118)
    for(const s of [-1,1]){
      d.block(0,s>0?6.412:5.219,.687,9.172,.038,.041,fine,'metal')
      d.block(4.527*s,5.217,.681,.047,1.223,.039,fine,'metal')
      crest(d,3.877*s,5.857,.705,.374)
    }
    legend(d,far?'EAST GATE':'RIVERGATE',0,5.281,.699,5.395,1.131,tint(0xffd389,1.416))
    for(let i=-22;i<=22;i++)d.column(i*.187,5.081,.452,.041,.047,pearl,'lamp',.049,5)
  })
}
const copperGold=0x95633f

// A long nickel ribbed tunnel through the old ticket hall. The cross ribs
// reprise the folds of the bridge lanterns and the gold route stripe runs
// continuously from the west arch to the mooring.
function hall(ctx,d) {
  for(const s of [-1,1])d.block(192,-.05,48+s*8.797,26.075,6.886,8.412,0x241e35)
  d.block(192,5.402,48,26.082,1.41,9.319,navy)
  for(const s of [-1,1]){
    const z=48+s*4.584
    d.at(192,0,z,s<0?0:Math.PI,()=>{
      d.block(0,.107,0,26.09,.436,.224,0x524154,'marble')
      d.block(0,.491,.116,26.07,.067,.092,bronze,'metal')
      d.block(0,3.272,-.042,26.04,.233,.273,0x583440,'marble')
      d.block(0,3.291,.084,26.04,.038,.036,fine,'metal')
      for(let j=0;j<=6;j++){
        const x=4.265*(j-3)
        d.block(x,.109,.134,.531,3.249,.414,0x43334a,'marble',.083)
        d.block(x,.154,.125,.734,.441,.527,0x6d4a4b,'marble',.049)
        d.block(x,.576,.114,.671,.057,.5,brass,'metal')
        d.block(x,3.18,.132,.656,.079,.538,brass,'metal')
        d.block(x,3.259,.142,.719,.17,.561,0x4c3243,'marble',.083)
        for(const f of [-.135,0,.135])d.block(x+f,.619,.32,.047,2.496,.102,0x96655b,'metal')
        if(j%2===0&&j>0&&j<6){
          d.column(x,2.073,.278,.1,.915,0xffc776,'lamp',.138,7)
          lamp(ctx,...d.world(x,2.517,.409),0xffcb87,2.492,.356,4.59,.924)
        }
      }
      for(let j=0;j<6;j++){
        const x=4.265*(j-2.5)
        for(const f of [-1,1]){
          d.block(x+f*1.557,.651,.077,.09,2.513,.123,copperGold,'metal')
          d.panel(x+f*1.239,.632,.026,.339,2.574,0x311a31,'velvet')
        }
        if((j+(s>0?1:0))%2===0)d.at(x,0,.041,0,()=>ticket(ctx,d,Math.floor(j/2)))
        else {
          d.block(x,.559,.051,2.781,2.709,.226,0x141428,'metal',.086)
          d.panel(x,.712,.169,2.57,2.44,j%3?jade:wine,'velvet')
          for(const a of [-1,1]) {
            d.panel(x+1.243*a,.716,.187,.025,2.371,brass,'metal')
            d.panel(x,a>0?3.069:.726,.187,2.52,.024,brass,'metal')
          }
          const which=(j%3+(s>0?0:2))%3
          legend(d,['AURELIA','RIVER LINE','SOUTH POINT'][which],x,1.756,.181,2.347,.448,0xffcd81)
          legend(d,['NORTH QUAY','NIGHT LAUNCH','PIER  1'][which],x,1.382,.182,1.38,.259,0xc49976)
          crest(d,x,2.645,.211,.259)
          d.block(x,1.191,.187,1.441,.019,.031,brass,'metal')
        }
      }
    })
  }
  const face=(i,rad,x)=>{
    const a=i*Math.PI/24
    return [x,3.281+(2.073+rad)*sin(a),48+(4.568+rad)*cos(a)]
  }
  for(let j=0;j<24;j++) {
    const p=[face(j,0,178.95),face(j,0,205.051),face(j+1,0,205.051),face(j+1,0,178.95)]
    d.face(p.reverse(),j%2===1?0x423146:0x322538)
    if(j%4===1||j%4===2)d.rod(face(j,0,178.953),face(j,0,205.048),.039,brass,'metal',5)
  }
  for(let i=-3;i<=3;i++){
    const x=192+4.265*i
    for(let j=0;j<24;j++){
      d.rod(face(j,-.091,x),face(j+1,-.091,x),.142,bronze,'metal',6)
      d.rod(face(j,-.225,x),face(j+1,-.225,x),.032,fine,'metal',4)
    }
    if(Math.abs(i)>=3)continue
    d.at(x,0,48,0,()=>{
      d.column(0,4.36,0,.041,.951,brass,'metal',.055,6)
      d.column(0,4.31,0,.42,.154,bronze,'metal',.17,12)
      d.column(0,4.093,0,.296,.238,tint(0xffd18f,1.186),'lamp',.364,12)
      d.column(0,4.061,0,.313,.044,brass,'metal',.349,12)
      d.column(0,3.984,0,.147,.084,pearl,'lamp',.312,12)
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4
        d.rod([.303*sin(a),4.093,.303*cos(a)],[.37*sin(a),4.333,.37*cos(a)],.026,bronze,'metal',4)
      }
      lamp(ctx,x,4.107,48,0xffbf72,4.724,.462,6.168,1.186)
    })
  }
  d.block(192,.064,48,26.364,.063,9.16,0x283147,'marble')
  for(const s of [-1,1]) {
    d.block(192,.127,48+s*3.907,26.369,.003,.991,0x12162b,'marble')
    for(const z of [2.312,3.346,3.533,4.137])d.block(192,.13,48+s*z,26.369,.004,z<3?.023:.051,0xaa7054,'metal')
  }
  for(let j=-3;j<3;j++) {
    const x=192+4.265*(j+.5)
    d.at(x,0,48,Math.PI*.25,()=>{
      const r=1.454
      d.block(0,.127,0,r*2,.003,r*2,navy,'marble')
      for(const s of [-1,1]) {
        d.block(0,.132,s*r,r*2,.003,.031,brass,'metal')
        d.block(s*r,.132,0,.031,.003,r*2,brass,'metal')
      }
      d.disc(0,.135,0,1.16,1.16,0x64464c,'metal',16)
      d.disc(0,.138,0,1.118,1.118,0x222337,'marble',16)
      for(let i=0;i<8;i++){
        const a=i*Math.PI*.25
        const ray=(u,r)=>[sin(u)*r,.141,cos(u)*r]
        const n=i%2?.989:.681
        d.face([[0,.141,0],ray(a-Math.PI/8,.281),ray(a,n)],0xb07750,'metal')
        d.face([[0,.141,0],ray(a,n),ray(a+Math.PI/8,.281)],0x69454b,'metal')
      }
    })
  }
}

function berthSign(ctx,d) {
  const frame=(x,z,foot,high,w,text,second,color,angle)=>{
    d.at(x,0,z,angle,()=>{
      for(const f of [-1,1]) {
        const u=f*(w*.5-.084)
        d.column(u,foot,0,.089,high+.997-foot,iron,'metal',.057,8)
        d.column(u,foot,0,.143,.319,copperGold,'metal',.133,8)
        d.ball(u,high+1.008,0,.102,.139,.102,brass,'metal',8)
        const [X,_,Z]=d.world(u,0,0)
        if(X>176)ctx.nav.wall(X,foot,Z,.268,high+.997-foot,.268,true)
      }
      d.block(0,high,0,w,.92,.144,copperGold,'metal',.041)
      d.block(0,high+.036,0,w-.084,.838,.158,color,'metal',.032)
      for(const a of [0,Math.PI])d.at(0,0,0,a,()=>{
        d.panel(0,high+.349,.081,w-.267,.016,fine,'metal')
        legend(d,text,0,high+.375,.087,w-.311,.462,pearl)
        legend(d,second,0,high+.079,.087,w*.62,.23,0xffbf76)
      })
      d.block(0,high+.911,0,w+.151,.071,.296,brass,'metal')
      d.block(0,high+.88,0,w-.312,.049,.271,pearl,'lamp')
      lamp(ctx,x,high+.912,z,honey,2.221,.209,3.721,.619)
    })
  }
  frame(213.774,49.802,.119,1.396,2.414,'VESPER','NIGHT LAUNCH',jade,0)
  frame(177.764,40.416,.118,1.589,2.791,'RIVERGATE','PIER  1',jade,-HALF)
}

export function ferryHall(ctx,root) {
  shipping(ctx)
  const d=new Draft(ctx.materials,'Rivergate • the booking hall')
  hall(ctx,d)
  for(const s of [-1,1])portal(ctx,d,s)
  berthSign(ctx,d)
  const room=d.finish(root)
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    room.visible=p.y<41&&Math.abs(p.z-48)<142&&Math.abs(p.x-196)<161
  })
}
