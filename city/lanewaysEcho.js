import * as THREE from 'three'
import { Draft, sin, cos, TAU, tint, rounded } from './draft.js'
import { paste, cutUV } from './lanewaysPress.js'

const brass=0xac6431,gilt=0xe6a45b,wire=0x753b28,ebony=0x20131b
const red=0x7b1427,paper=0xffdd92,smoke=0x324245
const pair=[-1,1]
const smooth=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t))

// A rolled brass bell. Each of the twelve petals flares out from the
// throat, with a folded lip and a bead of solder on every other joint.
function bell(d) {
  const rings=[
    [-.263,1.782,-.149,.037],[-.263,1.942,-.149,.032],
    [-.262,2.031,-.112,.034],[-.249,2.078,-.047,.038],
    [-.231,2.106,.003,.047],[-.186,2.136,.079,.068],
    [-.131,2.164,.157,.109],[-.079,2.19,.219,.173],
    [-.047,2.179,.274,.212],[-.024,2.188,.303,.281]
  ]
  const n=48,base=d.batch('brass'),vectors=rings.map(([x,y,z])=>new THREE.Vector3(x,y,z))
  const paths=[]
  for(let i=0;i<rings.length;i++){
    const origin=vectors[i],dir=new THREE.Vector3().subVectors(vectors[Math.min(i+1,rings.length-1)],vectors[Math.max(0,i-1)]).normalize()
    const u=new THREE.Vector3(1,0,0).cross(dir).normalize()
    const v=new THREE.Vector3().crossVectors(dir,u)
    const row=[]
    for(let j=0;j<n;j++){
      const a=TAU*j/n,k=cos(a*12),radius=rings[i][3]*(1-k*.045*Math.max(0,(i-4)/5))
      const p=origin.clone().addScaledVector(u,sin(a)*radius).addScaledVector(v,cos(a)*radius)
      if(i>6)p.addScaledVector(dir,.006*(i-6)*k)
      row.push(p)
    }
    paths.push(row)
  }
  const front=base.p.length/3
  for(let i=0;i<rings.length;i++)for(let j=0;j<n;j++){
    const lo=paths[Math.max(i-1,0)][j],hi=paths[Math.min(i+1,rings.length-1)][j]
    const prev=paths[i][(j+n-1)%n],next=paths[i][(j+1)%n]
    const normal=hi.clone().sub(lo).cross(next.clone().sub(prev)).normalize()
    const rank=i<5?.54:i===5?.084:i===6?.206:i===7?.49:i===8?.76:1.24
    const value=(.824+.29*cos(j*TAU/4)+.13*sin(j*2.61))*rank
    d.vertex(base,...paths[i][j].toArray(),...normal.toArray(),tint(i===9?gilt:i<6?wire:brass,value),j/n,i/9)
    if(i){
      const x=front+(i-1)*n+j,y=front+(i-1)*n+(j+1)%n
      base.i.push(x,x+n,y,y,x+n,y+n)
    }
  }
  const rim=paths[9].map(p=>p.toArray())
  d.chain([...rim,rim[0]],.008,paper,'brass',5)
  for(let j=0;j<n;j+=4){
    d.chain(paths.slice(6).map(row=>row[j].toArray()),.0039,j%8?gilt:wire,'brass',4)
    d.ball(...rim[j],.008,.009,.01,gilt,'brass',5)
  }
  for(const y of [1.793,1.856,1.927])d.column(-.263,y,-.149,.045,.022,gilt,'brass',.044,10)
  d.rod([-.277,1.726,-.153],[-.11,1.926,-.174],.012,brass,'brass',5)
  d.rod([-.116,1.926,-.174],[-.25,1.927,-.149],.012,wire,'brass',5)
}

function mechanism(d){
  for(const side of pair)for(const z of [-.19,.19]){
    d.column(.296*side,1.591,z,.043,.06,brass,'brass',.031,7)
  }
  for(const [y,w,h,col] of [[1.626,.764,.021,wire],[1.647,.751,.018,gilt],
    [1.665,.72,.112,0x502019],[1.776,.748,.019,brass],[1.794,.739,.014,0x492021]]){
    d.solid(0,y,0,rounded(w,w-.218,.028,2),h,col,'brass')
  }
  for(const s of pair) {
    d.panel(s*.202,1.684,.253,.136,.067,ebony,'brass')
    for(let j=0;j<5;j++)d.panel(s*(.14+.03*j),1.684,.254,.008,.067,brass,'brass')
  }
  d.block(0,1.678,.267,.208,.087,.019,ebony,'brass',.008)
  paste(d,'wax',0,1.684,.278,.159,.073)
  d.column(.014,1.808,.034,.217,.024,ebony,'brass',.217,30)
  d.column(.014,1.829,.034,.216,.008,gilt,'brass',.219,30)
  d.column(.299,1.808,-.194,.043,.121,brass,'brass',.044,9)
  d.column(.299,1.915,-.194,.051,.031,gilt,'brass',.051,9)
  // A crank drops clear of the front corners of both packing cases.
  d.rod([.351,1.716,.073],[.404,1.716,.073],.017,gilt,'brass',6)
  d.rod([.402,1.716,.073],[.402,1.62,.025],.009,brass,'brass',6)
  d.rod([.397,1.62,.025],[.463,1.62,.025],.021,ebony,'brass',6)
  bell(d)
}

