'use strict'
// Pruebas del verificador con intervalos. Uso: node src/probar_intervalos.js [archivo de recetas]
const assert=require('node:assert'),fs=require('node:fs'),path=require('node:path'),Q=require('./intervalos.js'),A=require('./arrugas.js'),{azar}=require('./nuevas.js'),R=azar(99)
// Todo número de la máquina es un entero por una potencia de dos: se lo compara sin redondeo.
const E=1100,bi=x=>{const b=Buffer.alloc(8);b.writeDoubleBE(x);const n=b.readBigUInt64BE(),e=Number(n>>52n&2047n),m=n&(1n<<52n)-1n,v=e?(m|1n<<52n)<<BigInt(e-1075+E):m<<BigInt(E-1074);return n>>63n?-v:v},K=1n<<BigInt(E)
let ops=0;for(let i=0;i<20000;i++){
 const x=(R()-.5)*2**Math.floor(40*R()-20),y=(R()-.5)*2**Math.floor(40*R()-20),X=bi(x),Y=bi(y),I=Q.I,dentro=([a,b],v,d=1n)=>{const s=d<0n?-1n:1n;assert(bi(a)*d*s<=v*s&&v*s<=bi(b)*d*s);ops++}
 dentro(Q.mas(I(x),I(y)),X+Y);dentro(Q.menos(I(x),I(y)),X-Y);dentro(Q.por(I(x),I(y)),X*Y,K);dentro(Q.cuad(I(x)),X*X,K)
 const z=Math.abs(x)||1;dentro(Q.inv(I(z)),K*K,bi(z));const [a,b]=Q.raiz(I(z));assert(bi(a)**2n<=bi(z)*K&&bi(z)*K<=bi(b)**2n);ops++
}
// Seno y coseno: 30 cifras truncadas, calculadas aparte con mpmath, en enteros por 10^-30.
const D=10n**30n;for(const [g,s,c] of [[20,342020143325668733044099614682n,939692620785908384054109277324n],[40,642787609686539326322643409907n,766044443118978035202392650555n],[58,848048096156425970386176178690n,529919264233204954046781151816n]]){
 const t=Q.trig(Q.por(Q.por([3.141592653589793,3.1415926535897936],[g,g]),Q.inv([180,180])));[[t[0],s],[t[1],c]].forEach(([[a,b],v])=>{assert(bi(a)*D<=(v+1n)*K&&v*K<=bi(b)*D);assert(b-a<1e-14)})
}
const L=fs.readFileSync(process.argv[2]||path.join(__dirname,'../datos/cajas.jsonl'),'utf8').trim().split('\n').map(x=>JSON.parse(x)),una=[20,40,58].map(g=>L.find(r=>r.angulo===g))
let si=0,no=0,puntos=0,ancho=0
for(const r of una){
 const C=Q.preparar(Q.construir(r)),v=C.v.map((p,i)=>[C.X[i],C.Y[i]]),n=C.n,alfa=r.angulo*Math.PI/180,cerca=A.indice(v),f=A.firmar(v,cerca);for(const p of C.v)ancho=Math.max(ancho,p[0][1]-p[0][0],p[1][1]-p[1][0])
 // contra la poligonal recorrida tramo por tramo
 for(let k=0;k<150;k++){const x=2*R()-1,y=2*R()-1,d=f(x,y),m=Q.lejos(C,x,y),s=Q.lado(C,x,y);assert(m<=Math.abs(d)&&m>Math.abs(d)*(1-1e-8)-1e-11);if(s!==null)assert.strictEqual(s,Math.sign(d));puntos++}
 // cajas al azar: sólo puede aprobar las que tienen giro
 const tol=C.l*(1+Math.tan(alfa/2)/2)
 for(let k=0;k<400;k++){
  const w=16*2**Math.floor(6*R()),a=k%4?Math.floor(n*R()):(r.caja[0]+r.caja[1]>>1)+Math.floor((R()-.5)*w),c=k%4?a+Math.floor(n*(.25+.5*R())):(r.caja[2]+r.caja[3]>>1)+Math.floor((R()-.5)*w),q=[a-w,a+w,c-w,c+w],z=Q.verificar({...r,caja:q})
  const g=A.vueltas(v,f,...q,1e-13,C.l);if(z.ok){assert.strictEqual(z.vueltas,g);si++}else no++
  if(!z.ok&&A.vueltas(v,f,...q,2*tol,C.l))assert(z.vueltas===undefined||z.piso<=0,'rechazó una caja con giro y margen')
 }
}
assert(si>0&&no>0);console.log('operaciones exactas',ops,'· distancias y signos',puntos,'· cajas aprobadas',si,'rechazadas',no,'· ancho máximo de un vértice',ancho.toExponential(1))
