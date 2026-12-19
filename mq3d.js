// Mannequin 3D des postures, rendu hors écran puis recopié dans les canevas de la page.
// Utilise mannequin.js (GPL-3.0, voir vendor/mannequin). Ce fichier est sous GPL-3.0.
import * as THREE from "three";
import { Female, getStage, blend } from "./vendor/mannequin/mannequin.js";
import { POSE3D } from "./poses3d.js";
import { CLIP3D } from "./clips3d.js";
import { OutlineEffect } from "three/addons/effects/OutlineEffect.js";

const { renderer, scene, camera } = getStage();
const fig = new Female();
// tenue : t-shirt sarcelle, legging sombre, peau claire (mannequin bois clair)
fig.recolor("#eadccb", "#2a3033", "#1d2629", "#cbb9a4", "#eadccb", "#2f7a72", "#cbb9a4");
for (const p of ["l_leg", "r_leg", "l_knee", "r_knee"]) try { fig[p].recolor("#1d2629", "#26353a"); } catch (e) {}
const DEF = JSON.parse(fig.postureString);
// ---- deux styles : « classique » (bois et tissu) et « dessin animé » (aplats, contours noirs) ----
const GM = new THREE.DataTexture(new Uint8Array([95, 95, 95, 255, 185, 185, 185, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
GM.minFilter = GM.magFilter = THREE.NearestFilter; GM.needsUpdate = true;
const TOON_COL = { head: "#f3dcc4", neck: "#f3dcc4", torso: "#9fb3ba", pelvis: "#2e3439", l_leg: "#2e3439", r_leg: "#2e3439", l_knee: "#2e3439", r_knee: "#2e3439",
  l_ankle: "#f7f7f7", r_ankle: "#f7f7f7", l_arm: "#f3dcc4", r_arm: "#f3dcc4", l_elbow: "#f3dcc4", r_elbow: "#f3dcc4", l_wrist: "#f3dcc4", r_wrist: "#f3dcc4" };
const PARTS = new Set(Object.keys(TOON_COL).map((k) => fig[k]).filter(Boolean));
function toonOf(m, col) { if (!m.userData.cls) m.userData.cls = m.material; if (!m.userData.toon) m.userData.toon = new THREE.MeshToonMaterial({ color: col || (m.material.color ? m.material.color.clone() : 0xffffff), gradientMap: GM }); return m.userData.toon; }
function paintPart(o, col, toon) { for (const ch of o.children) { if (PARTS.has(ch) || ch === band) continue; if (ch.isMesh) ch.material = toon ? toonOf(ch, col) : (ch.userData.cls || ch.material); paintPart(ch, col, toon); } }
function paintAll(o, toon) { o.traverse((m) => { if (m.isMesh) m.material = toon ? toonOf(m) : (m.userData.cls || m.material); }); }
const band = new THREE.Mesh(new THREE.TorusGeometry(5.3, 0.8, 10, 32), new THREE.MeshToonMaterial({ color: "#e23b3b", gradientMap: GM }));
try { fig.head.add(band); band.rotation.x = Math.PI / 2; band.position.set(0, 5.2, -0.6); band.visible = false; } catch (e) {}
const effect = new OutlineEffect(renderer, { defaultThickness: 0.011, defaultColor: [0.07, 0.07, 0.07] });
let style = "classic";
// les textures (data URL) se décodent de façon asynchrone : attendre avant le premier rendu fixe
export const ready = new Promise((r) => { const m = THREE.DefaultLoadingManager; if (m.itemsTotal && m.itemsLoaded >= m.itemsTotal) r(); else { const prev = m.onLoad; m.onLoad = () => { prev && prev(); r(); }; setTimeout(r, 1500); } });

const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.16, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; scene.add(shadow);

// haltères 3D attachés aux poignets (affichés seulement pour les exercices qui en utilisent)
function dumbbell() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: "#f2a541", roughness: 0.6 });
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 9, 12), new THREE.MeshStandardMaterial({ color: "#555c5e" }));
  bar.rotation.z = Math.PI / 2; g.add(bar);
  for (const x of [-4.5, 4.5]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 2, 18), m); p.rotation.z = Math.PI / 2; p.position.x = x; g.add(p); }
  return g;
}
const DB = [dumbbell(), dumbbell()];
// kettlebell : boule + poignée, tenue dans la main gauche
function kettlebell() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: "#2b2f31", roughness: 0.5, metalness: 0.3 });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(3.3, 24, 18), m); ball.position.y = -4.6; g.add(ball);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(2, 0.5, 10, 24, Math.PI), new THREE.MeshStandardMaterial({ color: "#f2a541", roughness: 0.6 }));
  handle.rotation.z = Math.PI; handle.position.y = -1; g.add(handle);
  return g;
}
const KB = kettlebell();
try { fig.l_wrist.add(KB); KB.position.set(0, -2, 0); KB.visible = false; } catch (e) {}
export function setStyle(v) {
  style = v === "toon" ? "toon" : "classic"; const t = style === "toon";
  for (const [k, c] of Object.entries(TOON_COL)) if (fig[k]) paintPart(fig[k], c, t);
  DB.forEach((d) => paintAll(d, t)); paintAll(KB, t);
  if (t) { DB.forEach((d) => d.traverse((m) => { if (m.isMesh && m.userData.toon && m.geometry.parameters && m.geometry.parameters.radiusTop > 2) m.userData.toon.color.set("#2f6fd6"); })); KB.traverse((m) => { if (m.isMesh && m.userData.toon && m.geometry.type === "SphereGeometry") m.userData.toon.color.set("#e23b3b"); }); }
  band.visible = t;
}
export const getStyle = () => style;
try { fig.l_wrist.add(DB[0]); fig.r_wrist.add(DB[1]); DB.forEach((d) => { d.position.set(0, -4, 0); d.visible = false; }); } catch (e) {}
const cache = {};
function setJoints(j) { for (const [key, v] of Object.entries(j || {})) { const [o, p] = key.split("."); fig[o][p] = v; } }
function postures(k) {
  if (cache[k]) return cache[k];
  const P = POSE3D[k];
  fig.postureString = JSON.stringify(DEF); setJoints(P.j); const A = JSON.parse(fig.postureString);
  let B = null; if (P.b) { setJoints(P.b); B = JSON.parse(fig.postureString); }
  return (cache[k] = { A, B, view: P.view || "side" });
}
export const has = (k) => !!POSE3D[k];
let yaw = 0, auto = 0; export function setYaw(v) { yaw = v; } export function getYaw() { return yaw; } export function setAuto(v) { auto = v; }
const box = new THREE.Box3(), ctr = new THREE.Vector3(), size = new THREE.Vector3();
const DIRS = { side: [1, 0.16, 0.05], front: [0.05, 0.16, 1], three: [0.75, 0.32, 0.65] };

