import {shipPaint} from './shipPaint.js'
import {waterLevel} from './river.js'
import {liner} from './linerPlan.js'
import {quarterSurface} from './quarterSurface.js'

const prepared=new WeakSet()

// Only the plates carry the drawn courses. Read the actual pitted steel
// scan in metres instead of repeating a whole survey on every atlas cell.
// Specular returns are deliberately wide. A liner at anchor picks up long
// broken bands of shore light and much finer moving water light below.
export function linerFinish(ctx,clock,centre=liner) {
  const paint=shipPaint(ctx),m=ctx.materials
  const finish=(kind,profile,lit,rim,metal,emissive=0,extras={})=>{
    const scan=m[kind]?.userData?.veins
    return ctx.ink(0xffffff,{vertexColors:true,scan,profile,lit,rim,metal,emissive,...extras})
  }
  const mesh=finish('metal',[.391,1.52,.602,2.733],.716,.141,.364,0,
    {map:paint.map||null,name:'Rivergate • lap plates '+centre.x+','+centre.z})
  const apply=mesh.onBeforeCompile
  if(typeof document!=='undefined'&&typeof apply==='function'&&!prepared.has(mesh)) {
    prepared.add(mesh)
    mesh.customProgramCacheKey=()=> 'northstar:bilge'
    mesh.onBeforeCompile=shader=>{
      apply(shader)
      shader.uniforms.harborTime=clock
      shader.uniforms.berth={value:[centre.x,centre.z]}
      shader.fragmentShader='uniform vec2 berth;\nuniform float harborTime;\n'+shader.fragmentShader
        .replace('vec2 st=nSurvey*nScale.x;',`
          vec2 st=vec2(p.z+(p.x-berth.x)*clamp((p.z-berth.y)/48.,-1.,1.),p.y)*nScale.x;
        `)
        .replace('color = wash(nWorld, color);',`
          vec3 onboard=vec3(nWorld.z-berth.y,nWorld.y-(${waterLevel}),berth.x-nWorld.x);
          float h=max(0.,onboard.y);
          float s=onboard.x;
          vec3 n=normalize(nFace);
          vec3 eye=normalize(cameraPosition-nWorld);
          float roll=smoothstep(.03,.96,abs(n.x));
          float angle=1.-abs(dot(n,eye));
          float bank=smoothstep(.093,.636,h);
          float satin=mix(.197,.944,bank)*(.83+.31*sin(.137*s-.117*h));
          // The two lit loading hatches and the barrel lounge each have
          // their own pool beneath the sponsons. Leave black between them.
          float lamps=abs(min(abs(s+28.76),abs(s-25.93)));
          float flood=1.-smoothstep(.35,3.811+.34*h,lamps);
          float well=1.-smoothstep(.32,8.+.268*h,abs(s+1.52));
          float contact=(1.-smoothstep(4.673,9.286,h))*.87+.13;
          float stepTime=harborTime*.842;
          float w=sin(s*1.762+h*3.7+stepTime*.76);
          float bend=sin(s*1.119-h*2.196-stepTime*.962);
          float ribbon=abs(sin(.514*s+h*3.376+w*.691+bend*.486+stepTime));
          float bounce=(1.-smoothstep(.092,.798,ribbon))*(.43+.371*bend);
          float depth=1.-smoothstep(.064,3.383,h);
          float glimmer=depth*(bounce*.863+.06)*smoothstep(.016,.392,h);
          float washglass=smoothstep(4.201,8.559,h)*roll;
          vec3 reflec=vec3(.012,.033,.049)*(.58+.417*sin(.729*s+.029*h+eye.z*1.451));
          vec3 amber=vec3(.133,.057,.022)*flood+vec3(.074,.059,.029)*well;
          vec3 plate=color;
          color=wash(nWorld,color)*satin+plate*(.064+.18*bank);
          color+=(reflec+amber)*(.032+.25*angle+.411*washglass);
          color+=glimmer*(vec3(.013,.041,.063)+amber*.91+vec3(.051,.014,.004)*(.5+.5*w));
          color+=vec3(.021,.03,.08)*angle*angle*contact;
        `)
    }
  }
  return {...m,starPaint:paint,plated:mesh,timber:quarterSurface(ctx).walnut,
    // The silverwork, open canvas and porcelain enamel need different
    // highlights, especially in the low oblique view from the pilot boat.
    shell:finish('enamel',[.432,1.042,.443,2.312],.747,.201,.152,.024),
    nickel:finish('metal',[.919,1.224,.337,2.194],.633,.274,.616,.071),
    cloth:finish('velvet',[1.528,1.218,.746,2.01],.72,.153,.034,.052),
    glass:finish('slab',[.617,.719,.534,1.386],.211,.083,.027,.692)}
}
