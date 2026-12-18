import { TAU, sin, cos, tint, random } from './draft.js'
import { paint } from './lapidary.js'
import { lamp } from './ornament.js'
import { brass, bronze, gilding, honey, champagne, celadon, lavender, amethyst } from './winterIris.js'

const polar=(a,r,y)=>[r*cos(a),y,r*sin(a)]
function lustre(d,q,r,depth,tone){
  const [x,y,z]=q
  d.column(x,y-depth,z,r,.036,brass,'metal',r*.573,6)
  d.rod([x,y,z],[x,y-depth,z],.008,brass,'metal',3)
  const size=r*(2.177+.593*sin(x+z))
  d.ball(x,y-depth-size*.739,z,r*.793,size,r*.793,tone,'diffuser',6)
  d.ball(x,y-depth-size*1.829,z,r*.273,r*.571,r*.273,gilding,'shade',6)
}

// Hanging lamps describe a smaller echo of the equatorial ring. Keeping
// the centre clear lets a visitor follow a moth all the way up to the sky.
export function heavens(ctx,d){
  const rng=random(81535)
  for(let i=0;i<36;i++){
    const a=TAU*i/36,b=TAU*(i+1)/36,c=(a+b)/2
    const apex=i%3===0
    d.rod(polar(a,6.978,11.198),polar(a,5.648,9.487),.037,brass,'metal',5)
    d.rod(polar(a,5.648,9.487),polar(b,5.648,9.487),.049,brass,'metal',5)
    d.rod(polar(a,5.678,9.716),polar(b,5.678,9.716),.017,celadon,'shade',4)
    if(apex){
      d.rod(polar(a,6.329,14.261),polar(a,5.648,9.487),.019,bronze,'metal',4)
      d.rod(polar(a,4.348,17.182),polar(a,5.648,9.487),.023,brass,'metal',4)
    }
    for(const v of [a,b]){
      paint(d,[polar(v,5.668,9.558),polar(c,5.997,10.642),polar(c,5.439,9.761)],
        [amethyst,apex?celadon:lavender,v===a?honey:champagne])
      d.rod(polar(v,5.668,9.558),polar(c,5.997,10.642),.025,brass,'metal',4)
    }
    const p=polar(c,5.634,9.522)
    const h=.322+.641*sin(6*c)**2
    lustre(d,p,.109,h,i%2?champagne:celadon)
    lustre(d,polar(a,5.68,9.477),.054,h*.86+.31*rng(),i%4?gilding:lavender)
    if(i%6===0)lamp(ctx,...d.world(...polar(c,5.634,9.387-h)),0xf7a556,3.877,.206,0,1,'plate')
    const f=polar(a,6.971,11.061),g=polar(b,6.971,11.061)
    paint(d,[f,g,polar(c,6.756,11.996)],[0x2b716d,0x454071,tint(i%2?celadon:lavender,.723)])
  }
}
