#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct{float x,y,z;}V;
static V v(float x,float y,float z){V r={x,y,z};return r;}static V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}static V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}static V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);}static V mv(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static V nor(V a){return mul(a,1/sqrtf(dot(a,a)+1e-12f));}static V mix(V a,V b,float t){return add(mul(a,1-t),mul(b,t));}
static float cl(float x,float a,float b){return x<a?a:x>b?b:x;}static float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}static float lm(float a,float b,float t){return a+(b-a)*t;}
static unsigned H(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}static float h1(int x,int y,int z){return (H(x,y,z)&0xffffff)/16777216.f;}
static float n2(float x,float y){int X=(int)floorf(x),Y=(int)floorf(y);x-=X;y-=Y;x=x*x*(3-2*x);y=y*y*(3-2*y);return lm(lm(h1(X,Y,1),h1(X+1,Y,1),x),lm(h1(X,Y+1,1),h1(X+1,Y+1,1),x),y);}
static float n3(float x,float y,float z){int X=(int)floorf(x),Y=(int)floorf(y),Z=(int)floorf(z);x-=X;y-=Y;z-=Z;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
 float a=lm(lm(h1(X,Y,Z),h1(X+1,Y,Z),x),lm(h1(X,Y+1,Z),h1(X+1,Y+1,Z),x),y),b=lm(lm(h1(X,Y,Z+1),h1(X+1,Y,Z+1),x),lm(h1(X,Y+1,Z+1),h1(X+1,Y+1,Z+1),x),y);return lm(a,b,z);}
static float fb(float x,float y,int o){float s=0,a=.5;for(int i=0;i<o;i++){s+=a*n2(x,y);float t=x*1.62f+y*1.18f;y=y*1.62f-x*1.18f+7.3f;x=t;a*=.5f;}return s;}
static float WL;static float cx(float z){return 5.5f*sinf(z*.034f-.35f)+z*z*.0011f*(z<90?1:0)+(z>=90?8.9f:0);}static float wd(float z){return 6.2f+1.1f*sinf(z*.11f)+z*.01f;}
static float terr(float x,float z,int o){float s=x-cx(z),d=fabsf(s)-wd(z);float e=(fb(x*.3f,z*.3f,3)-.45f)*2.6f;d+=e;float h=-3.2f+4.6f*ss(-2.6f,3.4f,d)+cl(d-3,0,400)*.13f;
 h+=(fb(x*.7f+9,z*.7f,o)-.45f)*.8f*ss(-3,2,d);if(o>3)h+=(n2(x*9,z*6)*.10f+n2(x*21,z*13)*.06f)*ss(2.2f,4,d);float far=ss(70,300,z)*ss(4,90,d);h+=far*78*(fb(x*.0085f+3,z*.0085f+(s>0?1.7f:0),5)+.12f);
 // galets et rochers au bord
 float R=1-ss(1.5f,5,fabsf(d-.2f));if(R>0&&z<70){for(int k=0;k<2;k++){float q=k?.55f:1.25f;int X=(int)floorf(x/q),Z=(int)floorf(z/q);float m=0;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){float px=(X+i+.2f+.6f*h1(X+i,Z+j,5+k))*q,pz=(Z+j+.2f+.6f*h1(X+i,Z+j,6+k))*q,r=q*(.18f+.42f*h1(X+i,Z+j,7+k)),dd=((x-px)*(x-px)+(z-pz)*(z-pz))/(r*r);if(dd<1){float hh=sqrtf(1-dd)*r*.75f;if(hh>m)m=hh;}}h+=m*R;}}
 return h;}
