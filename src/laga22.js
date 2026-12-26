'use strict'
// LAGA 2.2: el barrido de 2.1, y si no aparece nada, el mismo giro con el doble de paradas, hasta 1.024.
// Cada nivel prueba sólo las paradas nuevas, las que caen entre las anteriores. Donde 2.1 acierta, no cambia nada.
const {curva,contacto,ajustar,defecto,PISO,CERCA,MUESTRAS}=require('./laga21.js'),{hypot,atan2,max,PI}=Math,T=2*PI
function buscar(P,parametros,vueltas=2,tope=1024,armar=curva){
 const C=armar(P),p=parametros.map(P),x=p.reduce((s,v)=>s+v[0],0)/4,y=p.reduce((s,v)=>s+v[1],0)/4
 const [a,b,c,d]=p,giro=atan2((a[1]-b[0]-c[1]+d[0])/4,(a[0]+b[1]-c[0]-d[1])/4);let R=0,ajustes=0,primeros=0
 for(let i=0;i<MUESTRAS;i++)R=max(R,hypot(C.X[i]-x,C.Y[i]-y))
 for(let n=64;n<=tope;n*=2){
  for(let j=1;j<=n;j+=n===64?1:2){
   const t=j/n,q=[x,y,R*(1-(1-PISO)*t),giro+vueltas*T*t];if(contacto(C,q).err>CERCA*R)continue
   ajustes++;const z=ajustar(C,q,R),pts=z.t.map(P)
   if(z.err<1e-10*R&&defecto(pts)<=1e-16)return {ok:true,j,paradas:n,ajustes,primeros:n===64?ajustes:primeros,z:z.q,puntos:pts,R}
  }
  if(n===64)primeros=ajustes
 }
 return {ok:false,j:tope,paradas:tope,ajustes,primeros,R}
}
module.exports={buscar}
