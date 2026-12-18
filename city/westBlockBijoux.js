import { Draft, TAU, sin, cos } from './draft.js'
import { patch } from './pigment.js'
import { midnight, ivory, chrome, gilt, copper, antique, sides, oval,
  stamp, piping, star } from './westBlockMetal.js'

const sapphires=[0x22568a,0x4798c9,0x306c9a,0x5fc0dc,0x70a8ce,0x1c3f72]
const ice=0xb2fbfb,blush=0xffbc91

// Three different cuts of the same table stone appear over the door,
// pinned to the necklace and at the centre of the two ear clips.
export function stone(d,x,y,z,rx,ry,depth){
  const n=12
  const p=(a,r,h=0)=>[x+r*rx*cos(a),y+r*ry*sin(a),z+depth*h]
  for(let i=0;i<n;i++){
    const a=i*TAU/n,b=(i+1)*TAU/n,m=(a+b)/2
    const A=p(a,1),B=p(b,1),M=p(m,.731,.51)
    const pale=p(a,.465,.968),next=p(b,.465,.968)
    const u=sapphires[i%6],v=sapphires[(i+4)%6]
    patch(d,[A,B,M],[u,v,i%4===2?ivory:ice],'silkGlass')
    patch(d,[A,M,pale],[ice,0x4079b4,u],'silkGlass')
    patch(d,[M,B,next],[0x38639a,ice,i%3?u:blush],'silkGlass')
    patch(d,[M,next,pale],[ice,v,u],'silkGlass')
    patch(d,[pale,next,p(0,0,1.019)],[v,i%2?ice:u,0xf3f5df],'silkGlass')
  }
  const b=oval(x,y,rx*1.043,ry*1.044,16)
  stamp(d,b,z-.018*depth,.644*depth,0x1e2d44)
  piping(d,b,z+.02*depth,.039*rx,gilt,'inlay')
  for(let i=0;i<6;i++){
    const a=i*TAU/6
    d.rod(p(a,1.066,-.237),p(a,.937,.227),rx*.038,chrome,'inlay',5)
    d.ball(...p(a,.924,.232),.073*rx,.058*ry,.047*rx,ivory,'shade',6)
  }
}

export function setting(d){
  // A stepped velvet bust just inside the side light. A double string of
  // graduated pearls follows the curve and separates at the central drop.
  const contour=[[.343,0],[.246,.088],[.224,.166],[.338,.381],[.575,.564],[.654,.629],
    [.617,.696],[.397,.749],[.324,.806],[.304,1.094],[.283,1.168]]
  for(const s of sides){
    for(let j=1;j<contour.length;j++){
      const p=contour[j-1],q=contour[j]
      const at=([x,y],k)=>[x*k*s,y,.279-k*k*.109]
      for(let k=0;k<6;k++){
        const a=k/6,b=(k+1)/6
        patch(d,[at(p,a),at(p,b),at(q,b),at(q,a)],
          [0x2b2d44,0x23192d,0x4b3850,0x19172d],'brocade')
      }
      d.rod(at(p,1),at(q,1),.011,copper,'inlay',5)
    }
    for(const row of [0,1]){
      const path=t=>{
        const x=s*(.045+.418*t)
        return [x,.499+.096*row+.412*t*t,.331-.063*t*t]
      }
      for(let i=0;i<15;i++){
        const r=(1-i*.032)*(row?.018:.027)
        d.ball(...path(i/15),r,r,r,row?ivory:0xf5d4be,'shade',5)
      }
      const p=path(.932)
      d.rod(p,[s*.25,1.037,.19],.012,gilt,'inlay',4)
    }
    const x=s*.783
    d.block(x,.034,.212,.156,.076,.108,antique,'walnut',.028)
    d.rod([x,.107,.228],[x,.73,.228],.013,gilt,'inlay',5)
    d.rod([x,.728,.23],[x,.726,.315],.021,copper,'inlay',5)
    d.ball(x,.708,.318,.047,.047,.046,ivory,'shade',6)
    star(d,x,.516,.312,.114,.209,blush)
    stone(d,x,.504,.332,.063,.091,.04)
  }
  d.block(0,-.042,.246,1.923,.092,.212,copper,'walnut',.047)
  d.panel(0,-.026,.361,1.838,.027,gilt,'inlay')
  d.rod([-.292,1.161,.16],[.292,1.161,.16],.018,gilt,'inlay',5)
  d.face([[-.283,1.168,.164],[.283,1.168,.164],[.247,1.161,.273],[-.247,1.161,.273]],0x352136,'brocade')
  d.bezel(0,.535,.316,.068,.013,gilt,'inlay',14)
  d.ball(0,.563,.334,.039,.039,.037,blush,'shade',7)
  star(d,0,.348,.333,.177,.232,ivory,8)
  stone(d,0,.346,.36,.109,.12,.044)
}