static float tree(V p,float *id){float g=5.2f,best=1e3;int X=(int)floorf(p.x/g),Z=(int)floorf(p.z/g);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){int a=X+i,b=Z+j;float px=(a+.15f+.7f*h1(a,b,11))*g,pz=(b+.15f+.7f*h1(a,b,12))*g;float d=fabsf(px-cx(pz))-wd(pz);if(d<5.8f||pz<9||pz>190||h1(a,b,13)>.8f+.0f)continue;float by=terr(px,pz,2),H0=6+9*h1(a,b,14);if(d<9)H0*=.62f;float dx=p.x-px,dz=p.z-pz,y=p.y-by;float r=sqrtf(dx*dx+dz*dz);if(r>5||y>H0+3){float e=sqrtf(cl(r-2.5f,0,99)*cl(r-2.5f,0,99)+cl(y-H0,0,99)*cl(y-H0,0,99));if(e+.3f<best&&e>.5f)best=e+.3f;continue;}
  int rond=h1(a,b,15)>.62f;float t=y/H0,q;if(rond){float ey=(y-H0*.52f)/(H0*.4f),rr=r/(H0*.27f);q=(sqrtf(ey*ey+rr*rr)-1)*H0*.24f;}else{float rad=(1-t)*H0*.2f;rad*=.78f+.3f*(1-fmodf(t*(9+5*h1(a,b,17))+n3(p.x*.9f,p.y*.5f,p.z*.9f)*2.2f+10,1.f));q=fmaxf((r-rad)*.86f,.9f-y);q=fmaxf(q,y-H0);}
  float nn=n3(p.x*2.1f,p.y*2.1f,p.z*2.1f);q-=(nn-.4f)*(rond?1.6f:1.05f);if(q<1.f)q-=((n3(p.x*6.5f,p.y*6.5f,p.z*6.5f)-.5f)*.5f+(n3(p.x*15,p.y*15,p.z*15)-.5f)*.22f);float tr=fmaxf(r-.13f,y-H0*.6f);if(tr<q)q=tr;if(q<best){best=q;*id=h1(a,b,16)+(rond?1:0);}}return best;}
static float box(V p,V c,V b){p=sub(p,c);float x=fabsf(p.x)-b.x,y=fabsf(p.y)-b.y,z=fabsf(p.z)-b.z;return sqrtf(cl(x,0,99)*cl(x,0,99)+cl(y,0,99)*cl(y,0,99)+cl(z,0,99)*cl(z,0,99))+fminf(fmaxf(x,fmaxf(y,z)),0);}
static V GC;static int mat;static float mid;
static float map(V p,int o){float d=(p.y-terr(p.x,p.z,o))*.55f;mat=0;float id=0;if(p.z<196&&p.y<34){float t=tree(p,&id)*.62f;if(t<d){d=t;mat=1;mid=id;}}
 float c=box(p,v(GC.x+.95f,GC.y-.2f,GC.z+1.2f),v(1.1f,2.9f,1.1f));if(c<d){d=c;mat=2;}float g=box(p,v(GC.x+.45f,GC.y,GC.z+.03f),v(.23f,2.5f,.05f));if(g<d){d=g;mat=3;}
 return d;}
