import * as T from 'three';
import {kazYap,studyo} from './kaz.js';
import {kalipYap,tabancaYap,kompresorYap,bantYap,delikYap,atolyeIsik,malzemeler} from './atolye.js';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const sakin=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv=$('#sahne'),kok=document.documentElement,D=Math.PI/180;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,yum=t=>t*t*(3-2*t),ara=(a,b,x)=>cl((x-a)/(b-a)),ya=(a,b,x)=>yum(ara(a,b,x));

// o: kazın hangi noktası (boy=1), a: ekranda nereye (-1..1), boy: ekran yüksekliğine oranı. [masaüstü, mobil]
const POZ={
  gaga:[{yaw:-28,tilt:0,o:[.35,.90,0],a:[.17,.10],boy:1.7},{yaw:-32,tilt:0,o:[.35,.90,0],a:[-.12,.42],boy:1.0}],
  goz:[{yaw:-14,tilt:0,o:[.31,.94,0],a:[.36,.06],boy:2.2},{yaw:-18,tilt:0,o:[.31,.94,0],a:[-.1,.36],boy:1.4}],
  cimen:[{yaw:-18,tilt:0,o:[.0,.17,0],a:[.30,-.30],boy:1.0},{yaw:-18,tilt:0,o:[0,.17,0],a:[-.12,.16],boy:.95}],
  ayak:[{yaw:-30,tilt:0,o:[.04,.11,0],a:[.36,-.18],boy:2.1},{yaw:-32,tilt:0,o:[.04,.11,0],a:[-.12,.2],boy:1.3}],
  kum:[{yaw:-52,tilt:-180,egim:40,o:[0,.07,0],a:[.40,-.06],boy:1.95},{yaw:-48,tilt:-180,egim:42,o:[0,.07,0],a:[.02,.22],boy:1.05}],
  olcu:[{yaw:0,tilt:0,o:[0,.5,0],a:[.36,.03],boy:.68},{yaw:0,tilt:0,o:[0,.5,0],a:[.06,.26],boy:.40}]};
// fotoğraftaki kazın yeri (piksel): taban ortası x, taban y, tepe y, yön
const YER=[{w:1024,h:1024,x:675,alt:814,ust:366,yaw:180},{w:1024,h:1024,x:644,alt:856,ust:356,yaw:180},{w:1195,h:896,x:566,alt:757,ust:384,yaw:360}];
const st=getComputedStyle(kok),renk={};for(const s of $$('[data-poz]'))renk[s.dataset.poz]=new T.Color(st.getPropertyValue('--'+s.dataset.renk).trim());
const sozler=$$('.kat .soz'),ray=$('.ray'),rayD=$('.ray-dolu'),rayK=$('.ray-kaz'),rayN=$$('.ray-durak');
const cubuk=$('.cubuk'),alS=$('#al'),yerS=$('#yer'),sorS=$('#galeri'),panel=$('.panel'),pb=$$('.panel-bas span'),fotolar=$$('.foto');
addEventListener('scroll',()=>{const h=innerHeight;if(innerWidth<820)$('.giris-not').style.opacity=cl(1-scrollY/h*7);else $('.giris-not').style.opacity='';cubuk.classList.toggle('gor',scrollY>h*.7&&alS.getBoundingClientRect().top>h*.9);},{passive:true});

