import * as THREE from 'three';

export const rocketConfig = {
  headBone: 'Bip01_Head',
  headAxes: { pitch: [0, 0, 1], yaw: [1, 0, 0] },
  cameraPosition: [0, 1.12, 1.32],
  cameraTarget: [0, 1.00, 0.08],
  morphMap: {},
};

const shapes = [
  'AA_VI_00_Sil',
  'AA_VI_01_PP',
  'AA_VI_02_FF',
  'AA_VI_03_TH',
  'AA_VI_04_DD',
  'AA_VI_05_KK',
  'AA_VI_06_CH',
  'AA_VI_07_SS',
  'AA_VI_08_nn',
  'AA_VI_09_RR',
  'AA_VI_10_aa',
  'AA_VI_11_E',
  'AA_VI_12_I',
  'AA_VI_13_O',
  'AA_VI_14_U',
  'AK_03_BrowInnerUp',
  'AK_09_EyeBlinkLeft',
  'AK_10_EyeBlinkRight',
  'AK_11_EyeLookDownLeft',
  'AK_12_EyeLookDownRight',
  'AK_13_EyeLookInLeft',
  'AK_14_EyeLookInRight',
  'AK_15_EyeLookOutLeft',
  'AK_16_EyeLookOutRight',
  'AK_17_EyeLookUpLeft',
  'AK_18_EyeLookUpRight',
  'AK_44_MouthSmileLeft',
  'AK_45_MouthSmileRight',
];

const alias = {
  eyeBlinkLeft: 'AK_09_EyeBlinkLeft',
  eyeBlinkRight: 'AK_10_EyeBlinkRight',
  mouthSmileLeft: 'AK_44_MouthSmileLeft',
  mouthSmileRight: 'AK_45_MouthSmileRight',
  browInnerUp: 'AK_03_BrowInnerUp',
  browUp: 'AK_03_BrowInnerUp',
  eyeLookDownLeft: 'AK_11_EyeLookDownLeft',
  eyeLookDownRight: 'AK_12_EyeLookDownRight',
  eyeLookInLeft: 'AK_13_EyeLookInLeft',
  eyeLookInRight: 'AK_14_EyeLookInRight',
  eyeLookOutLeft: 'AK_15_EyeLookOutLeft',
  eyeLookOutRight: 'AK_16_EyeLookOutRight',
  eyeLookUpLeft: 'AK_17_EyeLookUpLeft',
  eyeLookUpRight: 'AK_18_EyeLookUpRight',
};

// Map all Rocketbox visemes with uppercase, lowercase, and original keys
for (const s of shapes.filter(s => s.startsWith('AA_'))) {
  const tag = s.split('_').at(-1);
  alias['viseme_' + tag.toUpperCase()] = s;
  alias['viseme_' + tag.toLowerCase()] = s;
  alias['viseme_' + tag] = s;
  alias[s] = s;
}

for (const [key, suffix] of Object.entries(alias)) {
  rocketConfig.morphMap[key] = 'blendShape1.' + suffix;
}

/**
 * Creates an authentic architectural IELTS Examination Room environment:
 * - Natural Scandinavian acoustic white oak slat feature wall (depth at z = -1.75)
 * - Executive ergonomic mid-back chair (shoulder height, NO awkward headrest box)
 * - Built-in academic walnut bookshelf with linguistics reference volumes and subtle LED illumination
 * - Official British Council examiner accreditation certificate with gold seal
 * - Executive walnut examination desk with leather blotter, candidate folder, timer, pen, and water glass
 * - Natural morning daylight reveal panel and architectural studio lighting
 */
