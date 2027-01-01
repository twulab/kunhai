/* KUNHAI. Z-up local studies, no geographic transform. */
const V={
 add:(a,b)=>a.map((e,i)=>e+b[i]), sub:(a,b)=>a.map((e,i)=>e-b[i]),
 mul:(a,t)=>a.map(e=>e*t), dot:(a,b)=>a.reduce((r,e,i)=>r+e*b[i],0),
 cross:([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a], norm:a=>Math.hypot(...a),
 unit:a=>V.mul(a,1/(V.norm(a)||1)), mix:(a,b,t)=>a.map((e,i)=>e*(1-t)+b[i]*t)
};
function basis(eye,target){
 const n=V.unit(V.sub(target,eye)),u=V.unit(V.cross(n,[0,0,1])),v=V.cross(u,n);
 return [...u,...v,...n]
}
async function loadPacket(url){
 const blob=await fetch(url);if(!blob.ok)throw Error(url);
 const bytes=await new Response(blob.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const h=new DataView(bytes).getUint32(0,true),meta=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,h)));
 let offset=h+4;
 const rows=meta.map(([layer,name,count])=>{
   const buffer=new Uint8Array(bytes,offset,count*14);offset+=count*14
   return {buffer,layer,name,count}
 });
 if(offset!==bytes.byteLength)throw Error('Mesh packet length');
 return rows;
}
const common='#version 300 es\nprecision highp float;\n';
const core=common+[
'layout(location=0)in vec3 position;layout(location=1)in vec3 normal;',
'layout(location=2)in vec3 albedo;layout(location=3)in float surface;',
'layout(location=4)in vec4 transform;',
'uniform mat3 sunFrame;uniform float edge;uniform float lift;',
'vec3 place(vec3 p){float c=cos(transform.w),s=sin(transform.w);return vec3(mat2(c,s,-s,c)*p.xy,p.z);}',
'vec3 toShadow(vec3 point){return (point*sunFrame)/vec3(edge,edge,58.);}',
'vec3 world(){return vec3(transform.xy,lift)+place(position*.002*transform.z);}'
].join('\n');
const vertex=core+[
'uniform mat3 view;uniform vec3 eye;uniform vec2 focal;uniform float ortho;',
'out vec3 P,N,C;flat out float M;',
'void main(){P=world();N=place(normal);C=albedo;M=surface;vec3 p=(P-eye)*view;',
'gl_Position=ortho>0.?vec4(p.xy*focal/ortho,p.z/75.-1.,1.):vec4(p.xy*focal,p.z*1.00056-.084,p.z);}'
].join('\n');
const sky=common+[
'uniform sampler2D detail;uniform mat3 view;uniform vec3 sun;uniform vec2 focal;uniform float timeOfDay;uniform float night;',
'float grain(vec2 q){return texture(detail,q/256.).r;}',
'vec3 horizon(vec3 dir){',
'float v=clamp(dir.z*1.87+.01,0.,1.);',
'vec3 base=mix(vec3(.90,.923,.91),vec3(.28,.58,.79),pow(v,.64));',
'vec3 dusk=mix(vec3(1.,.719,.495),vec3(.253,.415,.59),pow(v,.62));',
'vec3 c=mix(base,dusk,timeOfDay);',
'float h=clamp(dot(dir,sun),0.,1.);',
'vec2 q=dir.xy/max(.03,dir.z+.12);',
'float f=grain(q*2.)*.54+grain(q*5.)*.24+grain(q*11.)*.14+grain(q*27.)*.08;',
'c=mix(c,vec3(1.,.997,.97)-timeOfDay*vec3(0.,.16,.29),smoothstep(.5,.77,f)*.49*smoothstep(-.03,.29,v));',
'if(night>.5)return mix(vec3(.153,.253,.358),vec3(.03,.062,.158),pow(v,.62))+.035*f;',
'return c+vec3(1.,.86,.67)*(pow(h,16.)*.19+pow(h,270.)*.31+pow(h,3800.)*.77);}'
].join('\n');
const shader=sky+[
'precision highp sampler2DShadow;',
'in vec3 P,N,C;flat in float M;out vec4 color;',
'uniform vec4 pools[8];uniform vec4 A,B,D;uniform float sectionY;uniform float planMode;uniform vec3 eye;uniform mat3 sunFrame;uniform float edge;uniform float lift;uniform sampler2DShadow sm;uniform vec2 texel;',
'float shadow(vec3 p,vec3 n){',
'vec3 q=((p+n*.022)*sunFrame)/vec3(edge,edge,58.)*.5+.5;',
'float d=max(abs(q.x-.5),abs(q.y-.5));',
'if(d>.499)return 1.;q.z-=.00019+.00022*(1.-abs(dot(n,sun)));',
'float s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){s+=texture(sm,q+vec3(texel*vec2(i,j)*.82,0.));}',
'return mix(s/9.,1.,smoothstep(.45,.499,d));}',
'void main(){',
'if(P.y<sectionY)discard;',
'vec3 n=normalize(N),viewDir=normalize(eye-P);if(dot(n,viewDir)<0.)n=-n;',
'float vis=shadow(P,n);vec3 base=C;',
'vec2 q=P.xy+P.z*vec2(.58,-.815);',
'float fleck=grain(q*178.)-.5, wash=grain(q*4.)-.5;',
'if(M==1.)base*=.97+.31*(grain(q*vec2(2.,59.))-.5)+.18*wash;',
// lawn: short strokes in two directions, clumps, a few dry patches
'else if(M==6.){float b=grain(q*vec2(150.,41.))*.5+grain(q.yx*vec2(131.,37.)+9.)*.5,m=grain(q*9.)*.6+grain(q*2.6)*.4;',
'base*=(.52+.96*b)*(.66+.70*m)*mix(vec3(1.04,1.,.90),vec3(.92,1.,.96),wash+.5);',
'base=mix(base,base*vec3(1.22,1.03,.80),smoothstep(.5,.9,grain(q*1.1))*.45)*vec3(.95,.90,.96);',
'n=normalize(n+vec3(b-.5,grain(q*149.+3.)-.5,0.)*.42);}',
'else if(M==8.){float s=grain(q*205.)*.6+grain(q*83.)*.4;base*=.86+.44*(s-.3)+.14*wash;n=normalize(n+vec3(s-.5,grain(q*190.+7.)-.5,0.)*.22);}',
'else if(M==3.)base*=clamp(.70+P.z*.055,.66,1.12)*(.80+.42*grain(q*5.3+P.z*3.));',
'else if(M==0.){base*=.975+.13*fleck+.09*wash;base*=.90+.10*smoothstep(-.02,.55,P.z+.25*grain(q*7.));}',
'vec3 skyLight=mix(vec3(.64,.72,.81),vec3(.51,.564,.698),timeOfDay);',
'vec3 ambient=skyLight*(.60+.38*max(n.z,0.))*(.88+.12*vis)+mix(vec3(.17,.155,.105),vec3(.20,.12,.06),timeOfDay)*(.5-.5*n.z);',
'float lambert=max(0.,dot(n,sun));if(M==3.)lambert=.20+.72*abs(dot(n,sun))+.55*pow(max(0.,dot(-viewDir,sun)),3.);',
'vec3 warm=mix(vec3(1.,.87,.705),vec3(1.,.57,.27),timeOfDay);',
'vec3 direct=warm*vis*(1.44+timeOfDay*.48)*lambert;',
'vec3 a0=P-A.xyz,b0=P-B.xyz,d0=P-D.xyz;',
'float lit=A.w/(1.+dot(a0,a0))+B.w/(1.+dot(b0,b0))+D.w/(1.+dot(d0,d0));',
'vec3 indirect=vec3(1.,.704,.43)*lit*(1.-vis*.8)*(1.+.18*timeOfDay);',
'vec3 rgb=base*sqrt(ambient*ambient*(1.-night*.845)+direct*(1.-night*.942)+indirect*(1.+night*.83));float a=1.;',
'float spec=pow(max(0.,dot(normalize(viewDir+sun),n)),M==2.?54.:28.);',
'if(M==2.)rgb+=warm*spec*.31*vis*(1.-night)+vec3(.033,.045,.064)*max(.0,reflect(-viewDir,n).z);',
'if(night>.5){float pool=0.;',
'for(int j=0;j<8;j++){vec3 q=pools[j].xyz-P;pool+=pools[j].w/(1.+dot(q,q)*1.34);}',
'rgb=rgb*vec3(.78,.89,1.16)+base*(lit*vec3(.62,.32,.08)+pool*vec3(.99,.674,.235));}',
'if(M==5.)rgb=vec3(1.,.927,.789);',
'if(M==9.){vec3 r=reflect(-viewDir,n);rgb=mix(vec3(.24,.39,.4),vec3(.84,.85,.77),smoothstep(-.6,.46,r.z))+.056*sin(r.x*60.);}',
'if(M==10.)rgb*=1.+.055*fleck+.065*sin(P.z*330.);',
'if(M==4.||M==7.){',
'if(M==7.){vec2 t=P.xy*vec2(4.1,23.);n=normalize(n+vec3(grain(t)-.5,grain(t.yx)-.5,0.)*.15);}',
'float fr=pow(1.-max(0.,dot(n,viewDir)),3.);vec3 refl=reflect(-viewDir,n);',
'vec3 skyCol=horizon(refl);',
'skyCol=mix(vec3(.14,.25,.225),skyCol,smoothstep(-.05,.28,refl.z+.113*grain(refl.xy*44.)));',
'rgb=mix(rgb*.66,skyCol,.24+.66*fr)+1.6*warm*pow(max(0.,dot(refl,sun)),420.)*vis*(1.-night);',
'a=M==7.?.91:.34+.42*fr;}',
'float fog=smoothstep(13.,85.,distance(eye,P))*(1.-planMode);',
'rgb=mix(rgb,mix(mix(vec3(.80,.87,.89),vec3(.89,.77,.66),timeOfDay),vec3(.09,.17,.245),night),fog*.50);',
'rgb=rgb/(1.+max(vec3(0.),rgb-.80)*.50);',
'if(planMode<.5&&M!=5.){rgb=clamp(rgb,0.,1.);rgb=mix(rgb,rgb*rgb*(3.-2.*rgb),.34-.24*night);float l=dot(rgb,vec3(.2126,.7152,.0722));rgb=mix(vec3(l),rgb,1.06);}',
'if(planMode>.5)rgb=mix(vec3(dot(rgb,vec3(.26,.65,.09))),rgb,.24)*.81+.114;',
'if(sectionY> -59.9&&P.y-sectionY<.043)rgb=vec3(.98,.39,.136);',
'color=vec4(rgb,a);}'
].join('\n');
class Gallery {
 constructor(canvas,model,grove,info){
 const g=this.g=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
 if(!g)throw Error('WebGL 2');
 this.info=info;this.time=0;this.plan=false;this.explode=0;this.section=null;this.off=new Set();this.rows=[];this.canvas=canvas;this.dirty=true;
 this.edge=Math.max(...info.extent)+7;
 const program=(vs,fs)=>{
  const p=g.createProgram();
  for(const [type,src] of [[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){
   const s=g.createShader(type);g.shaderSource(s,src);g.compileShader(s);
   if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));
   g.attachShader(p,s);g.deleteShader(s)
  }
  g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));
  const u={};for(let i=0;i<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i++){let k=g.getActiveUniform(p,i).name;u[k]=g.getUniformLocation(p,k)}
  return {p,u}
 };
 this.lamp=program(core+'\nout float sy;void main(){sy=world().y;gl_Position=vec4(toShadow(world()),1.);}',common+'in float sy; uniform float sectionY;void main(){if(sy<sectionY)discard;}');
 this.paint=program(vertex,shader);
 this.sky=program(common+'out vec2 xy;void main(){xy=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(xy,1.,1.);}',sky+'\nin vec2 xy;out vec4 color;void main(){vec3 dir=normalize(view*vec3(xy/focal,1.));color=vec4(horizon(dir),1.);}');
 for(const row of [...model,...grove]){
   const {buffer,name,layer,count}=row;
   const vao=g.createVertexArray();g.bindVertexArray(vao);
   const data=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,data);g.bufferData(g.ARRAY_BUFFER,buffer,g.STATIC_DRAW);
   function attr(i,n,type,norm,stride,offset){
     g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,type,norm,stride,offset);
   }
   attr(0,3,g.SHORT,false,14,0);attr(1,3,g.BYTE,true,14,6);
   attr(2,3,g.UNSIGNED_BYTE,true,14,9);attr(3,1,g.UNSIGNED_BYTE,false,14,12);
   const list=typeof name==='number'?info.instances[name]:[[0,0,1,0]];
   const instance=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,instance);
   g.bufferData(g.ARRAY_BUFFER,new Float32Array(list.flat()),g.STATIC_DRAW);
   attr(4,4,g.FLOAT,false,16,0);g.vertexAttribDivisor(4,1);
   this.rows.push({vao,name,layer,count,n:list.length})
 }
 g.bindVertexArray(null);
 const sz=this.sz=Math.min(g.getParameter(g.MAX_TEXTURE_SIZE),Math.min(innerWidth,innerHeight)<500?1536:2048);
 const texture=(slot,filter)=>{
  g.activeTexture(g.TEXTURE0+slot);const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,filter);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);return t
 };
 const sm=texture(0,g.LINEAR);
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_FUNC,g.LEQUAL);
 for(const a of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,a,g.CLAMP_TO_EDGE);
 g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,sz,sz,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);
 const fb=this.fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);
 g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,sm,0);
 g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);
 if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('Shadow target');
 g.bindFramebuffer(g.FRAMEBUFFER,null);texture(1,g.LINEAR_MIPMAP_LINEAR);
 let r=7981;
 const values=Uint8Array.from({length:256*256},()=>{r=(Math.imul(1664525,r)+1013904223)>>>0;return r>>>24});
 g.texImage2D(g.TEXTURE_2D,0,g.R8,256,256,0,g.RED,g.UNSIGNED_BYTE,values);g.generateMipmap(g.TEXTURE_2D);
 g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthFunc(g.LEQUAL);
 this.frames=0;
 }
 render(cam){
  const g=this.g,c=this.canvas,w=c.clientWidth,h=c.clientHeight;
  if(!w||!h)return;
  const dpr=Math.min(2,devicePixelRatio,Math.sqrt(2457600/(w*h)));
  if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
  const sun=V.unit(this.time===1?[.85,-.56,.31]:[-.84,-.58,.682]);
  const frame=basis(sun,[0,0,0]),eye=cam.eye,view=basis(eye,cam.to);
  const fy=this.plan?1:1/Math.tan(cam.fov*Math.PI/360);let uniforms;
  const bind=program=>{
   const {p,u}=program;g.useProgram(p);uniforms=u;
   if(u.planMode)g.uniform1f(u.planMode,+this.plan);
   if(u.ortho)g.uniform1f(u.ortho,this.plan?cam.half:0);
   if(u.night)g.uniform1f(u.night,+(this.time===2));
   if(u.timeOfDay)g.uniform1f(u.timeOfDay,+(this.time===1));
   if(u.sunFrame)g.uniformMatrix3fv(u.sunFrame,false,frame);
   if(u.edge)g.uniform1f(u.edge,this.edge);
   if(u.view){
    g.uniformMatrix3fv(u.view,false,view);g.uniform2f(u.focal,fy*h/w,fy);
    g.uniform3fv(u.sun,sun);g.uniform1i(u.detail,1)
   }
   if(u.eye)g.uniform3fv(u.eye,eye);
   if(u.sm){
    g.uniform4fv(u['pools[0]'],this.info.pools);
    const lamps={E:[[3.86,2.56,2.318,1.1],[9.3,1.71,2.57,.82],[-3.,2.,2.3,.56]],
      F:[[0,1.52,3.3,.64],[1.7,.86,3.6,.3],[-1.7,.86,3.6,.3]],
      G:[[0.,.15,3.33,.34],[-.65,17.9,3.1,.79],[0.,0.,1.,0.]],
      H:[[-1.4,.4,1.9,.61],[3.58,1.06,1.87,.6],[-3.4,0,1.95,.51]],
      I:[[.7,-1.,1.89,.59],[2.34,-1.17,1.9,.4],[-2.86,.55,1.9,.44]],
      J:[[0.,-1.16,2.42,3.15],[9.49,-.87,2.48,2.76],[-9.5,-.88,2.48,2.76]],
      K:[[0,2,2.34,.42],[3.74,1.55,3.61,.52],[-3.74,1.55,3.61,.52]]}[this.info.zone];
    for(let i=0;i<3;i++)g.uniform4fv(u[['A','B','D'][i]],lamps[i]);
    g.uniform1i(u.sm,0);g.uniform2f(u.texel,1/this.sz,1/this.sz)}
  };
  const draw=glass=>{
   for(const i of this.rows){
    if(this.off.has(i.layer)||glass!==(i.name==='glass'))continue;
    if(this.plan&&(i.layer==='plant'||i.layer==='roof'))continue;
    const subject=!['site','plant'].includes(i.layer);
    if(uniforms.lift)g.uniform1f(uniforms.lift,(this.info.lift[i.layer]||0)*this.explode);
    if(uniforms.sectionY)g.uniform1f(uniforms.sectionY,subject&&this.section!==null?this.section:-64);
    g.bindVertexArray(i.vao);g.drawArraysInstanced(g.TRIANGLES,0,i.count,i.n)
   }
   g.bindVertexArray(null)
  };
  if(this.dirty){
   g.enable(g.DEPTH_TEST);g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.viewport(0,0,this.sz,this.sz);
   g.clear(g.DEPTH_BUFFER_BIT);bind(this.lamp);draw(false);
   g.bindFramebuffer(g.FRAMEBUFFER,null);this.dirty=false;
  }
  g.viewport(0,0,c.width,c.height);g.clear(g.DEPTH_BUFFER_BIT|g.COLOR_BUFFER_BIT);
  g.disable(g.DEPTH_TEST);bind(this.sky);g.drawArrays(g.TRIANGLES,0,3);
  g.enable(g.DEPTH_TEST);bind(this.paint);draw(false);
  g.enable(g.BLEND);g.depthMask(false);draw(true);g.depthMask(true);g.disable(g.BLEND);this.frames++;
 }
}
export {Gallery,loadPacket,V,basis};

