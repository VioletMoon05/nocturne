import { TAU, sin, cos, rounded } from './draft.js'
import { wheel } from './movement.js'
import { leaf, side, coal, brass, copper, gold, ivory, steel, cable, bend, circuit, backing, awningBox } from './crownWire.js'
import { printFront } from './crownType.js'

const ochre=0xdb8a4c,coral=0xf97548,azurite=0x193247,sea=0x67e6d7

// A repoussé portrait of the night operator. The rounded planes at the
// forehead turn to harder facets around the cheekbone and the jaw.
// Depth is measured from the back of the headdress in the wall.
function portrait(d){
  const court=[
    // y, temple, central plane, cheek, side of the head, bridge width
    [-1.877,.261,.834,.816,.808,.162],
    [-1.704,.603,.987,.912,.684,.228],
    [-1.208,1.031,1.135,.983,.502,.317],
    [-.734,1.274,1.193,1.066,.434,.283],
    [-.303,1.442,1.307,1.212,.386,.232],
    [.224,1.501,1.307,1.193,.328,.191],
    [.667,1.475,1.249,1.143,.292,.218],
    [1.283,1.314,1.016,.924,.255,.362],
    [1.704,.834,.738,.672,.219,.328],
    [1.869,.381,.414,.399,.236,.197]
  ]
  const tiers=court.map(([y,x,z,w,b,n])=>[
    [0,y,z],[n,y,z-.026],[.52*x,y,w],[.887*x,y,b+.481*(w-b)],[x,y,b]
  ])
  const tones=[.61,.795,.884,.865,.407,.67,.828,.787,.54,.321]
  for(const s of side){
    const p=(j,k)=>{
      const [x,y,z]=tiers[j][k]
      return [x*s,y,z]
    }
    for(let j=0;j<tiers.length-1;j++)for(let k=0;k<4;k++){
      const v0=[1.13,1.017,.908,.48][k]*(s>0?.746:1.13)
      const t=tones[j]*v0,u=tones[j+1]*v0
      const a=p(j,k),b=p(j,k+1),c=p(j+1,k+1),f=p(j+1,k)
      leaf(d,[a,b,c],ochre,'diffuser',[t,.904*t,.936*u])
      leaf(d,[a,c,f],ochre,'diffuser',[t,.917*u,u])
    }
    // Inlaid brows and an opaline arc following the lowered eyelid.
    const b=(x,y,z)=>[s*x,y,z]
    const ridge=b(.88,.538,1.168),brow=b(.213,.357,1.322)
    leaf(d,[brow,b(.78,.63,1.294),b(1.24,.399,1.064),ridge],coal,'enamel')
    d.rod(brow,ridge,.027,copper,'metal',5)
    const edge=[b(.341,.069,1.342),b(.668,-.019,1.316),b(.881,.031,1.214),b(1.143,.195,1.071)]
    leaf(d,[edge[0],edge[1],edge[2],b(.711,.147,1.354)],0xe18e4f,'diffuser',[.59,1.31,1.24,.91])
    leaf(d,[edge[2],edge[3],b(.711,.147,1.354)],0xe18e4f,'diffuser',[1.16,.45,.91])
    d.chain(edge,.041,coal,'metal',5)
    d.rod(b(.757,.055,1.331),b(1.153,.236,1.051),.019,gold,'diffuser',5)
    leaf(d,[b(.216,.31,1.316),b(.198,-.576,1.415),b(0,-.598,1.799),b(0,.399,1.299)],s===1?0xbb693a:0xeda65f,'diffuser')
    leaf(d,[b(.237,-.578,1.417),b(0,-.711,1.35),b(0,-.598,1.799)],0x78383a,'enamel')
    d.rod(b(.085,-.664,1.489),b(.215,-.622,1.392),.025,copper,'metal',5)
    leaf(d,[b(0,-.994,1.379),b(.142,-.942,1.325),b(.433,-1.078,1.191),b(0,-1.087,1.396)],0xb63025,'diffuser')
    leaf(d,[b(0,-1.087,1.396),b(.433,-1.078,1.191),b(.212,-1.204,1.298),b(0,-1.231,1.308)],0xc85839,'diffuser')
    d.rod(b(0,-1.091,1.401),b(.434,-1.083,1.197),.022,0x6d3029,'metal',4)
    // Hair scallops overlap a real metal crown and the temple of the headset.
    for(let j=0;j<4;j++){
      const tip=b(.049+.18*j,1.187+j*.213,1.097-j*.128),v=b(1.318+.127*j,1.554+.049*j,.812-j*.121)
      const low=b(1.411+.129*j,.419-.153*j,.493-j*.062)
      const k=b(.751+.151*j,1.721+.149*j,1.05-j*.106)
      leaf(d,[tip,k,v,low],j%2?0x4e2c30:0x2e2531,'enamel')
      d.chain([tip,k,v,low],.062,brass,'metal',6)
      d.rod(tip,k,.027,gold,'diffuser',5)
    }
    // The original switchboard had a single receiver; in the sculptural
    // emblem a twin instrument balances the two banks of jack sockets.
    const x=s*1.577
    wheel(d,x,-.107,.871,.701,1.006,coal,'metal',20)
    wheel(d,x,-.107,.943,.659,.211,brass,'metal',20)
    wheel(d,x,-.107,.991,.523,.054,azurite,'enamel',20)
    cable(d,x,-.107,1.008,.553,.553,0,TAU,.028,sea)
    for(let j=-2;j<=2;j++){
      const w=.769-.091*Math.abs(j)
      d.block(x,-.126+.149*j,.998,w,.066,.123,gold,'metal',.025)
      d.panel(x,-.084+.149*j,1.061,w-.071,.023,gold,'diffuser')
    }
    const chord=[b(1.781,-.694,.722),b(1.769,-1.469,.822),b(1.277,-2.22,.833),b(.575,-2.738,1.193),b(.316,-2.621,1.264)]
    d.chain(chord,.061,brass,'metal',7)
    d.chain(chord.map(([x,y,z])=>[x,y,z+.057]),.023,sea,'diffuser',5)
    // The neck disappears behind a pair of stepped, fluted collar leaves.
    const mid=b(0,-2.587,.921),base=b(0,-3.219,1.162)
    leaf(d,[b(0,-1.673,.732),b(.665,-1.418,.532),b(.967,-1.942,.514),mid],0x914028,'diffuser',[.171,.46,.703,.842])
    leaf(d,[b(1.417,-2.177,.812),b(.79,-1.777,.543),mid,base],0x193b44,'enamel')
    for(let j=0;j<3;j++){
      const q=b(1.439-j*.141,-2.118+j*.122,.697+.078*j),u=b(0,-3.221+j*.249,1.211+j*.038)
      const r=b(0,-3.093+j*.249,1.173+j*.038)
      leaf(d,[q,u,r],j===1?azurite:ochre,'diffuser',[.62,.434,.79])
      d.rod(q,u,.037,j===1?sea:gold,'diffuser',6)
    }
  }
  wheel(d,0,-2.676,1.391,.429,.371,brass,'metal',12)
  wheel(d,0,-2.676,1.409,.324,.112,coal,'enamel',12)
  d.ball(0,-2.676,1.421,.237,.246,.164,sea,'diffuser',9)
  d.ball(-.053,-2.593,1.564,.061,.064,.037,ivory,'diffuser',6)
  for(let j=0;j<3;j++)cable(d,0,.006,.132,1.816+.164*j,2.423+.193*j,0,Math.PI,j===1?.051:.089,j===1?sea:brass,j===1?'diffuser':'metal')
  leaf(d,[[0,1.117,1.153],[.318,1.629,1.212],[0,2.572,.91],[-.318,1.629,1.212]],gold,'metal')
  leaf(d,[[0,1.294,1.213],[.188,1.625,1.256],[0,2.22,1.067],[-.188,1.625,1.256]],sea,'diffuser')
}

