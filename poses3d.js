// Postures du mannequin 3D (angles en degrés, voir le guide de mannequin.js).
// j = position principale ; b = seconde position pour les exercices en mouvement (l'animation va de j à b) ;
// view = side (profil), front (face) ou three (trois-quarts). Côté « gauche » = membre l_ ; le côté droit est obtenu en miroir.
const STAND = { "l_leg.raise": 0, "r_leg.raise": 0, "l_knee.bend": 0, "r_knee.bend": 0, "l_ankle.bend": 0, "r_ankle.bend": 0, "torso.bend": 0 };
const QUAD = { "body.bend": 90, "l_leg.raise": 90, "r_leg.raise": 90, "l_knee.bend": 90, "r_knee.bend": 90, "l_arm.raise": 90, "r_arm.raise": 90, "head.nod": -25 };
const SUPINE = { "body.bend": -90 };
const PRONE = { "body.bend": 90 };
const PLANK = { "body.bend": 78, "l_arm.raise": 80, "r_arm.raise": 80, "l_ankle.bend": 30, "r_ankle.bend": 30, "head.nod": -10 };
export const POSE3D = {
  mountain: { view: "front", j: { "l_arm.straddle": 8, "r_arm.straddle": 8 } },
  airSquat: { j: { "l_leg.raise": 85, "r_leg.raise": 85, "l_knee.bend": 110, "r_knee.bend": 110, "l_ankle.bend": -20, "r_ankle.bend": -20, "torso.bend": 30, "l_arm.raise": 80, "r_arm.raise": 80 },
              b: { ...STAND, "torso.bend": 5 } },
  goblet: { db: "chest", j: { "l_leg.raise": 85, "r_leg.raise": 85, "l_knee.bend": 110, "r_knee.bend": 110, "l_ankle.bend": -20, "r_ankle.bend": -20, "torso.bend": 25, "l_arm.raise": 35, "r_arm.raise": 35, "l_elbow.bend": 130, "r_elbow.bend": 130 },
            b: { ...STAND } },
  chair: { j: { "l_leg.raise": 65, "r_leg.raise": 65, "l_knee.bend": 85, "r_knee.bend": 85, "l_ankle.bend": -20, "r_ankle.bend": -20, "torso.bend": 25, "l_arm.raise": 165, "r_arm.raise": 165 } },

  dog: { j: { "body.bend": 130, "l_leg.raise": 95, "r_leg.raise": 95, "l_arm.raise": 175, "r_arm.raise": 175, "l_ankle.bend": 20, "r_ankle.bend": 20 } },
  pikePush: { j: { "body.bend": 130, "l_leg.raise": 95, "r_leg.raise": 95, "l_arm.raise": 150, "r_arm.raise": 150, "l_elbow.bend": 70, "r_elbow.bend": 70, "l_ankle.bend": 20, "r_ankle.bend": 20 },
              b: { "l_arm.raise": 175, "r_arm.raise": 175, "l_elbow.bend": 0, "r_elbow.bend": 0 } },
  plank: { j: { ...PLANK } },
  pushup: { j: { ...PLANK, "body.bend": 86, "l_arm.raise": 55, "r_arm.raise": 55, "l_elbow.bend": 85, "r_elbow.bend": 85 }, b: { ...PLANK } },
  mountainCl: { j: { ...PLANK, "l_leg.raise": 95, "l_knee.bend": 110 }, b: { "l_leg.raise": 0, "l_knee.bend": 0, "r_leg.raise": 95, "r_knee.bend": 110 } },
  catcow: { j: { ...QUAD, "torso.bend": -18, "head.nod": -40 }, b: { "torso.bend": 22, "head.nod": 20 } },
  birddog: { view: "three", j: { ...QUAD, "l_arm.raise": 180, "r_leg.raise": 0, "r_knee.bend": 0 }, b: { "l_arm.raise": 90, "r_arm.raise": 180, "r_leg.raise": 90, "r_knee.bend": 90, "l_leg.raise": 0, "l_knee.bend": 0 } },
  child: { j: { "l_leg.raise": 95, "r_leg.raise": 95, "l_knee.bend": 172, "r_knee.bend": 172, "l_ankle.bend": -60, "r_ankle.bend": -60, "torso.bend": 95, "l_arm.raise": 175, "r_arm.raise": 175, "head.nod": 10 } },
  cobra: { j: { ...PRONE, "torso.bend": -35, "l_arm.raise": 60, "r_arm.raise": 60, "l_elbow.bend": 40, "r_elbow.bend": 40, "head.nod": -15, "l_ankle.bend": 60, "r_ankle.bend": 60 } },
  superman: { j: { ...PRONE, "torso.bend": -15, "l_arm.raise": 170, "r_arm.raise": 170, "l_leg.raise": -15, "r_leg.raise": -15, "l_ankle.bend": 60, "r_ankle.bend": 60 }, b: { "torso.bend": 0, "l_leg.raise": 0, "r_leg.raise": 0 } },
  savasana: { j: { ...SUPINE, "l_arm.straddle": 20, "r_arm.straddle": 20, "l_ankle.bend": -30, "r_ankle.bend": -30 } },
  bridge: { j: { "body.bend": -118, "l_knee.bend": 105, "r_knee.bend": 105, "l_ankle.bend": 20, "r_ankle.bend": 20, "l_arm.raise": -28, "r_arm.raise": -28, "head.nod": 30 } },
  slBridge: { j: { "body.bend": -118, "l_knee.bend": 105, "l_ankle.bend": 20, "r_leg.raise": 28, "l_arm.raise": -28, "r_arm.raise": -28, "head.nod": 30 },
},
  deadbug: { j: { ...SUPINE, "l_arm.raise": 90, "r_arm.raise": 90, "l_leg.raise": 90, "r_leg.raise": 90, "l_knee.bend": 90, "r_knee.bend": 90 }, b: { "l_arm.raise": 180, "r_leg.raise": 20, "r_knee.bend": 0 } },
  hamstring: { j: { ...SUPINE, "l_leg.raise": 85, "l_arm.raise": 75, "r_arm.raise": 75, "l_elbow.bend": 30, "r_elbow.bend": 30 } },
  twist: { j: { ...SUPINE, "l_leg.raise": 90, "l_knee.bend": 90, "l_leg.straddle": -60, "l_arm.straddle": 85, "r_arm.straddle": 85, "head.turn": 40 } },
  fold: { j: { "torso.bend": 105, "l_knee.bend": 15, "r_knee.bend": 15, "l_arm.raise": 100, "r_arm.raise": 100, "head.nod": 20 } },
  breath: { view: "front", j: { "l_leg.raise": 90, "r_leg.raise": 90, "l_leg.straddle": 40, "r_leg.straddle": 40, "l_leg.turn": 60, "r_leg.turn": 60, "l_knee.bend": 145, "r_knee.bend": 145, "l_arm.raise": 30, "r_arm.raise": 30, "l_elbow.bend": 40, "r_elbow.bend": 40 } },
  butterfly: { view: "front", j: { "l_leg.raise": 75, "r_leg.raise": 75, "l_leg.straddle": 55, "r_leg.straddle": 55, "l_leg.turn": 70, "r_leg.turn": 70, "l_knee.bend": 150, "r_knee.bend": 150, "torso.bend": 10, "l_arm.raise": 45, "r_arm.raise": 45, "l_elbow.bend": 20, "r_elbow.bend": 20 } },
  jacks: { view: "front", j: { "l_arm.straddle": 160, "r_arm.straddle": 160, "l_leg.straddle": 22, "r_leg.straddle": 22 }, b: { "l_arm.straddle": 6, "r_arm.straddle": 6, "l_leg.straddle": 0, "r_leg.straddle": 0 } },
  press: { db: "hands", view: "front", j: { "l_arm.straddle": 170, "r_arm.straddle": 170 }, b: { "l_arm.straddle": 80, "r_arm.straddle": 80, "l_arm.turn": -90, "r_arm.turn": -90, "l_elbow.bend": 120, "r_elbow.bend": 120 } },
  altLunge: { j: { "l_leg.raise": 90, "l_knee.bend": 90, "r_leg.raise": -25, "r_knee.bend": 100 }, b: { ...STAND } },
  warrior2: { view: "front", j: { "l_leg.straddle": 48, "l_leg.turn": 90, "l_knee.bend": 95, "l_ankle.turn": 0, "r_leg.straddle": 38, "l_arm.straddle": 88, "r_arm.straddle": 88, "head.turn": 70 } },
  tree: { view: "front", j: { "r_leg.raise": 25, "r_leg.straddle": 55, "r_leg.turn": 70, "r_knee.bend": 140, "l_arm.raise": 45, "r_arm.raise": 45, "l_arm.straddle": -10, "r_arm.straddle": -10, "l_elbow.bend": 115, "r_elbow.bend": 115 } },
  triangle: { view: "front", j: { "l_leg.straddle": 35, "r_leg.straddle": 35, "l_leg.turn": 80, "torso.tilt": 60, "l_arm.straddle": 95, "r_arm.straddle": 95, "head.turn": 60 } },
  lowlunge: { j: { "l_leg.raise": 95, "l_knee.bend": 95, "r_leg.raise": -40, "r_knee.bend": 70, "r_ankle.bend": 40, "l_arm.raise": 170, "r_arm.raise": 170, "torso.bend": -8 } },
  revlunge: { db: "hands", j: { "l_leg.raise": 90, "l_knee.bend": 90, "r_leg.raise": -25, "r_knee.bend": 100, "l_arm.straddle": 6, "r_arm.straddle": 6 }, b: { ...STAND } },
  sideplank: { view: "front", j: { "body.tilt": 70, "l_arm.straddle": 70, "l_elbow.bend": 90, "r_arm.straddle": 170 } },
  hollow: { j: { ...SUPINE, "torso.bend": 25, "l_leg.raise": 30, "r_leg.raise": 30, "l_arm.raise": 155, "r_arm.raise": 155, "head.nod": 25 } },
  ytw: { j: { ...PRONE, "torso.bend": -8, "l_arm.raise": 150, "r_arm.raise": 150, "l_arm.straddle": 35, "r_arm.straddle": 35, "l_ankle.bend": 60, "r_ankle.bend": 60 }, b: { "torso.bend": 0, "l_arm.raise": 175, "r_arm.raise": 175, "l_arm.straddle": 10, "r_arm.straddle": 10 } },
  burpee: { view: "front", j: { "l_arm.straddle": 165, "r_arm.straddle": 165, "l_knee.bend": 10, "r_knee.bend": 10 }, b: { "l_leg.raise": 85, "r_leg.raise": 85, "l_knee.bend": 120, "r_knee.bend": 120, "torso.bend": 45, "l_arm.straddle": 10, "r_arm.straddle": 10, "l_arm.raise": 60, "r_arm.raise": 60 } },
  pogo: { view: "front", j: { "l_ankle.bend": 35, "r_ankle.bend": 35, "l_arm.straddle": 15, "r_arm.straddle": 15 }, b: { "l_ankle.bend": 0, "r_ankle.bend": 0, "l_knee.bend": 15, "r_knee.bend": 15 } },
  slRDL: { j: { "torso.bend": 80, "r_leg.raise": -80, "l_knee.bend": 12, "l_arm.raise": 85, "r_arm.raise": 85 }, b: { "torso.bend": 0, "r_leg.raise": -10, "l_knee.bend": 0, "l_arm.raise": 0, "r_arm.raise": 0 } },
  row: { db: "hands", j: { "torso.bend": 50, "l_leg.raise": 25, "r_leg.raise": 25, "l_knee.bend": 30, "r_knee.bend": 30, "l_arm.raise": 10, "r_arm.raise": 10, "l_elbow.bend": 95, "r_elbow.bend": 95 }, b: { "l_arm.raise": 50, "r_arm.raise": 50, "l_elbow.bend": 0, "r_elbow.bend": 0 } },
  slBalance: { view: "front", j: { "r_leg.raise": 30, "r_knee.bend": 60, "l_knee.bend": 8, "l_arm.straddle": 25, "r_arm.straddle": 25 } },
};
