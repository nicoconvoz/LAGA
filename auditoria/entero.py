"""Segundo verificador de cajas LAGA. Solo biblioteca estándar, Python 3.10+. No usar -O."""
from fractions import Fraction as F
from math import isqrt, factorial
from pathlib import Path
from itertools import combinations
import json, sys, csv
if not __debug__: raise RuntimeError("Se requieren aserciones")
D=10**16
Q=10**11
# Error por coordenada inferior a 192 unidades. Se reservan 300 euclídeas.
EPS=300
def coef(g):
    # Cota racional de pi mediante la fórmula de Machin y series alternantes.
    def arc(z,n):
        return sum((-1)**i*F(1,(2*i+1)*z**(2*i+1)) for i in range(n))
    lo=16*arc(5,24)-4*arc(239,9)
    hi=16*arc(5,25)-4*arc(239,8)
    a,b=lo*g/180,hi*g/180
    assert 0<a<b<F(11,10)
    def trig(x,j,n):
        return sum((-1)**i*x**(2*i+j)/factorial(2*i+j) for i in range(n))
    cl,ch=trig(b,0,12),trig(a,0,13)
    sl,sh=trig(a,1,12),trig(b,1,13)
    S,H=int(D/(2*(1+ch))),int(D*sl/(2*(1+ch)))
    assert D/(2*(1+cl))<S+1 and D*sh/(2*(1+cl))<H+1
    assert S<D//3 and H<28*D//100
    return S,H