export function createOffice(scene) {
  const group = new THREE.Group();
  group.name = 'Office';

  const box = (w, h, d, x, y, z, color, roughness = 0.75, metalness = 0.0) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color, roughness, metalness })
    );
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  };

  const cyl = (rt, rb, h, seg, x, y, z, color, roughness = 0.65, metalness = 0.0) => {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(rt, rb, h, seg),
      new THREE.MeshStandardMaterial({ color, roughness, metalness })
    );
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // 1. FLOOR & ACOUSTIC CARPET
  // ─────────────────────────────────────────────────────────────────────────────
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 12),
    new THREE.MeshStandardMaterial({ color: 0x22252a, roughness: 0.92, metalness: 0.02 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.01, 0);
  floor.receiveShadow = true;
  group.add(floor);

  // Soft charcoal-slate acoustic desk runner
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 3.4),
    new THREE.MeshStandardMaterial({ color: 0x2a2e35, roughness: 0.95, metalness: 0.0 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.002, 0.35);
  rug.receiveShadow = true;
  group.add(rug);

  // ─────────────────────────────────────────────────────────────────────────────
  // 2. BACK WALL & SCANDINAVIAN OAK ACOUSTIC SLATS (ROOM DEPTH AT z = -1.75)
  // ─────────────────────────────────────────────────────────────────────────────
  // Charcoal acoustic felt backing
  box(7.2, 3.8, 0.06, 0, 1.5, -1.75, 0x1a1d22, 0.96);

  // Architectural vertical white oak slats (warm, wide Scandinavian proportions)
  for (let x = -2.2; x <= 2.2; x += 0.095) {
    box(0.065, 2.9, 0.024, x, 1.45, -1.71, 0x9e7a54, 0.64, 0.02);
  }

  // Baseboard skirting trim
  box(7.2, 0.12, 0.04, 0, 0.06, -1.72, 0x141619, 0.75);

  // Top ceiling cove lighting trim with warm ambient wash
  const cove = box(5.6, 0.03, 0.06, 0, 2.82, -1.69, 0xffeed2, 0.2);
  cove.material.emissive = new THREE.Color(0xffeed2);
  cove.material.emissiveIntensity = 0.55;

  // ─────────────────────────────────────────────────────────────────────────────
  // 3. ARCHITECTURAL LEFT DAYLIGHT WINDOW REVEAL
  // ─────────────────────────────────────────────────────────────────────────────
  const windowGlow = box(0.28, 2.4, 0.04, -2.2, 1.55, -0.7, 0xe8f2ff, 0.1);
  windowGlow.material.emissive = new THREE.Color(0xdbe9fc);
  windowGlow.material.emissiveIntensity = 0.5;
  box(0.32, 2.46, 0.03, -2.2, 1.55, -0.72, 0x181a1d, 0.8);

  // ─────────────────────────────────────────────────────────────────────────────
  // 4. OFFICIAL EXAMINER ACCREDITATION CERTIFICATE (LEFT WALL)
  // ─────────────────────────────────────────────────────────────────────────────
  // Dark walnut outer frame
  box(0.64, 0.78, 0.032, -1.35, 1.52, -1.68, 0x261c14, 0.42);
  // Gold inner bevel reveal
  box(0.60, 0.74, 0.016, -1.35, 1.52, -1.67, 0xd4af37, 0.25, 0.85);
  // Archival off-white matting
  box(0.56, 0.70, 0.014, -1.35, 1.52, -1.662, 0xf6f4ed, 0.9);
  // Parchment certificate document
  box(0.46, 0.58, 0.01, -1.35, 1.52, -1.654, 0xeee8dc, 0.82);
  // British Council royal navy accreditation header bar
  box(0.44, 0.07, 0.012, -1.35, 1.73, -1.65, 0x003d73, 0.5);
  // Emrossed gold credential seal medal
  const seal = cyl(0.034, 0.034, 0.008, 24, -1.35, 1.34, -1.646, 0xd4af37, 0.22, 0.88);
  seal.rotation.x = Math.PI / 2;
  // Crimson credential ribbon tail
  const ribbon1 = box(0.016, 0.045, 0.004, -1.36, 1.30, -1.644, 0x821626, 0.6);
  ribbon1.rotation.z = 0.2;
  const ribbon2 = box(0.016, 0.045, 0.004, -1.34, 1.30, -1.644, 0x821626, 0.6);
  ribbon2.rotation.z = -0.2;

  // ─────────────────────────────────────────────────────────────────────────────
  // 5. EXECUTIVE CREDENZA & BOOKSHELF (RIGHT WALL, AUTHENTIC ROOM OBJECTS)
  // ─────────────────────────────────────────────────────────────────────────────
  // Architectural walnut bookcase cabinet frame
  box(0.74, 1.84, 0.34, 1.42, 1.18, -1.35, 0x38261b, 0.45, 0.02);
  // Interior dark felt backing
  box(0.68, 1.76, 0.02, 1.42, 1.18, -1.20, 0x1e2126, 0.85);
  // Shelves
  box(0.70, 0.03, 0.32, 1.42, 1.62, -1.35, 0x442e20, 0.42);
  box(0.70, 0.03, 0.32, 1.42, 1.14, -1.35, 0x442e20, 0.42);
  box(0.70, 0.03, 0.32, 1.42, 0.66, -1.35, 0x442e20, 0.42);

  // Micro LED warm shelf edge accent
  const shelfLed1 = box(0.66, 0.012, 0.02, 1.42, 1.605, -1.21, 0xffeed8, 0.2);
  shelfLed1.material.emissive = new THREE.Color(0xffeed8);
  shelfLed1.material.emissiveIntensity = 0.35;
  const shelfLed2 = box(0.66, 0.012, 0.02, 1.42, 1.125, -1.21, 0xffeed8, 0.2);
  shelfLed2.material.emissive = new THREE.Color(0xffeed8);
  shelfLed2.material.emissiveIntensity = 0.35;

  // Upper shelf: Reference books (Oxford English Dictionary, Cambridge IELTS guides)
  const bookColors = [0x5b1a20, 0x192b45, 0x1e382b, 0x2c2d32, 0x6e2418, 0x22354a, 0xdfd8c8];
  let bookX = 1.16;
  bookColors.forEach((col, i) => {
    const bw = 0.036 + (i % 3) * 0.008;
    const bh = 0.24 + (i % 2) * 0.03;
    const bd = 0.20;
    box(bw, bh, bd, bookX + bw / 2, 1.62 + bh / 2, -1.34, col, 0.65);
    bookX += bw + 0.008;
  });

  // Middle shelf: Ceramic stoneware artifact & examiner handbook
  // Sculptural vase
  cyl(0.045, 0.065, 0.22, 22, 1.25, 1.25, -1.35, 0xedeae2, 0.28);
  // Navy examiner handbook binder
  const handbook = box(0.05, 0.28, 0.22, 1.50, 1.28, -1.35, 0x142338, 0.6);
  handbook.rotation.z = -0.06;

  // Lower shelf / credenza top: Minimalist concrete planter with sculptural desktop succulent
  cyl(0.065, 0.055, 0.11, 20, 1.40, 0.72, -1.35, 0xd0ccc4, 0.75);
  cyl(0.06, 0.06, 0.02, 16, 1.40, 0.78, -1.35, 0x241d18, 0.95);
  // Compact neat green rosette leaves
  [0, 1.25, 2.5, 3.75, 5.0].forEach((ang) => {
    const petal = box(0.045, 0.07, 0.015, 1.40 + Math.sin(ang) * 0.035, 0.81, -1.35 + Math.cos(ang) * 0.035, 0x305036, 0.5);
    petal.rotation.set(0.4 * Math.cos(ang), ang, -0.4 * Math.sin(ang));
  });

  // ─────────────────────────────────────────────────────────────────────────────
  // 6. EXAMINER'S ERGONOMIC MID-BACK EXECUTIVE CHAIR (BEHIND EVELYN)
  // Strictly shoulder-height: NO blocky headrest sticking out behind her head!
  // ─────────────────────────────────────────────────────────────────────────────
  // Contoured mid-back backrest (stops at shoulder blade level, y = 0.96)
  box(0.48, 0.44, 0.055, 0, 0.96, -0.19, 0x212327, 0.82);
  // Brushed alloy backrest perimeter bezel frame
  box(0.50, 0.46, 0.025, 0, 0.96, -0.21, 0x343940, 0.4, 0.6);
  // Lower lumbar support reinforcement bar
  box(0.40, 0.045, 0.04, 0, 0.80, -0.22, 0x2c3036, 0.45, 0.5);

  // Seat cushion base
  box(0.52, 0.075, 0.46, 0, 0.48, -0.06, 0x212327, 0.84);
  // Under-seat tilt mechanism housing
  box(0.32, 0.06, 0.28, 0, 0.42, -0.06, 0x181a1d, 0.5, 0.7);

  // Ergonomic armrest supports & soft pads
  for (const x of [-0.28, 0.28]) {
    cyl(0.014, 0.014, 0.24, 14, x, 0.63, -0.08, 0xc8c8c8, 0.2, 0.9);
    box(0.052, 0.024, 0.26, x, 0.76, -0.08, 0x1c1e21, 0.7);
  }

  // Central pneumatic column
  cyl(0.032, 0.032, 0.38, 16, 0, 0.22, -0.06, 0xc4c4c4, 0.25, 0.85);

  // ─────────────────────────────────────────────────────────────────────────────
  // 7. EXECUTIVE WALNUT EXAMINATION DESK (IN FRONT OF EXAMINER)
  // Spans prominently in the lower viewport across the candidate's field of view
  // ─────────────────────────────────────────────────────────────────────────────
  // Main finished walnut desktop
  box(1.84, 0.044, 0.82, 0, 0.72, 0.52, 0x4e3525, 0.38, 0.02);
  // Chamfered front bevel edge runner
  box(1.84, 0.018, 0.03, 0, 0.706, 0.935, 0x563b2a, 0.42);

  // Matte black architectural steel frame legs
  for (const x of [-0.76, 0.76]) {
    box(0.045, 0.70, 0.045, x, 0.36, 0.24, 0x1b1d20, 0.52, 0.35);
    box(0.045, 0.70, 0.045, x, 0.36, 0.80, 0x1b1d20, 0.52, 0.35);
    box(0.045, 0.03, 0.60, x, 0.02, 0.52, 0x1b1d20, 0.52, 0.35);
    box(0.045, 0.03, 0.60, x, 0.69, 0.52, 0x1b1d20, 0.52, 0.35);
  }
  // Rear modesty crossbar
  box(1.48, 0.04, 0.04, 0, 0.42, 0.24, 0x1b1d20, 0.52, 0.35);

  // Midnight charcoal leather desk blotter pad with stitched edge
  box(0.96, 0.009, 0.52, 0, 0.745, 0.52, 0x1f2226, 0.72);

  // ─────────────────────────────────────────────────────────────────────────────
  // 8. OFFICIAL IELTS TEST ACCESSORIES ON DESK
  // ─────────────────────────────────────────────────────────────────────────────
  // A. British Council candidate evaluation portfolio folder (rich burgundy)
  const folder = box(0.24, 0.014, 0.32, -0.32, 0.753, 0.48, 0x5a1824, 0.58);
  folder.rotation.y = 0.08;
  const docs = box(0.22, 0.008, 0.29, -0.32, 0.761, 0.48, 0xf6f3ec, 0.85);
  docs.rotation.y = 0.08;

  // B. Examiner's sleek executive rollerball pen
  const pen = cyl(0.0045, 0.0045, 0.14, 14, -0.24, 0.754, 0.43, 0x26282b, 0.3, 0.8);
  pen.rotation.z = Math.PI / 2;
  pen.rotation.y = 0.32;
  const penClip = box(0.003, 0.004, 0.045, -0.24, 0.758, 0.42, 0xd0d0d0, 0.15, 0.95);
  penClip.rotation.y = 0.32;

  // C. Candidate verification desk card
  const candidateCard = box(0.14, 0.008, 0.09, 0.34, 0.753, 0.64, 0xfcfbf7, 0.82);
  candidateCard.rotation.y = -0.12;
  const cardStripe = box(0.14, 0.009, 0.016, 0.34, 0.754, 0.605, 0xd42636, 0.65);
  cardStripe.rotation.y = -0.12;

  // D. Official digital examination timer with illuminated readout
  box(0.095, 0.018, 0.065, 0.28, 0.756, 0.42, 0x191b1e, 0.45);
  const timerScreen = box(0.052, 0.002, 0.026, 0.28, 0.766, 0.42, 0x04180f, 0.3);
  timerScreen.material.emissive = new THREE.Color(0x00cc7a);
  timerScreen.material.emissiveIntensity = 0.5;
  const recDot = box(0.006, 0.003, 0.006, 0.315, 0.766, 0.42, 0xff1e1e, 0.2);
  recDot.material.emissive = new THREE.Color(0xff0000);
  recDot.material.emissiveIntensity = 0.95;

  // E. Modern glass tumbler with clear water
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.027, 0.092, 22),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.88,
      opacity: 1,
      transparent: true,
      roughness: 0.03,
      ior: 1.5,
      thickness: 0.04,
    })
  );
  glass.position.set(0.48, 0.796, 0.50);
  glass.castShadow = true;
  group.add(glass);

  // Water level inside glass
  const water = cyl(0.029, 0.025, 0.058, 20, 0.48, 0.778, 0.50, 0xd6e8fa, 0.05);
  water.material.transparent = true;
  water.material.opacity = 0.62;

  scene.add(group);
  return group;
}
