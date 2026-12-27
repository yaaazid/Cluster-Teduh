from dasar import *
random.seed(7)
P=lambda m:m.node_tree.nodes['Principled BSDF']
def bump(m,h,kuat=.5,jarak=.01):
    b=N(m,'ShaderNodeBump',i_Strength=kuat,i_Distance=jarak);L(m,h,b.inputs['Height']);L(m,b.outputs[0],P(m).inputs['Normal'])
def koor(m,sk=(1,1,1),rot=(0,0,0),k='Object'):
    tc=N(m,'ShaderNodeTexCoord');mp=N(m,'ShaderNodeMapping');mp.inputs['Scale'].default_value=sk;mp.inputs['Rotation'].default_value=rot;L(m,tc.outputs[k],mp.inputs[0]);return mp.outputs[0]
def sinar(n,w,k):
    e=bahan(n,(0,0,0),.5);P(e).inputs['Emission Color'].default_value=(*w,1);P(e).inputs['Emission Strength'].default_value=k;return e
MT={}
def kayu(n,a,b,sk=(1,1,1),kasar=.45,dunia=True):
    m=bahan(n,a,kasar);g=N(m,'ShaderNodeNewGeometry');mp=N(m,'ShaderNodeMapping');mp.inputs['Scale'].default_value=sk;L(m,g.outputs['Position'],mp.inputs[0]);q=N(m,'ShaderNodeTexNoise',i_Scale=2.2,i_Detail=9,i_Roughness=.62,i_Distortion=.6);L(m,mp.outputs[0],q.inputs['Vector'])
    oi=N(m,'ShaderNodeObjectInfo');hs=N(m,'ShaderNodeHueSaturation');c=pita(m,q.outputs[0],(.3,a),(.7,b));L(m,c,hs.inputs['Color']);mr=N(m,'ShaderNodeMapRange');mr.inputs[3].default_value=.72;mr.inputs[4].default_value=1.22;L(m,oi.outputs['Random'],mr.inputs[0]);L(m,mr.outputs[0],hs.inputs['Value']);L(m,hs.outputs[0],P(m).inputs['Base Color']);bump(m,q.outputs[0],.25,.004);return m
def siap():
    MT.clear()
    m=bahan('plester',(.80,.78,.735),.86);q=N(m,'ShaderNodeTexNoise',i_Scale=38,i_Detail=6);L(m,koor(m),q.inputs['Vector']);bump(m,q.outputs[0],.16,.006);MT['plester']=m
    MT['putih']=bahan('putih',(.83,.82,.79),.8)
    m=bahan('bata',(.5,.17,.08),.86);b=N(m,'ShaderNodeTexBrick',i_Scale=1,i_Mortar_Size=.012,i_Brick_Width=.24,i_Row_Height=.072,i_Bias=0,i_Mortar_Smooth=.3);g=N(m,'ShaderNodeNewGeometry');sx=N(m,'ShaderNodeSeparateXYZ');L(m,g.outputs['Position'],sx.inputs[0]);ad=N(m,'ShaderNodeMath',operation='ADD');L(m,sx.outputs[0],ad.inputs[0]);L(m,sx.outputs[1],ad.inputs[1]);cb=N(m,'ShaderNodeCombineXYZ');L(m,ad.outputs[0],cb.inputs[0]);L(m,sx.outputs[2],cb.inputs[1]);L(m,cb.outputs[0],b.inputs['Vector'])
    b.inputs['Color1'].default_value=(.56,.20,.095,1);b.inputs['Color2'].default_value=(.36,.115,.055,1);b.inputs['Mortar'].default_value=(.42,.36,.30,1);L(m,b.outputs['Color'],P(m).inputs['Base Color']);iv=N(m,'ShaderNodeMath',operation='SUBTRACT');iv.inputs[0].default_value=1;L(m,b.outputs['Fac'],iv.inputs[1]);bump(m,iv.outputs[0],.7,.008);MT['bata']=m
    MT['kayu']=kayu('kayu',(.23,.105,.045),(.40,.205,.095),(9,9,.55))
    MT['kayux']=kayu('kayux',(.23,.105,.045),(.40,.205,.095),(.55,9,9))
    MT['kayuy']=kayu('kayuy',(.25,.12,.055),(.42,.225,.11),(9,.55,9))
    MT['oak']=kayu('oak',(.42,.27,.15),(.58,.40,.245),(9,.5,9),.38)
    MT['hitam']=bahan('hitam',(.018,.018,.02),.38,.4)
    MT['atap']=bahan('atap',(.055,.058,.065),.62)
    m=bahan('kaca',(1,1,1),0,0);P(m).inputs['Transmission Weight'].default_value=1;P(m).inputs['IOR'].default_value=1.45
    # kaca tipis: tembus untuk bayangan supaya cahaya matahari masuk
    n=m.node_tree;tr=n.nodes.new('ShaderNodeBsdfTransparent');gl=n.nodes.new('ShaderNodeBsdfGlossy');gl.inputs['Roughness'].default_value=.01;fr=n.nodes.new('ShaderNodeFresnel');fr.inputs[0].default_value=1.35;mx=n.nodes.new('ShaderNodeMixShader');n.links.new(fr.outputs[0],mx.inputs[0]);n.links.new(tr.outputs[0],mx.inputs[1]);n.links.new(gl.outputs[0],mx.inputs[2]);o=next(x for x in n.nodes if x.type=='OUTPUT_MATERIAL');n.links.new(mx.outputs[0],o.inputs[0]);MT['kaca']=m
    m=bahan('beton',(.42,.41,.39),.8);q=N(m,'ShaderNodeTexNoise',i_Scale=3,i_Detail=9);L(m,koor(m),q.inputs['Vector']);L(m,pita(m,q.outputs[0],(.3,(.34,.33,.315)),(.7,(.50,.49,.47))),P(m).inputs['Base Color']);bump(m,q.outputs[0],.15,.01);MT['beton']=m
    m=bahan('aspal',(.06,.06,.063),.85);q=N(m,'ShaderNodeTexNoise',i_Scale=140,i_Detail=3);L(m,koor(m,k='Generated',sk=(8,2,1)),q.inputs['Vector']);bump(m,q.outputs[0],.5,.01);MT['aspal']=m
    m=bahan('teraso',(.74,.71,.66),.22);v=N(m,'ShaderNodeTexVoronoi',i_Scale=34);g=N(m,'ShaderNodeNewGeometry');L(m,g.outputs['Position'],v.inputs['Vector']);sx=N(m,'ShaderNodeSeparateXYZ');L(m,v.outputs['Color'],sx.inputs[0]);L(m,pita(m,sx.outputs[0],(0,(.76,.73,.68)),(.72,(.78,.75,.70)),(.74,(.55,.36,.26)),(.86,(.60,.58,.54)),(1,(.35,.36,.33))),P(m).inputs['Base Color']);MT['teraso']=m
    for k,w in dict(linen=(.66,.60,.50),hijau=(.10,.17,.115),terak=(.50,.20,.10),krem=(.78,.73,.64),abu=(.33,.33,.32),kuning=(.72,.44,.12)).items():
        m=bahan(k,w,.95,0,Sheen_Weight=.35);q=N(m,'ShaderNodeTexNoise',i_Scale=260,i_Detail=3);L(m,koor(m),q.inputs['Vector']);bump(m,q.outputs[0],.35,.003);MT[k]=m
    m=bahan('rotan',(.50,.32,.16),.6);w=N(m,'ShaderNodeTexWave',i_Scale=45,i_Distortion=1.5);L(m,koor(m),w.inputs['Vector']);bump(m,w.outputs[1],.7,.004);MT['rotan']=m
    for k,a,b in(('daun',(.035,.11,.02),(.12,.27,.05)),('daun2',(.02,.085,.03),(.05,.17,.055)),('rumput',(.05,.14,.022),(.15,.29,.06))):
        m=bahan(k,a,.45);oi=N(m,'ShaderNodeNewGeometry');L(m,pita(m,oi.outputs['Random Per Island'],(0,a),(1,b)),P(m).inputs['Base Color']);P(m).inputs['Transmission Weight'].default_value=0;P(m).inputs['Subsurface Weight'].default_value=.0
        n=m.node_tree;t=n.nodes.new('ShaderNodeBsdfTranslucent');t.inputs[0].default_value=(b[0]*1.5,b[1]*1.5,b[2],1);mx=n.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=.38;o=next(x for x in n.nodes if x.type=='OUTPUT_MATERIAL');n.links.new(P(m).outputs[0],mx.inputs[1]);n.links.new(t.outputs[0],mx.inputs[2]);n.links.new(mx.outputs[0],o.inputs[0]);MT[k]=m
    MT['batang']=kayu('batang',(.11,.075,.05),(.22,.165,.115),(6,6,1.2),.9)
    MT['tanah']=bahan('tanah',(.07,.045,.03),.95)
    MT['tirai']=bahan('tirai',(.86,.84,.79),.9);n=MT['tirai'].node_tree;t=n.nodes.new('ShaderNodeBsdfTranslucent');t.inputs[0].default_value=(.9,.87,.8,1);tr=n.nodes.new('ShaderNodeBsdfTransparent');m1=n.nodes.new('ShaderNodeMixShader');m1.inputs[0].default_value=.55;m2=n.nodes.new('ShaderNodeMixShader');m2.inputs[0].default_value=.22;o=next(x for x in n.nodes if x.type=='OUTPUT_MATERIAL');n.links.new(P(MT['tirai']).outputs[0],m1.inputs[1]);n.links.new(t.outputs[0],m1.inputs[2]);n.links.new(m1.outputs[0],m2.inputs[1]);n.links.new(tr.outputs[0],m2.inputs[2]);n.links.new(m2.outputs[0],o.inputs[0])
    MT['kuningan']=bahan('kuningan',(.62,.42,.17),.25,1)
    MT['keramik']=bahan('keramik',(.72,.69,.63),.25)
