/* Foto berdimensi: foto + peta kedalaman = parallax dan fokus yang bisa dipindah.
   Transisinya kisi kayu: bilah tegak yang berputar, lubangnya tembus ke maket 3D di belakang. */
const Foto = (cv, kecil) => {
  const g = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, preserveDrawingBuffer: true });
  if (!g) return null;
  const VS = '#version 300 es\nin vec2 a;out vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0.,1.);}',
    HD = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform vec2 rs;
#define TAP ${kecil ? 22 : 34}
vec3 lin(vec3 c){c=pow(c,vec3(2.2));return c/(1.06-c*.94);}
vec3 dis(vec3 c){c=c*1.06/(1.+c*.94);return pow(max(c,0.),vec3(.4545));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float h1(float n){return fract(sin(n*91.7)*4375.5);}
`;
  const P = (fs, ...U) => {
    const p = g.createProgram();
    [
      [g.VERTEX_SHADER, VS],
      [g.FRAGMENT_SHADER, HD + fs],
    ].forEach(([t, s]) => {
      const h = g.createShader(t);
      g.shaderSource(h, s);
      g.compileShader(h);
      if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h));
      g.attachShader(p, h);
    });
    g.bindAttribLocation(p, 0, 'a');
    g.linkProgram(p);
    const l = {};
    ['rs', ...U].forEach((k) => (l[k] = g.getUniformLocation(p, k)));
    return { p, l };
  };
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  g.enableVertexAttribArray(0);
  g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);

  const pf = P(
    `uniform sampler2D A,B,Z;uniform vec2 cr,ms,sg;uniform float m,fd,ap,zm;
vec2 K(vec2 q){return (q-.5)*cr/zm+.5+sg;}
float D(vec2 q){return texture(Z,q).r;}
vec3 S(vec2 q,float l){vec3 a=(l<=0.?texture(A,q):textureLod(A,q,l)).rgb;return m>.002?mix(a,(l<=0.?texture(B,q):textureLod(B,q,l)).rgb,m):a;}
float lo(float R){return max(0.,log2(R*2560.*sqrt(3.6/float(TAP)))+.35);}
void main(){vec2 q=K(u);vec2 p=q;for(int i=0;i<3;i++)p=q+ms*(D(p)-.3)*cr/zm;
float d=D(p),c=min(1.,abs(d-fd)*1.35)*ap;vec3 s;
if(ap<.0004){vec2 e=.75/vec2(textureSize(A,0));vec3 a=S(p,0.),b=(S(p+vec2(e.x,0.),0.)+S(p-vec2(e.x,0.),0.)+S(p+vec2(0.,e.y),0.)+S(p-vec2(0.,e.y),0.))*.25;s=lin(clamp(a+(a-b)*.55,0.,1.));}else{float R=max(c,ap*.55),l=lo(R);s=lin(S(p,lo(c)));float w=1.;float n=ign(gl_FragCoord.xy)*6.28318;
for(int i=1;i<TAP;i++){float f=sqrt(float(i)/float(TAP)),a=float(i)*2.39996+n;vec2 e=vec2(cos(a),sin(a))*f*R;e.x*=cr.x/cr.y*rs.y/rs.x;vec2 z=p+e*cr.y;float dz=D(z),cz=min(1.,abs(dz-fd)*1.35)*ap;if(dz<d)cz=min(cz,c*1.15);float k=smoothstep(f*R-.0035,f*R+.0005,cz);vec3 v=lin(S(z,min(l,lo(cz))));k*=1.+dot(v,vec3(.25));s+=v*k;w+=k;}s/=w;}
o=vec4(dis(s),1.);}`,
    'A',
    'B',
    'Z',
    'cr',
    'ms',
    'm',
    'fd',
    'ap',
    'zm',
    'sg',
  );

  // kisi: tk = foto A ke foto B, bk = tertutup ke terbuka (tembus ke maket)
  const pa = P(
    `uniform sampler2D A,B;uniform float tk,bk,vg,n;
vec3 kayu(vec2 p,float id){float s=sin(p.y*9.+sin(p.y*2.7+id*4.)*2.+id*13.+p.x*40.)*.5+.5;s=mix(s,sin(p.y*41.+p.x*120.+id*7.)*.5+.5,.35);return mix(vec3(.33,.17,.08),vec3(.55,.31,.16),s)*(.82+.36*h1(id));}
void main(){float x=u.x*n,id=floor(x),f=fract(x)-.5;float jd=id/n;
vec3 a=texture(A,u).rgb;float al=1.;
if(tk>.001&&tk<.999){float t=clamp(tk*1.7-jd*.7,0.,1.);t=t*t*(3.-2.*t);float th=t*3.14159,c=cos(th);float w=max(abs(c),.05)*.5;float sh=sin(th);
 if(abs(f)<w){float xx=f/max(abs(c),.05);vec2 q=vec2((id+.5+xx)/n,u.y);a=t<.5?texture(A,q).rgb:texture(B,q).rgb;a=mix(a,kayu(vec2(xx,u.y*4.),id),smoothstep(.55,1.,sh));a*=1.-.45*sh*(.5+xx*sign(c));}
 else a=mix(texture(A,u).rgb,texture(B,u).rgb,step(.5,t))*(.35-.2*sh);}
else if(tk>=.999)a=texture(B,u).rgb;
if(bk<.999){float t=clamp(bk*1.8-(1.-abs(jd*2.-1.))*.8,0.,1.);t=t*t*(3.-2.*t);float w=.5*sin(t*1.5708);
 if(abs(f)<w){float xx=f/max(sin(t*1.5708),.02);vec2 q=vec2((id+.5+mix(xx,f,t))/n,u.y);a=mix(texture(A,q).rgb,kayu(vec2(xx,u.y*4.),id),smoothstep(1.,.55,t));a*=1.-.3*(1.-t)*(.5+xx);}else al=0.;}
float r=length((u-.5)*vec2(1.,.9));a*=1.-vg*r*r;a+=(h1(dot(gl_FragCoord.xy,vec2(.131,.717)))-.5)*.01;o=vec4(a*al,al);}`,
    'A',
    'B',
    'tk',
    'bk',
    'vg',
    'n',
  );

  const T = {};
  let fb = [],
    W = 0,
    H = 0,
    q = 1.5,
    lalu = '';
  const ukur = () => {
    const [lw, , lh] = layar(),
      d = Math.min(devicePixelRatio || 1, q, Math.sqrt(1.9e6 / (lw * lh)));
    lalu = '';
    W = cv.width = Math.round(lw * d);
    H = cv.height = Math.round(lh * d);
    fb.forEach((b) => {
      g.deleteTexture(b.t);
      g.deleteFramebuffer(b.f);
    });
    fb = [0, 1].map(() => {
      const t = g.createTexture(),
        f = g.createFramebuffer();
      g.bindTexture(g.TEXTURE_2D, t);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, W, H, 0, g.RGBA, g.UNSIGNED_BYTE, null);
      [
        [g.TEXTURE_MIN_FILTER, g.LINEAR],
        [g.TEXTURE_MAG_FILTER, g.LINEAR],
        [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE],
        [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE],
      ].forEach((k) => g.texParameteri(g.TEXTURE_2D, ...k));
      g.bindFramebuffer(g.FRAMEBUFFER, f);
      g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0);
      return { t, f };
    });
  };
  ukur();
  const crop = () => {
    const a = W / H;
    return a > 1.6 ? [1, 1.6 / a] : [a / 1.6, 1];
  };
  const pakai = (p, tx, un) => {
    g.useProgram(p.p);
    g.uniform2f(p.l.rs, W, H);
    Object.entries(tx).forEach(([k, t], i) => {
      g.activeTexture(g.TEXTURE0 + i);
      g.bindTexture(g.TEXTURE_2D, t);
      g.uniform1i(p.l[k], i);
    });
    for (const k in un) {
      const v = un[k];
      Array.isArray(v) ? g['uniform' + v.length + 'f'](p.l[k], ...v) : g.uniform1f(p.l[k], v);
    }
    g.drawArrays(g.TRIANGLES, 0, 3);
  };
  return {
    ukur,
    crop,
    T,
    muat(k, img) {
      const t = (T[k] = g.createTexture());
      g.bindTexture(g.TEXTURE_2D, t);
      g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img);
      g.generateMipmap(g.TEXTURE_2D);
      [
        [g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR],
        [g.TEXTURE_MAG_FILTER, g.LINEAR],
        [g.TEXTURE_WRAP_S, g.MIRRORED_REPEAT],
        [g.TEXTURE_WRAP_T, g.MIRRORED_REPEAT],
      ].forEach((k) => g.texParameteri(g.TEXTURE_2D, ...k));
    },
    gl: g,
    /** Satu tingkat lebih ringan; false kalau sudah yang paling ringan. */
    pelan() {
      if (q < 0.7) return false;
      q = Math.max(0.65, Math.min(q, devicePixelRatio || 1) * 0.76);
      ukur();
      return true;
    },
    // s: satu atau dua adegan { a, b, m, z, fd, ap, ms, sg, zm }
    gambar(s, x) {
      // tidak ada yang berubah, tidak perlu digambar lagi
      const kn = JSON.stringify([s, x], (_, v) => (typeof v == 'number' ? Math.round(v * 2500) : v));
      if (kn === lalu) return;
      lalu = kn;
      g.viewport(0, 0, W, H);
      const cr = crop();
      s.forEach((e, i) => {
        if (!T[e.a] || !T[e.z]) return;
        g.bindFramebuffer(g.FRAMEBUFFER, fb[i].f);
        pakai(
          pf,
          { A: T[e.a], B: T[e.b] || T[e.a], Z: T[e.z] },
          { cr, ms: e.ms, m: T[e.b] ? e.m : 0, fd: e.fd, ap: e.ap, zm: e.zm, sg: e.sg },
        );
      });
      g.bindFramebuffer(g.FRAMEBUFFER, null);
      pakai(pa, { A: fb[0].t, B: fb[s.length - 1].t }, { ...x, n: Math.max(7, Math.round(innerWidth / 92)) });
    },
  };
};
