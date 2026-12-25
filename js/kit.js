// A little box of building bricks. Every character is made of simple shapes, glued into one mesh so
// a phone can draw a whole crowd in one go. Each brick remembers which body part it belongs to, and
// the graphics chip swings the legs, arms and heads.
import * as T from './vendor/three.js';

const M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), UP = new T.Vector3(0, 1, 0), col = new T.Color();
export const BODY = 0, LEG_L = 1, LEG_R = 2, ARM_L = 3, ARM_R = 4, HEAD = 5, FLAP = 6;

export class Kit {
  /** detail: 0.6 for crowds, 1 for things on the road, 2 for close-ups. */
  constructor(detail = 1) { this.k = detail; this.bits = []; this.stack = [new T.Matrix4()]; this.p = [BODY, 0, 0, 0]; }

  /** Everything added inside `fn` belongs to this body part, which turns around the given joint. */
  part(part, x, y, z, fn) { const was = this.p; this.p = [part, x, y, z]; fn(); this.p = was; return this; }
  /** Everything added inside `fn` is moved, turned and scaled together. */
  at(p, r, s, fn) {
    const m = new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), typeof s === 'number' ? new T.Vector3(s, s, s) : new T.Vector3(...s));
    this.stack.push(this.stack.at(-1).clone().multiply(m)); fn(); this.stack.pop(); return this;
  }
  add(geo, color, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], q = null, glow = 0, rough = 0.5 } = {}) {
    M.compose(V.set(...p), q || Q.setFromEuler(new T.Euler(...r)), new T.Vector3(...(typeof s === 'number' ? [s, s, s] : s))).premultiply(this.stack.at(-1));
    geo.applyMatrix4(M);
    this.bits.push({ geo, color, glow, rough, rig: this.p, flip: M.determinant() < 0 }); return this;
  }
  seg(n) { return Math.max(3, Math.round(n * this.k)); }
  ball(p, r, color, o = {}) { return this.add(new T.SphereGeometry(1, this.seg(12), this.seg(8)), color, { ...o, p, s: r }); }
  dome(p, r, color, o = {}) { return this.add(new T.SphereGeometry(1, this.seg(12), this.seg(5), 0, Math.PI * 2, 0, Math.PI * (o.cut || 0.5)), color, { ...o, p, s: r }); }
  box(p, size, color, o = {}) {
    const round = Math.min(o.round ?? 0.25, 1) * Math.min(...size) / 2;
    return this.add(o.round === 0 ? new T.BoxGeometry(...size) : new T.RoundedBoxGeometry(...size, this.k > 1 ? 3 : this.k < 1 ? 1 : 2, round), color, { ...o, p });
  }
  /** A sausage from a to b. */
  rod(a, b, r, color, o = {}) {
    const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length() || 1e-4;
    return this.add(new T.CapsuleGeometry(r, len, this.k > 1 ? 6 : this.k < 1 ? 2 : 3, this.seg(8)), color, { ...o, p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q: new T.Quaternion().setFromUnitVectors(UP, d.normalize()) });
  }
  path(pts, r, color, o) { for (let i = 1; i < pts.length; i++) this.rod(pts[i - 1], pts[i], Array.isArray(r) ? r[i] : r, color, o); return this; }
  /** A cone (or a tapered tube, with r2) from a to b. */
  spike(a, b, r, color, o = {}) {
    const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length();
    return this.add(new T.CylinderGeometry(o.r2 ?? r * 0.06, r, len, this.seg(o.sides || 8), 1, false), color, { ...o, p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q: new T.Quaternion().setFromUnitVectors(UP, d.normalize()) });
  }
  tube(p, r, h, color, o = {}) { return this.add(new T.CylinderGeometry(o.top ?? r, r, h, this.seg(o.sides || 12)), color, { ...o, p }); }
  ring(p, r, t, color, o = {}) { return this.add(new T.TorusGeometry(r, t, this.seg(5), this.seg(14), o.arc || Math.PI * 2), color, { ...o, p }); }
  /** Spin an outline [[radius, height], ...] around, like a pot on a wheel. */
  spin(p, outline, color, o = {}) { return this.add(new T.LatheGeometry(outline.map((v) => new T.Vector2(...v)), this.seg(12)), color, { ...o, p }); }

  build() {
    let nv = 0, ni = 0;
    for (const { geo } of this.bits) { nv += geo.attributes.position.count; ni += geo.index ? geo.index.count : geo.attributes.position.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), colr = new Float32Array(nv * 3), rig = new Float32Array(nv * 4), mat = new Float32Array(nv * 2), idx = new Uint32Array(ni);
    let v = 0, i = 0;
    for (const { geo, color, glow, rough, rig: [part, x, y, z], flip } of this.bits) {
      const n = geo.attributes.position.count; col.set(color);
      pos.set(geo.attributes.position.array, v * 3); nor.set(geo.attributes.normal.array, v * 3);
      for (let a = v; a < v + n; a++) { colr[a * 3] = col.r; colr[a * 3 + 1] = col.g; colr[a * 3 + 2] = col.b; rig[a * 4] = x; rig[a * 4 + 1] = y; rig[a * 4 + 2] = z; rig[a * 4 + 3] = part; mat[a * 2] = glow; mat[a * 2 + 1] = rough; }
      const c = geo.index ? geo.index.count : n, at = (k) => v + (geo.index ? geo.index.getX(k) : k);
      for (let k = 0; k < c; k += 3) { idx[i++] = at(k); idx[i++] = at(k + (flip ? 2 : 1)); idx[i++] = at(k + (flip ? 1 : 2)); }
      v += n; geo.dispose();
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', new T.BufferAttribute(colr, 3));
    g.setAttribute('aRig', new T.BufferAttribute(rig, 4)); g.setAttribute('aMat', new T.BufferAttribute(mat, 2)); g.setIndex(new T.BufferAttribute(idx, 1));
    g.computeBoundingSphere(); return g;
  }
}

