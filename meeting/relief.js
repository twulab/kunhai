import {SITE,meshes,boundary,siteColors} from './site.js'
export function siteEngine(canvas){
const $=()=>canvas,section=false,sectionX=0,view='orbit',axes=[]
let w=1,h=1,cx=0,cy=0,radius=0,target,cam,renderer,project,lastOrbitSize=''
const canvasSize=()=>{},bounds=()=>[Math.max(1,w-36),Math.max(1,h-30)]
const rad=Math.PI/180,dot=(u,v)=>u.reduce((a,b,i)=>a+b*v[i],0),combine=(u,v,k)=>u.map((a,i)=>a+k*v[i]);
function basis(){
 let a=cam.yaw*rad,b=cam.pitch*rad,c=cam.roll*rad,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cc=Math.cos(c),sc=Math.sin(c);
 let forward=[sa*cb,ca*cb,sb],right=[ca,-sa,0],up=[-sa*sb,-ca*sb,cb];
 return [right.map((v,i)=>cc*v-sc*up[i]),up.map((v,i)=>cc*v+sc*right[i]),forward]
}
function initScene(){
 const gl=$('scene').getContext('webgl2',{alpha:true,antialias:true});
 if(!gl)throw Error('WebGL2');
 const pr=gl.createProgram();
 function shader(type,s){let a=gl.createShader(type);gl.shaderSource(a,s);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));gl.attachShader(pr,a)}
 shader(gl.VERTEX_SHADER,`#version 300 es
 layout(location=0) in vec3 pos;
 uniform vec3 eye,u,v,d; uniform vec4 view;
 out vec3 p;
 void main(){p=pos;vec3 q=p-eye;float t=dot(d,q);
 gl_Position=vec4(dot(u,q)*view.x+t*view.z,dot(v,q)*view.y+t*view.w,1.00002*t-.12,t);}`);
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec3 p;out vec4 color;uniform vec3 tint;uniform float cut,guide;
 void main(){if(p.x>cut)discard;
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 float shade=.67+.33*abs(n.z)+.1*n.x;
 vec3 base=tint*shade;
 if(guide>0.&&p.z<.52){
  vec2 delta=max(fwidth(p.xy),vec2(.0001));
  vec2 a=abs(fract(p.xy+.5)-.5)/delta;
  vec2 b=5.*abs(fract(p.xy*.2+.5)-.5)/delta;
  float k=(.12*(1.-smoothstep(.0,1.,min(a.x,a.y)))+.23*(1.-smoothstep(.0,1.5,min(b.x,b.y))))*(1.-smoothstep(.05,.6,max(delta.x,delta.y)));
  base=mix(base,vec3(.08,.11,.14),k);
 }
 color=vec4(p.x>cut-.7?vec3(.882,.114,.141):base,1.);}`);
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
 gl.useProgram(pr);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 const loc=n=>gl.getUniformLocation(pr,n);
 const vaos=meshes.map(({a,b},j)=>{
  let vao=gl.createVertexArray();gl.bindVertexArray(vao);
  for(let [type,value] of [[gl.ARRAY_BUFFER,a],[gl.ELEMENT_ARRAY_BUFFER,b]]){gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,value,gl.STATIC_DRAW)}
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
  return {vao,n:b.length,color:siteColors[j].match(/../g)}
 });
 return (eye,u,v,d,f,x,y)=>{
  let c=gl.canvas;gl.viewport(0,0,c.width,c.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  for(let [key,val] of Object.entries({eye,u,v,d}))gl.uniform3fv(loc(key),val);
  gl.uniform4f(loc('view'),2*f/w,2*f/h,2*x/w-1,1-2*y/h);
  gl.uniform1f(loc('cut'),section?sectionX:1e4);gl.uniform1f(loc('guide'),cam.z<24?1:0);
  vaos.forEach(({vao,n},i)=>{gl.bindVertexArray(vao);gl.uniform3fv(loc('tint'),siteColors[i].slice(1).match(/../g).map(v=>parseInt(v,16)/255));gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0)})
 }
}
function orbitDraw(){
 if(!renderer)renderer=initScene();
 canvasSize($('scene'));
 let [u,v,d]=basis(),fit=bounds(),f=h/(2*Math.tan((view==='orbit'?18:34)*rad)),x=w/2,y=h/2;
 if(view==='orbit'){
  if(lastOrbitSize!==w+'x'+h&&target[0]===SITE.center[0])radius=0;
  lastOrbitSize=w+'x'+h;
  if(!radius){
   let c=SITE.center.concat(0);
   let pts=boundary.map(([a,b])=>[a-c[0],b-c[1],0]);
   radius=Math.max(...pts.map(p=>Math.max(2*Math.abs(dot(p,u))*f/fit[0],2*Math.abs(dot(p,v))*f/fit[1])-dot(p,d)))*1.01;
  }
  let eye=combine(target,d,-radius);[cam.x,cam.y,cam.z]=eye;
  let pr=boundary.map(([a,b])=>{let p=[a-SITE.center[0],b-SITE.center[1],0],t=radius+dot(p,d);return [dot(p,u)*f/t,-dot(p,v)*f/t]});
  if(radius>280&&target[0]===SITE.center[0]){
   let box=[0,1].map(i=>(Math.max(...pr.map(p=>p[i]))+Math.min(...pr.map(p=>p[i])))*.5);
   x=cx-box[0];y=cy-box[1]
  }else y=cy
 }
 let eye=[cam.x,cam.y,cam.z];
 project=p=>{let q=[p[0]-eye[0],p[1]-eye[1],.62-eye[2]],t=dot(q,d);
  if(t<.06||section&&p[0]>sectionX)return [-9999,-9999];
  return [x+dot(q,u)*f/t,y-dot(q,v)*f/t]
 };
 renderer(eye,u,v,d,f,x,y);
 axes.forEach((a,i)=>{let o=$('ax'+i);if(o)o.value=fmt(Object.values(cam)[i],i<3?2:1)+(i<3?' m':'°')})
}

return function(pose){
 w=canvas.clientWidth;h=canvas.clientHeight;cx=w/2;cy=h/2
 cam={yaw:pose.yaw,pitch:pose.pitch,roll:0}
 target=pose.xy.concat(0);radius=pose.r
 if(!radius||lastOrbitSize!==w+'x'+h){radius=0;target=SITE.center.concat(0);orbitDraw();pose.base=radius}
 target=pose.xy.concat(0);radius=pose.r||pose.base/pose.zoom
 orbitDraw();return project
}
}
