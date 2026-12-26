// Le voyage : une carte en papier, une maquette par ville, et un avion qui grandit à chaque étape.
import * as T from 'three';
import land from './land.json';
import nuages from './nuages.json';

const my=l=>Math.log(Math.tan(Math.PI/4+l*Math.PI/360))*180/Math.PI,m0=my(42);
const pos=(lon,lat)=>new T.Vector3(lon-10,0,-(my(lat)-m0));
const C=[pos(10.62,34.76),pos(19.04,47.5),pos(5.72,45.19),pos(7.2,43.715),pos(7.42,43.75)];
const D=[19,6.6,6.2,5,1.7,1.05],H=.04;            // distance de la caméra à chaque étape, épaisseur du papier
const ease=u=>{u=Math.min(1,Math.max(0,u));return u*u*u*(u*(u*6-15)+10)};
// une lumière par ville : ciel, mer, soleil
const MOOD=[['#ddf1fc','#aed6ec','#ffffff'],['#dff1fb','#9fd3ea','#fffdf8'],['#dbe8f5','#9dc3e2','#f6f6ff'],['#e4f0f8','#b0d2e6','#ffffff'],['#d3edfb','#74bde6','#fffefb'],['#cbe1f3','#5fa3d3','#fffaf4']].map(m=>m.map(c=>new T.Color(c)));

