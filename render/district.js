// Separate the print into stone, stained light and hanging street vapour.
// The latter falls away below each crown on the actual 3D geometry.
// Shape and depth are in metres, angles are measured from north.
// Hotel shadows and skyline remain together when crossing the west gangway.
// The direct rooftop and mirror passes can sample the same falloff by eye.
function sweep(t,lo,hi) {
  const f = Math.max(0,Math.min(1,(t-lo)/(hi-lo)))
  return f*f*(3-2*f)
}
// Keep the hotel doors and their projecting stair entirely within the
// terrace district. The handover starts over the open span to the east.
const threshold=14.5
export function panoramaReach({x,y,z}) {
  const side=x<0 ? sweep(-x,18.97,24) : sweep(x,threshold,21)
  return (1-side)*sweep(z,-25,-17)*(1-sweep(z,11,16))*(1-sweep(Math.abs(y-98),3,7))
}
export const panoramaSide = `(1.-max(smoothstep(${threshold},21.,eye.x),smoothstep(18.97,24.,-eye.x)))`
export const panoramaNorth = 'smoothstep(.491,.698,-q.y)'

export const DISTRICT = /* glsl */ `
  vec3 signalGlow(vec3 light,float area,float power,float distanceTo) {
    // Far shoreline beacons diffuse into the lip of the fog.
    float far=smoothstep(182.,384.,distanceTo);
    vec3 bank=mix(vec3(.047,.031,.078),vec3(.066,.053,.143),far);
    return bank+light*area*power*mix(.929,.712,far)*vec3(1.,.879,.813);
  }
  vec3 district(vec3 stone,vec3 paint,float form,float seed,vec2 uv,
                float pane,vec3 lamp,float d,float angle,float slope,
                float fall,float mist,vec3 pos) {
    float cap=float((form>1.5&&form<3.5)||form==8.||form==12.||form==16.||form==17.);
    float doors=float(form==4.||form==15.);
    float formal=float(form==10.||form==11.);
    float exposed=mix(.47,1.,smoothstep(.78,1.01,paint.x));
    // A cold northward view opens into a shallower violet wash around
    // the towers to the east and to the wine-red sky over the river.
    float axis=atan(pos.x,-pos.z);
    float rose=smoothstep(-.065,.228,axis);
    float wine=1.-smoothstep(-1.306,-.752,axis);
    // The hotel turns a wide corner. The summit of a distant northern
    // tower must emerge through the shallow mist, even on the approach.
    float highrise=smoothstep(94.,119.,pos.y+fall);
    float uptown=1.-smoothstep(.18,.94,abs(ward-1.));
    float joining=smoothstep(-.401,-.12,axis);
    float skylineWing=joining*max(highrise,uptown)*smoothstep(39.,95.,d);
    float coloured=smoothstep(.079,.234,axis);
    rose=max(rose,.964*skylineWing);
    float fog=max(.0,1.-rose-wine);
    float noise=mist-.5;
    float tooth=hash(vec2(seed,3.41));
    float gust=clock*.014;
    vec2 air=vec2(.45*axis+.25+slope*.13,slope);
    float draft=cloud(vec2(51.*air.x-gust,6.17*slope+gust+1.1*tooth));
    float wisp=cloud(vec2(5.67*axis+1.876*slope+gust*.33,15.81*slope-.87*axis+gust+.0083*d));
    float plume=clamp(.57*wisp+.43*draft+.66*noise,.0,1.);
    float folds=clamp(.48+.89*noise+.53*(wisp-.5),.0,1.);
    float near=smoothstep(24.,66.,d);
    float y=pos.y;
    float high=smoothstep(97.,163.,y);
    vec3 bank;
    float airWeight;
    float light;
    float damp=1.;
    float grit=.0;
    float filigree=1.;
    float roof=1.-smoothstep(.041,7.83,fall);
    // The low north spires interrupt a cool inversion layer. Mist breaks
    // up over the narrow crowns and recovers between the blocks.
    float northDistance=smoothstep(74.,249.,d);
    vec2 braid=vec2(.817*angle+.47*slope,.91*slope-.59*angle);
    float sail=cloud(braid*vec2(13.38,34.9)+vec2(.613,.71)*gust);
    float rolls=cloud(braid*vec2(29.16,83.41)+.317*sail-vec2(.62,.81)*gust);
    float cotton=.443*noise+.326*sail+.231*rolls-.279;
    float patchwork=clamp(.181+.483*sail+.203*rolls+.548*noise,.0,1.);
    float bay=smoothstep(83.5,89.,y+fall)*(1.-smoothstep(89.,96.,d));
    float shortRoofs=1.-smoothstep(83.5,88.,y+fall);
    // A shallow shelf of cold air leaves only the first setbacks visible
    // on the low roofs. Taller lanterns stand free above that layer.
    float groundFog=1.-smoothstep(68.,82.,y+4.4*cotton+2.3*(plume-.53));
    float curtain=fall+(plume-.5)*4.78+mix(.21,4.11,northDistance)+4.12*cotton;
    float northernFoot=smoothstep(8.73,17.71,curtain-1.33*bay+shortRoofs*(3.21+6.34*groundFog));
    float deck=smoothstep(8.,29.,95.-y+12.4*(plume-.61));
    float ridge=1.-smoothstep(.0,.027,abs(slope-.005));
    float breakers=smoothstep(217.,541.,d);
    float northHaze=clamp((.017+.47*northDistance+.24*breakers)
        +(.873+.764*cotton)*northernFoot+.041*deck+.418*cotton,.004,.996);
    float lake=1.-smoothstep(.035,.384,-slope);
    vec3 blue=mix(vec3(.118,.146,.223),vec3(.163,.209,.363),lake*.818+.18*folds);
    blue+=vec3(.043,.046,.061)*(patchwork-.49)+.166*cotton;
    blue+=vec3(.091,.032,.047)*breakers*(.211+.788*ridge);
    blue+=vec3(.1,.077,.117)*ridge*breakers;
    blue+=vec3(.012,.024,.047)*groundFog;
    blue*=1.-breakers*.35*smoothstep(.002,.016,slope);
    bank=blue;
    airWeight=northHaze;
    light=(1.-northernFoot*.994)*mix(.687,.698,northDistance)*mix(1.,.79,breakers);
    light*=mix(1.,.738,deck*(1.-roof))*(1.-.517*smoothstep(.243,.334,-slope));
    damp=mix(.732,1.14,northDistance);
    if(fog>.0) {
      // A fading amber horizon separates the clear top air from the roofs.
      // Farther down, only the narrow peaks at the edges of the fog survive.
      float driftLight=smoothstep(.123,.571,draft)*(.69+.49*wisp);
      float horizon=exp2(-80.*abs(slope+.009+.018*(wisp-.466)));
      bank+=fog*breakers*horizon*vec3(.169,.111,.069)*driftLight;
      float ribbon=exp2(-256.*abs(slope+.0045-.006*(rolls-.5)));
      bank+=fog*breakers*ribbon*vec3(.114,.071,.054)*(.623+.999*sail);
      float skyline=smoothstep(.002,.019,slope)*smoothstep(219.,416.,d);
      bank=mix(bank,vec3(.063,.085,.153),.844*skyline);
      float crest=cap*(1.-.777*northernFoot)*(.411+.589*northDistance);
      float brightSide=smoothstep(.891,1.362,paint.x);
      light*=1.+fog*(.138+.733*crest+.183*brightSide);
      float corniceLine=smoothstep(10.88,12.29,fall)*(1.-smoothstep(13.89,16.81,fall));
      light*=1.+.353*fog*bay*corniceLine;
      damp*=1.-fog*(.114*bay+.117*crest);
      light*=1.-.611*smoothstep(.161,.268,-slope)*smoothstep(113.,211.,d);
      airWeight*=1.-fog*.073*crest;
    }
    if(rose>.0) {
      // The deepest street lights the fog upward. It can be seen between
      // two blocks, never uniformly across the face of the nearer one.
      float back=smoothstep(143.,368.,d);
      float inner=smoothstep(59.,144.,d);
      float depth=smoothstep(91.,217.,d);
      float violet=1.-smoothstep(-.024,.225,slope);
      float well=smoothstep(43.,85.,min(fall,max(.0,161.-y))+6.63*(plume-.5));
      float down=smoothstep(.216,.576,-slope+.115*(wisp-.5));
      float heat=exp2(-111.*pow(abs(slope+.112+.114*(draft-.5)+.051*(wisp-.5)),2.));
      float scarlet=exp2(-196.*pow(abs(slope+.082+.118*(draft-.5)),2.));
      float finger=smoothstep(.009,.382,heat*(plume+.068));
      float floorHaze=smoothstep(.036,.388,-slope+.121*(folds-.5));
      float tail=smoothstep(25.,42.,fall+4.3*noise);
      float passage=near*(1.-inner);
      float hero=smoothstep(116.,132.,d)*(1.-smoothstep(157.,184.,d))*smoothstep(134.,155.,y+fall);
      float foreground=smoothstep(39.,61.,d)*(1.-smoothstep(81.,114.,d));
      float flank=1.-smoothstep(44.,62.,d);
      float submerged=foreground*(1.-flank)*coloured*smoothstep(.213,.463,-slope+.063*(folds-.5));
      float river=smoothstep(9.,36.,fall)*(1.-smoothstep(97.,129.,y))*(1.-down);
      float crossWind=dot(pos.xz,vec2(.948,.318))+.031*pos.y;
      float shaft=cloud(vec2(.188*crossWind+gust*.129,.0491*pos.y+gust));
      float column=cloud(vec2(.428*crossWind-.017*pos.y,.067*pos.y+.691*gust));
      float lightCut=smoothstep(.206,.781,.643*shaft+.242*column+.115*plume);
      float spill=hero*heat*river*(.083+.507*lightCut+.148*plume+.126*draft)*coloured;
      float backGlow=smoothstep(212.,431.,d)*(.59+.16*high+.49*plume);
      float formalFloor=smoothstep(117.,146.,d)*(1.-smoothstep(161.,191.,d));
      float backdrop=near*(1.-.929*hero);
      float behind=smoothstep(147.,255.,d);
      float distanceMix=.029+.342*back+.161*backdrop+.068*inner+.162*floorHaze;
      float away=clamp(distanceMix+(.41*plume-.214)*(.33+.64*back)+.27*well,.018,.893);
      // Keep the long taper in silhouette almost to the first bank of fog.
      away*=1.-.416*formalFloor*(1.-well)*hero;
      float ember=.317*heat+.296*finger+.561*heat*folds;
      ember*=.577+.832*lightCut;
      ember*=clamp(.986*behind+.954*well*depth+.162*backdrop,.0,1.)*(1.-down);
      ember+=.053*floorHaze*passage;
      ember*=.061+.939*coloured;
      // Light rises from the inner alleys. The adjacent faces retain
      // their blue-black returns, even while a distant lane lights up.
      float canyon=coloured*smoothstep(104.,183.,d)*(1.-.917*hero)*(1.-.873*foreground);
      float shaftTop=.014+.059*shaft+.016*column;
      float split=(1.-smoothstep(shaftTop-.093,shaftTop+.038,slope))*
                  (1.-smoothstep(.177,.383,-slope));
      float sweep=clamp(.23+.819*lightCut+.341*plume-.217*column,.09,1.);
      float uprush=canyon*split*sweep*(.41+.59*smoothstep(3.,24.,fall));
      float veil=clamp(.417+.76*back+.317*down,.0,1.);
      vec3 violetBank=mix(vec3(.123,.144,.245),vec3(.182,.199,.361),veil);
      violetBank+=vec3(.068,.051,.087)*(folds-.4)+vec3(.013,.031,.064)*high;
      violetBank+=vec3(.071,.054,.083)*backGlow;
      violetBank+=vec3(.041,.011,.022)*violet;
      violetBank=mix(violetBank,violetBank*vec3(.69,.919,.944),.871*(1.-coloured));
      violetBank+=vec3(.468,.008,.032)*ember;
      violetBank+=vec3(.266,.013,.056)*spill;
      violetBank+=vec3(.286,.012,.077)*uprush;
      violetBank+=vec3(.106,.029,.061)*foreground*floorHaze*river;
      violetBank+=vec3(.096,.003,.024)*scarlet*behind*plume*coloured;
      violetBank=mix(violetBank,vec3(.138,.184,.307)+vec3(.078,.027,.067)*folds,down*.837);
      away*=1.-.43*hero*(1.-well);
      away*=.41+.59*near;
      away=max(away,down*(.76+.15*plume));
      away=max(away,tail*(.552+.18*folds)*passage);
      away=mix(away,.951,clamp(.694*ember+.396*down,.0,1.));
      away=mix(away,.934,clamp(.891*spill+.803*foreground*floorHaze*river,.0,1.));
      away=mix(away,.869,.382*uprush);
      away*=1.-.67*flank*(1.-down);
      away=mix(away,.953,.816*submerged);
      float glazing=smoothstep(163.,261.,d)*(1.-smoothstep(409.,718.,d))*smoothstep(103.,174.,y);
      away*=1.-.229*glazing;
      away*=1.-.129*skylineWing*(1.-coloured);
      away+=.226*skylineWing*(1.-coloured)*smoothstep(.039,.128,-slope+.041*noise);
      away+=.213*smoothstep(56.,132.,d)*floorHaze*(1.-coloured);
      away+=.087*glazing*(1.-cap)*(.83+.17*roof);
      // Lower the peak of a very distant pocket of rose fog where only
      // the molten lower sky is framed between adjacent parapets.
      float flush=max(0.,violetBank.r-.501);
      violetBank.r-=flush*flush/(.176+flush);
      bank=mix(bank,violetBank,rose);
      airWeight=mix(airWeight,clamp(away,.012,.998),rose);
      float outLight=mix(.957,.269,back)*mix(1.117,.897,well);
      outLight*=.843+.234*tooth;
      outLight*=mix(1.,1.113,down);
      outLight*=mix(1.,.733,formal);
      // Gold tips remain sparse behind the near shadow. The tall front
      // windows survive as bright flecks in the rose light around a pier.
      float halfWay=1.-smoothstep(116.,148.,y);
      float pier=hero*(1.-cap*.73);
      outLight*=1.+(.478+.426*well)*hero;
      outLight*=1.+pier*(.216+.449*halfWay);
      outLight*=1.+.294*hero*cap;
      outLight*=1.+foreground*(.031+.073*lightCut);
      outLight*=1.+.102*spill;
      outLight*=1.-.921*submerged;
      outLight*=1.+(.273+1.835*cap)*backGlow;
      outLight*=1.+glazing*(.107+.63*cap);
      outLight*=1.+(-.159+.481*cap)*skylineWing*(1.-coloured);
      outLight*=1.+(.395+.262*cap)*foreground;
      outLight*=1.-.194*backdrop*(1.-cap)*(1.-down);
      outLight*=1.-.46*cap*near;
      outLight=mix(outLight,form==15.?(.912+.233*tooth):(.487+.384*tooth),doors);
      outLight*=1.-.58*flank*smoothstep(.224,.512,-slope);
      outLight*=1.-.19*flank*(1.-smoothstep(.167,.338,-slope));
      outLight*=1.-.46*smoothstep(.14,.49,-slope)*smoothstep(116.,144.,d);
      light=mix(light,outLight,rose);
      damp=mix(damp,(.641+.41*near)+.109*hero+.067*foreground-.064*flank,rose);
      grit=rose*((.509+.431*lightCut)*hero+.304*foreground);
      filigree*=1.-.19*hero*(1.-cap);
    }
    if(wine>.0) {
      float distanceMix=smoothstep(107.,551.,d);
      float bottom=smoothstep(-.062,.109,-slope+.048*(plume-.44));
      float sink=smoothstep(15.,53.,fall+noise*13.);
      vec3 sunset=mix(vec3(.19,.213,.359),vec3(.291,.224,.401),bottom);
      sunset+=vec3(.213,.033,.033)*distanceMix*(1.-bottom);
      sunset+=vec3(.049,.027,.071)*(plume-.208)+vec3(.041,.017,.024)*bottom;
      float bankOpacity=clamp(.518+.343*distanceMix+.261*bottom+.131*sink+.31*noise,.32,.973);
      bank=mix(bank,sunset,wine);
      airWeight=mix(airWeight,bankOpacity,wine);
      light=mix(light,.523*mix(1.,.694,distanceMix),wine);
      damp=mix(damp,1.06,wine);
    }
    // A chamfer catches the blue edge on only one face. Thin pen marks
    // break up across the rendered masonry rather than across the screen.
    float s=(paint.x-1.)*.49;
    float wedge=1.-smoothstep(.029,.041,uv.x);
    float cornice=1.-smoothstep(.016,.083,uv.y);
    float shade=clamp(1.+s+.204*noise+.147*(tooth-.5),.51,1.6);
    vec3 paper=mix(vec3(.053,.076,.135),vec3(.074,.093,.149),formal);
    vec3 base=sqrt(max(vec3(0.),stone));
    base=mix(paper,base,.457)*shade*damp;
    base+=vec3(.021,.029,.068)*(wedge*.55+cornice*.31)*exposed;
    base+=vec3(.012,.024,.052)*high*formal;
    vec3 body=mix(base,max(vec3(.01),bank),airWeight);
    body+=vec3(.034,.028,.026)*grit*(1.-airWeight);
    body*=1.+.049*noise;
    // Keep a tiny hot core in the amber panes. Atmospheric attenuation
    // gives glowing pinholes in the distance, not a brown wall of light.
    float torch=(1.-airWeight);
    float gain=torch*torch;
    gain=mix(gain,sqrt(max(.0,torch)),cap*.736);
    // Light at the foot is almost veiled. The brightest last rooms still
    // survive as isolated marks in the deepest portion of the avenue.
    float aperture=smoothstep(.201,.924,pane*max(.0,paint.z));
    float printThrough=rose*(1.-smoothstep(153.,232.,d));
    float haloPass=.53*sqrt(max(.0,torch))+.137*smoothstep(.53,.771,pane);
    gain=max(gain,haloPass*printThrough*aperture);
    gain*=1.-.134*fog;
    float crystal=smoothstep(207.,353.,d)*rose;
    gain=max(gain,crystal*(.133+.193*cap)*(.46+.63*roof)*mix(1.,.371,deck));
    // The western lamps are separated by dark floor plates. Let a few
    // tiny bright rooms remain legible through the ash of the last light.
    float transom=wine*smoothstep(121.,159.,d)*(1.-smoothstep(284.,463.,d));
    float brightPane=smoothstep(.044,.403,pane*max(.0,paint.z));
    gain=max(gain,transom*brightPane*(.221+.117*roof+.163*cap));
    float outputPower=max(.0,light*pane*paint.z)*gain;
    vec3 color=mix(lamp,vec3(1.176,.765,.537),formal*.41);
    color*=mix(vec3(1.,1.076,.949),vec3(.993,.636,.494),doors);
    color=mix(color,vec3(1.004,.575,.347),.391*high*rose);
    color*=1.-vec3(.063,.108,.182)*fog;
    if(form==15.)color=lamp*mix(vec3(.947,.81,.796),vec3(1.),near);
    color*=1.+vec3(.163,.046,.007)*fog*(1.-breakers);
    // The lamp is amber, even in the rooms closest to the spectator.
    // Let only the lower lip of an illuminated crown approach ivory.
    float copper=rose*(1.-doors*.83)*(1.-cap*.537);
    color*=mix(vec3(1.),vec3(.965,.88,.848),copper);
    color*=mix(vec3(1.),vec3(1.,.856,.735),cap*rose);
    color*=mix(vec3(1.),vec3(1.,.954,.903),rose*smoothstep(.016,.31,-slope));
    vec3 marked=max(body,vec3(.004));
    return marked*marked+outputPower*color*filigree;
  }
`
