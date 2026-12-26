// Les passions : valise, course, natation, vélo et photo, dans le même papier que les villes.
import * as T from 'three';
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.95,...o}),box=new T.BoxGeometry(1,1,1);
const P=M('#ffffff'),G=M('#d3e2ec'),R=M('#ef5544'),Y=M('#ffd05e'),B=M('#6fb1d8'),N=M('#223650'),S=M('#bfe3f7');
const round=(w,h,d,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:3,curveSegments:10});g.translate(0,0,-d/2);return g};
const add=(g,geo,m,x=0,y=0,z=0,s)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);if(s)o.scale.set(...s);g.add(o);return o};
const tri=(...t)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(t.flat(2),3));g.computeVertexNormals();return new T.Mesh(g,M('#ffffff',{side:T.DoubleSide,flatShading:true}))};
const objets=[
 g=>{ // la valise et l'avion
  add(g,round(2.5,1.75,.8,.22),P,0,.93,0);for(const x of[-.75,.75])add(g,round(.2,1.79,.84,.05),R,x,.93,0);add(g,round(2.54,.06,.84,.02),G,0,1.02,0);
  const h=new T.TorusGeometry(.3,.055,10,24,Math.PI);add(g,h,N,0,1.86,0);for(const x of[-.75,.75])add(g,box,Y,x,1.02,.46,[.26,.2,.06]);for(const x of[-1,1])for(const z of[-.28,.28])add(g,new T.SphereGeometry(.09,16,12),N,x,.05,z);
  const t=new T.Shape([[-.28,-.17],[.18,-.17],[.32,0],[.18,.17],[-.28,.17]].map(p=>new T.Vector2(...p)));const tg=add(g,new T.ExtrudeGeometry(t,{depth:.03,bevelEnabled:false}),Y,.12,1.52,.47);tg.rotation.z=-1.35;
  add(g,new T.CircleGeometry(.2,30),B,-.12,.55,.442);
  const d=new T.Group(),n=[0,0,1.35];for(const s of[1,-1])d.add(tri([n,[s*.95,.24,-.95],[s*.09,.04,-.95]],[n,[s*.09,.04,-.95],[0,-.42,-.95]]));d.scale.setScalar(.62);d.position.set(.95,2.62,.1);d.rotation.set(-.42,1.25,-.15,'YXZ');g.add(d)},
 g=>{ // la chaussure de course
  const sh=(p,d,b,m,z=0)=>{const q=new T.Shape();q.moveTo(...p[0]);for(let i=1;i<p.length;i++)p[i].length==2?q.lineTo(...p[i]):q.bezierCurveTo(...p[i]);const e=new T.ExtrudeGeometry(q,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b*1.3,bevelSegments:6,curveSegments:24});e.translate(0,0,-d/2);return add(g,e,m,0,.1,z)};
  sh([[-1.5,.02],[1.2,0],[1.55,0,1.75,.16,1.78,.34],[1.3,.32,.4,.3,-1.5,.42],[-1.64,.3,-1.62,.1,-1.5,.02]],.86,.07,P);sh([[-1.5,.36],[.6,.27],[1.4,.3],[1.75,.32],[1.78,.62,1.4,.8,.98,.88],[.55,.98,.28,1.3,.02,1.52],[-.12,1.6,-.24,1.52,-.3,1.44],[-.6,1.2,-.95,1.26,-1.1,1.62],[-1.3,1.72,-1.52,1.6,-1.5,1.36],[-1.42,1,-1.62,.7,-1.5,.36]],.56,.14,R);
  add(g,new T.SphereGeometry(1,30,18),N,-.62,1.43,0,[.5,.13,.33]);[[.16,1.6],[.36,1.44],[.56,1.28],[.78,1.14]].forEach(([x,y])=>{const l=add(g,box,P,x+.02,y+.12,0,[.11,.07,.62]);l.rotation.z=-.62});
  {const q=new T.Shape();q.moveTo(-1.2,.62);q.bezierCurveTo(-.5,.62,.1,.72,.55,1.02);q.bezierCurveTo(.2,.62,-.4,.42,-1.2,.42);add(g,new T.ExtrudeGeometry(q,{depth:.05,bevelEnabled:false}),Y,.12,.24,.45)}for(let i=0;i<8;i++)add(g,box,B,-1.32+i*.38,.06,0,[.2,.1,1.02])},
 g=>{ // le bonnet et les lunettes de natation, sur l'eau
  add(g,new T.CylinderGeometry(1.75,1.75,.12,60),B,0,.06,0);for(const r of[1.15,1.5]){const o=add(g,new T.TorusGeometry(r,.022,8,60),S,0,.125,0);o.rotation.x=Math.PI/2}
  const c=add(g,new T.SphereGeometry(1,44,26,0,7,0,Math.PI/2),R,0,.13,-.1,[1.02,1.62,1.12]);const f=add(g,new T.TorusGeometry(1.015,.07,12,60),R,0,.17,-.1,[1.01,1.1,1]);f.rotation.x=Math.PI/2;
  for(const k of[-.17,.17]){const st=add(g,new T.TorusGeometry(1,.032,8,60,Math.PI),P,k,.13,-.1,[1.135,1.64,1]);st.rotation.y=Math.PI/2}
  const st=add(g,new T.TorusGeometry(1.03,.06,10,70),N,0,.66,-.1,[.97,1.05,1.6]);st.rotation.x=Math.PI/2;
  for(const x of[-.42,.42]){const L=new T.Group();add(L,new T.TorusGeometry(.33,.085,14,40),P,0,0,0,[1.1,.82,1]);const v=add(L,new T.SphereGeometry(.33,28,18),S,0,0,0,[1.05,.78,.32]);v.material=M('#4d9bcb',{roughness:.3});L.position.set(x,.68,.98);L.rotation.y=x*.55;g.add(L)}add(g,box,P,0,.7,1.1,[.2,.09,.09])},
 g=>{ // le vélo
  const V=(...p)=>new T.Vector3(...p),tb=(a,b,r,m)=>{const d=b.clone().sub(a),o=add(g,new T.CylinderGeometry(r,r,d.length(),14),m);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o};
  const A=V(-1.12,.82,0),C=V(1.16,.82,0),K=V(-.12,.78,0),U=V(-.42,1.78,0),H=V(.76,1.86,0);
  for(const c of[A,C]){const w=add(g,new T.TorusGeometry(.74,.062,14,64),N,c.x,c.y,0),r=add(g,new T.TorusGeometry(.665,.028,8,60),P,c.x,c.y,0);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;tb(c,V(c.x+Math.cos(a)*.66,c.y+Math.sin(a)*.66,0),.011,G)}const h=add(g,new T.CylinderGeometry(.09,.09,.2,20),P,c.x,c.y,0);h.rotation.x=Math.PI/2}
  tb(A,K,.05,R);tb(A,U,.045,R);tb(K,U,.06,R);tb(K,H.clone().add(V(.06,-.14,0)),.065,R);tb(U.clone().add(V(.02,-.1,0)),H,.06,R);tb(C,H.clone().add(V(-.1,.3,0)),.055,R);tb(U,U.clone().add(V(-.09,.28,0)),.045,G);
  add(g,new T.SphereGeometry(1,24,16),N,-.56,2.1,0,[.34,.08,.17]);tb(V(.66,2.18,-.42),V(.66,2.18,.42),.04,P);for(const z of[-.42,.42])tb(V(.68,2.18,z),V(.42,2.12,z*1.06),.055,N);
  const q=add(g,new T.CylinderGeometry(.2,.2,.05,26),Y,K.x,K.y,.09);q.rotation.x=Math.PI/2;tb(V(K.x,K.y,.13),V(K.x+.24,K.y-.28,.13),.03,N);add(g,box,N,K.x+.24,K.y-.29,.24,[.24,.05,.18]);
  for(let i=0;i<4;i++)add(g,round(.62,.075,.52,.02),i%2?P:Y,1.12,1.86+i*.105,0)},
 g=>{ // l'appareil photo sur son trépied
  for(const a of[.5,2.6,4.7]){const o=new T.Group();add(o,new T.CylinderGeometry(.05,.035,1.75,12),N,0,-.87,0);add(o,new T.CylinderGeometry(.065,.065,.16,12),R,0,-.86,0);o.position.set(0,1.62,0);o.rotation.set(0,a,0);o.children.forEach(c=>c.position.applyAxisAngle(new T.Vector3(1,0,0),-.38));o.children.forEach(c=>c.rotation.x=-.38);g.add(o)}
  add(g,new T.CylinderGeometry(.13,.16,.24,20),G,0,1.7,0);const c=new T.Group();add(c,round(1.55,.98,.42,.13),P,0,0,0);add(c,round(1.57,.36,.44,.02),N,0,-.06,0);add(c,round(.56,.24,.36,.06),P,0,.58,0);const b=add(c,new T.CylinderGeometry(.09,.09,.09,20),R,.54,.55,0);const d=add(c,new T.CylinderGeometry(.11,.11,.07,20),Y,-.54,.54,0);
  for(const[r,l,z,m]of[[.4,.22,.32,P],[.36,.34,.56,N],[.385,.09,.7,R]]){const o=add(c,new T.CylinderGeometry(r,r,l,40),m,0,-.05,z);o.rotation.x=Math.PI/2}const v=add(c,new T.SphereGeometry(.28,28,18),M('#6fb1d8',{roughness:.25}),0,-.05,.72,[1,1,.28]);add(c,new T.SphereGeometry(.05,12,8),P,-.09,.05,.79);c.position.set(0,2.34,0);c.rotation.x=-.06;g.add(c)}];
window.objet=(canvas,i)=>{const R3=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});R3.setPixelRatio(1);R3.setSize(960,860,false);R3.shadowMap.enabled=true;R3.shadowMap.type=T.PCFSoftShadowMap;R3.setClearColor(0,0);
 const S3=new T.Scene();S3.add(new T.HemisphereLight('#ffffff','#8db9d6',1.45));const sun=new T.DirectionalLight('#ffffff',2.1);sun.position.set(-4,7,4.5);sun.castShadow=true;sun.shadow.mapSize.setScalar(2048);sun.shadow.radius=7;Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4});sun.shadow.normalBias=.015;sun.shadow.bias=-.0004;S3.add(sun);
 const g=new T.Group();objets[i](g);g.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});g.rotation.y=[-.42,-.5,-.38,-.5,-.52][i];S3.add(g);const f=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({color:'#1c4a6b',opacity:.3}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;S3.add(f);
 const c=new T.PerspectiveCamera(26,960/860,.1,60);c.position.set(0,[4.1,3.3,3.6,3,3][i],[8.1,7.9,7.2,7.6,8.2][i]);c.lookAt(.1,[1.42,.8,.85,1.25,1.45][i],0);R3.render(S3,c);return canvas.toDataURL('image/png')};