def K(x0,x1,y0,y1,z0,z1,m,bv=.006):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.scale=(abs(x1-x0),abs(y1-y0),abs(z1-z0));bpy.ops.object.transform_apply(location=False,scale=True)
    if bv:b=o.modifiers.new('b','BEVEL');b.width=min(bv,min(o.dimensions)*.3);b.segments=2
    return tambah(o,MT[m] if isinstance(m,str) else m)
def bantal(x,y,z,w,d,h,m,rot=(0,0,0),em=.35):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,scale=True);o.rotation_euler=rot
    b=o.modifiers.new('b','BEVEL');b.width=min(w,d,h)*em;b.segments=3;s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=3
    t=bpy.data.textures.new('t','CLOUDS');t.noise_scale=.22;q=o.modifiers.new('d','DISPLACE');q.texture=t;q.strength=.022;q.texture_coords='GLOBAL';bpy.ops.object.shade_smooth();return tambah(o,MT[m])
def tabung(x,y,z0,z1,r,m,r2=None,n=40):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=z1-z0,location=(x,y,(z0+z1)/2));o=bpy.context.object;bpy.ops.object.shade_auto_smooth(angle=.7);return tambah(o,MT[m] if isinstance(m,str) else m)
def lathe(prof,x,y,z,m,n=48):
    o=kisi('l',n,len(prof)-1,lambda u,v:(prof[round(v*(len(prof)-1))][0]*math.cos(u*2*math.pi),prof[round(v*(len(prof)-1))][0]*math.sin(u*2*math.pi),prof[round(v*(len(prof)-1))][1]));o.location=(x,y,z);return tambah(o,MT[m] if isinstance(m,str) else m)
def batang(a,b,r,m='batang',r2=None):
    a,b=Vector(a),Vector(b);d=b-a;bpy.ops.mesh.primitive_cone_add(vertices=10,radius1=r,radius2=r2 or r,depth=d.length,location=(a+b)/2,rotation=d.to_track_quat('Z','Y').to_euler());o=bpy.context.object;bpy.ops.object.shade_smooth();return tambah(o,MT[m] if isinstance(m,str) else m)
# ---------- tanaman ----------
def helai(V,F,p,d,up,l,w,lk=.25,n=3):
    d=d.normalized();s=d.cross(up).normalized();nn=s.cross(d);i0=len(V)
    for i in range(n+1):
        t=i/n;c=p+d*l*t-Vector((0,0,1))*lk*l*t*t;ww=w*max(.02,math.sin(math.pi*min(1,t*.9+.1))**.8)
        V.append(c-s*ww/2+nn*ww*.12);V.append(c+s*ww/2+nn*ww*.12)
    for i in range(n):a=i0+i*2;F.append((a,a+1,a+3,a+2))
def jala(n,V,F,m):
    me=bpy.data.meshes.new(n);me.from_pydata([tuple(v) for v in V],[],F);me.update();me.shade_smooth();o=bpy.data.objects.new(n,me);bpy.context.scene.collection.objects.link(o);return tambah(o,MT[m])
def rv(s=1):return Vector((random.gauss(0,s),random.gauss(0,s),random.gauss(0,s)))
def pohon(x,y,t=6,r=2.2,daun=9000,m='daun',z=0,ld=.15):
    top=Vector((x+random.uniform(-.3,.3),y+random.uniform(-.3,.3),z+t*.52));batang((x,y,z),top,.045*t**.75,'batang',.026*t**.75);bl=[]
    for i in range(9):
        a=i*2.4+random.random();q=top+Vector((math.cos(a)*r*random.uniform(.3,.85),math.sin(a)*r*random.uniform(.3,.85),random.uniform(.1,.95)*r));batang(top-Vector((0,0,random.uniform(0,.6))),q,.035*t**.5,'batang',.012);bl.append((q,r*random.uniform(.38,.62)))
    V,F=[],[]
    for i in range(daun):
        c,rr=bl[i%len(bl)];d=rv().normalized();p=c+Vector((d.x*rr,d.y*rr,d.z*rr*.72))*random.random()**.36;helai(V,F,p,(d+rv(.6)+Vector((0,0,-.15))),Vector((0,0,1)),ld*random.uniform(.7,1.3),ld*.5,.2,2)
    return jala('pohon',V,F,m)
def semak(x,y,r=.5,n=900,m='daun2',z=0,ld=.12,h=.8):
    V,F=[],[]
    for i in range(n):
        d=rv().normalized();d.z=abs(d.z);p=Vector((x,y,z))+Vector((d.x*r,d.y*r,d.z*r*h))*random.random()**.4;helai(V,F,p,d+rv(.45),Vector((0,0,1)),ld*random.uniform(.7,1.3),ld*.42,.2,2)
    return jala('semak',V,F,m)
def besar(x,y,z=0,n=16,l=1.1,w=.34,m='daun2',tegak=1.2,lk=.55):   # tanaman daun lebar
    V,F=[],[];V2,F2=[],[]
    for i in range(n):
        a=i*2.4+random.random()*.5;e=random.uniform(.55,1.35)*tegak;d=Vector((math.cos(a),math.sin(a),e)).normalized();h=l*random.uniform(.45,1);p=Vector((x,y,z));q=p+d*h;helai(V2,F2,p,d,Vector((0,0,1)),h,.02,.05,3);dd=Vector((d.x,d.y,d.z*.35));helai(V,F,q,dd,Vector((0,0,1)),l*random.uniform(.6,.95),w*random.uniform(.8,1.15),lk,7)
    jala('tangkai',V2,F2,m);return jala('besar',V,F,m)
def rumput(x0,x1,y0,y1,z=0,rap=1500,t=.07):
    pet=[]
    for k in range(3):
        V,F=[],[]
        for i in range(rap):
            p=Vector((random.random(),random.random(),0));d=Vector((random.gauss(0,.4),random.gauss(0,.4),1)).normalized();s=Vector((d.y,-d.x,0)).normalized()*.0045 if abs(d.x)+abs(d.y)>.001 else Vector((.0045,0,0));h=t*random.uniform(.5,1.3);i0=len(V);V+= [p-s,p+s,p+d*h];F.append((i0,i0+1,i0+2))
        o=jala('petak',V,F,'rumput');o.location=(0,0,-50);pet.append(o)
    nx,ny=math.ceil(x1-x0),math.ceil(y1-y0)
    for i in range(nx):
        for j in range(ny):
            o=bpy.data.objects.new('r',random.choice(pet).data);bpy.context.scene.collection.objects.link(o);o.location=(x0+i*(x1-x0)/nx,y0+j*(y1-y0)/ny,z);o.scale=((x1-x0)/nx,(y1-y0)/ny,1)
    K(x0,x1,y0,y1,z-.12,z,'tanah',0)
def pot(x,y,z,r=.22,h=.42,m='terak'):
    lathe([(0,0),(r*.72,0),(r*.98,h*.8),(r,h),(r*.9,h),(r*.86,h*.86),(0,h*.86)],x,y,z,m);return z+h*.86
# ---------- jendela, kisi ----------
def kusen(x0,x1,y,z0,z1,n=2,arah='x',t=.05,kaca=True):
    f=lambda a0,a1,b0,b1,c0,c1,m,bv=.004:K(a0,a1,b0,b1,c0,c1,m,bv) if arah=='x' else K(b0,b1,a0,a1,c0,c1,m,bv)
    f(x0,x1,y-t/2,y+t/2,z0,z0+t,'hitam');f(x0,x1,y-t/2,y+t/2,z1-t,z1,'hitam')
    for i in range(n+1):
        q=x0+(x1-x0)*i/n;q=min(max(q,x0+t/2),x1-t/2);f(q-t/2,q+t/2,y-t/2,y+t/2,z0,z1,'hitam')
    if kaca:f(x0+t,x1-t,y-.004,y+.004,z0+t,z1-t,'kaca',0)
