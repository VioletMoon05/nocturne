import * as THREE from 'three'
import { Form, sin, cos, TAU, tint } from './form.js'
import { cloisonne } from './cloisonne.js'

// An Art Deco ray pistol. A luminous stone hangs in the open space between
// the two wings. From behind, the fluted medallion echoes the Royale fan.
// In model space the origin is the grip inside the right hand, +Z forward.
export const starTip = new THREE.Vector3(0,.085,.288)
export function createEclipse() {
  const f = new Form()
  const bronze=0x9f4e2c,honey=0xe4a34f,cream=0xffeaba,blue=0x10485c,jet=0x091628,black=0x100c16
  const opal=0x0000ff,glass=0x00cdff,lit=0x00ffff
  const gold=(a,j)=>tint(bronze,cream,.38+.35*cos(a*3+.3*j)+.23*cos(7*a-.8*j))
  const petrol=(a,j)=>tint(jet,blue,.44+.3*cos(3*a-.1*j)+.09*cos(17*a))
  const line=(points,d,c,n=6)=>f.sweep(points,d,c,n)
  const edge=(path,d=.00123)=>line(path,d,gold)
  const shape=(x,p=1)=>Math.sign(x)*Math.pow(Math.abs(x),p)
  // Work from sections facing the wearer. Short facets catch a sliver of
  // light along the perimeter. A single vertex stream also carries glass.
  function sections(rows,c,p=.73,n=24){
    f.grid(n,rows.length-1,(a,j)=>{
      const [z,w,h,y=.085,x=0]=rows[j]
      return [x-w*shape(sin(a),p),y+h*shape(cos(a),p),z]
    },c,true,true)
  }
  function ring(z,w,h,d,c,p=.82,y=.085){
    sections([[z-d,w*.93,h*.93,y],[z-.67*d,w,h,y],[z+.77*d,w,h,y],[z+d,w*.92,h*.92,y]],c,p)
  }
  // Pear-shaped black horn wrapped in engraved gold, with an ivory heel.
  const tip=-.106
  f.loft([[tip,.016,.024,-.027],[-.099,.023,.032,-.026],[-.091,.021,.032,-.024],
    [-.062,.018,.029,-.014],[.001,.019,.027,0],[.031,.021,.031,.003],[.055,.025,.049,.002],
    [.076,.025,.055,.002]],petrol,18)
  f.loft([[tip-.002,.017,.026,-.027],[tip+.003,.023,.033,-.026],[tip+.011,.022,.033,-.025]],gold,24)
  f.loft([[tip-.004,.013,.018,-.027],[tip,.017,.024,-.027]],cream,18)
  for(const s of [-1,1]){
    edge([[s*.021,-.094,-.024],[s*.0182,-.062,-.015],[s*.0192,.001,0],[s*.023,.041,.003]],.0028)
    f.oval(s*.021,-.088,-.022,.002,.007,.008,honey,10,6)
    line([[s*.013,.026,.017],[s*.011,.018,.062],[s*.009,.04,.099],[s*.011,.066,.111]],.008,gold)
  }
  // Sloping shoulders break into three stepped, midnight-blue ribs.
  sections([[-.073,.026,.027],[-.069,.034,.034],[-.043,.038,.038],
    [-.014,.038,.038],[.056,.034,.033],[.15,.031,.029],[.183,.028,.025]],petrol,.54)
  sections([[-.049,.021,.017,.055],[-.031,.031,.026,.057],[.073,.029,.03,.053],
    [.146,.022,.018,.061],[.218,.009,.009,.076]],jet,.55)
  sections([[-.031,.02,.014,.117],[-.016,.022,.014,.117],[.044,.021,.012,.113],
    [.131,.012,.007,.111],[.165,.011,.004,.11]],jet,.63)
  ring(-.06,.038,.038,.006,gold,.67)
  ring(-.049,.0391,.0391,.003,bronze,.66)
  ring(-.045,.0391,.0391,.0014,cream,.66)
  for(const s of [-1,1]){
    edge([[s*.019,.121,-.041],[s*.019,.128,-.028],[s*.018,.127,.012],[s*.012,.12,.077],
      [s*.008,.116,.139],[s*.009,.114,.17]],.00223)
    line([[s*.011,.129,-.019],[s*.01,.127,.019],[s*.006,.123,.073],[s*.005,.117,.143]],.00173,lit)
    // Straked gold chevrons appear at the profile of the raised hand.
    for(let j=-1;j<2;j++){
      const y=.078+.0154*j
      line([[s*.035,y-.008,-.057],[s*.0394,y,-.025],[s*.038,y,.007],[s*.036,y+.01,.057],
        [s*.033,y+.006,.105],[s*.031,y+.006,.149]],j===0?.004:.0021,j===0?gold:honey)
      edge([[s*.032,.085+.019*j,.094],[s*.036,.085+.015*j,.116],[s*.035,.085+.014*j,.152]],.0018)
    }
    for(let j=0;j<5;j++){
      const x=s*(.026-j*.0017),z=.027+j*.017
      line([[x,.115-j*.001,z],[x*.65,.12-j*.0013,z+.009],[0,.124-j*.0014,z+.012]],.0015,gold)
    }
  }
  for(const p of [[.141,.035,.034,.004,gold],[.152,.035,.034,.005,black],[.154,.0348,.0338,.0019,glass],
    [.164,.036,.035,.005,gold],[.174,.035,.034,.002,cream],[.18,.03,.029,.003,bronze]])ring(...p)
  // A large rose-cut opal held between four swept wings. Deep negative
  // spaces give the crest a legible, almost insect-like silhouette.
  const iris=.085
  f.oval(0,iris,.217,.0195,.0195,.049,opal,24,12)
  for(const s of [-1,1]){
    for(const d of [-1,1]){
      const y=iris+d*.026
      const blade=[[s*.024,y,.156,.009],[s*.024,y,.176,.008],[s*.015,y-d*.011,.197,.0069],
        [s*.015,y-d*.011,.22,.0055],[s*.014,y-d*.011,.248,.0046],[s*.012,y-d*.012,.269,.0047],[s*.012,y-d*.012,.292,.0014]]
      line(blade,.002,gold,10)
      line(blade.slice(1,-1).map(([x,y,z,w])=>[x,y+d*w*.93,z,w*.32]),.002,jet)
      line(blade.slice(0,-1).map(([x,y,z,w])=>[x-s*w*.68,y-d*w*.65,z,w*.25]),.002,glass)
    }
    line([[s*.029,.083,.17,.006],[s*.029,.083,.194,.004],[s*.028,.083,.208,.0026],[s*.025,.083,.246,.0026],
      [s*.02,.084,.275,.0007]],.002,gold)
  }
  // Segmented crown. A continuous flattened top makes the profile easy
  // to read even behind the player's shoulder, in silhouette or fog.
  sections([[.16,.014,.006,.115],[.185,.015,.009,.111],[.203,.012,.007,.108],
    [.259,.012,.007,.108],[.272,.013,.007,.108],[.285,.009,.005,.104]],jet,.33)
  for(const s of [-1,1]){
    line([[s*.013,.118,.154],[s*.012,.118,.185],[s*.009,.114,.21],[s*.009,.114,.272]],.00178,honey)
    const X=s*.028
    for(let j=0;j<5;j++){
      const z=.181+j*.0072
      line([[X,.084,z],[s*.023,.101,z-.003],[s*.009,.108,z-.012]],.00178,bronze)
    }
    for(let j=0;j<4;j++){
      const z=.004+j*.015
      edge([[s*.026,.112,z+.004],[s*.035,.102,z+.014],[s*.036,.091,z+.011]],.0014)
    }
  }
  ring(.256,.023,.023,.0027,bronze,.65)
  ring(.272,.023,.028,.008,jet,.59,.088)
  ring(.264,.024,.028,.00125,honey,.59,.088)
  ring(.281,.021,.021,.003,gold,.58)
  f.oval(0,.085,.285,.009,.009,.004,glass,14,6)
  // Scalloped tail, stepped enamel and a peacock feather. The rear stone
  // turns visibly as the hand comes up. Gold wire sits above each cell.
  const face=(a,d,h=0)=>[-sin(a)*d,iris+cos(a)*d,-.078+d*.151-h]
  for(let j=-5;j<=5;j++){
    const size=.055-.008*Math.abs(j)/5
    const start=j*.182
    f.grid(4,5,(_,k,i)=>{
      const a=start+.182*(i/4-.5)
      return face(a,.02+(size+.0035*sin(i*TAU/8)-.02)*k/5,.0018*sin(i*TAU/8))
    },(a,k,i)=>tint(blue,jet,.57+.3*cos(2.4*j+i*.6)),false)
    const a=start-.091,b=start+.091
    line([face(a,.021),face(a,size),face(start,size+.0035),face(b,size),face(b,.021)],.00141,gold)
    line([face(start,.029,.002),face(start,size-.004,.002)],.00092,j%2?honey:lit)
    f.oval(...face(start,size-.006,.0027),.00174,.00174,.002,cream,8,4)
  }
  ring(-.071,.034,.034,.005,gold,1)
  ring(-.076,.031,.031,.004,jet,1)
  ring(-.08,.027,.027,.002,honey,1)
  ring(-.082,.024,.024,.002,black,1)
  ring(-.084,.02,.02,.0015,gold,1)
  for(let j=0;j<24;j++){
    const a=TAU*j/24
    f.oval(.024*sin(a),iris+.024*cos(a),-.082,.00148,.00148,.00145,j%3?cream:lit,7,4)
  }
  f.oval(0,iris,-.082,.016,.016,.0093,opal,24,12)
  for(const s of [-1,1]) {
    line([[s*.008,.052,-.068],[s*.022,.048,-.037],[s*.028,.037,.015],[s*.027,.042,.088],[s*.021,.058,.138]],.0028,bronze)
    edge([[s*.031,.068,-.073],[s*.034,.071,-.059],[s*.036,.089,-.041],[s*.031,.105,-.018]],.003)
    f.oval(s*.038,.085,-.018,.0037,.011,.012,gold,12,6)
    f.oval(s*.041,.085,-.018,.002,.0078,.0078,opal,14,6)
  }
  // The stone and wrists are fixed landmarks. Narrow the dress around
  // the top, leaving the handle and the flare at the cuff at full size.
  const xyz=f.positions
  for(let i=0;i<xyz.length;i+=3) {
    const z=xyz[i+2]
    const crest=Math.max(0,Math.min(1,(xyz[i+1]-.015)/.048))
    const relief=1-Math.max(0,Math.min(1,(z+.035)/.18))*.134
    xyz[i]*=1-.225*crest
    xyz[i+1]+=(iris-xyz[i+1])*.13*crest
    xyz[i+1]+=(iris-xyz[i+1])*(1-relief)*crest
  }
  const jewel=new THREE.Mesh(f.surface(),cloisonne())
  jewel.name='Opal • Eclipse'
  return jewel
}