// Each feather is a folded conduit with light escaping through a narrow
// keyway. Eight real cables turn down into the switchbanks at the corners.
function wings(d){
  for(const s of side){
    for(let j=0;j<7;j++){
      const u=7.533-j*.166,h=3.146-j*.857
      const x=1.954-.129*j,y=.916-.416*j
      const width=.637-j*.022
      const a=[s*x,y,.178],b=[s*u,h,-.263],c=[s*(u+.427),h+width,-.229]
      const pt=[s*(u+.339),h+width*.427,.154]
      const lip=[s*x,y-.194,.016]
      const pigment=j%2?0x2d9c99:0x437580
      leaf(d,[a,c,pt],pigment,'diffuser',[.707,1.35,.781])
      leaf(d,[a,pt,b,lip],0x284d61,'enamel',[1.51,2.21,1.03,.732])
      d.chain([lip,b,pt,c,a],.042,brass,'metal',5)
      const t=.204+j*.032
      const v=[a[0]*(1-t)+pt[0]*t,a[1]*(1-t)+pt[1]*t,a[2]*(1-t)+pt[2]*t+.063]
      const q=[pt[0],pt[1],pt[2]+.057]
      d.rod(v,q,.043,j%2?gold:sea,'diffuser',6)
      d.rod(b,[b[0],b[1],-1.241],.121,steel,'metal',6)
      const outer=8.253+j*.224
      d.chain([b,[s*outer,h,-.287-j*.014],[s*outer,-3.71,-.289]],.044,copper,'metal',5)
      const k=outer*s
      for(let n=0;n<3;n++){
        const y=-3.285+n*.259
        circuit(d,'call',j*2+n+(s>0?5:0),()=>wheel(d,k,y,-.193,.079,.062,n===1?coral:ivory,'lamp',8))
      }
      wheel(d,k,h,-.149,.102,.221,brass,'metal',9)
    }
    d.block(s*9.011,-3.577,-.574,1.78,1.244,.601,coal,'enamel',.121)
    for(let j=0;j<5;j++){
      const x=s*(.413+j*.369),b=-3.867+j*.137
      const w=2.004-j*.229
      d.block(x,b,-.264,.384,w,.847,azurite,'metal',.071)
      d.panel(x,b+.081,.162,.062,w-.217,brass,'diffuser')
    }
  }
}