def bilah(x0,x1,y,z0,z1,jr=.13,w=.045,d=.12,m='kayu',arah='x'):
    n=int((x1-x0)/jr)
    for i in range(n+1):
        q=x0+(x1-x0)*i/n
        if arah=='x':K(q-w/2,q+w/2,y-d/2,y+d/2,z0,z1,m,.004)
        else:K(y-d/2,y+d/2,q-w/2,q+w/2,z0,z1,m,.004)
def lampuA(p,ke,e,sz,c=(1,.72,.42)):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=sz;l.color=c;o=bpy.data.objects.new('l',l);bpy.context.scene.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(ke)-Vector(p)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;return o
def lampuP(p,e,r=.06,c=(1,.70,.40)):
    l=bpy.data.lights.new('p','POINT');l.energy=e;l.shadow_soft_size=r;l.color=c;o=bpy.data.objects.new('p',l);bpy.context.scene.collection.objects.link(o);o.location=p;return o

# ---------- benda kecil ----------
def buku(x,y,z,n,tebal=(.018,.045),arah='y',tinggi=(.17,.27)):
    q=0
    for i in range(n):
        d=random.uniform(*tebal);h=random.uniform(*tinggi);m=random.choice(('krem','terak','hijau','abu','kuning','keramik','linen'))
        if arah=='y':K(x,x+.18,y+q,y+q+d,z,z+h,m,.002);K(x+.175,x+.182,y+q+d*.2,y+q+d*.8,z+h*.72,z+h*.76,'kuningan',0)
        else:K(x+q,x+q+d,y,y+.18,z,z+h,m,.002)
        q+=d+.0025
    return q
def tumpuk(x,y,z,n,rot=.1):
    for i in range(n):
        h=random.uniform(.018,.035);o=K(-.13,.13,-.09,.09,-h/2,h/2,random.choice(('krem','terak','hijau','abu','linen')),.002);o.location=(x,y,z+h/2);o.rotation_euler=(0,0,random.uniform(-rot,rot)*3);z+=h
    return z
def bingkai(x,y,z,w,h,arah,sd=1,m='oak'):
    sn=bahan('seni%d'%sd,(.8,.74,.62),.9);v=N(sn,'ShaderNodeTexNoise',i_Scale=1.9,i_Detail=.6);L(sn,koor(sn,sk=(1,1,1)),v.inputs['Vector']);mp=next(n for n in sn.node_tree.nodes if n.type=='MAPPING');mp.inputs['Location'].default_value=(sd*3.7,sd*1.3,sd)
    a,b,c=[((.82,.76,.65),(.42,.14,.07),(.09,.17,.12)),((.86,.82,.74),(.65,.40,.12),(.20,.24,.27)),((.80,.72,.60),(.10,.17,.12),(.50,.20,.10))][sd%3]
    L(sn,pita(sn,v.outputs[0],(0,a),(.45,a),(.455,b),(.54,b),(.545,c)),P(sn).inputs['Base Color'])
    f=(lambda a0,a1,d0,d1,c0,c1,mm:K(x+d0,x+d1,y+a0,y+a1,z+c0,z+c1,mm,.002)) if arah=='x' else (lambda a0,a1,d0,d1,c0,c1,mm:K(x+a0,x+a1,y-d1,y-d0,z+c0,z+c1,mm,.002))
    f(-w/2,w/2,0,.02,-h/2,h/2,'putih');f(-w/2+.07,w/2-.07,.02,.023,-h/2+.07,h/2-.07,sn)
    for q in((-w/2,-w/2+.022,-h/2,h/2),(w/2-.022,w/2,-h/2,h/2),(-w/2,w/2,-h/2,-h/2+.022),(-w/2,w/2,h/2-.022,h/2)):f(q[0],q[1],0,.035,q[2],q[3],m)
def keranjang(x,y,z,r=.2,h=.3):
    lathe([(0,0),(r*.8,0),(r,h*.5),(r*.92,h),(r*.86,h),(r*.93,h*.5),(r*.75,.02),(0,.02)],x,y,z,'rotan')
    for i in range(9):
        t=i/8;rr=r*(.8+.2*math.sin(t*2.2));bpy.ops.mesh.primitive_torus_add(major_radius=rr*1.0,minor_radius=.009,major_segments=48,minor_segments=6,location=(x,y,z+t*h));tambah(bpy.context.object,MT['rotan'])
def monstera(x,y,z,n=11,l=1.0,s=.42):   # daun berbelah, dengan tangkai melengkung
    V,F=[],[];V2,F2=[],[]
    for i in range(n):
        a=i*2.4+random.random()*.6;e=random.uniform(.7,1.7);d=Vector((math.cos(a),math.sin(a),e)).normalized();h=l*random.uniform(.55,1.05);p=Vector((x,y,z));helai(V2,F2,p,d,Vector((0,0,1)),h,.017,.10,6);q=p+d*h-Vector((0,0,.10*h))
        dd=Vector((d.x,d.y,-.12)).normalized();sd=dd.cross(Vector((0,0,1))).normalized();up=sd.cross(dd);ss=s*random.uniform(.75,1.15)
        def tt(u,v):return q+dd*(u*ss*1.15)+sd*(v*ss)+up*(-.32*u*u*ss-.35*abs(v)*ss*.5)
        for sg in(-1,1):
            i0=len(V);N1=26
            for k in range(N1+1):
                t=k/N1;ww=.52*math.sin(math.pi*min(1,t*.86+.14))**.75;ce=1-.55*max(0,math.sin(t*math.pi*7.2))**6*(t>.12)*(t<.9);V.append(tt(t-.12*(1-t)*(1 if t<.12 else 0),0));V.append(tt(t+.03,sg*ww*.5*ce));V.append(tt(t+.09*ce,sg*ww*ce))
            for k in range(N1):
                a0=i0+k*3
                for j in(0,1):F.append((a0+j,a0+j+1,a0+j+4,a0+j+3))
    jala('tk',V2,F2,'daun2');return jala('monstera',V,F,'daun2')
def gelas(x,y,z,h=.11,r=.034):lathe([(0,0),(r*.86,0),(r,h),(r*.94,h),(r*.8,.008),(0,.008)],x,y,z,'kaca',28)
def piring(x,y,z,r=.13,m='keramik'):return lathe([(0,0),(r*.6,0),(r,.018),(r*.97,.022),(r*.6,.006),(0,.006)],x,y,z,m)
def lilin(x,y,z,h=.12):tabung(x,y,z,z+h,.03,'krem');tabung(x,y,z+h,z+h+.012,.002,'hitam')
def selimut(x0,x1,y0,y1,f,m):
    o=kisi('sl',90,70,lambda u,v:(x0+(x1-x0)*u,y0+(y1-y0)*v,f(u,v)+.008*fbm(u*7,v*7,2)));tambah(o,MT[m]);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.016;return o

