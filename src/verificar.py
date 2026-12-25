"""Acotación por intervalos para la curva irregular m=1. Python y mpmath 1.3.0."""
from mpmath import iv as I
I.dps=35
s,c,n=I.sin,I.cos,I.mpf
def r(t):
    return 1+n('.22')*c(2*t+n('.3'))+n('.14')*s(3*t-n('.4'))+n('.1')*c(5*t+n('.6'))
def dr(t):
    return -n('.44')*s(2*t+n('.3'))+n('.42')*c(3*t-n('.4'))-n('.5')*s(5*t+n('.6'))
def p(t):
    return r(t)*c(t),r(t)*s(t),dr(t)*c(t)-r(t)*s(t),dr(t)*s(t)+r(t)*c(t)
def evaluate(a,b):
    x,y,u,v=p(a)
    X,Y,U,V=p(b)
    for k in [1,-1]:
        h=(x+X-k*(y-Y))/2
        l=(y+Y+k*(x-X))/2
        rho=I.sqrt(h*h+l*l)
        assert rho>n('.4') and abs(l)>n('.1')
        t=I.atan2(l,h)
        def df(i,j):
            return (h*i+l*j)/rho-dr(t)*(h*j-l*i)/(rho*rho)
        yield rho-r(t),df((u-k*v)/2,(v+k*u)/2),df((U+k*V)/2,(V-k*U)/2)
a,b,d=n('.779296'),n('3.758246'),n(['-.0001','.0001'])
center=list(evaluate(a,b))
box=list(evaluate(a+d,b+d))
for label,mid,row in zip('BD',center,box):
    print(label,'centro',mid[0],'da',row[1],'db',row[2])
    assert abs(mid[0])<n('5e-7')
B,D=box
for x,lo,hi in [(B[1],'-.295','-.289'),(B[2],'-1.007','-1.002'),(D[1],'-.506','-.501'),(D[2],'.348','.354')]:
    assert n(lo)<x<n(hi)
for x,y in [(a+d,b+d),(a,b)]:
    assert p(x)[0]-p(y)[0]>n('1')
print('Cotas verificadas. Véase el argumento de signos en INFORME.md.')