// sağdaki ilerleme rayı: sayfayla yürüyen, yürüdükçe boyanan küçük kaz
let rayY=0,rayS=0;const duraklar=()=>{const m=kok.scrollHeight-innerHeight;rayN.forEach(b=>{const e=$(b.dataset.hedef);const y=e.id==='al'?yerS.offsetTop+yerS.offsetHeight-innerHeight:b.dataset.orta?e.offsetTop+Math.max(0,e.offsetHeight-innerHeight)*+b.dataset.orta:e.offsetTop;b.y=Math.min(y,m);b.style.top=b.y/m*100+'%'})};
duraklar();addEventListener('resize',duraklar);addEventListener('load',duraklar);$$('details').forEach(d=>d.addEventListener('toggle',duraklar));
rayN.forEach(b=>b.onclick=()=>scrollTo({top:b.y,behavior:sakin?'auto':'smooth'}));
const git=y=>scrollTo({top:cl(y)*(kok.scrollHeight-innerHeight),behavior:'instant'});let tutuk=false,tutF=0;
const rayYer=e=>{const q=ray.getBoundingClientRect();return(e.clientY-q.top)/q.height};
rayK.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();tutuk=true;tutF=rayYer(e)-cl(scrollY/(kok.scrollHeight-innerHeight));rayK.setPointerCapture(e.pointerId);ray.classList.add('tut')});
rayK.addEventListener('pointermove',e=>tutuk&&git(rayYer(e)-tutF));for(const t of ['pointerup','pointercancel','lostpointercapture'])rayK.addEventListener(t,()=>{tutuk=false;ray.classList.remove('tut')});
// çubuğun kendisine basınca da oraya gider, basılı tutup sürüklenir (yalnızca fare)
ray.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.target.closest('.ray-durak'))return;e.preventDefault();tutuk=true;tutF=0;git(rayYer(e));rayK.setPointerCapture(e.pointerId);ray.classList.add('tut')});
rayK.addEventListener('keydown',e=>{const a={ArrowDown:.03,ArrowUp:-.03,PageDown:.1,PageUp:-.1}[e.key];if(a){e.preventDefault();git(scrollY/(kok.scrollHeight-innerHeight)+a)}});
(function rayKare(t){requestAnimationFrame(rayKare);const m=kok.scrollHeight-innerHeight,h=cl(scrollY/m),v=h-rayY;if(Math.abs(v)<.0002&&rayS<.01&&t>1500)return;rayY+=v*(sakin?1:tutuk?.6:.16);rayS+=(cl(Math.abs(v)*40)-rayS)*.12;
  rayD.style.transform=`scaleY(${rayY})`;rayK.style.top=rayY*100+'%';rayK.setAttribute('aria-valuenow',Math.round(h*100));rayK.style.setProperty('--sal',sakin?'0deg':Math.sin(t*.016)*13*rayS+'deg');
  const y=rayY*m+innerHeight*.02;rayN.forEach(b=>b.classList.toggle('gecti',b.y<=y));const z=y-innerHeight*.15;ray.classList.toggle('b1',z>rayN[1].y);ray.classList.toggle('b2',z>rayN[2].y);ray.classList.toggle('b3',z>rayN[3].y);
})(0);
// galeri: aç/kapa + tam ekran gezinme
{const G=$$('.gal a'),kut=$('#isik'),im=$('#isik img'),say=$('#isik p');let no=0;
 const goster=i=>{no=(i+G.length)%G.length;const a=G[no];im.src=a.href;im.alt=$('img',a).alt;say.textContent=`${no+1} / ${G.length}`;for(const d of [1,-1]){const x=new Image();x.src=G[(no+d+G.length)%G.length].href}};
 G.forEach((a,i)=>a.onclick=e=>{e.preventDefault();goster(i);kut.showModal()});
 $('.is-geri').onclick=()=>goster(no-1);$('.is-ileri').onclick=()=>goster(no+1);$('.is-kapat').onclick=()=>kut.close();
 kut.addEventListener('click',e=>{if(e.target===kut)kut.close()});kut.addEventListener('close',()=>G[no].focus({preventScroll:true}));
 kut.addEventListener('keydown',e=>{if(e.key==='ArrowRight')goster(no+1);if(e.key==='ArrowLeft')goster(no-1)});
 let tx=null;kut.addEventListener('pointerdown',e=>tx=e.clientX);kut.addEventListener('pointerup',e=>{if(tx!==null&&Math.abs(e.clientX-tx)>50)goster(no+(e.clientX<tx?1:-1));tx=null});im.draggable=false;
 $('.gal-hepsi').onclick=e=>{$('.gal').classList.add('acik');e.currentTarget.remove();duraklar()};}
