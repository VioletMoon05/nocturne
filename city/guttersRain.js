import * as THREE from 'three'
import { random, TAU } from './draft.js'
import { cutStone } from './guttersStone.js'

const n=384
function octave(height,m,gain,rand) {
  // The last octave has one value per pixel. No resampling needed.
  if(m===n) {
    for(let k=0;k<height.length;k++)height[k]+=Math.fround(rand()-.5)*gain
    return
  }
  const grid=new Float32Array(m*m)
  for(let k=0;k<grid.length;k++)grid[k]=rand()-.5
  const scale=n/m
  for(let j=0;j<n;j++) {
    const a=Math.floor(j/scale), v=j/scale-a
    for(let k=0;k<m;k++) {
      const x=k+a*m,y=k+(a+1)%m*m
      const lo=grid[x]+(grid[y]-grid[x])*v
      const t=k+1===m?1-m:1
      const hi=grid[x+t]+(grid[y+t]-grid[x+t])*v
      const start=j*n+k*scale
      for(let u=0;u<scale;u++)height[start+u]+=(lo+(hi-lo)*u/scale)*gain
    }
  }
}
function slopes(height,bytes,rand) {
  for(let z=0;z<n;z++) {
    const prev=(z+n-1)%n*n,next=(z+1)%n*n
    for(let x=0;x<n;x++) {
      const k=x+z*n,h=height[k]
      const left=k+(x===0?n-1:-1),right=k+(x===n-1?1-n:1)
      const dx=height[right]-height[left],dz=height[x+next]-height[x+prev]
      const sand=rand()
      bytes[4*k]=128+h*224
      bytes[4*k+1]=126+47*h+1094*dz+(sand-.5)*69
      bytes[4*k+2]=sand<.016?38:sand>.991?215:128
      bytes[4*k+3]=128+1376*dx
    }
  }
}

// One tiled engraving for the road. Red is the height of the hollows,
// green and alpha the two slopes of the rough stone underneath. Blue
// records the two sides of fractures and occasional mica flakes.
export function hollows() {
  const cells=n*n, rand=random(3185)
  const height=new Float32Array(cells), bytes=new Uint8ClampedArray(4*cells)
  for(let m=3,gain=.59;m<=n;m*=2,gain*=.658)octave(height,m,gain,rand)
  slopes(height,bytes,rand)
  const wrap=(x,z)=>(x+n)%n+(z+n)%n*n
  function split(x,z,a,length,width,bough) {
    for(let i=0;i<length;i++) {
      a+=(rand()-.5)*.331
      const r=a+.973*(rand()-.5)
      const strength=width*(1-i/length)*(.58+.42*rand())
      x+=Math.cos(r)
      z+=Math.sin(r)
      const u=Math.floor(x),v=Math.floor(z)
      const c=4*wrap(u,v)+2
      bytes[c]=Math.min(bytes[c],128-201*strength)
      const lip=4*wrap(u+1,v-1)+2
      if(bytes[lip]===128)bytes[lip]+=63*strength
      if(bough&&rand()<.028)split(x,z,a+(rand()<.5?1:-1),length*.364,width*.649,false)
    }
  }
  for(let i=0;i<9;i++)split(rand()*n,rand()*n,rand()*TAU,41+rand()*132,.51+rand()*.59,true)
  const tex=new THREE.DataTexture(new Uint8Array(bytes.buffer),n,n)
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping
  tex.generateMipmaps=true
  tex.minFilter=THREE.LinearMipmapLinearFilter
  tex.magFilter=THREE.LinearFilter
  tex.needsUpdate=true
  tex.name='Rain • hollows, fissures and sand'
  return tex
}

