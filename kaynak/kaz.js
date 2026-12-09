import * as T from 'three';
import {MeshoptDecoder as M} from 'meshoptimizer/decoder';
// Kaz: geometri kaz.bin'den, boya ve doku shader'da (her yakınlıkta keskin kalır)
const GLSL=`
uniform float uBak,uBasEg; varying vec3 vP;
`;
const paint=`
varying vec3 vP;varying float vAlt;uniform float uGaga,uCim,uAyak,uGoz,uIslak,uHazir;
float ayakYol(vec2 p){return .42*clamp((p.y-1146.)/102.,0.,1.)+.58*clamp((682.-p.x)/175.,0.,1.)*smoothstep(1228.,1256.,p.y);}
float rnd(vec3 p){return fract(sin(dot(floor(p),vec3(12.9898,78.233,37.719)))*43758.5453);}
// boya cephesi: ilerleme + püskürtme taneleri
float puskur(float on,float k){float n=rnd(vP*.45)*.6+rnd(vP*.16)*.4;return smoothstep(-26.,26.,on-k+(n-.5)*46.);}

const int FN=18;
float foot(vec2 p){vec2 v[FN];v[0]=vec2(606,1152);v[1]=vec2(618,1200);v[2]=vec2(612,1238);v[3]=vec2(560,1242);v[4]=vec2(520,1246);v[5]=vec2(502,1272);v[6]=vec2(500,1304);v[7]=vec2(540,1313);v[8]=vec2(565,1331);v[9]=vec2(600,1308);v[10]=vec2(632,1297);v[11]=vec2(645,1264);v[12]=vec2(684,1259);v[13]=vec2(672,1242);v[14]=vec2(674,1215);v[15]=vec2(690,1180);v[16]=vec2(698,1162);v[17]=vec2(650,1138);
 float d=1e9,s=1.;int j=FN-1;for(int i=0;i<FN;i++){vec2 a=v[i],b=v[j];vec2 e=b-a,w=p-a,q=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,length(q));bvec3 c=bvec3(p.y>=a.y,p.y<b.y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;j=i;}return s*d;}
float cimUst(float x){return x<650.?1145.:x<682.?mix(1145.,1198.,(x-650.)/32.):x<712.?mix(1198.,1172.,(x-682.)/30.):mix(1172.,1215.,(x-712.)/60.);}
float gagaD(vec3 p){return max(p.x-(154.+(p.y-140.)*.5-abs(p.z-15.)*.08),p.y-300.);}
float cimD(vec3 p){return max(cimUst(p.x)-p.y,p.x-785.);}
float gozD(vec3 p){return p.z>20.?length(p.xy-vec2(228.,149.))+step(p.z,60.)*99.:length(p.xy-vec2(246.5,138.))+step(-18.,p.z)*99.;}
`;
export async function kazYap(url){
  const b=await(await fetch(url)).arrayBuffer();await M.ready;const [nV,nI,a,c,d,nK,e]=new Uint32Array(b,0,7),u=(o,n)=>new Uint8Array(b,o,n);
  const P=new Uint8Array(nV*8),N=new Uint8Array(nV*4),I=new Uint8Array(nI*4),L=new Uint8Array(nK*4);M.decodeVertexBuffer(P,nV,8,u(28,a));M.decodeVertexBuffer(N,nV,4,u(28+a,c));M.decodeIndexBuffer(I,nI,4,u(28+a+c,d));M.decodeIndexBuffer(L,nK,4,u(28+a+c+d,e));
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Int16Array(P.buffer),4));geo.setAttribute('normal',new T.BufferAttribute(new Int8Array(N.buffer),4,true));geo.setIndex(new T.BufferAttribute(new Uint32Array(I.buffer),1));
  const lod=new T.BufferGeometry();lod.setAttribute('position',geo.attributes.position);lod.setAttribute('normal',geo.attributes.normal);lod.setIndex(new T.BufferAttribute(new Uint32Array(L.buffer),1));
  geo.boundingSphere=new T.Sphere(new T.Vector3(0,10000,0),16000);
  const un={uBak:{value:0},uBasEg:{value:0},uGaga:{value:0},uGoz:{value:0},uCim:{value:0},uAyak:{value:0},uIslak:{value:0},uHazir:{value:0}};
  const mat=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.42,clearcoat:.35,clearcoatRoughness:.35,envMapIntensity:1});
  const bend=`uniform float uBak,uBasEg;
   vec3 kazBuk(vec3 p,vec3 c,float w,bool n){float a=uBak*w,e=uBasEg*w;vec3 q=n?p:p-c;
    float ca=cos(a),sa=sin(a);
    float ce=cos(e),se=sin(e);q=vec3(ce*q.x-se*q.y,se*q.x+ce*q.y,q.z);
    q=vec3(ca*q.x+sa*q.z,q.y,-sa*q.x+ca*q.z);return n?q:q+c;}`;
  // p: kaz uzayı (px, y yukarı). boyun 700->1060 arasında kademeli döner
  const boya=(m,un)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,un);
    s.vertexShader='varying vec3 vP;varying float vAlt;\n'+bend+'\n'+s.vertexShader
     .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
       vec3 kp=position/16.;float kw=smoothstep(640.,1120.,kp.y);vAlt=objectNormal.y;objectNormal=kazBuk(objectNormal,vec3(0),kw,true);`)
     .replace('#include <begin_vertex>',`vec3 kp2=position/16.;vec3 transformed=kazBuk(kp2,vec3(mix(215.,262.,kw),mix(kp2.y,1150.,kw),18.),kw,false);vP=vec3(610.-kp2.x,1355.-kp2.y,kp2.z);`);
    s.fragmentShader=paint+'float hazir(){float n=rnd(vP*.45)*.6+rnd(vP*.16)*.4;return smoothstep(n-.12,n+.12,uHazir*1.24-.12);}\n'+s.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
       vec3 cBeyaz=vec3(.93,.925,.905),cGaga=vec3(1.,.56,.012),cCim=vec3(.018,.36,.095),cCimK=vec3(.008,.23,.055);
       float hz=hazir();float gg=smoothstep(2.5,-2.5,gagaD(vP)+1.2*sin(vP.z*.3))*max(hz,puskur(uGaga,vP.x));
       float altm=smoothstep(-.72,-.9,vAlt)*step(1325.,vP.y);
       float cm=max(hz,puskur(uCim,vP.x))*smoothstep(6.,-6.,cimD(vP)+.8*sin(atan(vP.z,vP.x-610.)*9.))*(1.-altm);
       float ay=max(hz,smoothstep(-.07,.07,uAyak*1.34-.17-ayakYol(vP.xy)+(rnd(vP*.45)*.6+rnd(vP*.16)*.4-.5)*.13))*smoothstep(2.,-2.,foot(vP.xy))*smoothstep(98.,106.,abs(vP.z))*(1.-altm);
       vec3 col=mix(cBeyaz,cGaga*mix(1.,.86,smoothstep(100.,40.,vP.x)),gg);col=mix(col,mix(cCim*1.2,cCimK,smoothstep(1150.,1350.,vP.y)),cm);col=mix(col,vec3(1.,.5,.012),ay);
       float gk=smoothstep(1.,-1.,gozD(vP)-mix(-3.,12.,max(uGoz,uHazir)));col=mix(col,vec3(.006),gk);
       float dl=length(vec2(vP.x-610.,vP.z));if(vP.y>1290.&&dl<31.)discard;
       diffuseColor.rgb=col;float boyali=max(max(gg,ay),cm);`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(roughness,mix(.32,.14,uIslak),boyali),.06,gk);');
  }};boya(mat,un);
  const g=new T.Group(),k=new T.Group();k.scale.setScalar(1/1263);g.add(k);
  const govde=new T.Mesh(geo,mat);govde.frustumCulled=false;
  k.add(govde);
  // banttaki boyalı kazlar için aynı boyanın sabit hâli
  const hm=mat.clone(),hu=Object.fromEntries(Object.keys(un).map(k=>[k,{value:0}]));hu.uHazir.value=1;hu.uGaga.value=hu.uCim.value=-999;hm.color.setScalar(1);boya(hm,hu);
  const hd=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});hd.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position/16.;')};
  return{g,u:un,geo,lod,govde,hazirMat:hm,hazirGolge:hd};
}
export function studyo(r){ // softbox ortamı
  const s=new T.Scene();s.background=new T.Color(.62,.66,.72);
  const box=(c,i,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  box('#fff6e6',7,-4,5,4,4,4);box('#ffffff',3.2,6,2.5,2,1.2,6);box('#dcecff',2.2,-6,1,-3,2,6);box('#ffffff',3,0,7,-3,6,2);
  const zemin=new T.Mesh(new T.CircleGeometry(9,24),new T.MeshBasicMaterial({color:new T.Color(.30,.33,.36)}));zemin.rotation.x=-Math.PI/2;zemin.position.y=-3;s.add(zemin);
  const p=new T.PMREMGenerator(r),t=p.fromScene(s,.03).texture;p.dispose();return t;
}