# ================= LUAR =================
def fasad(malam):
    e=[]
    K(-5,5,0,10,0,.15,'beton')                                   # pelat
    K(-5,-4.82,0,10,.15,3.05,'plester');K(4.75,5.02,-.5,10,.15,6.9,'bata',0)   # dinding samping
    K(-4.8,4.75,9.8,10,.15,6.3,'plester');K(-1.55,-1.4,1.6,9.8,.15,3.05,'plester')
    K(-1.4,4.75,1.6,1.72,2.65,3.05,'plester')
    kusen(.35,4.7,1.66,.17,2.65,3);K(-.95,.2,1.6,1.7,.17,2.62,'kayu')         # kaca geser dan pintu
    for z in(.7,1.2,1.7,2.2):K(-.95,.2,1.585,1.6,z,z+.012,'hitam',0)
    K(.06,.1,1.52,1.56,.95,1.75,'kuningan');K(-1.4,-.95,1.6,1.72,.15,2.65,'plester');K(.2,.35,1.6,1.72,.15,2.65,'plester')
    bilah(-4.8,-1.6,9.0,.15,3.05,.16)                            # belakang garasi
    # lantai dua: kotak putih menjorok
    K(-5.02,4.75,-.55,10,3.05,3.33,'plester');K(-5.02,-4.8,-.55,10,3.33,6.3,'plester');K(-5.02,4.75,-.55,10,6.08,6.3,'plester')
    bilah(-4.75,-.35,-.42,3.33,6.08,.125,.045,.13);kusen(-4.7,-.4,.05,3.4,6.05,4);K(-.35,-.15,-.55,3.0,3.33,6.08,'plester')
    kusen(-.1,4.7,1.3,3.38,6.05,4);K(-.15,4.75,-.5,1.3,3.33,3.36,'kayux')
    K(-.15,4.75,-.5,-.484,3.36,4.35,'kaca',0);K(-.15,4.75,-.52,-.465,4.35,4.4,'hitam')
    # atap pelana
    a=R(17);
    for s,y0 in((1,-1.25),(-1,10.6)):
        l=(4.68-(-1.25))/math.cos(a)+.03;bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(10.9,l,.12);bpy.ops.object.transform_apply(scale=True);o.rotation_euler=(a*s,0,0);ym=(y0+4.68)/2;o.location=(-.05,ym,6.42+abs(4.68-y0)/2*math.tan(a));tambah(o,MT['atap'])
        for i in range(17):
            q=o.copy();q.data=o.data.copy();bpy.context.scene.collection.objects.link(q);q.scale=(.0045,1,1.5);q.location=(-5.4+i*.67,ym,o.location.z+.02)
    K(-5.35,5.25,-1.2,-1.1,6.33,6.52,'hitam');K(-5.3,5.2,-1.1,.0,6.32,6.36,'kayux')
    K(-4.8,4.75,4.0,5.3,6.3,7.7,'plester')
    # isi yang kelihatan dari luar
    K(-1.4,4.75,1.7,9.8,.15,.17,'teraso',0);K(-1.4,4.75,7.0,7.1,.17,3.05,'krem');bantal(2.6,5.6,.55,2.4,.9,.5,'hijau');bantal(2.6,6.0,.9,2.4,.3,.6,'hijau');K(1.7,3.4,3.9,4.7,.42,.47,'oak')
    besar(4.1,2.6,.55,12,.9,.26);pot(4.1,2.6,.17,.24,.42);K(-.15,4.75,6,6.1,3.33,6.08,'krem');K(-4.8,-.35,5,5.1,3.33,6.08,'krem')
    for x in(.6,2.3,4.0):
        z=pot(x,-.2,3.36,.2,.36,'keramik');besar(x,-.2,z,12,.55,.15,'daun2',1.1,.9)
    # tanaman gantung di balkon
    V,F=[],[]
    for i in range(900):
        x=random.uniform(-.1,4.7);p=Vector((x,-.56,3.36-random.random()**1.6*.9*(.6+.5*math.sin(x*3))));helai(V,F,p,rv()+Vector((0,-.8,-.4)),Vector((0,0,1)),.1,.055,.2,2)
    jala('gantung',V,F,'daun')
    # mobil sederhana di garasi
    c=bahan('cat',(.05,.10,.085),.22,.3,Coat_Weight=1);bantal(-3.15,4.4,.78,1.75,4.2,.72,'hijau',em=.22).data.materials[0]=c;b=bantal(-3.15,4.8,1.32,1.5,2.4,.66,'hijau',em=.34);b.data.materials[0]=bahan('kacamobil',(.012,.014,.016),.06,0,Coat_Weight=1)
    for x in(-3.95,-2.35):
        for y in(3.1,5.8):
            q=tabung(x,y,0,.2,.33,'hitam');q.rotation_euler=(0,R(90),0);q.location=(x,y,.48)
    if malam:
        for p,en,sz in(((1.8,3.4,2.95),170,2.6),((2.2,5.8,2.9),110,2),((2.4,3.2,5.95),130,2.4),((-2.6,2.5,5.95),120,2.4),((-3.2,4.5,2.98),60,1.6)):lampuA(p,(p[0],p[1],0),en,sz)
        em=sinar('bohlam',(1,.68,.36),28)
        for x in(-1.18,4.55):K(x-.05,x+.05,1.52,1.6,1.95,2.25,em,.01);lampuP((x,1.35,2.1),14)
        for x,y in((1.2,-3.2),(3.2,-1.6),(-.6,-1.5)):tabung(x,y,.0,.42,.035,'hitam');tabung(x,y,.42,.5,.05,em);lampuP((x,y,.6),7)
def rinci_luar(malam):
    for x in range(12):K(-4.9,-1.5,-4.9+x*.8-.004+.4,-4.9+x*.8+.004+.4,.058,.0605,'hitam',0) if x<6 else None
    K(-3.205,-3.195,-4.9,0,.058,.0605,'hitam',0)
    for i in range(60):K(-60+i*2,-60+i*2+.008,-6.0,-4.9,.045,.0515,'hitam',0)
    for i in range(30):K(-60+i*4,-60+i*4+2,-9.8,-9.7,-.02,-.016,'krem',0)
    batang((-4.95,-.62,6.3),(-4.95,-.62,.1),.045,'hitam');bpy.context.object.location.x=-5.09      # talang tegak
    K(-1.36,-.98,1.56,1.6,1.62,1.86,'hitam',.004);
    for i,x in enumerate((-1.29,-1.17)):K(x,x+.018,1.548,1.56,1.67,1.81,'kuningan',.001)
    K(-1.12,-1.05,1.548,1.56,1.67,1.69,'kuningan',.001)
    K(-.92,.17,.9,1.5,.15,.172,'abu',.006);zt=pot(-1.2,1.25,.15,.17,.3,'hitam');besar(-1.2,1.25,zt,15,.55,.09,'daun',2.6,.25)
    K(1.5,1.9,-4.82,-4.5,.55,1.0,'hitam',.01);K(1.56,1.84,-4.83,-4.82,.86,.875,'kuningan',0)                    # kotak surat
    # sepeda di garasi
    for y,z in((1.35,.5),(2.4,.5)):bpy.ops.mesh.primitive_torus_add(major_radius=.32,minor_radius=.018,location=(-4.55,y,z),rotation=(0,R(90),0));tambah(bpy.context.object,MT['hitam'])
    for a,b in(((1.35,.5),(1.6,1.0)),((1.6,1.0),(2.2,1.05)),((1.75,.55),(1.55,.95)),((1.75,.55),(2.22,1.0)),((2.4,.5),(2.18,1.18)),((1.35,.5),(1.75,.55))):batang((-4.55,a[0],a[1]),(-4.55,b[0],b[1]),.017,'terak')
    K(-4.6,-4.5,1.48,1.72,1.05,1.09,'hitam',.02);batang((-4.78,2.17,1.18),(-4.32,2.17,1.18),.013,'hitam')
    # balkon: kursi, tirai di dalam
    for x in(1.35,):bantal(x,.35,3.72,.6,.6,.14,'krem',em=.4);bantal(x,.62,3.98,.6,.14,.46,'krem',em=.4);K(x-.3,x+.3,.05,.65,3.6,3.65,'oak');[batang((x+a,b,3.36),(x+a,b,3.62),.014,'oak') for a in(-.27,.27) for b in(.1,.6)]
    tabung(1.95,.4,3.36,3.78,.018,'hitam');tabung(1.95,.4,3.78,3.8,.18,'oak')
    for x0,x1,y,z0,z1 in((-.02,.7,1.5,3.4,6.0),(4.0,4.65,1.5,3.4,6.0),(.45,1.0,1.85,.2,2.62),(4.1,4.62,1.85,.2,2.62)):
        o=kisi('t',110,8,lambda u,v,x0=x0,x1=x1,y=y,z0=z0,z1=z1:(x0+(x1-x0)*u,y+.04*math.sin(u*55),z0+(z1-z0)*v));tambah(o,MT['tirai'])
    bingkai(.7,6.98,1.75,.7,.9,'y',1);bingkai(1.6,5.99,4.9,.9,.7,'y',2);lathe([(.3,0),(.28,.06),(.16,.24),(.04,.3)],2.4,4.3,2.1,'rotan');batang((2.4,4.3,2.38),(2.4,4.3,3.0),.006,'hitam')
    # kerikil dan rumpun di tepi taman
    kk=[K(-.05,.05,-.05,.05,-.03,.03,m,.02) for m in('keramik','abu','krem')]
    for o in kk:o.location.z=-40
    for i in range(420):
        q=bpy.data.objects.new('k',random.choice(kk).data);bpy.context.scene.collection.objects.link(q);b=q.modifiers.new('b','BEVEL');b.width=.02;b.segments=2;q.location=(random.uniform(.28,.62),random.uniform(-4.75,1.4),.035);q.scale=[random.uniform(.35,.95)]*3;q.rotation_euler=[random.random()*3 for _ in'xyz']
    for i in range(11):besar(.95+random.random()*.4,-4.3+i*.5,.03,11,.3,.045,random.choice(('daun','daun2')),2.4,.4)