static float march(V o,V r,float t0,float t1,int n,int oc){float t=t0;for(int i=0;i<n&&t<t1;i++){float d=map(add(o,mul(r,t)),oc);if(d<.0012f*t+.002f)return t;t+=d;}return t>=t1?-1:t;}
static const V SUN={-.52f,.55f,-.38f};
static V sky(V r){float y=fmaxf(r.y,.01f);V c=mix(v(.74f,.80f,.85f),v(.36f,.50f,.68f),ss(0,.5f,y));float u=r.x/(y+.18f),w=r.z/(y+.18f);float n=fb(u*1.1f+2,w*1.1f,6);c=mix(c,mix(v(.62f,.67f,.73f),v(1.02f,1.0f,.97f),ss(.42f,.72f,fb(u*1.5f+9,w*1.5f+4,5))),ss(.34f,.62f,n)*.92f*ss(.0f,.12f,y));return c;}
static V fog(V c,float t,V r){float f=1-expf(-powf(t*.0058f,1.5f));return mix(c,v(.70f,.76f,.81f),f);}
static V shade(V p,V r,float t,int m,float id){float e=.0015f*t+.004f;V n=nor(v(map(v(p.x+e,p.y,p.z),5)-map(v(p.x-e,p.y,p.z),5),map(v(p.x,p.y+e,p.z),5)-map(v(p.x,p.y-e,p.z),5),map(v(p.x,p.y,p.z+e),5)-map(v(p.x,p.y,p.z-e),5)));V a;float sp=0;
 if(m==0){float d=fabsf(p.x-cx(p.z))-wd(p.z),g=ss(1.6f,3.6f,d+2*(fb(p.x*.5f,p.z*.5f,3)-.45f))*ss(.45f,.8f,n.y);float s=fb(p.x*5,p.z*5,4);a=mix(v(.075f,.072f,.065f),v(.27f,.255f,.225f),powf(s,1.4f)*1.5f);a=mix(a,v(.09f,.105f,.045f),ss(.5f,.68f,fb(p.x*1.3f+4,p.z*1.3f,4))*ss(.3f,.8f,n.y)*.8f);a=mul(a,.7f+.6f*h1((int)floorf(p.x/.55f),(int)floorf(p.z/.55f),3));V gr=mul(mix(v(.045f,.07f,.022f),v(.165f,.165f,.07f),fb(p.x*.6f,p.z*.6f,4)*1.0f),.45f+.75f*n2(p.x*19,p.z*7)+.45f*n2(p.x*43,p.z*13));a=mix(a,gr,g);if(t>60)a=mix(a,mul(v(.07f,.115f,.05f),.6f+.9f*n2(p.x*.6f,p.y*.8f+p.z*.6f)),ss(60,130,t)*g);float wet=1-ss(WL+.1f,WL+.5f,p.y);a=mul(a,1-.5f*wet);sp=wet*.3f;}
 else if(m==1){int ro=id>=1;float k=id-ro;a=ro?mix(v(.075f,.11f,.03f),v(.17f,.15f,.045f),k):mix(v(.022f,.045f,.022f),v(.045f,.072f,.032f),k);a=mul(a,.65f+.8f*n3(p.x*5,p.y*5,p.z*5));}
 else if(m==2){float s=fb(p.x*2.2f+p.y,p.y*2.2f+p.z,5);a=mul(mix(v(.30f,.30f,.29f),v(.50f,.49f,.46f),s*1.2f),1-.32f*ss(.45f,.7f,fb(p.x*5,p.y*.7f,3)));a=mul(a,1-.45f*(1-ss(WL+.15f,WL+.9f,p.y)));}
 else{a=v(.82f,.82f,.79f);float y=p.y+10,x=(p.x-GC.x-.45f)/.23f;if(p.z<GC.z){int k=(int)floorf(y*10);if((k&1)&&x<(k%10==5?.55f:.05f)&&x>-.86f)a=v(.03f,.03f,.035f);if(k%10==0&&x<.85f&&x>-.86f)a=v(.62f,.06f,.04f);}a=mul(a,.72f+.4f*fb(p.x*6,p.y*3,4));a=mul(a,1-.35f*(1-ss(WL,WL+.5f,p.y)));}
 V L=nor(SUN);float nl=cl(dot(n,L),0,1),sh=1;if(nl>0){float k=e*4+.05f,res=1;for(int i=0;i<34&&k<45;i++){float h=map(add(p,mul(L,k)),2);if(h<.002f){res=0;break;}res=fminf(res,9*h/k);k+=cl(h,.06f,2.5f);}sh=res;}
 float ao=1,q=0;for(int i=1;i<5;i++){float h=.16f*i*i*.6f;q+=(h-map(add(p,mul(n,h)),2))/(1<<i)/h;}ao=cl(1-q*.95f,.08f,1);
 V c=mv(a,add(mul(v(2.1f,1.95f,1.7f),nl*sh),mul(mix(v(.24f,.23f,.2f),v(.72f,.82f,.95f),n.y*.5f+.5f),ao)));if(sp>0){float k=powf(cl(dot(nor(sub(L,r)),n),0,1),40);c=add(c,mul(v(1,1,1),k*sp*sh));}return c;}
