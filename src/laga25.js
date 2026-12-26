'use strict'
// LAGA 2.5: el barrido de 2.2 sin cambios, con otra manera de medir. La curva se divide en intervalos casi rectos: si alguno se
// aparta de su cuerda más de un centésimo de ella, o de un cienmilésimo del tamaño de la curva, se parte al medio, hasta la mil millonésima del tamaño de la curva. El criterio no
// tiene escala: un arco suave se endereza al partirlo, y una punta queda encerrada en un intervalo diminuto, por fina que sea.
const base=require('./laga22.js'),{MUESTRAS}=require('./laga21.js'),T=2*Math.PI,{hypot,abs,min,max}=Math
const GRUESO=[.5,.25,.75],FINO=Array.from({length:15},(_,i)=>(i+1)/16)   // primera mirada: 720·16 lugares, uno cada 0,03 grados
function curva(P){
 const X=new Float64Array(MUESTRAS),Y=new Float64Array(MUESTRAS),cx=[],cy=[],ct=[];let R=0
 for(let i=0;i<MUESTRAS;i++){[X[i],Y[i]]=P(i*T/MUESTRAS);R=max(R,abs(X[i]-X[0]),abs(Y[i]-Y[0]))}
 if(!(R>0&&Number.isFinite(R)))throw new RangeError("Extensión muestreada inválida")
 function partir(s,a,b,t,c,d,n){
  const u=c-a,w=d-b,l=hypot(u,w)
  if(n&&l>1e-9*R)for(const f of n===50?FINO:GRUESO){
   const [x,y]=P(s+f*(t-s));if(abs((x-a)*w-(y-b)*u)>min(.01*l,1e-5*R)*l){const m=(s+t)/2,[p,q]=P(m);partir(s,a,b,m,p,q,n-1);partir(m,p,q,t,c,d,n-1);return}
  }
  cx.push(a);cy.push(b);ct.push(s)
 }
 for(let i=0;i<MUESTRAS;i++){const j=(i+1)%MUESTRAS;partir(i*T/MUESTRAS,X[i],Y[i],(i+1)*T/MUESTRAS,X[j],Y[j],50)}
 const n=cx.length,A=Float64Array.from([...cx,cx[0]]),B=Float64Array.from([...cy,cy[0]]),S=Float64Array.from([...ct,T])
 let area=0;for(let i=0;i<n;i++)area+=A[i]*B[i+1]-A[i+1]*B[i];const giro=area>0?1:-1
 // Punto del intervalo k más cercano a (x, y): donde la curva cruza la perpendicular a la cuerda. Sobre un tramo casi recto se avanza
 // siempre hacia el mismo lado, aunque el parámetro lo recorra a cualquier velocidad, así que hay un solo cruce.
 function pie(k,x,y){
  const u=A[k+1]-A[k],w=B[k+1]-B[k],f=t=>{const [a,b]=P(t);return (a-x)*u+(b-y)*w}
  let s0=S[k],s1=S[k+1],g0=(A[k]-x)*u+(B[k]-y)*w,g1=(A[k+1]-x)*u+(B[k+1]-y)*w,s,lado=0
  if(g0>=0)s=s0;else if(g1<=0)s=s1;else for(let v=0;v<60;v++){
   s=(s0*g1-s1*g0)/(g1-g0);if(!(s>s0&&s<s1))s=(s0+s1)/2;if(s===s0||s===s1)break
   const g=f(s);if(g===0)break
   if(abs(g)<1e-16*(u*u+w*w))break
   if(g>0){s1=s;g1=g;if(lado===1)g0/=2;lado=1}else{s0=s;g0=g;if(lado===-1)g1/=2;lado=-1}
  }
  const [a,b]=s===S[k]?[A[k],B[k]]:s===S[k+1]?[A[k+1],B[k+1]]:P(s);return {k,s,a,b,d:hypot(a-x,b-y),punta:s===S[k]?-1:s===S[k+1]?1:0}
 }
 // Distancia con signo: positiva de un lado de la curva y negativa del otro. En una punta decide si es saliente o entrante.
 function medir(x,y){
  let k0=0,k1=0,m0=Infinity,m1=Infinity
  for(let i=0;i<n;i++){
   const u=A[i+1]-A[i],w=B[i+1]-B[i],p=A[i]-x,q=B[i]-y,l=u*u+w*w;let t=l?-(p*u+q*w)/l:0;t=t>0?t<1?t:1:0
   const a=p+t*u,b=q+t*w,d=a*a+b*b;if(d<m0){m1=m0;k1=k0;m0=d;k0=i}else if(d<m1){m1=d;k1=i}
  }
  const p=pie(k0,x,y),q=pie(k1,x,y),z=q.d<p.d?q:p,k=z.k,u=A[k+1]-A[k],w=B[k+1]-B[k]
  if(z.punta){
   // el quiebre se mide entre los tramos vecinos de verdad, salteando los diminutos que encierran a la punta
   const corto=i=>hypot(A[i+1]-A[i],B[i+1]-B[i])<1e-6*R;let i=z.punta<0?(k+n-1)%n:k,j=z.punta<0?k:(k+1)%n
   let pasos=0
   while(corto(i)&&pasos<n){i=(i+n-1)%n;pasos++}
   if(pasos===n)throw new RangeError("Sin segmento de referencia")
   pasos=0
   while(corto(j)&&pasos<n){j=(j+1)%n;pasos++}
   if(pasos===n)throw new RangeError("Sin segmento de referencia")
   const u=A[i+1]-A[i],w=B[i+1]-B[i],r=A[j+1]-A[j],v=B[j+1]-B[j],l=hypot(u,w)*hypot(r,v),c=(u*v-w*r)/l
   if(abs(c)>.05||u*r+w*v<0)return {t:z.s,e:c*giro>0?z.d:-z.d}   // quiebre de más de 3 grados
  }
  return {t:z.s,e:((x-z.a)*w-(y-z.b)*u)*giro<0?-z.d:z.d}
 }
 const contacto=([x,y,r,a])=>{const t=[],e=[];for(let i=0;i<4;i++){const z=medir(x+r*Math.cos(a+i*T/4),y+r*Math.sin(a+i*T/4));t.push(z.t);e.push(z.e)}return {t,e,err:hypot(...e)}}
 return {P,X,Y,contacto,medir,intervalos:n}
}
const buscar=(P,parametros,vueltas=2,tope=1024)=>base.buscar(P,parametros,vueltas,tope,curva)
module.exports={buscar,curva}
