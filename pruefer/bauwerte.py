import json,sys,math
J=(sys.argv.pop(1).rstrip('/')+'/')
def d(a,b): return math.dist(a[:3],b[:3])
def grp(L,gap=.12):
    o=[]
    for t,s in L:
        if o and t-o[-1][1]<gap: o[-1][1]=t; o[-1][2]=max(o[-1][2],s)
        else: o.append([t,t,s])
    return ' '.join(f'{a:.2f}-{b:.2f}({s:.2f})' for a,b,s in o)
for n in sys.argv[1:]:
    q=json.load(open(J+n+'.json'));F=q['F'];T=q['T'];print('=====',n,'T',round(T,2),len(F))
    F=F[3:]
    N=len(F[0]['F'])
    for r in range(N):
        w='KB'[r]; miss={'R':[],'L':[]};yaw=[];pos=[];hs={'R':[],'L':[]};gl=[];kop=[];nah=[]
        for i,f in enumerate(F):
            p=f['F'][r]
            for h in 'RL':
                g=p[h]
                if g and g[3]>.95:
                    e=d(p['h'+h],g)
                    if e>.07: miss[h].append((f['t'],e))
            if i:
                g=F[i-1]['F'][r];t=f['t']
                dy=abs((p['yaw']-g['yaw']+math.pi)%(2*math.pi)-math.pi)
                if dy>.45: yaw.append((t,dy))
                v=math.hypot(p['x']-g['x'],p['z']-g['z'])
                if v>.12: pos.append((t,v))
                if v>.02 and not p['g'] and not g['g']: gl.append((t,v))
                if abs(p['y']-g['y'])>.12: pos.append((t,abs(p['y']-g['y'])))
                for h in 'RL':
                    e=d(p['h'+h],g['h'+h])
                    if e>.3: hs[h].append((t,e))
                e=d(p['k'],g['k'])
                if e>.15: kop.append((t,e))
        print(w,'Hand verfehlt R',grp(miss['R']),'| L',grp(miss['L']))
        print(w,'Dreh',grp(yaw),'| Ort',grp(pos),'| gleitet',grp(gl),'| Handsprung R',grp(hs['R']),'L',grp(hs['L']),'| Kopfsprung',grp(kop))
    if N==2:
        L=[(f['t'],1.3-d(f['F'][0]['k'],f['F'][1]['k'])) for f in F[:int(T/.0333)-4]]
        print('Kopfabstand min',round(1.3-max(s for t,s in L),2),'unter 1.25 (Kugeln beruehren bei ~1.2):',grp([(t,s) for t,s in L if s>.05]))
    # Dinge
    ev=[]
    for i in range(1,len(F)):
        a,b=F[i-1]['D'],F[i]['D'];t=F[i]['t']
        for k in b:
            if k in a:
                e=d(a[k],b[k])
                if e>.3 and 'seil' not in k: ev.append((t,k,f'springt {e:.2f}'))
                if a[k][3]>.5 and b[k][3]<.3 and 0: pass
            elif b[k][3]>.6: ev.append((t,k,'da'))
        for k in a:
            if k not in b and a[k][3]>.6: ev.append((t,k,'weg'))
    print('Dinge:',' ; '.join(f'{t:.2f} {k[3:]} {e}' for t,k,e in ev)[:2500])
    # Dinge im Kopf
    for r in range(N):
        im={}
        for f in F:
            k=f['F'][r]['k']
            for n2,v in f['D'].items():
                if v[3]>.3 and d(k,v)<.5: im.setdefault(n2,[]).append((f['t'],1-d(k,v)))
        if im: print('KB'[r],'nah am Kopf (1-Abstand):',' ; '.join(k[3:]+' '+grp(v) for k,v in im.items())[:900])
