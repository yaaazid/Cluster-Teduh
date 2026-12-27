import bpy,math,random,sys,os,time
from mathutils import Vector,noise,Matrix
R=math.radians
def bersih():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES'
    import addon_utils
    c=s.cycles;c.device='CPU';c.use_denoising=True
    try:c.denoiser='OPENIMAGEDENOISE'
    except Exception:pass
    c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.caustics_reflective=False;c.caustics_refractive=False;c.max_bounces=8;c.transparent_max_bounces=16;c.sample_clamp_indirect=6
    s.render.resolution_percentage=100;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
    s.render.image_settings.file_format='PNG'
    return s
def langit(s,el,rot,kuat=.1,sun=True,air=1,aer=1,oz=1,ukuran=.545,si=1,campur=None):
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;n=w.node_tree;b=n.nodes['Background'] if 'Background' in n.nodes else n.nodes.new('ShaderNodeBackground')
    t=n.nodes.new('ShaderNodeTexSky');t.sky_type='MULTIPLE_SCATTERING';t.sun_elevation=R(el);t.sun_rotation=R(rot);t.sun_disc=sun;t.air_density=air;t.aerosol_density=aer;t.ozone_density=oz;t.sun_size=R(ukuran);t.sun_intensity=si
    n.links.new(t.outputs[0],b.inputs[0]);b.inputs[1].default_value=kuat
    o=next((x for x in n.nodes if x.type=='OUTPUT_WORLD'),None) or n.nodes.new('ShaderNodeOutputWorld');n.links.new(b.outputs[0],o.inputs[0]);return n,t,b,o
def bahan(nama,warna=(.5,.5,.5),kasar=.5,logam=0,**k):
    m=bpy.data.materials.new(nama);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*warna,1);p.inputs['Roughness'].default_value=kasar;p.inputs['Metallic'].default_value=logam
    for a,v in k.items():p.inputs[a.replace('_',' ')].default_value=v
    return m
def N(m,t,**k):
    n=m.node_tree.nodes.new(t)
    for a,v in k.items():
        if a.startswith('i_'):n.inputs[a[2:].replace('_',' ')].default_value=v
        else:setattr(n,a,v)
    return n
def L(m,a,b):m.node_tree.links.new(a,b)
def pita(m,faktor,*stops):
    r=N(m,'ShaderNodeValToRGB');e=r.color_ramp.elements
    while len(e)<len(stops):e.new(.5)
    for q,(p,c) in zip(e,stops):q.position=p;q.color=(*c,1)
    L(m,faktor,r.inputs[0]);return r.outputs[0]
def kisi(nama,nx,ny,f):
    v=[];fc=[]
    for j in range(ny+1):
        for i in range(nx+1):v.append(f(i/nx,j/ny))
    for j in range(ny):
        for i in range(nx):a=j*(nx+1)+i;fc.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new(nama);me.from_pydata(v,[],fc);me.update();me.shade_smooth()
    o=bpy.data.objects.new(nama,me);bpy.context.scene.collection.objects.link(o);return o
def tambah(o,m=None):
    if m:
        o.data.materials.clear();o.data.materials.append(m)
    return o
def kamera(pos,ke,mm=35,f=None,fokus=None):
    c=bpy.data.cameras.new('c');c.lens=mm;o=bpy.data.objects.new('c',c);bpy.context.scene.collection.objects.link(o);o.location=pos
    o.rotation_euler=(Vector(ke)-Vector(pos)).to_track_quat('-Z','Y').to_euler();c.clip_end=200000
    if f:c.dof.use_dof=True;c.dof.aperture_fstop=f;c.dof.focus_distance=fokus or (Vector(ke)-Vector(pos)).length
    bpy.context.scene.camera=o;return o
def fbm(x,y,z=0,o=6,h=.9,l=2.1):return noise.fractal((x,y,z),h,l,o)
def ridged(x,y,z=0,o=7,h=.95):return noise.ridged_multi_fractal((x,y,z),h,2.1,o,1,2)
def render(nama,w,h,spp,dalam=False,dmin=1,dmax=100,exp=0):
    s=bpy.context.scene;s.render.resolution_x=w;s.render.resolution_y=h;s.cycles.samples=spp;s.view_settings.exposure=exp;s.render.filepath=os.path.abspath(nama+'.png')
    t=time.time();bpy.ops.render.render(write_still=True);print(nama,round(time.time()-t),'s',flush=True)
    if dalam:
        # peta kedalaman: ganti semua bahan dengan emisi 1/jarak
        m=bpy.data.materials.new('z');m.use_nodes=True;n=m.node_tree;n.nodes.clear();cd=n.nodes.new('ShaderNodeCameraData');a=n.nodes.new('ShaderNodeMapRange');a.clamp=True
        i=n.nodes.new('ShaderNodeMath');i.operation='DIVIDE';i.inputs[0].default_value=1;n.links.new(cd.outputs['View Z Depth'],i.inputs[1]);n.links.new(i.outputs[0],a.inputs[0]);a.inputs[1].default_value=1/dmax;a.inputs[2].default_value=1/dmin
        e=n.nodes.new('ShaderNodeEmission');n.links.new(a.outputs[0],e.inputs[0]);o=n.nodes.new('ShaderNodeOutputMaterial');n.links.new(e.outputs[0],o.inputs[0])
        s.view_layers[0].material_override=m;ow=s.world;s.world=None;s.cycles.samples=16;s.cycles.use_denoising=False;d=s.camera.data.dof.use_dof;s.camera.data.dof.use_dof=False
        vt,lk,ex=s.view_settings.view_transform,s.view_settings.look,s.view_settings.exposure
        s.view_settings.look='None';s.view_settings.view_transform='Raw';s.view_settings.exposure=0
        vis=[]
        for ob in s.objects:
            if ob.type=='VOLUME' or ob.get('kabut') or ob.type=='LIGHT':vis.append((ob,ob.hide_render));ob.hide_render=True
        s.render.filepath=os.path.abspath(nama+'_z.png');bpy.ops.render.render(write_still=True)
        for ob,v in vis:ob.hide_render=v
        s.view_layers[0].material_override=None;s.world=ow;s.cycles.use_denoising=True;s.camera.data.dof.use_dof=d;s.view_settings.view_transform=vt;s.view_settings.look=lk;s.view_settings.exposure=ex
