import * as T from 'three';
T.ColorManagement.enabled = false; // colours below are picked by eye, in display space
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Cabin positions: x, z, turn. The first one is the cabin the visitor walks into.
export const CABINS = [[0, 0, 0], [-19, -7, .25], [22, -5, -.2], [-32, -3, .35], [33, -4, -.4], [-41, -7, .3], [44, -7, -.3]];

const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;

// The aurora is soft, so it is painted into a small round map of the whole sky (zenith in the middle)
// every second frame, and the full-size shader only looks it up.
const AURORA_FRAG = `
precision highp float; varying vec2 v; uniform float t,kp,aur,steps; ${NOISE}
void main(){
  vec2 m=v*2.-1.; float r2=dot(m,m); if(r2>1.04||aur<.004){ gl_FragColor=vec4(0.); return; } vec3 d=vec3(2.*m.x,max(1.-r2,0.),2.*m.y)/(1.+r2);
  vec3 c=vec3(0.); float j=h1(gl_FragCoord.xy*.013)*.5, pw=kp/9.;
  for(float i=0.;i<26.;i++){ if(i>=steps) break; float f=(i+j)/steps, h=.85+f*1.5; vec2 p=d.xz*(h/(d.y+.12));
    vec2 q=p*.62+vec2(t*.012,-t*.006); q+=1.1*vec2(vn(q*.9+t*.02),vn(q*.9+7.3-t*.016)); float b=abs(fb(q*.85)-.47)*2.;
    float cur=smoothstep(.17+.1*pw,0.,b); float rays=.45+.75*vn(vec2(p.x*9.+t*.35,p.y*2.)); float prof=smoothstep(0.,.08,f)*exp(-f*mix(5.,2.2,pw));
    vec3 col=mix(vec3(.16,1.,.6),vec3(.2,.72,.95),smoothstep(.05,.4,f)); col=mix(col,vec3(.72,.3,1.),smoothstep(.3,.85,f)*smoothstep(.35,.75,pw)); col=mix(col,vec3(1.,.25,.5),smoothstep(.0,.07,.07-f)*smoothstep(.65,1.,pw));
    c+=col*cur*rays*prof; }
  float reach=smoothstep(0.,.18,d.y)*mix(smoothstep(.75-.75*pw,-.25,d.y*dot(vec2(0.,1.),normalize(d.xz+1e-4))),1.,smoothstep(.2,.45,pw));
  gl_FragColor=vec4(c*(22./steps)*.2*reach*(pw*2.+.12*smoothstep(0.,.1,pw)),1.); }`;

