"""Ejecutar con NumPy desde cualquier directorio. Datos angulares en radianes."""
from pathlib import Path
import numpy as np,json
s=Path(__file__).with_name('LAGA-300.html').read_text()
data=json.JSONDecoder().raw_decode(s.split('const data=',1)[1])[0]
t=np.array([[r[3] for r in row[2:]] for row in data])
assert t.shape==(300,7)
np.savetxt('cuadrados.csv',np.array([[row[0],row[1],i,*q] for row in data for i,q in enumerate(row[2:])]),delimiter=',',header='angulo_arruga_grados,curva,nivel,x,y,radio,angulo_radianes',comments='')
print('Columnas: unión, intersección, mayor hueco en grados, concentración de fase cuádruple')
def stats(t):
 d=np.diff(np.sort(t,axis=-1),axis=-1,append=np.min(t,axis=-1,keepdims=True)+np.pi/2)
 return np.stack([4*np.sum(np.tan(d/2)/(1+np.tan(d/2)),axis=-1)/np.pi,2*np.sum(np.tan(d/2),axis=-1)/np.pi,np.max(d,axis=-1)*180/np.pi,np.abs(np.mean(np.exp(4j*t),axis=-1))],axis=-1)
for a in [t.T,*[x[:,-1] for x in np.split(t,3)]]:print(stats(a))
rng=np.random.default_rng(25)
b=np.vstack([stats(rng.uniform(0,np.pi/2,(1000,300))) for _ in range(20)])
print(np.percentile(b,[2.5,50,97.5],axis=0))
print('p',np.mean(b>=stats(t[:,-1]),axis=0))
delta=np.abs((t[:,6]-t[:,4]+np.pi/4)%(np.pi/2)-np.pi/4)*180/np.pi
print('delta',np.median(delta),sum(delta<1),np.percentile(delta,90),np.max(delta))
print('radial depth',1/(np.cos(np.radians(stats(t[:,-1])[2]/2))+np.sin(np.radians(stats(t[:,-1])[2]/2))))

assert abs(stats(np.array([.1]))[0]-2/np.pi)<1e-12
phi=np.arange(500000)*(np.pi/2/500000)
a=np.sort(t[:,6]);b=np.r_[a[-1]-np.pi/2,a,a[0]+np.pi/2];j=np.searchsorted(b,phi)
u=np.minimum(b[j]-phi,phi-b[j-1])
print('quadrature',np.mean((np.cos(u)+np.sin(u))**-2))
print('radio máximo',max(row[8][2] for row in data))
print('outlier',np.argmax(delta),data[np.argmax(delta)][:2])