window.voyage=(canvas,labels,calm,bas)=>{
  const R=new T.WebGLRenderer({canvas,antialias:true}),S=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.01,200),phone=innerWidth<820;
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  const sky=MOOD[0][0].clone();S.background=sky;S.fog=new T.Fog(sky,10,40);
  const hemi=new T.HemisphereLight('#ffffff','#8db9d6',1.3);S.add(hemi);
  const sun=new T.DirectionalLight('#ffffff',2.1);sun.castShadow=true;sun.shadow.mapSize.setScalar(phone?1024:2048);sun.shadow.radius=5;S.add(sun,sun.target);
  const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.95,...o});
  const ground=M('#edf4f9'),paper=M('#ffffff'),fold=M('#ffffff',{flatShading:true}),shade=M('#d3e2ec'),coral=M('#ef5544'),sand=M('#ffda80'),blue=M('#6fb1d8'),night=M('#2a3d56');
  const cast=o=>{o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});return o};
  const mesh=(g,m,x=0,y=0,z=0,s)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);if(s)o.scale.set(...s);return o};

  const sea=mesh(new T.PlaneGeometry(400,400),M('#b4dcf0'));sea.rotation.x=-Math.PI/2;sea.receiveShadow=true;S.add(sea);
  land.forEach(a=>{const s=new T.Shape();let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];i?s.lineTo(x/1000,y/1000):s.moveTo(x/1000,y/1000)}
    const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:H,bevelEnabled:false}),[ground,shade]);m.rotation.x=-Math.PI/2;m.castShadow=m.receiveShadow=true;S.add(m)});

  // les Alpes : une feuille froissée
  let alpes;
  {const h2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},n2=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y);x-=X;y-=Y;x=x*x*(3-2*x);y=y*y*(3-2*y);return(h2(X,Y)*(1-x)+h2(X+1,Y)*x)*(1-y)+(h2(X,Y+1)*(1-x)+h2(X+1,Y+1)*x)*y};
   const ridge=(x,y)=>{let s=0,a=.55,f=1.5;for(let i=0;i<4;i++){s+=a*(1-Math.abs(2*n2(x*f+i*7,y*f)-1));f*=2.05;a*=.5}return s};
   const relief=(arc,x0,x1,y0,y1,nx,ny,amp,wide,bas='#c9dbe7',g0=0)=>{const near=(x,y)=>{let m=9;for(let i=0;i<arc.length-1;i++){const[a,b]=arc[i],[c,d]=arc[i+1],t=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2)));m=Math.min(m,Math.hypot(x-a-t*(c-a),(y-b-t*(d-b))*1.35))}return m};
    const v=[],c=[],id=[],E=[],lo=new T.Color(bas),hi=new T.Color('#ffffff'),k=new T.Color();
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=x0+i/nx*(x1-x0)+(h2(i,j)-.5)*.035,y=y0+j/ny*(y1-y0)+(h2(j,i)-.5)*.03,e=Math.exp(-((near(x,y)/wide)**2)),h=(e-.06)*Math.pow(ridge(x,y),2.1)*amp,p=pos(x,y);E.push(e);v.push(p.x,H-.002+h,p.z);k.copy(lo).lerp(hi,Math.min(1,Math.max(0,g0?(h-g0)*4.2:(h-.05)*8)));if(g0)k.lerp(new T.Color('#e9f1f6'),1-Math.min(1,Math.max(0,(e-.06)*3.4)));c.push(k.r,k.g,k.b)}
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;if(Math.max(E[a],E[a+1],E[a+nx+1],E[a+nx+2])<.05)continue;id.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(id);g.computeVertexNormals();const m=new T.Mesh(g,M('#ffffff',{vertexColors:true,flatShading:true}));m.castShadow=m.receiveShadow=true;S.add(m);return m};
   alpes=relief([[4.2,45.95],[5,46.2],[5.9,46.3],[6.8,46.1],[7.5,45.6]],3.0,8.6,45.3,47.2,54,24,1.14,.66,'#9dbbd0',.2);
   relief([[6.75,44.62],[6.85,45.2],[7.2,45.95],[8.6,46.5],[10.6,46.85],[13.2,47.1]],5.4,14.8,43.95,48,150,78,.56,.56);
   relief([[17.6,48.6],[19.6,49.2],[22,49.1],[24.2,48],[25.4,46.6],[24.6,45.5],[22.8,45.2]],16.6,26.6,44.3,50,130,84,.4,.5);
   relief([[8.6,44.45],[10.6,44.2],[12.6,43.2],[13.6,42.2],[14.8,41.1],[16,40]],7.8,17,39.4,45,110,80,.22,.28);
   relief([[8,35.2],[8.9,35.7],[9.6,36.3]],7,10.4,34.5,37,44,34,.16,.3)}

  // les fleuves : des rubans bleus posés sur la carte
  const water=M('#8cc3e2'),river=(p,w)=>{const c=new T.CatmullRomCurve3(p.map(q=>q.isVector3?q:pos(...q))),n=90,v=[],id=[];for(let i=0;i<=n;i++){const a=c.getPointAt(i/n),t=c.getTangentAt(i/n),r=w(i/n);v.push(a.x-t.z*r,H+.003,a.z+t.x*r,a.x+t.z*r,H+.003,a.z-t.x*r);if(i<n){const k=i*2;id.push(k,k+1,k+2,k+1,k+3,k+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(id);g.computeVertexNormals();const m=new T.Mesh(g,M('#8cc3e2',{side:T.DoubleSide}));m.receiveShadow=true;S.add(m)};
  const kb=D[2]*.0165,rb=-.5,ld=(x,z)=>new T.Vector3(C[1].x+(x*Math.cos(rb)+z*Math.sin(rb))*kb,0,C[1].z+(-x*Math.sin(rb)+z*Math.cos(rb))*kb);
  river([[13.4,48.4],[15.6,48.3],[17.1,48.1],[18.2,47.8],ld(-7,3.3),ld(0,3.3),ld(8,3.3),[19.9,46.3],[19.3,45.3],[20.5,44.8],[22.4,44.6]],u=>.028+.115*Math.exp(-(((u-.545)/.13)**2)));
  river([[6.2,46.3],[5.7,45.95],[4.85,45.72],[4.8,44.9],[4.75,43.9],[4.7,43.4]],u=>.022+.012*u);river([[6.9,45.35],[6.2,45.45],[5.86,45.3],[5.6,45.24],[5.2,45.15],[4.86,45]],()=>.016);river([[7.7,45.05],[9,45.1],[10.6,45],[12.3,44.95]],u=>.016+.014*u)

  // une maquette découpée par ville, posée debout sur la carte
  const box=new T.BoxGeometry(1,1,1),load=(m,src,f)=>{const t=new T.Texture(),im=new Image();t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;im.onload=()=>{t.image=im;t.needsUpdate=true;m.map=t;m.visible=true;m.needsUpdate=true;f&&f(im);go()};im.src=src};
  const flat=o=>new T.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,fog:false,...o}),plan=new T.PlaneGeometry(1,1);
  // ancrage : part de l'image sous le point de la ville, décalage horizontal
  const ANC=[.06,.06,.1,.05,.39],DEC=[0,0,0,-.13,.1];
  const vues=C.map((c,i)=>{const g=new T.Group(),im=mesh(plan,flat({visible:false})),om=mesh(plan,new T.MeshBasicMaterial({visible:false,alphaTest:.5,side:T.DoubleSide,colorWrite:false,depthWrite:false})),sol=mesh(plan,flat({color:'#16405f',opacity:.3,depthTest:true,visible:false}));
    om.castShadow=i!=3;const v={g,im,om,sol,r:.6};load(im.material,`carte-${i+1}.webp`,m=>{v.r=m.height/m.width;om.material.map=im.material.map;om.material.visible=true;om.material.needsUpdate=true});g.add(im,om);S.add(g);return v});
  // Nice : la baie des Anges creusée dans la carte, et les baigneurs
  const baie=new T.Group(),bain=[1,2].map(n=>{const m=mesh(plan,flat({visible:false}));load(m.material,`baigneurs-${n}.webp`);vues[3].g.add(m);return m});{
    const f=p=>{const s=new T.Shape(p.map(([x,y])=>new T.Vector2((x-725)/656,(735-y)/656/.731)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);return g},rive=[[1205,268],[1262,300],[1290,352],[1350,372],[1395,418],[1470,428],[1530,462],[1640,470]];
    const bord=mesh(f([[800,760],[815,640],[835,560],[850,500],[900,410],[960,335],[1080,310],[1180,280],...rive.map(([x,y])=>[x,y-13]),[1640,500],[1530,492],[1395,450],[1290,384],[1180,330]]),shade,0,.002),eau=mesh(f([[800,760],[815,640],[835,560],[850,500],[900,410],[960,335],[1080,310],[1180,290],...rive,[1700,520],[1700,1000],[800,1000]]),sea.material,0,.004);bord.receiveShadow=eau.receiveShadow=true;baie.add(bord,eau)}S.add(baie);

  // la route : des tirets, rouges une fois parcourus
  const legs=[],ahead=new T.Color('#88b4cf'),done=new T.Color('#ef5544'),up=new T.Vector3(0,0,1);
  for(let i=0;i<4;i++){const a=C[i],b=C[i+1],d=a.distanceTo(b),h=d*.12,f=u=>new T.Vector3().lerpVectors(a,b,u).setY(H+Math.min(D[i+1],D[i+2])*.03+Math.sin(Math.PI*u)*h);
    const n=i==3?22:44,m=new T.InstancedMesh(box,new T.MeshBasicMaterial(),n),q=new T.Matrix4(),t=new T.Quaternion(),r0=Math.log(D[i+1]*.0042),r1=Math.log(D[i+2]*.0042);
    for(let j=0;j<n;j++){const u=(j+.5)/n,p=f(u),v=f(Math.min(1,u+.01)).sub(f(Math.max(0,u-.01))),r=Math.exp(r0+(r1-r0)*u);t.setFromUnitVectors(up,v.normalize());q.compose(p,t,new T.Vector3(r,r*.6,Math.min(d/n*.55,r*7)));m.setMatrixAt(j,q);m.setColorAt(j,ahead)}m.frustumCulled=false;S.add(m);legs.push({f,m,n})}

  // les nuages : les mêmes que dans le ciel du départ
  const clouds=[];nuages.forEach(([src,ar],w)=>{const t=new T.Texture(),im=new Image();t.colorSpace=T.SRGBColorSpace;im.onload=()=>{t.image=im;t.needsUpdate=true;go()};im.src=src;
    legs.forEach((l,i)=>{const s=[2.1,1.9,.95,.13][i],W=[2.9,2.6,1.1,.12][i];for(let n=w;n<6;n+=2){const c=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,opacity:.92})),p=l.f((n+.8)/6.6),sd=n%3?1:-1;c.scale.set(s,s*ar,1).multiplyScalar(.75+((n*5)%4)*.16);c.position.set(p.x+sd*W*(.75+((n*3)%4)*.2),p.y+s*.22,p.z-W*(.25+((n*7)%5)*.14));c.userData=[c.position.x,s,n];clouds.push(c);S.add(c)}})});

  // l'avion grandit : papier, hélice, jet
  const plane=new T.Group(),ships=[1,2,3].map(n=>{const m=mesh(plan,flat({visible:false,alphaTest:.02}));m.renderOrder=40;m.userData=.5;load(m.material,`avion-${n}.webp`,im=>{m.userData=im.height/im.width});plane.add(m);return m});S.add(plane);
  const flou=document.createElement('canvas');flou.width=flou.height=128;{const c=flou.getContext('2d'),g=c.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.45,'#ffffffb0');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,128,128)}
  const ombre=mesh(plan,flat({color:'#1c3f5a',opacity:.16,map:new T.CanvasTexture(flou)}));ombre.renderOrder=39;ombre.rotation.x=-Math.PI/2;S.add(ombre);
  const ax=new T.Vector3(),ay=new T.Vector3(),az=new T.Vector3();let sens=1,inc=0,Hz=[];const SENS=[1,1,-1,1,1],BAS=[.05,.05,.07,-.06,-.02];

  const mid=new T.Vector3(1.6,0,-.3),tg=new T.Vector3(),pp=new T.Vector3(),q=new T.Vector3(),sd=new T.Vector3(-.62,1,.42).normalize();let W=1,Hh=1,want=0,cur=0,on=false,run=0,mx=0,msm=0,yaw=0,last=0,lent=0,vus=0,niv=0,sx=0,sy=0,grow=[1,0,0];
  const size=()=>{W=canvas.clientWidth;Hh=canvas.clientHeight;if(!W)return;R.setPixelRatio(Math.min(devicePixelRatio||1,[W<820?1.5:1.75,1.2,1,.8][niv]));R.setSize(W,Hh,false);cam.aspect=W/Hh};
  const frame=ms=>{run=0;const s=calm?2:ms/1000,dt=Math.min(.12,(ms-last)/1000);if(last&&ms-last<400){vus++;if(ms-last>27)lent++;if(vus>=24){if(lent>14&&niv<3){niv++;if(niv==2)sun.castShadow=!phone;if(niv==3)sun.castShadow=false;size()}vus=lent=0}}last=ms;cur=calm?Math.round(want):cur+(want-cur)*(1-Math.exp(-dt*6.5));if(Math.abs(want-cur)<.0004)cur=want;msm+=(mx-msm)*.05;
    const i=Math.min(4,Math.floor(cur)),u=ease((cur-i-.22)/.56),small=W<820;let d=Math.exp(Math.log(D[i])*(1-u)+Math.log(D[i+1])*u);if(small)d*=1.2;
    [0,1,2].forEach(n=>[sky,sea.material.color,sun.color][n].copy(MOOD[i][n]).lerp(MOOD[i+1][n],u));
    if(i==0){pp.copy(legs[0].f(0));tg.lerpVectors(mid,C[0],u);pp.x-=(1-u)*3;pp.z+=(1-u)*2}else{pp.copy(legs[i-1].f(u));tg.copy(pp).setY(pp.y*.85);d*=1+(i<3?.42:.3)*Math.sin(Math.PI*u)}
    const vol=i&&u>0&&u<1?Math.sin(Math.PI*u):0,Hv=Hz.length?(Hz[Math.max(0,i-1)]*(1-u)+Hz[Math.min(4,i)]*u)*(1-vol)+Hz[5]*vol:Hh,px=v=>v/Hh*2*d*Math.tan(cam.fov*Math.PI/360);
    // hauteur de la photo de l'étape, en pixels
    const hp=n=>small?Math.min((Hz[n]||Hh)-58,W*.84*vues[n].r):Math.min(Hh*.66,W*.47*vues[n].r),poids=vues.map((_,n)=>{const e=Math.abs(cur-n-1);return ease(1-(e-.2)/.34)});
    legs.forEach((l,n)=>{const w=n+1<i?1:n+1==i?u:0;for(let j=0;j<l.n;j++)l.m.setColorAt(j,(j+.5)/l.n<=w-.001?done:ahead);l.m.instanceColor.needsUpdate=true});
    clouds.forEach(c=>{const[x,z,n]=c.userData;c.position.x=x+Math.sin(s*.08+n)*z*.12;c.material.opacity=Math.min(.92,Math.max(0,(z/d)<.7?.92:.92-((z/d)-.7)*2.4))*(cur<.6?1:1-ease(1-Math.abs(cur-Math.round(cur))*2.6))});
    const el=i==0?.98-.16*u:.82;S.fog.near=d*1.6;S.fog.far=d*(i==0?5:4.4);cam.near=d*.04;cam.far=d*12;
    sun.target.position.copy(tg).setY(0);sun.position.copy(sun.target.position).addScaledVector(sd,d*2);const sc=sun.shadow.camera;sc.left=sc.bottom=-d*.8;sc.right=sc.top=d*.8;sc.near=d*.5;sc.far=d*4;sc.updateProjectionMatrix();sun.shadow.bias=-.0006;sun.shadow.normalBias=d*.0012;
    const lev=poids.reduce((a,p,n)=>a+p*px(hp(n))*(.5-(ANC[n]-.06)*.9),0)*(i==0?u:1);
    cam.setViewOffset(W,Hh,small?0:-.21*W,(small?(Hh-Hv)/2+31*(1-vol):0),W,Hh);
    cam.position.set(tg.x+Math.sin(msm*.3)*d,Math.sin(el)*d,tg.z+Math.cos(el)*Math.cos(msm*.3)*d);cam.lookAt(tg);cam.updateMatrixWorld();cam.matrixWorld.extractBasis(ax,ay,az);cam.position.addScaledVector(ay,lev);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    vues.forEach((v,n)=>{const p=poids[n],h=px((small?62:104)*(1-p)+hp(n)*p),show=!(n==4&&d>3.2&&p<.02)&&!(n==3&&poids[4]>.35)&&!(n==4&&poids[3]>.35)&&cur>.3;v.g.visible=show;if(!show)return;
      v.g.position.copy(C[n]).setY(H).addScaledVector(ay,h*(.5-ANC[n])).addScaledVector(ax,h*DEC[n]);v.g.quaternion.copy(cam.quaternion);v.im.scale.set(h/v.r,h,1);v.om.scale.copy(v.im.scale);v.im.renderOrder=10+n+p*20});
    {const v=vues[3],h=v.im.scale.y;baie.visible=v.g.visible;baie.position.copy(C[3]).setY(H+.001);baie.scale.set(h,1,h);bain.forEach((m,k)=>{m.scale.copy(v.im.scale);m.renderOrder=v.im.renderOrder+.4;const t=s*.9+k*2.4;m.position.set(Math.sin(t*.7)*h*.012,Math.sin(t)*h*.006,0)})}
    alpes.visible=poids[2]>.03;alpes.scale.y=Math.max(.01,poids[2]);alpes.position.y=H*(1-alpes.scale.y);
    // l'avion : à côté de la photo quand il est posé, au centre quand il vole
    {const n=Math.min(4,i),L=legs[i==0?0:Math.min(3,i-1)],w=i?u:0,A=L.f(Math.max(0,w-.02)).project(cam),B=L.f(Math.min(1,w+.02)).project(cam),dx=(B.x-A.x)*W,dyy=(B.y-A.y)*Hh;if(i&&u>.02&&u<.98)sens=dx<0?-1:1;const vise=vol?Math.max(-.42,Math.min(.3,Math.atan2(dyy,Math.abs(dx)))):0;inc+=(vise-inc)*(calm?1:.08);
      // posé au sol, devant la ville ; le nez vers le nom de la ville
      const T0=small?[56,74,92]:[92,150,196],st=cur<1.72?0:cur<3.72?1:2,ph=k=>T0[k<1?0:k<3?1:2]*[.52,.33,.42][k<1?0:k<3?1:2],pose=k=>[SENS[k]*-(small?W*.27:66+T0[k<1?0:k<3?1:2]*.5+14),-(BAS[k]*hp(k)+ph(k)*.5+(small?2:8))];
      if(u<=.08||u>=.92)sens=SENS[u<.5?Math.max(0,i-1):n];
      const P=pose(Math.max(0,i-1)),Q=pose(n),X=(P[0]*(1-u)+Q[0]*u)*(1-vol),Y=(P[1]*(1-u)+Q[1]*u)*(1-vol)+Math.sin(s*1.5)*4*vol;
      plane.position.copy(pp);if(i==0)plane.position.copy(C[0]);plane.position.y+=(H-plane.position.y)*(1-vol);plane.position.addScaledVector(ax,px(X)).addScaledVector(ay,px(Y));plane.quaternion.copy(cam.quaternion);
      ships.forEach((o,k)=>{grow[k]+=((k==st?1:0)-grow[k])*(calm?1:.1);const z=grow[k]*px(T0[k]*(1+vol*(i==4?-.4:.55)));o.visible=grow[k]>.02;o.scale.set(z*sens,z*o.userData,1);o.rotation.z=(inc+Math.sin(s*1.1)*.02*vol)*sens});
      {const k=u<.5?Math.max(0,i-1):n,bas=px(ph(k)*[.3,.34,.12][k<1?0:k<3?1:2]);ombre.visible=cur>.6;ombre.position.copy(i?pp:C[0]).setY(H+.006);ombre.position.x+=px(X)+px(26)*vol+px(5);ombre.position.z+=(-px(Y)+bas)*(1-vol)/Math.sin(el);ombre.scale.set(px(T0[st]*(1.05-.1*vol)),px(T0[st]*([.42,.34,.46][st]-.08*vol)),1);ombre.material.opacity=.46-.22*vol}}
    R.render(S,cam);q.copy(plane.position).project(cam);sx=(q.x*.5+.5)*W;sy=(-q.y*.5+.5)*Hh;
    labels.forEach((e,n)=>{const p=poids[n];q.copy(C[n]).setY(H).project(cam);const X=(q.x*.5+.5)*W,Y=(-q.y*.5+.5)*Hh,vis=cur>.45&&q.z<1&&X>(small?20:W*.43)&&X<W-20&&Y>10&&Y<(small?Hv-14:Hh-20)&&!(n==4&&d>3.2)&&(p>.5||vol>.3)&&!(small&&p>.5);e.style.opacity=vis?1:0;e.classList.toggle('ici',p>.5);e.style.transform=`translate(${X}px,${Y+10+(ANC[n]-.06)*(p*hp(n)+(1-p)*(small?62:104))}px) translate(-50%,0)`});
    if(on&&(!calm||cur!==Math.round(want)))go()};
  const go=()=>{if(!run){run=1;requestAnimationFrame(frame)}};
  new ResizeObserver(()=>{size();go()}).observe(canvas);size();
  return{place(z){Hz=z;go()},to(t){want=t;go()},view(v){on=v;if(v)go()},mouse(v){mx=v},vise(x,y){const b=canvas.getBoundingClientRect();return Math.hypot(x-b.left-sx,y-b.top-sy)<Math.max(56,Hh*.1)}};
};
