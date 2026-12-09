// final.stl -> v2/kaz.bin (meshopt sıkıştırmalı). kullanım: node kaz-cevir.mjs <stl>
// kaz uzayı: px (boy 1263), X gaga yönü, Y yukarı, Z yan; int16 = px*16
import fs from 'fs';import {createRequire} from 'module';const rq=createRequire(process.env.MODUL+'/');
const {MeshoptSimplifier:M,MeshoptEncoder:E}=rq('meshoptimizer');await M.ready;await E.ready;
const b=fs.readFileSync(process.argv[2]),n=b.readUInt32LE(80),map=new Map(),V=[],I=[];let mn=[9,9,9],mx=[-9,-9,-9];
for(let i=0;i<n;i++){const t=[];for(let k=0;k<3;k++){const o=84+i*50+12+k*12,a=[0,4,8].map(d=>b.readFloatLE(o+d)),p=[-a[1],a[2],-a[0]],key=p.map(v=>Math.round(v*2e6)).join();let q=map.get(key);if(q===undefined){q=V.length;map.set(key,q);V.push(p);p.forEach((v,c)=>{mn[c]=Math.min(mn[c],v);mx[c]=Math.max(mx[c],v)})}t.push(q)}if(t[0]!==t[1]&&t[1]!==t[2]&&t[0]!==t[2])I.push(...t)}
const s=1263/(mx[1]-mn[1]);
let bx=[9,-9],bz=[9,-9];for(const p of V)if(p[1]<mn[1]+.06*(mx[1]-mn[1])){bx=[Math.min(bx[0],p[0]),Math.max(bx[1],p[0])];bz=[Math.min(bz[0],p[2]),Math.max(bz[1],p[2])]}
const cx=(bx[0]+bx[1])/2,cz=(bz[0]+bz[1])/2,P=new Float32Array(V.length*3),N=new Float32Array(V.length*3);V.forEach((p,i)=>P.set([(p[0]-cx)*s,(p[1]-mn[1])*s,(p[2]-cz)*s],i*3));
for(let t=0;t<I.length;t+=3){const [a,c,d]=[I[t]*3,I[t+1]*3,I[t+2]*3],e=[0,1,2].map(k=>P[c+k]-P[a+k]),f=[0,1,2].map(k=>P[d+k]-P[a+k]),x=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];for(const q of [a,c,d])for(let k=0;k<3;k++)N[q+k]+=x[k]}
let [J,err]=M.simplify(new Uint32Array(I),P,3,66000*3,.01,[]);
const [remap,cnt]=M.compactMesh(J);const Q=new Int16Array(cnt*4),R=new Int8Array(cnt*4);
for(let i=0;i<V.length;i++){const r=remap[i];if(r===0xffffffff)continue;const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;Q.set([0,1,2].map(k=>Math.round(P[i*3+k]*16)),r*4);R.set([0,1,2].map(k=>Math.round(N[i*3+k]/l*127)),r*4)}
// önbellek sırası
const [rm,c2]=E.reorderMesh(J,true,true);const Q2=new Int16Array(c2*4),R2=new Int8Array(c2*4);for(let i=0;i<cnt;i++){const r=rm[i];if(r===0xffffffff)continue;Q2.set(Q.subarray(i*4,i*4+4),r*4);R2.set(R.subarray(i*4,i*4+4),r*4)}
const F=Float32Array.from({length:c2*3},(_,i)=>Q2[(i/3|0)*4+i%3]);let [K]=M.simplify(J,F,3,15000*3,.02,[]);const u8=a=>new Uint8Array(a.buffer,a.byteOffset,a.byteLength);
const ea=E.encodeVertexBuffer(u8(Q2),c2,8),eb=E.encodeVertexBuffer(u8(R2),c2,4),ec=E.encodeIndexBuffer(u8(J),J.length,4),ed=E.encodeIndexBuffer(u8(K),K.length,4);
fs.writeFileSync('../v2/kaz.bin',Buffer.concat([Buffer.from(new Uint32Array([c2,J.length,ea.length,eb.length,ec.length,K.length,ed.length]).buffer),ea,eb,ec,ed]));
fs.writeFileSync(process.argv[3],Buffer.concat([Buffer.from(new Uint32Array([c2,J.length]).buffer),u8(Q2),u8(R2),u8(J)]));
console.log({tri:J.length/3,v:c2,err,lod:K.length/3,bytes:28+ed.length+ea.length+eb.length+ec.length,x:[(mn[0]-cx)*s,(mx[0]-cx)*s].map(Math.round),z:[(mn[2]-cz)*s,(mx[2]-cz)*s].map(Math.round)});
