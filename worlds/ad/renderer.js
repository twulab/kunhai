/* KunHai Studio WebGL 2 + zone lighting, material and layer controls. */
"use strict";
const shaderSource={"vertex": "#version 300 es\nprecision highp float;\nlayout(location=0) in vec3 position;\nlayout(location=1) in vec3 rgb;\nlayout(location=2) in vec3 offset;\nlayout(location=3) in vec2 spinSize;\nlayout(location=4) in vec3 plateNormal;\nout vec3 satinNormal;\nuniform vec3 eye, forward, right, up;\nuniform vec2 lens;\nuniform float lift,orthoScale;\nuniform mat3 sunlight;\nuniform bool shadowPass; uniform vec3 lightCenter;\nout vec3 pos, albedo, sunPos;\nuniform highp int material;\nvoid main(){\n  if(material==-2){\n    vec2 clip=vec2(gl_VertexID==1 ? 3. : -1.,gl_VertexID==2 ? 3. : -1.);\n    albedo=forward+right*(clip.x/lens.x)+up*(clip.y/lens.y);\n    pos=vec3(0.);\n    sunPos=vec3(0.);\n    gl_Position=vec4(clip,1.,1.);\n    return;\n  }\n  float c=cos(spinSize.x), s=sin(spinSize.x);\n  pos=offset+vec3(mat2(c,s,-s,c)*position.xy,position.z)*spinSize.y;\n  pos.z+=lift; satinNormal=vec3(mat2(c,s,-s,c)*plateNormal.xy,plateNormal.z);\n  albedo=rgb;\n  sunPos=sunlight*(pos-lightCenter);\n  if(shadowPass) {\n    gl_Position=vec4(sunPos,1.);\n  } else {\n    vec3 d=pos-eye;\n    float z=dot(d,forward);\n    // Perspective frustum, near 0.09 and far 1800 metres.\n    gl_Position=vec4(lens*vec2(dot(d,right),dot(d,up)),1.000100005*z-.180009,z);\n    if(orthoScale>0.)gl_Position=vec4(lens*vec2(dot(d,right),dot(d,up))/orthoScale,z/900.-1.,1.);\n  }\n}\n", "depth": "#version 300 es\nprecision highp float;\nin vec3 pos;\nuniform vec4 slicePlane;\nvoid main(){\n if(dot(slicePlane,vec4(pos,1.))>0.)discard;}\n", "atlas": "#version 300 es\nprecision highp float;\nprecision highp int;\nin vec3 pos, albedo;\nuniform int material;\nout vec4 fragColor;\nuniform vec4 slicePlane;\nvoid main(){\n if(dot(slicePlane,vec4(pos,1.))>0.)discard;\n  fragColor=vec4(albedo.rg,clamp(pos.z/32.,0.,1.),material==1 ? 1. : 0.);\n}\n", "surface": "#version 300 es\nprecision highp float;\nprecision highp sampler2DShadow;\nprecision highp int;\nuniform highp sampler2D siteMap;\nin vec3 satinNormal;\nin vec3 pos, albedo, sunPos;\nuniform vec3 eye, sun;\nuniform sampler2DShadow shadowMap;\nuniform int material;\nuniform float seconds; uniform vec4 mood;\nout vec4 fragColor;\nfloat hash(vec2 p){\n  vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));\n  h+=dot(h,h.yzx+33.33);\n  return fract((h.x+h.y)*h.z);\n}\nfloat noise(vec2 p){\n  vec2 f=fract(p), cell=floor(p);\n  f=f*f*(3.-2.*f);\n  return mix(mix(hash(cell),hash(cell+vec2(1.,0.)),f.x),\n             mix(hash(cell+vec2(0.,1.)),hash(cell+1.),f.x),f.y);\n}\nfloat lightAt(vec3 p, float ndl){\n  vec3 q=p*.5+.5;\n  if(any(greaterThan(abs(p),vec3(.995))))return 1.;\n  q.z-=.000023+.000133*(1.-ndl);\n  // Four bilinear depth comparisons per fragment, one static light map per tour.\n  vec2 texel=vec2(.52)/vec2(textureSize(shadowMap,0));\n  return .25*(texture(shadowMap,q+vec3(texel,0.))+\n              texture(shadowMap,q-vec3(texel,0.))+\n              texture(shadowMap,q+vec3(texel.x,-texel.y,0.))+\n              texture(shadowMap,q+vec3(-texel.x,texel.y,0.)));\n}\n// Projection of the actual opaque model. RG = surface tint, B = canopy height,\n// A = water coverage. Prefiltered footprints soften proximity to the shoreline.\nvec4 mapAt(vec2 p,float level){\n  if(any(greaterThan(abs(p),vec2(191.))))return vec4(0.);\n  return textureLod(siteMap,p/384.+.5,level);\n}\nvec3 skyRadiance(vec3 d){\n  float altitude=max(d.z,0.);\n  float horizon=exp(-4.15*altitude);\n  float alignment=clamp(dot(sun,d),0.,1.);\n  vec3 sky=mix(vec3(.205,.419,.741),vec3(1.20,1.37,1.46),horizon);\n  vec2 p=d.xy/(altitude+.135)*vec2(2.8,4.4);\n  float puff=.56*noise(p)+.29*noise(mat2(1.6,-1.35,1.35,1.6)*p+18.)+.15*noise(4.6*p);\n  float cover=smoothstep(.46,.77,puff)*smoothstep(.04,.36,altitude);\n  sky=mix(sky,vec3(1.58,1.65,1.67)*(.79+.21*puff),.85*cover);\n  sky+=vec3(1.,.81,.54)*(.24*pow(alignment,7.)+.48*pow(alignment,65.));\n  return mix(vec3(.082,.13,.095),sky,smoothstep(-.19,-.025,d.z));\n}\nvec3 tone(vec3 radiance){\n  vec3 c=max(radiance,vec3(0.));\n  c=c/(1.+.296*c);\n  return pow(c,vec3(.454545));\n}\n// Low-cost height-field reflection. Resolve only nearby silhouettes, then\n// fade into the sky where no surveyed 3D surroundings are available.\nvec3 pondReflection(vec3 ray,vec3 sky,float footprint){\n  float horizon=1.-smoothstep(.76,.99,ray.z);\n  if(horizon<.01)return sky;\n  float stepM=.65;\n  for(int i=0;i<9;i++){\n    vec3 samplePos=pos+stepM*ray;\n    vec4 top=mapAt(samplePos.xy,clamp(footprint*.6,0.,1.5));\n    float h=top.b*32.;\n    float hit=smoothstep(.32,1.52,h-samplePos.z)*(1.-top.a);\n    if(hit>.03){\n      vec3 reflected=vec3(top.rg,top.g*.74);\n      reflected=pow(reflected,vec3(2.2))*.73+vec3(.032,.05,.048);\n      return mix(sky,reflected,hit*horizon*(1.-smoothstep(13.,28.,stepM)));\n    }\n    stepM=stepM*1.49+.19;\n  }\n  return sky;\n}\nuniform vec4 slicePlane;\nvoid main(){\n float planeDist=dot(slicePlane,vec4(pos,1.));\n  if(material==-2){\n    vec3 direction=normalize(albedo);\n    vec3 clearSky=skyRadiance(direction);\n    clearSky+=vec3(6.,5.1,3.8)*smoothstep(.9999,.99998,dot(direction,sun));\n    float h=pow(max(0.,1.-abs(direction.z)),4.);\n    vec3 twilight=mix(vec3(.032,.077,.206),vec3(.98,.28,.091),h);\n    vec3 blueHour=mix(vec3(.004,.013,.042),vec3(.055,.135,.221),h);\n    clearSky=mix(mix(clearSky,twilight,mood.y),blueHour,mood.z);\n    fragColor=vec4(tone(clearSky),1.);\n    return;\n  }\n  if(planeDist>0.)discard;\n  vec3 dp=eye-pos;\n  float dist=max(length(dp),.001);\n  vec3 v=dp/dist;\n  vec3 dX=dFdx(pos), dY=dFdy(pos);\n  vec3 n=normalize(cross(dX,dY));\n  if(material==8 && dot(satinNormal,satinNormal)>.25){\n    vec3 smoothN=normalize(satinNormal);\n    if(dot(smoothN,n)<0.)smoothN=-smoothN;\n    n=normalize(mix(n,smoothN,.91));\n  }\n  float wide=sqrt(max(dot(dX,dX),dot(dY,dY)));\n  float fine=1.-smoothstep(.04,.28,wide);\n  float middle=1.-smoothstep(.22,1.32,wide);\n  float face=clamp(dot(n,v),0.,1.);\n  vec3 base=pow(max(albedo,vec3(.001)),vec3(2.2));\n  float gloss=.016, power=28., alpha=1., wet=0., leaf=0.;\n  float exposure=lightAt(sunPos,clamp(dot(n,sun),0.,1.));\n  vec2 xy=pos.xy;\n  vec4 nearMap=mapAt(xy,2.4);\n  vec4 farMap=mapAt(xy,4.1);\n  float localShade=1.-.19*smoothstep(.27,3.6,nearMap.b*32.-pos.z)\n                    -.10*smoothstep(.5,5.,farMap.b*32.-pos.z);\n  if(material==0||material==3){\n    wet=smoothstep(.018,.46,nearMap.a*.85+farMap.a*.15);\n    wet*=1.-smoothstep(.8,2.,pos.z);\n  }\n  if(material==0){\n    vec2 p=mat2(.883,.47,-.47,.883)*xy;\n    float macro=noise(.047*p);\n    vec2 warp=p+vec2(macro,noise(p*.082)) * 2.7;\n    float clump=macro*.47+noise(.175*warp)*.33+noise(.68*warp)*.20;\n    float micro=(noise(p*1.84)-.5)*middle+.61*(noise(p*5.1)-.5)*fine;\n    float straw=smoothstep(.51,.82,.61*clump+.39*noise(.39*p)+micro*.10);\n    base*=mix(vec3(.43,.53,.59),vec3(1.55,1.43,1.15),clump)+.38*micro;\n    base=mix(base,base*vec3(1.57,1.07,.73)+vec3(.069,.029,.004),straw*.84);\n    base*=mix(vec3(1.),vec3(.47,.64,.62),wet);\n    gloss=.002+.024*wet;\n  }else if(material==1){\n    vec2 p=mat2(.9,.436,-.436,.9)*xy;\n    float t=seconds*.44;\n    vec2 swell=vec2(noise(p*vec2(.27,.78)+vec2(.15*t,t)),\n                    noise(p*vec2(.95,.34)+vec2(-t,.35*t)))-.5;\n    vec2 small=vec2(noise(vec2(p.x*.93,p.y*3.58+t*2.)),noise(p*vec2(4.4,.86)-t))-.5;\n    vec2 ripples=vec2(sin(24.*p.y+3.9*p.x+t*3.2),sin(9.*p.x-26.*p.y-t));\n    n=normalize(n+vec3(swell*.098+middle*.145*small+fine*.028*ripples,0.));\n    float shallows=1.-smoothstep(.38,.97,.63*nearMap.a+.37*farMap.a);\n    base*=vec3(.70,.95,.90)*(.70+.44*noise(p*.15));\n    base=mix(base,vec3(.102,.136,.085),shallows*.47);\n    base*=1.-.36*shallows;\n    gloss=.81;power=158.+212.*middle;\n  }else if(material==2){\n    float fleck=(noise(xy*2.45+pos.z*1.90)-.5)*middle;\n    float tuft=noise(xy*.84+pos.z*.59);\n    leaf=smoothstep(-.01,.053,albedo.g-albedo.r*.88);\n    base*=.74+tuft*.41+fleck*.57;\n    base*=mix(vec3(.85,.93,.99),vec3(1.24,1.12,.89),smoothstep(.22,.85,tuft));\n    gloss=.012;\n  }else if(material==3){\n    base*=.86+.20*noise(xy*.43)+.09*middle*noise(xy*1.68)+.09*fine*(noise(xy*9.6)-.5);\n    base*=1.-wet*.4;\n    gloss=.007+.044*wet;\n  }else if(material==4){\n    base*=.95+.09*noise(.44*xy+pos.z*.59);\n  }else if(material==5){\n    float depth=clamp(dot(albedo,vec3(.22,.56,.22)),.0,1.);\n    alpha=clamp(.32-.205*depth+.41*pow(1.-face,3.),.14,.79);\n    gloss=.55; power=132.;\n  }else if(material==6){\n    \n    vec2 uv=vec2((pos.x-33.68557)/2.14090909,abs(pos.y-83.9642)/2.);\n    vec2 module=fract(uv);\n    vec2 halfCell=vec2((module.x-.057)/.460,(module.y-.075)/.433);\n    vec2 lines=halfCell*vec2(5.,4.);\n    vec2 wd=max(fwidth(lines),vec2(.00001));\n    vec2 grid=abs(fract(lines+.5)-.5);\n    vec2 wire=(1.-smoothstep(vec2(.006),.010+wd*.65,grid))*(1.-smoothstep(vec2(.022),vec2(.38),wd));\n    float silver=.55*max(wire.x,wire.y);\n    float detail=1.-smoothstep(.008,.065,fwidth(halfCell.x));\n    float conductor=sin(halfCell.x*301.59)*.005*detail;\n    base=vec3(.048,.096,.181)+max(conductor,.0)+vec3(silver);\n    gloss=.065;power=72.;\n  }else if(material==15){\n    gloss=.044;power=69.;\n  }else if(material==16){\n    base=vec3(.105,.186,.234);alpha=.088;gloss=.036;power=43.;\n\n  }else if(material==7){\n    gloss=.22; power=68.; base*=.84;\n  }else if(material==8){\n    // Satin finish. Filter hairlines by their footprint as the camera pulls back.\n    vec2 uv=vec2(dot(xy,vec2(.873,.489))*.64,pos.z*1.75);\n    uv.x+=.43*mod(floor(uv.y),2.);\n    vec2 aa=max(fwidth(uv),vec2(.002));\n    vec2 seam=1.-smoothstep(vec2(.001),vec2(.009)+aa*.58,abs(fract(uv+.5)-.5));\n    seam*=1.-smoothstep(vec2(.02),vec2(.32),aa);\n    float satin=noise(xy*vec2(.21,.26)+pos.z*.51);\n    base*=.87+.145*satin+.045*fine*noise(xy*1.2+pos.z*34.);\n    base*=1.-.31*max(seam.x,seam.y);\n    gloss=.31; power=41.;\n  }\n\n  if(material==9){\n    vec2 wood=vec2(xy.x+pos.z*.34,xy.y+pos.z*1.2);\n    float grain=noise(wood*vec2(1.4,31.)+.43*noise(wood*.74));\n    base*=.79+.39*grain+.18*(noise(wood*vec2(2.,96.))-.5)*fine;\n    gloss=.079;power=53.;\n  }\n  if(material==10){\n    base*=.76+.25*noise(4.1*xy+pos.z*1.3)+.18*noise(19.8*xy+pos.z*21.3)*fine;\n    gloss=.035;\n  }\n  if(material==11){\n    float weave=sin(189.2*(xy.x+pos.z))*sin(196.77*xy.y);\n    base*=.96+.09*noise(2.6*xy+pos.z)+.05*weave*fine;\n  }\n  if(material==12){leaf=1.;base*=.80+.29*noise(xy*3.2+pos.z*.31);}\n  float ndl=clamp(dot(n,sun),0.,1.);\n\n  if(material==2||material==12)ndl=mix(ndl,.21+.79*ndl,leaf);\n  vec3 sky=vec3(.44,.515,.62)*(.68+.32*max(0.,n.z))*localShade;\n  vec3 key=mix(vec3(1.64,1.39,1.08),vec3(1.69,.65,.23),mood.y);\n  key=mix(key,vec3(.105,.178,.303),mood.z)*mood.x;\n  sky*=mix(mix(vec3(1.),vec3(.79,.65,.78),mood.y),vec3(.104,.16,.29),mood.z);\n  vec3 color=base*(sky+key*(exposure*ndl));\n  if(material==2){\n    float through=pow(max(0.,dot(-v,sun)),3.);\n    color+=base*vec3(1.32,1.16,.52)*(.067+.58*through)*leaf*(.31+.69*exposure);\n  }\n  if(material==15)color+=vec3(.268,.227,.17);\n  if(material==6){color+=base*.62;alpha=.785;}\n  if(material==13)color+=vec3(2.2,1.42,.71);\n  if(mood.w>0.){\n   // Soft light on the two rows of dining tables, canopy and white soffits.\n   // The solar glazing only transmits the light beneath it.\n   float hall=smoothstep(31.,38.,pos.x)*(1.-smoothstep(122.,130.,pos.x))*(1.-smoothstep(11.,16.1,abs(pos.y-84.)));\n   float warmHeight=exp(-.135*abs(pos.z-2.6));\n   float rhythm=.5+.5*cos((pos.x-50.09)*1.496);\n   float tables=exp(-.17*pow(abs(mod(pos.y-71.6642,7.8)-3.9),2.));\n   float glow=hall*warmHeight*(.67+.68*rhythm*tables);\n   vec3 honey=vec3(1.095,.548,.211);\n   if(material==13)color+=vec3(1.75,.86,.32)*mood.w;\n   if(material==5)color+=vec3(.204,.114,.051)*mood.w;\n   if(material==9||material==10||material==14)glow+=.12;\n   color+=base*honey*glow*mood.w;\n   if(pos.y>46. && pos.x>3.){\n     float y=pos.y-84.;\n     float crown=smoothstep(8.,15.,pos.z);\n     float arc=smoothstep(31.,34.,pos.x)*(1.-smoothstep(127.,130.,pos.x));\n     float arch=.63+.37*cos((pos.x-38.3)*.747);\n     if(material==15){\n       color*=mix(vec3(1.),vec3(.63,.65,.72),mood.z);\n       color+=arc*(.09+.21*arch)*honey*mood.w*(1.-.5*crown);\n     }\n     if(material==6||material==16){\n       float lampField=.18+.46*arch+.36*(1.-smoothstep(0.,13.,abs(y)));\n       color+=vec3(.121,.063,.023)*lampField*mood.w*arc;\n       if(material==6)alpha=mix(alpha,.616,mood.w);\n     }\n     // Two exterior wall washers aim at the freestanding tail. Cool edge and warm base.\n     if(pos.x>132. && pos.x<149. && abs(y)<13.){\n       vec3 u=pos-vec3(136.45,79.2,1.08);\n       vec3 w=pos-vec3(144.65,89.45,1.13);\n       float s0=max(0.,dot(n,-normalize(u)))/(1.+dot(u,u)*.046);\n       float s1=max(0.,dot(n,-normalize(w)))/(1.+dot(w,w)*.054);\n       float rim=pow(1.-abs(clamp(dot(n,v),-1.,1.)),2.);\n       vec3 wash=vec3(.54,.80,1.)*(.105+1.6*s0+rim*.19)+honey*s1*1.9;\n       float fin=smoothstep(.04,.25,pos.z);\n       color+=mood.w*(mix(vec3(.12,.14,.13),base,.73)*wash*fin+vec3(.048,.086,.136)*fin);\n       float foot=length((pos.xy-vec2(140.,83.4))*vec2(.95,.78));\n       color+=mood.w*vec3(.24,.13,.069)*exp(-.28*foot*foot);\n     }\n     // Entrance, low bollards and the walk from the court. No spill onto the water.\n     if(pos.x<53. && material!=1){\n       vec3 u=(pos-vec3(34.3,84.1,2.1))/vec3(5.4,6.4,3.6);\n       float portal=exp(-dot(u,u));\n       if(pos.z<6.)color+=mood.w*honey*(base*.82+vec3(.064))*portal;\n       if(pos.z<.63){\n         float lane=mod(pos.y-92.45+2.26,4.52)-2.26;\n         float line=exp(-.24*pow(abs(pos.x-27.32),2.)-.52*lane*lane);\n         line*=smoothstep(76.,80.,pos.y)*(1.-smoothstep(116.,126.,pos.y));\n         float approach=exp(-.073*pow(abs(pos.x-23.54),2.)-.145*pow(abs(pos.y-73.5),2.));\n         color+=mood.w*honey*base*(line*.38+approach*.23);\n       }\n     }\n     // External street lights. No road traffic projection on the east planned reserve.\n     if(pos.z<.72 && pos.y>91. && material!=1){\n       float along=mod(pos.x+91.+12.,24.)-12.;\n       float across=pos.y-145.32748+.169745*(pos.x+97.671);\n       float roadGlow=exp(-.014*along*along-.013*pow(abs(across-17.),2.));\n       float gate=exp(-.008*pow(abs(pos.x-42.),2.)-.021*pow(abs(pos.y-110.),2.));\n       color+=mood.w*base*(vec3(.69,.714,.65)*roadGlow*.72+vec3(.97,.68,.41)*gate*.52);\n     }\n   }\n  }\n  vec3 ray=reflect(-v,n);\n  float fresnel=pow(1.-clamp(dot(n,v),0.,1.),4.);\n  if(material==1||(material>=5&&material<=8)||wet>.015){\n    vec3 env=skyRadiance(ray);\n    float weight=.056;\n    if(material==1){\n      env=pondReflection(ray,env,wide);\n      weight=.102;\n    }else if(material==5){\n      weight=.31;\n      env*=vec3(.79,.93,.98);\n    }else if(material==6){\n      weight=.012;fresnel*=.065;\n      env*=vec3(.71,.83,.96);\n    }else if(material==8){\n      weight=.38;\n      env=mix(env,vec3(.57,.64,.65),.34);\n    }else if(material==0||material==3){\n      weight=.055*wet;\n      fresnel*=wet*.38;\n    }\n    env*=mix(mix(vec3(1.),vec3(.91,.57,.48),mood.y),vec3(.063,.117,.215),mood.z);\n    color=mix(color,env*(.61+.39*exposure)*localShade,weight+(.76-weight)*fresnel);\n  }\n  vec3 h=normalize(sun+v);\n  color+=gloss*key*exposure*pow(max(0.,dot(n,h)),power);\n  float haze=.164*(1.-exp(-max(0.,dist-44.)*.0021))+.94*smoothstep(535.,905.,dist)*smoothstep(-.35,.07,-v.z);\n  color=mix(color,mix(mix(vec3(1.20,1.37,1.46),vec3(.92,.38,.18),mood.y),vec3(.055,.135,.221),mood.z),clamp(haze,0.,1.));\n  float edge=1.-smoothstep(.016,.032+min(fwidth(planeDist),.26),abs(planeDist));\n  fragColor=vec4(mix(tone(color),vec3(1.,.34,.105),edge),max(edge,alpha));\n}\n", "drawV": "#version 300 es\nprecision highp float;\nlayout(location=0) in vec3 a;\nlayout(location=1) in vec3 b;\nlayout(location=2) in float kind;\nuniform vec3 eye,forward,right,up;\nuniform vec2 lens,viewport;\nuniform float orthoScale;\nout float across;\nflat out float tone;\nvec3 uv(vec3 q){\n vec3 d=q-eye;\n return vec3(lens*vec2(dot(d,right),dot(d,up)), dot(d,forward));\n}\nvoid main(){\n vec3 u=uv(a),v=uv(b);\n if(max(u.z,v.z)<.25){gl_Position=vec4(0.,0.,3.,1.);return;}\n if(u.z<.25)u=mix(u,v,(.25-u.z)/(v.z-u.z));\n if(v.z<.25)v=mix(v,u,(.25-v.z)/(u.z-v.z));\n vec2 p=u.xy/(orthoScale>0.?orthoScale:u.z), q=v.xy/(orthoScale>0.?orthoScale:v.z);\n vec2 tang=(q-p)*viewport;\n vec2 dir=tang/max(length(tang),.00001);\n vec2 normal=vec2(-dir.y,dir.x);\n across=gl_VertexID%2==0 ? -1. : 1.;\n vec2 center=gl_VertexID<2 ? p : q;\n float halfWidth=kind<.5?2.35:1.8;\n gl_Position=vec4(center+2.*normal*across*halfWidth/viewport,0.,1.);\n tone=kind;\n}", "drawF": "#version 300 es\nprecision highp float;\nin float across;\nflat in float tone;\nout vec4 fragColor;\nvoid main(){\n vec3 ink=tone<.5?vec3(.36,1.,.94):vec3(1.,.76,.29);\n float a=abs(across);\n fragColor=vec4(mix(ink,vec3(.012,.09,.15),smoothstep(.32,.64,a)),.94-.33*smoothstep(.64,.93,a));\n}"};
  const sub=(a,b)=>a.map((x,i)=>x-b[i]);
  const add=(a,b)=>a.map((x,i)=>x+b[i]);
  const scale=(a,k)=>a.map(x=>x*k);
  const dot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0);
  const norm=a=>scale(a,1/Math.max(.000001,Math.hypot(...a)));
  const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const Z=[0,0,1];
  const fmt=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,"0")).join(":");
  function makeRenderer(groups,canvas,api,zone,hidden,failed){
    const gl=canvas.getContext("webgl2",{antialias:true,powerPreference:"low-power",alpha:false,preserveDrawingBuffer:true});
    if(!gl)throw Error("WebGL 2 unavailable");
    canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();failed("WebGL context lost");});
    canvas.addEventListener("webglcontextrestored",()=>location.reload());
    function shader(kind,id) {
      const sh=gl.createShader(kind);
      gl.shaderSource(sh,shaderSource[id]);
      gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(id+" "+gl.getShaderInfoLog(sh));
      return sh;
    }
    const vertex=shader(gl.VERTEX_SHADER,"vertex");
    function program(id) {
      const prog=gl.createProgram();
      gl.attachShader(prog,vertex);
      gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,id));
      gl.linkProgram(prog);
      if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
      const loc={prog};
      for(const key of ["slicePlane","lift","orthoScale","mood","lightCenter","shadowPass","sunlight","sun","eye","forward","right","up","lens","shadowMap","material","seconds","siteMap"])
        loc[key]=gl.getUniformLocation(prog,key);
      return loc;
    }
    const lit=program("surface"), depth=program("depth"), atlas=program("atlas");
    const kinds=["grass","water","tree","gravel","wall","glass","pv","steel","fin","wood","stone","fabric","leaf","light","paint","ivory","carrier"];
    let triangles=0, bytes=0;
    // Only the satin fin gets interpolated normals. Do not weld vertices
    // or round a hard fold. Match coincident normals within 32 degrees.
    function finNormals(raw) {
      const src=new Float32Array(raw.buffer,raw.byteOffset,raw.byteLength/4);
      const dst=new Float32Array(src.length/4*3), corners=new Map();
      const read=i=>[src[i],src[i+1],src[i+2]];
      for(let i=0;i+11<src.length;i+=12){
        const a=read(i), b=read(i+4), c=read(i+8);
        const face=norm(cross(sub(b,a),sub(c,a)));
        for(let j=i;j<i+12;j+=4){
          const key=read(j).map(v=>Math.round(v*4000)).join(",");
          let adjacent=corners.get(key);
          if(!adjacent)corners.set(key,adjacent=[]);
          adjacent.push({index:j/4*3,face});
        }
      }
      for(const nearby of corners.values()){
        for(const a of nearby){
          let sum=[0,0,0];
          for(const b of nearby){
            const alignment=dot(a.face,b.face);
            if(Math.abs(alignment)>.85)sum=add(sum,scale(b.face,Math.sign(alignment)));
          }
          dst.set(norm(sum),a.index);
        }
      }
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER,dst,gl.STATIC_DRAW);
      attrib(4,3,gl.FLOAT,false,12,0);
    }
    function upload(str,stride,plate=false) {
      const raw=Uint8Array.fromBase64 ? Uint8Array.fromBase64(str) : (() => {
        const data=atob(str), raw=new Uint8Array(data.length);
        for(let i=0;i<data.length;i++)raw[i]=data.charCodeAt(i);
        return raw;
      })();
      if(raw.length%stride!==0)throw Error("Incomplete geometry");
      if(plate)finNormals(raw);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER,raw,gl.STATIC_DRAW);
      bytes+=raw.length;
      return raw.length/stride;
    }
    function attrib(index,size,type,normalized,stride,offset,divisor=0){
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index,size,type,normalized,stride,offset);
      gl.vertexAttribDivisor(index,divisor);
    }
    function lowCrown(g){
      const raw=atob(g.data);
      if(raw.length!==4776*48)return [g];
      const src=Uint8Array.from(raw,c=>c.charCodeAt(0));
      const dst=new Uint8Array((168+12*(24+5*3*4))*48);
      const srcF=new Float32Array(src.buffer),dstF=new Float32Array(dst.buffer);
      let j=0;
      function copy(i,n,w=1){
        dst.set(src.subarray(i*48,(i+n)*48),j*48);
        if(w!==1){
          const m=i*12;
          for(let q=j*12;q<(j+n)*12;q+=4)for(let k=0;k<3;k++)dstF[q+k]=srcF[m+k]+(dstF[q+k]-srcF[m+k])*w;
        }
        j+=n;
      }
      copy(0,168);
      for(let limb=0;limb<12;limb++){
        const offset=168+limb*384;
        copy(offset,24);
        for(let branch=0;branch<5;branch++){
          for(let spray=0;spray<3;spray++){
            const b=offset+24+branch*72+6+spray*22+6;
            copy(b+4,2,1.94);copy(b+10,2,1.94);
          }
        }
      }
      let bytes='';
      for(let i=0;i<dst.length;i+=8192)bytes+=String.fromCharCode(...dst.subarray(i,i+8192));
      return [{...g,level:0,data:btoa(bytes)},{...g,level:1}];
    }
    groups=groups.flatMap(g=>g.instances&&g.kind==="tree"?lowCrown(g):[g]);
    groups.sort((a,b)=>Number(["pv","glass","carrier"].includes(a.kind))-Number(["pv","glass","carrier"].includes(b.kind)));
    const meshes=groups.filter(g=>g.data && g.instances!=="").map(g=>{
      const vao=gl.createVertexArray();
      gl.bindVertexArray(vao);
      const count=upload(g.data,16,g.kind==="fin");
      if(count%3)throw Error("Invalid triangle count");
      attrib(0,3,gl.FLOAT,false,16,0);
      attrib(1,3,gl.UNSIGNED_BYTE,true,16,12);
      let copies=1,stream=null;
      if(g.instances){
        const raw=atob(g.instances),pts=new Float32Array(Uint8Array.from(raw,c=>c.charCodeAt(0)).buffer);
        const f=[],origin={A:[74,83],B:[-60,-25],C:[34,-48],D:[-7,18]}[zone];
        for(let i=0;i<pts.length;i+=5){
          const r=Math.hypot(pts[i]-origin[0],pts[i+1]-origin[1]);
          if(r<75 || (r<121 && i%2===0) || (r<180 && i%5===0) || (i%14===0)) f.push(...pts.subarray(i,i+5));
        }
        const transforms=new Float32Array(f),buf=gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER,buf);
        gl.bufferData(gl.ARRAY_BUFFER,transforms.byteLength,gl.DYNAMIC_DRAW);
        stream={level:g.level,buf,xyz:transforms,temp:new Float32Array(transforms.length)};
        copies=f.length/5;
        attrib(2,3,gl.FLOAT,false,20,0,1);
        attrib(3,2,gl.FLOAT,false,20,12,1);
      }
      triangles+=copies*count/3;
      gl.bindVertexArray(null);
      return {vao,count,copies,stream,zone:g.zone,layer:g.layer,kind:kinds.indexOf(g.kind==="metal"?"steel":g.kind),instanced:!!g.instances};
    });
    if(!triangles)throw Error("No geometry");
    groups.length=0;
    gl.bindBuffer(gl.ARRAY_BUFFER,null);
    let sun=norm(zone==="A"?[-.28,-.42,.89]:[-.65,-.43,.58]), sx=norm(cross(scale(sun,-1),Z)), sy=cross(sun,sx);
    const anchor={A:[79,82,6],B:[-60,-25,6],C:[34,-48,5],D:[-7,18,5]}[zone];
    const radius={A:87,B:64,C:69,D:54}[zone];
    let light=[0,1,2].flatMap(i=>[sx[i]/radius,sy[i]/radius,-sun[i]/150]);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    function horizon(){
      gl.bindVertexArray(null);
      gl.uniform1i(lit.material,-2);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    let rendered=0;
    function inFrame(a,b,c,r,cam){
      const z=a*cam.forward[0]+b*cam.forward[1]+c*cam.forward[2];
      if(z < -r)return false;
      const w=cam.ortho||z;
      if(Math.abs(a*cam.right[0]+b*cam.right[1]+c*cam.right[2])*cam.lens[0]>w+r*(1+cam.lens[0]))return false;
      return Math.abs(a*cam.up[0]+b*cam.up[1]+c*cam.up[2])*cam.lens[1]<=w+r*(1+cam.lens[1]);
    }
    function visibleTrees(s,cam,p){
      const {xyz,temp,buf}=s;
      let end=0;
      for(let i=0;i<xyz.length;i+=5){
        const x=xyz[i],y=xyz[i+1],z=xyz[i+2]+xyz[i+4]*3.8,r=xyz[i+4]*10.;
        if(s.level!=null){
          const close=cam?Math.hypot(x-cam.eye[0],y-cam.eye[1],z-cam.eye[2])<48:Math.hypot(x-anchor[0],y-anchor[1])<40;
          if(close!==(s.level===1))continue;
        }
        if(cam&&!inFrame(x-cam.eye[0],y-cam.eye[1],z-cam.eye[2],r,cam))continue;
        if(p===depth){
          const a=x-anchor[0],b=y-anchor[1],c=z-anchor[2];
          if(Math.abs(a*sx[0]+b*sx[1]+c*sx[2])>radius+r||Math.abs(a*sy[0]+b*sy[1]+c*sy[2])>radius+r)continue;
        }
        if(p===atlas&&Math.max(Math.abs(x),Math.abs(y))>192+r)continue;
        for(let j=0;j<5;j++)temp[end++]=xyz[i+j];
      }
      if(end){gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,temp,0,end);}
      return end/5;
    }
    const regions={A:[65,100,7,180],B:[-60,-24,7,53],C:[33,-45,5,46],D:[-7,20,4,43]};
    function draw(p,cam=null){
      if(cam)rendered=0;
      const elevation=p===lit&&typeof api.study.plan==="string";
      let skyPending=p===lit&&!elevation;
      if(elevation)gl.clearBufferfv(gl.COLOR,0,[.81,.873,.90,1]);
      for(const m of meshes){
        if(elevation && (m.zone!==zone || m.layer===7 || (api.study.plan==="front" && m.layer===3)))continue;
        if((m.zone===zone&&hidden.has(m.layer))||(zone!=="A"&&m.zone==="A"&&m.layer===5))continue;
        if(p===depth && (m.kind===1||(m.kind===5||m.kind===16||m.kind===6)))continue;
        if(p===atlas && (m.kind===5||m.kind===16||m.kind===6))continue;
        if(skyPending && (m.kind===5||m.kind===16||m.kind===6)){horizon();skyPending=false;}
        if(cam && m.zone!==zone && regions[m.zone]){
          const [x,y,z,r]=regions[m.zone];
          if(!inFrame(x-cam.eye[0],y-cam.eye[1],z-cam.eye[2],r,cam))continue;
        }
        const instances=m.instanced?visibleTrees(m.stream,cam,p):1;
        if(instances===0)continue;
        if(cam)rendered+=instances*m.count/3;
        const st=api.study,active=m.zone===zone;
        const lift=active&&m.layer>=0 ? st.explode*api.config.offsetZ[m.layer]/100 : 0;
        gl.uniform1f(p.lift,lift);
        gl.uniform4fv(p.slicePlane,active?st.plane:[0,0,0,-1]);
        if(p!==depth)gl.uniform1i(p.material,m.kind);
        if((m.kind===5||m.kind===16||m.kind===6)){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}
        gl.bindVertexArray(m.vao);
        if(m.instanced)gl.drawArraysInstanced(gl.TRIANGLES,0,m.count,instances);
        else {
          gl.vertexAttrib3f(2,0,0,0);
          gl.vertexAttrib2f(3,0,1);
          gl.drawArrays(gl.TRIANGLES,0,m.count);
        }
        if((m.kind===5||m.kind===16||m.kind===6)){gl.depthMask(true);gl.disable(gl.BLEND);}
      }
      if(skyPending)horizon();
      gl.bindVertexArray(null);
    }
    const size=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),matchMedia("(max-width:700px),(max-height:540px)").matches?1536:2304);
    const map=gl.createTexture(), fb=gl.createFramebuffer(), T=gl.TEXTURE_2D;
    gl.bindTexture(T,map);
    gl.texStorage2D(T,1,gl.DEPTH_COMPONENT24,size,size);
    for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(T,k,gl.LINEAR);
    for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(T,k,gl.CLAMP_TO_EDGE);
    gl.texParameteri(T,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(T,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,T,map,0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error("Depth map unavailable");
    function shade(){
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.viewport(0,0,size,size);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(depth.prog);
    gl.uniform3fv(depth.lightCenter,anchor);
    gl.uniform1i(depth.shadowPass,1);
    gl.uniformMatrix3fv(depth.sunlight,false,light);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.75,3.0);
    draw(depth);gl.flush();
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    }
    shade();
    // Derive a single top-down map from the original geometry. No terrain
    // heights from outside the model, and no auxiliary rendering per frame.
    const siteSize=1024, levels=1+Math.floor(Math.log2(siteSize));
    const site=gl.createTexture(), topFB=gl.createFramebuffer(), Zbuf=gl.createRenderbuffer();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(T,site);
    gl.texStorage2D(T,levels,gl.RGBA8,siteSize,siteSize);
    gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(T,k,gl.CLAMP_TO_EDGE);
    gl.bindRenderbuffer(gl.RENDERBUFFER,Zbuf);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,siteSize,siteSize);
    gl.bindFramebuffer(gl.FRAMEBUFFER,topFB);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T,site,0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,Zbuf);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error("Site map unavailable");
    function canopy(){
    gl.bindFramebuffer(gl.FRAMEBUFFER,topFB);
    gl.viewport(0,0,siteSize,siteSize);
    gl.clearColor(0,0,0,0);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(atlas.prog);
    gl.uniform3fv(atlas.lightCenter,[0,0,4]);
    gl.uniform1i(atlas.shadowPass,1);
    gl.uniformMatrix3fv(atlas.sunlight,false,[1/192,0,0,0,1/192,0,0,0,-1/40]);
    draw(atlas);gl.flush();
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.bindRenderbuffer(gl.RENDERBUFFER,null);
    gl.activeTexture(gl.TEXTURE1);
    gl.generateMipmap(T);
    }
    canopy();
    gl.activeTexture(gl.TEXTURE0);
    gl.useProgram(lit.prog);
    gl.uniform1i(lit.siteMap,1);
    gl.uniform1i(lit.shadowPass,0);
    gl.uniform1i(lit.shadowMap,0);
    gl.uniformMatrix3fv(lit.sunlight,false,light);
    gl.uniform3fv(lit.sun,sun);
    gl.uniform3fv(lit.lightCenter,anchor);
    function radiance(){
      const p=api.config.light[api.study.light];
      sun=norm(p.sun);sx=norm(cross(scale(sun,-1),Z));sy=cross(sun,sx);
      light=[0,1,2].flatMap(i=>[sx[i]/radius,sy[i]/radius,-sun[i]/150]);
      gl.uniform3fv(lit.sun,sun);gl.uniformMatrix3fv(lit.sunlight,false,light);
      gl.uniform4fv(lit.mood,p.mood);
    }
    radiance();
    api.reshade=()=>{radiance();shade();canopy();gl.activeTexture(gl.TEXTURE0);gl.useProgram(lit.prog);};
    const ink=gl.createProgram();
    gl.attachShader(ink,shader(gl.VERTEX_SHADER,'drawV'));
    gl.attachShader(ink,shader(gl.FRAGMENT_SHADER,'drawF'));
    gl.linkProgram(ink);
    if(!gl.getProgramParameter(ink,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(ink));
    const pens=gl.createVertexArray();gl.bindVertexArray(pens);
    const segments=new Float32Array(api.config.lines.flat());
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,segments,gl.STATIC_DRAW);
    attrib(0,3,gl.FLOAT,false,28,0,1);attrib(1,3,gl.FLOAT,false,28,12,1);attrib(2,1,gl.FLOAT,false,28,24,1);
    gl.bindVertexArray(null);
    function plot(cam){
      gl.useProgram(ink);gl.bindVertexArray(pens);
      const u=k=>gl.getUniformLocation(ink,k);
      for(const k of ["eye","forward","right","up"])gl.uniform3fv(u(k),cam[k]);
      gl.uniform2fv(u("lens"),cam.lens);gl.uniform2f(u("viewport"),canvas.clientWidth,canvas.clientHeight);
      gl.uniform1f(u("orthoScale"),cam.ortho||0);
      gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,segments.length/7);
      gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.bindVertexArray(null);gl.useProgram(lit.prog);
    }
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clearColor(.90,.943,.976,1);
    api.stats={triangles,bytes,groups:meshes.length,shadowSize:size};
    return (cam,t)=>{
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      for(const key of ["eye","forward","right","up"])gl.uniform3fv(lit[key],cam[key]);
      gl.uniform2fv(lit.lens,cam.lens);
      gl.uniform1f(lit.seconds,t);
      gl.uniform1f(lit.orthoScale,cam.ortho||0);
      draw(lit,cam);api.stats.visibleTriangles=rendered;
      if(api.study.overlay)plot(cam);
      if(!api.frame){
        const status=gl.getError();
        if(status!==gl.NO_ERROR)throw Error("WebGL status "+status);
      }
      api.frame++;gl.flush();
    };
  }
