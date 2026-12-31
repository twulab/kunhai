/* Playback ranges for the two published, silent H.264 films. Keep the original
   files intact. Index only contiguous groups of frames that begin on an IDR.
   Never decode or re-encode video. Do not apply this to a different master. */
window.publicCut = async function (source) {
 const tour=source.size===22079588;
 if(!tour && source.size!==24513864)throw Error('Unknown source');
 const [start,cut,resume,end]=tour?[41804,2882,3096,3096]:[69179,4800,5064,5760];
 const srcData=new Uint8Array(await source.slice(0,start).arrayBuffer());
 const out=srcData.slice(), src=new DataView(srcData.buffer), dst=new DataView(out.buffer);
 const get=i=>src.getUint32(i),set=(i,x)=>dst.setUint32(i,x);
 const pos=type=>{
   const bytes=Array.from(type,c=>c.charCodeAt(0));
   for(let j=4;j<start-3;j++)if(bytes.every((b,k)=>srcData[j+k]===b))return j-4;
   throw Error('Invalid track')};
 const read=(tag,offset=16)=>{const i=pos(tag);return Array.from({length:(get(i)-offset)/4},(_,k)=>get(i+offset+k*4))};
 const select=a=>a.slice(0,cut).concat(a.slice(resume));
 const sizes=read('stsz',20),sync=read('stss'),offsets=[],table=read('ctts');
 for(let j=0;j<table.length;j+=2){if(table[j]>end)throw Error('Timing');for(let n=0;n<table[j];n++)offsets.push(table[j+1])}
 const sum=a=>a.reduce((x,y)=>x+y,0);
 if(sizes.length!==end||offsets.length!==end||!sync.includes(cut+1)||(!tour&&!sync.includes(resume+1))||sum(sizes)+start!==source.size)throw Error('Track version');
 const dur=tour?72050:229000;
 set(pos('mvhd')+24,dur);set(pos('tkhd')+28,dur);set(pos('mdhd')+24,tour?dur:2813952);set(pos('elst')+16,dur);
 const frames=select(sizes),n=frames.length,keys=sync.filter(k=>k<=cut||k>resume).map(k=>k>resume?k-(resume-cut):k);
 let i=pos('stts');
 const header=(type,bytes)=>{set(i,bytes);out.set(new TextEncoder().encode(type),i+4);set(i+8,0);i+=12};
 function box(tag,values){header(tag,12+values.length*4);for(const v of values){set(i,v);i+=4}}
 box('stts',[1,n,tour?25:512]);
 box('stss',[keys.length,...keys]);
 const runs=[];
 for(const delta of select(offsets)){if(runs.at(-1)===delta)runs[runs.length-2]++;else runs.push(1,delta)}
 box('ctts',[runs.length/2,...runs]);
 if(tour){const j=pos('sdtp')+12;header('sdtp',12+n);out.set(srcData.subarray(j,j+n),i);i+=n}
 box('stsc',[1,1,n,1]);box('stsz',[0,n,...frames]);box('stco',[1,start]);
 const limit=pos('stbl')+get(pos('stbl'));
 if(limit-i<12)throw Error('Index overflow');
 header('free',limit-i);out.fill(0,i,limit);
 if(tour)dst.setBigUint64(start-8,BigInt(16+sum(frames)));else set(start-8,8+sum(frames));
 return new Blob([out,source.slice(start,start+sum(sizes.slice(0,cut))),source.slice(start+sum(sizes.slice(0,resume)))],{type:'video/mp4'})
}
