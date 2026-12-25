'use strict';
const el=id=>document.getElementById(id),canvas=el('dibujo'),ctx=canvas.getContext('2d'),page=Number(document.body.dataset.page)
const mint='#5ff1cf',gold='#ffcb73',ice='#8fbaff',pink='#f098ff',red='#ff7c88',white='#ffffff'
let t=0,last=0,run=true,dir=1,yaw=.26,pitch=-.64,drag=null,series=[],sol,bi
const val=id=>Number(el(id).value)
function slider(id,title,lo,hi,v,step=1){
 el('params').insertAdjacentHTML('beforeend','<label>'+title+'<output id="o'+id+'"></output><input type="range" id="'+id+'" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+v+'"></label>')
 el(id).oninput=()=>{el('o'+id).textContent=el(id).value;if(id!=='speed')reset()}
 el('o'+id).textContent=v
}
slider('speed','Velocidad ×',.1,4,1,.1)
if(page<5)slider('amp','Movimiento de la curva',0,1,.8,.05)
if(page===1)slider('tilt','Giro relativo del cuadrado (°)',0,90,0)
if(page===2||page===3)slider('layers',page===2?'Cuadrados visibles':'Capas',1,page===2?72:9,page===2?24:3)
if(page===4)slider('pers','Perspectiva 4D',0,.65,.4,.05)
if(page===5)slider('asym','Asimetría',0,1,1,.01)
if(page>=6){
 el('params').insertAdjacentHTML('beforeend','<label>Curva<select id="shape">'+names.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')+'</select></label>')
 el('shape').value=4;el('shape').onchange=reset
 slider('idx','Índice de salida',0,23.5,4,.5)
 if(page===6)slider('scale','Escala de repulsión',.05,2.5,.85,.05)
 else slider('spin','Vueltas disponibles',0,8,2)
}
function reset(){
 t=0;run=true;last=0;el('pause').textContent='Pausar'
 if(page===5){bi=bidir(val('asym'));series=bi.path}
 if(page>=6){mode=val('shape');l=page===6?val('scale'):.85;sol=page===6?four(val('idx'),true):trial(val('idx'),dir*val('spin'),true);series=sol.path}
}
function toggle(){run=!run;el('pause').textContent=run?'Pausar':'Continuar'}
el('pause').onclick=()=>{if(!run&&page>=5&&t>=series.length-1)reset();else toggle()}
el('reset').onclick=reset
el('alt').onclick=()=>{if(page<=4||page===7){dir*=-1;if(page===7)reset()}else{if(run)toggle();t=min(series.length-1,Math.floor(t)+1)}}
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.01;pitch+=(e.clientY-drag[1])*.01;drag=[e.clientX,e.clientY]}
canvas.onpointerup=canvas.onpointercancel=()=>drag=null
function rot(v,i,j,a){let x=v[i],y=v[j];v[i]=x*cos(a)-y*sin(a);v[j]=x*sin(a)+y*cos(a)}
function proj(v){
 let u=v.slice(),r=page===7?136:page===5||page===6?173:page===4?202:249
 if(page<5){
 if(page===4){
 rot(u,0,3,.54*t+.36);rot(u,1,3,.33*t+.22);rot(u,2,3,.19*t);r/=1-val('pers')*u[3]
 }
 rot(u,0,2,yaw+.29*t);rot(u,1,2,pitch);rot(u,0,1,.1*t)
 }
 return [360+r*u[0],290-r*u[1]]
}
function line(p,col,w=2,alpha=1,close=false){
 ctx.save();ctx.strokeStyle=col;ctx.globalAlpha=alpha;ctx.lineWidth=w;ctx.lineJoin='round';ctx.beginPath()
 p.forEach((v,i)=>{let [x,y]=proj(v);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)})
 if(close)ctx.closePath();ctx.stroke();ctx.restore()
}
function dot(p,col=white,r=5){
 let [x,y]=proj(p);ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,T);ctx.fill()
}
const sample=(fn,n=240)=>Array.from({length:n+1},(_,i)=>fn(i*T/n))
const sph=(u,h,r=1)=>[r*cos(u)*cos(h),r*sin(u)*cos(h),r*sin(h)]
const sq=(u,h,r=1)=>ids.map(i=>sph(u+i*PI/2,h,r))
function wire(r=1){
 for(let i=-4;i<=4;i++)line(sample(a=>sph(a,i*PI/10,r),80),ice,1,.22)
 for(let i=0;i<9;i++)line(sample(a=>sph(i*PI/9,a,r),80),ice,1,.19)
 ctx.strokeStyle='#4b7898';ctx.beginPath();ctx.arc(360,290,249*r,0,T);ctx.stroke()
}
function draw3(){
 let m=val('amp')
 wire()
 if(page===1){
 let u=PI/4+val('tilt')*PI/180,h=.48
 line(sample(a=>sph(a,h+cos(2*a)*(.43+.18*sin(3*a+.3+m*t)+.09*cos(5*a+.6))),500),mint,4)
 let p=sq(u,h);line(p,gold,4,1,true);p.forEach(v=>dot(v))
 return val('tilt')%90===0?'Cuatro contactos exactos':'Giro relativo de '+val('tilt')+'° · los vértices se separan de la curva'
 }
 if(page===2){
 let A=1.46,f=a=>A*sin(4*a+m*t)
 line(sample(a=>sph(a,f(a)),720),mint,3)
 for(let k=1;k<val('layers');k++){
 let a=t*.13+k*PI/(2*val('layers'));line(sq(a,f(a)),gold,1.8,.53,true)
 }
 let a=t*.13,p=sq(a,f(a));line(p,white,4,1,true);p.forEach(v=>dot(v))
 return 'Lado activo '+(Math.SQRT2*cos(f(a))).toFixed(4)+' · radio de esfera 1'
 }
 for(let j=val('layers')-1;j>=0;j--){
 let r=1-j*.83/val('layers'),ph=a=>4*a+.77*t+.64*j+m*(.55*sin(4*a+.61*t+.31*j)+.17*sin(8*a-.89*t+j)),f=a=>PI/2*sin(ph(a))
 if(j)wire(r)
 for(let sign of [-1,1])line(sample(a=>sph(a,sign*f(a),r),700),sign>0?mint:pink,j?1.1:2.8,j?.4:1)
 let h=Math.asin(1/Math.sqrt(3)),target=Math.asin(2*h/PI),mid=(target-.77*t-.64*j)/4,a=mid-1,b=mid+1
 for(let k=0;k<48;k++){let x=(a+b)/2;if(ph(x)<target)a=x;else b=x}
 let p=sq(a,h,r),q=sq(a,-h,r)
 for(let side of [p,q]){line(side,gold,j?1.4:3.2,1,true);side.forEach(v=>dot(v,white,j?2:4))}
 ids.forEach(i=>line([p[i],q[i]],gold,j?1.4:3.2))
 }
 return val('layers')+' cubos · arista exterior 2/√3 · latitud ±35,264°'
}
function draw4(){
 let phi=.21*t+.18*sin(.57*t)
 for(let i=0;i<16;i++){
 let a=i*PI/16,b=i*.79
 line(sample(q=>[cos(q)*cos(a),cos(q)*sin(a),sin(q)*cos(b),sin(q)*sin(b)],96),ice,1,.22)
 }
 for(let k of ids)line(sample(u=>{
 let a=u+phi,b=a+k*PI/2+val('amp')*sin(4*(u-PI/4))*(.78*sin(1.3*t+k)+.32*cos(8*u+.71*t))
 return [cos(a),sin(a),cos(b),sin(b)].map(x=>x/Math.SQRT2)
 },450),[mint,pink,ice,'#91fc92'][k],2.4)
 let p=Array.from({length:16},(_,i)=>{let v=ids.map(j=>i&(1<<j)?.5:-.5);rot(v,0,1,phi);rot(v,2,3,phi);return v})
 p.forEach((v,i)=>{for(let j of ids)if(!(i&(1<<j)))line([v,p[i|(1<<j)]],gold,2.5)})
 p.forEach(v=>dot(v));return '16 vértices · 32 aristas · 24 caras cuadradas · 8 celdas cúbicas'
}
function ant(p,i){
 let [x,y]=proj(p);ctx.save();ctx.translate(x,y);ctx.rotate(i*PI/2-.45);ctx.strokeStyle=gold;ctx.lineWidth=2
 for(let k=-1;k<=1;k++)for(let d of [-1,1]){ctx.beginPath();ctx.moveTo(4*k,0);ctx.lineTo(7*k,7*d);ctx.lineTo(9*k-2,11*d);ctx.stroke()}
 for(let k=-1;k<=1;k++){ctx.beginPath();ctx.arc(k*7,0,k<0?6:4.6,0,T);ctx.fillStyle=gold;ctx.fill();ctx.strokeStyle='#091622';ctx.stroke()}
 ctx.restore()
}
function draw2(){
 let i=min(Math.floor(t),series.length-1),s=series[i],p,msg,done=i===series.length-1
 line(sample(page===5?bi.P:P,600),mint,3.7)
 if(page===5){
 p=[s.A,s.B,s.C,s.D];dot(s.O)
 for(let v of [s.B,s.D])line([v,bi.P(Math.atan2(v[1],v[0]))],red,5)
 msg='Paso '+i+' · error radial '+s.e.toExponential(3)
 }else if(page===6){
 p=s.p;msg='Ajuste '+i+' · 1 − H = '+s.z.toExponential(3)+' · U = '+s.u.toExponential(2)
 for(let k of ids)line(series.slice(0,i+1).map(z=>z.p[k]),pink,2,.7)
 }else{
 let q=s.map((a,k)=>a+(series[min(i+1,series.length-1)][k]-a)*(t-i))
 p=S(q);for(let v of p)line([v,P(inv(v))],red,3)
 for(let k of ids)line(series.slice(0,i+1).map(z=>S(z)[k]),pink,2,.67)
 msg='Radio '+q[2].toFixed(4)+' · error '+hypot(...res(q)).toExponential(3)
 }
 line(p,gold,3,1,true);line([p[0],p[2]],ice,2);line([p[1],p[3]],pink,2)
 p.forEach((v,j)=>{if(page===6)ant(v,j);else dot(v);let [x,y]=proj(v);ctx.font='bold 18px system-ui';ctx.fillStyle=white;ctx.fillText('ABCD'[j],x+9,y-13)})
 if(done){if(run)toggle();msg+=(page===5?s.e<1e-9:sol.ok)?' · Dentro de tolerancia':' · Sin convergencia'}
 return msg
}
function animate(now){
 let dt=last?min(.05,(now-last)/1000):0;last=now
 if(run){if(page<5)t+=dt*dir*val('speed');else t=min(series.length-1,t+dt*val('speed')*(page===5?1:page===6?max(10,series.length/8):4))}
 ctx.clearRect(0,0,720,580)
 el('readout').textContent=page<4?draw3():page===4?draw4():draw2()
 requestAnimationFrame(animate)
}
if(el('bank'))el('bank').onclick=()=>{
 let rows=bank(),keys=['LAGA1','N0','N1','N2','N2_extra']
 el('summary').innerHTML='<table><tr><th>Curva</th><th>LAGA 1</th><th>N0</th><th>N1</th><th>N2</th><th>N2 extra</th></tr>'+[...names,'Total'].map(c=>'<tr><td>'+c+'</td>'+keys.map(k=>'<td>'+rows.filter(r=>(r[0]===c||c==='Total')&&r[1]===k&&r[4]).length+'</td>').join('')+'</tr>').join('')+'</table>'
}
reset();requestAnimationFrame(animate)
