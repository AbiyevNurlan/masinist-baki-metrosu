import numpy as np,cv2,os,sys
S=sys.argv[1].rstrip('/')+'/'  # ambientCG qovluğu
O='assets/'
def rd(n,k='Color',s=1024): return cv2.resize(cv2.imread(f'{S}{n}/{n}_2K-JPG_{k}.jpg'),(s,s),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def wr(n,a,q=82): cv2.imwrite(O+n+'.webp',np.clip(a*255,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q]); print(n,os.path.getsize(O+n+'.webp')//1024,'KB')
g=lambda a:a@np.array([.114,.587,.299],np.float32)
def slabs(a,n,seam=.55,var=.05,seed=1,w=2,rot=True):
    r=np.random.RandomState(seed); s=a.shape[0]; c=s//n; o=a.copy()
    for i in range(n):
        for j in range(n):
            x,y=r.randint(0,s-c+1,2); t=a[y:y+c,x:x+c]
            if rot: t=np.rot90(t,r.randint(4)); 
            t=t[:, ::-1] if r.rand()<.5 else t
            o[i*c:i*c+c,j*c:j*c+c]=t*(1+(r.rand()-.5)*2*var)
    e=np.zeros((s,s),np.float32)
    for k in range(n): e[k*c:k*c+w]=1; e[:,k*c:k*c+w]=1
    e=cv2.GaussianBlur(e,(3,3),0); return o*(1-(1-seam)*e[...,None]), e
rock=rd('Rock058',s=2048); L=g(rock); L=(L-L.min())/(np.percentile(L,99.5)-L.min()); inv=1-np.clip(L,0,1); veins=np.clip(inv,0,1)
lo=cv2.GaussianBlur(veins,(0,0),60); d=veins-lo
sm=cv2.bilateralFilter(veins.astype(np.float32),21,.25,9); sm=cv2.GaussianBlur(sm,(0,0),1.3); d=sm-cv2.GaussianBlur(sm,(0,0),70)
cl=cv2.GaussianBlur(d,(0,0),14)
def mk(k,seed,n):
    v=np.clip((-d-.02)/.42,0,1)**1.15; b=.93+np.clip(cl,-.2,.2)*.35-v*k+(veins-sm)*.10; m=np.stack([b-.07*v*k,b-.02*v*k,b+.02*v*k],-1); m,_=slabs(m.astype(np.float32),2,.62,.028,seed,3); wr(n,cv2.resize(m,(1024,1024),interpolation=cv2.INTER_AREA))
mk(.2,3,'marble'); mk(.36,8,'marble2')
r=g(rock); r=.62+(r-r.mean())*1.5; m,_=slabs(np.repeat(r[...,None],3,2),2,.5,.08,5,3); wr('dark',cv2.resize(m,(1024,1024),interpolation=cv2.INTER_AREA))
a=g(rd('Asphalt023S',s=1024)); a=.66+(a-a.mean())*1.7; m,_=slabs(np.repeat(a[...,None],3,2),2,.55,.05,7,2); wr('granite',m,78)
# tunel tübinqi
s=1024; c=rd('Concrete034',s=s); c2=rd('Concrete048',s=s); p7=rd('Plaster007',s=s); v,u=np.mgrid[0:s,0:s]/s
A=(u*4)%1  # s boyu (4 m = 4 halqa)
Bk=(v*6+np.floor(u*4)*.5)%1; h=np.ones((s,s),np.float32); h-=.6*((A<.03)|(A>.97)); h-=.5*((Bk<.022)|(Bk>.978))
for bx in(.12,.88):
    q=np.sqrt(((Bk-bx)*2.2)**2+((A-.5))**2); h-=.45*(q<.055); h+=.25*(q<.026)
h=cv2.GaussianBlur(h,(0,0),1.6); st=cv2.GaussianBlur(np.random.RandomState(4).rand(s,1).astype(np.float32),(1,0+91),18)
col=(c*.55+c2*.45); col=col/col.mean()*.52; dirt=g(p7); dirt=np.clip(1.1-dirt/dirt.mean()*.55,.35,1.05)
col=col*(.45+.55*h[...,None])*(.72+.4*(1-np.clip(dirt,0,1))[...,None]+.12); wr('ring',col)
def nrm(h,k): gx=(np.roll(h,1,1)-np.roll(h,-1,1))*k; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k; return gx,gy
gx,gy=nrm(h,2.2); n=rd('Concrete047A','NormalGL',s)*2-1; X=gx+n[...,2]*.9; Y=gy+n[...,1]*.9; l=np.sqrt(X*X+Y*Y+1); wr('ringN',np.stack([1/l,Y/l,X/l],-1)*.5+.5,86)
k=rd('Concrete047A',s=512); k=g(k)[...,None]*.6+k*.4; wr('conc',k/k.mean()*.5); wr('concN',rd('Concrete047A','NormalGL',512),86)
k=rd('Plaster001',s=512); wr('plaster',np.repeat((g(k)/g(k).mean()*.93)[...,None],3,2)); wr('plasterN',rd('Plaster002','NormalGL',512),84)
k=rd('Bricks102'); y=g(k)[...,None]; k=(y*.75+k*.25); k=k/k.mean()*.6*np.array([.72,.92,1.06]); wr('lime',k); wr('limeN',rd('Bricks102','NormalGL'),84)
wr('wood',rd('Wood092',s=512)*np.array([.75,.72,.72])); k=rd('Ground103',s=512); k=g(k)[...,None]*.7+k*.3; wr('ballast',k/k.mean()*.42); wr('ballastN',rd('Ground103','NormalGL',512),84)
k=g(rd('Concrete034','Roughness',512)); k=(k-k.min())/(k.max()-k.min()); wr('smudge',np.stack([k*0,.55+.9*k,k*0+1],-1)*np.array([0,.7,1]),80)
k=rd('Metal055A','Roughness',512); wr('metalR',np.stack([k[...,0]*0,np.clip(.55+k[...,1]*.8,0,1),k[...,0]*0+1],-1),80)
