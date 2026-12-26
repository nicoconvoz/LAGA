'use strict'
// Prueba de la medida de LAGA 2.5 contra el polígono exacto de 400 curvas con puntas, con sus vértices verdaderos.
const assert=require('node:assert'),N=require('./nuevas.js'),V=require('./laga25.js'),V4=require('./laga24.js'),T=2*Math.PI,h=Math.hypot,mod=t=>((t%T)+T)%T
function vertices(R){                                 // el mismo sorteo que puntas() en nuevas.js
 for(;;){const n=5+Math.floor(8*R()),a=Array.from({length:n},()=>T*R()).sort((x,y)=>x-y),q=a.map(()=>.5+R());if(a.some((x,i)=>mod((a[i+1]??a[0]+T)-x)>.9*Math.PI))continue;return a.map((x,i)=>[q[i]*Math.cos(x),q[i]*Math.sin(x)])}
}
let total=0,peor=0,peor4=0;const errores=[]
for(let s=700000;s<700400;s++){
 const v=vertices(N.azar(s)),P=N.FAMILIAS.puntas[0](N.azar(s)).P,C=V.curva(P),C4=V4.curva(P),q=N.azar(s+1),n=v.length;let e=0
 for(let k=0;k<300;k++){
  let x=2.4*q()-1.2,y=2.4*q()-1.2;if(k%2){const w=v[k%n];x=w[0]+.1*(q()-.5);y=w[1]+.1*(q()-.5)}       // la mitad, cerca de una punta
  let d=9,dentro=false;for(let i=0;i<n;i++){const a=v[i],b=v[(i+1)%n],u=b[0]-a[0],w=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*w)/(u*u+w*w)));d=Math.min(d,h(a[0]+t*u-x,a[1]+t*w-y));if((a[1]>y)!==(b[1]>y)&&x<a[0]+u*(y-a[1])/w)dentro=!dentro}
  const z=C.medir(x,y).e,b=P(C4.cercano(x,y));e=Math.max(e,Math.abs(Math.abs(z)-d));peor4=Math.max(peor4,h(b[0]-x,b[1]-y)-d);if(d>1e-9)assert.strictEqual(z<0,dentro);total++
 }
 errores.push(e);peor=Math.max(peor,e)
}
errores.sort((a,b)=>a-b);assert(peor<1e-3);console.log('mediciones',total,'· signos mal 0 · peor error',peor.toExponential(1),'(en 2.4:',peor4.toExponential(1)+') · mediana',errores[200].toExponential(1))
// Una curva lejos del origen: la búsqueda completa tiene que terminar y hallar su cuadrado. Va en otro proceso, con límite de tiempo.
const {spawnSync}=require('node:child_process')
for(const lejos of [20000,1e6]){
 const p=`const N=require('./nuevas.js'),V=require('./laga25.js');for(const [f,s] of [['suave',1],['puntas',2],['puntas',5],['entrante',3]]){const P=N.FAMILIAS[f][0](N.azar(20330001+s)).P;if(!V.buscar(t=>{const [a,b]=P(t);return [a+${lejos},b-${lejos/2}]},N.motor.seed(8)).ok)process.exit(1)}`
 const r=spawnSync(process.execPath,['-e',p],{cwd:__dirname,timeout:20000,encoding:'utf8'});assert(!r.error,'no termina a '+lejos);assert.strictEqual(r.status,0,r.stderr)
}
console.log('curvas a 20.000 y 1.000.000 del origen: terminan y hallan cuadrado')
