// Original concept geometry. X is noseward, Y is up, Z is starboard.
function createWhale(canvas,lost){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,failIfMajorPerformanceCaveat:true})
 if(!gl)throw Error('2D')
 canvas.onwebglcontextlost=lost
 let prog=gl.createProgram()
 function attach(type,code){let s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('2D');gl.attachShader(prog,s)}
 attach(gl.VERTEX_SHADER,`
 attribute vec3 pos,norm,col;attribute float part;
 uniform float yaw,tm,greet,blink,shy;
 varying vec3 c; varying vec2 skin;
 void main(){
 vec3 p=pos,n=norm;skin=vec2(pos.x,part==0.?pos.y:99.);float wave=sin(tm*3.8);
 float tail=clamp((-p.x-12.)/39.,0.,1.);
 p.y+=tail*tail*wave*8.;
 if(part==1.)p.y+=sin(tm*3.8-1.)*abs(p.z-25.*sign(p.z))*.34;
 if(part==2.&&max(blink,greet)>.84)p=vec3(0.);else if(part==2.)p.y=mix(p.y,3.,max(.94*blink,greet));
 if(part==3.&&greet<.5&&blink<.85)p=vec3(15.,0.,0.);
 if(part==4.){if(greet<.5)p=vec3(15.,0.,0.);else p.x+=sin(tm*9.+p.y*.2);}
 float look=smoothstep(.26,.36,fract(tm/5.6))*(1.-smoothstep(.53,.65,fract(tm/5.6)));
 if(part==6.)p.y+=look*1.85-shy*2.+greet*1.6;
 if(part==2.){p.z+=sign(p.z)*look*.85;p.y+=look*.6;}
 if(part==5.)p.y+=(p.y+7.)*shy*.23;
 p.y+=(p.y+12.)*.017*sin(tm*1.65);
 float a=yaw+.07*sin(tm*1.8);
 mat2 rot=mat2(cos(a),sin(a),-sin(a),cos(a));
 p.xz=rot*p.xz;n.xz=rot*n.xz;
 if(part==2.||part==3.||part==5.||part==6.){
   vec2 normal=rot*vec2(.74,.68*sign(pos.z));
   if(normal.y<.13)p=vec3(0.);
 }
 mat2 tilt=mat2(.998,-.06,.06,.998);
 p.yz=tilt*p.yz;n.yz=tilt*n.yz;
 p.y+=2.2*sin(tm*1.65)-5.;
 gl_Position=vec4(p.x/70.,p.y/53.,-p.z/110.,1.);
 float l=max(0.,dot(n,normalize(vec3(-.32,.84,.55))));
 c=(part==2.||part==3.||part==6.?col:col*(.62+.51*l)+vec3(.13,.29,.32)*pow(1.-abs(n.z),3.)+vec3(.55)*pow(l,22.));if(part==0.&&col.r<.9)c+=vec3(.05,.07,.12)*max(0.,n.y);if(col.r>.9&&part<2.)c=mix(c,vec3(.8,.94,1.),.8);if(part==5.)c=mix(vec3(.99,.71,.66),vec3(1.,.45,.4),shy);
 }`)
 attach(gl.FRAGMENT_SHADER,'precision mediump float; varying vec3 c; varying vec2 skin; void main(){vec3 tone=c;if(skin.y< -14.&&skin.x>13.){float u=skin.x+.74*skin.y;float lines=min(abs(u-4.),min(abs(u-10.),abs(u-16.)));float mask=smoothstep(-29.,-24.,skin.y)*(1.-smoothstep(-19.,-14.,skin.y));tone=mix(tone,vec3(.29,.65,.85),mask*(1.-smoothstep(.2,1.,lines))*.68);}gl_FragColor=vec4(tone,1.);}')
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error('2D')
 gl.useProgram(prog)
 const buf=[],blue=[.14,.59,.99],white=[.97,1,.96],ink=[.01,.07,.16]
 function loft(rows,color,part=0,N=12){
 const vertex=(i,j)=>{
 let [x,y,z,h,w]=rows[i],a=j*2*Math.PI/N,b=Math.cos(a),c=Math.sin(a)
 let before=rows[Math.max(0,i-1)],after=rows[Math.min(i+1,rows.length-1)]
 let nx=(before[3]-after[3])/Math.max(.01,after[0]-before[0]),len=Math.hypot(nx,b,c)
 buf.push(x,y+h*b,z+w*c,nx/len,b/len,c/len,...(color===blue&&b<-.42?white:color),part)
 }
 for(let i=1;i<rows.length;i++)for(let j=0;j<N;j++){
 vertex(i-1,j);vertex(i,j);vertex(i,j+1);vertex(i-1,j);vertex(i,j+1);vertex(i-1,j+1)}
 }
 const ball=(x,y,z,r,color,p)=>loft([-1,-.7,0,.7,1].map(q=>[x+q*r,y,z,r*Math.sqrt(1-q*q),r*Math.sqrt(1-q*q)]),color,p,7)
 const pink=[1,.63,.59]
 loft([[-43,11,0,1,1],[-38,6,0,5,5],[-30,-2,0,8,9],[-22,-5,0,15,15],[-12,-4,0,24,23],[-1,-2,0,31,29],[5,-1,0,34,31],[11,0,0,35,33],[17,.5,0,34.8,32.8],[23,1,0,34,32],[33,1,0,30,29],[41,1,0,24,23],[47,1,0,17,17],[51,1,0,9,9],[52.5,1,0,0,0]],blue,0,24)
 for(let s of [-1,1]){
 loft([[-59,23,s*20,0,0],[-57,21,s*18,4,6],[-52,16,s*12,6,10],[-46,14,s*8,5,9],[-39,8,0,3,4]],blue)
 loft([[-19,-21,s*36,0,0],[-17,-20,s*35,4,5],[-11,-17,s*34,6,7],[-3,-12,s*30,7,7],[5,-9,s*27,5,5],[9,-8,s*23,0,0]],blue,1)
 // Face patches follow the curved forehead, including the catchlights.
 function patch(y,z,h,w,lift,color,id){
  const add=(a,r)=>{
   let Y=y+Math.cos(a)*h*r,Z=z+Math.sin(a)*w*r
   let x=11+41.5*Math.sqrt(Math.max(.001,1-((Y-1)/35)**2-(Z/34)**2))+lift
   buf.push(x,Y,Z,.78,0,.62*s,...color,id)
  }
  for(let k=0;k<24;k++){add(0,0);add(k*Math.PI/12,1);add((k+1)*Math.PI/12,1)}
 }
 patch(3,s*19,8.4,6.6,1.65,[.03,.16,.41],2)
 patch(2.8,s*19,7.75,6,2.5,[.06,.43,.85],2)
 patch(3.9,s*19,7.15,5.8,3.1,ink,2)
 loft(Array.from({length:10},(_,j)=>{
   let z=24-j*.88,y=14+Math.sin(j*Math.PI/9)*1.9
   return [12.4+41.5*Math.sqrt(1-(z/34)**2-((y-1)/35)**2),y,z*s,1.18,1.36]
 }),[.04,.19,.41],6,7)
 patch(6,s*17.6,2.7,2.1,3.8,white,2)
 patch(1,s*20.4,1.18,1.03,3.8,white,2)
 patch(-8,s*22,2.6,4.4,1.6,pink,5)
 for(let j=0;j<9;j++){
  const z=24-j*1.25,y=2+3.5*Math.sin(j*Math.PI/8)
  ball(12.4+41.5*Math.sqrt(1-(z/34)**2),y,z*s,1.55,ink,3)
 }
 loft([[49.4,-4,12],[50.4,-6.6,9],[51,-7.5,5],[51.6,-8,0]].map(([x,y,z])=>[x,y,z*s,1.24,1.3]),ink,0,8)
 for(let i=0;i<7;i++)ball(12+s*i*2.6,34+5*i-.6*i*i,s*i,1.8,white,4)
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(buf),gl.STATIC_DRAW)
 ;['pos','norm','col','part'].forEach((name,i)=>{const at=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,i===3?1:3,gl.FLOAT,false,40,12*i)})
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0)
 const uni=['tm','yaw','greet','blink','shy'].map(n=>gl.getUniformLocation(prog,n))
 canvas.dataset.triangles=buf.length/30
 return (t,a,g,shy=false,wink=false)=>{gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);[t,a,g?1:0,wink?1:Math.max(0,1-Math.abs(t%4.3-1.98)*8),shy?1:0].forEach((x,i)=>gl.uniform1f(uni[i],x));gl.drawArrays(gl.TRIANGLES,0,buf.length/10)}
}

export {createWhale};
