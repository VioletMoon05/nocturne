import * as THREE from 'three'
import { TAU, cos, sin, tint } from './draft.js'
import { patch, wash, rim, spot } from './pigment.js'

// Keep the rear arch nearly unlit. The folds and a broken line of
// reflected red on the hem show it is cloth at walking distance.
export function portiere(d){
  const p=(u,v)=>{
    const x=u*1.333,t=Math.acos(u),a=11*Math.PI*u+.19*v
    const y=.204+(4.139+1.381*sin(t))*v+.027*cos(a)*(1-v)
    return [x,y,.061+.041*cos(a)+.007*sin(a*2)]
  }
  const dye=(u,v)=>{
    const a=11*Math.PI*u+.19*v
    return tint(0x39132c,(.051+.13*(1+sin(a))+.11*Math.max(0,cos(a)))*
      (.241+.67*Math.abs(u)**2+.68*Math.exp(-Math.pow(v*4-.41,2))))
  }
  for(let i=0;i<132;i++){
    const a=i/66-1,b=(i+1)/66-1
    const rows=[0,.022,.026,.146,.35,.7,1]
    for(let j=1;j<rows.length;j++){
      const l=rows[j-1],h=rows[j]
      const corners=[[a,l],[b,l],[b,h],[a,h]]
      patch(d,corners.map(q=>p(...q)),corners.map(q=>j===2?tint(0x4d2137,.33+.15*sin(q[0]*34)):dye(...q)))
    }
  }
}

const shadow=0x0a0a17,copper=0x65433d,gold=0x966043
export function cabinet(d){
  // Drawer gaps, beveled drawer fronts and escutcheons under the shelf.
  for(let i=0;i<12;i++){
    const x=1.57+(i+.5)*.848
    const hot=.411+.197*cos(i*2.74)+.264*cos(.64*i)
    const col=tint(0x48213b,.531+.089*cos(i*.99))
    d.at(x,0,.651,0,()=>{
      d.block(0,.092,0,.827,.892,.051,0x191327,'paint')
      wash(d,0,.161,.029,.768,.572,0x0e1329,col)
      for(const v of [.146,.732,.959]){
        d.panel(0,v,.031,.782,.012,tint(copper,hot),'paint')
      }
      for(const s of [-1,1]){
        d.panel(s*.382,.156,.032,.01,.575,tint(copper,hot),'paint')
        d.rod([s*.067,.869,.031],[s*.067,.869,.069],.015,copper,'metal',8)
        d.rod([s*.301,.73,.032],[s*.389,.63,.032],.007,gold,'metal',4)
      }
      d.rod([-.082,.869,.069],[.082,.869,.069],.012,gold,'metal',8,.012,true)
      d.rod([0,.582,.028],[0,.582,.045],.034,copper,'metal',10,.027,true)
      d.panel(0,.57,.046,.008,.028,shadow,'paint')
      wash(d,0,.991,-.005,.835,.093,tint(copper,.42),shadow)
    })
  }
  d.block(6.677,.063,.661,10.291,.037,.093,0x292032,'paint')
  d.block(6.677,1.062,.663,10.291,.048,.075,0x1b162c,'paint')
  d.panel(6.677,1.071,.701,10.29,.008,0x794239,'paint')
}

// Hand keyed strips on turned silver. Each profile ring picks up the
// same five hanging shades, with narrower streaks at the rolled edges.
function turn(d,x,z,profile){
  const count=40
  for(let i=0;i<count;i++){
    const at=(j,[y,r])=>[x+r*cos(j*TAU/count),1.103+y,z+r*sin(j*TAU/count)]
    const value=(j,[y,,k])=>{
      const a=j*TAU/count+.077*sin(y*32)
      const band=(1+sin(a*5))*.5
      const light=Math.pow(band,14)+.56*Math.pow(.5+.5*cos(3*a),13)
      return tint(sin(a)<-.19?0xe6c9b5:0xa6bae2,k*(.031+.249*band+light))
    }
    for(let j=1;j<profile.length;j++){
      const a=profile[j-1],b=profile[j]
      patch(d,[at(i,a),at(i,b),at(i+1,b),at(i+1,a)],[value(i,a),value(i,b),value(i+1,b),value(i+1,a)])
    }
  }
  const [y,rimRadius]=profile.at(-1)
  d.disc(x,1.103+y,z,rimRadius,rimRadius,0xc5b6a1,'paint',count)
  const r=profile[0][1]
  d.disc(x,1.1014,z,r*1.6,r*1.85,0x715870,'shadow',20)
  d.disc(x,1.1017,z,r*1.08,r*1.16,0x281a38,'shadow',20)
}

