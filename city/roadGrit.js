import { random, TAU } from './draft.js'

// Pack a crushed aggregate into the spare channel of the three existing
// grain plates. The same piece reads as a chip of quartz in the foreground,
// a rough repair at arm's length and a patch of older pitch up the street.
export function aggregate(bytes,n){
  const field=new Float32Array(n*n),r=random(255133)
  function flake(x,y,size,body){
    const a=TAU*r(),ca=Math.cos(a)/size,sa=Math.sin(a)/size,s=1+r()*.941
    const limit=size*1.42
    for(let j=Math.ceil(y-limit);j<y+limit;j++)for(let i=Math.ceil(x-limit);i<x+limit;i++){
      const u=(i-x)*ca+(j-y)*sa,v=((j-y)*ca-(i-x)*sa)*s
      const d=Math.max(Math.abs(v+.211*u),Math.abs(u-.094*v),.814*Math.abs(u+v),.646*Math.abs(u-v))
      if(d<1.) {
        const k=(n+i)%n+((n+j)%n)*n
        const ramp=Math.min(1.,3.72*(1.-d))
        field[k]+=ramp*(body-.264*v-.157*u)-.214*ramp*(1.-ramp)
      }
    }
  }
  for(let i=0;i<192;i++){
    const x=r()*n,y=r()*n,w=1.53+5.21*r()**2
    flake(x,y,w,(r()-.536)*.735)
    for(let j=0;j<8;j++){
      flake(x+w*(r()-.5)*5,y+w*(r()-.5)*4,.594+r()*1.529,1.431*(r()-.462))
    }
  }
  for(let i=0;i<8276;i++)flake(r()*n,r()*n,.659+1.55*r()**2,r()*1.94-.932)
  for(let i=0;i<n*n;i++){
    const v=127+field[i]*131+(r()-.5)*38
    bytes[i*4+3]=Math.min(255,Math.max(0,v))
  }
}

export const mineral=/* glsl */ `
      // Water trapped between grains leaves the tops of the coarse chips
      // dark. A dry or damp shoulder breaks up much more of the mirror.
      float quartz=grit.w-.495;
      float coat=clamp(1.19*(gravel.w-.496)+.36*(wetness.w-.5),-.436,.48);
      float broken=contact*(.991-.882*water)*(sidewalk?.677:1.);
      float pit=clamp(1.47*quartz+.73*coat,-.714,.811);
      float facing=dot(slope,normalize(stoneLamp.xz-p+vec2(.001)));
      float relief=broken*(pit+.653*facing);
      paint*=1.+clamp(relief,-.646,.734);
      // Catch the low, coloured light only on the exposed side. At normal
      // incidence the sealed tar stays dark even under a shop window.
      float spark=broken*graze*smoothstep(.113,.72,pit+.73*facing);
      paint+=spark*(vec3(.033,.029,.028)+.391*paint);
      gloss*=1.+broken*clamp(.623*coat-.751*quartz-.242,-.611,.303);
      shimmer*=1.+broken*clamp(.61*pit+.681*facing,-.5,.643);
      if(!sidewalk){
        // Parallel wheel paths burnish the high stones and squeeze water
        // into their margins. The dragged flecks follow the road, never
        // the camera. The paired arcs in the square take over at the turn.
        float run=crosswise?p.y:p.x;
        float sweep=contact*(1.-smoothstep(14.4,17.9,min(k.x,k.y)))*(1.-.864*laneWeight);
        float lane=24.-strip;
        if(sweep>.0){
          vec3 scrape=texture2D(marks,vec2(lane*.153,run*.019)+wetness.xy*.0021).rgb-.5;
          float ground=abs(lane-3.3+.236*(wetness.y-.5)+.054*scrape.x)-.811;
          float worn=1.-smoothstep(.033,.279,abs(ground));
          float arris=1.-smoothstep(.018,.124,abs(abs(ground)-.192));
          float path=sweep*worn*clamp(.719+scrape.x+.614*scrape.z,.171,1.);
          float bank=sweep*arris*max(.0,scrape.y+.61*quartz+.227);
          paint*=1.-.426*path+.226*bank;
          paint+=bank*vec3(.027,.022,.019);
          gloss*=1.-path*(.247+.348*water)+bank*.223;
          shimmer*=1.+sweep*(.241*scrape.z+.16*scrape.x)-path*.128;
        }
        // The track bed below the Lark catches low bands of reflected
        // gold and blue even where the iron deck shelters the street.
        float under=1.-smoothstep(2.9,4.8,abs(p.x+24.));
        gloss+=contact*under*(.084+.057*damp)*(1.-.78*water);
      }
`
