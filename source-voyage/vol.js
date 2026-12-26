// Le voyage : une maquette en papier. Sfax, Budapest, Grenoble, Nice, Monaco.
import * as T from 'three';
import land from './land.json';
import nuages from './nuages.json';

const my=l=>Math.log(Math.tan(Math.PI/4+l*Math.PI/360))*180/Math.PI,m0=my(42);
const pos=(lon,lat)=>new T.Vector3(lon-10,0,-(my(lat)-m0));
const C=[pos(10.62,34.76),pos(19.04,47.5),pos(5.72,45.19),pos(7.2,43.715),pos(7.42,43.75)];
const D=[19,5.6,5.4,4.4,.74,.5],H=.04;            // distance de la caméra à chaque étape, épaisseur du papier
const ease=u=>{u=Math.min(1,Math.max(0,u));return u*u*u*(u*(u*6-15)+10)};
// une lumière par ville : ciel, mer, soleil
const MOOD=[['#ddf1fc','#aed6ec','#ffffff'],['#dff1fb','#9fd3ea','#fffdf8'],['#dbe8f5','#9dc3e2','#f6f6ff'],['#e4f0f8','#b0d2e6','#ffffff'],['#d3edfb','#74bde6','#fffefb'],['#cbe1f3','#5fa3d3','#fffaf4']].map(m=>m.map(c=>new T.Color(c)));