export function silverService(d){
  turn(d,8.404,7.381,[[0,.043,.16],[.005,.047,1],[.013,.047,.26],[.018,.043,.51],[.193,.061,.77],
    [.196,.063,1.3],[.201,.061,.15],[.207,.062,.81],[.217,.061,.48],[.261,.028,1],[.267,.025,.27],
    [.27,.022,.93],[.276,.027,.33],[.309,.024,.61],[.313,.018,1.3]])
  turn(d,8.288,7.244,[[0,.028,.22],[.005,.03,.781],[.044,.011,.681],[.049,.011,1],
    [.118,.034,.416],[.119,.036,1.23],[.121,.035,.738]])
  d.disc(8.288,1.2244,7.244,.03,.03,shadow,'paint',32)
  for(let i=0;i<3;i++){
    const z=4.268+i*.014
    d.at(8.458,1.102+i*.004,z,.13-i*.053,()=>{
      d.block(0,0,0,.156,.004,.151,0x81706c,'paint',.004)
      for(const s of [-1,1])d.block(s*.056,.0042,0,.003,.0004,.151,0xb79173,'paint')
    })
  }
  // A faint, open water mark where a glass stood on the stone.
  for(const [x,z,a] of [[8.343,2.889,2.3],[8.297,5.113,1.3],[8.221,3.797,3.4]]){
    rim(d,x,1.101,z,.039,.0011,0x665562,a,a+4.53,24,'etched')
    rim(d,x,1.1011,z,.041,.00075,0xece2ce,a,a+3.58,19,'etched')
    for(let i=0;i<6;i++){
      const X=x+.054*sin(i*7.23),Z=z+.051*cos(i*7.23)
      d.ball(X,1.101,Z,.0023,.0016,.0028,0xdcd2cd,'etched',6)
    }
  }
  spot(d,8.347,1.1012,7.46,.15,.32,tint(0xe1b67b,.173))
}


// One small lithograph plate, shared by the full cellar. The panel winds
// around the shoulders on the side of the bottle facing the customers.
export function vintage(){
  if(typeof document==='undefined'||!document.createElement)return null
  const canvas=document.createElement('canvas')
  canvas.width=512; canvas.height=512
  const g=canvas.getContext('2d')
  if(!g)return null
  for(let i=0;i<8;i++){
    g.save()
    g.translate(i%4*128,Math.floor(i/4)*256)
    const paper=['#af794a','#e8c28a','#781a26','#4c6370','#392843','#dac7a0','#647069','#efc569'][i]
    const ink=i<2||i===5||i===7?'#361225':'#ffe7a8'
    g.fillStyle=paper
    g.fillRect(0,0,128,256)
    g.strokeStyle=ink
    for(const k of [9,14]){
      g.lineWidth=k===9?3:1
      g.strokeRect(k,k,128-2*k,256-2*k)
    }
    g.fillStyle=ink
    g.beginPath()
    g.ellipse(64,76,31,42,0,0,TAU)
    g.fill()
    g.fillStyle=paper
    g.font='bold 54px Georgia'
    g.textAlign='center'
    const name=['Lune','Artois','Corail','Dusk','Vesper','Lys','Olive','Royale'][i]
    g.fillText(name[0],64,94)
    g.fillStyle=ink
    g.font='bold 31px Georgia'
    g.fillText(name,64,156,82)
    g.fillRect(28,168,72,2)
    g.font='20px Georgia'
    g.fillText(String(1907+i*3),64,193)
    g.fillRect(33,209,62,2)
    g.fillRect(39,215,50,2)
    g.fillRect(48,221,32,2)
    g.restore()
  }
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return new THREE.MeshBasicMaterial({map,vertexColors:true,toneMapped:false,side:THREE.DoubleSide})
}

export function stamp(d,axis,q,form,lit){
  const index=Math.floor(q*8)
  const offset=(form-.56)*12
  const x=index%4*128,y=Math.floor(index/4)*256
  const uv=(a,b)=>[(x+5+118*a)/512,1-(y+6+244*(1-b))/512]
  const height=q<.5?.45:.38
  for(let i=0;i<5;i++){
    const a=i/5,b=a+.2,low=.127
    const p=(u,v)=>axis(3.89+offset-u*3.37,1.021,v)
    const c=tint(0xffc691,lit*(.217+.18*sin(i*.83)))
    patch(d,[p(a,low),p(b,low),p(b,height),p(a,height)],[c,c,c,c],'vintage',
      [uv(a,0),uv(b,0),uv(b,1),uv(a,1)])
  }
  for(const h of [.483,.51]){
    for(let i=1;i<4;i++)d.rod(axis(i,1.026,h),axis(i+1,1.026,h),.0011,0xb79070,'paint',3)
  }
}