const SKY_FRAG = `
precision highp float; varying vec2 v;
uniform mat4 iP,iV; uniform vec3 eye,zen,hor,glow,snowc; uniform float t,aur,stars,expo,spin; uniform sampler2D amap,ridges; ${NOISE}
const vec3 POLE=vec3(0.,.93,-.3676);
vec3 starfield(vec3 d){
  vec3 ax=normalize(cross(POLE,vec3(1.,0.,0.))),ay=cross(POLE,ax); float r=acos(clamp(dot(d,POLE),-1.,1.)),a=atan(dot(d,ay),dot(d,ax)); vec3 c=vec3(0.);
  float w=.0105,id=floor(r/w),cap=.5+sin(min(r,1.57))*.9;
  for(float i=-1.;i<=1.;i++){ float k=id+i; for(float j=0.;j<7.;j++){ float q=h1(vec2(k,j*7.31)); if(q>cap) continue;
    float dr=r-(k+h1(vec2(k*1.7,j+3.)))*w; if(abs(dr)>.0055) continue;
    float a0=h1(vec2(k+9.1,j*3.7))*6.28318+spin; float da=mod(a-a0+3.14159,6.28318)-3.14159; float arc=mod(a-a0,6.28318);
    float along=(arc<expo)?0.:min(abs(da),abs(mod(a-a0-expo+3.14159,6.28318)-3.14159))*sin(r); if(along>.0055) continue;
    float m=pow(h1(vec2(k*3.1,j+.7)),5.); float s=.00095+.0011*m; float g=exp(-(dr*dr+along*along)/(s*s));
    float tw=expo>.01?.75:.72+.28*sin(t*(1.5+3.*q)+q*60.); c+=g*(.3+1.25*m)*tw*mix(vec3(.72,.82,1.),vec3(1.,.86,.7),h1(vec2(j,k))); }}
  return c; }
vec3 sky(vec3 d,float st){
  float y=max(d.y,0.); vec3 c=mix(hor,zen,1.-exp(-y*4.2)); float g=exp(-y*9.)*pow(max(0.,.5+.5*dot(normalize(d.xz+1e-4),normalize(vec2(.35,-1.)))),3.); c+=glow*g;
  vec3 a=aur>.004?texture2D(amap,d.xz/(1.+y)*.5+.5).rgb*aur:vec3(0.); a=a/(1.+a*.45); float s=st*smoothstep(.0,.25,y)*(1.-clamp(a.g*.7,0.,.8)); if(s>.01) c+=starfield(d)*s; return c+a; }
vec3 land(vec3 d,float st){
  float a=atan(d.x,-d.z), el=atan(d.y,length(d.xz)); vec4 R=texture2D(ridges,vec2(a/6.28318+.5,.5)); float r1=R.x,r2=R.y,s1=R.z,s2=R.w; vec3 c=vec3(0.); if(el>max(r1,r2)-.0017) c=sky(d,st);

  if(el>r2-.0017){ float n2=fb(vec2(a*70.+el*40.*s2,el*26.)); vec3 far=mix(hor*.78,snowc,.4)*(.72+.22*s1+.3*n2); c=mix(c,far,smoothstep(.0016,-.0016,el-r1)); }
  if(el<r2+.0017){ float n1=fb(vec2(a*95.+9.+el*70.*s2,el*34.)); vec3 near=mix(snowc*.42,snowc*.9,smoothstep(.2,.72,n1+.16*s2+el*.9)); c=mix(c,near,smoothstep(.0016,-.0016,el-r2)); }
  return c; }
void main(){
  vec4 p=iP*vec4(v*2.-1.,1.,1.); vec3 d=normalize((iV*vec4(normalize(p.xyz/p.w),0.)).xyz); vec3 c;
  if(d.y>=0.) c=land(d,stars); else { float dist=-eye.y/d.y; vec2 w=eye.xz+d.xz*dist; float f=exp(-dist*.02);
    vec2 n=vec2(vn(w*vec2(.9,2.6)+t*.25),vn(w*vec2(1.1,3.1)-t*.2+9.))-.5; vec3 r=normalize(vec3(d.x+n.x*.05*f,-d.y+.004+abs(n.y)*.09*f,d.z)); c=land(r,0.)*vec3(.62,.7,.82)+zen*.08; }
  c+=(h1(gl_FragCoord.xy+fract(t))-.5)*.012; gl_FragColor=vec4(c,1.); }`;

// Mountain outlines never change, so they are worked out once, in JavaScript.
function ridges() {
  const fr = (x) => x - Math.floor(x), mix = (a, b, t) => a + (b - a) * t;
  const h1 = (x, y) => { let a = fr(x * 123.34), b = fr(y * 456.21); const d = a * (a + 45.32) + b * (b + 45.32); return fr((a + d) * (b + d)); };
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return mix(mix(h1(i, j), h1(i + 1, j), f), mix(h1(i, j + 1), h1(i + 1, j + 1), f), g); };
  const fb = (x, y) => { let a = .5, s = 0; for (let i = 0; i < 4; i++) { s += a * vn(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 17.1; a *= .5; } return s; };
  const ridge = (a) => .035 + .15 * fb(a * 2.2 + 3, 1) + .07 * Math.abs(fr(a * 1.55 + .3 * vn(a * 3, 2)) - .5) + .02 * vn(a * 26, 4), one = (x) => Math.max(-1, Math.min(1, x));
  const n = 4096, data = new Uint16Array(n * 4); for (let i = 0; i < n; i++) { const a = ((i + .5) / n - .5) * Math.PI * 2; [ridge(a), ridge(a * 1.3 + 5) * .72, one((ridge(a + .02) - ridge(a - .02)) * 11), one((ridge(a * 1.3 + 5.025) - ridge(a * 1.3 + 4.975)) * 9)].forEach((x, k) => { data[i * 4 + k] = T.DataUtils.toHalfFloat(x); }); }
  const tx = new T.DataTexture(data, n, 1, T.RGBAFormat, T.HalfFloatType); tx.magFilter = tx.minFilter = T.LinearFilter; tx.wrapS = T.RepeatWrapping; tx.needsUpdate = true; return tx;
}

