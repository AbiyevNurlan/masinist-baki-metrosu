import glob
t=open('src/index.tpl.html').read(); c='\n'.join(open(f).read() for f in sorted(glob.glob('src/[0-9]_*.js')))
open('index.html','w').write(t.replace('/*__CODE__*/',c)); print(len(t)+len(c))
