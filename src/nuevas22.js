'use strict'
// LAGA 2.2, o 2.4 si se pide, en mil curvas nuevas por familia. Pronósticos en PRONOSTICOS.md.
// Uso: node src/nuevas22.js [carpeta] [22 o 24]
// Con 64 paradas 2.2 es exactamente 2.1 (src/probar22.js), así que una sola corrida mide a las dos.
const fs=require('node:fs'),path=require('node:path'),{Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
const {motor,azar,FAMILIAS,SALIDAS}=require('./nuevas.js'),{quebrada}=require('./nuevas21.js'),V=isMainThread?(process.argv[3]||'22'):workerData.version||'22',{buscar}=require(V==='24'?'./laga24.js':'./laga22.js')
const F={suave:FAMILIAS.suave[0],puntas:FAMILIAS.puntas[0],entrante:FAMILIAS.entrante[0],quebrada},N=1000,ESCALADAS=100,BASE=V==='24'?20320001:20280001,tareas=[]
for(const f of Object.keys(F))for(let c=0;c<N;c++)tareas.push([f,c,BASE+tareas.length])
function hacer([f,c,s]){
 const P=F[f](azar(s)).P,filas=[]
 for(const i of SALIDAS)for(const e of c<ESCALADAS?[1,10,.1]:[1]){
  const r=buscar(t=>P(t).map(x=>x*e),motor.seed(i))
  if(r.ok){                                          // comprobación aparte: cuatro lados y dos diagonales
   const d=(a,b)=>Math.hypot(r.puntos[a][0]-r.puntos[b][0],r.puntos[a][1]-r.puntos[b][1]),L=[d(0,1),d(1,2),d(2,3),d(3,0)],l=L[0]
   if(!(l>.05*r.R)||L.some(x=>Math.abs(x-l)>1e-7*l)||[d(0,2),d(1,3)].some(x=>Math.abs(x-l*Math.SQRT2)>1e-7*l))throw Error('no es un cuadrado: '+[f,c,i])
  }
  filas.push([f,c,e,i,+r.ok,r.paradas,r.primeros,r.ajustes,r.ok?r.z[2]*Math.SQRT2/r.R:''])
 }
 return filas
}
if(!isMainThread&&workerData.corrida==='nuevas22')parentPort.on('message',k=>parentPort.postMessage([k,hacer(tareas[k])]))
else if(require.main===module)(async()=>{
 const out=path.resolve(process.argv[2]||'reproduccion'),todo=[];fs.mkdirSync(out,{recursive:true});let sigue=0
 await Promise.all(Array.from({length:require('node:os').availableParallelism()},()=>new Promise((bien,mal)=>{
  const w=new Worker(__filename,{workerData:{corrida:'nuevas22',version:V}}),dar=()=>{if(sigue<tareas.length)w.postMessage(sigue++);else{w.terminate();bien()}}
  w.on('message',([k,r])=>{todo[k]=r;dar()});w.on('error',mal);dar()
 })))
 const filas=todo.flat();fs.writeFileSync(path.join(out,`nuevas${V}.csv`),['familia,curva,escala,indice,exito,paradas,ajustes_64,ajustes,lado_relativo',...filas.map(r=>r.join(','))].join('\n')+'\n')
 let a=0,b=0
 for(const f of Object.keys(F)){
  const r=filas.filter(v=>v[0]===f&&v[2]===1),v21=r.filter(v=>v[4]&&v[5]===64).length,ok=r.filter(v=>v[4]),por={};for(const v of ok)por[v[5]]=(por[v[5]]||0)+1
  for(const v of r){a+=v[6];b+=v[7]}
  console.log(f.padEnd(9),`con 64 paradas: ${v21}/${r.length} · 2.${V[1]}: ${ok.length}/${r.length} · curvas sin ninguno: ${N-new Set(ok.map(v=>v[1])).size} · por paradas ${JSON.stringify(por)}`)
  for(const v of r)if(!v[4])console.log('   falla',f,v[1],'salida',v[3])
 }
 const base=new Map(filas.filter(v=>v[2]===1).map(v=>[v[0]+v[1]+'/'+v[3],v[4]]));let dif=0,tot=0
 for(const v of filas)if(v[2]!==1){tot++;dif+=base.get(v[0]+v[1]+'/'+v[3])!==v[4]}
 console.log(`escala 10 y 0,1: ${dif} diferencias en ${tot} · ajustes respecto de 64 paradas: ${(b/a).toFixed(3)}`)
})()
