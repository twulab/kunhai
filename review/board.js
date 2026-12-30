// Read the validated, uncompressed tabletop GLB directly. Static frames only.
export async function board(canvas){
 const res=await fetch('/review/A2-01_tabletop_1-200.glb'),buf=await res.arrayBuffer(),view=new DataView(buf)
 if(view.getUint32(0,true)!==0x46546c67)throw Error('GLB')
 const len=view.getUint32(12,true),g=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,len)))
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true})
 if(!gl)throw Error('WebGL unavailable')
 const p=gl.createProgram()
 function shader(type,src){const h=gl.createShader(type);gl.shaderSource(h,src);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 shader(gl.VERTEX_SHADER,`attribute vec3 pos,normal;uniform vec2 scale;uniform mat3 rot;varying vec3 n;
 void main(){vec3 v=rot*(pos-vec3(0.,.01,0.));gl_Position=vec4(v.xy*scale,-v.z,1.);n=rot*normal;}`)
 shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 n;uniform vec4 color;
 void main(){vec3 N=normalize(n);vec3 l=normalize(vec3(-.35,.86,.55));float diff=max(0.,dot(N,l));float spec=pow(max(0.,dot(N,normalize(l+vec3(0.,0.,1.)))),32.);vec3 outColor=color.rgb*(.31+.66*diff)+.055*spec;gl_FragColor=vec4(pow(outColor,vec3(.4545)),color.a);}`)
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
 gl.useProgram(p)
 const attr=['pos','normal'].map(k=>gl.getAttribLocation(p,k)),[scale,rot,color]=['scale','rot','color'].map(k=>gl.getUniformLocation(p,k))
 function buffer(i,target){const a=g.accessors[i],v=g.bufferViews[a.bufferView],b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,new Uint8Array(buf,28+len+(v.byteOffset||0)+(a.byteOffset||0),v.byteLength),gl.STATIC_DRAW);return b}
 const objs=g.nodes.map(n=>{const m=g.meshes[n.mesh].primitives[0];return {attr:[m.attributes.POSITION,m.attributes.NORMAL].map(i=>buffer(i,gl.ARRAY_BUFFER)),ix:buffer(m.indices,gl.ELEMENT_ARRAY_BUFFER),count:g.accessors[m.indices].count,c:g.materials[m.material].pbrMetallicRoughness.baseColorFactor}}).sort((a,b)=>b.c[3]-a.c[3])
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
 let yaw,pitch,size,frame=0
 function reset(){yaw=.16;pitch=.91;size=1}
 reset()
 function paint(){
 const d=Math.min(devicePixelRatio,2),w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d)
 if(!w||!h||canvas.hidden)return
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 gl.viewport(0,0,w,h);gl.clearColor(.034,.13,.21,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 let a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),s=Math.sin(pitch),k=Math.min(w/.353,h/.201)*size
 gl.uniform2f(scale,k/w,k/h);gl.uniformMatrix3fv(rot,false,[a,s*b,-c*b,0,c,s,b,-s*a,c*a])
 for(const obj of objs){obj.attr.forEach((v,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.enableVertexAttribArray(attr[i]);gl.vertexAttribPointer(attr[i],3,gl.FLOAT,false,0,0)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,obj.ix);gl.uniform4fv(color,obj.c);gl.drawElements(gl.TRIANGLES,obj.count,gl.UNSIGNED_SHORT,0)}
 canvas.dataset.meshes=objs.length
 }
 function request(){cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)}
 return {paint,reset,pause(){cancelAnimationFrame(frame)},turn(x,y){yaw+=x*.009;pitch=Math.min(1.571,Math.max(.1,pitch+y*.009));request()},zoom(f){size=Math.min(8,Math.max(.4,size*f));request()}}
}
