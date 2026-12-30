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
  const cl = m && !POSE3D[k].photo && clipOf(k);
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

// ---- calage sur une photo : points 3D « monde » de MediaPipe (33 points) → angles du mannequin ----
// Même principe que tools/mocap/fit.html : on cherche les angles dont les segments (cuisse, tibia, bras…)
// pointent dans la même direction que ceux de la personne, par descente coordonnée, avec plusieurs départs.
const FIT_VARS = ["body.bend", "body.tilt", "body.turn", "torso.bend", "torso.tilt", "torso.turn", "head.nod", "head.turn"];
for (const s of ["l", "r"]) FIT_VARS.push(s + "_leg.raise", s + "_leg.straddle", s + "_leg.turn", s + "_knee.bend", s + "_ankle.bend", s + "_arm.raise", s + "_arm.straddle", s + "_arm.turn", s + "_elbow.bend");
const FIT_W = { spine: 3, head: 0.6, hips: 2, sh: 1.5, lth: 2, rth: 2, lsh: 2, rsh: 2, lft: 0.6, rft: 0.6, lua: 1.2, rua: 1.2, lfa: 1, rfa: 1 };
// bornes anatomiques (degrés) : l'optimisation ne sort pas de ces plages
const FIT_LIM = { "torso.bend": [-45, 95], "torso.tilt": [-45, 45], "torso.turn": [-70, 70], "head.nod": [-50, 50], "head.turn": [-80, 80] };
for (const s of ["l", "r"]) Object.assign(FIT_LIM, { [s + "_leg.raise"]: [-60, 170], [s + "_leg.straddle"]: [-30, 95], [s + "_leg.turn"]: [-70, 90], [s + "_knee.bend"]: [0, 160], [s + "_ankle.bend"]: [-60, 60],
  [s + "_arm.raise"]: [-120, 190], [s + "_arm.straddle"]: [-40, 180], [s + "_arm.turn"]: [-90, 90], [s + "_elbow.bend"]: [0, 160] });