// Match the five civic entrances. The central door to the switch room
// has an opal-glass rain hood with a pair of handset brackets. The four
// public call offices retain their fanlights and narrow brass push plates.
function callOffice(ctx,d) {
  for(let j=-2;j<=2;j++){
    const x=3.983*j
    for(const s of side){
      const u=x+.687*s
      d.block(u,.664,-.069,1.063,.564,.093,coal,'metal',.026)
      d.panel(u,.705,-.016,.937,.483,azurite,'enamel')
      for(const y of [.786,1.137])d.panel(u,y,-.008,.809,.022,brass,'metal')
      for(const t of side){
        const v=u+.443*t
        d.panel(v,.733,-.006,.031,.439,brass,'metal')
      }
      const door=x+s*.119
      d.block(door,1.238,-.028,.118,1.242,.122,brass,'metal',.021)
      d.rod([door,1.413,.114],[door,2.308,.114],.027,0xc99363,'metal',7)
      for(const y of [1.412,2.308]){
        wheel(d,door,y,.076,.072,.071,coal,'metal',9)
        d.rod([door,y,.063],[door,y,.121],.044,gold,'metal',6)
      }
      const v=x+s*1.414
      d.block(v,.681,-.037,.136,3.343,.18,azurite,'enamel',.016)
      d.panel(v,.731,.058,.041,3.197,brass,'metal')
      d.block(v,3.381,.017,.181,.423,.179,brass,'metal',.026)
      d.panel(v,3.418,.111,.096,.335,sea,'diffuser')
    }
    d.block(x,3.924,.019,2.989,.183,.231,copper,'metal',.033)
    d.panel(x,4.001,.141,2.864,.027,gold,'diffuser')
    // The seven rays follow the divisions of the existing palmette.
    for(let i=-3;i<=3;i++){
      const a=i*.333
      const p=t=>[x+1.33*sin(a)*t,4.147+1.33*cos(a)*t,.073]
      d.rod(p(.15),p(1),.025,brass,'metal',5)
      d.ball(...p(.814),.045,.061,.051,i%2?gold:sea,'diffuser',6)
    }
    wheel(d,x,4.22,.168,.165,.227,coal,'metal',12)
    wheel(d,x,4.22,.199,.081,.071,coral,'diffuser',10)
    if(j!==0){
      const y=3.437
      d.block(x,y,.054,1.173,.372,.239,brass,'metal',.035)
      d.block(x,y+.027,.16,1.085,.31,.08,azurite,'enamel',.016)
      printFront(d,'exchange',Math.abs(j)===1?2:3,x,y+.046,.208,1.046,.269)
    }
  }
  for(const [h,w,v,m]of [[4.274,4.573,.076,brass],[4.341,4.613,.149,azurite],[4.464,4.667,.081,gold]]){
    d.solid(0,h,.885,rounded(w,m===azurite?2.016:2.093,.673,6),v,m,m===azurite?'enamel':'metal')
  }
  d.solid(0,4.241,.983,rounded(4.332,1.718,.58,6),.046,0xfdba83,'diffuser')
  for(let j=-5;j<=5;j++){
    const x=j*.365
    d.block(x,4.211,.891,.041,.057,1.56-.212*(Math.abs(j)===5),copper,'metal')
    if(Math.abs(j)<5)d.ball(x,4.397,1.915,.036,.037,.026,ivory,'diffuser',6)
  }
  for(const z of [.647,1.289])d.block(0,4.224,z,3.986,.051,.042,brass,'metal')
  for(const s of side){
    const x=1.647*s
    d.rod([x,4.533,1.57],[x,5.759,.254],.038,brass,'metal',6)
    d.rod([x,4.944,1.129],[x,5.121,.938],.078,coal,'metal',6)
    d.ball(x,4.558,1.564,.096,.097,.099,gold,'metal',7)
  }
  const handle=Array.from({length:23},(_,j)=>{
    const t=j/11-1
    return [t*1.126,5.364-.318*t*t,1.746]
  })
  bend(d,handle,.133,azurite,'enamel',9)
  bend(d,handle.map(([x,y,z])=>[x,y+.033,z+.13]),.034,gold,'diffuser')
  for(const s of side){
    const p=t=>[s*(1.129-.248*t),5.049-.351*t,1.74]
    d.rod(p(-.03),p(.775),.185,azurite,'enamel',10,.32,true)
    d.rod(p(.702),p(.976),.327,brass,'metal',10,.35,true)
    d.rod(p(.954),p(1.023),.357,sea,'diffuser',10,.344,true)
    d.rod([.41*s,4.477,1.457],[.41*s,5.29,1.727],.062,brass,'metal',7)
  }
  awningBox(ctx,d,0,4.202,.987,4.676,1.332,2.223)
}

