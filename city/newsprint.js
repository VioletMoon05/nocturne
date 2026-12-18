import * as THREE from 'three'
import {random} from './draft.js'

// The night edition. Artwork is laid out in small print sheets with a gutter
// wide enough to keep the type and neighboring covers out of distant mipmaps.
// One set of letterpress plates supplies every newsstand in the district.
const W=1920,H=1280
const paper='#f7e2b8',black='#101329',red='#b62636',gold='#efa85e'
const pale='#fff5d3',navy='#193461',sea='#389497',cloud='#e79985'
const grid=(x,y,w,h)=>[
  [(x+2)/W,1-(y+h-2)/H],[(x+w-2)/W,1-(y+h-2)/H],
  [(x+w-2)/W,1-(y+2)/H],[(x+2)/W,1-(y+2)/H]
]
export const cover=i=>grid(i%6*320+4,Math.floor(i/6)*432+4,312,424)
export const paperBanner=i=>grid(i%3*640+4,868+Math.floor(i/3)*130,632,122)
export const enamelTime=grid(4,1128,144,144)
export const seal=i=>grid(152+i*292+4,1128,284,144)
export function printPlates(){
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas')
  canvas.width=W;canvas.height=H
  const g=canvas.getContext('2d',{alpha:false})
  const rand=random(27061931)
  function block(x,y,w,h,c){
    g.fillStyle=c;g.fillRect(x,y,w,h)
  }
  function disk(x,y,r,c){
    g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=c;g.fill()
  }
  function cut(c,shape){
    g.fillStyle=c;g.fill(new Path2D(shape))
  }
  function pen(c,t,shape){
    g.lineWidth=t;g.strokeStyle=c;g.stroke(new Path2D(shape))
  }
  function line(x,y,u,v,c,t=1){
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=t;g.stroke()
  }
  function arc(x,y,r,c,t=1,a=0,b=Math.PI*2){
    g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=t;g.stroke()
  }
  // Fit the measure of each line, including condensed bold newspaper faces.
  function type(s,x,y,w,pt,c,font='Georgia',weight='bold'){
    g.save()
    g.font=weight+' '+pt+'px '+font
    g.translate(x,y);g.textAlign='center';g.fillStyle=c
    g.scale(w/g.measureText(s).width,1);g.fillText(s,0,0);g.restore()
  }
  function place(x,y,w,h,fn){
    g.save();g.translate(x,y);g.beginPath();g.rect(-3,-3,w+6,h+6);g.clip()
    fn();g.restore()
  }
  function rays(x,y,n,c){
    for(let i=0;i<n;i++){
      const a=Math.PI*2*i/n,b=a+1.83/n
      g.fillStyle=c;g.beginPath();g.moveTo(x,y)
      g.lineTo(x+620*Math.cos(a),y+620*Math.sin(a));g.lineTo(x+620*Math.cos(b),y+620*Math.sin(b));g.fill()
    }
  }
  function skyline(y,h,ink,spots){
    for(let x=-8;x<327;){
      const width=12+Math.trunc(rand()*22),t=y-h*(.16+.84*rand())
      block(x,t,width,y-t+1,ink)
      block(x+3,t-6,width-6,7,ink)
      if(rand()<.35)line(x+.5*width,t,x+.5*width,t-22,ink,1.8)
      for(let j=t+3;j<y-5;j+=6)for(let i=x+4;i<x+width-3;i+=5)if(rand()<.48)block(i,j,2,3,spots)
      x+=width-1
    }
  }
  function heading(mast,edition,headline,sub,date,price){
    block(-3,-3,318,430,paper)
    block(11,9,290,2,black)
    type(mast,156,58,286,52,black,'Georgia','bold')
    block(11,66,290,4,black)
    type(edition,53,83,78,11,red,'Arial')
    type(date,156,83,103,11,black)
    type(price,265,83,65,11,black,'Arial')
    block(11,89,290,1.5,black)
    type(headline,156,133,288,48,black,'Arial','900')
    type(sub,156,158,278,20,red)
    block(11,165,290,2,black)
    block(11,414,290,1.6,black)
  }
  function column(x,y,w,words){
    // One legible short column per lead. The last line runs ragged right.
    for(let i=0;i<words.length;i++){
      type(words[i],x+w*.5,y+9*i,w,8.6,black,'Times New Roman','normal')
    }
  }
  function lastLines(a,b,c){
    block(11,327,290,1.5,black)
    line(103,334,103,409,black,.6);line(209,334,209,409,black,.6)
    for(const [i,item] of [a,b,c].entries()){
      type(item[0],56+i*100,344,87,11,black)
      column(14+i*100,356,84,item.slice(1))
    }
  }
  function tram(){
    block(12,172,288,148,navy)
    disk(206,219,43,gold)
    for(let x=30;x<299;x+=23)block(x,215+12*Math.sin(x),18,52,black)
    cut(black,'M11 282L123 251L300 248V320H11Z')
    for(const x of [16,64,219,259])line(x,320,135,261,paper,1.7)
    cut(gold,'M45 221 L105 192 L187 192 Q210 196 210 216 L209 287 L113 287 L45 266Z')
    cut(red,'M46 242L111 235L209 234V287H111L46 266Z')
    cut(black,'M37 223L98 186H195L207 193H104L46 226Z')
    for(let k=0;k<4;k++)block(116+22*k,207,19,22,black)
    for(let k=0;k<5;k++)block(50+12*k,224-k*3.45,8,13+k,black)
    block(136,195,42,10,black);type('24',157,204,18,10,pale,'Arial')
    disk(160,260,15,black);disk(160,260,12,pale)
    for(const x of [81,131,184])disk(x,286,9,black)
    line(15,180,300,177,pale);line(91,179,121,188,pale,1.6)
    for(const x of [18,240,275])line(x,171,x+3,270,black,2)
    block(220,227,72,11,red);type('OPAL ROOM',256,235,63,9,pale,'Arial')
  }
  function launch(){
    block(12,172,288,148,sea)
    disk(90,229,49,gold)
    for(const [i,h] of [29,18,36,59,24,45].entries())block(175+i*19,247-h,18,h,navy)
    block(12,247,288,73,navy)
    cut(black,'M47 273Q190 248 281 214L245 266L54 294Z')
    cut(red,'M43 268Q164 248 279 213L263 229L47 281Z')
    cut(black,'M127 254L143 230L147 230L167 248ZM166 243L179 226L189 224L196 241Z')
    disk(130,236,7,black)
    pen(pale,2,'M49 275Q177 254 277 217')
    cut(pale,'M260 246L252 266Q211 274 217 277L108 307L11 311V277L53 287L32 264L118 284Z')
    for(let i=0;i<21;i++)block(128+rand()*139,279+rand()*37,4+rand()*28,1.6,paper)
  }
  function moon(){
    block(12,172,288,148,black)
    disk(164,235,57,red)
    for(const [x,y,r] of [[84,205,29],[212,213,43],[140,238,26],[271,188,12]]){
      for(let j=0;j<24;j++){
        const a=j*Math.PI/12
        line(x+5*Math.cos(a),y+5*Math.sin(a),x+r*Math.cos(a),y+r*Math.sin(a),j%3===0?pale:gold,1)
      }
      disk(x,y,2.1,pale)
    }
    for(let i=0;i<13;i++){
      const x=16+i*22,y=239+rand()*52
      block(x,y,19,320-y,navy)
      for(let t=y+3;t<310;t+=6)if(rand()>.4)block(x+4,t,12,2,gold)
    }
    cut(black,'M148 320V224H157V201H163V187H166V201H172V224H181V320Z')
    for(const x of [153,159,165,171,177])block(x,235,2,45,pale)
  }
  function news(i){
    const dates='SATURDAY  ·  LATE'
    const ticker=['IN THE CITY','The lights in the upper','windows of the tower','came on at dusk today.','All seats in the balcony','were filled by eight for','the first performance.']
    const band=['THE OPAL ROOM','There is a new tune at','the roof garden tonight.','Its author plays the first','few bars on his horn as','the lift goes up and the','floor begins to turn.']
    const harbor=['ON THE WATER','On a mild night at the','quay, the launch went','north with the tide. A','blue lamp shone in the','cabin. All along the pier','the hats came off.']
    const theatre=['AT THE ROYALE','The projectionist tells','us the new film has a','forest in it so real, one','could walk through the','screen. The doors open','at a quarter to nine.']
    const line24=['LATE TRAINS','An extra streetcar will','leave the western end','of the line at midnight.','Return tickets are good','on all cars until the sun','rises in the morning.']
    const play=['THE CROWN','A great ringing of bells','will be heard in the city','at the stroke of twelve.','All eyes will turn to the','roof garden, just to the','west of the new tower.']
    if(i===0){
      heading('The Meridian','CITY EDITION','LAST TRAM','A midnight run for Line 24',dates,'TWO CENTS')
      tram();lastLines(line24,band,theatre)
    }else if(i===1){
      heading('Evening Post','RIVER EDITION','VESPER WINS','A new record on the river',dates,'TWO CENTS')
      launch();lastLines(harbor,ticker,play)
    }else{
      heading('The Star','FINAL EDITION','LIGHTS AT 12','The city to answer the bells',dates,'ONE CENT')
      moon();lastLines(play,harbor,band)
    }
  }
  function flapper(){
    block(-3,-3,318,430,red)
    rays(122,159,14,'#962037')
    disk(139,193,119,cloud)
    cut(black,'M-4 424V301Q23 245 96 241C115 187 77 169 122 124C144 106 186 113 204 138C224 165 191 198 172 201L173 263Q287 246 320 333V430Z')
    cut(paper,'M188 129C208 142 195 157 219 175L207 178Q207 186 199 191L191 215L164 218L182 264L220 304L192 361L105 267L136 217L123 169L153 138Z')
    cut(black,'M152 207Q139 162 188 138L213 142Q197 86 124 98C63 106 55 181 85 236L52 253Q129 273 152 207Z')
    cut(red,'M187 185L207 182L198 190Z')
    cut(black,'M172 151L199 154L193 157L183 156Z')
    pen(gold,6,'M79 147Q132 137 199 122')
    for(let j=0;j<3;j++){
      g.save();g.translate(99,143);g.rotate(j*.46-.21)
      cut(sea,'M0 0C-34 -17 -29 -59 -16 -74C-6 -69 13 -34 0 0Z')
      line(0,0,-13,-59,navy,2);g.restore()
    }
    disk(139,179,5,pale);line(139,184,141,211,gold,2);disk(141,214,6,pale)
    pen(gold,1.7,'M128 232Q193 386 190 395Q221 313 181 254')
    for(let i=0;i<27;i++)disk(122+72*Math.sin(i*.073),235+6*i,2.86,pale)
    type('Stardust',155,74,280,83,pale,'Georgia','italic')
    type('T H E   M I D N I G H T   T U R N',155,410,260,13,gold,'Arial')
    type('15¢',264,110,45,23,pale)
  }
  function balloon(){
    block(-3,-3,318,430,navy)
    rays(194,179,16,'#204577')
    disk(201,188,92,pale)
    skyline(429,151,black,gold)
    for(let i=0;i<3;i++){
      const t=1-i*.307
      g.save();g.translate(119,182);g.scale(t,1)
      cut([red,gold,red][i],'M-11 118 C-10 97 -76 45 -76 -11 A76 76 0 1 1 76 -11 C76 45 10 97 11 118Z')
      g.restore()
    }
    block(105,299,28,9,black);block(107,319,24,16,gold)
    for(const x of [109,129])line(x,305,x,319,pale,3)
    type('ASCENT',155,69,283,71,pale,'Arial','900')
    type('A   F L I G H T   O V E R   T H E   C R O W N',155,406,269,11,pale,'Arial')
    type('10¢',261,98,33,18,gold)
  }
  function radio(){
    block(-3,-3,318,430,paper)
    block(0,308,312,119,red)
    for(let i=0;i<6;i++)line(0,120+i*24,312,90+i*24,sea,3)
    disk(157,205,113,black)
    for(let i=0;i<11;i++)arc(157,205,58+i*5,'#394368',2,.26,5.81)
    disk(157,205,54,red);disk(157,205,43,paper);disk(157,205,6,black)
    type('OPAL',157,187,47,14,black,'Arial')
    cut(gold,'M264 104L125 171L173 174L76 302L215 173L175 165Z')
    type('Radio',137,82,232,92,red,'Georgia','italic')
    type('5¢',275,58,34,23,black)
    type('THE NIGHT BAND',156,367,276,38,pale,'Arial','900')
    type('After the Last Tram',156,403,260,28,pale,'Georgia','italic')
  }
  function gala(){
    block(-4,-4,320,432,black)
    for(let i=-9;i<10;i++){
      const a=i*Math.PI/18
      const x=156+142*Math.sin(a),y=247-142*Math.cos(a)
      line(156,247,x,y,gold,1.4)
      disk(x,y,4,pale)
    }
    for(const r of [42,77,105,138,151])arc(156,247,r,gold,2,Math.PI,2*Math.PI)
    cut(red,'M153 325Q95 264 95 174L143 205L156 153L169 205L217 174Q217 264 153 325Z')
    cut(gold,'M156 293Q143 232 73 225L131 288L156 324L181 288L239 225Q169 232 156 293Z')
    disk(156,219,24,pale)
    type('ROYALE',156,82,268,73,gold,'Times New Roman')
    type('A  N E W   P I C T U R E',156,35,198,13,pale,'Arial')
    type('Eldermere',156,370,258,49,pale,'Georgia','italic')
    type('F R O M   T H E   F A R   S H O R E',156,406,241,11,gold,'Arial')
  }
  function tenor(){
    block(-3,-3,318,430,sea)
    disk(196,158,103,gold)
    skyline(428,194,navy,paper)
    cut(black,'M-3 426L-3 220Q65 205 91 171L70 95L174 97L189 149L181 154L173 183L147 187L158 201L128 216L193 427Z')
    cut(black,'M79 111L81 73Q114 63 146 73L177 124L217 144L25 110Z')
    cut(pale,'M114 190L172 241L154 310Z')
    pen(gold,19,'M171 163Q204 172 219 237L238 313Q244 347 209 341Q180 335 185 295')
    cut(gold,'M185 312L157 271L205 266Z')
    pen(pale,3,'M169 160Q208 163 224 237L246 318Q251 350 211 346')
    for(let i=0;i<6;i++)disk(214+4*i,229+14*i,4,pale)
    type('Blue Hour',151,54,260,56,pale,'Georgia','italic bold')
    type('S O N G S   F R O M   T H E',155,378,166,11,pale,'Arial')
    type('OPAL ROOM',155,408,237,28,pale,'Arial','900')
  }
  function bound(){
    block(-3,-3,318,430,'#762042')
    rays(155,162,10,'#95203b')
    disk(161,201,91,cloud)
    cut(black,'M-4 260L181 221L319 199V427H-4Z')
    cut(paper,'M57 131L174 158L259 122L171 175Z')
    pen(paper,6,'M29 179L136 203L222 177')
    pen(paper,4,'M2 202L111 224L196 201')
    skyline(355,90,black,gold)
    type('WESTBOUND',156,62,282,61,paper,'Arial')
    type('A N   I L L U S T R A T E D   A N N U A L',156,82,253,11,pale,'Arial')
    type('The last train',156,366,251,44,gold,'Georgia','italic')
    type('F R O M  T H E  W E S T  S T A T I O N',156,405,228,12,paper,'Arial')
  }
  function seaLight(){
    block(-3,-3,318,430,navy)
    cut(sea,'M-3 78L304 224L34 277Z')
    cut(pale,'M0 82L224 149L0 186Z')
    disk(224,149,14,gold)
    block(199,164,51,9,black)
    cut(black,'M204 145L224 118L244 145Z')
    cut(paper,'M169 321L204 173L244 173L276 321Z')
    cut(red,'M193 221L201 185L246 185L255 221ZM178 284L187 247L260 247L268 284Z')
    for(let y=311;y<352;y+=8){
      const offset=19*Math.sin(y)
      line(0,y,320,y+offset,y%3===0?gold:pale,2)
    }
    block(-3,347,320,86,black)
    type('South Point',155,64,282,59,pale,'Georgia','italic')
    type('THE NIGHT WATCH',156,388,254,31,paper,'Arial','900')
    type('S I G N A L   B O O K   N º   4',156,410,186,11,gold,'Arial')
  }
  function horn(){
    block(-3,-3,318,430,'#db8950')
    for(const i of [0,1,2,3,4])arc(120,214,100+i*12,black,2,-1.34,1.15)
    cut(red,'M79 326Q156 299 158 183L65 106Q27 234 121 248L43 318Z')
    cut(black,'M49 335L129 240L130 162L93 151L143 119L161 139L166 207L211 231L195 277L259 332Z')
    type('Nocturne',156,70,280,65,black,'Georgia','italic')
    type('S C O R E S    •    R E V I E W S',156,97,207,12,red,'Arial')
    type('Twelve bells',156,381,266,53,black,'Georgia','bold')
    type('M U S I C    F O R   T H E   C I T Y',156,406,235,12,black,'Arial')
  }
  function stage(){
    block(-3,-3,318,430,'#572348')
    for(let i=0;i<7;i++)arc(156,199,18+i*18,paper,2.2)
    disk(156,199,104,navy)
    cut(pale,'M-10 424L43 84L106 331L79 429ZM171 424L311 94L261 429Z')
    cut(red,'M133 141Q169 142 166 197C234 218 191 287 294 290Q214 374 24 299Q124 259 136 141Z')
    disk(143,128,17,pale)
    pen(paper,7,'M61 120L133 164L167 168L225 117')
    pen(black,9,'M136 299L123 352M147 298L162 352')
    type('The Dancer',156,67,264,54,paper,'Georgia','italic')
    type('SPRING GALA',156,390,274,44,black,'Arial','900')
    type('T H E  R O O F   G A R D E N',156,415,199,12,paper,'Arial')
  }
  function mast(i){
    const title=['LATE EDITION','THE EVENING POST','THE STAR','NEWS • BOOKS','THE MERIDIAN','THE CITY POST'][i]
    const ink=[black,'#651827',navy,'#165151','#153257','#6b1d32'][i]
    block(-3,-3,638,128,ink)
    for(const d of [5,12]){
      g.lineWidth=d===5?3:1.4;g.strokeStyle=gold
      g.strokeRect(d,d,632-2*d,122-2*d)
    }
    for(const s of [-1,1]){
      g.save();g.translate(316+s*268,61);g.scale(s,1)
      for(const n of [-2,-1,0,1,2]){
        line(-14,0,17-Math.abs(n)*5,n*14,gold,3)
        disk(17-Math.abs(n)*5,n*14,2.25,pale)
      }
      g.restore()
    }
    type(title,316,86,472,71,pale,i%3?'Times New Roman':'Arial')
  }
  function stamp(i){
    block(-3,-3,292,150,i%2===1?red:navy)
    const titles=['1¢','EXTRA','5¢','NEW','2¢','FINAL']
    type(titles[i],142,100,101+18*titles[i].length,82,pale,'Arial','900')
    for(const y of [12,19,125,132])line(20,y,264,y,gold,3)
  }
  function dial(){
    block(-3,-3,150,150,black);disk(72,72,70,gold)
    disk(72,72,66,pale);arc(72,72,60,black,1.6)
    for(let i=0;i<60;i++){
      const a=i*Math.PI/30,c=Math.cos(a),s=Math.sin(a),r=i%5===0?50:56
      line(72+r*c,72+r*s,72+59*c,72+59*s,black,i%5===0?3:1)
    }
    for(const [v,x,y] of [['12',72,38],['6',72,120],['9',30,79],['3',114,79]])type(v,x,y,9*v.length,18,black)
    type('THE CITY',72,99,31,6,red,'Arial')
  }
  block(0,0,W,H,black)
  const prints=[()=>news(0),()=>news(1),()=>news(2),flapper,balloon,radio,gala,tenor,bound,seaLight,horn,stage]
  for(let i=0;i<prints.length;i++){
    place(i%6*320+4,Math.floor(i/6)*432+4,312,424,prints[i])
  }
  for(let i=0;i<6;i++){
    place(i%3*640+4,868+Math.floor(i/3)*130,632,122,()=>mast(i))
    place(156+i*292,1128,284,144,()=>stamp(i))
  }
  place(4,1128,144,144,dial)
  // Thin horizontal ink skips and tiny four-color specks read at arm's length.
  for(let i=0;i<1720;i++){
    const y=rand()*H
    line(rand()*W,y,rand()*W,y,'rgba(36,14,30,.049)',.86)
  }
  g.fillStyle='rgba(81,37,45,.159)'
  for(let i=0;i<14000;i++)g.fillRect(rand()*W,rand()*H,.9,1.27)
  const t=new THREE.CanvasTexture(canvas)
  t.userData.streetPrint=true
  t.name='The Meridian • illustrated night editions'
  t.colorSpace=THREE.SRGBColorSpace
  t.anisotropy=4
  return t
}