// Hanging aquamarine. An elongated pavilion and alternating facets
// make it legible from both sidewalks as the suspension turns slightly.
function aquamarine(d){
  const n=12
  const rings=[[-.898,.119],[-1.352,.636],[-1.82,.986],[-1.938,.994],[-3.073,.642],[-3.86,.076]]
  const p=(i,j)=>{
    const [h,r]=rings[j],a=i*TAU/n+(j<2||j===4?TAU/(n*2):0)
    return [r*cos(a),h,r*sin(a)]
  }
  for(let i=0;i<n;i++){
    for(let j=0;j<5;j++){
      const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),e=p(i,j+1)
      const u=sapphires[(i+j)%6],v=sapphires[(i+j+3)%6]
      if(j===2)d.face([a,b,c,e],i%2?chrome:ivory,'inlay')
      else {
        patch(d,[a,b,c],[u,i%4?v:ice,0xa2eeea],'silkGlass')
        patch(d,[a,c,e],[i%2?0x11396c:0x3d7693,v,i%3?ice:ivory],'silkGlass')
      }
      if(i%3===0)d.rod(a,e,.036,i%2?chrome:gilt,'inlay',6)
      if(j===2)d.ball(...b,.049,.059,.049,ivory,'shade',6)
    }
  }
  for(const [y,r,h,rt] of [[-.914,.204,.148,.316],[-.779,.322,.152,.128],[-.639,.122,.484,.086],
    [-.171,.166,.142,.162],[-4.033,.072,.198,.148],[-4.228,.029,.242,.07]])
    d.column(0,y,0,r,h,gilt,'inlay',rt,12)
  for(let i=0;i<7;i++){
    const a=i*2.339
    d.ball(.202*cos(a),-.732,.202*sin(a),.043,.052,.043,i%2?ivory:blush,'shade',6)
  }
}

export function mount(d){
  const x=10.284
  d.block(x,8.617,.183,.67,4.918,.396,midnight,'shell',.093)
  for(const side of sides){
    d.block(x+.26*side,8.627,.387,.093,4.864,.095,copper,'inlay',.019)
    const y=12.84+.161*side
    d.chain([[x,10.263,.337],[x,y-.62,1.257],[x,y,2.682]],.048,gilt,'inlay',6)
  }
  d.block(x,12.75,1.582,.343,.218,3.077,antique,'brass',.079)
  d.block(x,12.708,1.606,.374,.083,3.052,gilt,'inlay',.034)
  d.ball(x,12.612,2.627,.101,.156,.108,chrome,'inlay',7)
  d.ball(x,12.862,3.082,.173,.173,.161,ivory,'shade',8)
  for(let i=0;i<11;i++){
    const t=i/10
    d.ball(x,12.653,.461+2.089*t,.063,.056,.063,i%2?blush:ice,'shade',6)
  }
}

export function pendant(surfaces,site){
  const d=new Draft(surfaces,'Étoile • prism')
  aquamarine(d)
  const jewel=d.finish(site)
  jewel.position.set(58.284,12.606,-32.373)
  return t=>{
    jewel.rotation.y=.169*t+.316*sin(.329*t)
    jewel.rotation.z=.0374*sin(.897*t)+.014*cos(.717*t)
  }
}