// Close to the lobby, each ridged pane is crossed with lead strips and
// a small enamel rosette where the pendant lamp sits behind the glass.
// The offset on the right leaf matches the bulbs of the glass atlas.
export function exchangeGlass(ctx,d){
  for(let j=-2;j<=2;j++){
    for(const s of side){
      const x=3.983*j+.687*s,v=x+(s<0?.003:.163)
      const y=2.916
      wheel(d,v,y,.049,.167,.146,copper,'metal',14)
      wheel(d,v,y,.071,.146,.039,azurite,'enamel',14)
      wheel(d,v,y,.087,.074,.039,brass,'metal',10)
      d.ball(v,y,.093,.056,.055,.043,j===0?coral:sea,'diffuser',6)
      for(let k=0;k<9;k++){
        const a=TAU*k/9
        const u=v+.111*sin(a),b=y+.111*cos(a)
        wheel(d,u,b,.078,.018,.013,k%2?ivory:brass,'metal',6)
      }
      for(const t of side){
        const u=x+t*.355
        const p=[[u,1.461,-.064],[u,2.117,-.057],[x+.176*t,2.404,-.046],[x+.173*t,2.668,-.037],
          [v,y,-.026],[v+.219*t,3.206,-.043],[v+.219*t,3.472,-.051],[x+t*.392,3.708,-.057]]
        d.chain(p,.017,0x503126,'metal',5)
        d.chain(p.slice(2,6).map(([x,y,z])=>[x,y,z+.014]),.008,gold,'metal',4)
        d.ball(u,2.117,-.045,.039,.037,.032,brass,'metal',6)
        d.ball(x+t*.294,.956,-.003,.032,.033,.037,brass,'metal',6)
      }
      const pt=(a,r)=>[x+.29*cos(a)*r,.957+.139*sin(a)*r,.018]
      for(let k=0;k<4;k++){
        const a=k*TAU/4
        leaf(d,[pt(a,0),pt(a,1),pt(a+.785,.286)],brass,'metal')
        leaf(d,[pt(a,0),pt(a,1),pt(a-.785,.286)],0x674032,'metal')
      }
    }
  }
}

