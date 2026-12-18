import * as THREE from 'three'
import { polishedFloor } from './polish.js'

const level=96.006
const fragmentShader=/* glsl */`
  uniform sampler2D danceShadow;
  uniform sampler2D sheet;
  uniform sampler2D grain;
  uniform float wet;
  varying vec3 world;
  varying vec4 image;
  float stroke(float distance,float w){
    float a=.49*max(.0001,fwidth(distance));
    return (1.-smoothstep(max(0.,w-a),w+a,abs(distance)))*min(1.,w/a);
  }
  float triple(float d) {
    return max(stroke(d,.012),stroke(abs(d)-.122,.0065));
  }
  float contact(vec2 p) {
    float north=world.z+57.49;
    float south=-world.z-37.72;
    float inside=1.-smoothstep(53.41,54.,world.x);
    float alcove=min(north,south+4.*(1.-inside));
    float feet=length((world.xz-vec2(58.34,-48.))/vec2(1.54,4.41));
    float stage=(1.-smoothstep(.97,1.31,feet))*.78;
    float edge=(1.-smoothstep(-.11,.53,min(alcove,min(world.x-37.89,58.11-world.x))))*.62;
    vec2 d=vec2(abs(p.x)-2.091,p.y-2.411);
    float table=1.-smoothstep(.363,.643,length(d));
    float seating=min(length(d+vec2(.354,.059)),min(length(d+vec2(.073,.494)),length(d+vec2(.066,-.462))));
    float chairs=(1.-smoothstep(.098,.479,seating))*.69;
    float palm=1.-smoothstep(.261,.769,length(vec2(abs(p.x)-7.873,p.y+7.023)));
    return max(max(chairs,table*.83),max(max(stage,edge),palm*.8));
  }
  float border(vec2 pos) {
    vec2 p=abs(pos);
    float x=p.x,y=p.y;
    float inset=x-1.512+.121*max(0.,pos.y-.43)-.026*max(0.,-pos.y-.51);
    float lobe=abs(x-1.539)+.549*abs(pos.y-.03);
    float outside=triple(max(x-5.713,y-6.516));
    float halo=stroke(max(x-5.431,y-6.227),.019);
    float medallion=max(triple(max(inset,y-4.669)),stroke(max(inset+.215,y-4.441),.009));
    float crossband=triple(max(y-.169,max(x-5.71,1.886-x)));
    float facets=max(stroke(lobe-.293,.012),stroke(lobe-.161,.007));
    float corner=stroke(abs(abs(x-4.915)+abs(y-5.731)-.833),.010);
    float edge=max(stroke(max(x-8.071,y-10.084),.02),stroke(max(x-8.006,y-10.019),.015));
    return max(max(max(outside,halo),max(crossband,corner)),max(edge,max(facets,medallion*smoothstep(.273,.309,lobe))));
  }
  void main(){
    vec2 p=vec2(-world.z-48.,world.x-46.);
    vec4 base=texture2D(grain,p*vec2(.012,.037));
    vec2 wave=texture2D(grain,p*vec2(.066,.153)+base.xy*.011).xy-.5;
    vec2 fine=texture2D(grain,p*vec2(.083,.86)+base.yy*.025).zw-.5;
    vec2 rough=(base.xz-.5)*.45+wave*.83+fine*.52;
    vec3 paint=vec3(.0033,.0036,.0075)*(.73+.47*base.w+.36*fine.x);
    vec2 q=abs(p);
    float light=exp(-2.2*length(vec2(q.x-2.091,p.y-2.411)));
    float amber=exp(-2.3*length(vec2(q.x-6.51,p.y+7.5)));
    vec3 gilt=vec3(.155,.071,.033)*(.46+.46*base.y+.43*wave.x+.39*fine.y);
    // Ebonised French parquet. A row of four horizontal cells ends against
    // the long edge of a vertical stave. Orient the grain with each cut.
    vec2 wood=mat2(.707107,.707107,-.707107,.707107)*p/.151;
    vec2 tile=floor(wood);
    float row=floor((tile.x+tile.y)*.125);
    bool across=tile.x+tile.y-row*8.<4.;
    float plank=across?tile.y:tile.x;
    vec2 stave=across?wood:wood.yx;
    stave.x+=plank-row*8.-(across?0.:4.);
    stave.y-=plank;
    float salt=fract(52.982*fract(dot(vec3(row,plank,float(across)),vec3(.06711056,.00583715,.378))));
    float footprint=max(length(dFdx(wood)),length(dFdy(wood)));
    float detail=1.-smoothstep(.18,1.25,footprint);
    float joint=min(min(stave.x,4.-stave.x),min(stave.y,1.-stave.y));
    float bevel=1.-smoothstep(.001,.019+footprint*.45,joint);
    vec2 fiber=texture2D(grain,stave*vec2(.053,.72)+salt,log2(1.+footprint)).rg;
    float plankTone=1.+detail*(.56*(salt-.5)+.64*(fiber.x-.5)-.61*bevel);
    float timber=1.-smoothstep(-.036,.036,max(q.x-5.703,q.y-6.512));
    paint+=vec3(.033,.011,.005)*timber*plankTone;
    rough+=timber*detail*(fiber-.5)*.43;
    float line=border(p);
    if(wet>.001) {
      vec2 uv=.5+.5*image.xy/max(.0001,image.w);
      float grazing=1.-smoothstep(.025,.69,normalize(cameraPosition-world).y);
      float spread=1.-.287*smoothstep(.923,2.12,cameraPosition.y-world.y);
      vec2 width=vec2(.013,.021)*(.36+.64*grazing)*spread;
      vec2 center=uv+rough*width;
      vec2 blur=width*(.116+.212*base.y);
      vec3 bright=texture2D(sheet,center).rgb*.43;
      bright+=texture2D(sheet,center+blur).rgb*.19;
      bright+=texture2D(sheet,center-blur).rgb*.19;
      bright+=texture2D(sheet,center+blur*vec2(-.54,2.78)).rgb*.095;
      bright+=texture2D(sheet,center-blur*vec2(-.54,2.78)).rgb*.095;
      vec2 inFrame=min(uv,1.-uv);
      float edge=smoothstep(.0,.021,min(inFrame.x,inFrame.y));
      float reflectance=.142+.224*grazing;
      float separation=smoothstep(.035,.416,dot(bright,vec3(.411,.485,.104)));
      paint+=wet*edge*bright*vec3(.88,.91,1.)*(reflectance-.106*separation)
              *(.93+.21*wave.y+.23*fine.x+.18*rough.y);
    }
    float shade=texture2D(danceShadow,(world.xz-vec2(47.,-48.))/10.+.5).r;
    paint+=vec3(.061,.024,.007)*(light+amber)*(.65+.77*base.x);
    // Fine calcite veins in the black stone catch a trace of the western
    // window. They are fixed to the slabs as the eye crosses the room.
    float seam=sin(4.3*p.x+2.41*p.y+base.y*2.+wave.x*.37);
    float mineral=1.-smoothstep(.0,.067+fwidth(seam),abs(seam));
    paint+=vec3(.0039,.0031,.0055)*mineral*base.z*(.6+smoothstep(-4.7,2.5,p.y));
    paint=mix(paint,gilt+.29*paint,line*.95);
    paint*=1.-contact(p);
    paint*=1.-vec3(.78,.83,.61)*shade;
    gl_FragColor=vec4(paint,1.);
  }
`

export function parquet(ctx,room) {
  polishedFloor(ctx,{
    name:'The ballroom • black shellac and brass',
    width:896,height:448,far:285,level,fragmentShader,minimum:8,
    corners:[[37.62,level,-36.71],[58.65,level,-36.71],[58.65,level,-58.54],[37.62,level,-58.54]],
    extras:{danceShadow:ctx.ink.danceShadow || {value:null}},
    select(scene,allowed){
      allowed.add(room)
      for(const name of ['Midnight • veil','Nocturne • cavalier','Nocturne • carmine','Nocturne • hero',
        'Revue • partner','Revue • dancer','Revue • sax','Revue • horn']){
        const o=scene.getObjectByName(name)
        if(o)allowed.add(o)
      }
    },
    weight(eye) {
      if(eye.x<35||eye.x>61||eye.y<96.041||eye.y>104.66||eye.z< -61||eye.z> -29.9)return 0
      return THREE.MathUtils.smoothstep(-eye.z,29.9,36.5)
    }
  })
}
