/* KUNHAI 3D 場景 / the surface shader: light, water, ground, leaves, glass, metal and car paint for the pages that scene.js changes.
   Loaded before scene.js. Material numbers are the page's own, plus 18 car, 19 lawn blades, 20 the soft shade under a car. */
window.khSurface = (f => {const s = f.toString(); return s.slice(s.indexOf('/*') + 2, s.lastIndexOf('*/')).trim() + '\n';})(() => {/*
#version 300 es
precision highp float;
precision highp sampler2DShadow;
precision highp int;
uniform highp sampler2D siteMap;
in vec3 satinNormal;
in vec3 pos, albedo;
in vec3 khCar;          // cars: distance to a window or lamp edge, paint, colour code. Lawn blades: height. Trees: middle of the crown
uniform mat3 sunlight;
#define sunPos (sunlight*(pos-vec3(0.,0.,4.)))
uniform vec3 eye, sun;
uniform sampler2DShadow shadowMap;
uniform int material;
uniform float seconds;
uniform vec4 khPhase;
out vec4 fragColor;
float hash(vec2 p){
  vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
}
float noise(vec2 p){
  vec2 f=fract(p), cell=floor(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(cell),hash(cell+vec2(1.,0.)),f.x),
             mix(hash(cell+vec2(0.,1.)),hash(cell+1.),f.x),f.y);
}
// value noise and its slope
vec3 slope(vec2 p){
  vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f),du=6.*f*(1.-f);
  float a=hash(i),b=hash(i+vec2(1.,0.)),c=hash(i+vec2(0.,1.)),d=hash(i+1.);
  return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));
}
float lightAt(vec3 p, float ndl){
  vec3 q=p*.5+.5;
  if(any(greaterThan(abs(p),vec3(.995))))return 1.;
  q.z-=.00016+.00035*(1.-ndl);
  // Soft edge: depth comparisons on a disc that turns from pixel to pixel.
  float turn=6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  vec2 o=vec2(cos(turn),sin(turn))/vec2(textureSize(shadowMap,0));
  vec2 w=vec2(-o.y,o.x);
  float lit=texture(shadowMap,q+vec3(o*.55,0.))+texture(shadowMap,q-vec3(o*.55,0.))+
            texture(shadowMap,q+vec3(w*1.15,0.))+texture(shadowMap,q-vec3(w*1.15,0.));
#if HIGH
  if(lit<.01||lit>3.99)return lit*.25;   // fully in the sun or in the shade: no edge to soften
  vec2 e=(o+w)*1.25,g=(o-w)*1.25;
  lit+=texture(shadowMap,q+vec3(e,0.))+texture(shadowMap,q-vec3(e,0.))+
       texture(shadowMap,q+vec3(g,0.))+texture(shadowMap,q-vec3(g,0.));
  return lit*.125;
#else
  return lit*.25;
#endif
}
// Projection of the actual opaque model. RG = surface tint, B = canopy height,
// A = water coverage. Prefiltered footprints soften proximity to the shoreline.
vec4 mapAt(vec2 p,float level){
  if(any(greaterThan(abs(p),vec2(191.))))return vec4(0.);
  return textureLod(siteMap,p/384.+.5,level);
}

// khPhase = warm light, blue hour, night, fixtures. Intensities are scene-linear.
vec3 khMix(vec3 day,vec3 gold,vec3 blue,vec3 night){
  return mix(mix(mix(day,gold,khPhase.x),blue,khPhase.y),night,khPhase.z);
}
float khSolar(){
  return smoothstep(-.017,.029,sun.z)*(1.-khPhase.y);
}
vec3 khSkyline(vec3 direction){
  vec2 horizontal=direction.xy/max(.0001,length(direction.xy));
  float toward=clamp(dot(horizontal,vec2(.68,.733)),0.,1.);
  vec3 gold=mix(vec3(.57,.38,.30),vec3(1.74,.693,.209),pow(toward,3.));
  vec3 blue=mix(vec3(.069,.130,.262),vec3(.345,.178,.133),pow(toward,7.));
  vec3 night=mix(vec3(.033,.069,.157),vec3(.119,.080,.063),pow(toward,6.));
  return khMix(vec3(1.20,1.37,1.46),gold,blue,night);
}
vec3 skyRadiance(vec3 d){
  float altitude=max(d.z,0.);
  float horizon=exp(-(4.15+1.6*khPhase.x)*altitude);
  float alignment=clamp(dot(sun,d),0.,1.);
  vec3 zenith=khMix(vec3(.205,.419,.741),vec3(.080,.153,.284),
                    vec3(.012,.036,.106),vec3(.0014,.004,.014));
  vec3 sky=mix(zenith,khSkyline(d),horizon);
  vec2 p=d.xy/(altitude+.135)*vec2(2.8,4.4)+vec2(-.0011,.00036)*seconds;
  float puff=.56*noise(p)+.29*noise(mat2(1.6,-1.35,1.35,1.6)*p+18.)+.15*noise(4.6*p);
  float cover=smoothstep(.46,.77,puff)*smoothstep(.027,.33,altitude);
  vec3 cloud=khMix(vec3(1.58,1.65,1.67),mix(vec3(.27,.158,.148),
                 vec3(1.19,.438,.117),pow(alignment,5.)),vec3(.043,.065,.133),
                 vec3(.005,.010,.026));
  sky=mix(sky,cloud*(.79+.21*puff),.85*cover);
  vec3 aureole=mix(vec3(1.,.81,.54),vec3(1.49,.526,.112),khPhase.x);
  sky+=aureole*khSolar()*(.19*pow(alignment,7.)+.49*pow(alignment,65.)+
                           khPhase.x*.88*pow(alignment,660.))*(1.-.57*cover);
  vec3 ground=khMix(vec3(.082,.13,.095),vec3(.065,.059,.043),
                     vec3(.012,.023,.034),vec3(.004,.008,.016));
  return mix(ground,sky,smoothstep(-.19,-.025,d.z));
}
vec3 tone(vec3 radiance){
  // Film-like curve: deeper shade, highlights that roll off instead of clipping. Milder after dark.
  vec3 c=max(radiance,vec3(0.));
  vec3 soft=c/(1.+.296*c);
  vec3 f=c*.80;
  f=(f*(2.51*f+.06))/(f*(2.43*f+.59)+.14);
  c=mix(f,soft,.25+.75*max(khPhase.y,khPhase.z));
  float grey=dot(c,vec3(.2126,.7152,.0722));
  c=max(mix(vec3(grey),c,1.02),vec3(0.));
  return pow(c,vec3(.454545))+(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)/255.;
}

// Sky as seen directly: taller clouds, lit on the sun's side.
float puffs(vec2 p){
  mat2 m=mat2(1.6,-1.2,1.2,1.6);
  float f=.50*noise(p);p=m*p+7.1;f+=.25*noise(p);p=m*p+3.7;f+=.125*noise(p);
#if HIGH
  p=m*p+5.3;f+=.0625*noise(p);p=m*p+1.9;f+=.0312*noise(p);return f/.9687;
#else
  return f/.875;
#endif
}
vec3 skyView(vec3 d){
  if(d.z<-.02)return skyRadiance(d);
  float altitude=max(d.z,0.);
  float horizon=exp(-(4.15+1.6*khPhase.x)*altitude);
  float alignment=clamp(dot(sun,d),0.,1.);
  vec3 zenith=khMix(vec3(.130,.305,.640),vec3(.080,.153,.284),
                    vec3(.012,.036,.106),vec3(.0014,.004,.014));
  vec3 sky=mix(zenith,khSkyline(d)*mix(vec3(.90,.95,1.),vec3(1.),khPhase.x+khPhase.y),horizon);
  vec2 p=d.xy/(altitude+.16)*vec2(1.25,1.55)+vec2(-.0011,.00036)*seconds+vec2(3.1,8.4);
  p+=.55*vec2(noise(p*.8),noise(p*.8+9.2));
  float body=puffs(p);
  float cover=smoothstep(.47,.66,body)*smoothstep(.02,.20,altitude);
  if(cover>.004){
    float thick=smoothstep(.5,.85,body);
    vec2 toSun=normalize(sun.xy+.0001)*.20;
#if HIGH
    float lit=clamp(.62+2.3*(body-puffs(p+toSun)),0.,1.);
#else
    float lit=clamp(.62+1.7*(noise(p*1.7)-noise(p*1.7+toSun*1.7)),0.,1.);
#endif
    vec3 shade=khMix(vec3(.62,.71,.83),vec3(.30,.19,.20),vec3(.035,.055,.115),vec3(.005,.010,.026));
    vec3 bright=khMix(vec3(1.78,1.74,1.66),mix(vec3(.55,.28,.22),vec3(1.5,.58,.17),pow(alignment,3.)),vec3(.06,.085,.16),vec3(.007,.013,.032));
    vec3 cloud=mix(shade,bright,lit)*(1.-.22*thick);
    sky=mix(sky,cloud,.93*cover);
  }
  vec3 aureole=mix(vec3(1.,.81,.54),vec3(1.49,.526,.112),khPhase.x);
  sky+=aureole*khSolar()*(.17*pow(alignment,7.)+.49*pow(alignment,65.)+khPhase.x*.88*pow(alignment,660.))*(1.-.62*cover);
  return sky;
}
// What glass, paint and metal mirror: sky above, a far line of trees, then the ground.
vec3 around(vec3 r){
  vec3 sky=skyRadiance(normalize(vec3(r.xy,max(r.z,.015))));
  vec2 h=r.xy/max(length(r.xy),.001);
  float far=fwidth(r.x)+fwidth(r.y);   // where the picture is squeezed by a curve, the line of trees turns into a soft band
  float top=.045+.085*mix(noise(h*9.+5.),.5,smoothstep(.03,.14,far))+.04*mix(noise(h*31.),.5,smoothstep(.01,.045,far));
  vec3 light=khMix(vec3(1.),vec3(.95,.55,.33),vec3(.12,.17,.30),vec3(.03,.05,.10));
  vec3 low=mix(vec3(.15,.155,.145),vec3(.030,.052,.024),smoothstep(-.10,-.005,r.z))*light;
  return mix(low,sky,smoothstep(top-.02-far,top+.02+far,r.z));
}

const vec3 khAmber=vec3(1.,.472,.162);
float khBox(vec2 p,vec2 center,vec2 radius,float feather){
  vec2 q=abs(p-center)-radius;
  return 1.-smoothstep(0.,feather,max(q.x,q.y));
}
float khRestaurant(vec2 p){
  return khBox(p,vec2(81.5,81.),vec2(48.5,20.),.65);
}
float khFinZone(vec2 p){
  return khBox(p,vec2(142.,83.5),vec2(7.,12.5),.38);
}
float khStrip(float d,float aa){
  float f=max(.018,aa);
  return (1.-smoothstep(.012,.046+f,abs(d)))*min(1.,.086/f);
}
// Store a path flag in reserved red values of the existing top-down atlas.
// A filtered cross-section locates the edges of existing path meshes only.
float khPaved(vec2 p){
  return smoothstep(.805,.969,mapAt(p,0.).r);
}
float khGuides(vec2 p,float widthM){
  float east=khPaved(p+vec2(.52,0.));
  float west=khPaved(p-vec2(.52,0.));
  float north=khPaved(p+vec2(0.,.52));
  float south=khPaved(p-vec2(0.,.52));
  float side=abs(east-west),endcap=abs(north-south);
  float edge=clamp(max(side,endcap),0.,1.);
  float s=mix(p.x,p.y,smoothstep(-.22,.22,side-endcap));
  float d=abs(mod(s+3.16,6.32)-3.16);
  float node=khStrip(d,max(.072,widthM));
  return edge*(node*.86+.138*exp(-2.47*d*d)+.011);
}
// Window bays and ceiling bounce, projected only onto existing glazing.
float khDining(vec3 p){
  float bay=floor((p.x-35.)/4.27);
  float glow=.65+.35*hash(vec2(bay,2.));
  float low=1.-smoothstep(3.3,5.9,abs(p.z-5.));
  float high=1.-smoothstep(1.25,2.85,abs(p.z-8.3));
  float pendant=1.-smoothstep(.11,1.72,abs(mod(p.x-35.,4.27)-2.135));
  return glow*(.19+.43*low+.24*high+.35*pendant*exp(-.84*abs(p.z-5.72)));
}
// Reflect the model's two nearest lit zones in broken, view-dependent streaks.
vec3 khWaterLight(vec3 p,vec3 ray,float widthM){
  if(ray.x<.025)return vec3(0.);
  vec3 reflected=vec3(0.);
  float t=(34.4-p.x)/ray.x;
  if(t>.0&&t<135.){
    vec3 hit=p+t*ray;
    float span=1.-smoothstep(12.,16.,abs(hit.y-84.));
    float lit=1.-smoothstep(3.5,6.5,abs(hit.z-5.5));
    float bays=.56+.44*noise(vec2(hit.y*.56,hit.z*.16));
    reflected+=khAmber*span*lit*bays*.92*exp(-.009*t);
  }
  float r=(142.-p.x)/ray.x;
  float crossing=(clamp(p.x+1.,34.4,129.)-p.x)/ray.x;
  vec3 sight=p+crossing*ray;
  bool blocked=crossing>0.&&sight.z<17.&&abs(sight.y-81.)<19.;
  if(!blocked&&r>0.&&r<125.){
    vec3 hit=p+r*ray;
    float y=abs(hit.y-83.5);
    float h=1.-smoothstep(1.1,3.9,abs(hit.z-(3.8+.86*y)));
    reflected+=vec3(.76,.58,.355)*h*(1.-smoothstep(9.3,12.6,y))*.63;
  }
  float glint=noise(p.xy*vec2(4.2,1.12)+vec2(seconds*.53,0.));
  return reflected*mix(.21+1.39*glint,.91,smoothstep(.17,.65,widthM));
}

// Low-cost height-field reflection. Resolve only nearby silhouettes, then
// fade into the sky where no surveyed 3D surroundings are available.
vec3 pondReflection(vec3 ray,vec3 sky,float footprint){
  float horizon=1.-smoothstep(.76,.99,ray.z);
  if(horizon<.01)return sky;
  float stepM=.40+.34*noise(pos.xy*1.3);
  for(int i=0;i<(HIGH==1?20:14);i++){
    vec3 samplePos=pos+stepM*ray;
    vec4 top=mapAt(samplePos.xy,clamp(footprint*.6,0.,1.5));
    float h=top.b*32.;
    float hit=smoothstep(.32,1.52,h-samplePos.z)*(1.-top.a);
    if(hit>.03){
      vec3 reflected=vec3(top.r>.805?top.g:top.r/.77,top.g,top.g*mix(.66,.97,smoothstep(.52,.82,top.g)));
      reflected=pow(reflected,vec3(2.2))*.73+vec3(.032,.05,.048);
      reflected*=khMix(vec3(1.),vec3(.68,.45,.29),
                        vec3(.17,.24,.39),vec3(.041,.072,.153));
      return mix(sky,reflected,hit*horizon*(1.-smoothstep(68.,115.,stepM)));
    }
    stepM=HIGH==1?stepM*1.31+.16:stepM*1.49+.19;
  }
  return sky;
}

// KH_CONTEXT_SITE. All vertices in the same local metres as the Blender site.
const vec2 khFieldAxis=vec2(0.999201490,-0.039954749);
// Long plots, broken rows and low earthen bunds. No lane or road geometry.
void khFarm(vec2 p,float pixel,inout vec3 pigment,inout float glossiness,
            inout float shininess){
  vec2 axis=khFieldAxis;
  vec2 q=vec2(dot(p,axis),dot(p,vec2(-axis.y,axis.x)));
  float tier=floor(q.y/36.8);
  float shift=hash(vec2(tier,13.7));
  float lengthM=57.+32.*hash(vec2(3.71,tier));
  vec2 sizeM=vec2(lengthM,36.8);
  vec2 block=vec2(q.x+shift*59.,q.y)/sizeM;
  vec2 serial=floor(block);
  vec2 uv=fract(block);
  float split=.33+.26*hash(serial+vec2(43.3,29.7));
  float two=step(.43,hash(serial+9.7));
  vec2 lot=vec2(serial.x,serial.y*2.+two*step(split,uv.y));
  float season=hash(lot+vec2(31.,7.));
  float till=hash(lot+vec2(6.73,27.));
  float moisture=noise(.037*q+lot*.47);
  float flecks=noise(q*.53)*.37+noise(q*.15)*.63;
  vec3 crop=mix(vec3(.051,.097,.043),vec3(.157,.206,.076),season);
  crop=mix(crop,vec3(.227,.156,.079),smoothstep(.66,.91,till)*.81);
  float paddy=1.-smoothstep(.069,.152,till);
  crop=mix(crop,vec3(.063,.132,.121),paddy*.72);
  float rows=mix(q.x,q.y,step(.33,season));
  float rowlight=cos(rows*7.22+till*12.)*(1.-smoothstep(.09,.52,pixel));
  float broad=sin(.76*rows+season*29.)*(1.-smoothstep(.9,3.7,pixel));
  crop*=.71+.32*moisture+.28*flecks+.045*broad+.074*rowlight;
  vec2 edgeM=min(uv,1.-uv)*sizeM;
  float bund=min(edgeM.x,edgeM.y);
  if(two>.5)bund=min(bund,abs(uv.y-split)*sizeM.y);
  float aa=max(pixel,.035);
  float edge=(1.-smoothstep(.085,.30+.72*aa,bund))*min(1.,.53/aa);
  vec3 grass=vec3(.061,.092,.039)*(.81+.41*flecks);
  pigment=mix(crop,grass,edge*.91);
  glossiness=mix(.004,.103,paddy)*(1.-edge);
  shininess=mix(27.,61.,paddy);
}
// Tilt the normal by a height field (metres) seen on screen.
vec3 relief(vec3 n,vec3 dX,vec3 dY,float h){
  vec3 a=cross(dY,n),b=cross(n,dX);
  float det=dot(dX,a);
  vec3 g=sign(det)*(dFdx(h)*a+dFdy(h)*b);
  return normalize(abs(det)*n-g);
}
void main(){
  if(material==-2){
    vec3 direction=normalize(albedo);
    vec3 clearSky=skyView(direction);
    float disk=smoothstep(.999929,.999969,dot(direction,sun));
    clearSky+=mix(vec3(6.,5.1,3.8),vec3(5.72,2.1,.52),khPhase.x)*disk*khSolar();
    fragColor=vec4(tone(clearSky),1.);
    return;
  }
  if(material==13||material==14){
    if(seconds<33.||seconds>41.2)discard;
    fragColor=vec4(material==13?vec3(.35,1.,.86):vec3(1.,.68,.13),1.);
    return;
  }
  if(material==20){                   // soft contact shade under a car
    vec2 q=abs(satinNormal.xy)-khCar.xy+.55;
    float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.30;
    fragColor=vec4(.006,.008,.010,.80*smoothstep(.34,-.42,d));
    return;
  }
  if(material==18&&khCar.y<-9.&&khCar.x<(khCar.x<-.5?-1.:0.))discard;   // rounded corners of thin parts
  vec3 dp=eye-pos;
  float dist=max(length(dp),.001);
  vec3 v=dp/dist;
  vec3 dX=dFdx(pos), dY=dFdy(pos);
  vec3 n=normalize(cross(dX,dY));
  if((material==8||material==18) && dot(satinNormal,satinNormal)>.25){
    vec3 smoothN=normalize(satinNormal);
    if(dot(smoothN,n)<0.)smoothN=-smoothN;
    n=material==18?smoothN:normalize(mix(n,smoothN,.91));
  }
  if(material==19)n=normalize(vec3(n.xy*.35,1.));
  float wide=sqrt(max(dot(dX,dX),dot(dY,dY)));
  float fine=1.-smoothstep(.04,.28,wide);
  float middle=1.-smoothstep(.22,1.32,wide);
  float face=clamp(dot(n,v),0.,1.);
  vec3 base=pow(max(albedo,vec3(.001)),vec3(2.2));
  float gloss=.016, power=28., alpha=1., wet=0., leaf=0., hollow=1., coat=0., glow=0.;
  vec3 flat_n=n;
  float exposure=lightAt(sunPos,clamp(dot(n,sun),0.,1.));
  vec2 xy=pos.xy;
  vec4 nearMap=mapAt(xy,2.4);
  vec4 farMap=mapAt(xy,4.1);
  float localShade=1.-.30*smoothstep(.27,3.6,nearMap.b*32.-pos.z)
                    -.19*smoothstep(.5,5.,farMap.b*32.-pos.z);
  if(material==0||material==3){
    wet=smoothstep(.018,.46,nearMap.a*.85+farMap.a*.15);
    wet*=1.-smoothstep(.8,2.,pos.z);
  }
  if(material==0){
    vec2 p=mat2(.883,.47,-.47,.883)*xy;
    float macro=noise(.047*p);
    vec2 warp=p+vec2(macro,noise(p*.082)) * 2.7;
    float clump=macro*.47+noise(.175*warp)*.33+noise(.68*warp)*.20;
    // blades: short strokes in two directions, darker at the root. Only worked out where they can be seen.
    float near=1.-smoothstep(.007,.034,wide),blades=.5,tufts=.5;
    if(middle>.01)tufts=HIGH==1?noise(p*7.3)*.6+noise(p*2.3)*.4:noise(p*4.1);
    if(near>.01){
      blades=noise(p*vec2(23.,17.))*.46+noise(p*vec2(41.,58.)+7.)*.34+.10;
#if HIGH
      blades+=(noise(p*121.)-.5)*.34*(1.-smoothstep(.0035,.010,wide))+(noise(p*9.3)-.5)*.16;
#endif
    }
    float straw=smoothstep(.56,.88,.61*clump+.39*noise(.39*p));
    base*=mix(vec3(.50,.56,.58),vec3(1.16,1.10,.96),clump);
    base=mix(base,base*vec3(1.42,1.05,.78)+vec3(.045,.021,.004),straw*.62);
    base*=mix(1.,.50+.95*blades,.7*near)*mix(1.,.66+.66*tufts,middle);
    base*=mix(vec3(1.),vec3(.47,.64,.62),wet);
    if(pos.z>-.08&&middle>.01)n=relief(n,dX,dY,(.016*blades*near+.04*tufts*middle));
    gloss=.004+.024*wet;
  }else if(material==1){
    float t=seconds*.55;
    vec2 g=vec2(0.);
    float a=.019,fade=1.;
    vec2 p=mat2(.9,.436,-.436,.9)*xy;
    // wind ripples in five sizes; each one leaves when it is smaller than a pixel
    float f=.34;
    for(int i=0;i<(HIGH==1?5:4);i++){
      fade=1.-smoothstep(.18,.62,wide*f);
      vec3 w=slope(p*vec2(f,f*1.9)+vec2(t*.7,-t)*(.5+.31*float(i)));
      g+=a*fade*w.yz*vec2(1.,1.5);
      p=mat2(.8,.6,-.6,.8)*p+11.3;f*=2.37;a*=.97;
    }
    float gusts=.30+1.1*smoothstep(.34,.74,noise(xy*.046+vec2(.02,.01)*seconds));
    n=normalize(vec3(-g*gusts,1.));
    float shallows=1.-smoothstep(.42,.97,.63*nearMap.a+.37*farMap.a);
    base=mix(vec3(.010,.040,.041),vec3(.060,.080,.044),shallows);
    base*=.82+.36*noise(xy*.11);
    gloss=1.9;power=520.;
  }else if(material==2){
    float fleck=(noise(xy*2.45+pos.z*1.90)-.5)*middle;
    float tuft=noise(xy*.84+pos.z*.59);
    leaf=smoothstep(-.01,.053,albedo.g-albedo.r*.88);
    if(HIGH==1&&leaf>.5&&khCar.z>1.&&wide<.030){
      // near the eye each large leaf card becomes a spray of small leaves
      vec3 k=abs(flat_n);
      vec2 q=(k.z>k.x&&k.z>k.y?pos.xy:k.x>k.y?pos.yz:pos.xz)*11.5;
      vec2 cell=floor(q);float best=9.,rib=0.;
      for(int i=0;i<4;i++){
        vec2 c=cell+vec2(i&1,i>>1)-step(fract(q),vec2(.5));
        float a=6.28*hash(c+3.);
        vec2 d=q-c-.5-.34*(vec2(hash(c),hash(c+17.))-.5);
        d=mat2(cos(a),sin(a),-sin(a),cos(a))*d;
        float e=length(vec2(d.x*1.02,d.y*2.15+.35*d.x*d.x));
        if(e<best){best=e;rib=d.y;}
      }
      float gap=.66+6.*wide*11.5*.16;
      if(best>gap)discard;
      base*=.84+.30*best+.22*smoothstep(.05,.0,abs(rib))*fine;
    }
    base*=.74+tuft*.41+fleck*.57;
    base*=mix(vec3(.85,.93,.99),vec3(1.24,1.12,.89),smoothstep(.22,.85,tuft));
    if(dot(satinNormal,satinNormal)>.0001&&leaf>.01){
      // light the crown as one round volume, darker inside and underneath
      float r=length(satinNormal);
      vec3 around_n=satinNormal/r;
      n=normalize(mix(n*(dot(n,around_n)<0.?-1.:1.),around_n,.66));
      hollow=mix(.34,1.,smoothstep(.30,khCar.z>1.?3.3:.8,r))*(.70+.30*smoothstep(-.9,.5,around_n.z));
    }
    gloss=.05;power=18.;
  }else if(material==3){
    float speck=1.-smoothstep(.004,.030,wide),stone=speck>.01?noise(xy*31.)*.5+noise(xy*78.)*.5:.5;
    base*=.84+.20*noise(xy*.43)+.10*middle*noise(xy*1.68)+.10*fine*(noise(xy*9.6)-.5)+.30*speck*(stone-.5);
    if(HIGH==1&&fine>.01)n=relief(n,dX,dY,.0024*stone*speck+.0022*noise(xy*9.6)*fine);
    base*=1.-wet*.4;
    gloss=.014+.044*wet;
  }else if(material==4){
    vec2 plane=vec2(xy.x+xy.y*.61,pos.z+.06*xy.y);
    float wood=smoothstep(.037,.21,albedo.r-albedo.b),grain=.55,dots=.5;
    if(fine>.01){   // only where a pixel is small enough to show them
      if(wood>.01)grain=noise(vec2(plane.x*.5,plane.y*39.)+.29*noise(plane*1.3));
      dots=mix(.5,noise(plane*57.),fine);
    }
    float fleck=.044*dots+.072*noise(plane*4.2);
    base*=.91+fleck+.085*noise(.44*xy+pos.z*.59)+wood*fine*(grain-.55)*.34;
    if(HIGH==1&&fine>.01)n=relief(n,dX,dY,(wood>.5?.0016*grain:.0010*dots)*fine);
    base*=.86+.14*smoothstep(-.05,.9,pos.z+.25*noise(xy*1.9));
    gloss=.014+.058*wood;power=46.;

  }else if(material==5){
    // panes are never perfectly flat: the picture in them bends a little
    vec3 w=slope(vec2(pos.x+pos.y*.7,pos.z)*.62);
    n=normalize(n+.018*vec3(w.y,w.y*.7,w.z));
    float depth=clamp(dot(albedo,vec3(.22,.56,.22)),.0,1.);
    alpha=clamp(.49-.18*depth+.37*pow(1.-face,3.),.29,.85);
    if(pos.z>10. && abs(n.z)>.6)alpha=.083;gloss=.55; power=132.;
  }else if(material==6){
    // Dark PV cells with narrow transparent interconnect gaps. The close-up
    // cutouts fade to filtered, tinted glazing at subpixel screen coverage.
    float u=abs(fract((pos.x-33.6855667)/2.1409091+.5)-.5)*2.1409091;
    float vCell=abs(fract((pos.y-83.9641968)/2.+.5)-.5)*2.;
    float joint=min(u,vCell);
    float cut=1.-smoothstep(.018,.073,wide);
    if(joint<.022*cut)discard;
    float edge=khStrip(joint,wide);
    base=mix(base*vec3(.56,.68,.86),vec3(.009,.021,.039),.34);
    base+=vec3(.026,.044,.062)*edge*(1.-.5*cut);
    alpha=.70+.11*pow(1.-face,3.);gloss=.30; power=132.;
  }else if(material==7){
    float pearl=smoothstep(.44,.85,min(albedo.r,albedo.g))*khRestaurant(xy);
    gloss=.24; power=74.;
    base=mix(base*.84,vec3(.90,.872,.798),.42*pearl);
  }else if(material==8){
    // Satin finish. Filter hairlines by their footprint as the camera pulls back.
    vec2 uv=vec2(dot(xy,vec2(.873,.489))*.64,pos.z*1.75);
    uv.x+=.43*mod(floor(uv.y),2.);
    vec2 aa=max(fwidth(uv),vec2(.002));
    vec2 seam=1.-smoothstep(vec2(.001),vec2(.009)+aa*.58,abs(fract(uv+.5)-.5));
    seam*=1.-smoothstep(vec2(.02),vec2(.32),aa);
    float satin=noise(xy*vec2(.21,.26)+pos.z*.51);
    base*=.87+.145*satin+.045*fine*noise(xy*1.2+pos.z*34.);
    base*=1.-.31*max(seam.x,seam.y);
    gloss=.31; power=41.;
  }else if(material==18){
    float aa=max(fwidth(khCar.x),.0008);
    float pane=smoothstep(-aa,aa,khCar.x);
    float rim=smoothstep(-.020-aa,-.020+aa,khCar.x),trim=rim*(1.-pane);
    float edge=max(.25,fwidth(khCar.y));
    float painted=smoothstep(.5-edge,.5+edge,khCar.y)*(1.-rim);
    vec3 plain=base,coatColour;
    float code=floor(khCar.z+.5),on=step(65536.,code);code=mod(code,65536.);
    coatColour=pow(vec3(floor(code/2048.)/31.,mod(floor(code/32.),64.)/63.,mod(code,32.)/31.),vec3(2.2));
    float metal=smoothstep(.30,.42,min(albedo.r,albedo.g))*(1.-painted)*(1.-pane);
    float sparkle=noise(khCar.y*9.+pos.xy*260.+pos.z*190.);
    coatColour*=.93+.14*sparkle*(1.-smoothstep(.002,.008,wide));
    base=mix(mix(plain,vec3(.008),trim),coatColour,painted);
    float lampw=step(.5,albedo.b)*pane,lampr=step(.35,albedo.r)*(1.-step(.3,albedo.g))*max(pane,1.-painted);
    if(pane>.5&&lampw<.5&&lampr<.5)base=mix(vec3(.006,.008,.009),vec3(.020,.024,.026),smoothstep(.0,.35,khCar.x));
    if(lampw>.5){
      float ring=smoothstep(.010,.014,khCar.x)*(1.-smoothstep(.020,.024,khCar.x));
      base=mix(vec3(.16,.17,.19),vec3(.72,.77,.82),ring);
      glow=ring*.5+on*(.6+1.6*max(khPhase.y,khPhase.w));
    }
    if(lampr>.5)glow=on*(.15+.9*max(khPhase.y,khPhase.w));
    coat=max(painted,max(pane,.9*trim));
    gloss=mix(.05,.22,painted)+.35*metal;power=mix(30.,64.,painted);
    base*=mix(.25,1.,smoothstep(.10,.55,pos.z));
  }else if(material==19){
    float tip=clamp(khCar.x,0.,1.);
    float m=noise(xy*.31)*.6+noise(xy*1.7)*.4;
    base*=mix(vec3(.55,.62,.60),vec3(1.10,1.06,.92),m)*mix(.25,1.08,tip);
    leaf=.8;gloss=.03;power=20.;
  }

  // Local context just before the existing daylight / golden hour shader.
  if(material==0 && pos.z<-.08){
    khFarm(pos.xy,wide,base,gloss,power);
  }else if(material>=10 && material<=12){
    float grain=(noise(pos.xy*13.7)-.5)*(1.-smoothstep(.014,.14,wide));
    float aggregate=(noise(pos.xy*1.95)-.5)*(1.-smoothstep(.10,.86,wide));
    float age=noise(pos.xy*.095);
    if(material==10){
      vec3 asphalt=vec3(.058,.063,.067)*(.78+age*.43+.32*aggregate+.49*grain);
      float across=pos.y+.169745*pos.x,speck=1.-smoothstep(.003,.022,wide),stone=speck>.01?noise(pos.xy*46.)*.6+noise(pos.xy*97.)*.4:.5;
      asphalt*=1.+.55*speck*(stone-.5);
      asphalt*=1.-.13*smoothstep(.25,.9,abs(cos(across*1.7)))*smoothstep(.3,.7,noise(vec2(pos.x*.05,across*.8)));
      if(speck>.01)n=relief(n,dX,dY,.0022*stone*speck);
      base=mix(asphalt,clamp(base,vec3(.025),vec3(.12)),.21);
      gloss=.018;power=24.;
    }else if(material==11){
      vec3 curb=vec3(.363,.345,.301)*(.86+.22*age+.18*aggregate+.23*grain);
      base=mix(curb,base,.23);
      base*=.84+.16*abs(n.z);
      gloss=.011;power=26.;
    }else{
      // Respect the original marking hue, and keep the paint non-emissive.
      base=clamp(base,vec3(.038),vec3(.83))*(.80+.10*age+.14*grain+.08*aggregate);
      base=mix(base,vec3(.07,.073,.076),.55*smoothstep(.62,.80,noise(pos.xy*17.)*.6+noise(pos.xy*2.1)*.4)*middle);
      gloss=.038;power=37.;
    }
  }
  float ndl=clamp(dot(n,sun),0.,1.);
  if(material==2)ndl=mix(ndl,.16+.84*ndl,leaf)*mix(1.,hollow,leaf);
  if(material==19)ndl=.25+.75*ndl;

  vec3 sky=khMix(vec3(.36,.445,.548),vec3(.243,.224,.26),
                  vec3(.127,.178,.314),vec3(.059,.101,.208));
  sky*=(.60+.40*max(0.,n.z))*localShade*hollow;
  // warm light thrown back by sunlit ground, strongest on faces that look down
  sky+=khMix(vec3(.150,.135,.085),vec3(.16,.085,.035),vec3(.008,.011,.018),vec3(.002,.004,.008))*(.5-.5*n.z)*localShade*hollow;
  vec3 key=mix(vec3(1.64,1.39,1.08),vec3(2.08,.84,.263),khPhase.x)*khSolar();
  // Preserve diffuse contact shadows as directional contrast gives way to dusk.
  exposure=mix(exposure,.45+.55*exposure,khPhase.x);
  vec3 color=base*(sky+key*(exposure*ndl));
  if(material==2){
    float through=pow(max(0.,dot(-v,sun)),3.);
    vec3 translucency=mix(vec3(1.32,1.16,.52),vec3(1.65,.73,.16),khPhase.x);
    color+=base*translucency*(.067+.58*through)*leaf*(khCar.z>0.?1.:.35)*(.31+.69*exposure)*khSolar();
  }
  vec3 ray=reflect(-v,n);
  float fresnel=pow(1.-clamp(dot(n,v),0.,1.),material==1||material==18?5.:4.);
  if(material<18&&(material==1||(material>=5&&(material<10||material>12))||wet>.015)){
    vec3 env=skyRadiance(ray);
    float weight=.056;
    if(material==1){
      ray.z=max(ray.z,.02);
      env=pondReflection(ray,env,wide);
      weight=.024;
    }else if(material==5){
      weight=.20;
      env=mix(env,around(ray),.9)*vec3(.84,.94,.98);
    }else if(material==6){
      weight=.058;
      env*=vec3(.71,.83,.96);
    }else if(material==8){
      weight=.38;
      env=mix(env,khMix(vec3(.57,.64,.65),vec3(.38,.24,.14),
                        vec3(.047,.079,.136),vec3(.009,.018,.038)),.34);
    }else if(material==0||material==3){
      weight=.055*wet;
      fresnel*=wet*.38;
    }
    color=mix(color,env*(material==1?1.:(.61+.39*exposure)*localShade),weight+((material==1?.97:.76)-weight)*fresnel);
  }
  vec3 h=normalize(sun+v);
  color+=gloss*key*exposure*pow(max(0.,dot(n,h)),power);
  if(material==18){
    // clear coat: sharp mirror of sky, trees and road over the colour
    vec3 mirror=around(ray)*mix(.45,1.,smoothstep(-.35,.25,ray.z))*mix(.55,1.,localShade);
    mirror*=mix(.30,1.,smoothstep(.14,.70,pos.z));
    float f=.045+.955*fresnel;
    color=mix(color,mirror,coat*f);
    color+=coat*key*exposure*(5.5*pow(max(0.,dot(n,h)),900.)+.16*pow(max(0.,dot(n,h)),90.));
    color+=glow*(albedo.b>.5?vec3(1.15,1.12,1.02):vec3(1.,.035,.02));
  }

  if(khPhase.w>0.){
    float house=khRestaurant(xy);
    vec3 lamp=vec3(0.);
    if(material==5&&house>.0){
      float wallGlass=(1.-smoothstep(.51,.82,abs(n.z)))*(1.-smoothstep(10.9,13.,pos.z));
      float glow=khDining(pos)*wallGlass;
      vec3 amber=mix(khAmber,vec3(1.,.682,.357),smoothstep(5.2,8.6,pos.z));
      lamp+=amber*glow*1.66*house;
      alpha=mix(alpha,.74,wallGlass*khPhase.w);
    }else if((material==4||material==7||material==3)&&house>.0){
      float upright=1.-abs(n.z);
      float ivory=smoothstep(.44,.83,min(albedo.r,albedo.g));
      float soffit=exp(-.33*abs(pos.z-10.8));
      float floorWash=exp(-.25*max(0.,pos.z-1.7));
      float side=mix(.37,1.,upright);
      float rib=(.56+.44*abs(n.y))*(.35+.65*ivory);
      vec3 ceramic=mix(khAmber,vec3(1.,.734,.465),ivory*.77);
      float wash=.17*floorWash+.17*soffit+.047;
      lamp+=ceramic*(base+.093)*house*side*wash*rib*1.63;
      // Narrow, filtered edge highlights at the entry and gallery slabs.
      float line=khStrip(pos.z-1.68,wide)+khStrip(pos.z-6.87,wide);
      lamp+=khAmber*(.87*line+.051*exp(-abs(pos.z-6.87)*1.84))*upright*house;
    }else if(material==8){
      float plate=khFinZone(xy);
      float graze=pow(1.-face,2.);
      lamp+=vec3(1.,.71,.445)*plate*(.084+.154*graze+.217*exp(-.28*pos.z))*
            (.28+.72*base)*(.45+.55*abs(n.y));
    }else if(material==1){
      lamp+=khWaterLight(pos,ray,wide)*(.22+.57*fresnel);
    }
    if(material==3&&pos.z<1.25){
      lamp+=khAmber*(.019+khGuides(xy,wide))*(1.-smoothstep(.8,1.25,pos.z));
    }
    if((material==0||material==3||material==2||material==19)&&pos.z<4.9){
      vec2 outside=max(vec2(0.),abs(xy-vec2(81.5,81.))-vec2(48.5,20.));
      float spill=exp(-length(outside)*.39-pos.z*.31);
      lamp+=khAmber*(base+.034)*spill*.61;
    }
    color+=lamp*khPhase.w;
  }

  if(material>=10 && material<=12 && khPhase.w>.0){
    // Diffuse skylight, plus low reflected warmth only near the restaurant.
    vec2 away=max(vec2(0.),abs(pos.xy-vec2(81.5,81.))-vec2(48.5,20.));
    float bounce=exp(-.098*length(away));
    float paint=material==12?.021:.004;
    color+=base*khPhase.w*(vec3(.48,.64,.91)*paint+
                     vec3(.071,.039,.017)*bounce)*(.66+.34*abs(n.z));
  }
  // Indirect sky fill light within the actual arc span and on pale arch profiles.
  float arch=khRestaurant(xy)*smoothstep(.3,1.6,pos.z);
  if(material==7||material==4||material==3){
    float white=smoothstep(.55,.84,min(albedo.r,albedo.g));
    vec3 diffuse=mix(vec3(.158,.146,.138),vec3(.49,.50,.51),white);
    color+=arch*base*diffuse*(1.-.67*exposure*ndl)*khSolar()*(1.-.72*khPhase.x);
  }

  if(khPhase.w>0.){
    // Derive local pools from the two sets of existing A8 luminaire heads.
    if(pos.z<3.2&&pos.y>89.&&pos.y<169.&&
       ((material>=10&&material<=12)||material==7||material==3||material==4)){
      float street=abs(pos.y+.169745*pos.x-147.8);
      float along=abs(mod(pos.x-4.95+12.,24.)-12.);
      vec2 a=vec2(along*.101,street*.158);
      float poles=exp(-dot(a,a)*1.86)*smoothstep(-108.,-91.,pos.x)*(1.-smoothstep(197.,215.,pos.x));
      vec2 d0=pos.xy-vec2(30.,112.),d1=pos.xy-vec2(30.,122.);
      vec2 d2=pos.xy-vec2(36.,111.),d3=pos.xy-vec2(46.,111.);
      vec2 d4=pos.xy-vec2(46.,121.),d5=pos.xy-vec2(55.5,113.);
      vec3 group1=vec3(dot(d0,d0),dot(d1,d1),dot(d2,d2));
      vec3 group2=vec3(dot(d3,d3),dot(d4,d4),dot(d5,d5));
      float entry=dot(exp(-group1*.044)+exp(-group2*.044),vec3(1.));
      vec2 parked=vec2(abs(mod(pos.x-41.+7.4,14.8)-7.4)/6.6,(pos.y+.169745*pos.x-114.8)/5.);
      float stalls=exp(-dot(parked,parked))*smoothstep(33.,39.,pos.x)*(1.-smoothstep(108.,122.,pos.x));
      vec3 pool=vec3(.37,.302,.222)*stalls+vec3(.32,.278,.219)*poles+vec3(.61,.431,.261)*entry;
      color+=base*pool*(.29+.71*abs(n.z))*khPhase.w;
    }
    if(material==6){
      float edgeLight=exp(-.32*abs(pos.z-11.8));
      float rib=.65+.35*cos((pos.x-38.3)*.746);
      color+=vec3(.084,.044,.018)*khRestaurant(xy)*khPhase.w*(.24+edgeLight)*rib;
    }
    if((material==8||material==7||material==4)&&pos.z>.31&&pos.x>136.&&pos.x<144.35){
      float s=pos.y-.18*pos.z;
      float falloff=exp(-.13*pos.z)*(.36+.64*pow(abs(cos(.48*s+.04*pos.z)),3.));
      float brushed=.92+.15*noise(vec2(s*.51,pos.z*21.1));
      float grazing=.27+.73*pow(1.-face,2.);
      float brush=.45+.55*abs(dot(n,normalize(vec3(.3,-.83,.67))));
      float up=.43+.57*exp(-.13*pos.z);
      color+=vec3(.96,.71,.377)*khFinZone(xy)*khPhase.w*brush*up*brushed*(grazing*.47+.73*base+vec3(.017+.76*falloff));
    }
    if((material==0||material==3||material==7)&&pos.z<1.2&&pos.x>130.){
      vec2 q=(pos.xy-vec2(140.5,82.)) / vec2(4.1,6.8);
      color+=vec3(.31,.179,.081)*khPhase.w*exp(-dot(q,q))*(base+.084);
    }
  }
  if(khPhase.w>0.0&&material!=1&&material!=0&&pos.z>.25){
    float f=khBox(xy,vec2(13.462,72.76211),vec2(3.9,3.2),.54);
    float gate=khBox(xy,vec2(-5.45426,72.11076),vec2(1.3,4.2),.52);
    float shop=clamp(f*(.16+.6*exp(-.47*abs(pos.z-2.))),.0,1.);
    float post=gate*(.13+.5*exp(-.9*abs(pos.z-4.3)));
    color+=khPhase.w*vec3(1.,.63,.31)*(shop+post)*(base+.064);
  }
  if(material==9)color+=vec3(1.,.63,.29)*(.45+khPhase.w*3.3);
  float haze=.125*(1.-exp(-max(0.,dist-60.)*.0019))+.94*smoothstep(535.,905.,dist)*smoothstep(-.35,.07,-v.z);
  color=mix(color,khSkyline(-v),clamp(haze,0.,1.));
  fragColor=vec4(tone(color),alpha);
}
*/});
