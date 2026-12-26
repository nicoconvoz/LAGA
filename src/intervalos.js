'use strict'
// Repite la garantía de ARRUGAS.md arrastrando el error de cada cuenta. No usa la búsqueda ni las distancias de arrugas.js:
// lee la receta de cada curva (polígono inicial, lado de cada pico y caja) y verifica.
// Supone aritmética IEEE 754 de 64 bits, con + - * / y raíz redondeadas al número más cercano.
// Uso: node src/intervalos.js [archivo de recetas] [carpeta de salida]
const fs=require('node:fs'),path=require('node:path'),{Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const U=2**-52,Z=Number.MIN_VALUE,{abs,min,max,sqrt,floor}=Math
const dn=x=>x-abs(x)*U-Z,up=x=>x+abs(x)*U+Z          // un paso hacia afuera: cubre el redondeo, que es de medio paso
const I=(a,b=a)=>[a,b],mas=(a,b)=>[dn(a[0]+b[0]),up(a[1]+b[1])],menos=(a,b)=>[dn(a[0]-b[1]),up(a[1]-b[0])]
const por=(a,b)=>{const p=a[0]*b[0],q=a[0]*b[1],r=a[1]*b[0],s=a[1]*b[1];return [dn(min(p,q,r,s)),up(max(p,q,r,s))]}
const inv=a=>{if(!(a[0]>0))throw Error('división');return [dn(1/a[1]),up(1/a[0])]},raiz=a=>[max(0,dn(sqrt(max(0,a[0])))),up(sqrt(a[1]))]
const cuad=a=>a[0]>=0?[max(0,dn(a[0]*a[0])),up(a[1]*a[1])]:a[1]<=0?[max(0,dn(a[1]*a[1])),up(a[0]*a[0])]:[0,up(max(a[0]*a[0],a[1]*a[1]))]
const medio=a=>[a[0]/2,a[1]/2]                        // exacto
const PI=[3.141592653589793,3.1415926535897936]       // dos números vecinos; pi está entre ellos
function trig(x){                                     // Taylor con el resto acotado; x entre 0 y 1,1
 let s=I(0),c=I(1),t=I(1);for(let n=1;n<=24;n++){t=por(por(t,x),inv(I(n)));const v=n%4===1||n%4===0?t:[-t[1],-t[0]];if(n%2)s=mas(s,v);else c=mas(c,v)}
 const r=[-t[1],t[1]];return [mas(s,r),mas(c,r)]
}
function construir({angulo,base,lados}){
 const [s,c]=trig(por(por(PI,I(angulo)),inv(I(180)))),d=inv(mas(I(1),c)),S=medio(d),H=medio(por(s,d)),G=[-H[1],-H[0]]
 let v=base.map(p=>[I(p[0]),I(p[1])]),k=0
 for(let n=0;n<6;n++){const o=[];v.forEach((a,i)=>{
  const b=v[(i+1)%v.length],x=menos(b[0],a[0]),y=menos(b[1],a[1]),bit=parseInt(lados[k>>2],16)>>(3-k%4)&1,h=bit?G:H,sx=por(S,x),sy=por(S,y);k++
  o.push(a,[mas(a[0],sx),mas(a[1],sy)],[menos(mas(a[0],medio(x)),por(h,y)),mas(mas(a[1],medio(y)),por(h,x))],[menos(b[0],sx),menos(b[1],sy)])});v=o}
 return {v,H}
}
const largo=(a,b)=>raiz(mas(cuad(menos(a[0],b[0])),cuad(menos(a[1],b[1]))))
const centro=a=>(a[0]+a[1])/2
function preparar({v,H}){
 const n=v.length,X=v.map(p=>centro(p[0])),Y=v.map(p=>centro(p[1])),g=[];let l=0;for(let i=0;i<n;i++)l=max(l,largo(v[i],v[(i+1)%n])[1])
 for(let i=0;i<n;i+=16){const f=min(n,i+16);let x=0,y=0,r=0,x0=9,x1=-9,y0=9,y1=-9;for(let j=i;j<=f;j++){x+=X[j%n];y+=Y[j%n]}x/=f-i+1;y/=f-i+1
  for(let j=i;j<=f;j++){const p=v[j%n];r=max(r,largo(p,[I(x),I(y)])[1]);x0=min(x0,p[0][0]);x1=max(x1,p[0][1]);y0=min(y0,p[1][0]);y1=max(y1,p[1][1])}g.push({x,y,r,i,f,x0,x1,y0,y1})}
 return {v,n,X,Y,g,l,h:up(l*H[1])}
}
// Distancia de un punto exacto a la poligonal: se estima y después se demuestra que ninguna parte está más cerca.
function lejos(C,x,y){
 let m=Infinity;const d=C.g.map(c=>sqrt((c.x-x)**2+(c.y-y)**2));for(let i=0;i<d.length;i++)m=min(m,d[i]+C.g[i].r)
 const cerca=[];for(let i=0;i<d.length;i++){if(d[i]-C.g[i].r>m)continue
  for(let j=C.g[i].i;j<C.g[i].f;j++){const k=(j+1)%C.n,u=C.X[k]-C.X[j],w=C.Y[k]-C.Y[j],t=max(0,min(1,((x-C.X[j])*u+(y-C.Y[j])*w)/(u*u+w*w))),e=sqrt((C.X[j]+t*u-x)**2+(C.Y[j]+t*w-y)**2);m=min(m,e)}}
 const M=m*(1-1e-9)-1e-12;if(!(M>0))return 0
 for(let i=0;i<d.length;i++){                         // d tiene un error relativo menor que 8·U
  const c=C.g[i];if(dn(dn(d[i]*(1-16*U))-c.r)>=M)continue
  for(let j=c.i;j<c.f;j++){                           // todo el tramo queda del otro lado de una recta a distancia M
   const k=(j+1)%C.n,u=C.X[k]-C.X[j],w=C.Y[k]-C.Y[j],t=max(0,min(1,((x-C.X[j])*u+(y-C.Y[j])*w)/(u*u+w*w))),a=C.X[j]+t*u-x,b=C.Y[j]+t*w-y,N=raiz(mas(cuad(I(a)),cuad(I(b))))[1]
   for(const q of [C.v[j],C.v[k]])if(!(mas(por(I(a),menos(q[0],I(x))),por(I(b),menos(q[1],I(y))))[0]>=up(M*N)))return 0
  }
 }
 return M
}
// Adentro o afuera, por cruces de una horizontal. Si algo no es seguro devuelve null. Un grupo todo a la derecha sólo cuenta por
// sus dos puntas.
function lado(C,x,y){
 let c=0;const s=p=>p[1][0]>y?1:p[1][1]<y?-1:0
 for(const g of C.g){
  if(g.y0>y||g.y1<y||g.x1<x)continue
  if(g.x0>x){const a=s(C.v[g.i]),b=s(C.v[g.f%C.n]);if(!a||!b)return null;if(a!==b)c++;continue}
  for(let j=g.i;j<g.f;j++){
   const p=C.v[j],q=C.v[(j+1)%C.n],a=s(p),b=s(q);if(max(p[0][1],q[0][1])<x)continue;if(!a||!b)return null;if(a===b)continue
   if(min(p[0][0],q[0][0])>x){c++;continue}
   const z=menos(por(menos(q[0],p[0]),menos(I(y),p[1])),por(menos(I(x),p[0]),menos(q[1],p[1])));if(z[0]<=0&&z[1]>=0)return null // signo del cruce
   if((z[0]>0)===(b>0))c++
  }
 }
 return c%2?-1:1
}
// Al avanzar k tramos, A (o C) se aleja a lo sumo k·l, y B y D a lo sumo raíz(1/2)·k·l. Si una de esas esquinas está más lejos de
// la poligonal que eso más h, no toca la curva límite en todo el avance: su signo no cambia. El recorrido se cubre así con
// avances en los que F vive en un semiplano. Entre semiplanos vecinos se gira un cuarto; a uno opuesto no se puede pasar.
const R2=up(sqrt(.5))
function verificar(r){
 const C=preparar(construir(r)),[a0,a1,b0,b1]=r.caja,V=i=>C.v[((i%C.n)+C.n)%C.n],paso=up(R2*C.l);let antes=null,primero=null,cuartos=0,muestras=0,holgura=Infinity
 function mirar(i,j,tope){
  const a=V(i),c=V(j),mx=medio(mas(a[0],c[0])),my=medio(mas(a[1],c[1])),u=medio(menos(a[0],c[0])),w=medio(menos(a[1],c[1])),o=[]
  for(const [e,[X,Y]] of [[0,[menos(mx,w),mas(my,u)]],[1,[mas(mx,w),menos(my,u)]]]){
   const x=centro(X),y=centro(Y),err=raiz(mas(cuad(menos(X,I(x))),cuad(menos(Y,I(y)))))[1];o.push([dn(lejos(C,x,y)-err),e,x,y])}
  o.sort((p,q)=>q[0]-p[0]);const [M,e,x,y]=o[0],libre=dn(M-C.h);muestras++
  let k=min(tope,floor(libre/paso));if(k<1)return 0;while(k>0&&up(k*paso)>=libre)k--;if(k<1)return 0
  let s=null;for(let t=0;s===null&&t<5;t++)s=lado(C,x,y+t*1e-3*C.l);if(s===null)return 0   // correrse tan poco no cruza la curva
  holgura=min(holgura,libre/paso);const z=e?(s>0?1:3):(s>0?0:2)
  if(antes===null)primero=z;else{const d=(z-antes+4)%4;if(d===2)return 0;cuartos+=d===3?-1:d}
  antes=z;return k
 }
 for(const [k0,k1,f] of [[a0,a1,i=>[i,b0]],[b0,b1,j=>[a1,j]],[a1,a0,i=>[i,b1]],[b1,b0,j=>[a0,j]]]){
  const s=Math.sign(k1-k0);for(let k=k0;k!==k1;){const q=mirar(...f(k),abs(k1-k));if(!q)return {ok:false};k+=s*q}
 }
 const d=(primero-antes+4)%4;if(d===2)return {ok:false};cuartos+=d===3?-1:d
 if(cuartos%4)throw Error('vuelta incompleta')
 // lado mínimo: distancia entre los centros de los arcos menos lo que cada punta puede alejarse
 const radio=(p,q)=>{const m=(p+q)>>1;let z=0;for(let i=p;i<=q;i++)z=max(z,largo(V(i),V(m))[1]);return [V(m),up(z+C.l)]},[p,x]=radio(a0,a1),[q,y]=radio(b0,b1)
 const piso=dn(dn(dn(largo(p,q)[0]-x)-y)*dn(sqrt(.5)))
 return {ok:cuartos!==0&&piso>0,vueltas:cuartos/4,piso,muestras,holgura}
}
if(!isMainThread&&workerData==='intervalos')parentPort.on('message',t=>parentPort.postMessage(verificar(JSON.parse(t))))
else if(require.main===module)(async()=>{
 const L=fs.readFileSync(process.argv[2]||path.join(__dirname,'../datos/cajas.jsonl'),'utf8').trim().split('\n'),out=path.resolve(process.argv[3]||'reproduccion'),r=[];fs.mkdirSync(out,{recursive:true});let sigue=0
 await Promise.all(Array.from({length:require('node:os').availableParallelism()},()=>new Promise((bien,mal)=>{
  const w=new Worker(__filename,{workerData:'intervalos'});let k;const dar=()=>{if(sigue<L.length)w.postMessage(L[k=sigue++]);else{w.terminate();bien()}}
  w.on('message',x=>{r[k]=x;dar()});w.on('error',mal);dar()
 })))
 const J=L.map(x=>JSON.parse(x)),rel=(x,j)=>x.piso/J[j].radio
 fs.writeFileSync(path.join(out,'intervalos_arrugas.csv'),['angulo,curva,verificada,vueltas,lado_minimo,muestras,holgura',...r.map((x,j)=>[J[j].angulo,J[j].curva,+x.ok,x.ok?x.vueltas:'',x.ok?rel(x,j):'',x.ok?x.muestras:'',x.ok?x.holgura:''].join(','))].join('\n')+'\n')
 for(const g of new Set(J.map(x=>x.angulo))){const t=r.map((x,j)=>[x,j]).filter(([,j])=>J[j].angulo===g),b=t.filter(([x])=>x.ok);console.log(`ángulo ${g}: verificadas ${b.length}/${t.length} · lado mínimo ${min(...b.map(([x,j])=>rel(x,j))).toFixed(3)} · muestras ${b.reduce((s,[x])=>s+x.muestras,0)}`)}
})()
module.exports={I,mas,menos,por,inv,raiz,cuad,trig,construir,preparar,lejos,lado,verificar}
