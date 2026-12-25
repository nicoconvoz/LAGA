'use strict'
// Prueba de LAGA 2.2: rescata los cinco fallos conocidos de 2.1 y, donde 2.1 acierta, da exactamente lo mismo.
const assert=require('node:assert'),{azar,FAMILIAS,SALIDAS,motor}=require('./nuevas.js'),{quebrada}=require('./nuevas21.js')
const v1=require('./laga21.js'),v2=require('./laga22.js'),F={suave:[FAMILIAS.suave[0],0],puntas:[FAMILIAS.puntas[0],100],entrante:[FAMILIAS.entrante[0],200],quebrada:[quebrada,300]}
const P=(f,c)=>F[f][0](azar(20270001+F[f][1]+c)).P
for(const [f,c,i] of [['puntas',43,4],['entrante',52,12],['quebrada',13,8],['quebrada',13,12],['quebrada',89,12]]){
 assert(!v1.buscar(P(f,c),motor.seed(i)).ok);const r=v2.buscar(P(f,c),motor.seed(i));assert(r.ok,[f,c,i]);assert(r.paradas>64);console.log('rescatado',f,c,i,'con',r.paradas,'paradas')
}
let n=0;for(const f in F)for(let c=0;c<5;c++)for(const i of SALIDAS){const a=v1.buscar(P(f,c),motor.seed(i)),b=v2.buscar(P(f,c),motor.seed(i));if(a.ok){assert.deepStrictEqual(b.z,a.z);assert.strictEqual(b.paradas,64);n++}}
console.log('iguales a 2.1:',n)
