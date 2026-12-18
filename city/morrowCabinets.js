import { TAU, cos, sin, tint, random } from './draft.js'
import { plate } from './quarterEngraving.js'
import { hoop, wheel } from './movement.js'
import { brass, bronze, ivory, slate, lagoon, lead, oxidized, gilt } from './morrowMechanism.js'

export function companyGlass(ctx){
  const cells={atlas:[0,256,512,256],filigree:[512,256,512,256]}
  const labels=['OPTICAL WORKS','CHRONOMETERS','TELESCOPES','TIMEPIECES']
  const stock=['PLATES','LENSES','CHARTS','MIRRORS','PRISMS','CAPS','FILTERS','RINGS']
  for(let i=0;i<4;i++)cells['label'+i]=[i%2*512,(i>>1)*128,512,128]
  for(let i=0;i<8;i++)cells['tag'+i]=[i%4*256,512+(i>>2)*64,256,64]
  const {work,uv}=plate(ctx,'Morrow • enamel plaques and globe gores',cells,1024,640,draw=>{
    const {cell,ellipse,curve,halo,line,text}=draw
    const gold='#dda958',blue='#0d2733',mint='#befcf7',ivory='#ffefbf'
    for(const [i,word] of stock.entries()){
      cell('tag'+i,'#f1d09c',()=>{
        line('#aa7551',3,6,6,249,6,249,58,6,58,6,6)
        text(128,35,word,blue,39,word.length*26,'bold @ Georgia',2)
      })
    }
    for(const [i,title] of labels.entries()){
      cell('label'+i,blue,()=>{
        halo(245,81,238,86,i%2?'#5c312d':'#184b58')
        for(const y of [9,119])line(gold,3,12,y,500,y)
        for(const x of [24,488])ellipse(x,63,8,8,gold,3)
        text(256,68,title,i%2?ivory:mint,47,396,'@ Georgia',4)
      })
    }
    cell('atlas','#154560',()=>{
      const land=[
        'M9 46L19 29L42 26L58 31L107 22L126 12L149 16L143 35L128 38L135 49L148 48L147 38L167 46L182 57L157 61L150 73L142 81L143 91L134 84L120 86Q113 105 126 97L128 104L147 116L134 117L121 108L103 99L83 83L80 64L68 58L67 48L48 43L27 50L0 56Z',
        'M139 116L151 110L164 114L178 116L188 128L207 135L200 156L187 162L173 181L155 199L162 207L150 204L148 193L152 160L143 152L139 141L131 134Z',
        'M148 17L163 9L213 9L231 16L224 31Q207 31 193 44L181 41L175 28L163 26Z',
        'M252 77L268 75L279 82L299 84L307 101L319 112L328 111L323 122L316 130L310 145L314 151L296 162L286 176L278 177L271 161L271 147L267 142L269 129L263 120L240 121L232 109L233 93L250 84Z',
        'M320 148L327 144L325 156L319 164L317 157Z',
        'M243 77L243 67L255 66L253 60L265 56L273 53L269 46L262 47L266 40L282 28L301 31L307 39L329 33L335 26L348 28L395 20L453 29L510 33L495 41L473 44L467 55L454 59L453 74L440 65L436 80L428 79L430 90L411 97L409 107L402 106L398 119L388 107L380 97L370 111L363 119L351 97L338 92L333 94L320 87L326 94L335 97L325 108L316 109L305 94L303 82L289 77L281 70L287 81L274 72L272 76L264 69L257 71L251 77Z',
        'M242 61L245 53L255 48L258 60L251 61ZM228 38L240 37L236 42L228 43Z',
        'M395 123L406 124L420 131L426 126L434 136L409 133ZM442 84L455 73L457 78L448 85Z',
        'M414 159L429 155L438 148L452 152L456 141L466 161L474 168L464 180L450 184L438 174L419 179Z',
        'M478 196L494 181L502 177L493 191L483 197Z',
        'M0 228L61 236L135 233L168 218L165 231L227 235L299 221L375 228L462 222L512 227L512 256L0 256Z'
      ]
      halo(266,109,247,106,'#207c7e')
      const rand=random(322)
      for(let i=0;i<150;i++){
        const x=512*rand(),y=256*rand()
        line('#a6d9c85f',.7,x,y,x+3+5*rand(),y)
      }
      for(const s of land){
        curve('#a5efe94b',5,s)
        curve('#2f1719',3,s)
        curve('#d28a4d',0,s)
        curve('#ffe1a1',1.6,s)
      }
      for(let x=0;x<=512;x+=32)line('#bce2d489',.87,x,0,x,256)
      for(let y=0;y<256;y+=24)line('#d2e6c98a',.77,0,y,512,y)
      for(const y of [95,128,161])line('#ffe5a9a1',1.34,0,y,512,y)
      for(const [x,y,s,w] of [[104,57,'AMERICA',53],[374,60,'ASIA',36],[280,109,'AFRICA',42],[169,135,'BRASIL',35]]){
        text(x,y,s,'#5e301d',8,w,'bold @ Georgia',1)
      }
      for(const [x,y,s,w] of [[211,87,'ATLANTIC',48],[357,148,'INDIAN',36],[54,105,'PACIFIC',51]]){
        text(x,y,s,ivory,8,w,'italic @ Georgia',1)
      }
      for(const [x,y] of [[232,164],[58,154]]){
        for(let j=0;j<16;j++){
          const a=j*TAU/16
          line('#ffe3b43d',.62,x,y,x+88*cos(a),y+88*sin(a))
          line(gold,j%2?.98:1.21,x,y,x+(j%2?7:14)*cos(a),y+(j%2?7:14)*sin(a))
        }
        ellipse(x,y,11,11,ivory,.84)
        ellipse(x,y,7,7,gold,.64)
        ellipse(x,y,2,2,blue)
      }
    })
    cell('filigree',blue,()=>{
      for(let x=0;x<600;x+=128){
        for(const y of [0,128,256]){
          for(let j=0;j<16;j++){
            const a=TAU*j/16
            line(j%2?gold:'#31788a',4,x+11*cos(a),y+11*sin(a),x+47*cos(a),y+47*sin(a))
          }
          ellipse(x,y,51,51,gold,3)
          ellipse(x,y,59,59,'#296e7f',2)
          ellipse(x,y,8,8,ivory)
        }
      }
    })
  })
  return {company:work,companyUV:uv}
}

