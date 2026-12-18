import { CanvasTexture, SRGBColorSpace } from 'three'
import { TAU, random } from './draft.js'

// A pair of enamel signs, smaller labels over the bays, and a price
// ticket for the brass card holder at hand height. These follow the
// existing inventory in each shop instead of giving the shops new names.
const stock={
  hall:['VALVES','RECEIVERS','BATTERIES','REPAIRS','VALVE TEST','Free with service','C • 6','91c','teal'],
  exchange:['LOCAL CALLS','LONG DISTANCE','MESSAGES','NIGHT DESK','CALL OFFICE','Ask for the operator','W • 4','5c','red'],
  savoy:['HATTERS','BESPOKE','DRESS SUITS','GLOVES','SILK HATS','Finished by hand','No. 24','$8','wine'],
  day:['MORNING NEWS','BROADCASTS','RADIOS','SPEAKERS','CRYSTAL SET','Earphones included','M • 3','$6','ochre'],
  disc:['FOXTROT','HOT JAZZ','NEW RELEASES','78 RPM','DANCE RECORD','Both sides recorded','C • 8','75c','red'],
  book:['FIRST EDITIONS','RARE BOOKS','ATLASES','PRINTS','THE POETS','Cloth, gilt edges','Vol. II','$2','green'],
  star:['RECITALS','GRAMOPHONES','NEEDLES','RECORDS','GRAMOPHONE','Oak travelling case','No. 7','$22','blue'],
  flowers:['MARIGOLDS','POSIES','BUTTONHOLES','BY THE STEM','GOLDEN SPRAY','Picked this morning','6 stems','50c','ochre'],
  arbour:['HOTHOUSE','ORCHIDS','CUT FLOWERS','WREATHS','DAWN ROSE','Tied with ribbon','A dozen','$1','green'],
  atlas:['SAILINGS','PASSAGES','ARRIVALS','MAPS','TO THE ISLES','Steam packet daily','Cabin','$15','teal'],
  express:['PULLMAN','SLEEPERS','TIMETABLES','TICKETS','NIGHT EXPRESS','Berth included','1st Cl.','$9','red'],
  club:['DRESS SHIRTS','EVENING TIES','BOW TIES','COLLARS','WHITE TIE','Pure silk','No. 9','$1','wine'],
  aurore:['PEARLS','PARFUMS','SILKS','EAU DE ROSE','SILK GOWN','Hand embroidered','No. 3','$14','wine'],
  fleurs:['BOUTONNIÈRES','BOUQUETS','CORSAGES','GARDENIAS','ORANGE BLOSSOM','Silk lined box','1 spray','65c','teal'],
  jazz:['DANCE BANDS','SWING','NEW RECORDS','SHEET MUSIC','HOT FIVE','Ten inch record','78 rpm','65c','red'],
  regent:['TAILORING','FORMAL WEAR','GLOVES','SUITS','DINNER JACKET','Midnight blue wool','No. 14','$24','blue'],
  airmail:['AIR EXPRESS','PARCELS','POSTCARDS','STAMPS','AIR MAIL','Letter rate','1 oz.','6c','red'],
  radio:['WIRELESS','AERIALS','SPEAKERS','REPAIRS','CRYSTAL SET','All wave','No. 3','$4','blue']
}
const swatches={
  teal:['#062438','#35626a','#85f6ec'],green:['#102a2a','#30625c','#b5f1ba'],
  red:['#2f101d','#6d2b26','#ffd59c'],wine:['#250e24','#67223f','#ffe1b0'],
  ochre:['#27111b','#6b3721','#ffbf68'],blue:['#110f2a','#2e415e','#94d2ff']
}
const W=2048,rows=Object.keys(stock),H=rows.length*128
const frames=[[0,656],[656,656],[1312,208],[1520,208],[1728,320]]
function print(){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=W;c.height=Math.min(H,2048)
  const g=c.getContext('2d')
  g.scale(1,c.height/H)
  const pen=(x,y,b,h,m)=>{g.fillStyle=m;g.fillRect(x,y,b,h)}
  const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
  const tint=(a,b,y=0)=>{
    const f=g.createLinearGradient(0,y,0,y+128)
    for(const [s,c] of [[0,a],[.18,b],[.39,b],[.7,a],[.92,a],[1,b]])f.addColorStop(s,c)
    return f
  }
  const line=(s,x,y,w,h,col,font='Arial',weight='bold',k=4)=>{
    g.save()
    g.font=weight+' '+h+'px '+font
    g.textAlign='left';g.textBaseline='alphabetic'
    const letters=Array.from(s),sizes=letters.map(ch=>g.measureText(ch).width+k)
    const width=sizes.reduce((a,b)=>a+b,0)-k
    g.translate(x,y)
    g.scale(w/width,1)
    g.fillStyle=col
    let a=-width*.5
    for(let i=0;i<letters.length;i++){
      g.fillText(letters[i],a,h*.349)
      a+=sizes[i]
    }
    g.restore()
  }
  const brass='#e0a766',paper='#ffe8b3',rand=random(3126)
  for(const [j,id]of rows.entries()){
    const words=stock[id]
    const [dark,mid,lit]=swatches[words[8]]
    const serif=['savoy','book','arbour','club','atlas','exchange','aurore','fleurs','regent'].includes(id)
    const small=['disc','star','day','express','jazz','airmail','radio'].includes(id)
    const y=j*128
    g.save()
    g.translate(0,y)
    for(const [i,[u,width]]of frames.entries()){
      g.save()
      g.translate(u,0)
      if(i<2){
        pen(0,0,width,128,tint(dark,mid))
        for(const h of [9,116]){
          pen(12,h,width-24,3,brass)
          pen(34,h===9?16:110,width-68,1.3,brass)
        }
        const name=words[i],w=Math.min(553,name.length*(serif?66:60))
        const face=serif?'Georgia':'Arial'
        for(const x of [27,width-27]){
          if(small){
            for(let k=-2;k<=2;k++)circle(x,64+k*14,k===0?6:3,lit)
          }else{
            g.save();g.translate(x,64);g.scale(.41,1);g.rotate(Math.PI*.25)
            pen(-18,-18,36,36,brass)
            pen(-12,-12,24,24,dark)
            pen(-6,-6,12,12,lit)
            g.restore()
          }
          for(const y of [25,103])circle(x,y,2.4,brass)
        }
        line(name,width*.5-2,67,w,84,'#0a0a19',face,'bold',6)
        line(name,width*.5+.7,64,w,84,brass,face,'bold',6)
        line(name,width*.5+1,62,w,84,lit,face,'bold',6)
      }else if(i<4){
        pen(0,0,width,128,tint('#b26b3d',paper))
        pen(11,16,width-22,96,dark)
        pen(15,20,width-30,88,tint('#d59456',paper))
        for(const y of [32,95])pen(22,y,width-44,2,mid)
        line(words[i],width*.5,66,Math.min(171,words[i].length*23),49,dark,serif?'Georgia':'Arial')
      }else{
        pen(0,0,width,128,'#f5d29e')
        pen(5,6,width-10,116,mid)
        pen(8,9,width-16,110,'#ffe4b3')
        pen(230,17,1,94,mid)
        for(const h of [17,108])pen(16,h,width-32,2,mid)
        line(words[4],121,42,187,31,dark,'Georgia','bold',1)
        line(words[5],121,82,185,21,dark,'Georgia','italic',.65)
        pen(28,62,186,1.5,mid)
        line(words[6],269,33,54,17,mid,'Georgia','italic',.7)
        line(words[7],269,72,53,38,dark,'Georgia','bold',1)
      }
      g.restore()
    }
    for(let k=0;k<896;k++){
      const x=rand()*W
      pen(x,rand()*128,1+rand(),.6+rand()*2,k%2?'#040b1b28':'#fff9e827')
    }
    g.restore()
  }
  const t=new CanvasTexture(c)
  t.name='Crown Street • porcelain & letterpress'
  t.colorSpace=SRGBColorSpace
  t.anisotropy=6
  return t
}
export function counterInk(ctx){
  ctx.materials.crownType=ctx.ink(0xffffff,{map:print(),emissive:.897,rim:.037,lit:.117,vertexColors:true})
}
export function printFront(d,id,part,x,y,z,w,h,color=0xffffff){
  const a=rows.indexOf(id),[left,b]=frames[part]
  if(a<0)throw Error('Missing Crown Street shop '+id)
  const u=(left+4)/W,r=(left+b-4)/W,t=1-(a*128+4)/H,v=t-120/H
  d.panel(x,y,z,w,h,color,'crownType',[[u,v],[r,v],[r,t],[u,t]])
}
