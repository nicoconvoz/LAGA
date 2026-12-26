'use strict'
// Intento de romper la garantía: se comprueba una curva en el nivel 4 y se la sigue arrugando de tres maneras distintas.
// Adentro de la misma caja tiene que seguir habiendo un cuadrado, con el lado prometido o más. Se lo busca partiendo la caja
// y siguiendo la parte que conserva el giro, sin usar la búsqueda de cuadrados.
const {azar}=require('./nuevas.js'),A=require('./arrugas.js'),{hypot,PI,cos,sin}=Math
let bien=0,mal=0,holgura=Infinity,sin_caja=0,peor=0
function achicar(v,f,q,l){                           // parte el lado más largo; el corte se corre si pasa justo por un cuadrado
 let g=A.vueltas(v,f,...q,1e-13,l);if(!g)return null
 while(Math.max(q[1]-q[0],q[3]-q[2])>1){
  const i=q[1]-q[0]>=q[3]-q[2]?0:2,a=q[i],b=q[i+1],m=(a+b)>>1;let r=null
  for(let d=0;!r&&d<Math.min(40,b-a);d++){
   const c=m+(d%2?1:-1)*((d+1)>>1);if(c<=a||c>=b)continue
   for(const [x,y] of [[a,c],[c,b]]){const p=q.slice();p[i]=x;p[i+1]=y;if(A.vueltas(v,f,...p,1e-13,l)){r=p;break}}
  }
  if(!r)return q;q=r
 }
 return q
}
for(const g of [20,40,58])for(let c=0;c<15;c++){
 const R=azar(20300001+100*g+c),alfa=g*PI/180;let v=A.base(R,alfa);for(let n=0;n<4;n++)v=A.arrugar(v,alfa,R)
 const cerca=A.indice(v),H=new Map(),lado=z=>Math.SQRT2*hypot(z.q[2],z.q[3])
 for(let i=0;i<600;i++){const r=.05+.95*R(),a=2*PI*R(),z=A.buscar(v,cerca,[R()-.5,R()-.5,r*cos(a),r*sin(a)],1);if(z)H.set([...z.k].sort((x,y)=>x-y).join(),z)}
 const L=[...H.values()].sort((a,b)=>lado(b)-lado(a)),[piso,,caja]=A.comprobar(v,L,cerca,alfa);if(!caja){sin_caja++;continue}
 for(let k=0;k<3;k++){
  let w=v;for(let n=0;n<2;n++)w=A.arrugar(w,alfa,R)
  const n=w.length,f=A.firmar(w,A.indice(w));let l=0;for(let i=0;i<n;i++)l=Math.max(l,hypot(w[(i+1)%n][0]-w[i][0],w[(i+1)%n][1]-w[i][1]))
  const q=achicar(w,f,caja.map(i=>16*i),l);if(!q){mal++;continue}
  const p=w[((q[0]%n)+n)%n],s=w[((q[2]%n)+n)%n],x=(p[0]+s[0])/2,y=(p[1]+s[1])/2,u=(p[0]-s[0])/2,z=(p[1]-s[1])/2
  const e=Math.max(Math.abs(f(x-z,y+u)),Math.abs(f(x+z,y-u))),m=Math.SQRT2*hypot(u,z)
  if(e<4*l&&m+2*l>=piso)bien++;else{mal++;console.log('revisar',g,c,k,q,e/l,m,piso)}
  peor=Math.max(peor,e/l);holgura=Math.min(holgura,m-piso)
 }
}
console.log('continuaciones con el cuadrado prometido',bien,'· sin él',mal,'· curvas sin caja en el nivel 4',sin_caja,'· holgura mínima',holgura.toFixed(4),'· mayor error final, en tramos',peor.toFixed(2))
process.exitCode=mal?1:0
