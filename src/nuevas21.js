'use strict'
// LAGA 2.1 frente a LAGA 2.0 en curvas que ninguno de los dos vio. Pronósticos en PRONOSTICOS.md.
// Uso: node src/nuevas21.js [carpeta de salida]
const fs=require('node:fs'),path=require('node:path'),{Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {motor,azar,poner,FAMILIAS,SALIDAS,signo}=require('./nuevas.js'),{buscar}=require('./laga21.js'),T=2*Math.PI
// Polígono simple cualquiera: 12 puntos al azar unidos en cualquier orden, y se deshacen los cruces de a uno.
function quebrada(R){
 const v=Array.from({length:12},()=>[2*R()-1,2*R()-1]),n=v.length,o=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
 for(let sigue=true;sigue;){
  sigue=false
  for(let i=0;i<n-1&&!sigue;i++)for(let j=i+2;j<n&&!sigue;j++){
   if(i===0&&j===n-1)continue
   const a=v[i],b=v[i+1],c=v[j],d=v[(j+1)%n]
   if(o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0){v.splice(i+1,j-i,...v.slice(i+1,j+1).reverse());sigue=true}
  }
 }
 return {P:t=>{t=((t%T)+T)%T*n/T;const i=Math.min(n-1,Math.floor(t)),f=t-i,a=v[i],b=v[(i+1)%n];return [a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])]}}
}
const F={suave:FAMILIAS.suave[0],puntas:FAMILIAS.puntas[0],entrante:FAMILIAS.entrante[0],quebrada},N=100,BASE=20270001,tareas=[]
for(const f of Object.keys(F))for(let c=0;c<N;c++)tareas.push([f,c,BASE+tareas.length])
function hacer([f,c,s]){
 const cu=F[f](azar(s)),filas=[],anota=(m,i,ok,j,lado)=>filas.push([f,c,m,i,+ok,j,lado])
 for(const i of SALIDAS){
  if(cu.inv){poner(cu);const r=motor.trial(i,2);anota('2.0',i,r.ok,r.j,r.ok?r.z[2]*Math.SQRT2:'')}
  for(const [m,e,v] of [['2.1',1,2],['2.1 sin giro',1,0],['2.1 x10',10,2],['2.1 x0.1',.1,2]]){
   const r=buscar(t=>cu.P(t).map(x=>x*e),motor.seed(i),v);anota(m,i,r.ok,r.j,r.ok?r.z[2]*Math.SQRT2/r.R:'')
   if(r.ok){                                         // comprobación aparte: cuatro lados y dos diagonales, sin usar el método
    const d=(a,b)=>Math.hypot(r.puntos[a][0]-r.puntos[b][0],r.puntos[a][1]-r.puntos[b][1]),L=[d(0,1),d(1,2),d(2,3),d(3,0)],l=L[0]
    if(!(l>.05*r.R)||L.some(x=>Math.abs(x-l)>1e-7*l)||[d(0,2),d(1,3)].some(x=>Math.abs(x-l*Math.SQRT2)>1e-7*l))throw Error('no es un cuadrado: '+[f,c,i])
   }
  }
 }
 return filas
}
module.exports={quebrada}
if(!isMainThread&&workerData==='nuevas21')parentPort.on('message',k=>parentPort.postMessage([k,hacer(tareas[k])]))
else if(require.main===module)(async()=>{
 const out=path.resolve(process.argv[2]||'reproduccion'),filas=[];fs.mkdirSync(out,{recursive:true});let sigue=0
 await Promise.all(Array.from({length:require('node:os').availableParallelism()},()=>new Promise((bien,mal)=>{
  const w=new Worker(__filename,{workerData:'nuevas21'}),dar=()=>{if(sigue<tareas.length)w.postMessage(sigue++);else{w.terminate();bien()}}
  w.on('message',([k,r])=>{filas[k]=r;dar()});w.on('error',mal);dar()
 })))
 fs.writeFileSync(path.join(out,'nuevas21.csv'),['familia,curva,metodo,indice,exito,muestra,lado_relativo',...filas.flat().map(r=>r.join(','))].join('\n')+'\n')
 for(const f of Object.keys(F)){
  const C={};for(const [g,c,m,,ok] of filas.flat())if(g===f)(C[m]??=Array(N).fill(0))[c]+=ok
  console.log(f.padEnd(9),Object.entries(C).map(([m,v])=>`${m}: ${v.reduce((x,y)=>x+y)}/${6*N}`).join(' · '),'· curvas sin ningún cuadrado con 2.1:',C['2.1'].filter(v=>!v).length)
  for(const b of ['2.0','2.1 sin giro'])if(C[b]){let g=0,q=0;C['2.1'].forEach((v,i)=>{g+=v>C[b][i];q+=v<C[b][i]});console.log(`          2.1 contra ${b}: mejor en ${g} curvas, peor en ${q}, p = ${signo(g,q).toExponential(1)}`)}
 }
})()