// frame : cadre fixe (Box3) pour les mouvements capturés, pour que la caméra ne suive pas le saut ; lift : hauteur du saut
function draw(posture, d0, dbMode, w, h, frame = null, lift = 0) {
  DB[0].visible = !!dbMode && dbMode !== "kb"; DB[1].visible = dbMode === "hands"; KB.visible = dbMode === "kb";
  fig.posture = posture;
  fig.stepOnGround();
  fig.updateMatrixWorld(true);
  box.setFromObject(fig); box.getCenter(ctr); box.getSize(size);
  const sh = Math.max(size.x, size.z) * 0.62 + 0.2, fade = Math.max(0.45, 1 - lift * 2.2);
  shadow.position.set(ctr.x, box.min.y + 0.002, ctr.z); shadow.scale.set(sh * fade, sh * fade, 1); shadow.material.opacity = 0.16 * fade;
  if (lift) { fig.position.y += lift; fig.updateMatrixWorld(true); }
  if (frame) { frame.getCenter(ctr); frame.getSize(size); }
  if (renderer.domElement.width !== w || renderer.domElement.height !== h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  const c = Math.cos(yaw + auto), s = Math.sin(yaw + auto);
  const dir = new THREE.Vector3(d0[0] * c + d0[2] * s, d0[1], -d0[0] * s + d0[2] * c).normalize();
  const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const ext = Math.max(size.x, size.y, size.z);
  const dist = Math.max((size.y / 2) / tan, (ext / 2) / (tan * camera.aspect)) * 1.25 + ext * 0.4;
  camera.position.copy(ctr).addScaledVector(dir, dist); camera.lookAt(ctr);
  if (style === "toon") effect.render(scene, camera); else renderer.render(scene, camera);
  return renderer.domElement;
}
// ---- mouvements capturés (clips3d.js) ----
const LEG = 0.74; // longueur de jambe du mannequin (unités de la scène)
const clipCache = {};
function clipOf(k) {
  const C = CLIP3D[k]; if (!C) return null;
  if (clipCache[k]) return clipCache[k];
  // keep : angles repris de la posture dessinée (ex. mains jointes de l'arbre)
  const keep = {}; for (const n of C.keep || []) keep[n] = (POSE3D[k].j || {})[n] ?? 0;
  const P = C.f.map((row) => { fig.postureString = JSON.stringify(DEF); const j = {}; C.v.forEach((n, i) => (j[n] = row[i])); setJoints({ ...j, ...keep }); return JSON.parse(fig.postureString); });
  // cadre commun à toutes les images, saut compris
  const fb = new THREE.Box3(), tmp = new THREE.Box3();
  P.forEach((p, i) => { fig.posture = p; fig.stepOnGround(); fig.position.y += (C.y ? C.y[i] : 0) * LEG; fig.updateMatrixWorld(true); tmp.setFromObject(fig); fb.union(tmp); });
  return (clipCache[k] = { C, P, frame: fb });
}
export const hasClip = (k) => !!CLIP3D[k];
// position (en images, non entière) dans le clip : rep = calé sur le rythme (u = avancement du cycle, ua = part de la descente)
function clipPos(C, n, m) {
  if (C.mode === "rep") { const u = m.u ?? 0, ua = m.ua ?? 0.5, mid = C.mid; return u < ua ? (mid * u) / ua : mid + ((n - 1 - mid) * (u - ua)) / (1 - ua); }
  const x = (m.now / 1000) * C.fps;
  if (C.mode === "pingpong") { const p = x % (2 * (n - 1)); return p < n - 1 ? p : 2 * (n - 1) - p; }
  return x % n;
}
export function render(k, t = 0, w = 480, h = 360, m = null) {
  const { A, B, view } = postures(k);
  const cl = m && clipOf(k);
  if (cl) {
    const { C, P, frame } = cl, n = P.length, x = clipPos(C, n, m), i = Math.floor(x) % n, j = C.mode === "loop" ? (i + 1) % n : Math.min(i + 1, n - 1), f = x - Math.floor(x);
    const lift = C.y ? (C.y[i] + (C.y[j] - C.y[i]) * f) * LEG : 0;
    return draw(blend(P[i], P[j], f), DIRS[view] || DIRS.side, POSE3D[k].db, w, h, frame, lift);
  }
  return draw(B && t > 0 ? blend(A, B, t) : A, DIRS[view] || DIRS.side, POSE3D[k].db, w, h);
}
// Enchaînement : le mannequin passe de la posture « from » (position A) à la posture « to » (position de départ de sa tenue)
export function renderMorph(from, to, t = 0, w = 480, h = 360) {
  const P = postures(from), Q = postures(to), end = Q.B || Q.A;
  const d1 = DIRS[P.view] || DIRS.side, d2 = DIRS[Q.view] || DIRS.side;
  const d0 = [0, 1, 2].map((i) => d1[i] + (d2[i] - d1[i]) * t);
  return draw(t <= 0 ? P.A : t >= 1 ? end : blend(P.A, end, t), d0, t < 0.5 ? POSE3D[from].db : POSE3D[to].db, w, h);
}