window.voyage=(canvas,labels,calm)=>{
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
  {const h2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},n2=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y);x-=X;y-=Y;x=x*x*(3-2*x);y=y*y*(3-2*y);return(h2(X,Y)*(1-x)+h2(X+1,Y)*x)*(1-y)+(h2(X,Y+1)*(1-x)+h2(X+1,Y+1)*x)*y};
   const ridge=(x,y)=>{let s=0,a=.55,f=1.5;for(let i=0;i<4;i++){s+=a*(1-Math.abs(2*n2(x*f+i*7,y*f)-1));f*=2.05;a*=.5}return s};
   const relief=(arc,x0,x1,y0,y1,nx,ny,amp,wide)=>{const near=(x,y)=>{let m=9;for(let i=0;i<arc.length-1;i++){const[a,b]=arc[i],[c,d]=arc[i+1],t=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2)));m=Math.min(m,Math.hypot(x-a-t*(c-a),(y-b-t*(d-b))*1.35))}return m};
    const v=[],c=[],id=[],E=[],lo=new T.Color('#c9dbe7'),hi=new T.Color('#ffffff'),k=new T.Color();
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=x0+i/nx*(x1-x0)+(h2(i,j)-.5)*.035,y=y0+j/ny*(y1-y0)+(h2(j,i)-.5)*.03,e=Math.exp(-((near(x,y)/wide)**2)),h=(e-.06)*Math.pow(ridge(x,y),2.1)*amp,p=pos(x,y);E.push(e);v.push(p.x,H-.002+h,p.z);k.copy(lo).lerp(hi,Math.min(1,Math.max(0,(h-.05)*8)));c.push(k.r,k.g,k.b)}
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;if(Math.max(E[a],E[a+1],E[a+nx+1],E[a+nx+2])<.05)continue;id.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(id);g.computeVertexNormals();const m=new T.Mesh(g,M('#ffffff',{vertexColors:true,flatShading:true}));m.castShadow=m.receiveShadow=true;S.add(m)};
   relief([[6.75,44.62],[6.85,45.2],[7.2,45.95],[8.6,46.5],[10.6,46.85],[13.2,47.1]],5.4,14.8,43.95,48,150,78,.56,.56);
   relief([[17.6,48.6],[19.6,49.2],[22,49.1],[24.2,48],[25.4,46.6],[24.6,45.5],[22.8,45.2]],16.6,26.6,44.3,50,130,84,.4,.5);
   relief([[8.6,44.45],[10.6,44.2],[12.6,43.2],[13.6,42.2],[14.8,41.1],[16,40]],7.8,17,39.4,45,110,80,.22,.28);
   relief([[8,35.2],[8.9,35.7],[9.6,36.3]],7,10.4,34.5,37,44,34,.16,.3)}

  // les fleuves : des rubans bleus posés sur la carte
  const water=M('#8cc3e2'),river=(p,w)=>{const c=new T.CatmullRomCurve3(p.map(q=>q.isVector3?q:pos(...q))),n=90,v=[],id=[];for(let i=0;i<=n;i++){const a=c.getPointAt(i/n),t=c.getTangentAt(i/n),r=w(i/n);v.push(a.x-t.z*r,H+.003,a.z+t.x*r,a.x+t.z*r,H+.003,a.z-t.x*r);if(i<n){const k=i*2;id.push(k,k+1,k+2,k+1,k+3,k+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(id);g.computeVertexNormals();const m=new T.Mesh(g,M('#8cc3e2',{side:T.DoubleSide}));m.receiveShadow=true;S.add(m)};
  const kb=D[2]*.0165,rb=-.5,ld=(x,z)=>new T.Vector3(C[1].x+(x*Math.cos(rb)+z*Math.sin(rb))*kb,0,C[1].z+(-x*Math.sin(rb)+z*Math.cos(rb))*kb);
  river([[13.4,48.4],[15.6,48.3],[17.1,48.1],[18.2,47.8],ld(-7,3.3),ld(0,3.3),ld(8,3.3),[19.9,46.3],[19.3,45.3],[20.5,44.8],[22.4,44.6]],u=>.028+.115*Math.exp(-(((u-.545)/.13)**2)));
  river([[6.2,46.3],[5.7,45.95],[4.85,45.72],[4.8,44.9],[4.75,43.9],[4.7,43.4]],u=>.022+.012*u);river([[6.9,45.35],[6.2,45.45],[5.86,45.3],[5.6,45.24],[5.2,45.15],[4.86,45]],()=>.016);river([[7.7,45.05],[9,45.1],[10.6,45],[12.3,44.95]],u=>.016+.014*u)

  // une maquette par ville, construite dans la même unité puis mise à l'échelle
  const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,20),cone=new T.ConeGeometry(1,1,20),pyr=new T.ConeGeometry(.72,1,4),dome=new T.SphereGeometry(1,24,12,0,7,0,Math.PI/2);pyr.rotateY(Math.PI/4);
  const B=(g,m,w,h,d,x,z,y=0)=>g.add(mesh(box,m,x,y+h/2,z,[w,h,d]));
  const tube=(pts,r,m)=>new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),40,r,6),m);
  const city=[
    g=>{ // Sfax : les remparts de la médina et le minaret
      for(const[x,z,w,d]of[[0,-4,9,.5],[0,4,9,.5],[-4.5,0,.5,8],[4.5,0,.5,8]]){B(g,paper,w,1.5,d,x,z);const n=w>d?11:10;for(let i=0;i<n;i++)w>d?B(g,paper,.42,.42,.5,x-w/2+.4+i*(w-.8)/(n-1),z,1.5):B(g,paper,.5,.42,.42,x,z-d/2+.4+i*(d-.8)/(n-1),1.5)}
      for(const x of[-4.5,4.5])for(const z of[-4,4])B(g,paper,1.15,2.3,1.15,x,z);
      B(g,paper,1.9,2.2,.9,0,4);B(g,night,.8,1.3,.1,0,4.46);
      B(g,paper,1.3,3.6,1.3,-1,-1);B(g,paper,1,1.1,1,-1,-1,3.6);B(g,paper,.6,.7,.6,-1,-1,4.7);g.add(mesh(dome,coral,-1,5.4,-1,[.36,.42,.36]));
      for(const[x,z,h]of[[1.4,-2,1.1],[2.8,-1.2,.8],[2.2,.8,1.2],[-2.9,1.6,.9],[-1.2,2,.8],[.7,1.9,1],[-3,-2.4,1],[1.1,-.4,.7]])B(g,paper,1.15,h,1.05,x,z);
      g.add(mesh(dome,sand,2.2,1.2,.8,[.42,.38,.42]))},
    g=>{ // Budapest : le Parlement, le Danube et le pont des Chaînes
      B(g,paper,10,1.7,2.2,0,-.6);B(g,paper,2.6,2.5,2.8,0,-.6);for(const x of[-5,5])B(g,paper,1.3,2.2,2.6,x,-.6);
      g.add(mesh(cyl,paper,0,3,-.6,[1.05,1,1.05]),mesh(dome,coral,0,3.5,-.6,[1.05,1.45,1.05]),mesh(cone,coral,0,5.5,-.6,[.14,1.3,.14]));
      for(let i=0;i<14;i++){const x=-4.9+i*.754;if(Math.abs(x)>1.4)g.add(mesh(pyr,paper,x,2.2,.4,[.26,1.1,.26]))}
      for(const x of[-5.5,-4.5,4.5,5.5])g.add(mesh(pyr,coral,x,2.75,.5,[.4,1.2,.4]));
      for(const z of[2.3,4.3])for(const x of[-7.2])B(g,paper,.75,2.2,.3,x,z);
      B(g,paper,.6,.16,5.6,-7.2,3.3,.55);for(const s of[-.32,.32])g.add(tube([[-7.2+s,.7,.6],[-7.2+s,2.1,2.3],[-7.2+s,.85,3.3],[-7.2+s,2.1,4.3],[-7.2+s,.7,6]],.05,night));
      for(const[x,z,h]of[[7.6,-.8,1.1],[8.8,.2,.9],[-7.9,-1.2,1],[3,6.2,1.1],[4.6,6.5,.8],[1.2,6.4,.9],[-3,6.3,1.2]]){B(g,paper,1.2,h,1.1,x,z);g.add(mesh(pyr,shade,x,h+.3,z,[1.15,.6,1.1]))}},
    g=>{ // Grenoble : la Bastille et ses bulles
      const h=new T.ConeGeometry(4.2,5.4,7,3),a=h.attributes.position;for(let i=0;i<a.count;i++){const s=Math.sin(a.getX(i)*3.1+a.getZ(i)*5.3);a.setX(i,a.getX(i)+s*.35);a.setZ(i,a.getZ(i)+s*.3)}h.computeVertexNormals();g.add(mesh(h,fold,-4.6,2.7,-3.2));
      B(g,paper,2,.7,1.4,-4.6,-3.2,4.6);B(g,paper,.8,.6,.8,4.6,3);
      g.add(tube([[-4.2,5.2,-2.8],[.4,2.9,.3],[4.6,.9,3]],.035,night));
      [[-2.1,4.0,-1.4],[-1.2,3.55,-.8],[-.3,3.1,-.2]].forEach((p,i)=>g.add(mesh(new T.SphereGeometry(.44,20,14),[coral,sand,blue][i],...p)));
      for(let i=0;i<19;i++){const x=-1+((i*37)%60)/9,z=-1.6+((i*23)%50)/8.2;if(Math.hypot(x-4.6,z-3)<1.1)continue;const t=.8+((i*7)%4)*.22;B(g,paper,.95,t,.8,x,z);g.add(mesh(pyr,i%6==2?coral:shade,x,t+.25,z,[.98,.5,.85]))}},
    g=>{ // Nice : la Promenade, un palace à dôme, des palmiers et des parasols
      B(g,paper,5,2.3,1.7,-1.5,-2.2);B(g,paper,5.2,.2,1.9,-1.5,-2.2,2.3);g.add(mesh(cyl,paper,1.25,1.5,-1.6,[.85,3,.85]),mesh(dome,coral,1.25,3,-1.6,[.9,.95,.9]),mesh(cone,coral,1.25,4.2,-1.6,[.1,.7,.1]));
      for(let i=0;i<4;i++)for(let j=0;j<2;j++)B(g,shade,.42,.5,.05,-3.4+i*1.15,-1.34,.5+j*.9);
      for(const[x,z,h]of[[-5.6,-2,1.7],[-5.4,-3.7,2.3],[3.4,-2.4,1.8],[5,-2,1.3],[3.2,-4.1,2.2],[-2.6,-4.3,2],[.2,-4.6,1.6],[5.4,-3.8,2]])B(g,paper,1.4,h,1.2,x,z);
      const leaf=new T.ConeGeometry(.2,1.1,4);leaf.translate(0,.55,0);
      for(let i=0;i<7;i++){const x=-5.4+i*1.75,z=.4;g.add(mesh(cyl,shade,x,.85,z,[.07,1.7,.07]));for(let n=0;n<7;n++){const l=mesh(leaf,i%2?blue:paper,x,1.7,z,[1,1,.3]);l.rotation.set(1.95,n*.9,0,'YXZ');g.add(l)}}
      for(let i=0;i<6;i++){const x=-4.4+i*1.6,z=1.9+(i%2)*.7;g.add(mesh(cyl,shade,x,.35,z,[.035,.7,.035]),mesh(new T.ConeGeometry(.52,.3,10),i%2?sand:coral,x,.8,z))}},
    g=>{ // Monaco : le Rocher, les tours, le port
      for(const[x,z,h,w]of[[-3.6,-3,4.6,1],[-2,-3.6,3.4,1.1],[-.5,-3,5.6,.95],[1.1,-3.7,3.9,1.1],[2.5,-3,2.9,1.2],[4.1,-3.6,4.3,.95],[-5.1,-3.6,2.8,1.1],[5.5,-2.8,2.4,1]]){B(g,paper,w,h,w,x,z);for(let i=1;i<h*1.6;i++)B(g,shade,w+.03,.05,w+.03,x,z,i*.6)}
      {const c=new T.CylinderGeometry(2.6,3.1,1.5,8);g.add(mesh(c,shade,.6,.75,-.3,[1.15,1,.62]))}B(g,paper,4,1.5,1.3,.6,-.4,1.5);for(const x of[-1.2,2.4])g.add(mesh(cyl,paper,x,2.9,-.1,[.5,2.8,.5]),mesh(dome,sand,x,4.3,-.1,[.56,.75,.56]));B(g,night,.7,.9,.08,.6,.27,1.5);g.add(mesh(cyl,night,.6,4.6,-.4,[.06,3.4,.06]));B(g,coral,2,.62,.07,1.62,-.4,5.6);B(g,paper,2,.62,.07,1.62,-.4,4.98);
      B(g,paper,7,.22,.35,.6,2.1);
      const hull=new T.Shape([[-.9,-.22],[.45,-.22],[1,0],[.45,.22],[-.9,.22]].map(p=>new T.Vector2(...p))),hg=new T.ExtrudeGeometry(hull,{depth:.24,bevelEnabled:false});hg.rotateX(-Math.PI/2);
      [[-1.6,3.6,.3],[.7,3.4,.1],[2.9,3.8,-.2],[-.5,5.2,.5],[2,5.6,.2],[4.6,5,-.3]].forEach(([x,z,a],i)=>{const b=new T.Group();b.add(mesh(hg,paper));if(i%2){const s=new T.Shape([[0,0],[0,1.7],[-.75,0]].map(p=>new T.Vector2(...p)));b.add(mesh(new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false}),i==3?coral:paper,.1,.3,0))}else B(b,shade,.8,.25,.28,-.2,0,.24);b.position.set(x,-H*18,z);b.rotation.y=a;b.userData.b=1;g.add(b)})}];
  const K=[0,1,2,3,4].map(i=>i==3?.0108:i==4?.0094:D[i+1]*.0165);
  const towns=C.map((c,i)=>{const g=new T.Group(),k=K[i];city[i](g);cast(g);g.position.copy(c).setY(H);g.scale.setScalar(k);if(i==4)g.traverse(o=>{if(o.userData.b)o.position.y=(-H+.004)/k});S.add(g);return g});
  towns[1].rotation.y=rb;towns[0].rotation.y=.3;towns[2].rotation.y=.15;

  // la route : des tirets, rouges une fois parcourus
  const legs=[],ahead=new T.Color('#88b4cf'),done=new T.Color('#ef5544'),up=new T.Vector3(0,0,1);
  for(let i=0;i<4;i++){const a=C[i],b=C[i+1],d=a.distanceTo(b),h=d*.12,f=u=>new T.Vector3().lerpVectors(a,b,u).setY(H+Math.min(D[i+1],D[i+2])*.03+Math.sin(Math.PI*u)*h);
    const n=i==3?22:44,m=new T.InstancedMesh(box,new T.MeshBasicMaterial(),n),q=new T.Matrix4(),t=new T.Quaternion(),r0=Math.log(D[i+1]*.0042),r1=Math.log(D[i+2]*.0042);
    for(let j=0;j<n;j++){const u=(j+.5)/n,p=f(u),v=f(Math.min(1,u+.01)).sub(f(Math.max(0,u-.01))),r=Math.exp(r0+(r1-r0)*u);t.setFromUnitVectors(up,v.normalize());q.compose(p,t,new T.Vector3(r,r*.6,Math.min(d/n*.55,r*7)));m.setMatrixAt(j,q);m.setColorAt(j,ahead)}m.frustumCulled=false;S.add(m);legs.push({f,m,n})}

  // les nuages : les mêmes que dans le ciel du départ
  const clouds=[];nuages.forEach(([src,ar],w)=>{const t=new T.Texture(),im=new Image();t.colorSpace=T.SRGBColorSpace;im.onload=()=>{t.image=im;t.needsUpdate=true;go()};im.src=src;
    legs.forEach((l,i)=>{const s=[2.1,1.9,.95,.13][i],W=[2.9,2.6,1.1,.12][i];for(let n=w;n<6;n+=2){const c=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,opacity:.92})),p=l.f((n+.8)/6.6),sd=n%3?1:-1;c.scale.set(s,s*ar,1).multiplyScalar(.75+((n*5)%4)*.16);c.position.set(p.x+sd*W*(.75+((n*3)%4)*.2),p.y+s*.22,p.z-W*(.25+((n*7)%5)*.14));c.userData=[c.position.x,s,n];clouds.push(c);S.add(c)}})});

  // l'avion grandit : papier, hélice, ligne. Le nez est vers +z.
  const tri=(...t)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(t.flat(2),3));g.computeVertexNormals();return new T.Mesh(g,M('#ffffff',{side:T.DoubleSide,flatShading:true}))};
  const wing=(p,m,t=.05)=>{const g=new T.ExtrudeGeometry(new T.Shape(p.map(q=>new T.Vector2(...q))),{depth:t,bevelEnabled:false});g.rotateX(Math.PI/2);return new T.Mesh(g,m)};
  const skin=M('#ffffff',{roughness:.7});
  const dart=new T.Group();{const n=[0,0,1.35];for(const s of[1,-1])dart.add(tri([n,[s*.95,.24,-.95],[s*.09,.04,-.95]],[n,[s*.09,.04,-.95],[0,-.42,-.95]]))}
  const prop=new T.Group();{const b=new T.CylinderGeometry(.12,.3,1.7,8);b.rotateX(-Math.PI/2);prop.add(mesh(b,fold,0,0,-.05));const n=new T.CylinderGeometry(.3,.2,.28,8);n.rotateX(-Math.PI/2);prop.add(mesh(n,coral,0,0,.94));prop.add(mesh(new T.CylinderGeometry(.13,.2,.2,6),blue,0,.33,.25));
    const w=wing([[-1.5,.1],[1.5,.1],[1.35,.55],[-1.35,.55]],skin,.05);w.position.y=.08;prop.add(w);for(const s of[1,-1]){const t=wing([[s*1.1,.1],[s*1.5,.1],[s*1.35,.55],[s*1.05,.55]],coral,.055);t.position.y=.083;prop.add(t)}
    prop.add(wing([[-.55,-.85],[.55,-.85],[.42,-.55],[-.42,-.55]],skin,.04));const f=new T.ExtrudeGeometry(new T.Shape([[-.5,.05],[-.85,.55],[-.98,.55],[-.95,.05]].map(p=>new T.Vector2(...p))),{depth:.04,bevelEnabled:false});f.rotateY(-Math.PI/2);prop.add(mesh(f,coral,.02,.05,0));
    const h=new T.Group();h.position.z=1.12;h.add(mesh(box,night,0,0,0,[1.05,.08,.02]));prop.add(h);prop.userData=h}
  const jet=new T.Group();{const b=new T.CapsuleGeometry(.21,2.05,8,28);b.rotateX(Math.PI/2);jet.add(mesh(b,skin));for(const s of[1,-1]){jet.add(wing([[0,.6],[s*1.5,-.42],[s*1.5,-.6],[0,-.1]],skin,.04));const t=wing([[s*1.22,-.23],[s*1.5,-.42],[s*1.5,-.6],[s*1.22,-.5]],coral,.045);t.position.y=.003;jet.add(t);jet.add(wing([[0,-.92],[s*.58,-1.2],[s*.58,-1.32],[0,-1.16]],skin,.035));const e=new T.CylinderGeometry(.09,.075,.38,18);e.rotateX(Math.PI/2);jet.add(mesh(e,coral,s*.6,-.12,.2));for(let i=0;i<13;i++)jet.add(mesh(box,night,s*.203,.05,.84-i*.125,[.02,.045,.035]))}
    const f=new T.ExtrudeGeometry(new T.Shape([[-.85,.1],[-1.22,.68],[-1.42,.68],[-1.28,.1]].map(p=>new T.Vector2(...p))),{depth:.04,bevelEnabled:false});f.rotateY(-Math.PI/2);jet.add(mesh(f,coral,.02,.04,0));jet.add(mesh(box,night,0,.1,1.13,[.2,.06,.06]))}
  const plane=new T.Group(),ships=[dart,prop,jet];ships.forEach(s=>plane.add(cast(s)));dart.traverse(m=>m.receiveShadow=false);plane.rotation.order='YXZ';S.add(plane);

  // le soleil de Nice : un disque de papier et ses rayons pliés
  const sol=new T.Group(),ray=new T.Group();{const m=new T.MeshBasicMaterial({color:'#ffd05e',fog:false}),m2=new T.MeshBasicMaterial({color:'#ffe19a',fog:false,side:T.DoubleSide}),m3=new T.MeshBasicMaterial({color:'#f9c449',fog:false,side:T.DoubleSide});sol.add(new T.Mesh(new T.CircleGeometry(1,48),m));
    for(let i=0;i<14;i++){const a=i/14*Math.PI*2,l=i%2?1.62:1.9,w=.15,P=(r,b)=>[Math.cos(a+b)*r,Math.sin(a+b)*r,0];[[P(1.18,-w),P(1.18,0),P(l,0),m2],[P(1.18,0),P(1.18,w),P(l,0),m3]].forEach(([p,q,r,mm])=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...p,...q,...r],3));ray.add(new T.Mesh(g,mm))})}sol.add(ray);S.add(sol)}

  const mid=new T.Vector3(1.6,0,-.3),tg=new T.Vector3(),pp=new T.Vector3(),q=new T.Vector3(),sd=new T.Vector3(-.62,1,.42).normalize();let W=1,Hh=1,want=0,cur=0,on=false,run=0,mx=0,msm=0,yaw=0,last=0,lent=0,vus=0,niv=0,sx=0,sy=0,grow=[1,0,0];
  const size=()=>{W=canvas.clientWidth;Hh=canvas.clientHeight;if(!W)return;R.setPixelRatio(Math.min(devicePixelRatio||1,[W<820?1.5:1.75,1.2,1,.8][niv]));R.setSize(W,Hh,false);cam.aspect=W/Hh};
  const frame=ms=>{run=0;const s=calm?2:ms/1000,dt=Math.min(.12,(ms-last)/1000);if(last&&ms-last<400){vus++;if(ms-last>27)lent++;if(vus>=24){if(lent>14&&niv<3){niv++;if(niv==2)sun.castShadow=!phone;if(niv==3)sun.castShadow=false;size()}vus=lent=0}}last=ms;cur=calm?Math.round(want):cur+(want-cur)*(1-Math.exp(-dt*6.5));if(Math.abs(want-cur)<.0004)cur=want;msm+=(mx-msm)*.05;
    const i=Math.min(4,Math.floor(cur)),u=ease((cur-i-.22)/.56),small=W<820;let d=Math.exp(Math.log(D[i])*(1-u)+Math.log(D[i+1])*u);if(small)d*=1.2;
    [0,1,2].forEach(n=>[sky,sea.material.color,sun.color][n].copy(MOOD[i][n]).lerp(MOOD[i+1][n],u));
    if(i==0){pp.copy(legs[0].f(0));tg.lerpVectors(mid,C[0],u);pp.x-=(1-u)*3;pp.z+=(1-u)*2}else{pp.copy(legs[i-1].f(u));tg.copy(pp).setY(pp.y*.85);if(i<3)d*=1+.16*Math.sin(Math.PI*u)}if(small&&i)tg.y+=d*(.05+.05*Math.sin(Math.PI*u));
    const L=legs[i==0?0:i-1],w=i?u:0,nx=i>0&&u>=1&&i<4?legs[i]:null;q.subVectors(nx?nx.f(.02):L.f(Math.min(1,w+.02)),nx?nx.f(0):L.f(Math.min(.98,w)));
    const ty=Math.atan2(q.x,q.z),dy=Math.atan2(Math.sin(ty-yaw),Math.cos(ty-yaw));yaw+=calm?dy:dy*.1;
    const k=d*(.046+.003*i);plane.position.copy(pp).y+=Math.sin(s*1.5)*k*.09+k*2.3;{const cote=n=>n==4?(small?-1.9:-2.6):n==5?(small?-2:3.9):small?.8:1.5,haut=n=>n==4?(small?-.5:1.3):n==5?(small?.2:.7):0;plane.position.x+=k*(cote(Math.max(1,i))*(1-u)+cote(i+1)*u)*(i==0?1:1-Math.sin(Math.PI*u));plane.position.y+=k*(haut(i)*(1-u)+haut(i+1)*u)}plane.scale.setScalar(k);plane.rotation.set(-Math.atan2(q.y,Math.hypot(q.x,q.z))*(u>0&&u<1?.9:.15),yaw,-dy*.8+Math.sin(s*1.1)*.035);
    const st=cur<1.6?0:cur<3.6?1:2;ships.forEach((o,n)=>{grow[n]+=((n==st?1:0)-grow[n])*(calm?1:.12);o.visible=grow[n]>.02;o.scale.setScalar(Math.max(.001,grow[n]))});prop.userData.rotation.z=s*20;
    legs.forEach((l,n)=>{const w=n+1<i?1:n+1==i?u:0;for(let j=0;j<l.n;j++)l.m.setColorAt(j,(j+.5)/l.n<=w-.001?done:ahead);l.m.instanceColor.needsUpdate=true});
    clouds.forEach(c=>{const[x,z,n]=c.userData;c.position.x=x+Math.sin(s*.08+n)*z*.12;c.material.opacity=Math.min(.92,Math.max(0,(z/d)<.7?.92:.92-((z/d)-.7)*2.4))});
    const el=i==0?.98-.16*u:.82;S.fog.near=d*1.6;S.fog.far=d*(i==0?5:4.4);cam.near=d*.04;cam.far=d*12;
    sun.target.position.copy(tg).setY(0);sun.position.copy(sun.target.position).addScaledVector(sd,d*2);const sc=sun.shadow.camera;sc.left=sc.bottom=-d*.8;sc.right=sc.top=d*.8;sc.near=d*.5;sc.far=d*4;sc.updateProjectionMatrix();sun.shadow.bias=-.0006;sun.shadow.normalBias=d*.0012;
    cam.setViewOffset(W,Hh,small?0:-.2*W,small?.2*Hh:0,W,Hh);
    cam.position.set(tg.x+Math.sin(msm*.3)*d,Math.sin(el)*d,tg.z+Math.cos(el)*Math.cos(msm*.3)*d);cam.lookAt(tg);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    {const g=ease(1-Math.abs(cur-4)*2.2);sol.visible=g>.01;if(sol.visible){sol.position.copy(tg).addScaledVector(q.setFromMatrixColumn(cam.matrixWorld,0),d*(small?.075:.075)).addScaledVector(q.setFromMatrixColumn(cam.matrixWorld,1),d*(small?.135:.2)+d*(1-g)*-.1);sol.quaternion.copy(cam.quaternion);sol.scale.setScalar(d*(small?.02:.036)*g);ray.rotation.z=s*.12}}
    R.render(S,cam);q.copy(plane.position).project(cam);sx=(q.x*.5+.5)*W;sy=(-q.y*.5+.5)*Hh;
    labels.forEach((e,n)=>{q.copy(C[n]).setY(H);q.z+=n<3?d*.12:K[n]*(n==3?4.4:7.4);q.project(cam);const X=(q.x*.5+.5)*W,vis=cur>.45&&q.z<1&&Math.abs(q.x)<.97&&Math.abs(q.y)<.97&&(small||X>W*.43)&&!(d>2.6&&n==4)&&(!small||q.y>.05);e.style.opacity=vis?1:0;e.classList.toggle('ici',n==Math.round(cur)-1);e.style.transform=`translate(${X}px,${(-q.y*.5+.5)*Hh}px) translate(-50%,0)`});
    if(on&&(!calm||cur!==Math.round(want)))go()};
  const go=()=>{if(!run){run=1;requestAnimationFrame(frame)}};
  new ResizeObserver(()=>{size();go()}).observe(canvas);size();
  return{to(t){want=t;go()},view(v){on=v;if(v)go()},mouse(v){mx=v},vise(x,y){const b=canvas.getBoundingClientRect();return Math.hypot(x-b.left-sx,y-b.top-sy)<Math.max(56,Hh*.1)}};
};