static V trace(V o,V r,int refl){float tw=1e9;if(r.y<-1e-4f)tw=(WL-o.y)/r.y;float t=march(o,r,refl?.05f:1,fminf(tw,refl?160:420),refl?90:230,refl?2:4);if(t>0&&t<tw){V p=add(o,mul(r,t));map(p,4);int m=mat;float id=mid;return fog(shade(p,r,t,m,id),t,r);}
 if(tw<1e8f&&!refl){V p=add(o,mul(r,tw));float fl=1.0f,z=p.z,s=(p.x-cx(z))/wd(z);
  float a=.055f*(1-.55f*ss(20,90,tw)),k1=.05f;
  #define W(X,Z) (fb((X)*1.1f,(Z)*.42f,4)*1.0f+fb((X)*3.4f+5,(Z)*1.5f+9,3)*.36f+n2((X)*11,(Z)*5)*.05f)
  float e=.05f+.002f*tw,h0=W(p.x,z),hx=W(p.x+e,z),hz=W(p.x,z+e);V n=nor(v(-(hx-h0)/e*a*2.2f,1,-(hz-h0)/e*a*2.6f));
  V rr=sub(r,mul(n,2*dot(r,n)));if(rr.y<.02f)rr.y=.02f;rr=nor(rr);V rc=trace(v(p.x,WL+.02f,p.z),rr,1);float F=.03f+.97f*powf(1-cl(-dot(n,r),0,1),5);F=cl(F*1.05f,0,1);
  float dep=WL-terr(p.x,p.z,3);float cr=ss(-.3f,1.0f,WL);V body=mix(v(.035f,.075f,.068f),v(.20f,.165f,.105f),cr);V bed=v(.17f,.155f,.115f);body=mix(bed,body,1-expf(-cl(dep,0,9)*1.7f));body=mul(body,1.15f);V L=nor(SUN);float gl=powf(cl(dot(nor(sub(L,r)),n),0,1),260);
  V c=add(mix(body,rc,F),mul(v(1.3f,1.2f,1.05f),gl*.35f));
  float fo=ss(.60f+.05f*(1-cr),.86f,fb(p.x*2.6f+3,z*.34f,6)+(.26f-.10f*(1-cr))*expf(-cl(dep,0,9)*5)+.06f*cr);fo*=ss(.35f,.62f,fb(p.x*6,z*3.2f,3));c=mix(c,v(.80f,.82f,.81f),cl(fo,0,1)*.5f);
  return fog(c,tw,r);}
 return fog(sky(r),refl?0:0,r);}
int main(int ac,char**av){WL=atof(av[1]);int W0=atoi(av[2]),H0=atoi(av[3]),S=atoi(av[4]);int part=atoi(av[6]),np=atoi(av[7]);float gz=11.5f;GC=v(cx(gz)+wd(gz)-1.7f,-.25f,gz);
 V o=v(-1.2f,4.0f,-1.5f),ta=v(1.1f,.55f,20);V f=nor(sub(ta,o)),ri=nor(v(f.z,0,-f.x)),up=v(f.y*ri.z-f.z*ri.y,f.z*ri.x-f.x*ri.z,f.x*ri.y-f.y*ri.x);float fov=.62f;
 if(part==0&&np==1&&W0==0){return 0;}
 if(part==0){for(int k=0;k<7;k++){float y=-1.8f+k*.5f;V p=sub(v(GC.x+.45f,y,GC.z),o);float z=dot(p,f);fprintf(stderr,"y %.2f -> %.4f %.4f\n",y,.5+dot(p,ri)/z/fov*.5*H0/W0,.5-dot(p,up)/z/fov*.5);}
  for(int k=0;k<8;k++){float zz=4+k*k*1.4f;V a=sub(v(cx(zz)-wd(zz),WL,zz),o),b=sub(v(cx(zz)+wd(zz),WL,zz),o);float za=dot(a,f),zb=dot(b,f);fprintf(stderr,"rive %.1f G %.3f %.3f D %.3f %.3f\n",zz,.5+dot(a,ri)/za/fov*.5*H0/W0,.5-dot(a,up)/za/fov*.5,.5+dot(b,ri)/zb/fov*.5*H0/W0,.5-dot(b,up)/zb/fov*.5);}}
 FILE*fp=fopen(av[5],"wb");for(int j=part;j<H0;j+=np){for(int i=0;i<W0;i++){V c=v(0,0,0);for(int s=0;s<S;s++){float u=(i+(s+.5f)/S)/W0*2-1,w=1-(j+(((s*5)%S)+.5f)/S)/H0*2;V r=nor(add(f,add(mul(ri,u*fov*W0/H0),mul(up,w*fov))));V q=trace(o,r,0);q.x=q.x/(1+.25f*q.x);q.y=q.y/(1+.25f*q.y);q.z=q.z/(1+.25f*q.z);c=add(c,q);}c=mul(c,1.f/S);float g=.299f*c.x+.587f*c.y+.114f*c.z;c=mix(v(g,g,g),c,.92f);unsigned char b[3];float q[3]={c.x,c.y,c.z};for(int k=0;k<3;k++){float x=cl(q[k]*.94f,0,1);x=powf(x,.4545f);x=x+(x*x*(3-2*x)-x)*.35f;b[k]=(unsigned char)cl(x*255+.5f,0,255);}fwrite(b,1,3,fp);}}fclose(fp);return 0;}
