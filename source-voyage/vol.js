// Le voyage en 3D : Sfax, Budapest, Grenoble, Nice, Monaco
import * as T from 'three';
import land from './land.json';
const my=l=>Math.log(Math.tan(Math.PI/4+l*Math.PI/360))*180/Math.PI,m0=my(42);
const pos=(lon,lat)=>new T.Vector3(lon-10,0,-(my(lat)-m0));
const C=[pos(10.62,34.76),pos(19.04,47.5),pos(5.72,45.19),pos(7.2,43.715),pos(7.42,43.75)];
const D=[19,6.2,6.6,5,1.05,.62],H=.035;   // distance de la caméra à chaque étape
const ease=u=>{u=Math.min(1,Math.max(0,u));return u*u*u*(u*(u*6-15)+10)};
window.voyage=(canvas,labels,calm)=>{
  const R=new T.WebGLRenderer({canvas,antialias:true}),S=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.01,200);
  const sky=new T.Color('#cdeafa');S.background=sky;S.fog=new T.Fog(sky,10,40);
  S.add(new T.HemisphereLight('#ffffff','#8fc6e6',2.1));const sun=new T.DirectionalLight('#fff4dc',2.3);sun.position.set(-4,8,5);S.add(sun);
  const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.62,...o});
  const sea=new T.Mesh(new T.PlaneGeometry(400,400),M('#4aa9de',{roughness:.9}));sea.rotation.x=-Math.PI/2;S.add(sea);
  const top=M('#ffd35c',{roughness:.95}),side=M('#e9a93a');
  land.forEach(a=>{const s=new T.Shape();let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];i?s.lineTo(x/1000,y/1000):s.moveTo(x/1000,y/1000)}
    const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:H,bevelEnabled:false}),[top,side]);m.rotation.x=-Math.PI/2;S.add(m)});
  // les villes : quelques immeubles et un anneau rouge
  const red='#e5432d',box=new T.BoxGeometry(1,1,1),rings=[];
  C.forEach((c,i)=>{const k=D[i+1]*.017,g=new T.Group();g.position.copy(c).setY(H);const cols=['#ffffff','#ffc93d','#e5432d','#2f86cf','#22242a'];
    for(let n=0;n<11+i*2;n++){const a=n*2.4,r=k*(1.9+Math.sqrt(n)*.8),h=k*(1+((n*7)%5)*.55),b=new T.Mesh(box,M(cols[(n*3+i)%5]));b.scale.set(k*.95,h,k*.95);b.position.set(Math.cos(a)*r,h/2,Math.sin(a)*r);b.rotation.y=n;g.add(b)}
    const o=new T.Mesh(new T.RingGeometry(k*5.2,k*6,48),new T.MeshBasicMaterial({color:red,transparent:true}));o.rotation.x=-Math.PI/2;o.position.y=k*.12;g.add(o);rings.push(o);S.add(g)});
  // la route : des boules, blanches puis rouges quand l'avion est passé
  const legs=[],sph=new T.SphereGeometry(1,14,10),white=new T.Color('#ffffff'),cr=new T.Color(red);
  for(let i=0;i<4;i++){const a=C[i],b=C[i+1],d=a.distanceTo(b),h=d*.13,f=u=>new T.Vector3().lerpVectors(a,b,u).setY(H+Math.min(D[i+1],D[i+2])*.05+Math.sin(Math.PI*u)*h);
    const n=i==3?18:30,m=new T.InstancedMesh(sph,new T.MeshStandardMaterial({roughness:.35}),n),q=new T.Matrix4(),r0=Math.log(D[i+1]*.0078),r1=Math.log(D[i+2]*.0078);let r;
    for(let j=0;j<n;j++){const p=f((j+.5)/n);r=Math.exp(r0+(r1-r0)*(j+.5)/n);q.makeScale(r,r,r).setPosition(p.x,p.y,p.z);m.setMatrixAt(j,q);m.setColorAt(j,white)}m.frustumCulled=false;S.add(m);legs.push({f,m,n,h})}
  // les nuages
  const cm=M('#ffffff',{roughness:1,transparent:true,opacity:.93}),clouds=[],ico=new T.IcosahedronGeometry(1,3);
  legs.forEach((l,i)=>{const s=[.3,.28,.1,.012][i],w=[4.6,4.4,1.5,.17][i];for(let n=0;n<9;n++){const g=new T.Group(),p=l.f((n+.7)/9.6),sd=n%2?1:-1;for(let b=0;b<5;b++){const o=new T.Mesh(ico,cm),r=s*(.55+((b*3)%4)*.16);o.scale.set(r*1.25,r*.8,r);o.position.set((b-2)*s*.72,((b*2)%3)*s*.14,((b*5)%3-1)*s*.3);g.add(o)}
    g.position.set(p.x+sd*w*(.35+((n*7)%5)*.16),p.y*.8+s*1.2,p.z-w*(.1+((n*3)%4)*.13));g.userData=[g.position.x,s,n];clouds.push(g);S.add(g)}});
  // les Alpes : des petits sommets enneigés
  const rock=M('#7d93a8',{flatShading:true}),snow=M('#ffffff',{flatShading:true}),con=new T.ConeGeometry(1,1,6);
  for(let i=0;i<46;i++){const u=i/45,lon=6.6+u*7.4+Math.sin(i*5.1)*.5,lat=44.5+2.5*Math.sin(Math.min(1,u*1.5)*1.57)+Math.cos(i*3.7)*.42,p=pos(lon,lat),h=.2+((i*7)%5)*.05;const a=new T.Mesh(con,rock),b=new T.Mesh(con,snow);a.scale.set(h*.75,h,h*.75);a.position.copy(p).setY(H+h/2);b.scale.set(h*.31,h*.4,h*.31);b.position.copy(p).setY(H+h*.82);a.rotation.y=b.rotation.y=i;S.add(a,b)}
  // les trois avions, le nez vers +z
  const mesh=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);return o},wm=M('#ffffff',{roughness:.4}),rm=M(red,{roughness:.4}),km=M('#22242a'),fl=M('#ffffff',{side:T.DoubleSide,flatShading:true});
  const paper=new T.Group();{const g=new T.BufferGeometry(),n=[0,0,1.2],l=[-.85,.16,-.85],r=[.85,.16,-.85],b=[0,-.34,-.85],a=[-.1,.05,-.85],c=[.1,.05,-.85];g.setAttribute('position',new T.Float32BufferAttribute([n,l,a,n,c,r,n,a,b,n,b,c].flat(),3));g.computeVertexNormals();paper.add(new T.Mesh(g,fl))}
  const wing=(p,m,t=.05)=>{const s=new T.Shape();p.forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));const g=new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false});g.rotateX(Math.PI/2);return new T.Mesh(g,m)};
  const prop=new T.Group();{const b=new T.CapsuleGeometry(.27,1.25,8,20);b.rotateX(Math.PI/2);prop.add(mesh(b,rm));prop.add(mesh(new T.SphereGeometry(.21,18,14),M('#2f86cf',{roughness:.2}),0,.22,.12));
    prop.add(wing([[-1.35,.12],[1.35,.12],[1.35,.5],[-1.35,.5]],wm,.07));prop.add(wing([[-.5,-.86],[.5,-.86],[.5,-.62],[-.5,-.62]],wm,.05));prop.add(mesh(new T.BoxGeometry(.05,.42,.3),wm,0,.36,-.72));const h=new T.Group();h.position.z=.94;h.add(mesh(new T.BoxGeometry(1.05,.09,.03),km));h.add(mesh(new T.SphereGeometry(.09,12,10),M('#ffc93d')));prop.add(h);prop.userData=h}
  const jet=new T.Group();{const b=new T.CapsuleGeometry(.23,2,10,24);b.rotateX(Math.PI/2);jet.add(mesh(b,wm));[-1,1].forEach(s=>{jet.add(wing([[0,.55],[s*1.4,-.35],[s*1.4,-.58],[0,-.12]],wm,.05));jet.add(wing([[0,-.88],[s*.55,-1.14],[s*.55,-1.28],[0,-1.12]],rm,.04));const e=new T.CylinderGeometry(.1,.08,.36,16);e.rotateX(Math.PI/2);jet.add(mesh(e,rm,s*.62,-.13,.2));for(let i=0;i<9;i++)jet.add(mesh(new T.SphereGeometry(.032,8,6),km,s*.222,.06,.78-i*.18))});
    const s=new T.Shape([[-.82,0],[-1.2,.56],[-1.38,.56],[-1.24,0]].map(p=>new T.Vector2(...p))),f=new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false});f.rotateY(-Math.PI/2);jet.add(mesh(f,rm,.025,.12,0));const c=new T.SphereGeometry(.17,16,12);jet.add(mesh(c,km,0,.1,1.07))}
  const plane=new T.Group(),ships=[paper,prop,jet];ships.forEach(s=>plane.add(s));plane.rotation.order='YXZ';S.add(plane);
  const sh=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:'#0b3552',transparent:true,opacity:.2,depthWrite:false}));sh.rotation.x=-Math.PI/2;S.add(sh);
  const mid=new T.Vector3(1.6,0,-.3),tg=new T.Vector3(),pp=new T.Vector3(),q=new T.Vector3();let W=1,Hh=1,want=0,cur=0,on=false,run=0,mx=0,yaw=0,grow=[1,0,0];
  const size=()=>{W=canvas.clientWidth;Hh=canvas.clientHeight;if(!W)return;R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));R.setSize(W,Hh,false);cam.aspect=W/Hh};
  const frame=ms=>{run=0;const s=ms/1000;cur=calm?Math.round(want):cur+(want-cur)*.09;if(Math.abs(want-cur)<.0004)cur=want;
    const i=Math.min(4,Math.floor(cur)),u=ease((cur-i-.24)/.52),fly=i>0&&u>0&&u<1;let d=Math.exp(Math.log(D[i])*(1-u)+Math.log(D[i+1])*u);
    const small=W<820;if(small)d*=i==0?1+.25*(1-u):1.12;
    if(i==0){pp.copy(legs[0].f(0));tg.lerpVectors(mid,C[0],u);const w=1-u,o=s*.42;q.set(mid.x+Math.cos(o)*6.4,3.6,mid.z+2.2+Math.sin(o)*2.6);pp.lerp(q,w)}else{const l=legs[i-1];pp.copy(l.f(u));tg.copy(pp).setY(pp.y*.9);if(i<3)d*=1+.22*Math.sin(Math.PI*u)}
    const L=legs[i==0?0:i-1],a=L.f(Math.min(.98,u*(i?1:0))),b=L.f(Math.min(1,(i?u:0)+.02)),next=i>0&&u>=1&&i<4?legs[i]:null;q.subVectors(next?next.f(.02):b,next?next.f(0):a);if(i==0&&u<.9){const o=s*.42;q.set(-Math.sin(o)*6.4,0,Math.cos(o)*2.6)}let ty=Math.atan2(q.x,q.z),dy=Math.atan2(Math.sin(ty-yaw),Math.cos(ty-yaw));yaw+=calm?dy:dy*.12;
    const k=d*(i==0?.05:.05+.004*i);plane.position.copy(pp).y+=Math.sin(s*2)*k*.14+k*1.75;plane.scale.setScalar(k);plane.rotation.set(-Math.atan2(q.y,Math.hypot(q.x,q.z))*(fly?1:.15),yaw,-dy*.9+Math.sin(s*1.4)*.05);
    const st=cur<1.88?0:cur<3.88?1:2;ships.forEach((o,n)=>{grow[n]+=((n==st?1:0)-grow[n])*(calm?1:.14);o.visible=grow[n]>.02;o.scale.setScalar(Math.max(.001,grow[n]))});prop.userData.rotation.z=s*22;
    sh.position.set(pp.x+k*.5,H+d*.0012,pp.z+k*.4);sh.scale.setScalar(k*.62);
    legs.forEach((l,n)=>{const w=n+1<i?1:n+1==i?u:0;for(let j=0;j<l.n;j++)l.m.setColorAt(j,(j+.5)/l.n<=w-.001?cr:white);l.m.instanceColor.needsUpdate=true});
    rings.forEach((o,n)=>{o.visible=Math.abs(cur-(n+1))<.45;const w=(s*.6+n*.2)%1;o.scale.setScalar(.8+w*.6);o.material.opacity=1-w});
    clouds.forEach(g=>{const [x,z,n]=g.userData;g.position.x=x+Math.sin(s*.12+n)*z*1.4});
    const el=i==0?.98-.1*u:.88;S.fog.near=d*1.7;S.fog.far=d*(i==0?5.5:4.6);cam.near=d*.04;cam.far=d*12;
    const ox=small?0:-(i==0?.0+.15*u:.15)*W,oy=small?(i==0?.25*u:.25)*Hh:0;cam.setViewOffset(W,Hh,ox,oy,W,Hh);
    cam.position.set(tg.x+Math.sin(mx*.25)*d,Math.sin(el)*d,tg.z+Math.cos(el)*Math.cos(mx*.25)*d);cam.lookAt(tg);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    R.render(S,cam);
    labels.forEach((e,n)=>{q.copy(C[n]).setY(H);q.z+=d*.055;q.project(cam);const vis=q.z<1&&Math.abs(q.x)<1.05&&Math.abs(q.y)<1.05&&!(d>3&&n==3)&&!(i==0&&u<.5&&small&&n==2);e.style.opacity=vis?1:0;e.style.transform=`translate(${(q.x*.5+.5)*W}px,${(-q.y*.5+.5)*Hh}px) translate(-50%,0)`});
    if(on&&(!calm||cur!==Math.round(want)))go()};
  const go=()=>{if(!run){run=1;requestAnimationFrame(frame)}};
  new ResizeObserver(()=>{size();go()}).observe(canvas);size();
  return{to(t){want=t;go()},view(v){on=v;if(v)go()},mouse(v){mx=v}};
};
