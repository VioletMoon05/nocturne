import { cos, sin, TAU } from './draft.js'

// Small enamel signs and counter cards. Ticket spells and funnel marks
// follow the liner, the travel album and the names used at the quay.
export function merchantPrint(g,{tile,disc,text,rect,line,path}){
  const ink='#100f19',gold='#df9b4f',ivory='#ffe5b1',red='#ad2e28'
  function inset(){
    g.strokeStyle=gold;g.lineWidth=3
    g.strokeRect(8,8,496,240)
    for(const x of [19,493])for(const y of [19,237]){
      disc(x,y,6,ink);disc(x,y,4,gold);line(x-2,y,x+2,y,2,ink)
    }
  }
  tile(0,0,512,256,'#242432',()=>{
    rect(7,8,499,59,'#782322')
    text('SAILINGS',256,39,51,ivory,347,true,5.27)
    for(const y of [73,128,183,238])line(31,y,481,y,2,gold)
    const schedule=[['11.45','VESPER','1'],['00.30','AURELIA','3'],['01.10','NORTH STAR','8']]
    for(const [i,[at,ship,pier]] of schedule.entries()){
      const y=101+55*i
      rect(26,y-24,84,48,'#172a35')
      rect(119,y-24,317,48,ink)
      rect(443,y-24,46,48,'#6f3937')
      text(at,66,y,28,ivory,78)
      text(ship,277,y+1,30,ivory,287,false,3.94)
      text(pier,466,y,29,ivory,33,true)
      for(let k=0;k<12;k++)line(24+k*28,y-21,24+k*28,y+21,1.3,'#00000062')
      line(118,y,432,y,3,'#04060e7b')
    }
    inset()
  })
  tile(512,0,512,256,'#124355',()=>{
    const sun='#ffb64b'
    for(let j=0;j<15;j++){
      const a=j*TAU/14
      line(95,93,95+246*sin(a),93+246*cos(a),6,'#87d4be46')
    }
    disc(95,83,67,sun)
    for(let j=0;j<11;j++)line(19,41+j*11,177,41+j*11,1.5,'#1646564a')
    g.save()
    g.translate(146,143);g.rotate(-.117)
    for(let i=0;i<3;i++){
      g.save();g.translate(i*57-86,-46);g.rotate(-.139)
      rect(-10,-37,27,73,ink);rect(-10,-28,27,6,red)
      g.restore()
      rect(-117-i*7,-33+i*13,236+i*11,12,ivory)
      for(let k=0;k<17;k++)rect(-107-i*3+k*13,-31+i*13,8,6,ink)
    }
    line(103,-16,103,-102,3,ink)
    path('M 101 -102 L149 -102 L134 -92 L149 -83 L101 -83 Z',red)
    path('M-147 -1 L0 -1 L23 -9 L113 -9 L164 -37 L142 65 L-125 56 Z',ink)
    for(let i=0;i<28;i++)disc(-123+i*9.53,12,2.4,ivory)
    g.restore()
    for(let j=0;j<7;j++)for(let i=-1;i<8;i++)disc(i*85+27*(j%2),263-j*6,38,j%2?'#193041':'#245762')
    text('BY SEA',394,68,46,ivory,178,true,1.22)
    text('U N I O N',398,127,34,sun,179)
    text('L I N E',398,163,28,ivory,168)
    line(313,99,480,99,3,sun)
    inset()
  })
  tile(1024,0,512,256,'#84192a',()=>{
    for(let j=0;j<22;j++){
      const a=j*TAU/22
      line(112,129,112+433*sin(a),129+433*cos(a),3,'#b95136')
    }
    disc(112,132,101,ink)
    for(let i=0;i<12;i++){
      g.strokeStyle=i%2?'#423343':'#28435b';g.lineWidth=1.85;g.beginPath();g.arc(112,132,44+4.65*i,0,TAU);g.stroke()
    }
    disc(112,132,38,gold);disc(112,132,4,ink)
    text('LP',112,115,19,ink,54,true,4)
    text('JAZZ',350,89,86,ivory,224,true,4.16)
    line(237,141,469,141,3,gold)
    text('LATE SET',350,170,39,gold,232,false,4.832)
    text('LONG  PLAY',350,214,24,ivory,215,false,4.121)
    inset()
  })
  tile(1536,0,512,256,'#15252c',()=>{
    g.save()
    g.translate(256,243)
    for(let j=0;j<=62;j++){
      const a=(j-31)*.049
      const v=j%5===1?192:205
      line(sin(a)*v,-cos(a)*v,sin(a)*226,-cos(a)*226,2.5,ivory)
      if(j%5===1)text(String(55+10*(j-1)/5),sin(a)*173,-cos(a)*173,15,gold,29)
    }
    g.restore()
    path('M249 243 L327 29 L265 243 Z','#db3933')
    text('DAYBREAK',256,187,36,ivory,202,true,2.15)
    text('R A D I O',256,223,21,gold,182)
    inset()
  })
}