const fget = (k) => { const [o, p] = k.split("."); return fig[o][p]; }, fset = (k, v) => { const [o, p] = k.split("."); fig[o][p] = v; };
const fP = (j, x = 0) => fig[j].point(x, 0, 0), fd = (a, b) => b.clone().sub(a).normalize();
function fitDirs() {
  fig.updateMatrixWorld(true); const m = {};
  m.spine = fd(fP("pelvis"), fP("neck")); m.head = fd(fP("neck"), fig.head.point(0, 3, 0)); m.hips = fd(fP("r_leg"), fP("l_leg")); m.sh = fd(fP("r_arm"), fP("l_arm"));
  for (const s of ["l", "r"]) { m[s + "th"] = fd(fP(s + "_leg"), fP(s + "_knee")); m[s + "sh"] = fd(fP(s + "_knee"), fP(s + "_ankle")); m[s + "ft"] = fd(fP(s + "_ankle"), fP(s + "_ankle", 5));
    m[s + "ua"] = fd(fP(s + "_arm"), fP(s + "_elbow")); m[s + "fa"] = fd(fP(s + "_elbow"), fP(s + "_wrist")); }
  return m;
}
export function fitWorld(lm) {
  // repère de la caméra (x vers la droite de l'image, y vers le haut, z vers la caméra) → repère du mannequin
  // la caméra de la photo est placée comme celle de la vue « profil » : le mannequin s'affiche comme sur la photo
  const U = new THREE.Vector3(0, 1, 0), F = new THREE.Vector3(DIRS.side[0], 0, DIRS.side[2]).normalize(), L = new THREE.Vector3().crossVectors(U, F);
  const W = (i) => { const q = lm[i]; return new THREE.Vector3().addScaledVector(L, q.x).addScaledVector(U, -q.y).addScaledVector(F, -q.z); };
  const mid = (a, b) => W(a).add(W(b)).multiplyScalar(0.5), sg = (a, b) => b.clone().sub(a).normalize();
  // confiance de chaque segment (points peu visibles : moins de poids)
  const vis = (...ii) => Math.max(0.15, Math.min(...ii.map((i) => lm[i].visibility ?? 1)));
  const CW = { spine: vis(11, 12, 23, 24), head: vis(7, 8, 11, 12), hips: vis(23, 24), sh: vis(11, 12) };
  for (const [s, o] of [["l", 0], ["r", 1]]) Object.assign(CW, { [s + "th"]: vis(23 + o, 25 + o), [s + "sh"]: vis(25 + o, 27 + o), [s + "ft"]: vis(27 + o, 31 + o), [s + "ua"]: vis(11 + o, 13 + o), [s + "fa"]: vis(13 + o, 15 + o) });
  const t = { spine: sg(mid(23, 24), mid(11, 12)), head: sg(mid(11, 12), mid(7, 8)), hips: sg(W(24), W(23)), sh: sg(W(12), W(11)) };
  for (const [s, o] of [["l", 0], ["r", 1]]) { t[s + "th"] = sg(W(23 + o), W(25 + o)); t[s + "sh"] = sg(W(25 + o), W(27 + o)); t[s + "ft"] = sg(W(27 + o), W(31 + o));
    t[s + "ua"] = sg(W(11 + o), W(13 + o)); t[s + "fa"] = sg(W(13 + o), W(15 + o)); }
  const D0 = JSON.parse(JSON.stringify(DEF));
  const loss = (x) => { fig.posture = D0; for (let i = 0; i < FIT_VARS.length; i++) fset(FIT_VARS[i], x[i]); const m = fitDirs(); let e = 0;
    for (const k in FIT_W) e += FIT_W[k] * CW[k] * (1 - m[k].dot(t[k]));
    for (let i = 0; i < FIT_VARS.length; i++) { const k = FIT_VARS[i]; if (k.endsWith("turn") && i !== 2) e += 2e-5 * x[i] * x[i]; else if (/elbow|knee|ankle/.test(k)) e += 3e-6 * x[i] * x[i]; }
    return e; };
  const LIM = FIT_VARS.map((k) => FIT_LIM[k] || [-1e9, 1e9]);
  const descend = (x, steps, only = null) => { let e = loss(x); for (const st of steps) { let imp = true, it = 0; while (imp && it++ < 12) { imp = false;
    for (let i = 0; i < x.length; i++) { if (only && !only.includes(i)) continue; for (const s of [1, -1]) { const y = x.slice(); y[i] += s * st; if (y[i] < LIM[i][0] || y[i] > LIM[i][1]) continue; const ey = loss(y); if (ey < e - 1e-7) { e = ey; x = y; imp = true; break; } } } } } return { x, e }; };
  fig.posture = D0; const base = FIT_VARS.map(fget);
  let best = null;
  for (const turn of [0, 90, 180, -90]) for (const bend of [0, 85]) for (const tilt of [0, 80, -80]) {
    if (bend && tilt) continue;
    const x = base.slice(); x[2] = turn; x[0] = bend; x[1] = tilt;
    const r = descend(x, [24, 12, 6]); if (!best || r.e < best.e) best = r; }
  // chaque membre : plusieurs départs (bras levés, écartés, jambe fléchie…), on garde ce qui améliore
  const ix = (n) => FIT_VARS.indexOf(n);
  for (const s of ["l", "r"]) {
    const arm = [ix(s + "_arm.raise"), ix(s + "_arm.straddle"), ix(s + "_arm.turn"), ix(s + "_elbow.bend")];
    for (const [ra, st] of [[170, 0], [90, 0], [0, 80], [-40, 0], [60, 60], [120, 30]]) { const x = best.x.slice(); x[arm[0]] = ra; x[arm[1]] = st; x[arm[2]] = 0; x[arm[3]] = 5; const r = descend(x, [12, 6], arm); if (r.e < best.e) best = r; }
    const leg = [ix(s + "_leg.raise"), ix(s + "_leg.straddle"), ix(s + "_leg.turn"), ix(s + "_knee.bend")];
    for (const [ra, st, kn] of [[0, 0, 0], [90, 0, 90], [90, 0, 0], [-30, 0, 0], [30, 60, 120], [140, 0, 140]]) { const x = best.x.slice(); x[leg[0]] = ra; x[leg[1]] = st; x[leg[2]] = 0; x[leg[3]] = kn; const r = descend(x, [12, 6], leg); if (r.e < best.e) best = r; }
  }
  best = descend(best.x, [6, 3, 1]);
  // on garde les angles qui s'écartent de la position neutre ; l'orientation (body.turn) est laissée à la vue choisie
  fig.posture = D0; const j = {};
  FIT_VARS.forEach((k, i) => { const v = Math.round(best.x[i]), d = Math.round(fget(k)); if (i === 2 || Math.abs(v - d) >= 2) j[k] = v; });
  fig.postureString = JSON.stringify(DEF);
  return { j, err: +best.e.toFixed(3), turn: Math.round(best.x[2]) };
}
// ressemblance de deux jeux d'angles (orientation globale ignorée) : moyenne des cosinus entre segments, 1 = identiques
export function poseSim(ja, jb) {
  const dirs = (j) => { fig.postureString = JSON.stringify(DEF); setJoints(j); fig.body.turn = 0; return fitDirs(); };
  const a = dirs(ja), b = dirs(jb); let s = 0, n = 0;
  for (const k of ["spine", "lth", "rth", "lsh", "rsh", "lua", "rua", "lfa", "rfa"]) { s += a[k].dot(b[k]); n++; }
  fig.postureString = JSON.stringify(DEF); return s / n;
}
export const poseOf = (k) => POSE3D[k];
// orientation de la caméra de chaque vue autour de la verticale (degrés)
export const viewYaw = (v) => { const d = DIRS[v] || DIRS.side; return (Math.atan2(d[0], d[2]) * 180) / Math.PI; };
// remplace la posture d'une clé (atelier photo, réglages enregistrés sur l'appareil)
const ORIG = {};
export function setPose(k, j, view) { if (!(k in ORIG)) ORIG[k] = POSE3D[k] || null; POSE3D[k] = { ...(POSE3D[k] || {}), j, photo: true, ...(view ? { view } : {}) }; delete cache[k]; }
export function resetPose(k) { if (k in ORIG) { if (ORIG[k]) POSE3D[k] = ORIG[k]; else delete POSE3D[k]; delete ORIG[k]; delete cache[k]; } }
