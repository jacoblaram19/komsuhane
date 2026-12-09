import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {MeshoptDecoder as M} from 'meshoptimizer/decoder';
// Fabrika: bant, pres, kalıp, boya tabancası, kompresör. Birim: kaz boyu = 1 (60 cm)
const X=Math.PI/2;
const resim=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
const tuval=(w,h,ciz,{renk=true,t=[1,1]}={})=>{const c=document.createElement('canvas');c.width=w;c.height=h;ciz(c.getContext('2d'),w,h);const d=new T.CanvasTexture(c);if(renk)d.colorSpace=T.SRGBColorSpace;d.wrapS=d.wrapT=T.RepeatWrapping;d.repeat.set(...t);d.anisotropy=8;return d};
const gurultu=(x,w,h,n,al,bl,r)=>{for(let i=0;i<n;i++){const v=r(i);x.fillStyle=`rgba(${v},${v},${v},${al+Math.random()*bl})`;x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*1.5,1+Math.random()*1.5)}};
// makine atölyesi fotoğrafından yansıma ortamı (lambalar parlatılır)
export async function atolyeIsik(r){
  const im=await resim('v3/isik.webp'),w=512,h=256,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h).data,f=new Float32Array(w*h*4);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const s=(j*w+i)*4,o=((h-1-j)*w+i)*4;const Lm=Math.pow((d[s]*.3+d[s+1]*.55+d[s+2]*.15)/255,2.2);for(let k=0;k<3;k++){const v=Lm*.75+Math.pow(d[s+k]/255,2.2)*.25;f[o+k]=(.07+v*1.15)*(1+7*Math.pow(v,4))*(k===2?1.06:1)}f[o+3]=1}
  const t=new T.DataTexture(f,w,h,T.RGBAFormat,T.FloatType);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.LinearSRGBColorSpace;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;
  const p=new T.PMREMGenerator(r),e=p.fromEquirectangular(t).texture;p.dispose();t.dispose();return e;
}
// ortak malzemeler
export function malzemeler(env){
  // fırçalanmış çelik: yatay çizikli pürüz
  const firca=tuval(256,256,(x,w,h)=>{x.fillStyle='#9a9a9a';x.fillRect(0,0,w,h);for(let i=0;i<1500;i++){const v=Math.random()*255|0;x.strokeStyle=`rgba(${v},${v},${v},.06)`;x.lineWidth=.5+Math.random();const y=Math.random()*h,a=Math.random()*w;x.beginPath();x.moveTo(a,y);x.lineTo(a+30+Math.random()*200,y+Math.random()*1.2-.6);x.stroke()}},{renk:false});
  // boyalı sac: bulutlu kir + ince çizik
  const kirR=tuval(512,512,(x,w,h)=>{x.fillStyle='#8c8c8c';x.fillRect(0,0,w,h);for(let i=0;i<240;i++){const r=10+Math.random()*80,a=Math.random()*w,b=Math.random()*h,g=x.createRadialGradient(a,b,0,a,b,r),v=Math.random()>.5?255:40;g.addColorStop(0,`rgba(${v},${v},${v},.07)`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);x.fillStyle=g;x.fillRect(0,0,w,h)}for(let i=0;i<150;i++){x.strokeStyle=`rgba(230,230,230,${Math.random()*.22})`;x.lineWidth=.6;const a=Math.random()*w,b=Math.random()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.random()*60-30,b+Math.random()*60-30);x.stroke()}},{renk:false});
  const kirD=tuval(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<110;i++){const r=20+Math.random()*110,a=Math.random()*w,b=Math.random()*h,g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'rgba(60,50,40,.05)');g.addColorStop(1,'rgba(60,50,40,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}for(let i=0;i<60;i++){const a=Math.random()*w;x.fillStyle=`rgba(50,42,34,${Math.random()*.05})`;x.fillRect(a,Math.random()*h,1+Math.random()*3,60+Math.random()*200)}gurultu(x,w,h,900,0,.10,()=>40)});
  const kauR=tuval(256,256,(x,w,h)=>{x.fillStyle='#ccc';x.fillRect(0,0,w,h);gurultu(x,w,h,9000,.05,.2,()=>Math.random()*255|0)},{renk:false});
  const S=(o,I=1)=>{const m=new T.MeshStandardMaterial(o);m.envMap=env;m.envMapIntensity=I;return m},P=(o,I=1)=>{const m=new T.MeshPhysicalMaterial(o);m.envMap=env;m.envMapIntensity=I;return m};
  return{env,S,P,
    celik:S({color:0xa9adb0,metalness:1,roughness:.55,roughnessMap:firca,bumpMap:firca,bumpScale:.25},1.5),
    alu:S({color:0xb4b9bd,metalness:1,roughness:.62,roughnessMap:firca,bumpMap:firca,bumpScale:.15},1.5),
    krom:S({color:0xdfe3e6,metalness:1,roughness:.1},1.6),
    dokum:S({color:0x5b6369,metalness:.45,roughness:.62,roughnessMap:kirR,bumpMap:kauR,bumpScale:.5},1.4),
    pirinc:S({color:0xc79a45,metalness:1,roughness:.3},1.5),
    govde:P({color:0x2a6a50,metalness:.15,roughness:.75,roughnessMap:kirR,map:kirD,clearcoat:.25,clearcoatRoughness:.4},1.2),
    acik:P({color:0xd9d8d0,metalness:.1,roughness:.75,roughnessMap:kirR,map:kirD,clearcoat:.2,clearcoatRoughness:.45},1.1),
    sari:P({color:0xe8a800,metalness:.1,roughness:.7,roughnessMap:kirR,map:kirD,clearcoat:.25,clearcoatRoughness:.4},1.1),
    kaucuk:S({color:0x25292a,roughness:.85,bumpMap:kauR,bumpScale:.4},.9),
    plastik:S({color:0x141618,roughness:.48,bumpMap:kauR,bumpScale:.12},1.1),
    hortumK:S({color:0xb3261c,roughness:.5},1),hortumM:S({color:0x1c4d8f,roughness:.5},1)};
}
const aracKutu=(p)=>({
  kutu:(w,h,d,x,y,z,m,r=.012)=>{const o=new T.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.2,h/2.2,d/2.2)),m);o.position.set(x,y,z);p.add(o);return o},
  sil:(r1,r2,h,x,y,z,m,rx=0,rz=0,n=40)=>{const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n),m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);p.add(o);return o},
  torna:(pr,m,x=0,y=0,z=0,rx=0,rz=0,n=48)=>{const o=new T.Mesh(new T.LatheGeometry(pr.map(a=>new T.Vector2(...a)),n),m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);p.add(o);return o},
  boru:(pts,r,m,n=40)=>{const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),n,r,12),m);p.add(o);return o}});
