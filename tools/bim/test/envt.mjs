import {createCanvas} from 'gl'; const {Engine,T}=await import('/home/user/work/site/src/engine.js');
const W=256,c=createCanvas(W,W); c.style={}; c.addEventListener=()=>{}; globalThis.window={}; const en=new Engine(c,{low:true}); en.size(W,W,1); en.sun.intensity=0;
const s=new T.Mesh(new T.SphereGeometry(1,64,64),new T.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.05})); en.scene.add(s); en.r.toneMapping=T.NoToneMapping; en.r.toneMappingExposure=1; en.scene.environmentIntensity=.1;
const C=[[3,-4,2],[-4,1,1.5],[0,5,3]]; const P={top:[-.35,-.55,.9],N:[-.2,1,.42],E:[1,-.1,.35],W:[-1,-.25,.25]};
for(const p of C){en.cam.position.set(...p).setLength(40);en.cam.fov=3.2;en.cam.near=10;en.cam.far=80;en.cam.lookAt(0,0,0);en.cam.updateProjectionMatrix();en.cam.updateMatrixWorld();en.draw();const gl=en.r.getContext(),px=new Uint8Array(W*W*4);gl.readPixels(0,0,W,W,gl.RGBA,gl.UNSIGNED_BYTE,px);
 const at=d=>{const D=new T.Vector3(...d).normalize(),n=D.clone().add(en.cam.position.clone().normalize()).normalize(),q=n.clone().project(en.cam);const x=Math.round((q.x+1)/2*W),y=Math.round((q.y+1)/2*W);const i=(y*W+x)*4;return [x,y,px[i],px[i+1],px[i+2]].join()};
 let b=[0];for(let i=0;i<W*W;i++)if(px[i*4]>b[0])b=[px[i*4],i%W,i/W|0]; console.log('cam',p.join(),'brightest',b.join(),Object.entries(P).map(([k,d])=>k+':'+at(d)).join('  '));}