export function exchange(ctx,d) {
  // The existing teller windows, five door leaves and stepped parapet
  // remain in place. All new relief ends below the 17.78 metre cornice.
  d.at(0,12.775,1.034,0,()=>{
    wheel(d,0,0,-.046,3.264,1.364,coal,'metal',44)
    wheel(d,0,0,.007,3.115,.101,0x253542,'enamel',44)
    for(let i=0;i<56;i++){
      const a=TAU*i/56,p=(k,r)=>[sin(k)*r,cos(k)*r,.028]
      d.face([p(a,2.083),p(a+.087,2.083),p(a+.087,3.117),p(a,3.117)],i%3===0?0xbb4b2a:0x8e3a2e,'diffuser')
    }
    for(const [r,c]of [[3.28,brass],[3.181,gold],[3.084,brass]])cable(d,0,0,.031,r,r,.037,TAU+.037,.042,c,c===gold?'diffuser':'metal',48)
    wings(d)
    d.at(0,0,.365,0,()=>portrait(d))
  })
  for(const s of side){
    for(let j=0;j<3;j++){
      const x=s*(9.968+j*.289),w=12.463-j*1.678
      d.block(x,3.842,.368,.273,w,.489,azurite,'metal',.063)
      d.panel(x,4.167,.618,.094,w-.713,j===0?gold:sea,'diffuser')
      d.block(x,3.788+w,.453,.336,.243,.633,brass,'metal',.053)
    }
    for(const j of [1,2]){
      const u=3.983*s*j
      d.block(u,5.721,.264,3.247,.241,.749,coal,'metal',.029)
      for(let k=-5;k<=5;k++){
        const x=u+.259*k
        wheel(d,x,5.842,.673,.095,.08,brass,'metal',8)
        wheel(d,x,5.842,.684,.067,.017,0x391929,'enamel',8)
        circuit(d,'call',(j===2?0:11)+(s<0?k+5:5-k)+(s>0?3:0),()=>wheel(d,x,5.842,.698,.054,.013,k%3===0?sea:ivory,'lamp',7))
      }
    }
    const x=s*5.713
    backing(d,x,8.024,.766,5.478,.822,azurite,sea)
    printFront(d,'exchange',s<0?0:1,x,8.032,.951,5.375,.777)
    for(const j of [0,1,2]){
      const u=(j+.5)*s*3.983
      if(j===1)continue
      for(const t of side){
        const v=u+t*.311
        d.block(v,1.093,.543,.096,4.542,.203,brass,'metal',.026)
        d.panel(v,1.245,.649,.039,4.13,gold,'diffuser')
      }
      d.block(u,2.032,.532,.419,2.312,.347,coal,'metal',.042)
      for(let k=-2;k<=2;k++){
        const v=3.175+k*.432
        wheel(d,u,v,.731,.166,.077,brass,'metal',12)
        wheel(d,u,v,.753,.123,.029,azurite,'enamel',10)
        circuit(d,'line',0,()=>wheel(d,u,v,.764,.084,.024,k===0?coral:sea,'lamp',9))
      }
    }
  }
  for(const v of [6.446,7.688]){
    d.block(0,v,.448,13.511,.091,.417,brass,'metal',.061)
    d.panel(0,v+.036,.665,12.814,.029,gold,'diffuser')
  }
  callOffice(ctx,d)
  ctx.nav.air(...d.world(0,8.075,1.574),3.326,9.5,21.49)
}