// Join everything that shares a material, so a cabin costs a few draw calls instead of sixty.
function weld(g) {
  g.updateMatrixWorld(true); const sets = new Map(), out = new T.Group(); out.userData = g.userData;
  g.traverse((o) => { if (o.isLight) return; if (!o.isMesh || !o.visible) return; if (Array.isArray(o.material)) return void sets.set(o, o); const m = o.material, k = [m.type, m.color.getHex(), m.roughness, m.opacity].join(); if (!sets.has(k)) sets.set(k, [m, []]);
    let q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); q.applyMatrix4(o.matrixWorld); for (const a of Object.keys(q.attributes)) if (a !== 'position' && !(a === 'normal' && m.isMeshStandardMaterial)) q.deleteAttribute(a); sets.get(k)[1].push(q); });
  g.traverse((o) => o.isLight && out.userData.lights.push(o)); for (const s of sets.values()) out.add(Array.isArray(s) ? new T.Mesh(mergeGeometries(s[1]), s[0]) : s); for (const l of out.userData.lights) out.add(l); return out;
}

const height = (x, z) => {
  const s = (a, b) => Math.sin(x * a + b) * Math.cos(z * a * 1.3 - b);
  let y = .55 + .28 * s(.16, 1) + .16 * s(.41, 2.2) + .05 * s(1.1, .4) + Math.max(0, z - 9) * .05;
  for (const [cx, cz] of CABINS) { const d = Math.hypot(x - cx, z - cz); y = T.MathUtils.lerp(.5, y, T.MathUtils.smoothstep(d, 3.4, 7)); }
  return y - Math.max(0, -z - 10.5) ** 1.5 * .28;
};
export const groundAt = height;

function cabin(full) {
  const g = new T.Group(); g.userData.lights = []; const wood = new T.MeshStandardMaterial({ color: '#6b4630', roughness: .8 }), dark = new T.MeshStandardMaterial({ color: '#2a2230', roughness: .7 });
  const W = 3.6, D = 5.2, KNEE = .75, EAVE = 2.05, PEAK = 3.5, hw = W / 2, hd = D / 2;
  const box = (w, h, d, x, y, z, m, r = 0) => { const o = new T.Mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  const beam = (a, b, th = .07, m = dark) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), o = new T.Mesh(new T.BoxGeometry(th, th, A.distanceTo(B) + th * .6), m); o.position.copy(A).add(B).multiplyScalar(.5); o.lookAt(B); g.add(o); };
  box(W + .3, .18, D + .3, 0, 0, 0, wood); box(W, .04, D, 0, .11, 0, wood);
  box(W, KNEE, .08, 0, KNEE / 2 + .1, hd, wood); for (const s of [-1, 1]) box(.08, KNEE, D, s * hw, KNEE / 2 + .1, 0, wood);
  for (const z of [-hd, -hd / 3, hd / 3, hd]) { for (const s of [-1, 1]) { beam([s * hw, .1, z], [s * hw, EAVE, z]); beam([s * hw, EAVE, z], [0, PEAK, z]); } }
  for (const s of [-1, 1]) beam([s * hw, EAVE, -hd], [s * hw, EAVE, hd]); beam([0, PEAK, -hd], [0, PEAK, hd], .09);
  for (const z of [-hd, hd]) { beam([-hw, EAVE, z], [hw, EAVE, z], .05); beam([-.5, .1, z], [-.5, EAVE, z], .05); beam([.5, .1, z], [.5, EAVE, z], .05); }
  const glass = new T.MeshBasicMaterial({ color: '#ffd7a6', transparent: true, opacity: full ? .035 : .1, side: T.DoubleSide, depthWrite: false });
  const quad = (...p) => { const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute([...p[0], ...p[1], ...p[2], ...p[0], ...p[2], ...p[3]], 3)); g.add(new T.Mesh(b, glass)); };
  for (const s of [-1, 1]) { quad([s * hw, KNEE, -hd], [s * hw, KNEE, hd], [s * hw, EAVE, hd], [s * hw, EAVE, -hd]); quad([s * hw, EAVE, -hd], [s * hw, EAVE, hd], [0, PEAK, hd], [0, PEAK, -hd]); }
  const emis = (c, i = 1) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) });
  if (!full) { // distant cabins: a warm box behind the frame is enough
    box(W - .2, 1.5, D - .3, 0, .95, 0, new T.MeshBasicMaterial({ color: '#ffb566', transparent: true, opacity: .55 })); box(.3, .3, .3, 0, 2.2, 0, emis('#fff0cf', 1.2), .14); return g;
  }
  const M = (c, r = .9) => new T.MeshStandardMaterial({ color: c, roughness: r });
  for (let i = 0; i < 9; i++) box(.012, .01, D - .1, -hw + .4 * i + .2, .135, 0, dark);
  // bed, right of the middle, head against the back wall
  box(1.75, .32, 2.15, .72, .3, 1.25, M('#7d5236'), .03); box(1.68, .24, 2.08, .72, .56, 1.25, M('#f3ece2'), .1); box(1.76, .2, 1.4, .72, .68, .9, M('#e7ddd0'), .09); box(1.79, .1, .6, .72, .79, .5, M('#b5482f'), .05);
  for (const x of [.32, 1.12]) box(.68, .2, .42, x, .78, 2.02, M('#fffaf2'), .09);
  // stove on the left
  box(.62, .78, .5, -1.22, .62, -1.1, M('#15151b', .5), .05); box(.42, .3, .02, -1.22, .68, -1.36, emis('#ff9a3d', 1.3)); box(.36, .03, .02, -.9, .68, -1.1, emis('#ff9a3d', 1)).visible = false;
  const gl = box(.02, .34, .32, -.9, .66, -1.1, emis('#ffab52', 1.35)); const pipe = new T.Mesh(new T.CylinderGeometry(.075, .075, 2.5, 20), M('#15151b', .5)); pipe.position.set(-1.22, 2.2, -1.1); g.add(pipe); for (const x of [-1.42, -1.02]) box(.05, .16, .05, x, .18, -1.1, M('#15151b'));
  // log stack, bench, rug, pot, book, lamp
  for (let i = 0; i < 9; i++) { const l = new T.Mesh(new T.CylinderGeometry(.075, .075, .42, 12), [M('#d9c3a5'), M('#f1ddba'), M('#f1ddba')]); l.rotation.z = Math.PI / 2; l.position.set(-1.45, .22 + Math.floor(i / 3) * .145, -.45 + (i % 3) * .155); g.add(l); }
  box(.5, .07, 1.7, -1.45, .58, 1.35, M('#8a5b3c'), .02); for (const z of [.65, 2.05]) box(.42, .42, .06, -1.45, .34, z, M('#8a5b3c'));
  const rug = new T.Mesh(new T.CylinderGeometry(.85, .85, .03, 48), M('#d8c6ac')); rug.position.set(-.35, .145, -.75); g.add(rug);
  const pot = new T.Mesh(new T.CylinderGeometry(.16, .14, .2, 28), M('#b5482f', .4)); pot.position.set(-1.22, 1.11, -1.1); g.add(pot); box(.34, .04, .03, -1.22, 1.23, -1.1, M('#15151b'));
  box(.26, .04, .34, -1.45, .64, 1.6, M('#39416f'), .01); const mug = new T.Mesh(new T.CylinderGeometry(.06, .05, .11, 20), M('#f3ece2')); mug.position.set(-1.42, .67, 1.15); g.add(mug);
  const lamp = new T.Mesh(new T.SphereGeometry(.15, 28, 20), emis('#ffe2b0', 1.25)); lamp.position.set(-.6, 2.3, -1); g.add(lamp); beam([-.6, 2.45, -1], [-.6, 3, -1], .012);
  const l1 = new T.PointLight('#ffb870', 11, 9, 1.8); l1.position.set(-.4, 2.1, -.5); const l2 = new T.PointLight('#ff8a3a', 5, 5, 2); l2.position.set(-.65, .75, -1.15); g.add(l1, l2); g.userData.fire = [l2, gl];
  return g;
}