def luar(waktu,w,h,spp,nm,z=False):
    s=bersih();siap();malam=waktu=='senja'
    if malam:langit(s,-2.2,38,kuat=1.0,sun=False)
    else:langit(s,34,205,kuat=.085,aer=1.2)
    fasad(malam)
    # halaman dan jalan
    K(-60,60,-13.5,-6.2,-.1,-.02,'aspal',0);K(-60,60,-6.2,-6.0,-.1,.1,'beton');K(-60,60,-6.0,-4.9,-.1,.05,'beton',0)
    K(-4.9,-1.5,-4.9,0,-.06,.06,'beton',.01)
    rumput(-1.4,5,-4.9,1.5,.03)
    for i in range(6):K(-.95,.15,-4.55+i*.98,-3.8+i*.98,.05,.1,'beton',.02)
    K(1.4,5,-4.95,-4.8,.0,.55,'bata',0)
    for x in range(5):semak(1.8+x*.72,-4.45,.42,800,'daun2',.03,.1)
    rinci_luar(malam);random.seed(33);monstera(4.2,-2.5,.03,14,1.0,.42);besar(3.1,-.4,.03,12,.8,.24);semak(4.4,-.6,.5,900,'daun',.03);semak(1.1,.9,.32,500,'daun2',.03,.09)
    random.seed(21);pohon(3.0,-3.3,6.4,1.9,11000,'daun',.03,.14)
    # tetangga dan pepohonan belakang
    if True:
        for dx in(-10.7,10.7):
            for sx,(x0,x1,z0,z1,m) in enumerate(((-5,5,.15,3.1,'plester'),(-5,5,3.1,6.3,'putih'))):K(dx+x0,dx+x1,1.4 if sx==0 else -.4,10,z0,z1,m)
            K(dx-4.6,dx-.6,1.3,1.42,.2,2.7,'hitam');kusen(dx-.2,dx+4.6,1.36,.17,2.65,3);bilah(dx-4.6,dx-.4,-.45,3.4,6.0,.16);kusen(dx+.2,dx+4.6,-.42,3.6,5.8,3)
            for sg,y0 in((1,-1.25),(-1,10.6)):
                a=R(17);l=5.93/math.cos(a);bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(10.9,l,.12);o.rotation_euler=(a*sg,0,0);o.location=(dx,(y0+4.68)/2,6.42+abs(4.68-y0)/2*math.tan(a));tambah(o,MT['atap'])
            K(dx-5.6,dx+5.3,-4.9,1.4,-.08,.02,'tanah',0);K(dx-5.35,dx-5.0,-4.9,10,0,1.9,'bata',0);rumput(dx-1.4,dx+5,-4.9,1.3,.03,900)
            pohon(dx+(3.3 if dx<0 else -3.4),-2.7,6.2,2.0,8000,'daun2',.03,.16);[semak(dx+(1.4 if dx<0 else -4.6)+i*.7,-4.3,.45,700,'daun',.03,.11) for i in range(6)];besar(dx+(4.3 if dx<0 else -4.4),-1.2,.03,16,1.3,.36)
            if malam:lampuA((dx+2,3,2.9),(dx+2,3,0),120,2.4);lampuA((dx,3,5.9),(dx,3,3),110,2.4)
        for i in range(12):pohon(-26+i*4.9+random.uniform(-1,1),15+random.random()*7,9+random.random()*3,3.2,4200,random.choice(('daun','daun2')),0,.3)
        K(-60,60,10,60,-.1,-.02,'tanah',0)
    kamera((-3.6,-14.2,1.7),(.15,2,3.2),30);render(nm,w,h,spp,z,8,70,1.05 if malam else -.15)

# ================= RUANG KELUARGA =================
def taman_belakang(y0=7.2,jauh=True):
    K(-8,12,y0,y0+1.6,-.1,.0,'kayux',.0);rumput(-8,12,y0+1.6,y0+9,-.08,1300);K(-8,12,y0+9,y0+9.2,-.1,2.3,'bata',0)
    random.seed(5);pohon(-1.9,y0+5.0,5.6,1.9,9000,'daun',-.08,.15);pohon(5.6,y0+6.4,6.4,2.2,8000,'daun2',-.08,.17)
    for i in range(9):besar(-6+i*1.75,y0+8.3,-.08,13,random.uniform(1.0,1.7),.36,random.choice(('daun','daun2')))
    for i in range(12):semak(-7+i*1.5,y0+7.7,.5,650,random.choice(('daun','daun2')),-.08,.13)
    if jauh:
        for i in range(8):pohon(-14+i*5,y0+15+random.random()*3,9,3.2,3500,'daun2',0,.34)
def sofa(x,y,z,l,m='linen',arah=0):
    par=[];c=lambda *a,**k:par.append(bantal(*a,**k))
    n=round(l/.85)
    for a in(-l/2+.05,l/2-.05):
        for b_ in(-.36,.36):o=tabung(a,b_,0,.14,.022,'oak',.03);par.append(o)
    c(0,0,.24,l,.95,.24,m,em=.2)
    for i in range(n):c(-l/2+l/n*(i+.5),-.05,.45,l/n-.015,.82,.2,m,em=.32);c(-l/2+l/n*(i+.5),.36,.73,l/n-.03,.24,.5,m,rot=(R(-9),0,0),em=.36)
    c(-l/2-.1,0,.42,.2,.95,.5,m,em=.3);c(l/2+.1,0,.42,.2,.95,.5,m,em=.3)
    for o in par:
        v=Vector(o.location);v.rotate(Matrix.Rotation(arah,3,'Z'));o.location=v+Vector((x,y,z));o.rotation_euler.rotate_axis('Z',0);o.rotation_euler=(Matrix.Rotation(arah,3,'Z')@o.rotation_euler.to_matrix()).to_euler()
