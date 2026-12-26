'use strict'
// LAGA 2.1: el mismo barrido de LAGA 2.0 (64 muestras, dos vueltas, ajuste local de 32 pasos), con dos cambios.
//  1. Todo largo se mide en R, la distancia del centro inicial al punto más lejano de la curva. Un cuadrado con ese
//     centro y radio mayor que R no la toca, así que el barrido empieza en R. Los demás umbrales conservan la
//     proporción que tenían con el radio inicial de 2.0.
//  2. Cada vértice se compara con el punto más cercano de la curva. No hace falta conocer una inversa.
// La curva es sólo una función P(t) de período 2π.
const {cos,sin,hypot,PI,atan2,max}=Math,T=2*PI,CUARTO=PI/2
const PISO=.20/1.65,CERCA=.85/1.65,MINIMO=.12/1.65,MUESTRAS=720      // 720: un punto cada medio grado
function curva(P){
 const X=new Float64Array(MUESTRAS),Y=new Float64Array(MUESTRAS)
 for(let i=0;i<MUESTRAS;i++)[X[i],Y[i]]=P(i*T/MUESTRAS)
 // el parámetro del punto más cercano: la mejor muestra, y sección áurea entre sus dos vecinas
 function cercano(x,y){
  let k=0,m=Infinity;for(let i=0;i<MUESTRAS;i++){const a=X[i]-x,b=Y[i]-y,d=a*a+b*b;if(d<m){m=d;k=i}}
  const f=t=>{const [a,b]=P(t);return (a-x)**2+(b-y)**2},g=(Math.sqrt(5)-1)/2
  let a=(k-1)*T/MUESTRAS,b=(k+1)*T/MUESTRAS,c=b-g*(b-a),d=a+g*(b-a),u=f(c),v=f(d)
  for(let n=0;n<8;n++)if(u<v){b=d;d=c;v=u;c=b-g*(b-a);u=f(c)}else{a=c;c=d;u=v;d=a+g*(b-a);v=f(d)}
  // la sección áurea no pasa de la raíz de la precisión de la máquina: unos pasos de Newton la rematan, si acercan
  let s=(a+b)/2,z=f(s)
  for(let n=0;n<5;n++){
   const h=1e-6,[i,j]=P(s),[o,q]=P(s+h),[r,w]=P(s-h),e=(o-r)/(2*h),l=(q-w)/(2*h),y1=s-((i-x)*e+(j-y)*l)/(e*e+l*l),z1=f(y1)
   if(!(z1<z))break
   s=y1;z=z1
  }
  return s
 }
 return {P,X,Y,cercano}
}
const vertices=([x,y,r,a])=>[0,1,2,3].map(i=>[x+r*cos(a+i*CUARTO),y+r*sin(a+i*CUARTO)])
// Distancia con signo de cada vértice a la recta tangente en su punto más cercano: cuatro ecuaciones para cuatro
// incógnitas. Sobre el borde vale cero; en una punta se usa la distancia.
function contacto(C,q){
 if(C.contacto)return C.contacto(q)                  // una curva puede traer su propia medida (LAGA 2.5)
 const t=[],e=[],h=1e-6
 for(const [x,y] of vertices(q)){
  const s=C.cercano(x,y),[a,b]=C.P(s),[u,v]=C.P(s+h),[c,d]=C.P(s-h),tx=u-c,ty=v-d,l=hypot(tx,ty)||1,dx=x-a,dy=y-b,n=(dx*ty-dy*tx)/l,m=hypot(dx,dy)
  t.push(s);e.push(n<0?-m:m)
 }
 return {t,e,err:hypot(...e)}
}
function ajustar(C,q,R){
 let mu=1e-4,z=contacto(C,q)
 for(let k=0;k<32&&z.err>1e-11*R&&mu<1e3;k++){                // con mu = 1000 el paso ya es la milésima del gradiente: está quieto
  const h=1e-6,esc=[R,R,R,1],D=esc.map((s,i)=>{const p=q.slice();p[i]+=h*s;return contacto(C,p).e.map((v,j)=>(v-z.e[j])/h/R)}),e=z.e.map(v=>v/R)
  const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),M=D.map((a,i)=>[...D.map((b,j)=>dot(a,b)+(i===j?mu:0)),-dot(a,e)])
  for(let i=0;i<4;i++){
   let p=i;for(let j=i+1;j<4;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;
   ;[M[i],M[p]]=[M[p],M[i]];const a=M[i][i];M[i]=M[i].map(v=>v/a)
   for(let j=0;j<4;j++)if(j!==i){const b=M[j][i];M[j]=M[j].map((v,k)=>v-b*M[i][k])}
  }
  const p=q.map((v,i)=>v+M[i][4]*esc[i]),n=p[2]>MINIMO*R?contacto(C,p):null
  if(n&&n.err<z.err){q=p;z=n;mu=max(1e-9,mu/3)}else mu*=10
 }
 return {q,...z}
}
// Defecto de armonía ℰ/Q de LAGA, medido en los cuatro puntos de la curva.
function defecto(p){
 const [[a,b],[c,e],[f,g],[h,i]]=p;let q=0;for(let k=0;k<4;k++){const u=p[k],v=p[(k+1)%4];q+=(u[0]-v[0])**2+(u[1]-v[1])**2}
 return hypot(a+f-c-h,b+g-e-i,c-h+b-g,e-i-a+f)**2/q
}
function buscar(P,parametros,vueltas=2){
 const C=curva(P),p=parametros.map(P),x=p.reduce((s,v)=>s+v[0],0)/4,y=p.reduce((s,v)=>s+v[1],0)/4
 const [a,b,c,d]=p,giro=atan2((a[1]-b[0]-c[1]+d[0])/4,(a[0]+b[1]-c[0]-d[1])/4);let R=0
 for(let i=0;i<MUESTRAS;i++)R=max(R,hypot(C.X[i]-x,C.Y[i]-y))
 for(let j=1;j<=64;j++){
  const t=j/64,q=[x,y,R*(1-(1-PISO)*t),giro+vueltas*T*t];if(contacto(C,q).err>CERCA*R)continue
  const z=ajustar(C,q,R),pts=z.t.map(P);if(z.err<1e-10*R&&defecto(pts)<=1e-16)return {ok:true,j,z:z.q,puntos:pts,R}
 }
 return {ok:false,j:64,R}
}
module.exports={buscar,curva,defecto,contacto,ajustar,PISO,CERCA,MINIMO,MUESTRAS}