export function makeSky(canvas, small) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = false;
  const cam = new T.PerspectiveCamera(50, 1, .05, 300), scene = new T.Scene(), back = new T.Scene(), flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const aMap = new T.WebGLRenderTarget(small ? 320 : 512, small ? 320 : 512, { type: T.HalfFloatType, depthBuffer: false });
  const U = { amap: { value: aMap.texture }, ridges: { value: ridges() }, steps: { value: small ? 14 : 22 }, iP: { value: cam.projectionMatrixInverse }, iV: { value: cam.matrixWorld }, eye: { value: cam.position }, t: { value: 0 }, kp: { value: 4 }, aur: { value: 0 }, stars: { value: 0 }, expo: { value: 0 }, spin: { value: 0 }, zen: { value: new T.Color() }, hor: { value: new T.Color() }, glow: { value: new T.Color() }, snowc: { value: new T.Color() } };
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: AURORA_FRAG })); quad.frustumCulled = false; back.add(quad);
  // Drawn after the solid objects, only where the sky is really visible.
  const dome = new T.Mesh(quad.geometry, new T.ShaderMaterial({ uniforms: U, transparent: true, blending: T.NoBlending, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.99999,1.);}', fragmentShader: SKY_FRAG })); dome.frustumCulled = false; dome.renderOrder = -1; scene.add(dome);

  const geo = new T.PlaneGeometry(110, 62, small ? 120 : 220, small ? 70 : 124); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, 16);
  const q = geo.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, height(q.getX(i), q.getZ(i))); geo.computeVertexNormals();
  scene.add(new T.Mesh(geo, new T.ShaderMaterial({
    uniforms: { ...U, cab: { value: CABINS.map((c) => new T.Vector2(c[0], c[1])) } },
    vertexShader: 'varying vec3 w,n;void main(){w=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `precision highp float; varying vec3 w,n; uniform vec3 snowc,eye,hor; uniform vec2 cab[7]; uniform float t,kp,aur; ${NOISE}
      void main(){ vec3 N=normalize(n+vec3(vn(w.xz*3.)-.5,0.,vn(w.xz*3.+5.)-.5)*.22+vec3(vn(w.xz*14.)-.5,0.,vn(w.xz*14.+5.)-.5)*.12); float l=.55+.45*dot(N,normalize(vec3(-.5,.75,-.45))); vec3 c=snowc*l;
      c+=vec3(.1,.55,.36)*aur*kp/9.*.42*(.5+.5*N.y); vec3 g=vec3(0.); for(int i=0;i<7;i++){ vec2 d=w.xz-cab[i]; float r=length(max(abs(d)-vec2(1.6,2.4),0.)); g+=vec3(1.,.56,.22)*(exp(-r*.95)*.75+exp(-r*.32)*.16); } c+=g*(.55+.45*dot(N,vec3(0.,1.,0.)));
      float sp=h1(floor(w.xz*70.)); c+=step(.9965,sp)*(.35+.65*sin(t*2.+sp*900.))*.3*(snowc+g); float f=1.-exp(-distance(w,eye)*.012); gl_FragColor=vec4(mix(c,hor*.7+snowc*.2,f*.8),1.); }`,
  })));
  const hemi = new T.HemisphereLight('#8fa4ff', '#20264f', .7); scene.add(hemi);
  let fire; const far = weld(cabin(false)); CABINS.forEach(([x, z, r], i) => { const c = i ? far.clone() : weld(cabin(true)); c.position.set(x, .5, z); c.rotation.y = r; scene.add(c); if (!i) fire = c.userData.fire; });

  const N = small ? 350 : 900, fp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { fp[i * 3] = (Math.random() - .5) * 34; fp[i * 3 + 1] = Math.random() * 12; fp[i * 3 + 2] = Math.random() * 30 - 5; }
  const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3)); const SU = { t: U.t, o: { value: 1 }, px: { value: 1 } };
  const flakes = new T.Points(fg, new T.ShaderMaterial({ uniforms: SU, transparent: true, depthWrite: false, vertexShader: 'uniform float t,px;varying float a;void main(){vec3 p=position;p.y=mod(p.y-t*.55,12.);p.x+=sin(t*.5+position.z*3.)*.5;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(px*26./-m.z,px*7.);a=smoothstep(1.,3.5,-m.z);}', fragmentShader: 'uniform float o;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.93,.95,1.),smoothstep(.5,.1,d)*.75*o*a);}' })); flakes.frustumCulled = false; scene.add(flakes);

  let ratio = Math.min(devicePixelRatio, small ? 1.5 : 1.25), slow = 0, n = 0;
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w) return; R.setPixelRatio(ratio); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 68 : 50; cam.updateProjectionMatrix(); SU.px.value = ratio * h / 800; };
  size(); new ResizeObserver(size).observe(canvas);
  const look = new T.Vector3(); R.compile(scene, cam); R.compile(back, flat);
  scene.traverse((o) => { o.updateMatrix(); o.matrixAutoUpdate = false; });
  return {
    U, SU, hemi,
    frame(s, dt) { // s: interpolated state for this moment of the night
      cam.position.set(...s.eye); look.set(...s.look); cam.up.set(0, 1, 0); cam.lookAt(look); cam.updateMatrixWorld();
      for (const k of ['zen', 'hor', 'glow', 'snowc']) U[k].value.setRGB(...s[k]);
      U.aur.value = s.aur; U.stars.value = s.stars; SU.o.value = s.flakes; hemi.intensity = .9 + s.snowc[2] * 2.1; hemi.color.setRGB(...s.snowc);
      const f = .85 + .15 * Math.sin(U.t.value * 9) * Math.sin(U.t.value * 5.3); fire[0].intensity = 5 * f;
      if (s.aur > .004 && n++ % 2 === 0) { R.setRenderTarget(aMap); R.render(back, flat); R.setRenderTarget(null); }
      R.clear(); R.render(scene, cam);
      if (dt > 0 && dt < .25) { slow = dt > .021 ? slow + 1 : Math.max(0, slow - .5); if (slow > 20 && ratio > .6) { ratio = Math.max(.6, ratio * .8); slow = 0; U.steps.value = 14; size(); } }
    },
  };
}
