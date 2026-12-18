import * as THREE from 'three'
import { polishedFloor } from './polish.js'
import { clockPose } from './chime.js'

const level=96.006
const fragmentShader=/* glsl */`
  uniform sampler2D grain;
  uniform sampler2D sheet;
  uniform float wet;
  uniform vec4 glint;
  uniform vec3 source;
  uniform vec2 regulator;
  varying vec3 world;
  varying vec4 image;

  float stripe(float d,float w) {
    float a=max(.00031,.497*fwidth(d));
    return (1.-smoothstep(max(0.,w-a),w+a,abs(d)))*min(1.,w/a);
  }
  float threeRules(float d,float width) {
    return max(stripe(d,width),stripe(abs(d)-.093,width*.45));
  }
  // An eight-pointed compass set into nested lozenges. Each line is
  // integrated over its projected width, including the very slender rules.
  float engraving(vec2 p) {
    vec2 corner=abs(p);
    float edge=max(corner.x,corner.y);
    float rim=max(threeRules(edge-12.08,.028),stripe(edge-12.426,.043));
    vec2 a=vec2(p.x+p.y,p.y-p.x)*.707107;
    vec2 tile=abs(fract(a/3.163+.5)-.5)*3.163;
    float field=threeRules(min(tile.x,tile.y),.019);
    float t=tile.x+tile.y;
    field=max(field*(1.-stripe(t,.168)),stripe(t-.257,.016));
    field=max(field,stripe(t,.079));
    field*=1.-smoothstep(11.941,11.991,edge);
    float r=length(p);
    float ring=max(threeRules(r-3.237,.021),stripe(r-2.864,.012));
    float direction=atan(p.y,p.x+.0001);
    float turn=abs(fract(direction*1.273239545+.5)-.5)*.785398164;
    float along=cos(turn)*r,crossing=sin(turn)*r;
    float point=crossing+along*.1961-.538;
    float sun=stripe(point,.019)*smoothstep(.461,.699,r);
    sun=max(sun,stripe(crossing,.011)*(1.-smoothstep(2.59,2.79,r)));
    sun=max(sun,stripe(r-.614,.026));
    return max(max(ring,sun),max(rim,field*smoothstep(3.345,3.372,r)));
  }
  float shade(vec2 p) {
    float edge=max(abs(p.x),abs(p.y));
    float border=1.-smoothstep(12.28,12.85,edge);
    vec2 u=world.xz-regulator;
    vec2 a=abs(vec2(dot(u,vec2(.98585,-.1676)),dot(u,vec2(.1676,.98585))));
    float pedestal=smoothstep(-.13,.211,max(a.x-.492,a.y-.948));
    float house=smoothstep(2.161,2.704,length(world.xz-vec2(104.1,.6)));
    return .34+.66*min(border,min(pedestal,house));
  }

  void main() {
    vec2 p=world.xz-vec2(96.,0.);
    vec3 eye=cameraPosition-world;
    vec3 ray=normalize(eye);
    vec2 uv=.5+.5*image.xy/max(.001,image.w);
    float herald=engraving(p);
    vec3 base=texture2D(grain,p*.018).rgb;
    vec2 rough=texture2D(grain,p*.192).rg-.5;
    vec2 dust=texture2D(grain,p*.711).rg-.5;
    vec3 wash=vec3(.0031,.0061,.0139)*(.688+base.x*.423+dust.y*.101);
    float fossil=sin(p.y*3.817+p.x*2.429+base.g*3.44+rough.x*.193);
    float chip=1.-smoothstep(.015,.067+fwidth(fossil),abs(fossil));
    wash+=vec3(.023,.022,.024)*chip*base.b*(.36+.64*base.g);
    float polish=1.-smoothstep(.137,.864,ray.y);
    if(wet>.0){
      vec2 jitter=rough*vec2(.00107,.0042)+dust*vec2(.00029,.0012);
      vec2 q=uv+jitter;
      vec2 blur=vec2(.0016,.0051)*(.776+rough.x*.235+dust.y*.158);
      vec3 mirror=texture2D(sheet,q).rgb*.251;
      mirror+=texture2D(sheet,q+blur).rgb*.187;
      mirror+=texture2D(sheet,q-blur).rgb*.187;
      mirror+=texture2D(sheet,q+vec2(-blur.x,blur.y*2.41)).rgb*.121;
      mirror+=texture2D(sheet,q-vec2(-blur.x,blur.y*2.41)).rgb*.121;
      mirror+=texture2D(sheet,q+vec2(blur.x*.53,blur.y*4.34)).rgb*.066;
      mirror+=texture2D(sheet,q-vec2(blur.x*.53,blur.y*4.34)).rgb*.067;
      vec2 screen=min(uv,1.-uv);
      float edge=smoothstep(.0,.049,min(screen.x,screen.y));
      float strength=.156+.254*polish;
      wash+=wet*edge*mirror*strength*vec3(1.,.97,.93)*(1.+rough.y*.34+dust.x*.19);
    }
    // A broad lobe around the actual flash on top of the reflected
    // particles. Anisotropic striations turn it into vertical gold streaks.
    vec3 light=normalize(source-world);
    vec2 direction=normalize(ray.xz+.0001);
    vec2 tangent=vec2(direction.y,-direction.x);
    vec2 stretch=vec2(dot(vec2(-.32,.94),p),dot(vec2(.94,.32),p)*.055);
    vec2 crackle=texture2D(grain,stretch*vec2(.187,.465)).rg;
    float spec=dot(tangent,light.xz)+.0052*dust.x+.021*rough.y;
    float lobe=clamp(1.-abs(light.y-ray.y),0.,1.);
    float flash=.094*exp2(-spec*spec*38.)+.23*exp2(-spec*spec*438.);
    flash+=.128*exp2(-948.*pow(abs(spec-.161),2.))+.108*exp2(-1141.*pow(abs(spec+.203),2.));
    flash*=glint.w*lobe*lobe*(.064+1.49*crackle.x*crackle.x+.15*dust.y+.21*rough.x)*polish;
    wash+=glint.rgb*flash;
    float horizon=exp2(-.79*length(world.xz-regulator));
    wash+=vec3(.116,.046,.016)*horizon;
    vec3 leaf=vec3(.359,.165,.048)*(.54+.421*base.x+.23*dust.x+.24*rough.y);
    leaf+=glint.rgb*glint.w*(.076+.224*base.z)+vec3(.36,.156,.044)*horizon;
    wash=mix(wash,leaf+wash*.471,.89*herald);
    gl_FragColor=vec4(wash*shade(p),1.);
  }
`

