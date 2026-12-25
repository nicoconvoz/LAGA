'use strict'
// LAGA frente a curvas que no se usaron para ajustarlo. El motor no se modifica: se carga tal cual y sólo se le
// cambian la curva P y su inversa inv. Diseño y pronósticos en PRONOSTICOS.md, escritos antes de la primera corrida.
// Uso: node src/nuevas.js [carpeta de salida]
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const {cos,sin,hypot,PI,atan2,log,exp,floor}=Math,T=2*PI
const motor=vm.createContext({Math});vm.runInContext(fs.readFileSync(path.join(__dirname,'motor.js'),'utf8'),motor)
function azar(s){return ()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
const mod=t=>((t%T)+T)%T,polar=r=>({P:t=>{const q=r(t);return [q*cos(t),q*sin(t)]},inv:([x,y])=>atan2(y,x)})
function suave(R){                                   // cinco armónicos; se vuelve a sortear si el radio baja de 0,3
 for(;;){
  const h=[2,3,4,5,6].map(k=>[k,.7*(R()-.5)/(k-1)*1.5,T*R()]),r=t=>1+h.reduce((s,[k,a,f])=>s+a*cos(k*t+f),0)
  let m=9;for(let i=0;i<720;i++)m=Math.min(m,r(i*T/720));if(m>=.3)return polar(r)
 }
}
function puntas(R){                                  // polígono de 5 a 12 vértices visto entero desde el origen
 for(;;){
  const n=5+floor(8*R()),a=Array.from({length:n},()=>T*R()).sort((x,y)=>x-y),q=a.map(()=>.5+R())
  if(a.some((x,i)=>mod((a[i+1]??a[0]+T)-x)>.9*PI))continue
  const v=a.map((x,i)=>[q[i]*cos(x),q[i]*sin(x)])
  return polar(t=>{t=mod(t);let i=a.findIndex(x=>x>t);i=(i<0?0:i);const A=v[(i+n-1)%n],B=v[i],c=cos(t),s=sin(t),ex=B[0]-A[0],ey=B[1]-A[1];return (A[0]*ey-A[1]*ex)/(c*ey-s*ex)})
 }
}
function entrante(R){                                // una suave retorcida: el ángulo avanza con el radio, y deja de verse desde el origen
 const {P}=suave(R),k=(R()<.5?-1:1)*(1.5+1.5*R()),g=([x,y],s)=>{const a=s*k*hypot(x,y);return [x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)]}
 return {P:t=>g(P(t),1),inv:p=>{const [x,y]=g(p,-1);return atan2(y,x)}}
}
const FAMILIAS={suave:[suave,200],puntas:[puntas,200],entrante:[entrante,100]},SALIDAS=[0,4,8,12,16,20]
function poner({P,inv},e=1){motor.P=t=>P(t).map(v=>v*e);motor.inv=p=>inv(p.map(v=>v/e))}
// El barrido del motor con las 64 orientaciones al azar en vez de girando. Todo lo demás es igual a trial().
function sorteado(i,R){
 const m=motor,[x,y,r,a]=m.fit(m.seed(i).map(m.P))
 for(let j=1;j<=64;j++){
  const q=[x,y,1.65-1.45*j/64,a+T*R()],e=hypot(...m.res(q));if(e>.85)continue
  const z=m.refine(q).at(-1),err=hypot(...m.res(z)),s=m.E(m.S(z).map(m.inv));if(err<1e-10&&s.z<=1e-16&&z[2]>.12)return {ok:true,j,z}
 }
 return {ok:false,j:64}
}
// Prueba del signo, dos colas, sobre las curvas en que los dos métodos difieren.
function signo(a,b){
 const m=a+b;if(!m)return 1;let l=0,s=0;const k=Math.min(a,b)
 for(let i=0;i<=k;i++){s+=exp(l-m*log(2));l+=log(m-i)-log(i+1)}
 return Math.min(1,2*s)
}
const METODOS={LAGA1:i=>motor.four(i),N0:i=>motor.trial(i,0),N1:i=>motor.trial(i,1),N2:i=>motor.trial(i,2),azar:(i,R)=>sorteado(i,R)},ESCALAS=[.1,.5,1,2,10],BASE=20261225
// Cada curva es una tarea con su propia semilla: el reparto entre procesos no cambia ningún número.
const tareas=[];{let s=BASE;for(const [f,[,n]] of Object.entries(FAMILIAS))for(let c=0;c<n;c++)tareas.push([f,c,s++])}
for(const e of ESCALAS)for(let c=0;c<50;c++)tareas.push(['escala',c,BASE+c,e])
function hacer([f,c,s,e]){
 const fila=(m,i,r)=>[f,c,m,i,e||1,+r.ok,r.j,r.ok&&r.z?r.z[2]*Math.SQRT2:'']
 if(f==='escala'){poner(suave(azar(s)),e);return SALIDAS.map(i=>fila('N2',i,motor.trial(i,2)))}
 poner(FAMILIAS[f][0](azar(s)))
 return Object.entries(METODOS).flatMap(([m,buscar])=>{const R=azar(1e6+s+1);return SALIDAS.map(i=>fila(m,i,buscar(i,R)))})
}
async function correr(){
 const out=path.resolve(process.argv[2]||'reproduccion');fs.mkdirSync(out,{recursive:true})
 const {Worker}=require('node:worker_threads'),n=require('node:os').availableParallelism(),filas=Array(tareas.length);let sigue=0
 await Promise.all(Array.from({length:n},()=>new Promise((bien,mal)=>{
  const w=new Worker(__filename,{workerData:"nuevas"}),dar=()=>{if(sigue<tareas.length)w.postMessage(sigue++);else{w.terminate();bien()}}
  w.on('message',([k,r])=>{filas[k]=r;dar()});w.on('error',mal);dar()
 })))
 fs.writeFileSync(path.join(out,'nuevas.csv'),['familia,curva,metodo,indice,escala,exito,muestra,lado',...filas.flat().map(r=>r.join(','))].join('\n')+'\n')
 for(const f of Object.keys(FAMILIAS)){
  const C={};for(const [g,c,m,,,ok] of filas.flat())if(g===f)(C[m]??=[])[c]=(C[m][c]||0)+ok
  console.log(f.padEnd(9),Object.entries(C).map(([m,v])=>`${m} ${v.reduce((x,y)=>x+y)}/${6*v.length}`).join(' · '))
  for(const [a,b] of [['N2','N0'],['N2','azar'],['N2','LAGA1']]){
   let g=0,q=0;C[a].forEach((v,i)=>{g+=v>C[b][i];q+=v<C[b][i]});console.log(`          ${a} contra ${b}: mejor en ${g} curvas, peor en ${q}, p = ${signo(g,q).toExponential(1)}`)
  }
  console.log(`          curvas sin ningún acierto de N2: ${C.N2.filter(v=>!v).length}`)
 }
 for(const e of ESCALAS)console.log(`escala ${e}: N2 ${filas.flat().filter(r=>r[0]==='escala'&&r[4]===e).reduce((s,r)=>s+r[5],0)}/300`)
}
const hilo=require('node:worker_threads')
if(!hilo.isMainThread&&hilo.workerData==="nuevas")hilo.parentPort.on('message',k=>hilo.parentPort.postMessage([k,hacer(tareas[k])]))
else if(require.main===module)correr()
module.exports={motor,azar,poner,FAMILIAS,SALIDAS,sorteado,signo}
