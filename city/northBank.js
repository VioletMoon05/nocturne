import {TAU,cos,sin,rectangle} from './draft.js'
import {wheel,hoop} from './movement.js'
import {dark,blue,bronze,brass,sides,strip} from './northCraft.js'

const oak=0x6a3327,green=0x275251,red=0x7c2930,ivory=0xe5b67c
const counters=['BULLION','BONDS','ASSAY','CURRENCY']

// Only the top 96 px pass through the ticker. Share the rest of the
// sheet with the enamel fascias and the lettering on the instruments.
export function exchangeLettering(g){
  g.font='bold 61px Georgia, serif'
  g.textAlign='center'
  g.textBaseline='middle'
  for(const [i,name] of counters.entries()){
    const u=i*512
    g.fillStyle=i%2?'#081529':'#0b1b25'
    g.fillRect(u,96,512,96)
    for(const side of sides) {
      g.fillStyle='#e79852'
      g.save()
      g.translate(u+256+side*226,144)
      g.rotate(Math.PI*.25)
      g.fillRect(-6,-6,12,12)
      g.restore()
    }
    g.fillStyle='#ffcb78'
    g.fillText(name,u+256,150,398)
    g.fillStyle='#fff7db'
    g.fillText(name,u+256,148,398)
  }
  g.fillStyle='#100f19'
  g.fillRect(0,192,2048,64)
  const marks=['1','4','7','3','5','1¢','5¢','10¢','25¢','50¢','$1','I','II','III','IV']
  for(const [i,text] of marks.entries()){
    const x=32+64*i
    if(i<5){
      g.fillStyle='#f0d4a6'
      g.fillRect(x-29,195,58,58)
    }
    g.fillStyle=i<5?'#26151a':'#ffdfa3'
    g.font=i<5?'bold 50px Georgia,serif':'bold 37px Georgia,serif'
    g.fillText(text,x,227,46)
  }
  for(const [i,name] of ['QUAY  •  No. 7','EXCHANGE','GOLD  999','RESERVE'].entries()){
    const x=1024+256*i
    g.fillStyle='#bf7d40'
    g.fillRect(x+3,195,250,58)
    g.fillStyle='#16131a'
    g.fillRect(x+7,199,242,50)
    g.fillStyle='#f3c784'
    g.font='bold 34px Georgia,serif'
    g.fillText(name,x+128,227,222)
  }
}
function stamp(d,x,y,z,w,h,id,count=1,col=0xe6ccae) {
  const a=id/32+.001,b=(id+count)/32-.001
  d.panel(x,y,z,w,h,col,'quotation',[[a,.008],[b,.008],[b,.242],[a,.242]])
}

function vault(d){
  d.at(-.509,0,.057,.116,()=>{
    d.block(0,.016,0,1.029,1.104,.497,green,'metal',.074)
    for(const y of [.026,1.009])d.block(0,y,0,1.061,.066,.551,brass,'metal',.069)
    wheel(d,0,.562,.327,.421,.127,brass,'metal',36)
    wheel(d,0,.562,.342,.382,.061,dark,'metal',36)
    hoop(d,0,.562,.35,.328,.021,bronze,'metal',24)
    wheel(d,0,.562,.432,.108,.103,bronze,'metal',20)
    wheel(d,0,.562,.443,.075,.016,dark,'metal',20)
    wheel(d,0,.562,.45,.05,.016,brass,'metal',16)
    for(const k of sides)d.column(-.462,.52+k*.26,.253,.051,.184,bronze,'metal',.051,12)
    stamp(d,0,1.007,.283,.274,.058,28,4)
    for(let i=0;i<8;i++){
      const a=TAU*i/8,u=cos(a),v=sin(a)
      wheel(d,u*.353,.562+v*.353,.369,.023,.035,brass,'metal',6)
      if(i%2)strip(d,[0,.562,.414],[u*.242,.562+v*.242,.414],brass,.021)
    }
    hoop(d,0,.562,.419,.249,.034,brass,'metal',24)
  })
  for(let k=0;k<4;k++)for(let i=0;i<4-k;i++){
    const x=.589+(i+.5*k-1.5)*.305
    const y=.114*k
    d.solid(x,y,.298,rectangle(.293,.279,.021),.115,k%2?0xe4a134:0xfac852,'metal',.829)
    stamp(d,x,y+.03,.434,.132,.037,24,4,0xe2ab57)
  }
}