def ruang(jam,w,h,spp,nm,z=False):
    s=bersih();siap()
    if jam=='a':langit(s,17,62,kuat=.10,aer=1.4);ex=1.0;isi=70
    elif jam=='b':langit(s,56,28,kuat=.095);ex=1.45;isi=95
    elif jam=='c':langit(s,11,74,kuat=.17,aer=3.0,air=1.5);ex=1.25;isi=60
    else:langit(s,-5,40,kuat=.9,sun=False);ex=.85;isi=0
    X0,X1,Y1,Z=-3.3,3.5,7.0,3.15
    K(X0,X1,-3,Y1,-.1,0,'teraso',0);K(X0-.15,X0,-3,Y1,0,Z,'putih',0);K(X0,X1,-3.1,-3,0,Z,'putih',0)
    K(X0-.2,X1+.6,-3,Y1+1.35,Z,Z+.2,'putih',0)
    for i in range(11):K(X0,X1,-2.6+i*.95,-2.48+i*.95,Z-.16,Z,'kayux',.006)
    K(X0+.0,X1,-3,Y1,0,.0005,'teraso',0);K(X0+.05,X0+.066,-3,1.2,0,.09,'putih',.003);K(X0,X1,Y1-.02,Y1+.14,-.02,.012,'hitam',0);K(X0,X1,Y1-.06,Y1+.06,2.75,Z,'putih',0);kusen(X0+.02,X1-.02,Y1,.0,2.75,4)
    # dinding kanan: kisi kayu yang membelah cahaya
    K(X1,X1+.16,-3,1.0,0,Z,'putih',0);K(X1,X1+.16,1.0,6.1,2.72,Z,'putih',0);K(X1,X1+.16,6.1,Y1,0,Z,'putih',0);K(X1,X1+.16,1.0,6.1,0,.28,'putih',0)
    bilah(1.0,6.1,X1+.09,.28,2.72,.155,.04,.14,'kayu','y')
    # dinding kiri: bata, rak
    K(X0,X0+.05,1.2,5.9,0,Z-.16,'bata',0)
    for z_ in(.42,1.55,2.05):K(X0+.05,X0+.4,1.7,5.4,z_,z_+.05,'oak')
    K(X0+.05,X0+.45,1.7,5.4,.12,.42,'oak');
    for i in range(4):K(X0+.44,X0+.455,1.72+i*.925,2.62+i*.925,.14,.41,'oak',.004)
    random.seed(3)
    y_=1.76+buku(X0+.1,1.76,1.6,13);lathe([(0,0),(.05,0),(.075,.06),(.05,.13),(.03,.16),(.036,.18)],X0+.23,y_+.12,1.6,'terak');buku(X0+.1,3.72,1.6,15);lilin(X0+.2,4.5,1.6,.1);lilin(X0+.27,4.6,1.6,.15);bingkai(X0+.09,4.98,1.78,.24,.32,'x',2,'hitam')
    buku(X0+.1,1.8,2.1,9);tumpuk(X0+.22,2.5,2.1,4);keranjang(X0+.22,2.95,2.1,.13,.2);buku(X0+.1,3.75,2.1,18);K(X0+.08,X0+.34,4.62,4.95,2.1,2.28,'kayux',.01)
    tumpuk(X0+.25,1.95,.47,3);keranjang(X0+.26,5.12,.47,.13,.2);lathe([(0,0),(.05,0),(.08,.1),(.03,.24),(.035,.28)],X0+.25,2.35,.47,'hijau');semak(X0+.25,2.35,.16,110,'daun',.74,.08,1.6);lilin(X0+.3,2.62,.47,.09)
    for q in(2.72,4.88):K(X0+.12,X0+.24,q-.06,q+.06,.47,.78,'hitam',.012);tabung(X0+.24,q,.0,.004,.04,'abu').rotation_euler=(0,R(90),0)
    for i in range(4):tabung(X0+.46,2.17+i*.925,.27,.285,.012,'kuningan')
    lathe([(0,0),(.09,.0),(.14,.12),(.12,.26),(.05,.33),(.055,.38)],X0+.24,3.1,1.6,'keramik');bingkai(X0+.06,.35,1.75,.62,.84,'x',1);bingkai(X0+.06,6.35,1.7,.5,.68,'x',0);lathe([(0,0),(.12,0),(.16,.1),(.08,.2),(.09,.23)],X0+.22,3.4,2.1,'terak')
    K(X0+.055,X0+.075,3.0,4.6,.72,1.42,'hitam',.004)
    # karpet, sofa, meja
    m=bahan('karpet',(.62,.56,.46),1,0,Sheen_Weight=.4);wv=N(m,'ShaderNodeTexWave',i_Scale=1.15,i_Distortion=.4);L(m,koor(m),wv.inputs['Vector']);L(m,pita(m,wv.outputs[1],(.46,(.66,.60,.50)),(.54,(.50,.42,.33))),P(m).inputs['Base Color']);n=N(m,'ShaderNodeTexNoise',i_Scale=180);L(m,koor(m),n.inputs['Vector']);bump(m,n.outputs[0],.8,.012);K(-1.9,2.1,1.5,5.1,0,.022,m,.008);[batang((-1.88+i*.0398,yy,.012),(-1.88+i*.0398+random.uniform(-.012,.012),yy+(-.07 if yy<2 else .07),.004),.0035,'krem') for yy in(1.5,5.1) for i in range(101)]
    sofa(.35,5.35,0,3.1,'linen',0) if False else sofa(2.35,3.45,0,2.7,'linen',R(-90))
    for a,b,c,d in((2.55,2.5,'terak',.3),(2.55,4.35,'hijau',-.2),(2.5,4.05,'kuning',.15)):bantal(a,b,.78,.15,.46,.46,c,rot=(0,R(-16),d),em=.42)
    selimut(1.72,2.62,2.55,3.05,lambda u,v:.575+.03*math.sin(u*3)-max(0,.14-u)*2.6+.006*math.sin(v*40),'terak')
    for i in range(22):batang((1.735,2.56+i*.0225,.21),(1.73,2.56+i*.0225,.15),.0035,'terak')
    # lampu baca, meja kecil, pijakan
    tabung(2.75,5.35,.0,.02,.15,'hitam');tabung(2.75,5.35,.02,.5,.018,'hitam');tabung(2.75,5.35,.5,.525,.24,'oak');gelas(2.68,5.28,.525);tumpuk(2.82,5.42,.525,2);bantal(.95,5.05,.2,.62,.62,.36,'hijau',em=.42);keranjang(1.55,5.75,0,.23,.36);bantal(1.55,5.75,.36,.36,.36,.2,'krem',em=.45)
    tabung(.35,3.35,.33,.38,.56,'oak');tabung(.35,3.35,.0,.33,.2,'oak',.27);tabung(-.32,2.85,.24,.28,.32,'keramik');tabung(-.32,2.85,0,.24,.11,'keramik')
    tumpuk(.32,3.32,.38,3);K(.02,.36,3.52,3.76,.38,.392,'kayux',.004);lilin(.1,3.62,.392,.07);lilin(.2,3.66,.392,.11);lathe([(0,0),(.05,0),(.075,.05),(.045,.13),(.02,.17),(.026,.19)],.3,3.6,.392,'terak');semak(.3,3.6,.13,70,'daun',.56,.07,1.8);gelas(.58,3.12,.38);tumpuk(-.34,2.82,.28,2);lathe([(0,0),(.05,0),(.055,.075),(.048,.075),(.045,.01),(0,.01)],.62,3.55,.38,'keramik')
    # kursi rotan
    cx,cy=-1.25,4.75
    for a in(R(35),):
        T=Matrix.Translation((cx,cy,0))@Matrix.Rotation(R(152),4,'Z')
        for px,py in((-.32,-.3),(.32,-.3),(-.32,.32),(.32,.32)):batang(T@Vector((px*.95,py*.95,0)),T@Vector((px,py,.42 if py<0 else .85)),.017,'oak')
        for q in range(9):
            t=q/8;aa=math.pi*(t);batang(T@Vector((-.34,-.3+.62*t,.38)),T@Vector((.34,-.3+.62*t,.38)),.007,'rotan')
        for q in range(15):
            aa=math.pi*q/14;p0=Vector((.36*math.cos(aa),.05+.33*math.sin(aa),.38));p1=Vector((.43*math.cos(aa),.05+.4*math.sin(aa),.62+.3*math.sin(aa)));batang(T@p0,T@p1,.008,'rotan')
        for q in range(14):
            f=lambda k:Vector((.43*math.cos(math.pi*k/14),.05+.4*math.sin(math.pi*k/14),.62+.3*math.sin(math.pi*k/14)));batang(T@f(q),T@f(q+1),.016,'oak')
        o=bantal(0,0,0,.6,.58,.12,'krem',em=.4);o.location=T@Vector((0,.0,.45));o.rotation_euler=(0,0,R(152))
    # lampu gantung anyam dan lampu lantai
    lathe([(.36,0),(.35,.06),(.26,.24),(.12,.36),(.04,.39)],.35,3.35,2.0,'rotan');batang((.35,3.35,2.38),(.35,3.35,Z),.006,'hitam');nyala=jam=='d';b=sinar('b',(1,.66,.34),40 if nyala else .6);bpy.ops.mesh.primitive_uv_sphere_add(radius=.055,location=(.35,3.35,2.12));tambah(bpy.context.object,b)
    tabung(-2.55,6.25,0,.025,.17,'hitam');batang((-2.55,6.25,0),(-2.55,6.25,1.55),.011,'hitam');lp=bahan('kap',(.80,.74,.62),.9);n=lp.node_tree;t=n.nodes.new('ShaderNodeBsdfTranslucent');t.inputs[0].default_value=(.95,.8,.6,1);mx=n.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=.6;o=next(x for x in n.nodes if x.type=='OUTPUT_MATERIAL');n.links.new(P(lp).outputs[0],mx.inputs[1]);n.links.new(t.outputs[0],mx.inputs[2]);n.links.new(mx.outputs[0],o.inputs[0]);lathe([(.24,0),(.19,.34)],-2.55,6.25,1.42,lp)
    # tirai
    for x0,x1 in((X0+.1,X0+.75),(X1-.7,X1-.1)):
        o=kisi('tirai',160,24,lambda u,v:(x0+(x1-x0)*u,Y1-.2+.045*math.sin(u*62)+.012*math.sin(u*23+v*3),.03+v*2.72));tambah(o,MT['tirai'])
    zt=pot(-2.85,1.0,0,.23,.42);random.seed(12);monstera(-2.85,1.0,zt,12,.8,.36);zt=pot(2.95,6.3,0,.24,.44,'keramik');monstera(2.95,6.3,zt,13,1.0,.36);keranjang(-2.15,6.45,0,.2,.34);zq=pot(-1.7,6.55,0,.15,.26,'terak');besar(-1.7,6.55,zq,14,.45,.10,'daun',2.2,.3);zt=pot(X0+.24,5.15,2.1,.1,.16,'keramik');semak(X0+.27,5.15,.17,200,'daun',zt,.07)
    for a in(-.6,.6):
        for px in(-.26,.26):batang((1.0+a+px,7.9,.0),(1.0+a+px,7.9,.42),.014,'oak');batang((1.0+a+px,8.35,.0),(1.0+a+px,8.35,.8),.014,'oak')
        bantal(1.0+a,8.12,.44,.56,.5,.1,'krem',em=.4);bantal(1.0+a,8.36,.68,.54,.1,.36,'krem',em=.4)
    tabung(1.0,8.1,.0,.4,.02,'hitam');tabung(1.0,8.1,.4,.42,.19,'oak')
    taman_belakang()
    if nyala:
        lampuP((.35,3.35,2.08),95,.07);lampuP((-2.55,6.25,1.6),42,.08)
        for y in(.4,2.6,4.8):
            for x in(-1.8,1.9):lampuA((x,y,Z-.17),(x,y,0),13,.14)
        lampuA((X0+.42,3.5,2.6),(X0,3.5,1),16,.5);
        for x in(-2,1.5,5):lampuP((x,14.6,.5),30,.05)
    if isi:lampuA((-.2,-2.6,2.3),(.3,4,1.2),isi,4.6,(1,.9,.78))
    kamera((-1.55,-2.3,1.38),(.42,4.6,1.18),23);render(nm,w,h,spp,z,1.6,26,ex)