// yazılar: yerinde sabit durur, sıradaki yazı alttan gelip yukarı iter
const sozOlc=()=>sozler.forEach(z=>z.style.setProperty('--sh',z.offsetHeight+'px'));sozOlc();addEventListener('resize',sozOlc);document.fonts.ready.then(sozOlc);
async function basla(){
  let r;try{r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){kok.classList.add('duz');return}
  r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1.02;
  const sc=new T.Scene();sc.environment=studyo(r);sc.environmentIntensity=.62;
  const FOV=24,cam=new T.PerspectiveCamera(FOV,1,.1,60),camB=new T.PerspectiveCamera(FOV,1,.1,60),Z=1/(2*Math.tan(FOV*D/2));
  const gun=new T.DirectionalLight(0xfff2dc,1.5);gun.position.set(-2.5,4,4);sc.add(gun);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;gun.castShadow=true;gun.shadow.mapSize.setScalar(innerWidth<820?1024:2048);Object.assign(gun.shadow.camera,{left:-1.2,right:1.2,top:1,bottom:-1,near:1,far:11});gun.shadow.bias=-.0006;gun.shadow.normalBias=.006;gun.shadow.radius=5;const dolgu=new T.DirectionalLight(0xcfe6ff,.5);dolgu.position.set(4,1,-2);sc.add(dolgu);
  let kaz,isik;try{[kaz,isik]=await Promise.all([kazYap('v3/kaz.bin'),atolyeIsik(r),document.fonts.load('800 20px Gabarito').catch(()=>0)])}catch(e){kok.classList.add('duz');return}
  const eks=new T.Group();eks.add(kaz.g);sc.add(eks);
  const doku=(dur,rgb)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),q=x.createRadialGradient(64,64,0,64,64,64);dur.forEach(([s,a])=>q.addColorStop(s,`rgba(${rgb},${a})`));x.fillStyle=q;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)};
  const golT=doku([[0,.62],[.25,.46],[.5,.2],[.75,.06],[1,0]],'8,36,30'),yt=doku([[0,1],[.4,.45],[1,0]],'255,255,255');
  const gol=(w,h,X,p=kaz.g)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:golT,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(X,.001,0);p.add(m);return m};
  const gA=gol(.9,.42,-.02),gB=gol(.38,.32,0);
  const noktalar=(n,renk,doku,op)=>{const g=new T.BufferGeometry(),p=new Float32Array(n*3);g.setAttribute('position',new T.BufferAttribute(p,3));g.boundingSphere=new T.Sphere(new T.Vector3(),99);const m=new T.PointsMaterial({color:renk,map:doku,transparent:true,opacity:op,depthWrite:false}),o=new T.Points(g,m);o.frustumCulled=false;o.visible=false;return{o,m,p,g,s:Array.from({length:n},()=>[Math.random(),Math.random()*6.283,Math.sqrt(Math.random()),.8+Math.random()*.4])}};
  const kum=noktalar(700,0xffffff,doku([[0,1],[.75,1],[.85,0],[1,0]],'255,255,255'),1);kum.m.depthWrite=true;kum.m.alphaTest=.5;kum.m.transparent=false;{const c=new Float32Array(2100),R=['#d9b27a','#8f6533','#e0c089','#6f4c25','#b98c50'].map(x=>new T.Color(x));for(let i=0;i<700;i++)R[i%5].toArray(c,i*3);kum.g.setAttribute('color',new T.BufferAttribute(c,3));kum.m.vertexColors=true}eks.add(kum.o);
  const sis=noktalar(260,0xffbe1a,yt,.2);sc.add(sis.o);
  const buhar=noktalar(130,0xffffff,yt,.5);0;
  const ML=malzemeler(isik),kalip=kalipYap(kaz.geo,ML),bant=bantYap(kaz,kalip,gol,ML);kaz.govde.receiveShadow=true;sc.add(bant.g);
  bant.g.add(buhar.o);bant.g.traverse(o=>o.layers.set(1));for(const l of [gun,dolgu])l.layers.enableAll();r.autoClear=false;const delik=delikYap(ML);kaz.g.add(delik.g);const akG=new T.CylinderGeometry(.0105,.0075,.9,20,1,true);akG.translate(0,.45,0);const akD=delik.kd.clone();akD.repeat.set(1,9);const ak=new T.Mesh(akG,new T.MeshStandardMaterial({map:akD,bumpMap:akD,roughness:1}));ak.visible=false;eks.add(ak);const tab=tabancaYap(ML);sc.add(tab.g);tab.g.visible=false;
  const komp=new T.Group();eks.add(komp);gol(1.3,.8,0,komp);komp.visible=false;kompresorYap(ML).then(m=>komp.add(m)).catch(()=>{});

  let W,H,mob,yerP=[];
  // presin tepesi başlığın alt ucuna hafifçe değecek yükseklik
  let bo=.4,psi=0,bx=0,by=-.3;const bantYeri=()=>{bo=mob?Math.min(.33,W/H*.68):Math.min(.43,W/H*.28);psi=(mob?-50:-30)*D;bx=mob?-.17*W/H:-.235*W/H;by=-.3;
    const h1=$('.giris h1'),sp=h1.lastElementChild.getBoundingClientRect(),fs=parseFloat(getComputedStyle(h1).fontSize),nt=$('.giris-not'),hedefY=sp.top+scrollY+fs*(mob?.80:.74),w=new T.Vector3();
    if(!mob){const sag=nt.offsetWidth>fs*1.72;nt.style.left=sp.left+fs*.07+'px';nt.style.top=sp.top+scrollY+fs*(sag?1.16:.92)+'px';nt.style.bottom='auto'}else nt.style.left=nt.style.top=nt.style.bottom='';
    for(let k=0;k<6;k++){bant.g.rotation.y=psi;bant.g.scale.setScalar(bo);bant.g.position.set(bx,by,0);bant.g.updateMatrixWorld(true);w.set(0,kalip.cy+.72,-1.3);bant.g.localToWorld(w);w.project(camB);by=cl(by+((1-w.y)/2*H-hedefY)/H,mob?-.2:-.4,-.1)}};
  document.fonts.ready.then(()=>W&&bantYeri());
  const boyut=()=>{W=cv.clientWidth;H=cv.clientHeight;mob=W<820;r.setPixelRatio(Math.min(devicePixelRatio,mob?2:1.75));r.setSize(W,H,false);cam.aspect=camB.aspect=W/H;cam.updateProjectionMatrix();camB.clearViewOffset();camB.position.set(0,.55,Z);camB.lookAt(0,0,0);camB.layers.set(1);camB.updateProjectionMatrix();camB.updateMatrixWorld(true);bantYeri();
    yerP=YER.map((y,i)=>{const son=mob&&i===2,PH=son?H*.74:H,s=Math.max(W/y.w,PH/y.h),gx=W*(mob?.5:.64),gy=H*(mob?.46:.56);const ox=cl(gx-y.x*s,W-y.w*s,0),oy=son?0:cl(gy-(y.alt+y.ust)/2*s,H-y.h*s,0);
      const im=$('img',fotolar[i]);im.style.cssText=`width:${y.w*s}px;height:${y.h*s}px;transform:translate(${ox}px,${oy}px)`;
      const X=ox+y.x*s,A=oy+y.alt*s,U=oy+y.ust*s;return{yaw:y.yaw,tilt:0,o:[0,0,0],a:[X/W*2-1,1-A/H*2],boy:(A-U)/H,X,Y:(A+U)/2,R:Math.hypot(Math.max(X,W-X),H)}})};
  boyut();let sonW=innerWidth;addEventListener('resize',()=>{if(innerWidth!==sonW||!mob){sonW=innerWidth;boyut()}});
  const bol=$$('[data-poz]').map(el=>({el,ad:el.dataset.poz}));
  const duzP=p=>({yaw:p.yaw,tilt:p.tilt,egim:p.egim||0,ox:p.o[0],oy:p.o[1],ax:p.a[0],ay:p.a[1],boy:p.boy});
  const karis=(A,B,f)=>{const o={};for(const k in A)o[k]=k==='boy'?Math.exp(lerp(Math.log(A.boy),Math.log(B.boy),f)):lerp(A[k],B[k],f);return o};
  const yakin={kum:1,gaga:1,goz:1,cimen:1,ayak:1};
  const poz=(ad,q)=>{if(ad==='giris')ad='gaga';if(ad==='cimen'&&q>.3)return q>.62?poz('ayak',0):karis(poz('cimen',0),poz('ayak',0),ya(.3,.62,q));if(ad==='yer'){const t=cl(q*3.0,0,2.999);const k=Math.floor(t),s=t-k;if(k===0)return duzP(yerP[0]);const f=ya(.16,.42,s),o=karis(duzP(yerP[k-1]),duzP(yerP[k]),f);o.ay+=Math.sin(f*Math.PI)*.22;return o}
    const p=duzP(POZ[ad][mob?1:0]),en=W/H;if(!yakin[ad])p.boy=Math.min(p.boy,en*(mob?1.02:.58));else if(!mob)p.boy*=cl(en/1.6,.7,1.1);return p};
  const olc=$('.olcu-cizim'),cz={b:$('#cz-b'),u:$('#cz-u')},et={b:$('#et-b'),u:$('#et-u')};
  const v=new T.Vector3(),yerp=(X,Y,Q)=>{v.set(X,Y,Q).applyMatrix4(kaz.g.matrixWorld).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]};
  const od=new T.Vector3(),merk=new T.Vector3(0,.5,0),hed=new T.Vector3(),uc=new T.Vector3(),bantP=new T.Vector3(),yon=new T.Vector3(),qy=new T.Quaternion(),Yk=new T.Vector3(0,1,0),Zk=new T.Vector3(0,0,1),Xk=new T.Vector3(1,0,0),ren=new T.Color(),SARI=new T.Color('#ffb40f'),SIYAH=new T.Color('#0a0a0a'),YESIL=new T.Color('#15964a');
  const IST=['gaga','goz','cimen'],bo2=Object.fromEntries(IST.map(a=>[a,{u:0,hedef:0}]));
  let son=0,gt=0,kumT=0,gS=1,fisG=0,kumP=0,akT=0,tabAd='gaga',ilk=true,cur=null,tabG=0,hKal=null;
  const nokta=(x,y,z)=>hed.set((610-x)/1263,(1355-y)/1263,z/1263);
  function kare(n){requestAnimationFrame(kare);const dt=Math.min(.05,(n-son)/1000);son=n;
    const so=sorS.getBoundingClientRect();if(document.hidden)return;
    const vis=so.top>0;cv.style.visibility=vis?'':'hidden';$('.fotolar').style.visibility=vis?'':'hidden';if(!vis)return;
    const oy=innerHeight/2;let i=0;const K=bol.map(b=>{const q=b.el.getBoundingClientRect(),pay=Math.max(0,q.height-innerHeight)/2;return{c:q.top+q.height/2-oy,pay,ic:cl(-q.top/Math.max(1,q.height-innerHeight)),gen:cl((-q.top/innerHeight+.28)/((q.height-innerHeight)/innerHeight+.56))}});
    while(i<bol.length-1&&K[i+1].c-K[i+1].pay<0)i++;
    const ad=bol[i].ad,sad=(bol[i+1]||bol[i]).ad;let f=0;if(i<bol.length-1){const a=K[i].c+K[i].pay,b=K[i+1].c-K[i+1].pay;const ham=-a/Math.max(1,b-a);f=ad==='giris'?yum(ara(.02,.8,ham)):yum(ara(.2,.8,ham))}
    const prog=A=>{const j=bol.findIndex(b=>b.ad===A);return j<i?1:j>i?0:K[j].ic};
    ren.copy(renk[ad]).lerp(renk[sad],f);kok.style.setProperty('--fon','#'+ren.getHexString());
    const h=karis(poz(ad,K[i].ic),poz(sad,0),f);
    const yq=prog('yer');
    if(ilk||sakin||!cur){cur={...h};ilk=false}else for(const k in h)cur[k]+=(h[k]-cur[k])*(1-Math.exp(-dt*(ad==='yer'?14:9)));

    // ---- 1. üretim bandı: boşta sürekli akar; kaydırınca son çıkan kaz (1. sıradaki) öne iner
    const gO=ad==='giris'?1-f:0;gS=sakin?gO:gS+(gO-gS)*(1-Math.exp(-dt*9));if(gO===1&&gS>.997)gS=1;
    const birak=gS<1||scrollY>innerHeight*.02;if(!birak&&!sakin)gt+=dt;
    bant.g.visible=scrollY<innerHeight*1.6;
    bant.g.rotation.y=psi;bant.g.scale.setScalar(bo);bant.g.position.set(bx,by,0);bant.g.updateMatrixWorld(true);
    const bd=bant.don(gt,birak);
    bantP.copy(bant.secili().position);bant.g.localToWorld(bantP);          // kazın banttaki yeri (kaydırmasız)
    bant.g.position.y=by+bd.vur*.006;
    const bz=bd.buhar;buhar.o.visible=!sakin&&bz>0&&bz<1;if(buhar.o.visible){buhar.m.opacity=.36*Math.sin(Math.PI*Math.sqrt(bz));buhar.m.size=.34*bo/.43*(1+bz);
      buhar.s.forEach((q,j)=>{const R=.2+.5*bz*q[3];buhar.p[j*3]=Math.cos(q[1])*R*q[2];buhar.p[j*3+1]=q[0]*1.05+bz*.45;buhar.p[j*3+2]=Math.sin(q[1])*R*q[2]});buhar.g.attributes.position.needsUpdate=true}
    kaz.g.visible=ad!=='giris'||birak;
    const yaw=lerp(cur.yaw*D,psi,gS);
    const s=Math.exp(lerp(Math.log(cur.boy),Math.log(bo),gS));eks.scale.setScalar(s);kaz.g.quaternion.setFromAxisAngle(Zk,cur.tilt*D).premultiply(qy.setFromAxisAngle(Yk,yaw));if(Math.abs(cur.egim)>.01)kaz.g.quaternion.premultiply(qy.setFromAxisAngle(Xk,cur.egim*D));
    kaz.g.position.copy(merk).sub(od.copy(merk).applyQuaternion(kaz.g.quaternion));
    od.set(cur.ox,cur.oy,0).applyQuaternion(kaz.g.quaternion).add(kaz.g.position).multiplyScalar(s);
    eks.position.set(cur.ax*.5*W/H-od.x,cur.ay*.5-od.y,-od.z);
    if(gS>0){const w=gS;eks.position.lerp(bantP,w);const k=1-w;eks.position.y+=scrollY/innerHeight*w;eks.position.z+=.3*yum(cl(k/.4))*w}
    cam.position.set(0,0,Z);cam.lookAt(0,0,0);cam.position.y=lerp(.16,.55,gS);cam.lookAt(0,0,0);
    // ---- 2. boya
    // Sıra hep aynı: tabanca gelir -> tetik çekilir, sis çıkar -> boya tabancanın baktığı yerde ilerler
    const gen=A=>K[bol.findIndex(b=>b.ad===A)].gen;let su=null;
    for(const A of IST){const g0=gen(A),q=bo2[A],hed2=ara(.15,.9,g0);q.hedef=hed2;if(g0>0&&g0<1)su=A;
      if(g0>=1||sakin)q.u+=(hed2-q.u)*(1-Math.exp(-dt*(sakin?99:7)));else if(hed2<q.u)q.u+=(hed2-q.u)*(1-Math.exp(-dt*9));if(g0>=1&&q.u>.995)q.u=1;if(g0<=0&&q.u<.003)q.u=0}
    const ka=su&&bo2[su],gs=su?gen(su):0;
    const gelT=su&&(gs<.97||ka.u<.985)&&gs>.01?1:0;if(su)tabAd=su;
    tabG+=(gelT-tabG)*(1-Math.exp(-dt*(gelT?7:9)));
    const ilerle=su&&ka.hedef>ka.u+.0015&&!sakin;
    const bosluk=su==='cimen'&&ka.u>.4&&ka.u<.5;
    fisG+=((ilerle&&tabG>.93&&!bosluk?1:0)-fisG)*(1-Math.exp(-dt*(ilerle?16:7)));
    if(ilerle&&gs<1&&(fisG>.75||(bosluk&&tabG>.93)))ka.u=Math.min(ka.hedef,ka.u+Math.min(dt*(su==='goz'?1.5:.85),Math.max(dt*.12,(ka.hedef-ka.u)*dt*6)));
    const ug=bo2.gaga.u,uz=bo2.goz.u,uc1=ara(0,.41,bo2.cimen.u),uc2=ara(.49,1,bo2.cimen.u);
    // cephe konumları (kaz px): tabanca da boya da aynı sayıyı kullanır
    const cg=lerp(8,262,ug),cc=lerp(425,815,uc1);
    kaz.u.uGaga.value=ug>0?cg:-999;kaz.u.uGoz.value=uz;kaz.u.uCim.value=uc1>0?cc:-999;kaz.u.uAyak.value=uc2;kaz.u.uIslak.value=fisG;kaz.u.uHazir.value=sakin&&gO<1?0:ya(.7,1,gS);
    let rk=SARI,geri=0;
    if(tabAd==='gaga')nokta(cl(cg,46,200),lerp(228,200,cl((cg-46)/154))+Math.sin(ug*44)*lerp(5,32,ug),lerp(6,72,cl((cg-46)/154)));
    else if(tabAd==='goz'){rk=SIYAH;nokta(228,149,90)}
    else{const w=bo2.cimen.u;geri=Math.sin(Math.PI*ara(.4,.5,w));if(w<.45){rk=YESIL;nokta(cl(cc,485,725),1268+Math.sin(uc1*40)*55,168-15*Math.pow(Math.abs(cl(cc,485,725)-605)/120,2))}
      else if(uc2<.42){const l=uc2/.42;nokta(652+Math.sin(l*26)*18,lerp(1148,1248,l),165)}
      else{const l=(uc2-.42)/.58;nokta(lerp(680,512,l),1282+Math.sin(l*34)*30,178)}}
    tab.g.visible=tabG>.01;sis.o.visible=tab.g.visible&&fisG>.04;tab.tetik.rotation.x=.24*fisG;
    eks.updateMatrixWorld(true);
    if(tab.g.visible){kaz.g.localToWorld(hed);const ts=mob?.8:1.08;
      yon.set(mob?.55:.8,tabAd==='cimen'?.22:-.06,.62).normalize();uc.copy(hed).addScaledVector(yon,((tabAd==='gaga'?.22:.18)+.14*geri)*ts);uc.x+=(1-tabG)*1.1;uc.y-=(1-tabG)*.2;
      if(fisG>.5&&!sakin){uc.x+=Math.sin(n*.05)*.0015;uc.y+=Math.cos(n*.061)*.0015}
      tab.g.position.copy(uc);tab.g.up.set(0,1,0);tab.g.lookAt(hed.x+(1-tabG)*1.1,hed.y,hed.z);tab.g.scale.setScalar(ts);tab.boya.color.copy(rk);
      if(sis.o.visible){sis.m.color.copy(rk);sis.m.opacity=(rk===SIYAH?.13:.16)*fisG;sis.m.size=(rk===SIYAH?.018:.04)*ts;const dar=rk===SIYAH?.35:1;
        sis.s.forEach((q,j)=>{const t=sakin?q[0]:(q[0]+n*.0021*q[3])%1,R=.05*t*ts*q[2]*dar,c=Math.cos(q[1])*R,e=Math.sin(q[1])*R;sis.p[j*3]=lerp(uc.x,hed.x,t)+c*.75;sis.p[j*3+1]=lerp(uc.y,hed.y,t)+e;sis.p[j*3+2]=lerp(uc.z,hed.z,t)-c*.6+.01});sis.g.attributes.position.needsUpdate=true}}
    const kg=ad==='cimen'?1-ya(0,.5,f):sad==='cimen'?ya(.5,1,f):0;komp.visible=kg>.01;if(komp.visible){komp.scale.setScalar(1.0);komp.position.set((mob?.34:.6)+(1-kg)*1.4,0,mob?-.75:-.5);komp.rotation.y=mob?-.5:-.95;if(fisG>.5&&!sakin)komp.position.y=Math.abs(Math.sin(n*.06))*.004;eks.updateMatrixWorld(true)}

    const duz=cl(1-Math.abs(cur.tilt)/40)*(1-cl((gS-.02)*4));gA.material.opacity=.75*duz;gB.material.opacity=duz;gA.visible=gB.visible=duz>.01;
    // ---- kum: tıpa çıkar, kum dolar, tıpa kapanır
    {const pk=gen('kum'),hedefK=sakin?.6:pk;kumP+=(hedefK-kumP)*(1-Math.exp(-dt*6));const ters=ya(150,176,Math.abs(cur.tilt)),p=kumP;
      const cik=ya(.16,.30,p)*(1-ya(.80,.93,p)),yuk=Math.sin(Math.PI*.5*ara(0,.45,cik)),yan=ya(.35,1,cik);
      delik.tipa.position.set(.15*yan,-.11*yuk-.02*Math.sin(Math.PI*yan),-.02*yan);delik.tipa.rotation.set(0,cik*7,-.5*yan);delik.tipa.visible=ters>.3;
      const dol=ara(.36,.78,p);delik.yuz.position.y=lerp(.125,.012,dol);delik.yuz.visible=dol>0&&ters>.3;
      const akis=ters*ya(.30,.35,p)*(1-ya(.76,.80,p));akT+=(akis-akT)*(1-Math.exp(-dt*9));ak.visible=kum.o.visible=akT>.02&&ters>.6;
      if(ak.visible){if(!sakin)kumT+=dt;const hx=kaz.g.position.x,hy=kaz.g.position.y,hz=kaz.g.position.z;ak.position.set(hx,hy-.03,hz);const in2=.35+.65*akT;ak.scale.set(in2,1,in2);akD.offset.y=(kumT*2.6)%1;akD.offset.x=Math.sin(kumT*3)*.1;kum.m.size=.0052*s;
        kum.s.forEach((q,j)=>{let X,Y,Q;if(j<430){const t=(q[0]+kumT*1.5*q[3])%1,R=.004+.0105*q[2]*(1.15-.3*t)*in2;X=Math.cos(q[1])*R;Y=.85*(1-t*t);Q=Math.sin(q[1])*R}
          else{const t=(q[0]+kumT*1.7*q[3])%1,v=.012+.05*q[2];X=Math.cos(q[1])*v*t*1.6;Q=Math.sin(q[1])*v*t*1.6;Y=.012+.075*q[2]*t*(1-t)*2.6-.03*t*t}
          kum.p[j*3]=hx+X;kum.p[j*3+1]=hy+Y*(j<430||akT>.5?1:9);kum.p[j*3+2]=hz+Q});kum.g.attributes.position.needsUpdate=true}}

    // ---- 3. evdeki yeri: iris açılır, 3D kaz fotoğraftakine dönüşür
    const t=cl(yq*3,0,2.999),k=Math.floor(t),e=t-k;let sol=1;
    fotolar.forEach((fo,j)=>{let a=0;if(j===k)a=ya(k?.42:.1,k?.66:.42,e);if(j===k-1)a=1-ya(0,.16,e);if(ad!=='yer')a=0;
      const P=yerP[j];fo.style.visibility=a>0?'visible':'hidden';fo.style.clipPath=`circle(${a*a*P.R}px at ${P.X}px ${P.Y}px)`});
    if(ad==='yer'){const b=k?.66:.42;sol=1-ya(b,b+.1,e);if(k<2)sol=Math.max(sol,ya(.9,1,e))}
    cv.style.opacity=sol;
    const pv=ad==='yer'&&yq>.04;panel.classList.toggle('gor',pv);panel.classList.toggle('son',pv&&k===2&&e>.5);const bk=e<.2&&k?k-1:k;pb.forEach((x,j)=>x.hidden=j!==bk);
    if(mob)for(const z of sozler){const q=z.getBoundingClientRect();z.style.opacity=cl(1.25-(innerHeight-104-q.bottom)/(innerHeight*.5))}
    {const y=scrollY/innerHeight;if(y<1.2)sozler[0].style.opacity=mob?ara(.44,.58,y):ara(.66,.82,y);else if(!mob)sozler[0].style.opacity=1}
    r.clear();if(bant.g.visible){camB.setViewOffset(W,H,0,scrollY,W,H);r.render(sc,camB);r.clearDepth()}cam.layers.set(0);r.render(sc,cam);

    const oo=ad==='olcu'?1-f:sad==='olcu'?f:0,og=cl((oo-.8)/.2)*cl(1-(Math.abs(cur.tilt)+cur.egim*2)/8);olc.style.opacity=og;
    if(og>0){const X=-.424,XX=.449,a=yerp(-.48,0,0),b=yerp(-.48,og,0),c=yerp(X,-.07,0),e2=yerp(lerp(X,XX,og),-.07,0),q=8;
      cz.b.setAttribute('d',`M${a[0]-q} ${a[1]}H${a[0]+q}M${a}L${a[0]} ${b[1]}M${a[0]-q} ${b[1]}H${a[0]+q}`);cz.u.setAttribute('d',`M${c[0]} ${c[1]-q}V${c[1]+q}M${c}L${e2[0]} ${c[1]}M${e2[0]} ${c[1]-q}V${c[1]+q}`);
      et.b.setAttribute('x',a[0]+16);et.b.setAttribute('y',a[1]+(yerp(-.48,1,0)[1]-a[1])*.86);et.u.setAttribute('x',(c[0]+yerp(XX,-.07,0)[0])/2);et.u.setAttribute('y',c[1]+30);$('#sayi').textContent=Math.round(60*og)}
    else $('#sayi').textContent='60';
  }
  kok.classList.add('hazir');requestAnimationFrame(n=>{son=n;kare(n)});
}
basla();
