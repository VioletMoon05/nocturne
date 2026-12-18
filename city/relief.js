import * as THREE from 'three'

// The four by four sheet is painted from broad bands and diagonal interior
// shadows. Share the GPU mip pyramid between the streets and the loggias.
let illuminated
export function roomAtlas(){
  if(!illuminated&&typeof document!=='undefined'){
    illuminated=new THREE.TextureLoader().load(new URL('./rooms.webp',import.meta.url).href)
    illuminated.colorSpace=THREE.SRGBColorSpace
    illuminated.anisotropy=4
    illuminated.minFilter=THREE.LinearMipmapLinearFilter
  }
  return illuminated||null
}

// Window and stone profiles shared by the upper district and the tall
// silhouettes along the avenues. Values are in linear light. The thinnest
// fillets fade as they approach a pixel, before a long camera move aliases.
export const RELIEF_GLSL=/* glsl */ `
  uniform sampler2D apartments;

  vec3 salon(vec2 uv,vec2 footprint,float suite) {
    float tile=floor(suite*15.999);
    vec2 offset=vec2(mod(tile,4.),floor(.25*tile));
    vec2 frame=clamp(uv,.026,.974);
    // Explicit gradients avoid borrowing the adjoining room's light at a
    // cell boundary. More than one pane may fall inside a single far pixel.
    vec2 tap=clamp(footprint,.001,.062)*.25;
    vec3 windowColor=textureGrad(apartments,(offset+frame)*.25,vec2(tap.x,0.),vec2(0.,tap.y)).rgb;
    float reveal=min(uv.x,1.-uv.x);
    vec3 key=mix(vec3(.36,.42,.59),vec3(1.),smoothstep(-.012,.126,reveal));
    key*=1.-.325*smoothstep(.815,.968,uv.y);
    return windowColor*key;
  }

  float die(vec2 x) {
    vec3 q=fract(x.xyx*vec3(.113697,.112673,.102469));
    q+=dot(q,q.yxz+23.99);
    return fract((q.x+q.y)*q.z);
  }
  float moulding(float u,float a,float b,float footprint){
    float halfPixel=clamp(footprint*.5,.001,.5);
    return smoothstep(a-halfPixel,a+halfPixel,u)-smoothstep(b-halfPixel,b+halfPixel,u);
  }
  float aperture(vec2 v,vec2 halfWidth,vec2 footprint) {
    vec2 fw=clamp(footprint,.001,2.);
    vec2 d=clamp(v+.5*fw,-halfWidth,halfWidth)-clamp(v-.5*fw,-halfWidth,halfWidth);
    vec2 q=mix(d/fw,2.*halfWidth,smoothstep(vec2(.365),vec2(.981),fw));
    return q.x*q.y;
  }
  void cutStone(vec2 grid,vec2 extent,vec2 fw,float form,float family,float seed,float dim,
                inout vec3 wall,inout vec3 amber,inout float lamp) {
    vec2 cell=floor(grid);
    vec2 local=fract(grid)-.5;
    vec2 edge=min(grid,extent-grid);
    vec2 b=abs(local);
    float y=grid.y/extent.y;
    float x=grid.x/extent.x;
    float near=1.-smoothstep(.173,.41,max(fw.x,fw.y));
    float run=die(vec2(seed,cell.y));
    float riff=die(vec2(cell.x,seed));
    float room=die(cell+vec2(4.433*seed,31.652));
    float core=die(vec2(seed,1.371));
    float joint=die(floor(cell*vec2(.49,.98))+seed);
    float detail=clamp(.313+.778*family,.281,1.672);
    vec3 iron=vec3(.002,.004,.013);
    vec3 zinc=vec3(.009,.021,.051)*detail;
    vec3 brass=vec3(.059,.027,.014);
    float ledge=moulding(y,.001,.037,fw.y/extent.y);
    float returnEdge=1.-smoothstep(.001,.27,edge.x);
    float inner=smoothstep(.038,.158,edge.x);
    float band=moulding(b.x,.36,.421,fw.x);
    float ridge=moulding(b.x,.438,.474,fw.x);
    float base=moulding(b.y,.312,.402,fw.y);
    float frost=clamp(1.-returnEdge,.123,1.);
    float face=clamp(.77+.186*family,.69,1.168);
    vec3 midnight=vec3(.0038,.0067,.017)*detail;
    wall+=midnight*(.36+.47*smoothstep(0.,.631,y))*(.61+.39*frost);
    wall*=1.-.413*returnEdge;
    wall+=near*(ridge*zinc*.383-band*wall*.239);
    wall+=zinc*near*.237*ledge;
    if(form<11.5||form>18.5) {
      // Occupancy varies by salon, bay and floor. Tinted room pairs sit
      // between darker continuous fire stairs. The steel corners stay blank.
      bool rear=form>18.5;
      bool galley=form>11.16&&form<11.43;
      float dark=clamp(dim+(rear?.203:0.),.015,.737);
      float stair=step(.927,riff)*step(5.88,extent.x);
      float dwell=.648*room+.271*joint+.081*run;
      if(rear)dwell+=.16*smoothstep(.5,.906,joint)*step(.84,run);
      float strike=smoothstep(dark-.011,dark+.077,dwell);
      float outputLevel=mix(.329,1.194,.65*room+.35*joint)*mix(.681,1.261,run);
      float glow=outputLevel*strike*mix(1.,.229,stair);
      float casing=core>.7?.913:1.;
      float coarse=step(18.5,form);
      vec2 opening=vec2((.114+.037*riff)*casing,.144+.057*room+.014*run);
      opening.x*=mix(.872,.87,coarse);
      opening.y*=.924;
      opening.y+=.047*coarse;
      if(galley){
        opening=vec2(.148+.021*riff,.192+.031*run);
        glow=mix(.541+.29*room+.28*joint,glow,step(.18,dark)*.61);
      }
      float pane=aperture(local,opening,fw);
      float frame=aperture(local,opening+vec2(.058,.047),fw);
      float sill=aperture(local+vec2(0.,opening.y+.038),vec2(opening.x+.067,.027),fw);
      float crown=aperture(local-vec2(0.,opening.y+.058),vec2(opening.x+.069,.041),fw);
      wall=mix(wall*.981,iron*.297,frame*near);
      wall+=sill*near*(.49*zinc+.022*brass);
      wall*=1.-.547*crown*near;
      wall*=mix(.771,1.,frost);
      wall*=.793+.269*riff;
      wall+=base*zinc*.063*near;
      float ensemble=smoothstep(.31,1.18,max(fw.x,fw.y));
      glow=mix(glow,.64*(1.-dark),ensemble);
      float jamb=1.-.72*step(.57,core)*moulding(b.x,.0,.012,fw.x)*near;
      float blind=step(.84,room)*(1.-smoothstep(.118,.214,-local.y));
      lamp=pane*glow*face*(.81+.19*frost)*jamb*(1.-.427*blind);
      amber=mix(vec3(1.131,.558,.231),vec3(1.54,1.101,.781),.294+room*.584);
      amber=mix(amber,vec3(.81,.211,.086),step(.834,run)*.498+stair*.238);
    } else if(form<12.5){
      // Gold uplight grazes the narrow arrises of the copper lantern.
      float key=pow(clamp(1.-y,0.,1.),2.61);
      float breast=1.-smoothstep(.193,.493,b.x);
      float shadow=moulding(b.x,.31,.472,fw.x);
      float eye=pow(max(0.,1.-x),2.);
      float shoulder=1.-smoothstep(.368,.817,y+.313*pow(1.-clamp(2.*min(x,1.-x),0.,1.),2.));
      lamp=(.006+key*.936+eye*.111*shoulder)*(.534+.574*breast)*(.226+.774*inner)*face;
      lamp*=1.-.634*shadow*near;
      amber=mix(vec3(1.761,1.117,.491),vec3(.994,.17,.037),smoothstep(.103,.776,y));
      wall+=zinc*band*.277;
    } else if(form<13.5){
      float reveal=smoothstep(.21,.376,b.x);
      float top=moulding(y,.873,.922,fw.y/extent.y);
      float pier=moulding(x,.096,.193,fw.x/extent.x);
      wall+=zinc*(.109+.397*reveal+.17*top+.311*pier)*near;
      wall*=1.-.617*moulding(y,.945,1.,fw.y/extent.y)*near;
      wall*=.646+.251*inner;
    } else if(form<14.5){
      float section=moulding(y,.07,.14,fw.y/extent.y)+moulding(y,.769,.91,fw.y/extent.y);
      wall+=zinc*(.277+.657*section);
      wall*=.303+smoothstep(.23,.46,y);
      wall+=brass*near*.081*ridge;
    } else if(form<15.5){
      float paneWidth=extent.y<1.5?.143:extent.y>8.5?.117:.174;
      bool lancet=extent.y>1.5&&extent.y<4.5;
      float clearance=lancet?.276:extent.y>8.5?.266:.171;
      float yArc=lancet&&cell.y<extent.y-1.?local.y-.329:local.y-(lancet?.113:.047);
      float rw=length(vec2(local.x,max(0.,yArc)*1.113));
      float frame=max(.002,.441*max(fw.x,fw.y));
      float arc=1.-smoothstep(paneWidth-frame,paneWidth+frame,rw);
      float outer=1.-smoothstep(paneWidth+.027-frame,paneWidth+.05+frame,rw);
      float mullion=moulding(local.x,-.018,.018,fw.x);
      float transom=moulding(local.y,-.015,.005,fw.y)+moulding(local.y,.131,.146,fw.y);
      if(lancet) transom+=moulding(local.y,-.153,-.131,fw.y);
      else transom=moulding(local.y,-.013,.015,fw.y);
      float tiny=1.-smoothstep(.027,.16,max(fw.x,fw.y));
      float grill=1.-.974*tiny*clamp(max(transom,mullion),0.,1.);
      float glass=arc*moulding(local.y,-clearance,clearance,fw.y);
      float shoulder=outer*smoothstep(-.363,-.337,local.y);
      wall*=1.-.77*shoulder*near;
      wall+=.32*zinc*moulding(local.y,-.368,-.341,fw.y)*near;
      wall+=.186*zinc*moulding(local.y,-.472,-.462,fw.y)*near;
      wall+=zinc*near*.262*(1.-smoothstep(.161,.19,rw))*smoothstep(.15,.169,rw);
      float shade=mix(.039,1.,step(dim,.61*room+.187*joint+.203*run));
      if(extent.x>3.5&&extent.y<4.5)shade=max(shade,.847);
      shade*=.88+.244*joint+.129*run;
      vec2 opening=vec2(2.*paneWidth,2.*clearance);
      vec2 uv=local/opening+.5;
      float pivot=(.383+.086*room+.057*joint)*opening.y;
      float hue=die(cell+seed*.349);
      vec3 house=salon(uv,fw/opening,hue);
      vec3 peach=mix(vec3(1.021,.329,.111),vec3(1.194,.764,.354),room);
      amber=mix(peach,house,tiny);
      if(extent.y<1.5&&extent.x<4.5){
        amber*=mix(vec3(1.),vec3(.334,.038,.139),smoothstep(pivot-.256,.105+pivot*.297,local.y));
      }
      float warm=tiny*max(0.,.847-local.y*1.737);
      wall+=vec3(.014,.004,.003)*warm*shade*(shoulder+.39*base);
      lamp=glass*grill*shade*face;
    } else if(form<16.5){
      amber=vec3(1.427,.898,.419);
      lamp=.62+.51*y+.14*run;
    } else if(form<17.5){
      float f=1.-smoothstep(.203,.274,b.x);
      float g=aperture(local,vec2(.326,.447),fw);
      float flux=pow(clamp(1.-y,0.,1.),1.881);
      lamp=(g*(.47+.525*f)+.031)*(.089+.913*flux)*(.714+.339*run)*face*inner;
      lamp*=.819+.181*room;
      amber=mix(vec3(1.59,.963,.476),vec3(1.133,.241,.056),smoothstep(.23,.926,y));
      wall+=zinc*(.133+.618*ridge);
    }else{
      wall*=.496;
      float rail=moulding(x,.131,.183,fw.x/extent.x);
      float lip=moulding(y,.931,.978,fw.y/extent.y);
      wall+=zinc*(.167*inner+.458*rail+.199*lip)*near;
    }
  }
`
