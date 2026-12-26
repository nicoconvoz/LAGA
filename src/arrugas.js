'use strict'
// ¿Aguanta el cuadrado cuando la curva se arruga sin fin? Pronósticos en PRONOSTICOS.md.
// Cada tramo recto se cambia por cuatro, con un pico de ángulo ALFA hacia un lado al azar, y se repite: el límite es una
// curva de longitud infinita. Se sigue el cuadrado más grande hallado en cada nivel.
// Uso: node src/arrugas.js [carpeta] [semilla base] [curvas por ángulo]
const fs=require('node:fs'),path=require('node:path'),{Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {azar}=require('./nuevas.js'),{hypot,cos,sin,tan,PI,abs,min,max}=Math,T=2*PI
const ANGULOS=[20,40,58],NIVELES=6,SALIDAS=1000,PADRES=12      // hasta 60 grados los tramos no se cruzan aunque el lado se sortee
const rombo=(a,b,h)=>{const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,u=(b[0]-a[0])*h/2,v=(b[1]-a[1])*h/2;return [a,[x+v,y-u],b,[x-v,y+u]]}
function separados(p,q){                              // dos rombos: ¿alguna de sus normales los separa?
 for(const r of [p,q])for(let i=0;i<4;i++){
  const a=r[i],b=r[(i+1)%4],n=[b[1]-a[1],a[0]-b[0]],f=s=>s.map(v=>v[0]*n[0]+v[1]*n[1]),A=f(p),B=f(q)
  if(max(...A)<min(...B)||max(...B)<min(...A))return true
 }
 return false
}
// Polígono inicial de 4 a 7 lados. Se acepta si los rombos que contienen a cada tramo, con todas sus arrugas, no se pisan.
function base(R,alfa){
 for(;;){
  const m=4+Math.floor(4*R()),g=Array.from({length:m},()=>T*R()).sort((a,b)=>a-b),v=g.map(a=>{const r=.4+.6*R();return [r*cos(a),r*sin(a)]})
  const h=tan(alfa/2)*1.001,r=v.map((a,i)=>rombo(a,v[(i+1)%m],h));let bien=true
  for(let i=0;i<m&&bien;i++){
   const a=v[(i+m-1)%m],b=v[i],c=v[(i+1)%m],p=[a[0]-b[0],a[1]-b[1]],q=[c[0]-b[0],c[1]-b[1]]
   if(Math.acos((p[0]*q[0]+p[1]*q[1])/hypot(...p)/hypot(...q))<1.05*alfa)bien=false
   for(let j=i+2;j<m&&bien;j++)if(!(i===0&&j===m-1)&&!separados(r[i],r[j]))bien=false
  }
  if(bien)return v
 }
}
function arrugar(v,alfa,R){
 const s=1/(2*(1+cos(alfa))),o=[]
 v.forEach((a,i)=>{const b=v[(i+1)%v.length],x=b[0]-a[0],y=b[1]-a[1],h=(R()<.5?-1:1)*tan(alfa/2)/2
  o.push(a,[a[0]+s*x,a[1]+s*y],[a[0]+x/2-h*y,a[1]+y/2+h*x],[b[0]-s*x,b[1]-s*y])})
 return o
}
// Punto más cercano entre muchos tramos: grupos de 16 con un círculo que los cubre.
function indice(v){
 const n=v.length,g=[]
 for(let i=0;i<n;i+=16){let x=0,y=0,k=0;for(let j=i;j<=min(n,i+16);j++){x+=v[j%n][0];y+=v[j%n][1];k++}x/=k;y/=k;let r=0;for(let j=i;j<=min(n,i+16);j++)r=max(r,hypot(v[j%n][0]-x,v[j%n][1]-y));g.push([x,y,r,i,min(n,i+16)])}
 return (x,y)=>{
  let m=Infinity,k=0;const d=g.map(c=>hypot(c[0]-x,c[1]-y));for(let i=0;i<g.length;i++)m=min(m,d[i]+g[i][2]);m=m*m*(1+1e-12)+1e-300
  for(let i=0;i<g.length;i++){const z=d[i]-g[i][2];if(z>0&&z*z>m)continue
   for(let j=g[i][3];j<g[i][4];j++){const a=v[j],b=v[(j+1)%n],u=b[0]-a[0],w=b[1]-a[1],t=max(0,min(1,((x-a[0])*u+(y-a[1])*w)/(u*u+w*w))),e=(a[0]+t*u-x)**2+(a[1]+t*w-y)**2;if(e<=m){m=e;k=j}}}
  return [k,Math.sqrt(m)]
 }
}
// El cuadrado es (x, y, u, v): centro y media diagonal. Sus vértices son lineales en las cuatro, así que ponerlos sobre
// cuatro rectas es un sistema lineal: se resuelve exacto, sin tanteo.
const VERT=[[1,0,1,0,0,1,0,1],[1,0,0,-1,0,1,1,0],[1,0,-1,0,0,1,0,-1],[1,0,0,1,0,1,-1,0]]
const vertices=([x,y,u,v])=>[[x+u,y+v],[x-v,y+u],[x-u,y-v],[x+v,y-u]]
function recta(v,k,i){const a=v[k],b=v[(k+1)%v.length],l=hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/l,ty=(b[1]-a[1])/l,c=VERT[i]
 return {l,tx,ty,a,n:[0,1,2,3].map(j=>-ty*c[j]+tx*c[4+j]),b:-ty*a[0]+tx*a[1],t:[0,1,2,3].map(j=>tx*c[j]+ty*c[4+j])}}
function inversa(M){
 const A=M.map((f,i)=>[...f,...[0,1,2,3].map(j=>+(i===j))])
 for(let i=0;i<4;i++){let p=i;for(let j=i+1;j<4;j++)if(abs(A[j][i])>abs(A[p][i]))p=j
  if(abs(A[p][i])<1e-9)return null;[A[i],A[p]]=[A[p],A[i]];const a=A[i][i];for(let k=0;k<8;k++)A[i][k]/=a
  for(let j=0;j<4;j++)if(j!==i){const b=A[j][i];for(let k=0;k<8;k++)A[j][k]-=b*A[i][k]}}
 return A.map(f=>f.slice(4))
}
function buscar(v,cerca,q,R){
 const medir=q=>{const k=[],d=vertices(q).map(p=>{const [i,e]=cerca(...p);k.push(i);return e});return {k,e:hypot(...d)}}
 let z=medir(q)
 for(let n=0;n<40;n++){
  const r=z.k.map((k,i)=>recta(v,k,i)),I=inversa(r.map(x=>x.n));if(!I)return null
  const o=I.map(f=>f.reduce((s,a,j)=>s+a*r[j].b,0))
  if(z.e<1e-12*R)return hypot(o[2],o[3])>1e-6*R?{q:o,k:z.k,r,I}:null
  let w=1,m=null,p;for(;w>1/64;w/=2){p=q.map((a,i)=>a+w*(o[i]-a));m=medir(p);if(m.e<z.e)break;m=null}
  if(!m)return null;q=p;z=m
 }
 return null
}
// Distancia con signo a la curva: negativa adentro. En un vértice, el signo lo da que el ángulo sea saliente o entrante.
function firmar(v,cerca){
 const n=v.length;let area=0;for(let i=0;i<n;i++){const a=v[i],b=v[(i+1)%n];area+=a[0]*b[1]-a[1]*b[0]}const s=area>0?-1:1
 return (x,y)=>{
  const [k,e]=cerca(x,y),a=v[k],b=v[(k+1)%n],u=b[0]-a[0],w=b[1]-a[1],t=((x-a[0])*u+(y-a[1])*w)/(u*u+w*w)
  const m=t<=0?k:(k+1)%n,p=v[(m+n-1)%n],q=v[m],r=v[(m+1)%n],giro=(q[0]-p[0])*(r[1]-q[1])-(q[1]-p[1])*(r[0]-q[0])
  if((t>0&&t<1)||abs(giro)<1e-9*(u*u+w*w))return s*(u*(y-a[1])-w*(x-a[0])>0?e:-e)
  return s*(giro>0?-e:e)                             // en un saliente el punto queda afuera; en un entrante, adentro
 }
}
// La caja de las dos diagonales. A recorre un arco y C otro; B y D son las esquinas que completan el cuadrado, y F son sus
// distancias con signo a la curva. Si F da una o más vueltas alrededor del cero al recorrer el borde de la caja, adentro hay
// un cuadrado. Vale también en el límite: los vértices ya puestos no se mueven más, cada tramo de largo l queda con todas
// sus arrugas a menos de l de sus puntas y a menos de H de su recta, y se exige que F supere H + l en cada muestra (al
// avanzar un tramo, B y D se mueven menos de 0,71·l).
// Lejos de la curva se salta: si F supera la tolerancia por x, no puede anularse en los próximos x / (0,71·l) tramos.
function vueltas(v,f,a0,a1,b0,b1,tol,l){
 const n=v.length,m=i=>v[((i%n)+n)%n];let suma=0,antes=null,salto=0
 const paso=(i,j)=>{
  const a=m(i),c=m(j),x=(a[0]+c[0])/2,y=(a[1]+c[1])/2,u=(a[0]-c[0])/2,w=(a[1]-c[1])/2,p=f(x-w,y+u),q=f(x+w,y-u),M=max(abs(p),abs(q));if(M<=tol)return false
  const z=Math.atan2(q,p);if(antes!==null){let d=z-antes;if(d>PI)d-=T;if(d<-PI)d+=T;suma+=d}
  antes=z;salto=max(1,Math.floor((M-tol)/(.7072*l)));return true
 }
 const lado=(k0,k1,g)=>{const s=Math.sign(k1-k0);for(let k=k0;s*(k1-k)>0;k+=s*salto)if(!g(k))return false;return true}
 if(!lado(a0,a1,i=>paso(i,b0))||!lado(b0,b1,j=>paso(a1,j))||!lado(a1,a0,i=>paso(i,b1))||!lado(b1,b0,j=>paso(a0,j))||!paso(a0,b0))return 0
 return Math.round(suma/T)
}
// Busca una caja alrededor de cada cuadrado hallado y devuelve el mayor lado mínimo comprobado.
function comprobar(v,L,cerca,alfa){
 const n=v.length,f=firmar(v,cerca);let l=0,mejor=0,giro=0,cual=null;for(let i=0;i<n;i++)l=max(l,hypot(v[(i+1)%n][0]-v[i][0],v[(i+1)%n][1]-v[i][1]))
 const tol=l*(1+tan(alfa/2)/2)*1.0001,lejos=(k,w)=>{let d=0;for(let i=k-w;i<=k+w;i++)d=max(d,hypot(v[((i%n)+n)%n][0]-v[k][0],v[((i%n)+n)%n][1]-v[k][1]));return d+l}
 for(const z of L)for(const [i,j] of [[0,2],[1,3]]){
  const a=z.k[i],c=z.k[j],D=hypot(v[a][0]-v[c][0],v[a][1]-v[c][1]),A=[],C=[];for(let w=8;w<n/6;w*=2){A.push([w,lejos(a,w)]);C.push([w,lejos(c,w)])}
  for(const [w,p] of A)for(const [u,q] of C){
   if(w>2*u||u>2*w)continue
   const piso=(D-p-q)/Math.SQRT2;if(piso<=mejor)continue
   const g=vueltas(v,f,a-w,a+w,c-u,c+u,tol,l);if(g){mejor=piso;giro=g;cual=[a-w,a+w,c-u,c+u]}
  }
 }
 return [mejor,giro,cual]
}
// Los hijos de un cuadrado: al arrugar, cada vértice puede pasar a cualquiera de los cuatro tramos nuevos o a un vecino.
// Son 6^4 combinaciones y cada una es un sistema lineal: se resuelven todas.
function hijos(v,s,cerca,R){
 const n=v.length,o=[],k=s.k.map(k=>[-1,0,1,2,3,4].map(j=>recta(v,(4*k+j+n)%n,0))),id=s.k.map(k=>[-1,0,1,2,3,4].map(j=>(4*k+j+n)%n))
 const f=(x,i)=>{const c=VERT[i];return {...x,n:[0,1,2,3].map(j=>-x.ty*c[j]+x.tx*c[4+j]),t:[0,1,2,3].map(j=>x.tx*c[j]+x.ty*c[4+j])}},K=k.map((l,i)=>l.map(x=>f(x,i)))
 for(let a=0;a<1296;a++){
  const j=[a%6,(a/6|0)%6,(a/36|0)%6,a/216|0],r=j.map((b,i)=>K[i][b]),I=inversa(r.map(x=>x.n));if(!I)continue
  const q=I.map(l=>l[0]*r[0].b+l[1]*r[1].b+l[2]*r[2].b+l[3]*r[3].b);if(hypot(q[2],q[3])<1e-6*R)continue
  if(vertices(q).every((p,i)=>{const x=r[i],t=(p[0]-x.a[0])*x.tx+(p[1]-x.a[1])*x.ty;return t>=0&&t<=x.l}))o.push({q,k:j.map((b,i)=>id[i][b]),r,I})
 }
 return o
}
function hacer([g,c,s]){
 const A=azar(s),alfa=g*PI/180,filas=[],bits=[],moneda=()=>{const x=A();bits.push(x<.5?1:0);return x};let receta;let v=base(A,alfa),antes=[];const inicio=v,x0=v.reduce((a,p)=>a+p[0],0)/v.length,y0=v.reduce((a,p)=>a+p[1],0)/v.length,R=max(...v.map(p=>hypot(p[0]-x0,p[1]-y0)))
 for(let n=0;n<=NIVELES;n++){
  const cerca=indice(v),hall=new Map(),pone=z=>hall.set([...z.k].sort((a,b)=>a-b).join(),z),va=q=>{const z=buscar(v,cerca,q,R);if(z)pone(z)}
  for(const s of antes)hijos(v,s,cerca,R).forEach(pone)
  for(let i=0;i<(n<4?SALIDAS:SALIDAS/10);i++){const r=R*(.05+.95*A()),a=T*A();va([x0+R*(A()-.5),y0+R*(A()-.5),r*cos(a),r*sin(a)])}
  const L=[...hall.values()].sort((a,b)=>hypot(b.q[2],b.q[3])-hypot(a.q[2],a.q[3]));antes=L.slice(0,PADRES)
  const [piso,g2,cual]=n===NIVELES?comprobar(v,L,cerca,alfa):[0,0]
  filas.push([g,c,n,v.length,L.length,L.length?Math.SQRT2*hypot(L[0].q[2],L[0].q[3])/R:0,piso/R,g2])
  if(n<NIVELES)v=arrugar(v,alfa,moneda);else receta={angulo:g,curva:c,base:inicio,radio:R,caja:cual}
 }
 receta.lados=(bits.join('').match(/.{1,4}/g)||[]).map(x=>parseInt(x.padEnd(4,'0'),2).toString(16)).join('')
 filas.receta=JSON.stringify(receta)
 return filas
}
if(!isMainThread&&workerData==='arrugas')parentPort.on('message',t=>{const r=hacer(t);parentPort.postMessage([r,r.receta])})
else if(require.main===module)(async()=>{
 const out=path.resolve(process.argv[2]||'reproduccion'),BASE=+(process.argv[3]||20290001),N=+(process.argv[4]||100),tareas=[],todo=[],cajas=[];fs.mkdirSync(out,{recursive:true})
 for(const g of ANGULOS)for(let c=0;c<N;c++)tareas.push([g,c,BASE+tareas.length]);let sigue=0
 await Promise.all(Array.from({length:require('node:os').availableParallelism()},()=>new Promise((bien,mal)=>{
  const w=new Worker(__filename,{workerData:'arrugas'});let k;const dar=()=>{if(sigue<tareas.length)w.postMessage(tareas[k=sigue++]);else{w.terminate();bien()}}
  w.on('message',([r,z])=>{todo[k]=r;cajas[k]=z;dar()});w.on('error',mal);dar()
 })))
 fs.writeFileSync(path.join(out,'arrugas.csv'),['angulo,curva,nivel,tramos,cuadrados,lado_mayor,lado_minimo_comprobado,vueltas',...todo.flat().map(r=>r.join(','))].join('\n')+'\n')
 fs.writeFileSync(path.join(out,'cajas.jsonl'),cajas.join('\n')+'\n')   // receta exacta de cada curva, para src/intervalos.js
 const med=a=>a.sort((x,y)=>x-y)[a.length>>1]
 for(const g of ANGULOS){const t=todo.filter(r=>r[0][0]===g);console.log(`ángulo ${g}`)
  for(let n=0;n<=NIVELES;n++){const L=t.map(r=>r[n][5])
   console.log(`  nivel ${n}: tramos ${med(t.map(r=>r[n][3]))} · lado mayor: mínimo ${min(...L).toFixed(3)}, mediana ${med([...L]).toFixed(3)} · respecto del nivel 0: mínimo ${min(...t.map(r=>r[n][5]/r[0][5])).toFixed(2)}, mediana ${med(t.map(r=>r[n][5]/r[0][5])).toFixed(2)}`)}
  const c=t.map(r=>r[NIVELES][6]).filter(x=>x>0);console.log(`  comprobadas hasta el límite: ${c.length}/${N} · lado garantizado: mínimo ${min(...c).toFixed(3)}, mediana ${med(c).toFixed(3)}`)}
})()
module.exports={base,arrugar,indice,buscar,vertices,firmar,vueltas,comprobar,hijos}