export function obsidian(ctx) {
  const glint=new THREE.Vector4(0,0,0,0),source=new THREE.Vector3(-129,184,-76)
  const regulator=new THREE.Vector2(clockPose.x,clockPose.z)
  polishedFloor(ctx,{
    name:'The Observatory • black marble and gold leaf',
    width:832,height:288,far:497,level,fragmentShader,minimum:13,
    corners:[[83.421,level,12.867],[108.579,level,12.867],[108.867,level,12.579],[108.867,level,-12.579],
      [108.579,level,-12.867],[83.421,level,-12.867],[83.133,level,-12.579],[83.133,level,12.579]],
    extras:{glint:{value:glint},source:{value:source},regulator:{value:regulator}},
    select(scene,allowed) {
      for(const name of ['The Observatory • bronze promenade','The Observatory • gilded fans',
        'The Observatory • master clock','The Observatory • champagne pavilion','The Observatory • Stardust bar',
        'The Meridian • observatory garden and bridge','Meridian • celestial clock',
        'The northern walk • ballroom and foyer','Nocturne • hero']) {
        const group=scene.getObjectByName(name)
        if(group)allowed.add(group)
      }
      scene.traverse(o=>{
        if(!o.isSkinnedMesh)return
        const p=o.position
        if(p.x>81&&p.x<110&&p.y>95&&Math.abs(p.z)<13)allowed.add(o)
      })
    },
    weight(eye){
      if(eye.y<96.026||eye.y>106.5||Math.abs(eye.z)>16||eye.x<75||eye.x>111)return 0
      return THREE.MathUtils.smoothstep(eye.x,75,82.671)*(1-THREE.MathUtils.smoothstep(eye.y,103.9,106.5))
    }
  })
  if(ctx.midnight)ctx.updates.push(()=>{
    const {active,glow,origin,energy}=ctx.midnight
    if(!active||!glow){glint.w=0;return}
    glint.set(glow.r,glow.g,glow.b,energy||0)
    if(origin)source.copy(origin)
  })
}
