// Mannequin 3D des postures, rendu hors écran puis recopié dans les canevas de la page.
// Utilise mannequin.js (GPL-3.0, voir vendor/mannequin). Ce fichier est sous GPL-3.0.
import * as THREE from "three";
import { Female, getStage, blend } from "./vendor/mannequin/mannequin.js";
import { POSE3D } from "./poses3d.js";

const { renderer, scene, camera } = getStage();
const fig = new Female();
// tenue : t-shirt sarcelle, legging sombre, peau claire (mannequin bois clair)
fig.recolor("#eadccb", "#2a3033", "#1d2629", "#cbb9a4", "#eadccb", "#2f7a72", "#cbb9a4");
for (const p of ["l_leg", "r_leg", "l_knee", "r_knee"]) try { fig[p].recolor("#1d2629", "#26353a"); } catch (e) {}
const DEF = JSON.parse(fig.postureString);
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
let yaw = 0; export function setYaw(v) { yaw = v; } export function getYaw() { return yaw; }
const box = new THREE.Box3(), ctr = new THREE.Vector3(), size = new THREE.Vector3();
const DIRS = { side: [1, 0.16, 0.05], front: [0.05, 0.16, 1], three: [0.75, 0.32, 0.65] };

function draw(posture, d0, dbMode, w, h) {
  DB[0].visible = !!dbMode && dbMode !== "kb"; DB[1].visible = dbMode === "hands"; KB.visible = dbMode === "kb";
  fig.posture = posture;
  fig.stepOnGround();
  fig.updateMatrixWorld(true);
  box.setFromObject(fig); box.getCenter(ctr); box.getSize(size);
  shadow.position.set(ctr.x, box.min.y + 0.002, ctr.z); shadow.scale.set(Math.max(size.x, size.z) * 0.62 + 0.2, Math.max(size.x, size.z) * 0.62 + 0.2, 1);
  if (renderer.domElement.width !== w || renderer.domElement.height !== h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const dir = new THREE.Vector3(d0[0] * c + d0[2] * s, d0[1], -d0[0] * s + d0[2] * c).normalize();
  const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const ext = Math.max(size.x, size.y, size.z);
  const dist = Math.max((size.y / 2) / tan, (ext / 2) / (tan * camera.aspect)) * 1.25 + ext * 0.4;
  camera.position.copy(ctr).addScaledVector(dir, dist); camera.lookAt(ctr);
  renderer.render(scene, camera);
  return renderer.domElement;
}
export function render(k, t = 0, w = 480, h = 360) {
  const { A, B, view } = postures(k);
  return draw(B && t > 0 ? blend(A, B, t) : A, DIRS[view] || DIRS.side, POSE3D[k].db, w, h);
}
// Enchaînement : le mannequin passe de la posture « from » (position A) à la posture « to » (position de départ de sa tenue)
export function renderMorph(from, to, t = 0, w = 480, h = 360) {
  const P = postures(from), Q = postures(to), end = Q.B || Q.A;
  const d1 = DIRS[P.view] || DIRS.side, d2 = DIRS[Q.view] || DIRS.side;
  const d0 = [0, 1, 2].map((i) => d1[i] + (d2[i] - d1[i]) * t);
  return draw(t <= 0 ? P.A : t >= 1 ? end : blend(P.A, end, t), d0, t < 0.5 ? POSE3D[from].db : POSE3D[to].db, w, h);
}
