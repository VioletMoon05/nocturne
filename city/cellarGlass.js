import * as THREE from 'three'
import { TAU, cos, sin, tint } from './draft.js'
import { vintage } from './opalService.js'

// The shelf is one indexed surface, including the foil and the wrapped
// lithographs. View-dependent absorption lets the back bar show through
// the neck. No scene sampling or per-bottle transmission passes.
export function bottleGlass() {
  const paper=vintage()
  if(!paper)return new THREE.MeshBasicMaterial({vertexColors:true})
  return new THREE.ShaderMaterial({
    name:'The Opal Room • cellar glass', transparent:true, depthWrite:true,
    toneMapped:false, vertexColors:true, uniforms:{labels:{value:paper.map}},
    vertexShader:`
      varying vec2 label;
      varying vec3 liquor, eye, n;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        label=uv;
        liquor=color;
        eye=cameraPosition-world.xyz;
        n=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*world;
      }
    `,
    fragmentShader:`
      uniform sampler2D labels;
      varying vec2 label;
      varying vec3 liquor, eye, n;
      void main(){
        vec3 N=normalize(n), V=normalize(eye);
        vec3 R=reflect(-V,N);
        float f=clamp(dot(N,V),0.,1.);
        float id=floor(label.y*.5);
        float h=label.y-id*2.;
        float fill=.51+.025*mod(5.*id,6.);
        float edge=max(.005,fwidth(h)*.65);
        float line=fill+.012*(1.-f);
        float wet=1.-smoothstep(line-edge,line+edge,h);
        float rim=pow(1.-f,3.);
        float bottom=1.-smoothstep(.022,.096,h);
        vec3 brass=vec3(.68,.32,.095);
        vec3 glass=vec3(.011,.017,.044)+liquor*.026;
        vec3 juice=liquor*(.068+.58*pow(1.-clamp(h/line,0.,1.),2.))*(.46+.54*f);
        vec3 c=mix(glass,juice,wet)+liquor*.29*(1.-smoothstep(0.,edge+.009,abs(h-line)));
        float alpha=mix(.57,.89,wet);
        c=mix(c,glass*.52+liquor*.16,bottom);
        // A weighted heel, the lip of the cork and a tooled foil collar.
        float band=1.-smoothstep(.004,.004+edge,abs(h-.849));
        if(h>.892){
          c=mix(vec3(.051,.018,.025),brass,step(3.,mod(id*3.,7.)))*(.33+.67*f);
          if(h<.913||h>.976)c=brass*(.36+.64*f);
          alpha=1.;
        }
        c=mix(c,brass,band*.7);
        vec3 glint=vec3(1.,.72,.45)*pow(max(0.,dot(R,normalize(vec3(-.79,.61,-.07)))),28.);
        glint+=vec3(.44,.61,1.)*.61*pow(max(0.,dot(R,normalize(vec3(-.54,.46,.75)))),53.);
        glint+=vec3(.95,.57,.29)*.49*pow(max(0.,1.-abs(R.x+.27)),22.);
        c+=glint+rim*vec3(.22,.17,.14);
        alpha=min(1.,alpha+rim*.37+glint.r*.31);
        // Alternate paper shapes. Sample with continuous derivatives even
        // where a pixel includes both the paper and the glass below it.
        vec2 box=vec2((label.x-.5)*3.52,(h-.294)*3.17);
        vec2 tile=vec2(mod(id,4.),floor(id*.25));
        vec2 tex=(tile+.5+clamp(box,-.484,.484))/vec2(4.,2.);
        vec3 paper=texture2D(labels,vec2(tex.x,1.-tex.y)).rgb;
        float shape=mod(id,3.);
        float dist=shape<.5?length(box):max(max(abs(box.x),abs(box.y)),dot(abs(box),vec2(.61)));
        float aa=max(fwidth(dist),.004);
        float coverage=1.-smoothstep(.5-aa*.5,.5+aa*.5,dist);
        vec3 printInk=paper*(.15+.65*f)*vec3(1.,.79,.67);
        printInk+=brass*.65*(1.-smoothstep(.004,.013+aa,abs(dist-.458)));
        c=mix(c,printInk,coverage);
        gl_FragColor=vec4(c,mix(alpha,1.,coverage));
        #include <colorspace_fragment>
      }
    `
  })
}

const colours=[0xc75618,0x823529,0x8d172a,0x317c84,0x672033,0xc18231,0x1b613f,0xcc5623]
export function decanter(d,x,y,z,r,h,rand,lit){
  const q=rand(), form=rand(), twist=rand(), id=Math.floor(q*8)
  // Preserve the cabinet's original layout and its following random stream.
  const foil=rand()>.319?rand():.6
  const counter=z>.5, n=counter?16:10
  const pot=form<.27, slender=form>.694
  const width=Math.min(r*(pot?1.08:slender?.9:1),counter?.048:.05)
  h=Math.min(h,pot?.314:slender?.429:.374)
  const neck=slender?.271:pot?.406:.329
  const foot=pot?.495:slender?.535:.593
  const shoulder=pot?.681:slender?.821:.747
  const neckEnd=.905
  const base=y-(counter?.0018:.0077)
  d.disc(x+.007,base-.0001,z+.006,width*1.29,width*1.09,0x150f19,'shadow',n)
  d.disc(x,base,z,width*1.04,width,0x150c18,'paint',n)
  const rings=[[.78,0],[.962,.013],[1,.044],[1,foot],
    [.964,foot+(shoulder-foot)*.29],[.803,foot+(shoulder-foot)*.54],
    [neck+.104,shoulder-.045],[neck,shoulder],[neck,.881],[neck*1.17,.895],
    [neck*1.17,neckEnd],[neck,.922]]
  if(pot)rings.push([.484,.944],[.52,.975],[.422,1])
  else rings.push([neck*1.016,.984],[neck*.88,1])
  const b=d.batch('bottleGlass')
  const col=tint(colours[id],lit)
  const rotation=(twist-.5)*.572+(foil-.5)*.19
  const start=b.p.length/3
  for(let j=0;j<rings.length;j++){
    const [rad,t]=rings[j]
    const [a,u]=rings[Math.max(0,j-1)], [c,v]=rings[Math.min(rings.length-1,j+1)]
    const slope=(a-c)*width/((v-u)*h), inv=1/Math.hypot(1,slope)
    for(let i=0;i<=n;i++){
      const angle=TAU*(i/n-.5)+rotation
      const dx=sin(angle),dz=cos(angle)
      const size=width*rad
      const idx=b.p.length/3
      d.vertex(b,x+size*dx,base+h*t,z+size*dz,dx*inv,slope*inv,dz*inv,col,i/n,t+2*id)
      if(i&&j){
        const prev=idx-n-1
        b.i.push(prev-1,prev,idx,prev-1,idx,idx-1)
      }
    }
  }
  const top=start+(n+1)*(rings.length-1)
  for(let i=2;i<n;i++)b.i.push(top,top+i-1,top+i)
}
