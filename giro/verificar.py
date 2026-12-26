"""Python 3.8 o posterior, solo biblioteca estándar."""
from pathlib import Path
from math import pi, tan, sin, cos, fsum, isclose
import csv, heapq
def cobertura(h):
    return 4/pi*fsum(tan(d/2)/(1+tan(d/2)) for d in h)
def barrido(a):
    t=tan((pi/2-a)/2)
    return 2/pi*(a+2*t/(1+t))
assert isclose(barrido(0),2/pi) and barrido(pi/2)==1
for deg in [0,15,45,75,90]:
    a=deg*pi/180
    n=100000
    def radio2(x):
        d=max(0,min(x-a,pi/2-x))
        return (cos(d)+sin(d))**-2
    integral=fsum(radio2((j+.5)*pi/(2*n)) for j in range(n))/n
    assert abs(integral-barrido(a))<1e-9
    print(f'Giro {deg:2}°   {100*barrido(a):.9f} %')
with Path(__file__).with_name('cuadrados.csv').open() as f:
    a=sorted(float(r['angulo_radianes'])%(pi/2) for r in csv.DictReader(f) if float(r['nivel'])==6)
assert len(a)==300
h=[x-y for x,y in zip(a,a[1:]+[a[0]+pi/2])]
heapq.heapify(h)
for n,expected in [(300,99.51355471),(600,99.85370606),(3000,99.97279096),(30000,99.99726928)]:
    while len(h)<n:
        half=heapq.heappop(h)/2
        heapq.heappush(h,half)
        heapq.heappush(h,half)
    result=100*cobertura([-x for x in h])
    assert abs(result-expected)<1e-8 and result<100
    print(f'{n:5} orientaciones   {result:.9f} %')