// ---- the shader that moves the parts
const RIG = `
attribute vec4 aRig; attribute vec4 iAnim; attribute vec4 iTint; varying vec4 vTint;
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
// iAnim: where in the step we are, how big the steps are, lean, squash
mat3 rigTurn(){
  float k=aRig.w, s=sin(iAnim.x)*iAnim.y;
  if(k<.5) return rz(s*.05); if(k<1.5) return rx(s); if(k<2.5) return rx(-s);
  if(k<3.5) return rx(-s*.22+iAnim.z*.0); if(k<4.5) return rx(s*.22); if(k<5.5) return rz(cos(iAnim.x)*iAnim.y*.14)*rx(sin(iAnim.x*2.)*iAnim.y*.06);
  return rx(-.25*iAnim.y+sin(iAnim.x*2.)*.16*iAnim.y);
}
vec3 rigMove(vec3 p, mat3 R){
  p=aRig.xyz+R*(p-aRig.xyz); p.y+=abs(cos(iAnim.x))*iAnim.y*.09; p=rx(iAnim.z)*p;
  float q=iAnim.w; return vec3(p.x/sqrt(q),p.y*q,p.z/sqrt(q));
}`;
const patch = (m, { rig, lit }) => {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${rig ? RIG : ''}${lit ? 'attribute vec2 aMat; varying vec2 vMat;' : ''}`);
    if (rig) {
      s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'mat3 rigR2=rigTurn(); vec3 transformed=rigMove(position,rigR2); vTint=iTint;');
      if (lit) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'mat3 rigR=rx(iAnim.z)*rigTurn(); vec3 objectNormal=rigR*normal;');
    }
    if (lit) {
      s.vertexShader = s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvMat=aMat;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vMat;${rig ? 'varying vec4 vTint;' : ''}`)
        .replace('#include <color_fragment>', `#include <color_fragment>\n${rig ? 'diffuseColor.rgb=mix(diffuseColor.rgb,vTint.rgb,vTint.a);' : ''}`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vMat.y;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vMat.x;');
    }
  };
  m.customProgramCacheKey = () => `kit${rig ? 1 : 0}${lit ? 1 : 0}`; return m;
};
export const plainMat = (o = {}) => patch(new T.MeshStandardMaterial({ vertexColors: true, ...o }), { lit: true });
const crowdMat = patch(new T.MeshStandardMaterial({ vertexColors: true }), { rig: true, lit: true });
const crowdDepth = patch(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), { rig: true });

/** Many copies of one character, drawn together. */
export class Crowd {
  constructor(geo, max, shadow = true) {
    this.max = max; this.mesh = new T.InstancedMesh(geo.clone(), crowdMat, max); this.mesh.frustumCulled = false; this.mesh.castShadow = shadow; this.mesh.receiveShadow = false;
    this.mesh.customDepthMaterial = crowdDepth; this.n = 0; this.attach();
  }
  attach() {
    this.anim = new T.InstancedBufferAttribute(new Float32Array(this.max * 4), 4).setUsage(T.DynamicDrawUsage); this.tint = new T.InstancedBufferAttribute(new Float32Array(this.max * 4), 4).setUsage(T.DynamicDrawUsage);
    this.mesh.geometry.setAttribute('iAnim', this.anim); this.mesh.geometry.setAttribute('iTint', this.tint); this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  }
  swap(geo) { this.mesh.geometry.dispose(); this.mesh.geometry = geo.clone(); this.attach(); }
  start() { this.n = 0; }
  put(x, y, z, { turn = 0, tilt = 0, size = 1, phase = 0, step = 0.6, lean = 0, squash = 1, tint = null, mix = 0 } = {}) {
    if (this.n >= this.max) return;
    const i = this.n++; Q.setFromEuler(new T.Euler(tilt, turn, 0, 'YXZ')); M.compose(V.set(x, y, z), Q, new T.Vector3(size, size, size)); this.mesh.setMatrixAt(i, M);
    this.anim.setXYZW(i, phase, step, lean, squash); if (tint) { col.set(tint); this.tint.setXYZW(i, col.r, col.g, col.b, mix); } else this.tint.setXYZW(i, 1, 1, 1, 0);
  }
  done() { this.mesh.count = this.n; this.mesh.visible = this.n > 0; this.mesh.instanceMatrix.needsUpdate = this.anim.needsUpdate = this.tint.needsUpdate = true; }
}
