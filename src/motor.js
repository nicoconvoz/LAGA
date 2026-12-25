const {cos,sin,hypot,abs,PI,min,max}=Math,T=2*PI;
let mode=0,l=.85;
function P(t){
let r=mode===4?1+.44*cos(5*t):1+.22*cos(2*t+.3)+.14*sin(3*t-.4)+.1*cos(5*t+.6);
return mode==0||mode==4?[r*cos(t),r*sin(t)]:mode==1?[1.36*cos(t),.68*sin(t)]:mode==2?[cos(t),sin(t)+.61*cos(2*t)]:[cos(t),sin(t)]
}
function E(x){
let p=x.map(P),q=0,w=0,d=10;
for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
let h=hypot(p[i][0]-p[j][0],p[i][1]-p[j][1]);d=min(d,h);w+=h+l*l/h;if(j-i!=2)q+=h*h
}
let [[a,b],[c,e],[f,g],[h,i]]=p;
let z=hypot(a+f-c-h,b+g-e-i,c-h+b-g,e-i-a+f)**2/q;
return {p,z,d,u:z*w}
}
function inv([x,y]){
 if(mode===1){x/=1.36;y/=.68}
 if(mode===2)y-=.61*(2*x*x-1)
 return Math.atan2(y,x)
}
const ids=[0,1,2,3],sum=a=>a.reduce((x,y)=>x+y,0)
function fit(p){
let [a,b,c,d]=p,u=(a[0]+b[1]-c[0]-d[1])/4,v=(a[1]-b[0]-c[1]+d[0])/4
return [sum(p.map(q=>q[0]))/4,sum(p.map(q=>q[1]))/4,hypot(u,v),Math.atan2(v,u)]
}
function S([x,y,r,a]){return ids.map(i=>[x+r*cos(a+i*PI/2),y+r*sin(a+i*PI/2)])}
function res(q){return S(q).flatMap(p=>{let b=P(inv(p));return [p[0]-b[0],p[1]-b[1]]})}
function refine(q){
let out=[q],mu=1e-4
for(let k=0;k<32;k++){
let e=res(q),err=hypot(...e)
if(err<1e-10)break
let D=ids.map(i=>{let z=q.slice();z[i]+=1e-6;return res(z).map((v,j)=>(v-e[j])*1e6)})
let dot=(a,b)=>sum(a.map((v,i)=>v*b[i]))
let M=ids.map(i=>[...ids.map(j=>dot(D[i],D[j])+(i===j?mu:0)),-dot(D[i],e)])
for(let i of ids){
let a=M[i][i];M[i]=M[i].map(t=>t/a)
for(let j of ids)if(i!==j){let b=M[j][i];M[j]=M[j].map((t,k)=>t-b*M[i][k])}
}
let z=q.map((t,i)=>t+M[i][4])
if(z[2]>.12&&hypot(...res(z))<err){q=z;out.push(q);mu=max(1e-9,mu/3)}else mu*=10
}
return out
}
function step(x){
let s=E(x),eps=1e-6;
let grad=x.map((v,i)=>{let a=x.slice();a[i]+=eps;let b=x.slice();b[i]-=eps;return (E(a).u-E(b).u)/(2*eps)});
let n=hypot(...grad);
for(let k=min(.25,.18/n);k>1e-15;k*=.5){
let y=x.map((v,i)=>v-k*grad[i]);
if(y.every((v,i)=>(i<3?y[i+1]:y[0]+T)>v+1e-7)&&E(y).u<=s.u-.15*k*n*n)return y
}
return x
}
// Misma semilla angular para ambos algoritmos. El índice puede ser semientero.
const names=['Irregular','Elipse','Deformada','Circular','Flor']
function seed(i){return [.15,1.21,3.43,5.24].map(t=>t+T*i/24)}
function four(i,record=false){
 let x=seed(i),j=0,path=[],s=E(x)
 while(j<1500&&s.z>1e-16){
  if(record)path.push(s)
  x=step(x);s=E(x);j++
 }
 if(record)path.push(s)
 return {ok:s.z<=1e-16,j,path,s,points:s.p}
}
function trial(i,spin=2,record=false){
 let [x,y,r,a]=fit(seed(i).map(P)),path=[],tries=0,best=Infinity,result
 if(record)path.push([x,y,1.65,a])
 for(let j=1;j<=64;j++){
  let t=j/64,q=[x,y,1.65-1.45*t,a+spin*T*t],e=hypot(...res(q))
  if(record)path.push(q)
  let adjust=[q]
  if(e<=.85){tries++;adjust=refine(q)}
  let z=adjust.at(-1),err=hypot(...res(z)),s=E(S(z).map(inv))
  let ok=e<=.85&&err<1e-10&&s.z<=1e-16&&z[2]>.12
  if(err<best||ok){best=err;result={ok,j,err,s,points:S(z),z,tries}}
  if(ok){if(record)path.push(...adjust.slice(1));break}
 }
 if(!result.ok&&record)path.push(result.z)
 return {...result,path,tries}
}
// Búsqueda bidireccional. Dos ángulos generan la diagonal inicial.
function bidir(m=1){
 const r=t=>1+.22*cos(2*t+.3)+m*(.14*sin(3*t-.4)+.1*cos(5*t+.6))
 const P=t=>[r(t)*cos(t),r(t)*sin(t)]
 function F(a,b){
 let A=P(a),C=P(b),x=(A[0]+C[0])/2,y=(A[1]+C[1])/2,u=A[0]-x,v=A[1]-y,B=[x-v,y+u],D=[x+v,y-u]
 let f=([x,y])=>hypot(x,y)-r(Math.atan2(y,x)),s=f(B),t=f(D)
 return {a,b,A,B,C,D,O:[x,y],s,t,e:hypot(s,t),l:Math.SQRT2*hypot(u,v)}
 }
 let z=F(.15,3.43),path=[z],h=1e-6
 for(let k=0;k<22&&z.e>1e-12;k++){
 let {a,b,s,t}=z,U=F(a+h,b),V=F(a,b+h),p=(U.s-s)/h,q=(V.s-s)/h,w=(U.t-t)/h,j=(V.t-t)/h,d=p*j-q*w
 if(abs(d)<1e-10)break
 let da=(q*t-j*s)/d,db=(w*s-p*t)/d,f=min(1,.6/max(abs(da),abs(db))),ok=false
 for(;f>1e-6;f/=2){
 let n=F(a+f*da,b+f*db)
 if(n.l>.2&&n.e<z.e){z=n;path.push(z);ok=true;break}
 }
 if(!ok)break
 }
 return {path,P}
}
function bank(){
 const before=mode,old=l; l=.85
 let rows=[]
 for(mode=0;mode<5;mode++)for(let [method,n,delta] of [['LAGA1',null,0],['N0',0,0],['N1',1,0],['N2',2,0],['N2_extra',2,.5]]){
 for(let i=0;i<24;i++){
 let a=n===null?four(i):trial(i+delta,n)
 rows.push([names[mode],method,i,delta*15,+a.ok,a.j,a.tries??'',a.err??'',a.s.z,a.s.d,...a.points.flat()])
 }}
 mode=before;l=old;return rows
}
if(typeof module!=='undefined')module.exports={bank,bidir,E}
