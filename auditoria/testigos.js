const {motor,azar,FAMILIAS,SALIDAS}=require('./nuevas.js'),{quebrada}=require('./nuevas21.js'),{buscar}=require('./laga25.js')
const F=[FAMILIAS.suave[0],FAMILIAS.puntas[0],FAMILIAS.entrante[0],quebrada]
let worst=0
for(let k=0;k<4000;k++){
 const seed=20330001+k,P=F[Math.floor(k/1000)](azar(seed)).P
 for(let i of SALIDAS){
 const r=buscar(P,motor.seed(i))
 if(!r.ok)continue
 const [A,B,C,D]=r.puntos,d=(p,q)=>Math.hypot(...p.map((x,j)=>x-q[j])),l=d(A,B)
 let e=Math.max(Math.abs(d(A,C)/l-Math.SQRT2),Math.abs(d(B,D)/l-Math.SQRT2),...[d(B,C),d(C,D),d(D,A)].map(x=>Math.abs(x/l-1)))
 if(!(e<1e-7&&l>.05*r.R))throw Error("fallo")
 worst=Math.max(worst,e)
 console.log(JSON.stringify([k,i,r.puntos,e]));break
 }
}
console.error('máximo defecto de longitudes respecto al lado',worst)