// The horizontal sill of the Royale carries an inlaid shell. Its spokes
// turn with the doorway, surrounded by the same rain as the other slabs.
export const weather=/* glsl */ `
    float reach=nearWet;
    if(reach>0.&&max(abs(p.x),abs(p.y))<181.) {
      float grime=etch.g-.5;
      float chip=etch.b-.5;
      float railY=min(abs(p.y+48.),abs(p.y-96.));
      float yard=1.-smoothstep(6.,15.,max(abs(p.x+31.),railY*.63));
      yard=max(yard,1.-smoothstep(7.,16.,max(abs(p.x+177.),abs(p.y-24.))));
      vec2 gate=vec2(p.x-48.,(34.72-p.y)*1.37);
      float stage=1.-smoothstep(4.,11.,abs(gate.x));
      stage*=1.-smoothstep(3.,5.,abs(gate.y));
      float patina=reach*(1.+.267*yard-.391*stage);
      float meniscus=1.-smoothstep(.0,.009+aa,abs(lake));
      float lipLight=meniscus*clamp(.31+1.236*dot(slope,tangent),.0,1.)*min(1.,.019/aa);
      float quartz=.971*(grit.w-.498)+.463*(gravel.w-.498);
      float relief=quartz+.413*dot(slope,tangent)+.278*(wetness.w-.498);
      float gritLight=1.+grime*.737+chip*1.91+clamp(relief,-.612,.583);
      float castoff=.836-.064*water+.151*etch.g;
      // Salt rims and broken lacquer collect light on the damp side of
      // the stone. Keep the tram rails clean where the wheels run.
      float strength=patina*(1.-rails*.88);
      paint*=1.+strength*clamp(mix(gritLight,1.+grime*.319+chip*.771,water)*castoff
                         -.134*yard-.083*meniscus-1.,-.614,.556);
      paint+=reach*lipLight*(vec3(.061,.069,.091)+paint*.386)*(1.-.52*smoothstep(3.,12.,h));
      // Isolated bright cuts in the iron and exposed aggregate above the
      // water film. The glossy reflection is added after this treatment.
      float exposedGrain=(1.-water)*smoothstep(.22,.68,relief-.61*chip);
      paint+=strength*exposedGrain*(vec3(.024,.021,.019)+paint*.306);
      if(tram&&!sidewalk){
        float grooved=seam*(1.-.816*water);
        float shoulder=reach*stoneRim*(1.-.78*water);
        paint*=1.-reach*(.557*grooved+.152*step(.5,stone)*seam)+.73*shoulder;
        paint+=max(.0,shoulder)*vec3(.056,.047,.044);
      }
      paint+=reach*water*vec3(.0016,.0032,.012)*(.772+gravel.g);
      if(curb<.5) {
        // The return on the vertical face is striated bluestone, with a
        // polished lip and a lower stain just above the standing water.
        float level=world.y+.019*grime+.009*(grit.g-.5);
        float joint=stroke(interval,.012+.011*grime,soft)*(1.-.619*nearStone);
        float wear=smoothstep(.038,.101,level);
        float shine=smoothstep(.069,.104,level);
        paint*=1.+reach*((.227+.542*wear)*(1.+chip)*(.941+.931*grime)*(1.-.784*joint)-1.);
        paint+=reach*shine*(1.-joint)*vec3(.092,.046,.021)*gritFactor;
      } else if(sidewalk) {
        if(curb<.987) {
          // A rolled rim catches the sky on its top and the lower flare
          // of the street standard on the edge facing the carriageway.
          vec2 dir=normalize(stoneLamp.xz-p+vec2(.001));
          float side=clamp(.53+.47*dot(dir,apron.yz),.0,1.);
          float wax=side*(1.-smoothstep(.0,.54,abs(chip-.07)));
          paint*=mix(1.,.376+.773*wax,reach);
          paint+=reach*wax*vec3(.149,.106,.066)*gritFactor*(1.-.72*seam);
          clearReturn*=1.-reach*.718;
        }
        float old=1.-smoothstep(.067,.34,abs(kerb-.371));
        float worn=clamp(.493+2.*grime+chip,.0,1.);
        paint*=1.-patina*.138*old*worn;
        if(gate.y>0.&&length(gate)<2.89) {
          float r=length(gate);
          float sectors=atan(gate.x,gate.y)*4.45634;
          float fan=abs(fract(sectors+.5)-.5)*r*.2244;
          float arc=2.63-r;
          float strokeAA=clamp(.72*fwidth(r),.002,.051);
          float rim=stroke(abs(arc-.04),.019,strokeAA)+stroke(abs(arc+.09),.006,strokeAA);
          float spire=stroke(abs(fan-.286*arc),.012,strokeAA);
          float ray=stroke(fan,.008,strokeAA)+.7*spire;
          float gold=clamp(rim+stroke(abs(r-.984),.019,strokeAA)+
            ray*smoothstep(.83,.971,r)*smoothstep(.023,.039,arc),0.,1.);
          float ink=stroke(r,2.767,strokeAA)*smoothstep(.04,.072,gate.y);
          float shell=ink*(.65+.231*smoothstep(1.,2.34,r));
          paint=mix(paint,paint*vec3(.292,.257,.314)+vec3(.009,.007,.019),shell*reach);
          paint+=reach*ink*gold*gritFactor*(vec3(.264,.122,.044)+paint*.94);
        }
      } else {
        float runoff=1.-smoothstep(.026,.197,abs(kerb+.154-.06*grime));
        float tar=1.-smoothstep(.0,.312,abs(kerb+.048));
        float line=stroke(abs(kerb+.354+.029*grime),.019,edgeSoft);
        float sludge=clamp(.5+grime+chip*.37+(wetness.y-.5),.0,1.);
        paint*=1.-reach*clamp(.684*tar+.72*sludge*runoff+.234*line,.0,.897);
        paint+=reach*runoff*sludge*vec3(.012,.007,.006);
        if(kerb>-.556&&h<9.){
          // Follow the bend to the nearest actual grate. The two streams
          // widen into a broken fan over the mouth of the casting.
          float mouth=1.-smoothstep(.393,1.571,drainRun);
          float t=(drainRun<100.?drainRun:clocking)+tileBlock.x*7.13+tileBlock.y*5.84;
          float lane=-kerb+.084*grime;
          vec2 drift=vec2(t*.024+clock*.014,lane*.187+wetness.w*.012);
          drift.x+=mouth*(.021*abs(lane-.273)+.0024*grime);
          vec2 flow=texture2D(marks,drift).yw;
          float ridge=smoothstep(.074,.264,flow.x-.5+flow.y*.21);
          float wash=mouth*(1.-smoothstep(.016,.247,abs(lane-.302)));
          float stream=max(runoff,wash)*(1.-smoothstep(4.4,9.,h))*(.264+.736*water);
          paint+=stream*ridge*(vec3(.031,.022,.018)+paint*.391+mouth*(vec3(.037,.044,.062)+clearReturn*.716));
          clearReturn*=1.-.381*stream*(1.-ridge);
          #ifdef PAVING_SCANS
            // A wet hairline at the foot of the coping and very short
            // wakes behind loose particles. Follow the same water as the
            // stream above. Flashes weaken as the water thins.
            float bead=lane+.024*(flow.y-.5)+.029*strata.a;
            float line=stroke(abs(bead-.019),.0041,edgeSoft);
            float slip=smoothstep(.27,.73,flow.x+.286*strata.a);
            float flowEdge=stroke(abs(bead-.091+.044*flow.x),.0024,edgeSoft);
            float shine=survey*wet*(.47+.53*water)*(1.-smoothstep(.005,.024,edgeSoft));
            float leak=shine*(line*(.128+.72*slip)+.34*flowEdge*ridge);
            edgeRadiance+=leak*(vec3(.044,.058,.095)+min(vec3(.311),clearReturn)*.74);
          #endif
        }
      }
      // Raised flecks catch a little light beside a standing pool.
      float pebble=dot(grit.xz-.5,vec2(.833,-.713))+.617*grime;
      float exposed=reach*(1.-.874*water)*(1.-smoothstep(.004,.026,soft));
      paint*=1.+exposed*.291*pebble;
      paint+=exposed*smoothstep(.487,.78,pebble)*(vec3(.017,.016,.021)+.164*paint);
      ${cutStone}
      paint+=spray*(vec3(.073,.074,.122)+.244*paint);
    }
`