export function globe(d,x,y,z,r){
  const [[l,b],[u],[,v]]=d.materials.companyUV.atlas
  d.column(x,y,z,r*.672,.094,bronze,'metal',r*.557,16)
  d.column(x,y+.084,z,r*.231,.169,brass,'metal',r*.139,9)
  const Y=y+.242+r*1.166
  hoop(d,x,Y,z,r*1.168,.031,brass,'metal',32)
  d.ring(x,Y,z,r*1.113,.029,brass,'metal',24)
  const p=(i,j)=>{
    const a=i*TAU/24,t=(j/14-.5)*Math.PI
    return [x+r*sin(a)*cos(t),Y+r*sin(t),z-r*cos(a)*cos(t)]
  }
  const uv=(i,j)=>[u-(u-l)*i/24,b+(v-b)*j/14]
  for(let j=0;j<14;j++)for(let i=0;i<24;i++){
    const f=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]]
    if(!j)f.pop()
    if(j===13)f.splice(1,1)
    const shade=.37+.493*Math.max(0,cos(TAU*(i-13)/24))+.027*j
    d.face(f.map(([a,t])=>p(a,t)),tint(0xffedcf,shade),'company',f.map(([a,t])=>uv(a,t)))
  }
  d.ball(x,Y+r*1.169,z,.046,.067,.046,gilt,'metal',7)
}

export function astrolabe(d,x,y,z,r){
  const Y=y+r*1.548
  d.block(x,y,z,1.296*r,.097,.388,slate,'marble',.024)
  d.block(x,y+.093,z,.726*r,.058,.291,brass,'metal')
  d.column(x,y+.141,z,.051,r*.536,bronze,'metal',.034,8)
  wheel(d,x,Y,z,r,.086,oxidized,'metal',32)
  for(const [p,a,c] of [[1,.043,brass],[.91,.017,gilt],[.638,.029,lead],[.372,.02,lagoon]]){
    hoop(d,x,Y,z+.039,p*r,a,c,'metal',32)
  }
  for(let i=0;i<32;i++){
    const t=i*TAU/32
    d.rod([x+r*.842*cos(t),Y+r*.842*sin(t),z+.037],[x+r*.741*cos(t),Y+r*.741*sin(t),z+.037],.012,i%2?brass:ivory,'shade',4)
    if(i%4===1)d.rod([x,Y,z+.079],[x+r*.766*cos(t),Y+r*.766*sin(t),z+.079],.013,bronze,'metal',6)
  }
  d.ball(x,Y,z+.107,r*.114,r*.114,r*.081,gilt,'diffuser',7)
  hoop(d,x,Y+r*1.079,z+.012,.106,.022,brass,'metal',15)
}
