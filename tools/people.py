import bpy,numpy as np,json,base64,os,sys
from PIL import Image
OUT=os.path.abspath('assets')+'/'; os.chdir(sys.argv[1])  # Rocketbox reposunun yolu
AV=['Female_Adult_05','Female_Adult_07','Female_Adult_09','Female_Adult_14','Female_Adult_15','Male_Adult_02','Male_Adult_03','Male_Adult_05','Male_Adult_07','Male_Adult_13']
B=['Pelvis','Spine','Spine1','Spine2','Neck','Head']+[f'{s} {n}' for s in 'LR' for n in ('Clavicle','UpperArm','Forearm','Hand','Finger0','Finger01','Finger1','Finger11','Finger2','Finger21','Thigh','Calf','Foot','Toe0')]
B=['Bip01 '+b for b in B]; ix={b:i for i,b in enumerate(B)}
PAR=[-1,0,1,2,3,4]
for s in 'LR':
    o=len(PAR); PAR+=[4,o,o+1,o+2,o+3,o+4,o+3,o+6,o+3,o+8,0,o+10,o+11,o+12]
def imp(p): bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=p); return [o for o in bpy.data.objects if o.type=='ARMATURE'][0]
def near(n,arm):
    n=n.replace('Finger12','Finger11').replace('Finger22','Finger21').replace('Finger02','Finger01').replace('Finger3','Finger2').replace('Finger4','Finger2').replace('Finger22','Finger21')
    if n in ix: return ix[n]
    b=arm.data.bones.get(n)
    while b and b.name not in ix: b=b.parent
    return ix[b.name] if b else 0
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
# Blender (x,y,z-up, üz -y) → three (x,z,-y): üz +z ; sonra 180° → üz -z
C=np.array([[-1,0,0],[0,0,1],[0,1,0]],float)
def conv(M): return C@M[:3,:3], C@M[:3,3]
from mathutils import Matrix,Quaternion
def q_of(R):
    q=Matrix(R.tolist()).to_quaternion(); return [q.x,q.y,q.z,q.w]
res={'bones':len(B),'parent':PAR,'av':[], 'anim':{}}
if 'anim' not in sys.argv[1:] or 1:
  for g in 'fm':
    clips={}
    for key,f,n,fps in [('idle1','static/%s_idle_neutral_01',90,15),('idle2','static/%s_idle_neutral_02',90,15),('look','static/%s_idle_look_around_01',90,15),('phone','static/%s_cell_phone_textmessage',90,15),('sit1','static/%s_sit_chair_idle_neutral_01',90,15),('sit2','static/%s_sit_chair_idle_look_around',90,15),('walk','xy/%s_walk_neutral_01',0,30)]:
        arm=imp('Assets/Animations/all_animations_max_motextr_'+f%g+'.max.fbx'); sc=bpy.context.scene
        act=arm.animation_data.action; a,e=act.frame_range; step=30/fps; total=int((e-a)/step); N=total if key=='walk' else min(n,total-10); X=0 if key=='walk' else 10
        if N<20: N=max(8,total-2);X=0
        fr=[]
        for i in range(N+X):
            t=a+i*step; sc.frame_set(int(t),subframe=t%1); W=arm.matrix_world; row=[]
            for b in B:
                pb=arm.pose.bones[b]; M=np.array(W@pb.matrix); R,p=conv(M); R=R/np.linalg.norm(R,axis=0); row.append((q_of(R),p))
            fr.append(row)
        Q=np.array([[r[0] for r in f] for f in fr]); P=np.array([f[0][1] for f in fr]) # pelvis
        for i in range(1,len(Q)): s=(Q[i]*Q[i-1]).sum(-1)<0; Q[i][s]*=-1
        sp=0
        if key=='walk':
            d=P[-1]-P[0]; sp=float(np.hypot(d[0],d[2])/((len(P)-1)/fps)); lin=np.linspace(0,1,len(P))[:,None]*d; lin[:,1]=0; P=P-lin
        else:
            for i in range(X): # sonu əvvələ qarışdır
                w=(i+1)/(X+1); q0,q1=Q[N+i],Q[i].copy(); s=(q0*q1).sum(-1)<0; q1[s]*=-1; m=q0*(1-w)+q1*w; Q[i]=m/np.linalg.norm(m,axis=-1,keepdims=True); P[i]=P[N+i]*(1-w)+P[i]*w
            Q,P=Q[:N],P[:N]
        P[:,[0,2]]-=P[:,[0,2]].mean(0)
        clips[key]={'n':len(Q),'fps':fps,'sp':sp,'q':b64(np.round(Q*32767).astype('<i2')),'p':b64(P.astype('<f4'))}; print(g,key,len(Q),'speed',round(sp,2),'pelvis y',P[:,1].mean().round(3))
    res['anim'][g]=clips
