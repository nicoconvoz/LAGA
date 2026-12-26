'use strict'
// Las curvas de la tercera ronda en las que 2.2 no halló ningún cuadrado, según datos/nuevas22.csv, y la que dejó afuera 2.4 en la
// sexta, con LAGA 2.5: el mismo giro que se contrae y las mismas seis salidas. Uso: node src/rescate.js
const fs=require('node:fs'),path=require('node:path'),{azar,FAMILIAS,SALIDAS,motor}=require('./nuevas.js'),{quebrada}=require('./nuevas21.js'),{buscar}=require('./laga25.js')
const ORDEN=['suave','puntas','entrante','quebrada'],H={suave:FAMILIAS.suave[0],puntas:FAMILIAS.puntas[0],entrante:FAMILIAS.entrante[0],quebrada},T=2*Math.PI
const ok=new Map();for(const [v,base] of [['22',20280001],['24',20320001]])for(const l of fs.readFileSync(path.join(__dirname,`../datos/nuevas${v}.csv`),'utf8').trim().split('\n').slice(1)){const [f,c,e,,x]=l.split(',');const k=[f,c,base].join();if(e==='1')ok.set(k,(ok.get(k)||0)+ +x)}
const faltan=[...ok].filter(([,n])=>!n).map(([k])=>k.split(','));let salvadas=0
for(const [f,c,b] of faltan){
 const P=H[f](azar(+b+1000*ORDEN.indexOf(f)+ +c)).P;let n=0
 for(const i of SALIDAS){
  const r=buscar(P,motor.seed(i));if(!r.ok)continue
  const p=r.puntos,d=(a,b)=>Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1]),l=d(0,1)                 // cuatro lados y dos diagonales
  if(!(l>.05*r.R)||[d(1,2),d(2,3),d(3,0)].some(x=>Math.abs(x-l)>1e-7*l)||[d(0,2),d(1,3)].some(x=>Math.abs(x-l*Math.SQRT2)>1e-7*l))throw Error('no es un cuadrado')
  n++;console.log(f,c,'salida',i,'·',r.paradas,'paradas · lado',l.toFixed(6),'· vértices',p.map(q=>'('+q.map(x=>x.toFixed(6)).join(', ')+')').join(' '))
 }
 if(n)salvadas++
}
console.log('curvas',ok.size,'· con cuadrado según 2.2 y 2.4',ok.size-faltan.length,'· salvadas con 2.5',salvadas,'· sin cuadrado',faltan.length-salvadas)