COEF={g:coef(g) for g in [20,40,58]}
def d2(a,b):return (a[0]-b[0])**2+(a[1]-b[1])**2
def upper(a,b):return isqrt(d2(a,b))+1
def middle(a,b):return ((a[0]+b[0])//2,(a[1]+b[1])//2)
def base_check(v,H):
    # Rombos ligeramente ensanchados. Las proyecciones se hacen con enteros.
    h=H+2
    polys=[]
    for i,(x,y) in enumerate(v):
        a,b=v[(i+1)%len(v)];u,w=v[i-1]
        X,Y=a-x,b-y;U,W=u-x,w-y
        dot=X*U+Y*W
        assert min(X*X+Y*Y,U*U+W*W)>10**10
        # Ángulos mayores que 2 atan(2h/D), con reserva para redondear la base.
        assert dot<=0 or abs(X*W-Y*U)*(D*D-4*h*h)>dot*4*h*D+10**7*Q*D**2
        polys.append([(x,y),((x+a)//2-Y*h//D,(y+b)//2+X*h//D),(a,b),((x+a)//2+Y*h//D,(y+b)//2-X*h//D)])
    for i,j in combinations(range(len(v)),2):
        if j-i in (1,len(v)-1):continue
        def sep(a,b):
            for (x,y),(u,w) in zip(a,a[1:]+a[:1]):
                def proj(p):return (p[0]-x)*(w-y)-(p[1]-y)*(u-x)
                if min(map(proj,b))-max(map(proj,a))>30*(abs(w-y)+abs(u-x)):return True
                if min(map(proj,a))-max(map(proj,b))>30*(abs(w-y)+abs(u-x)):return True
            return False
        assert sep(polys[i],polys[j]) or sep(polys[j],polys[i])
def build(r):
    S,H=COEF[r['angulo']]
    v=[tuple(round(Q*F(x)) for x in p) for p in r['base']]
    assert 4<=len(v)<=7 and max(abs(u) for p in v for u in p)<=Q
    base_check(v,H)
    n=len(v)
    R=max(upper((n*x,n*y),(sum(x for x,y in v),sum(y for x,y in v))) for x,y in v)//n+5
    assert abs(float(r['radio'])*Q-R)<10
    bits=bin(int('1'+r['lados'],16))[3:]
    assert len(bits)==4*((1365*n+3)//4) and '1' not in bits[1365*n:]
    k=0
    for _ in range(6):
        o=[]
        for (x,y),(a,b) in zip(v,v[1:]+v[:1]):
            X,Y=a-x,b-y
            assert max(abs(X),abs(Y))<5*Q
            h=-H if bits[k]=='1' else H;k+=1
            dx,dy=S*X//D,S*Y//D
            o.extend(((x,y),(x+dx,y+dy),((x+a)//2-Y*h//D,(y+b)//2+X*h//D),(a-dx,b-dy)))
        v=o
    return v,H,R
def tree(v,i,j):
    if j-i>12:
        m=(i+j)//2;a=tree(v,i,m);b=tree(v,m,j)
        return min(a[0],b[0]),max(a[1],b[1]),min(a[2],b[2]),max(a[3],b[3]),i,j,(a,b)
    x,y=zip(*v[i:j+1])
    return min(x),max(x),min(y),max(y),i,j,()
def sign(v,root,P,r):
    # Cero indica que la prueba no decide. Paridad de un rayo horizontal semiabierto.
    x,y=P;todo=[root];par=0
    while todo:
        left,right,low,high,i,j,kids=todo.pop()
        if right<x-r or low>y+r or high<y-r:continue
        if left>x+r:
            par^=(v[i][1]>y)!=(v[j][1]>y)
            continue
        if kids:todo.extend(kids);continue
        for k in range(i,j):
            a,b=v[k];u,w=v[k+1]
            dx,dy=u-a,w-b
            X,Y=x-a,y-b
            n=dx*dx+dy*dy;t=X*dx+Y*dy;c=dx*Y-dy*X
            if t<=0:near=X*X+Y*Y<=r*r
            elif t>=n:near=(x-u)**2+(y-w)**2<=r*r
            else:near=c*c<=r*r*n
            if near:return 0
            if (b>y)!=(w>y) and (c>0)==(dy>0):par^=1
    return 1-2*par
def check(r):
    v,H,R=build(r);n=len(v);v.append(v[0]);root=tree(v,0,n)
    a,b,c,d=r['caja'];assert 0<b-a<n and 0<d-c<n
    L=max(upper(x,y) for x,y in zip(v,v[1:]))+2*EPS
    tail=(H+1)*L//D+1
    # Un subarco del límite está en el disco de radio L/2 alrededor de la mitad de su cuerda.
    rad=tail+L*354//1000+4*EPS+8
    labels=[]
    for lo,hi,f in [(a,b,lambda t:(t,c)),(c,d,lambda t:(b,t)),(b,a,lambda t:(t,d)),(d,c,lambda t:(a,t))]:
        step=1 if hi>lo else -1
        for k in range(lo,hi,step):
            i,j=f(k);u,w=f(k+step)
            x,y=middle(v[i%n],v[u%n]);X,Y=middle(v[j%n],v[w%n])
            for e in [1,-1]:
                z=sign(v,root,((x+X-e*(y-Y))//2,(y+Y+e*(x-X))//2),rad)
                if z:
                    labels.append((0 if e==1 else 1)+(2 if z<0 else 0));break
            else:raise ValueError(('margen insuficiente',r['angulo'],r['curva'],k))
    giro=0
    for p,q in zip(labels,labels[1:]+labels[:1]):
        delta=(q-p)%4;assert delta!=2
        giro+=-1 if delta==3 else delta
    assert giro and giro%4==0
    def ball(i,j):
        p=v[((i+j)//2)%n]
        return p,max(upper(middle(v[k%n],v[(k+1)%n]),p) for k in range(i,j))+(L+1)//2+EPS+2
    p,u=ball(a,b);q,w=ball(c,d)
    gap=isqrt(d2(p,q))-u-w
    assert gap>0
    floor=gap*70710678*10**6//(10**8*R)
    return [r['angulo'],r['curva'],giro//4,floor,len(labels),''.join(map(str,labels))]
if __name__=='__main__':
    src=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).with_name('cajas.jsonl')
    with open(sys.argv[2] if len(sys.argv)>2 else 'entero.csv','w',newline='') as file:
        out=csv.writer(file);out.writerow(['angulo','curva','vueltas','piso_millonesimas','pasos','semiplanos'])
        keys=set()
        for line in src.read_text().splitlines():
            row=check(json.loads(line));out.writerow(row);keys.add(tuple(row[:2]))
        assert keys=={(g,i) for g in COEF for i in range(100)}
        print(len(keys),'cajas con giro y separación positiva')
