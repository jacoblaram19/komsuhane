// Poly Haven "old_military_compressor" (CC0) -> v3/komp.bin
import fs from 'fs';import {createRequire} from 'module';const rq=createRequire(process.env.MODUL+'/');const {MeshoptSimplifier:M,MeshoptEncoder:E}=rq('meshoptimizer');await M.ready;await E.ready;
const D=process.argv[2],g=JSON.parse(fs.readFileSync(D+'/c.gltf')),b=fs.readFileSync(D+'/c.bin');
const oku=(i)=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3}[a.type],C={5126:Float32Array,5125:Uint32Array,5123:Uint16Array}[a.componentType];return new C(b.buffer.slice(b.byteOffset+(v.byteOffset||0)+(a.byteOffset||0),b.byteOffset+(v.byteOffset||0)+(a.byteOffset||0)+a.count*n*C.BYTES_PER_ELEMENT))};
const P=[],N=[],U=[],I=[];for(const nd of g.nodes){if(nd.mesh===undefined)continue;const t=nd.translation||[0,0,0];if(nd.rotation||nd.scale)console.log('UYARI dönüşüm',nd);for(const p of g.meshes[nd.mesh].primitives.slice(0,1)){const o=P.length/3,A=p.attributes,x=oku(A.POSITION);for(let i=0;i<x.length;i++)P.push(x[i]+t[i%3]);for(const k of oku(A.NORMAL))N.push(k);for(const k of oku(A.TEXCOORD_0))U.push(k);for(const k of oku(p.indices))I.push(k+o)}}
const F=new Float32Array(P),nv=P.length/3,at=new Float32Array(nv*5);for(let i=0;i<nv;i++)at.set([N[i*3],N[i*3+1],N[i*3+2],U[i*2],U[i*2+1]],i*5);
let mn=[9,9,9],mx=[-9,-9,-9];F.forEach((v,i)=>{mn[i%3]=Math.min(mn[i%3],v);mx[i%3]=Math.max(mx[i%3],v)});
const [J,err]=M.simplifyWithAttributes(new Uint32Array(I),F,3,at,5,[.4,.4,.4,1,1],null,22000*3,.03,[]);
const [rm,n]=E.reorderMesh(J,true,true),s=8000/Math.max(...mn.map((v,i)=>mx[i]-v)),Q=new Int16Array(n*8);
for(let i=0;i<nv;i++){const r=rm[i];if(r===0xffffffff)continue;Q.set([(F[i*3]-(mn[0]+mx[0])/2)*s,(F[i*3+1]-mn[1])*s,(F[i*3+2]-(mn[2]+mx[2])/2)*s,N[i*3]*32767,N[i*3+1]*32767,N[i*3+2]*32767,U[i*2]*16384,U[i*2+1]*16384].map(Math.round),r*8)}
const u8=a=>new Uint8Array(a.buffer,a.byteOffset,a.byteLength),a=E.encodeVertexBuffer(u8(Q),n,16),c=E.encodeIndexBuffer(u8(J),J.length,4);fs.writeFileSync('../v3/komp.bin',Buffer.concat([Buffer.from(new Uint32Array([n,J.length,a.length,c.length]).buffer),a,c]));console.log({mn,mx,tri0:I.length/3,tri:J.length/3,n,err,bytes:a.length+c.length+16});
