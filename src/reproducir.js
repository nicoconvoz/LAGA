const {bank,bidir}=require('./motor'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const out=path.resolve(process.argv[2]||'reproduccion')
fs.mkdirSync(out,{recursive:true})
function save(file,head,rows){fs.writeFileSync(path.join(out,file),[head,...rows.map(r=>r.join(','))].join('\n')+'\n')}
const rows=bank()
assert.equal(rows.length,600)
save('ensayos.csv','curva,metodo,indice,extra_grados,exito,paso_o_mejor_muestra,refinamientos,error_contacto,defecto_armonia,dist_min_curva,Ax,Ay,Bx,By,Cx,Cy,Dx,Dy',rows)
const totals={}
for(const r of rows){
 totals[r[1]]=(totals[r[1]]||0)+r[4]
 if(!r[4])continue
 let [a,b,c,d,e,f,g,h]=r.slice(10)
 const u=Math.hypot(a-e,b-f),v=Math.hypot(c-g,d-h)
 assert(u>0&&Math.abs(u-v)<1e-6)
 assert(Math.hypot(a+e-c-g,b+f-d-h)<1e-6)
 assert(Math.abs((a-e)*(c-g)+(b-f)*(d-h))<1e-6)
}
let family=Array.from({length:101},(_,i)=>{let p=bidir(i/100).path,z=p.at(-1);return [i/100,p.length-1,z.a,z.b,z.l,z.e]})
save('bidireccional.csv','m,pasos,a,b,lado,error',family)
save('iteraciones.csv','paso,a,b,lado,error',bidir().path.map((z,i)=>[i,z.a,z.b,z.l,z.e]))
console.log(process.version,totals,'Bidireccional',family.filter(r=>r[5]<1e-9).length)
console.log('Máximo error N2 y N2_extra',Math.max(...rows.filter(r=>r[1].startsWith('N2')).map(r=>r[7])))
console.log('Fallos originales',rows.filter(r=>r[1]==='LAGA1'&&!r[4]).map(r=>r[2]))
