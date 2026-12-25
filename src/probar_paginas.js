// Prueba de ejecución sin interfaz gráfica. Simula los controles y comprueba coordenadas.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
for(let page=1;page<=7;page++){
 let next,count=0
 const controls={},ctx=new Proxy({},{get:()=> (...nums)=>{count++;for(let x of nums)if(typeof x==='number')assert(Number.isFinite(x))}})
 function get(id){return controls[id]??={getContext:()=>ctx,insertAdjacentHTML(_,s){const m=s.match(/id="(\w+)" min=.*value="([^"]+)"/);if(m)get(m[1]).value=m[2]}}}
 let env=vm.createContext({document:{getElementById:get,body:{dataset:{page}}},requestAnimationFrame:cb=>next=cb})
 for(let name of ['motor','laboratorio'])vm.runInContext(fs.readFileSync(__dirname+'/'+name+'.js','utf8'),env)
 for(let i=0;i<6;i++)next(50*(i+1))
 assert(count>50);assert(get('readout').textContent)
 for(let id of ['pause','reset','alt'])get(id).onclick()
 next(500)
 if(page>=6){get('bank').onclick();assert(get('summary').innerHTML.includes('120'))}
 console.log(page,get('readout').textContent)
}
