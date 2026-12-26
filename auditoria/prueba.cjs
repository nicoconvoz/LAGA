const fs=require('fs'),vm=require('vm'),assert=require('assert')
const src=fs.readFileSync(process.argv[2],'utf8').split('<script>')[1].split('</script>')[0]
const elems={},get=id=>elems[id]??={value:id==='level'?6:0,classList:{toggle(){}}},env=vm.createContext({document:{getElementById:get},clearInterval,setInterval,console,assert})
vm.runInContext(src,env)
function check(){assert(!/NaN|Infinity|undefined/.test(get('shape').innerHTML));assert(get('shape').innerHTML.length>150)}
function svg(k){if(process.argv[3])fs.writeFileSync(process.argv[3]+'/'+k+'.svg','<svg xmlns="http://www.w3.org/2000/svg" width="640" height="465"><rect width="640" height="465" fill="#0c1e30"/>'+get('shape').innerHTML+'</svg>')}
check();svg(1);console.log(get('tag').textContent,get('floor').textContent)
for(let i=0;i<7;i++){get('level').value=i;get('level').oninput();check()}
get('two').onclick();check();svg(2);console.log(get('tag').textContent,get('success').textContent)
for(let i=0;i<11;i++){get('failure').onclick();check()}
for(let g=0;g<4;g++){get('group').value=g;get('group').onchange();check()}
get('one').onclick()
vm.runInContext(`
for(let i=0;i<300;i++){
 let [r,pp,,,wind,s]=A[i],v=make(r)
 assert(v[6].length===r.base.length*4096)
 assert(s.length===2*(r.caja[1]-r.caja[0]+r.caja[3]-r.caja[2]))
 let t=0;for(let k=0;k<s.length;k++){let d=(+s[(k+1)%s.length]-s[k]+4)%4;assert(d!==2);t+=d===3?-1:d}assert(t===4*wind)
}
for(let k=0;k<4000;k++){const o=[suave,puntas,entrante,quebrada][floor(k/1000)](azar(20330001+k));assert(o.P(.3).every(Number.isFinite));assert(N[k][3][N[k][0]/4]>0)}
`,env)
console.log('OK')
