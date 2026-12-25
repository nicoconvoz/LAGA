'use strict'
// Pruebas del banco de arrugas: signo de la distancia, cajas con y sin cuadrado, y curvas sin cruces.
const assert=require('node:assert'),{azar}=require('./nuevas.js'),{base,arrugar,indice,firmar,vueltas}=require('./arrugas.js'),PI=Math.PI
const R=azar(424242);let pruebas=0,giros=0
for(const g of [20,40,58])for(let c=0;c<64;c++){            // cuatro curvas a fondo y sesenta sólo por cruces
 const alfa=g*PI/180;let v=base(R,alfa);for(let n=0;n<(c<4?3:2);n++)v=arrugar(v,alfa,R)
 const n=v.length,cerca=indice(v),f=firmar(v,cerca)
 for(let k=0;k<(c<4?2000:0);k++){                            // contra la cuenta directa: rayo horizontal y mínimo sobre todos los tramos
  const x=2.4*R()-1.2,y=2.4*R()-1.2;let dentro=false,m=Infinity
  for(let i=0;i<n;i++){const a=v[i],b=v[(i+1)%n],u=b[0]-a[0],w=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*w)/(u*u+w*w)));m=Math.min(m,Math.hypot(a[0]+t*u-x,a[1]+t*w-y));if((a[1]>y)!==(b[1]>y)&&x<a[0]+u*(y-a[1])/w)dentro=!dentro}
  assert(Math.abs(f(x,y)-(dentro?-m:m))<1e-12);pruebas++
 }
 if(c<4)for(let k=0;k<150;k++){                      // saltar da lo mismo que ir tramo por tramo
  let l=0;for(let i=0;i<n;i++)l=Math.max(l,Math.hypot(v[(i+1)%n][0]-v[i][0],v[(i+1)%n][1]-v[i][1]))
  const a=Math.floor(n*R()),b=a+Math.floor(n*(.2+.6*R())),w=8*2**Math.floor(5*R()),x=[v,f,a-w,a+w,b-w,b+w,1.3*l],y=vueltas(...x,Infinity)
  if(y)giros++;if(y)assert.strictEqual(vueltas(...x,l),y)
 }
 const o=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
 for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(i===0&&j===n-1)continue;const a=v[i],b=v[i+1],p=v[j],q=v[(j+1)%n];assert(!(o(a,b,p)*o(a,b,q)<0&&o(p,q,a)*o(p,q,b)<0),'cruce')}
}
// Un rectángulo de 2 por 1 no tiene cuadrados inscriptos con dos vértices opuestos en estos arcos; el cuadrado, uno.
const lado=(a,b)=>Array.from({length:200},(_,i)=>[a[0]+(b[0]-a[0])*i/200,a[1]+(b[1]-a[1])*i/200])
const poli=p=>p.flatMap((a,i)=>lado(a,p[(i+1)%p.length]))
const q=poli([[1,.1],[-.1,.6],[-1,-.2],[.2,-1]]),fq=firmar(q,indice(q)),r=poli([[1,.5],[-1,.5],[-1,-.5],[1,-.5]]),fr=firmar(r,indice(r))
let con=0;for(let a=0;a<800;a+=40)for(let b=a+240;b<a+560;b+=40)con+=vueltas(q,fq,a,a+40,b,b+40,.008,.0112)!==0
assert(con>0);assert.strictEqual(vueltas(r,fr,220,380,620,780,.008,.0112),0)
console.log('distancias',pruebas,'· saltos comparados en cajas con giro',giros,'· sin cruces · cajas con cuadrado',con,'· caja vacía 0')