# ================= DAPUR =================
def dapur(w,h,spp,nm,z=False):
    s=bersih();siap();langit(s,27,58,kuat=.10,aer=1.3)
    K(-3.4,3.4,-3,4.2,-.1,0,'teraso',0);K(-3.55,-3.4,-3,4.2,0,3,'putih',0);K(-3.5,3.5,-3.1,-3,0,3,'putih',0);K(-3.6,3.6,-3,4.4,3,3.2,'putih',0)
    # belakang: keramik terakota, jendela panjang
    ub=bahan('ubin',(.45,.17,.085),.18,0,Coat_Weight=.6);b=N(ub,'ShaderNodeTexBrick',i_Scale=1,i_Mortar_Size=.004,i_Brick_Width=.075,i_Row_Height=.22);b.offset=0;g=N(ub,'ShaderNodeNewGeometry');sx=N(ub,'ShaderNodeSeparateXYZ');L(ub,g.outputs['Position'],sx.inputs[0]);cb=N(ub,'ShaderNodeCombineXYZ');L(ub,sx.outputs[0],cb.inputs[0]);L(ub,sx.outputs[2],cb.inputs[1]);L(ub,cb.outputs[0],b.inputs['Vector']);b.inputs['Color1'].default_value=(.52,.19,.09,1);b.inputs['Color2'].default_value=(.33,.10,.045,1);b.inputs['Mortar'].default_value=(.55,.48,.40,1);L(ub,b.outputs[0],P(ub).inputs['Base Color']);iv=N(ub,'ShaderNodeMath',operation='SUBTRACT');iv.inputs[0].default_value=1;L(ub,b.outputs['Fac'],iv.inputs[1]);bump(ub,iv.outputs[0],.5,.004)
    K(-3.4,3.4,4.2,4.35,0,1.25,ub,0);K(-3.4,3.4,4.2,4.35,2.25,3,'putih',0);K(-3.4,-2.9,4.2,4.35,1.25,2.25,'putih',0);K(2.9,3.4,4.2,4.35,1.25,2.25,'putih',0);kusen(-2.9,2.9,4.27,1.25,2.25,5)
    K(3.4,3.55,-3,-.2,0,3,'putih',0);K(3.4,3.55,3.4,4.2,0,3,'putih',0);K(3.4,3.55,-.2,3.4,2.7,3,'putih',0);bilah(-.2,3.4,3.48,0,2.7,.15,.04,.13,'kayu','y')
    for i in range(8):K(-3.4,3.4,-2.7+i*.95,-2.6+i*.95,2.86,3,'kayux')
    # kabinet belakang
    K(-3.4,3.4,3.58,4.2,.1,.86,'hijau',.004)
    for i in range(9):x=-3.4+i*6.8/9;K(x+.006,x+6.8/9-.006,3.555,3.58,.12,.845,'hijau',.004);K(x+.31,x+.45,3.53,3.555,.79,.805,'kuningan',.002)
    K(-3.4,3.4,3.53,4.2,.86,.9,'teraso',.004);K(-2.6,2.6,4.05,4.2,2.36,2.4,'oak')
    # meja pulau
    K(-1.5,1.5,1.2,2.15,.08,.88,'oak',.006)
    for i in range(26):x=-1.49+i*.119;K(x,x+.085,1.17,1.2,.08,.88,'oak',.01)
    K(-1.65,1.65,.92,2.25,.88,.935,'teraso',.008)
    for x in(-.95,0,.95):
        tabung(x,.55,.64,.69,.19,'oak')
        for a in range(4):q=R(45+a*90);batang((x+.13*math.cos(q),.55+.13*math.sin(q),.65),(x+.2*math.cos(q),.55+.2*math.sin(q),0),.012,'hitam')
        lathe([(.2,0),(.19,.03),(.13,.16),(.03,.2)],x,1.6,1.82,'terak');batang((x,1.6,2.0),(x,1.6,2.9),.005,'hitam');bpy.ops.mesh.primitive_uv_sphere_add(radius=.04,location=(x,1.6,1.87));tambah(bpy.context.object,sinar('b'+str(x),(1,.7,.4),14));lampuP((x,1.6,1.8),9,.05)
    # benda kecil
    lathe([(0,0),(.09,0),(.2,.07),(.23,.11),(.215,.11),(.18,.07),(0,.02)],-.55,1.55,.935,'keramik');jk=bahan('jeruk',(.85,.33,.03),.45)
    for a in range(5):bpy.ops.mesh.primitive_uv_sphere_add(radius=.058,location=(-.55+.085*math.cos(a*1.4),1.55+.085*math.sin(a*1.4),1.03+(a==4)*.05));bpy.ops.object.shade_smooth();tambah(bpy.context.object,jk)
    K(.35,.95,1.35,1.65,.935,.965,'oak',.01);rt=bantal(.62,1.5,1.01,.3,.13,.11,'krem',em=.45);rt.data.materials[0]=bahan('roti',(.45,.22,.08),.8)
    lathe([(0,0),(.05,0),(.07,.06),(.06,.16),(.03,.2),(.035,.23)],1.2,1.95,.935,'keramik');semak(1.2,1.95,.2,160,'daun',1.14,.1,1.4)
    for i,x in enumerate((-2.4,-2.05,-1.75)):lathe([(0,0),(.07,0),(.075,.14+i*.03),(.05,.18+i*.03),(.05,.2+i*.03),(0,.2+i*.03)],x,3.95,.9,('keramik','terak','oak')[i])
    # kompor, oven, cerobong, bak cuci, rak piring, bumbu
    K(-1.55,-.85,3.62,4.1,.9,.908,'hitam',.003);kr=bahan('cincin',(.12,.12,.125),.3)
    for q in((-1.38,3.76),(-1.02,3.76),(-1.38,3.97),(-1.02,3.97)):bpy.ops.mesh.primitive_torus_add(major_radius=.075,minor_radius=.0035,location=(q[0],q[1],.909));tambah(bpy.context.object,kr)
    lathe([(0,0),(.1,0),(.105,.13),(.1,.13),(.095,.01),(0,.01)],-1.38,3.97,.912,'hijau');lathe([(.107,0),(.107,.012),(.02,.03),(.018,.05),(0,.052)],-1.38,3.97,1.042,'hijau');batang((-1.27,3.97,1.01),(-1.12,3.97,1.02),.01,'oak')
    K(-1.5,-.9,3.545,3.56,.2,.72,'hitam',.004);batang((-1.45,3.52,.66),(-.95,3.52,.66),.009,'kuningan')
    K(-.12,.52,3.66,4.02,.88,.905,'abu',.02);K(-.08,.48,3.69,3.99,.9,.9065,'hitam',.02)
    for i in range(6):x=.72+i*.035;piring(x,3.9,1.02,.11).rotation_euler=(0,R(82),0)
    K(.66,.95,3.75,4.05,.9,.93,'oak',.006)
    for i in range(6):x=1.35+i*.1;lathe([(0,0),(.032,0),(.034,.07),(.026,.085),(.028,.1),(0,.1)],x,4.08,.9,('krem','terak','kuning','hijau','keramik','abu')[i],24)
    lathe([(0,0),(.055,0),(.06,.15),(.054,.15),(.05,.01),(0,.01)],2.1,4.0,.9,'keramik')
    for i in range(7):a=i*.9;batang((2.1+.02*math.cos(a),4.0+.02*math.sin(a),.92),(2.1+.065*math.cos(a),4.0+.06*math.sin(a),1.24+.03*(i%3)),.006,'oak' if i%2 else 'kayux')
    K(2.35,2.75,3.7,4.0,.9,1.12,'hitam',.02);K(2.39,2.62,3.695,3.7,.94,1.08,'abu',.002);bn=K(2.42,2.68,4.02,4.05,.9,1.22,'oak',.01);K(2.5,2.8,4.06,4.09,.9,1.16,'kayux',.01)
    for q in((-.22,1.06),(.62,1.0)):selimut(q[0]*0+2.95,3.12,3.515,3.53,lambda u,v:.5+v*.0+.3*(1-u),'krem') if False else None
    o=kisi('lap',30,30,lambda u,v:(-1.3+.24*u,3.505+.006*math.sin(u*14),.42+.25*v));tambah(o,MT['terak']);o.modifiers.new('s','SOLIDIFY').thickness=.006
    for i in range(3):K(-2.55+i*1.75,-2.35+i*1.75,3.98,4.18,2.4,2.4+.0,'oak',0) if False else None
    for i,x in enumerate((-1.4,-1.1,-.85,.9,1.2,1.45)):lathe([(0,0),(.06,0),(.075,.05+i%3*.03),(.045,.13+i%3*.03),(.05,.15+i%3*.03)],x,4.12,2.4,('terak','keramik','oak','hijau','krem','terak')[i])
    # meja pulau: alas makan, gelas, kain, lilin
    for x in(-1.15,1.25):K(x-.2,x+.2,.98,1.26,.935,.939,'linen',.001);piring(x,1.12,.939,.13);piring(x,1.12,.95,.09,'terak' if x<0 else 'hijau');gelas(x+.24,1.25,.935);batang((x-.17,1.03,.944),(x-.17,1.2,.944),.004,'kuningan');batang((x+.17,1.03,.944),(x+.17,1.2,.944),.004,'kuningan')
    lathe([(0,0),(.06,0),(.075,.08),(.06,.15),(.045,.17),(.05,.18)],.12,1.95,.935,'hijau');gelas(.32,1.98,.935);gelas(.42,1.9,.935);tumpuk(-1.2,1.9,.935,3)
    for q in range(3):K(.4+q*.06,.44+q*.06,1.36,1.62,.967,1.05,'krem',.012) if False else None
    zt=pot(2.75,3.3,0,.2,.38,'keramik');besar(2.75,3.3,zt,16,.6,.12,'daun',2.2,.3)
    for x in(-3.36,):bingkai(-3.39,2.9,1.75,.5,.68,'x',1);K(-3.39,-3.2,.2,1.5,1.55,1.59,'oak');buku(-3.37,.3,1.59,11);lathe([(0,0),(.06,0),(.09,.08),(.04,.18),(.045,.2)],-3.29,1.1,1.59,'terak')
    batang((.2,4.08,.9),(.2,4.08,1.2),.012,'kuningan');batang((.2,4.08,1.2),(.2,3.86,1.22),.012,'kuningan');batang((.2,3.86,1.22),(.2,3.86,1.12),.012,'kuningan')
    for i in range(3):z_=pot(-2.1+i*2.1,4.12,2.4,.08,.12,'keramik');semak(-2.1+i*2.1,4.1,.15,170,'daun',z_,.07)
    zt=pot(-2.95,1.9,0,.24,.44);random.seed(9);monstera(-2.95,1.9,zt,12,.85,.34)
    taman_belakang(4.6);kamera((-1.5,-2.35,1.45),(.2,2.4,1.13),25);lampuA((0,-2.7,2.3),(0,2.5,1.1),55,4.6,(1,.92,.82));render(nm,w,h,spp,z,1.6,22,1.2)