function banker(d){
  d.block(0,.002,0,.517,.089,.326,oak,'walnut',.028)
  d.column(0,.082,0,.152,.072,brass,'metal',.082,20)
  d.column(0,.151,0,.076,.033,bronze,'metal',.058,16)
  d.column(0,.182,0,.032,.338,brass,'metal',.026,12)
  d.block(0,.621,0,.552,.029,.229,0xb7ca71,'diffuser',.013)
  d.block(0,.64,0,.593,.017,.282,brass,'metal',.012)
  // Rolled green glass on a forked brass standard. Only the bottom
  // surface lights up. The outside catches the shop window light.
  const p=(x,i)=>[x,.652+.128*sin(i*Math.PI/12),.139*cos(i*Math.PI/12)]
  for(let i=0;i<12;i++)
    d.face([p(-.287,i),p(.287,i),p(.287,i+1),p(-.287,i+1)],0x237658,'metal')
  for(const j of sides){
    const x=j*.287
    for(let i=0;i<12;i++){
      const a=[p(x,i),p(x,i+1),[x,.652,0]]
      d.face(j>0?a.reverse():a,0x285551,'metal')
    }
    d.chain([[0,.438,0],[j*.277,.514,0],[j*.319,.568,0],[j*.319,.69,0]],.016,brass)
    d.rod([x,.69,0],[j*.352,.69,0],.039,bronze,'metal',12,.023,true)
  }
  strip(d,[-.224,.633,.031],[-.224,.423,.031],brass,.006)
  d.ball(-.224,.423,.031,.018,.026,.018,brass,'metal',7)
}

function bonds(d){
  d.at(-.722,0,.226,0,()=>banker(d))
  for(let i=0;i<4;i++)d.at(-.057,i*.083,.204,-.21+.061*i,()=>{
    d.block(0,0,0,.603,.082,.322,i%2?green:red,'walnut',.018)
    d.block(0,.019,.017,.551,.051,.303,ivory,'metal')
    d.block(-.27,.007,.162,.043,.07,.031,brass,'metal')
  })
  for(let i=0;i<4;i++){
    const u=.406+i*.159,h=.69-i*.037
    d.block(u,0,.202,.147,h,.287,i%2?red:green,'walnut',.012)
    for(const y of [.051,h-.16,h-.046])d.block(u,y,.345,.138,.023,.022,brass,'metal')
    stamp(d,u,h-.128,.352,.074,.074,11+i)
  }
}

