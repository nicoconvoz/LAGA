'use strict'
// LAGA 2.4: el barrido de 2.2 sin cambios, con el punto más cercano corregido. En puntas finas, el de 2.1 podía quedarse del lado
// equivocado y dar por lejana una esquina que ya tocaba la curva.
const base=require('./laga22.js'),{MUESTRAS}=require('./laga21.js'),T=2*Math.PI
function curva(P){
 const X=new Float64Array(MUESTRAS),Y=new Float64Array(MUESTRAS)
 for(let i=0;i<MUESTRAS;i++)[X[i],Y[i]]=P(i*T/MUESTRAS)
 // El parámetro del punto más cercano. Donde la curva avanza rápido, la muestra más cercana puede estar del lado equivocado de
 // una punta. Por eso se eligen los tres intervalos cuya cuerda pasa más cerca y se afina dentro de cada uno.
 function cercano(x,y){
  let k0=0,k1=0,k2=0,m0=Infinity,m1=Infinity,m2=Infinity
  for(let i=0;i<MUESTRAS;i++){
   const j=i+1<MUESTRAS?i+1:0,u=X[j]-X[i],w=Y[j]-Y[i],p=X[i]-x,q=Y[i]-y;let t=-(p*u+q*w)/(u*u+w*w);t=t>0?t<1?t:1:0
   const a=p+t*u,b=q+t*w,d=a*a+b*b
   if(d<m0){m2=m1;k2=k1;m1=m0;k1=k0;m0=d;k0=i}else if(d<m1){m2=m1;k2=k1;m1=d;k1=i}else if(d<m2){m2=d;k2=i}
  }
  const f=t=>{const [a,b]=P(t);return (a-x)**2+(b-y)**2},g=(Math.sqrt(5)-1)/2;let s=0,z=Infinity
  for(const k of [k0,k1,k2]){
   let a=k*T/MUESTRAS,b=(k+1)*T/MUESTRAS,c=b-g*(b-a),d=a+g*(b-a),u=f(c),v=f(d)
   for(let n=0;n<8;n++)if(u<v){b=d;d=c;v=u;c=b-g*(b-a);u=f(c)}else{a=c;c=d;u=v;d=a+g*(b-a);v=f(d)}
   let r=(a+b)/2,e=f(r)
   for(let n=0;n<5;n++){                              // Newton, sólo si acerca
    const h=1e-6,[i,j]=P(r),[o,q]=P(r+h),[l,w]=P(r-h),p=(o-l)/(2*h),y1=(q-w)/(2*h),r1=r-((i-x)*p+(j-y)*y1)/(p*p+y1*y1),e1=f(r1)
    if(!(e1<e))break
    r=r1;e=e1
   }
   if(e<z){z=e;s=r}
  }
  return s
 }
 return {P,X,Y,cercano}
}
const buscar=(P,parametros,vueltas=2,tope=1024)=>base.buscar(P,parametros,vueltas,tope,curva)
module.exports={buscar,curva}