# ================= KAMAR =================
def kamar(w,h,spp,nm,z=False):
    s=bersih();siap();langit(s,24,-62,kuat=.10,aer=1.6)
    [K(-3+i*.15,-3+i*.15+.147,-3+((i*.37)%1.5)+j*1.5-1.5,-3+((i*.37)%1.5)+j*1.5-.003,-.03,0,'oak',.0015) for i in range(40) for j in range(6)];K(-3,3,-3,3.6,-.1,-.029,'hitam',0);K(-3.15,-3,-3,-.4,0,3,'putih',0);K(-3.15,-3,2.7,3.6,0,3,'putih',0);K(-3.15,-3,-.4,2.7,2.65,3,'putih',0);K(-3.15,-3,-.4,2.7,0,.12,'putih',0);bilah(-.4,2.7,-3.26,.1,2.65,.15,.04,.13,'kayu','y');kusen(-.4,2.7,-3.07,.12,2.65,3,'y')
    K(3,3.15,-3,3.6,0,3,'putih',0);K(-3,3,3.6,3.75,0,3,'plester',0);K(-3,3,-3.1,-3,0,3,'putih',0);K(-3.2,3.2,-3,3.7,3,3.2,'putih',0)
    for i in range(41):K(-2.98+i*.1493,-2.98+i*.1493+.1,3.55,3.6,0,1.25,'kayu',.012)
    K(-3,3,3.5,3.6,1.25,1.28,'oak')
    K(-1.05,1.15,1.35,3.45,.16,.32,'oak',.02);bantal(.05,2.4,.47,2.02,2.02,.3,'krem',em=.3);selimut(-1.12,1.22,1.28,2.75,lambda u,v:.665+.018*math.sin(u*9+v*5)+.012*math.sin(v*17+u*6)-(max(0,.07-u)+max(0,u-.93))*5.2-max(0,.09-v)*3.4,'linen')
    selimut(-1.14,1.24,1.42,1.98,lambda u,v:.695+.02*math.sin(u*11+v*3)+.004*math.sin(v*60)-(max(0,.075-u)+max(0,u-.925))*5.0,'terak')
    for i in range(24):batang((-1.135,1.44+i*.023,.33),(-1.14,1.44+i*.023,.27),.0035,'terak');batang((1.235,1.44+i*.023,.33),(1.24,1.44+i*.023,.27),.0035,'terak')
    bantal(.05,2.68,.7,2.06,.34,.08,'krem',em=.5)
    for x,c in((-.48,'krem'),(.58,'krem')):bantal(x,3.12,.83,.78,.24,.48,c,rot=(R(-24),0,0),em=.45)
    bantal(-.4,2.86,.8,.5,.2,.4,'hijau',rot=(R(-26),0,.06),em=.45);bantal(.5,2.86,.77,.62,.18,.32,'kuning',rot=(R(-26),0,-.05),em=.45)
    for x in(-1.5,1.62):
        tabung(x,3.1,.42,.46,.24,'oak');tabung(x,3.1,0,.42,.03,'hitam');batang((x,3.42,1.72),(x,3.3,1.72),.01,'kuningan');bpy.ops.mesh.primitive_uv_sphere_add(radius=.1,location=(x,3.25,1.62));bpy.ops.object.shade_smooth();tambah(bpy.context.object,sinar('bb'+str(x),(1,.74,.46),5));lampuP((x,3.05,1.6),8,.1)
    tumpuk(-1.55,3.05,.46,3);gelas(-1.4,3.18,.46);tumpuk(1.5,3.02,.46,2);K(.0-.75,.85,.62,1.0,.36,.42,'oak',.012);[K(q-.03,q+.03,.66,.96,0,.36,'hitam',.004) for q in(-.62,.72)];selimut(-.55,.05,.6,1.02,lambda u,v:.435-(max(0,.1-v)+max(0,v-.9))*2.6,'hijau');tumpuk(.5,.8,.42,3)
    K(2.42,3.0,.3,2.9,0,2.5,'oak',.004);[K(2.4,2.42,.31+i*.65,.31+i*.65+.63,.06,2.46,'oak',.004) for i in range(4)];[K(2.385,2.4,.88+i*1.3+j*.1,.9+i*1.3+j*.1,1.0,1.35,'kuningan',.002) for i in range(2) for j in(0,1)]
    lathe([(0,0),(.045,0),(.07,.08),(.03,.18),(.035,.2)],1.62,3.1,.46,'keramik');semak(1.62,3.1,.13,90,'daun',.66,.09,1.5);K(-1.62,-1.4,3.0,3.18,.46,.5,'hijau',.004)
    m=bahan('kpt',(.70,.65,.56),1,0,Sheen_Weight=.4);n=N(m,'ShaderNodeTexNoise',i_Scale=150);L(m,koor(m),n.inputs['Vector']);bump(m,n.outputs[0],.9,.015);K(-1.9,2.0,.2,2.2,0,.025,m,.01)
    lathe([(.3,0),(.29,.05),(.2,.19),(.05,.26)],.05,1.9,2.32,'rotan');batang((.05,1.9,2.56),(.05,1.9,3),.005,'hitam')
    zt=pot(-2.45,3.0,0,.24,.44);random.seed(4);monstera(-2.45,3.0,zt,12,.85,.33);keranjang(-1.98,.9,0,.2,.32);K(-3,3,3.53,3.55,0,.08,'oak',.002)
    bantal(-1.9,.1,.23,.55,.55,.42,'hijau',em=.35);o=kisi('tr',150,24,lambda u,v:(-2.86+.04*math.sin(u*60),2.05+.75*u,.03+v*2.85));tambah(o,MT['tirai'])
    K(-.45,.55,3.56,3.6,1.62,2.42,'oak');sn=bahan('seni',(.8,.74,.62),.9);v=N(sn,'ShaderNodeTexNoise',i_Scale=1.6,i_Detail=1);L(sn,koor(sn),v.inputs['Vector']);r=pita(sn,v.outputs[0],(.0,(.82,.76,.65)),(.46,(.82,.76,.65)),(.47,(.42,.14,.07)),(.56,(.42,.14,.07)),(.57,(.09,.17,.12)));L(sn,r,P(sn).inputs['Base Color']);K(-.41,.51,3.55,3.565,1.66,2.38,sn,0)
    for i in range(6):pohon(-6.5-random.random()*3,-2+i*1.5,4.5+random.random()*2,1.6,5000,random.choice(('daun','daun2')),-3,.17)
    kamera((1.95,-2.5,1.5),(-.35,2.3,.98),24);lampuA((1,-2.8,2.4),(0,2,1),28,4,(1,.92,.82));render(nm,w,h,spp,z,1.6,14,1.0)
if __name__=='__main__':
    m,*k=sys.argv[1:];w,h,sp=(2560,1600,int(os.environ.get('SPP',72))) if m=='jadi' else (480,300,14);pr='' if m=='jadi' else 'uji_'
    for q in k:
        z=m=='jadi'
        if q in('pagi','senja'):luar(q,w,h,sp,pr+'luar_'+q,z)
        elif q in 'abcd':ruang(q,w,h,sp,pr+'ruang_'+q,z and q=='a')
        elif q=='dapur':dapur(w,h,sp,pr+q,z)
        elif q=='kamar':kamar(w,h,sp,pr+q,z)