function assay(d){
  d.block(0,0,.182,1.755,.11,.387,oak,'walnut',.038)
  d.column(0,.106,.227,.224,.048,bronze,'metal',.181,24)
  d.column(0,.153,.227,.181,.088,brass,'metal',.085,24)
  d.column(0,.24,.227,.094,.034,bronze,'metal',.075,18)
  d.column(0,.266,.227,.054,.891,brass,'metal',.041,14)
  d.ball(0,1.166,.227,.061,.067,.061,bronze,'metal',12)
  d.column(0,1.218,.227,.039,.085,brass,'metal',.002,12)
  stamp(d,0,.019,.381,.308,.072,20,4)
  wheel(d,0,.992,.334,.117,.162,green,'metal',28)
  hoop(d,0,.992,.338,.113,.012,brass,'metal',28)
  wheel(d,0,.992,.367,.051,.048,brass,'metal',16)
  d.rod([0,.991,.373],[-.045,.684,.373],.012,bronze,'metal',6,.001)
  d.block(0,.599,.282,.203,.092,.067,green,'metal',.016)
  for(let i=-5;i<=5;i++){
    const a=i*.04,c=cos(a),s=sin(a),h=.329+(i%5?.023:.046)
    strip(d,[s*.329,.991-c*.329,.323],[s*h,.991-c*h,.323],brass,.005)
  }
  for(const j of sides){
    const x=.642*j,h=.986-.074*j
    d.rod([0,.991,.253],[x,h,.253],.041,brass,'metal',7,.022,true)
    for(const k of sides)strip(d,[x,h,.253],[x+.226*k,h-.537,.253],bronze,.012)
    d.column(x,h-.622,.246,.097,.092,brass,'metal',.257,22)
    d.disc(x,h-.525,.246,.214,.209,oak,'metal',22)
    for(let i=0;i<3;i++)d.column(x-.094+i*.1,h-.523,.253,.045,.072+i*.048,j>0?ivory:bronze,'metal',.041,8)
  }
}

function tender(d){
  d.at(.749,0,.218,-.149,()=>banker(d))
  d.at(-.316,0,.239,.087,()=>{
    d.block(0,0,0,1.223,.119,.485,oak,'walnut',.047)
    d.block(0,.13,-.073,1.026,.426,.252,green,'metal',.041)
    d.block(0,.522,-.073,1.15,.112,.321,brass,'metal',.047)
    for(let i=0;i<6;i++){
      const x=i*.154-.384
      wheel(d,x,.361,.137,.065,.094,brass,'metal',16)
      wheel(d,x,.361,.147,.058,.014,dark,'metal',16)
      stamp(d,x,.319,.151,.084,.084,5+i)
      d.rod([x,.258,.039],[x,.175,.185],.016,bronze)
      d.column(x,.157,.185,.047,.039,brass,'metal',.054,14)
      d.column(x,.196,.185,.041,.008,dark,'metal',.042,12)
    }
    d.block(0,.637,-.073,.735,.137,.159,blue,'metal',.014)
    for(const [i,x] of [-.251,-.139,-.027,.128,.24].entries())
      stamp(d,x,.652,.013,.077,.106,i)
    wheel(d,.05,.667,.016,.012,.01,brass,'metal',10)
    stamp(d,0,.537,.096,.422,.083,16,4)
    d.rod([.516,.369,-.05],[.609,.369,-.05],.033,brass)
    d.rod([.609,.369,-.05],[.609,.614,.104],.025,bronze)
    d.rod([.609,.614,.104],[.713,.614,.104],.045,oak,'walnut',8,.042,true)
  })
}

export function exchangeCounters(d){
  for(const [i,offset] of [-2,-1,1,2].entries())d.at(3.983*offset,0,0,0,()=>{
    d.block(0,.421,.109,2.446,.683,.351,oak,'walnut',.038)
    for(const h of [.483,.972])d.block(0,h,.288,2.43,.042,.074,brass,'metal')
    for(let k=-1;k<=1;k++) {
      d.block(k*.771,.567,.283,.707,.336,.066,dark,'metal',.019)
      d.block(k*.771,.594,.322,.642,.284,.021,green,'metal')
      d.block(k*.771,.701,.353,.292,.048,.073,brass,'metal',.018)
    }
    d.block(0,3.349,.273,2.689,.537,.157,bronze,'metal',.034)
    for(const j of sides)d.block(j*1.06,3.832,.249,.041,.816,.062,bronze,'metal')
    const a=(i+.008)/4,b=(i+.992)/4
    d.panel(0,3.382,.36,2.596,.471,0xffffff,'quotation',[[a,.264],[b,.264],[b,.613],[a,.613]])
    d.at(0,1.274,0,0,()=>[vault,bonds,assay,tender][i](d))
  })
}