// altıgen cıvatalar (tek çizimde)
const civata=(p,m,yer,r=.012,eks='z',h=.012)=>{const g=new T.CylinderGeometry(r,r,h,6);if(eks==='z')g.rotateX(X);const o=new T.InstancedMesh(g,m,yer.length),q=new T.Matrix4();yer.forEach((a,i)=>o.setMatrixAt(i,q.makeTranslation(...a)));o.frustumCulled=false;p.add(o);return o};

export function kalipYap(geo,ML){
  const x0=-.5,x1=.5,y0=-.05,y1=1.06,NX=150,NY=176,DD=.2,h=new Float32Array(NX*NY),p=geo.attributes.position,ix=geo.index.array,S=1/16/1263;
  const gx=x=>(x*S-x0)/(x1-x0)*(NX-1),gy=y=>(y*S-y0)/(y1-y0)*(NY-1);
  for(let t=0;t<ix.length;t+=3){const a=ix[t],b=ix[t+1],c=ix[t+2],za=p.getZ(a)*S,zb=p.getZ(b)*S,zc=p.getZ(c)*S;if(za<0&&zb<0&&zc<0)continue;
    const ax=gx(p.getX(a)),ay=gy(p.getY(a)),bx=gx(p.getX(b)),by=gy(p.getY(b)),cx=gx(p.getX(c)),cy=gy(p.getY(c)),d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(d)<1e-9)continue;
    for(let j=Math.max(0,Math.ceil(Math.min(ay,by,cy)));j<=Math.min(NY-1,Math.max(ay,by,cy));j++)for(let i=Math.max(0,Math.ceil(Math.min(ax,bx,cx)));i<=Math.min(NX-1,Math.max(ax,bx,cx));i++){
      const u=((by-cy)*(i-cx)+(cx-bx)*(j-cy))/d,v=((cy-ay)*(i-cx)+(ax-cx)*(j-cy))/d,w=1-u-v;if(u<-.01||v<-.01||w<-.01)continue;const z=u*za+v*zb+w*zc;if(z>h[j*NX+i])h[j*NX+i]=z}}
  for(let k=0;k<3;k++){const o=h.slice();for(let j=1;j<NY-1;j++)for(let i=1;i<NX-1;i++){let t=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)t+=o[(j+a)*NX+i+b];h[j*NX+i]=t/9}}
  const ic=new T.PlaneGeometry(x1-x0,y1-y0,NX-1,NY-1),q=ic.attributes.position;
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)q.setXYZ(j*NX+i,x0+(x1-x0)*i/(NX-1),y0+(y1-y0)*j/(NY-1),h[j*NX+i]);ic.computeVertexNormals();
  const oyuk=ML.S({color:0xc2c6c9,metalness:1,roughness:.3,side:T.DoubleSide},1.4);
  const W=x1-x0,HH=y1-y0,cy=(y0+y1)/2;
  const yarim=()=>{const g=new T.Group(),{kutu,sil,boru}=aracKutu(g);g.add(new T.Mesh(ic,oyuk));
    // alüminyum kalıp bloğu (dört kenar + sırt)
    kutu(W+.03,.05,DD+.03,0,y1,DD/2+.018,ML.alu,.006);kutu(W+.03,.05,DD+.03,0,y0,DD/2+.018,ML.alu,.006);for(const s of [-1,1])kutu(.05,HH,DD+.03,s*W/2,cy,DD/2+.018,ML.alu,.006);kutu(W,HH,.03,0,cy,DD+.02,ML.alu,.006);
    // pres plakası, T kanalları, cıvatalar
    const z=DD+.085;kutu(W+.2,HH+.14,.085,0,cy,z,ML.dokum,.014);for(const y of [-.42,-.14,.14,.42])kutu(W+.19,.026,.01,0,cy+y,z+.042,ML.plastik,.002);
    const cv=[];for(const sx of [-1,1])for(const sy of [-1,-.33,.33,1])cv.push([sx*(W/2+.055),cy+sy*HH*.44,z-.05]);civata(g,ML.krom,cv,.017);
    const cb=[];for(const y of [-.42,-.14,.14,.42])for(const x of [-.48,-.3,.3,.48])cb.push([x,cy+y,z+.05]);civata(g,ML.celik,cb,.018);
    // kılavuz mil yatakları
    for(const sx of [-1,1])for(const sy of [-1,1]){sil(.05,.05,.13,sx*(W/2+.045),cy+sy*(HH/2+.015),z,ML.celik,X);sil(.037,.037,.135,sx*(W/2+.045),cy+sy*(HH/2+.015),z,ML.pirinc,X)}
    // soğutma suyu rakorları ve hortumları
    for(let i=0;i<4;i++){const y=cy-.36+i*.24,m=i%2?ML.hortumM:ML.hortumK;sil(.016,.016,.05,W/2+.045,y,DD*.55,ML.pirinc,0,X);sil(.022,.022,.016,W/2+.06,y,DD*.55,ML.pirinc,0,X,6);boru([[W/2+.06,y,DD*.55],[W/2+.13,y-.02,DD*.6],[W/2+.16,y-.12,DD+.1],[W/2+.14,y-.2,DD+.35]],.011,m,24)}
    // kaldırma halkaları
    for(const x of [-.3,.3]){const o=new T.Mesh(new T.TorusGeometry(.03,.009,12,28),ML.celik);o.position.set(x,y1+.055,DD/2);g.add(o)}
    // silindir mili + flanş
    sil(.068,.068,.7,0,cy,z+.38,ML.krom,X);sil(.13,.14,.05,0,cy,z+.06,ML.celik,X);const cf=[];for(let i=0;i<8;i++)cf.push([Math.cos(i*.785)*.105,cy+Math.sin(i*.785)*.105,z+.092]);civata(g,ML.krom,cf,.013);
    return g};
  const A=yarim(),i2=yarim(),B=new T.Group();i2.scale.z=-1;B.add(i2);return{A,B,cy};
}
export function bantYap(geo,kalip,golge,ML){
  const g=new T.Group(),{kutu,sil,torna,boru}=aracKutu(g);
  // bant yüzeyi
  const DIL=.23,x0=-3,x1=8,L=x1-x0;
  const yz=(x,w,h)=>{x.fillStyle='#454b4c';x.fillRect(0,0,w,h);gurultu(x,w,h,9000,.02,.12,()=>Math.random()>.6?170:10);for(let i=0;i<24;i++){x.fillStyle=`rgba(215,212,200,${Math.random()*.04})`;x.beginPath();x.ellipse(Math.random()*w,h/2+Math.random()*120-60,20+Math.random()*50,4+Math.random()*12,0,0,7);x.fill()}};
  const dk=tuval(256,512,(x,w,h)=>{yz(x,w,h);const q=x.createLinearGradient(0,0,18,0);q.addColorStop(0,'rgba(0,0,0,.75)');q.addColorStop(.3,'rgba(120,124,122,.8)');q.addColorStop(.7,'rgba(70,74,73,.7)');q.addColorStop(1,'rgba(0,0,0,.5)');x.fillStyle=q;x.fillRect(0,0,18,h)},{t:[L/DIL,1]});
  const bp=tuval(256,512,(x,w,h)=>{x.fillStyle='#777';x.fillRect(0,0,w,h);gurultu(x,w,h,14000,.05,.2,()=>Math.random()*255|0);x.fillStyle='#fff';x.fillRect(3,0,11,h);x.fillStyle='#000';x.fillRect(14,0,3,h)},{renk:false,t:[L/DIL,1]});
  const ust=new T.Mesh(new T.PlaneGeometry(L,.5),ML.S({map:dk,bumpMap:bp,bumpScale:1.2,roughness:.82},.9));ust.rotation.x=-X;ust.position.set((x0+x1)/2,0,0);ust.receiveShadow=true;g.add(ust);
  kutu(L,.05,.5,(x0+x1)/2,-.03,0,ML.kaucuk,.004);
  // alüminyum sigma profil yan raylar: kanallı
  for(const z of [-1,1]){const c=z*.288;kutu(L,.15,.05,(x0+x1)/2,-.062,c,ML.alu,.006);for(const y of [-.03,-.095])kutu(L,.018,.004,(x0+x1)/2,y,c+z*.0255,ML.plastik,.001);kutu(L,.012,.022,(x0+x1)/2,.022,c-z*.012,ML.kaucuk,.004)}
  // makaralar + yatak flanşları
  const ro=[],mk=new T.CylinderGeometry(.034,.034,.5,28);for(let x=x0+.2;x<x1;x+=.46){const o=new T.Mesh(mk,ML.krom);o.rotation.x=X;o.position.set(x,-.11,0);g.add(o);ro.push(o)}
  const yk=[],cv=[];for(let x=x0+.2;x<x1;x+=.92){yk.push([x,-.062,.316]);for(const a of [.04,-.04])cv.push([x+a,-.062,.32])}
  const fl=new T.InstancedMesh(new T.CylinderGeometry(.026,.03,.016,28).rotateX(X),ML.dokum,yk.length),mt=new T.Matrix4();yk.forEach((a,i)=>fl.setMatrixAt(i,mt.makeTranslation(...a)));fl.frustumCulled=false;g.add(fl);civata(g,ML.krom,cv,.008);
  // ayaklar, çaprazlar, tabla
  for(let x=-2.2;x<x1;x+=1.6){for(const z of [-1,1]){kutu(.06,.46,.06,x,-.36,z*.26,ML.alu,.006);kutu(.1,.014,.1,x,-.595,z*.26,ML.kaucuk,.004);kutu(.12,.012,.12,x,-.13,z*.26,ML.celik,.003)}kutu(.05,.05,.5,x,-.4,0,ML.alu,.006)}
  // tahrik motoru (redüktörlü) bandın yanında
  {const m=new T.Group(),a=aracKutu(m);a.sil(.085,.085,.22,0,-.02,0,ML.dokum,0,0,48);for(let i=0;i<18;i++){const t=i/18*6.283,k=a.kutu(.008,.2,.022,Math.cos(t)*.09,-.02,Math.sin(t)*.09,ML.dokum,.002);k.rotation.y=-t}a.sil(.092,.088,.05,0,-.15,0,ML.plastik,0,0,48);a.kutu(.15,.13,.15,0,.14,0,ML.dokum,.02);a.kutu(.09,.06,.05,0,0,.1,ML.plastik,.008);m.position.set(1.8,-.26,.42);g.add(m)}
  // ---- pres gövdesi: iki dik kafa + kılavuz miller
  const serit=tuval(256,32,(x,w,h)=>{x.fillStyle='#e9aa05';x.fillRect(0,0,w,h);x.fillStyle='#17181a';for(let i=-1;i<9;i++){x.beginPath();x.moveTo(i*32,h);x.lineTo(i*32+16,h);x.lineTo(i*32+16+h,0);x.lineTo(i*32+h,0);x.fill()}x.globalCompositeOperation='multiply';gurultu(x,w,h,200,.1,.3,()=>90)});
  const levha=tuval(512,160,(x,w,h)=>{x.fillStyle='#e8e6dc';x.fillRect(0,0,w,h);x.strokeStyle='#12382a';x.lineWidth=6;x.strokeRect(9,9,w-18,h-18);x.fillStyle='#12382a';x.font='800 74px Gabarito,sans-serif';x.textAlign='center';x.fillText('KomşuHane',w/2,86);x.font='500 30px Gabarito,sans-serif';x.fillText('Şişirme kalıp presi  60 cm',w/2,130)});
  const kap=kalip.cy;
  for(const z of [-1,1]){const c=z*1.3;
    kutu(.86,1.3,.34,0,kap+.03,c,ML.govde,.03);kutu(.9,.05,.38,0,kap+.7,c,ML.dokum,.012);kutu(.92,.5,.36,0,-.3,c,ML.dokum,.02);
    // ön yüz: silindir bloğu
    sil(.17,.17,.16,0,kap,c-z*.2,ML.dokum,X);sil(.1,.12,.03,0,kap,c-z*.29,ML.celik,X);const b=[];for(let i=0;i<10;i++)b.push([Math.cos(i*.628)*.145,kap+Math.sin(i*.628)*.145,c-z*.285]);civata(g,ML.krom,b,.014);
    // dikiş çizgisi, havalandırma ızgarası, cıvatalar (bant tarafı yan yüz)
    for(const sx of [-1,1]){const yx=sx*.431;kutu(.004,1.1,.004,yx,kap,c-.11*z,ML.plastik,.001);for(let i=0;i<7;i++)kutu(.006,.012,.17,yx,kap-.42+i*.035,c+.03*z,ML.plastik,.002);
      const vb=[];for(const y of [-.5,.5])for(const q of [-.13,.13])vb.push([yx,kap+y,c+q]);const vg=civata(g,ML.celik,vb,.01);}
    const se=new T.Mesh(new T.PlaneGeometry(.34,.06),new T.MeshStandardMaterial({map:serit,roughness:.6}));serit.repeat.set(1.4,1);
    for(const sx of [-1,1]){const s=se.clone();s.position.set(sx*.432,kap+.6,c);s.rotation.y=sx*X;g.add(s)}
    if(z>0){const l=new T.Mesh(new T.PlaneGeometry(.52,.1625),new T.MeshStandardMaterial({map:levha,roughness:.5}));l.position.set(0,kap+.34,c+.1715);g.add(l);
      const s=new T.Mesh(new T.PlaneGeometry(.86,.07),se.material);s.position.set(0,kap-.56,c+.1715);g.add(s);
      for(let i=0;i<9;i++)kutu(.4,.013,.008,-.12,kap-.36+i*.034,c+.172,ML.plastik,.003);
      kutu(.16,.2,.02,.27,kap-.2,c+.172,ML.acik,.008);sil(.028,.028,.02,.27,kap-.24,c+.19,ML.hortumK,X);sil(.013,.013,.012,.24,kap-.15,c+.186,ML.S({color:0x1d9a4c,emissive:0x0a6a2c,emissiveIntensity:.7,roughness:.3}),X);sil(.013,.013,.012,.3,kap-.15,c+.186,ML.plastik,X)}
    // hidrolik hortumlar
    for(const s of [-1,1])boru([[s*.16,kap+.1,c-z*.2],[s*.28,kap+.2,c-z*.26],[s*.34,kap+.38,c-z*.22],[s*.3,kap+.5,c-z*.1]],.016,ML.kaucuk,32)}
  for(const sx of [-1,1])for(const sy of [-1,1])sil(.032,.032,2.5,sx*.545,kap+sy*.57,0,ML.krom,X);
  g.add(kalip.A,kalip.B);
  // tepe lambası
  const lm=ML.P({color:0xff3a1a,emissive:0xff2a08,emissiveIntensity:1.5,roughness:.15,transparent:true,opacity:.92});sil(.05,.055,.03,0,kap+.74,-1.3,ML.plastik);torna([[0,.1],[.02,.098],[.036,.085],[.042,.06],[.042,0]],lm,0,kap+.755,-1.3);
  const beyaz=new T.MeshPhysicalMaterial({color:new T.Color(.86,.855,.84),roughness:.42,clearcoat:.35,clearcoatRoughness:.35}),ADIM=1.2,N=7,kazlar=[];
  for(let i=0;i<N;i++){const k=new T.Group(),m=new T.Mesh(geo,beyaz);m.scale.setScalar(1/16/1263);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;k.add(m);golge(.42,.36,0,k).position.y=.004;g.add(k);kazlar.push(k)}
  g.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.receiveShadow=true;if(o!==ust)o.castShadow=true}});
  const yum=t=>t*t*(3-2*t),ara=(a,b,x)=>Math.min(1,Math.max(0,(x-a)/(b-a)));const T0=2.5;
  let sec=1,onceki=false;return{g,ADIM,kazlar,secili:()=>kazlar[sec],don(t,gizle){const n=Math.floor(t/T0),p=t/T0-n,ad=yum(ara(.60,.98,p)),kapali=Math.min(Math.pow(ara(0,.17,p),2.2),1-yum(ara(.36,.60,p)));
    kalip.A.position.z=(1-kapali)*.5+.0005;kalip.B.position.z=-kalip.A.position.z;
    if(gizle&&!onceki)sec=ad>.3?0:1;onceki=gizle;
    kazlar.forEach((k,j)=>{k.position.x=(j+ad)*ADIM;k.visible=(j>0||p>.17)&&!(gizle&&j===sec)});
    dk.offset.x=bp.offset.x=-(((n+ad)*ADIM/DIL)%1);const a=-(n+ad)*ADIM/.034;ro.forEach(o=>o.rotation.y=a);lm.emissiveIntensity=p<.36?2.6:.12;
    return{vur:p>.17&&p<.3?Math.exp(-(p-.17)*34)*Math.sin((p-.17)*190):0,buhar:ara(.34,.85,p)}}};
}
// Havalı boya tabancası (üstten hazneli HVLP). meme ucu (0,0,0), +Z'ye püskürtür
export function tabancaYap(ML){
  const g=new T.Group(),{kutu,sil,torna,boru}=aracKutu(g);
  ML={...ML,pirinc:ML.pirinc.clone(),plastik:ML.plastik.clone()};const boyaM=ML.P({color:0xffbe1a,roughness:.22,clearcoat:.9,clearcoatRoughness:.1});
  const nikel=ML.S({color:0xc2c6c9,metalness:1,roughness:.26},1.7),tirtik=ML.S({color:0xb9bdc0,metalness:1,roughness:.35,flatShading:true},1.6);
  const kes=(pts,kal,bev,m)=>{const s=new T.Shape();s.moveTo(...pts[0]);for(const p of pts.slice(1))p.length===2?s.lineTo(...p):s.bezierCurveTo(...p);const e=new T.ExtrudeGeometry(s,{depth:kal-2*bev,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev*.6,bevelSegments:6,curveSegments:24});e.translate(0,0,-(kal-2*bev)/2);e.rotateY(-X);const o=new T.Mesh(toCreasedNormals(e,.75),m);g.add(o);return o};
  // tek parça dövme gövde + kabza
  kes([[-.04,.019],[-.07,.022,-.1,.026,-.13,.025],[-.155,.025,-.17,.02,-.182,.014],[-.196,.006,-.2,-.004,-.192,-.016],[-.178,-.03,-.172,-.05,-.176,-.08],[-.182,-.12,-.192,-.16,-.2,-.196],[-.202,-.208,-.196,-.212,-.188,-.212],[-.17,-.212],[-.163,-.212,-.158,-.206,-.157,-.198],[-.152,-.15,-.142,-.1,-.134,-.066],[-.13,-.045,-.12,-.032,-.104,-.027],[-.08,-.022,-.055,-.021,-.04,-.019]],.034,.0095,nikel);
  // hava başlığı: tırtıklı bilezik, koni, iki kulak
  torna([[0,.0],[.0035,0],[.005,-.004],[.011,-.007],[.017,-.011],[.0225,-.016],[.0235,-.022],[.0235,-.026]].map(([r,z])=>[r,z]),ML.pirinc,0,0,0,X);
  sil(.0265,.0265,.02,0,0,-.035,tirtik,X,0,36);sil(.0235,.0215,.016,0,0,-.051,nikel,X);
  for(const s of [-1,1]){const k=kutu(.011,.012,.026,0,s*.0175,-.009,ML.pirinc,.004);k.rotation.x=s*.35}
  sil(.0042,.0042,.006,0,0,0,nikel,X,0,20);
  // arka ayar vidaları, yelpaze ayarı
  sil(.0135,.0135,.02,0,.003,-.2,tirtik,X,0,22);sil(.006,.006,.03,0,.003,-.185,nikel,X);sil(.011,.011,.016,0,.022,-.187,tirtik,X*.9,0,20);
  sil(.011,.011,.014,.022,-.004,-.15,tirtik,0,X,20);
  // tetik (menteşeli)
  const tet=new T.Group(),tm=kes([[.004,.006],[.004,-.02,-.004,-.05,-.018,-.078],[-.026,-.094,-.03,-.108,-.027,-.118],[-.026,-.122,-.034,-.122,-.036,-.116],[-.04,-.1,-.034,-.086,-.026,-.07],[-.014,-.046,-.008,-.02,-.008,.006]],.03,.004,nikel);g.remove(tm);tet.add(tm);tet.position.set(0,.004,-.058);g.add(tet);sil(.005,.005,.042,0,.004,-.06,ML.krom,0,X,20);
  // hazne: dişli boğaz, yarı saydam gövde, içinde boya, kapak
  sil(.0125,.0125,.03,0,.034,-.072,nikel);sil(.0155,.0155,.01,0,.045,-.072,tirtik,0,0,6);
  torna([[0,.0],[.011,0],[.012,.012],[.028,.03],[.043,.044],[.0455,.052],[.0455,.1],[0,.1]],boyaM,0,.052,-.072);
  const cam=ML.P({color:0xf3f3ee,transparent:true,opacity:.32,roughness:.18,clearcoat:.6,depthWrite:false,side:T.DoubleSide},1.3);
  torna([[.0135,0],[.0145,.012],[.0305,.03],[.0465,.045],[.0485,.054],[.0485,.125]],cam,0,.05,-.072);
  torna([[.0505,0],[.0515,.002],[.0515,.018],[.049,.022],[.03,.026],[.012,.027],[.011,.034],[.006,.035],[0,.035]],ML.plastik,0,.168,-.072);
  // hava girişi: regülatör + manometre + rakor
  sil(.0105,.0105,.025,0,-.222,-.18,ML.pirinc,-.02,0,6);sil(.013,.013,.026,0,-.244,-.18,tirtik,0,0,24);sil(.009,.009,.024,0,-.266,-.18,ML.krom);
  sil(.02,.02,.014,.026,-.232,-.18,ML.plastik,0,X);sil(.017,.017,.0145,.0265,-.232,-.18,ML.S({color:0xf4f4ee,roughness:.4}),0,X);kutu(.001,.013,.0018,.0345,-.228,-.179,ML.hortumK,.0004).rotation.x=.6;
  boru([[0,-.272,-.18],[0,-.32,-.182],[.012,-.42,-.22],[.03,-.6,-.32],[-.03,-1,-.45],[-.1,-1.8,-.5],[-.1,-3.2,-.5]],.0105,ML.hortumK,90);
  g.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.transparent;o.material.side=T.DoubleSide}});
  return{g,boya:boyaM,tetik:tet};
}
// Tabandaki doldurma deliği: kauçuk yaka, iç boru, yükselen kum ve tıpa. kaz uzayında (taban y=0, dışarı -y)
export function delikYap(ML){
  const g=new T.Group(),{sil,torna}=aracKutu(g),R=.0252,kau=ML.S({color:0x1b1d1e,roughness:.55,side:T.DoubleSide},1.2);
  const ic=new T.Mesh(new T.CylinderGeometry(R,R,.14,48,1,true),new T.MeshStandardMaterial({color:0x8f887c,roughness:.9,side:T.BackSide}));ic.position.y=.07;g.add(ic);
  const yaka=new T.Mesh(new T.TorusGeometry(R+.0035,.0048,16,56),kau);yaka.rotation.x=X;yaka.position.y=.002;g.add(yaka);
  const kd=tuval(256,256,(x,w,h)=>{x.fillStyle='#b98c50';x.fillRect(0,0,w,h);for(let i=0;i<15000;i++){const c=['#d9b27a','#8f6533','#e7cb98','#6f4c25','#c39a5f'][Math.random()*5|0];x.fillStyle=c;x.fillRect(Math.random()*w,Math.random()*h,1.6,1.6)}},{t:[1,1]});
  const km=new T.MeshStandardMaterial({map:kd,bumpMap:kd,bumpScale:1.5,roughness:1});
  const yuz=new T.Mesh(new T.ConeGeometry(R*.99,.008,48),km);yuz.rotation.x=Math.PI;g.add(yuz); // kum yüzeyi (tepesi dışarı bakar)
  const tipa=new T.Group(),a=aracKutu(tipa);a.torna([[0,.03],[R*.8,.03],[R*.9,.026],[R*.97,0],[R*1.5,0],[R*1.6,-.003],[R*1.6,-.008],[R*1.45,-.011],[R*.55,-.011],[R*.5,-.007],[0,-.007]],kau);a.kutu(R*.95,.007,.008,0,-.009,0,kau,.002);g.add(tipa);
  return{g,yuz,tipa,km,kd,R};
}
// Poly Haven "Old Military Compressor" (CC0)
export async function kompresorYap(ML){
  await M.ready;const [bb,d,n,a]=await Promise.all([fetch('v3/komp.bin').then(r=>r.arrayBuffer()),...['d','n','a'].map(k=>resim(`v3/komp-${k}.webp`))]);
  const [nV,nI,s1,s2]=new Uint32Array(bb,0,4),V=new Uint8Array(nV*16),I=new Uint8Array(nI*4);M.decodeVertexBuffer(V,nV,16,new Uint8Array(bb,16,s1));M.decodeIndexBuffer(I,nI,4,new Uint8Array(bb,16+s1,s2));
  const ib=new T.InterleavedBuffer(new Int16Array(V.buffer),8),geo=new T.BufferGeometry();geo.setAttribute('position',new T.InterleavedBufferAttribute(ib,3,0));geo.setAttribute('normal',new T.InterleavedBufferAttribute(ib,3,3,true));
  const uv=new Float32Array(nV*2),src=new Int16Array(V.buffer);for(let i=0;i<nV;i++){uv[i*2]=src[i*8+6]/16384;uv[i*2+1]=src[i*8+7]/16384}geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(new T.BufferAttribute(new Uint32Array(I.buffer),1));
  const dk=(im,c)=>{const t=new T.Texture(im);t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;if(c)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t},arm=dk(a);
  const m=new T.Mesh(geo,ML.S({map:dk(d,1),normalMap:dk(n),aoMap:arm,roughnessMap:arm,metalnessMap:arm,metalness:1,roughness:1,side:T.DoubleSide,color:new T.Color(1.25,1.22,1.18)},1.6));m.scale.setScalar(1/8000);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;return m; // uzun kenar = 1
}