function moving(d,draw,root,label,x,y,z,mats=d.materials){
  const piece=new Draft(mats,'Brindle Lane • '+label)
  draw(piece)
  const joint=piece.finish(root)
  joint.position.set(...d.world(x,y,z))
  return joint
}

export function phonograph(ctx,d,root){
  // The upper crate is only half a metre deep. Keep the whole working
  // mechanism on its lid, behind the face of the existing cargo cage.
  d.at(-.437,0,.276,0,()=>mechanism(d))
  const disc=moving(d,m=>{
    m.column(0,-.005,0,.207,.016,0x0d121c,'brass',.207,36)
    for(let j=0;j<30;j++){
      const a=j*TAU/30,b=a+TAU/30
      const p=(u,r)=>[r*cos(u),.012,r*sin(u)]
      const col=tint(0x64617a,.11+.736*Math.pow(sin(a+.726),16))
      m.face([p(a,.071),p(b,.071),p(b,.196),p(a,.196)],col,'brass')
    }
    m.disc(0,.013,0,.071,.071,red,'brass',24)
    m.disc(0,.014,0,.044,.044,brass,'brass',20)
    m.disc(0,.015,0,.038,.038,red,'brass',20)
    m.column(0,.015,0,.006,.014,gilt,'brass',.004,7)
    m.rod([-.017,.018,.022],[.017,.018,.022],.003,paper,'brass',4)
  },root,'turntable',-.423,1.841,.31)
  const needle=moving(d,m=>{
    m.chain([[0,0,0],[0,.047,.006],[-.018,.071,.049],[-.066,.062,.176],[-.094,.024,.246],[-.116,-.006,.284],[-.151,-.024,.294]],.015,gilt,'brass',7)
    for(const [x,r,c] of [[-.145,.037,brass],[-.151,.041,gilt],[-.16,.032,smoke]]){
      m.rod([x,-.027,.294],[x-.012,-.027,.294],r,c,'brass',14,r,true)
    }
    m.rod([-.158,-.054,.294],[-.168,-.078,.297],.004,brass,'brass',4)
  },root,'tone arm',-.138,1.932,.082)
  // Amber light shines through stained muslin at the back of the lift.
  // The bars remain in front of both the shadow and the cloth.
  const make=(label,options)=>ctx.ink(0xffffff,{name:'Brindle Lane • '+label,map:d.materials.notice.map,
    vertexColors:true,side:THREE.DoubleSide,...options})
  const cloth=make('screen',{emissive:.63})
  const ink=make('shadow player',{transparent:true,depthWrite:false,forceSinglePass:true,opacity:0})
  const panel=moving(d,m=>{
    for(let i=0;i<16;i++){
      const a=i/16,b=(i+1)/16
      const point=(u,v)=>[(u-.5)*1.382,v*1.316,.011*sin(u*13.1+v*3)]
      m.face([point(a,0),point(b,0),point(b,1),point(a,1)],tint(0xffffff,.87+.126*cos(i*1.54)),
        'notice',[[a,0],[b,0],[b,1],[a,1]].map(([u,v])=>cutUV('dawn',u,v)))
    }
  },root,'projector',.315,1.32,-1.016,{notice:cloth})
  const player=moving(d,m=>paste(m,'shade',.099,0,0,1.103,1.062),root,'cornet',.244,1.525,-.985,{notice:ink})
  for(const s of pair){
    d.block(.315+.702*s,1.277,-1.011,.022,1.398,.031,brass,'brass')
    d.block(.315,1.299+(s>0?1.348:0),-1.016,1.406,.027,.031,wire,'brass')
  }
  const point=d.world(0,1.972,.64)
  const glow=ctx.glow(...point,0xff953b,1.64,.09,'sconce')||{}
  const home=player.position.clone()
  root.userData.play=0
  let open=false,phase=0,angle=0
  return (dt,t,person,distance,yard)=>{
    const x=person.x-point[0],z=person.z-point[2]
    const idle=distance>15**2
    if(idle||person.y>2.9||x*x+z*z>4.23**2||z<-.23)open=false
    else if(person.y<1.54&&z>.374&&x*x+z*z<3.117**2)open=true
    const tick=Math.min(.11,dt)
    phase=Math.max(0,Math.min(1,phase+tick*(open?.684:-.87)))
    const play=smooth((phase-.16)*2.31),show=smooth((phase-.429)/.571)
    root.userData.play=show
    if(!idle){
      angle=(angle+8.16814*tick*smooth(phase*3.26))%TAU
      disc.rotation.y=-angle
      needle.rotation.y=.54-.637*smooth(phase*2.47)-.013*sin(t*.99)*play
      needle.rotation.x=-.271+.271*smooth((phase-.27)*3.15)
    }
    panel.visible=disc.visible=needle.visible=yard
    player.visible=yard&&show>.001&&!idle
    const beat=.5+.5*cos(t*3.73)
    const power=.148+show*(1.067+.121*beat)
    cloth.color.setRGB(power,power*.92,power*.786)
    ink.opacity=show*.972
    glow.opacity=idle?0:.064+play*(.159+.058*beat)
    if(player.visible){
      player.position.x=home.x+.026*sin(t*1.831)-.153*(1-show)
      player.rotation.z=.049*cos(1.791*t)+.021*sin(t*3.73)-.156*(1-show)
      player.scale.y=.943+.031*beat
    }
  }
}
