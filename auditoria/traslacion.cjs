// Desde la raíz de LAGA: node auditoria/traslacion.cjs [src/laga25.js]
const {spawnSync}=require('node:child_process'),path=require('node:path')
const file=path.resolve(process.argv[2]||'src/laga25.js')
for(const a of [0,20000]){
const prog='const C=require('+JSON.stringify(file)+').curva(t=>['+a+'+Math.cos(t),Math.sin(t)]); console.log(C.intervalos);const r=C.medir('+(a+1)+',0);console.log(r);if(!(Math.abs(r.e)<1e-9))process.exitCode=1'
const out=spawnSync(process.execPath,['-e',prog],{timeout:2500,encoding:'utf8'})
console.log('Centro X',a,out.stdout.trim(),out.error?.code||out.status,out.stderr)
if(out.status!==0)process.exitCode=1
}
