'use strict'
// Cuántas de las 300 curvas quedan cubiertas por el teorema 1.2 de Chambers (2022): entrar en un anillo con R/r <= 1 + raíz de 2.
const N=require('./nuevas.js'),A=require('./arrugas.js'),h=Math.hypot
// rombos que encierran todas las arrugas: la cuenta vale para cualquier manera de seguir arrugando
let s=20290001;for(const g of [20,40,58]){let ok=0;const rs=[];for(let c=0;c<100;c++){const al=g*Math.PI/180,v=A.base(N.azar(s++),al),m=v.length,H=Math.tan(al/2)/2,e=[],p=[]
 v.forEach((a,i)=>{const b=v[(i+1)%m],x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,u=(b[0]-a[0])*H,w=(b[1]-a[1])*H,q=[x+w,y-u],r=[x-w,y+u];p.push(a,q,r);e.push([a,q],[q,b],[b,r],[r,a])})
 const dentro=(x,y)=>{let d=false;for(let i=0;i<m;i++){const a=v[i],b=v[(i+1)%m];if((a[1]>y)!==(b[1]>y)&&x<a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))d=!d}return d}
 const f=(x,y)=>{if(!dentro(x,y))return 99;let R=0,r=9;for(const q of p)R=Math.max(R,h(q[0]-x,q[1]-y));for(const [a,b] of e){const u=b[0]-a[0],w=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*w)/(u*u+w*w)));r=Math.min(r,h(a[0]+t*u-x,a[1]+t*w-y))}return R/r}
 let b=[99,0,0];for(let i=0;i<=80;i++)for(let j=0;j<=80;j++){const x=-1.1+2.2*i/80,y=-1.1+2.2*j/80,z=f(x,y);if(z<b[0])b=[z,x,y]}
 for(let d=.02;d>1e-4;d/=2)for(let k=0;k<8;k++)for(const [i,j] of [[d,0],[-d,0],[0,d],[0,-d],[d,d],[-d,-d],[d,-d],[-d,d]]){const z=f(b[1]+i,b[2]+j);if(z<b[0])b=[z,b[1]+i,b[2]+j]}
 if(b[0]<=1+Math.SQRT2)ok++;rs.push(b[0])}
 rs.sort((a,b)=>a-b);console.log(g,'entran en el anillo',ok,'/100 · cociente mediana',rs[50].toFixed(2),'mínimo',rs[0].toFixed(2))}