for a in AV:
    arm=imp(f'Assets/Avatars/Adults/{a}/Export/{a}.fbx'); me=[o for o in bpy.data.objects if o.type=='MESH'][0]; rest=[]; W=arm.matrix_world
    for b in B:
        R,p=conv(np.array(W@arm.data.bones[b].matrix_local)); R=R/np.linalg.norm(R,axis=0); rest.append(q_of(R)+p.tolist())
    ent={'n':a,'g':a[0].lower(),'rest':rest,'lod':[]}
    gm={vg.index:near(vg.name,arm) for vg in me.vertex_groups}; mats=[m.name.split('_')[1] for m in me.data.materials]
    base=me.data.copy()
    for ratio in (1,.24):
        me.data=base.copy(); 
        for m in list(me.modifiers): me.modifiers.remove(m)
        if ratio<1:
            md=me.modifiers.new('d','DECIMATE'); md.ratio=ratio
        ev=me.evaluated_get(bpy.context.evaluated_depsgraph_get()); bpy.context.view_layer.update(); ev=me.evaluated_get(bpy.context.evaluated_depsgraph_get()); m=ev.data; m.calc_loop_triangles(); uvl=m.uv_layers[0].data; mw=np.array(me.matrix_world); nm=np.linalg.inv(mw[:3,:3]).T
        V={};idx=[];pos=[];nor=[];uv=[];si=[];sw=[]
        cn=m.corner_normals
        for t in m.loop_triangles:
            k=mats[t.material_index]
            for li in t.loops:
                l=m.loops[li]; u=uvl[li].uv; n=cn[li].vector; key=(l.vertex_index,round(u[0],4),round(u[1],4),t.material_index,round(n[0],1),round(n[1],1),round(n[2],1))
                if key not in V:
                    V[key]=len(pos); vt=m.vertices[l.vertex_index]; p=C@(mw[:3,:3]@np.array(vt.co)+mw[:3,3]); pos.append(p); q=C@(nm@np.array(n)); nor.append(q/np.linalg.norm(q)); x,y=min(max(u[0],.002),.998),min(max(u[1],.002),.998)
                    x={'body':x*768,'head':768+x*640,'opacity':1408+x*384}[k]/1792; uv.append((x,y))
                    ws={}
                    for ge in vt.groups: b=gm.get(ge.group,0); ws[b]=ws.get(b,0)+ge.weight
                    ws=sorted(ws.items(),key=lambda z:-z[1])[:4]; s=sum(w for _,w in ws) or 1; ws+= [(0,0)]*(4-len(ws)); si.append([b for b,_ in ws]); sw.append([w/s for _,w in ws])
                idx.append(V[key])
        pos=np.array(pos); print(a,ratio,len(idx)//3,len(pos),'h',pos[:,1].max().round(2),pos[:,1].min().round(2))
        ent['lod'].append({'v':len(pos),'i':b64(np.array(idx,'<u2')),'p':b64(np.round(pos*8000).astype('<i2')),'nr':b64(np.round(np.array(nor)*127).astype('i1')),'uv':b64(np.round(np.array(uv)*65535).astype('<u2')),'si':b64(np.array(si,'u1')),'sw':b64(np.round(np.array(sw)*255).astype('u1'))})
    T=f'Assets/Avatars/Adults/{a}/Textures/'; fs=os.listdir(T); pre=fs[0].split('_')[0]; at=Image.new('RGBA',(1792,768),(0,0,0,255)); nt=Image.new('RGB',(896,384),(128,128,255))
    for k,x,w in (('body',0,768),('head',768,640),('opacity',1408,384)):
        c=[f for f in fs if f.endswith(k+'_color.tga')]; n=[f for f in fs if f.endswith(k+'_normal.tga')]
        if c: im=Image.open(T+c[0]); im=im.convert('RGBA') if k=='opacity' else im.convert('RGB').convert('RGBA'); at.paste(im.resize((w,768),Image.LANCZOS),(x,0))
        if n: nt.paste(Image.open(T+n[0]).convert('RGB').resize((w//2,384),Image.LANCZOS),(x//2,0))
    fn=a.replace('_Adult_','').lower().replace('female','f').replace('male','m'); ent['t']=fn; at.save(OUT+fn+'.webp',quality=84,alpha_quality=80); nt.save(OUT+fn+'n.webp',quality=80); res['av'].append(ent)
json.dump(res,open(OUT+'people.json','w'),separators=(',',':')); print(os.path.getsize(OUT+'people.json'))
