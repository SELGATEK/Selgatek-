import * as THREE from 'three';
import type { AstroPose } from '../data/selgatekChapters';

export interface AstroProps {
  heroTablet: THREE.Group;
  problemGroup: THREE.Group;
  problemBlocks: THREE.Mesh[];
  problemMats: THREE.MeshStandardMaterial[];
  webGroup: THREE.Group;
  webKeyboard: THREE.Group;
  webCodeSnippets: THREE.Mesh[];
  phoneGroup: THREE.Group;
  phoneWaveBars: THREE.Mesh[];
  chartGroup: THREE.Group;
  chartBars: THREE.Mesh[];
  agentsGroup: THREE.Group;
  agentNodes: THREE.Group[];
  radarGroup: THREE.Group;
  radarWaves: THREE.Mesh[];
  launchpadGroup: THREE.Group;
}

export interface AstroDevRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArmPivot: THREE.Group;
  leftForearmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  rightForearmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  props: AstroProps;
  update: (params: {
    elapsed: number;
    delta: number;
    pose: AstroPose;
    problemOrder: number; // 0 = chaotic red/amber, 1 = aligned cyan order
    chartProgress: number; // 0..1
    cursorX: number; // -1..1
    cursorY: number; // -1..1
    waveBurst: number; // 0..1 decaying wave boost on click
    isMobile: boolean;
  }) => void;
  dispose: () => void;
}

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  maxAnisotropy = 4,
  isColor = true
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/** Subtle procedural velvet fur micro-grain bump map so light catches softly across charcoal fur. */
function makeVelvetBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const tex = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      let seed = 42;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      };
      for (let i = 0; i < 6500; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const len = 3 + rand() * 7;
        const ang = -Math.PI * 0.5 + (rand() - 0.5) * 0.35;
        const shade = Math.floor(92 + rand() * 88);
        ctx.strokeStyle = `rgba(${shade},${shade},${shade},0.32)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
        ctx.stroke();
      }
    },
    maxAnisotropy,
    false
  );
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/** Iconic minimal white skull icon printed on the oversized matte-black T-shirt. */
function makeSkullTeeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#14151a';
      ctx.fillRect(0, 0, w, h);

      // Subtle cotton fabric sheen noise
      ctx.fillStyle = 'rgba(255,255,255,0.015)';
      for (let y = 0; y < h; y += 3) {
        ctx.fillRect(0, y, w, 1);
      }

      // Clean cute minimalist skull centered on front chest
      const cx = w * 0.5;
      const cy = h * 0.42;
      ctx.fillStyle = '#f2f4f8';

      // Cranium
      ctx.beginPath();
      ctx.arc(cx, cy - 10, 56, 0, Math.PI * 2);
      ctx.fill();

      // Jaw
      ctx.beginPath();
      ctx.roundRect(cx - 34, cy + 20, 68, 42, 16);
      ctx.fill();

      // Cute rounded dark eye sockets
      ctx.fillStyle = '#14151a';
      ctx.beginPath();
      ctx.ellipse(cx - 21, cy - 2, 13, 15, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + 21, cy - 2, 13, 15, -0.08, 0, Math.PI * 2);
      ctx.fill();

      // Tiny inverted-heart nose
      ctx.beginPath();
      ctx.moveTo(cx, cy + 12);
      ctx.lineTo(cx - 7, cy + 25);
      ctx.lineTo(cx + 7, cy + 25);
      ctx.closePath();
      ctx.fill();

      // Teeth notches
      ctx.fillRect(cx - 17, cy + 44, 7, 18);
      ctx.fillRect(cx - 3, cy + 44, 7, 18);
      ctx.fillRect(cx + 11, cy + 44, 7, 18);
    },
    maxAnisotropy,
    true
  );
}

/** Builds the signature velvety dark charcoal streetwear rabbit 3D rig. */
export function createAstroDevRig(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): AstroDevRig {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // --- Shared PBR Material Palette matching the animated rabbit WebP ---
  const furBump = track(makeVelvetBumpTexture(maxAnisotropy));

  const charcoalFur = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x32343d,
      roughness: 0.88,
      metalness: 0.0,
      sheen: 1.0,
      sheenColor: new THREE.Color(0x9ca3be),
      sheenRoughness: 0.56,
      bumpMap: furBump,
      bumpScale: 0.015,
    })
  );

  const innerEarMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd0919c,
      roughness: 0.9,
      metalness: 0.0,
      sheen: 0.65,
      sheenColor: new THREE.Color(0xf4cbd2),
      sheenRoughness: 0.72,
    })
  );

  const pinkNoseMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf4a2b3,
      roughness: 0.45,
      metalness: 0.02,
    })
  );

  const glassesFrameMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd9dde6,
      roughness: 0.18,
      metalness: 0.92,
    })
  );

  const glassesLensMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0b0e14,
      roughness: 0.06,
      metalness: 0.72,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.6,
    })
  );

  const blackTeeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x16171d,
      roughness: 0.94,
      metalness: 0.0,
      sheen: 0.42,
      sheenColor: new THREE.Color(0x3a3e4d),
      sheenRoughness: 0.78,
    })
  );

  const skullTeeFrontMat = track(
    new THREE.MeshPhysicalMaterial({
      map: track(makeSkullTeeTexture(maxAnisotropy)),
      roughness: 0.92,
      metalness: 0.0,
      sheen: 0.42,
      sheenColor: new THREE.Color(0x3a3e4d),
      sheenRoughness: 0.78,
    })
  );

  const blushShortsMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4c4cb,
      roughness: 0.88,
      metalness: 0.0,
      sheen: 0.7,
      sheenColor: new THREE.Color(0xffe9ec),
      sheenRoughness: 0.65,
    })
  );

  const blushSneakerMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf0bcc5,
      roughness: 0.56,
      metalness: 0.04,
    })
  );

  const sneakerSoleMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf7f3f4,
      roughness: 0.72,
      metalness: 0.0,
    })
  );

  const cyanGlow = track(
    new THREE.MeshStandardMaterial({
      color: 0x00d2ff,
      emissive: 0x00b8ff,
      emissiveIntensity: 1.45,
      roughness: 0.2,
      metalness: 0.1,
    })
  );

  const navyTechMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x101c34,
      roughness: 0.42,
      metalness: 0.45,
    })
  );

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // --- 1. OVERSIZED MATTE-BLACK SKULL T-SHIRT TORSO ---
  const teeBodyGeo = track(new THREE.CylinderGeometry(0.36, 0.52, 0.76, 32, 8));
  // Subtle natural boxy streetwear flare at the hem
  const teePos = teeBodyGeo.attributes.position;
  for (let i = 0; i < teePos.count; i++) {
    const y = teePos.getY(i);
    const x = teePos.getX(i);
    const z = teePos.getZ(i);
    const t = (0.38 - y) / 0.76; // 0 top, 1 bottom
    const drape = 1 + Math.sin(t * Math.PI) * 0.06;
    const ripple = t > 0.75 ? Math.sin(Math.atan2(z, x) * 5) * 0.015 : 0;
    teePos.setX(i, x * drape + ripple * Math.sign(x || 1));
    teePos.setZ(i, z * 0.92 * drape);
  }
  teeBodyGeo.computeVertexNormals();
  const teeBody = new THREE.Mesh(teeBodyGeo, blackTeeMat);
  teeBody.position.y = 0.05;
  teeBody.castShadow = !isSoftwareGl;
  teeBody.receiveShadow = true;
  bodyGroup.add(teeBody);

  // Curved front chest patch with crisp white skull print (zero distortion/stretching!)
  const skullPatchGeo = track(new THREE.PlaneGeometry(0.46, 0.46, 12, 12));
  const sp = skullPatchGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const px = sp.getX(i);
    const py = sp.getY(i);
    const curveZ = -px * px * 0.55 - py * 0.16;
    sp.setZ(i, curveZ);
  }
  skullPatchGeo.computeVertexNormals();
  const skullPatch = new THREE.Mesh(skullPatchGeo, skullTeeFrontMat);
  skullPatch.position.set(0, 0.16, 0.425);
  bodyGroup.add(skullPatch);

  // Crew neck collar rim
  const neckCollar = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.24, 0.048, 12, 32)),
    blackTeeMat
  );
  neckCollar.rotation.x = Math.PI / 2;
  neckCollar.position.y = 0.42;
  bodyGroup.add(neckCollar);

  // Short velvety charcoal neck
  const neck = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.18, 0.21, 0.18, 20)),
    charcoalFur
  );
  neck.position.y = 0.47;
  bodyGroup.add(neck);

  // T-shirt bottom rounded hem fold
  const teeHem = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.47, 0.058, 14, 36)),
    blackTeeMat
  );
  teeHem.rotation.x = Math.PI / 2;
  teeHem.scale.set(1.06, 0.9, 1);
  teeHem.position.y = -0.31;
  bodyGroup.add(teeHem);

  // --- 2. BAGGY BLUSH-PINK CUFFED SHORTS & FLUFFY BUNNY TAIL ---
  const shortsWaist = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.43, 0.47, 0.24, 28)),
    blushShortsMat
  );
  shortsWaist.scale.set(1.04, 1, 0.94);
  shortsWaist.position.y = -0.42;
  shortsWaist.castShadow = !isSoftwareGl;
  bodyGroup.add(shortsWaist);

  // Paired cream-pink drawstring cords in front center
  [-0.04, 0.04].forEach((dx, idx) => {
    const cordCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(dx, -0.34, 0.43),
      new THREE.Vector3(dx * 1.45, -0.48, 0.48),
      new THREE.Vector3(dx * 1.15, idx === 0 ? -0.62 : -0.58, 0.46)
    );
    const cord = new THREE.Mesh(
      track(new THREE.TubeGeometry(cordCurve, 12, 0.013, 8, false)),
      sneakerSoleMat
    );
    bodyGroup.add(cord);
  });

  // Soft fluffy dark charcoal rabbit tail (clearly visible on profile/turns!)
  const bunnyTail = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.19, 20, 16)),
    charcoalFur
  );
  bunnyTail.scale.set(1.0, 0.98, 1.08);
  bunnyTail.position.set(0, -0.44, -0.48);
  bunnyTail.castShadow = !isSoftwareGl;
  bodyGroup.add(bunnyTail);

  // --- 3. SIGNATURE RABBIT HEAD, TALL EARS, AVIATOR SUNGLASSES & PINK NOSE ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.88, 0.02);
  bodyGroup.add(headGroup);

  // Sculpted plush chubby bunny head (wider soft lower cheeks, smooth rounded dome)
  const headGeo = track(new THREE.SphereGeometry(0.56, 36, 28));
  const hPos = headGeo.attributes.position;
  for (let i = 0; i < hPos.count; i++) {
    const x = hPos.getX(i);
    const y = hPos.getY(i);
    const z = hPos.getZ(i);
    const cheekBulge = y < 0.08 ? 1 + (0.08 - y) * 0.42 : 1 - (y - 0.08) * 0.14;
    const widthScale = 1.12 * THREE.MathUtils.clamp(cheekBulge, 0.9, 1.24);
    hPos.setXYZ(i, x * widthScale, y * 0.84, z * 0.94 * (y < 0.05 ? 1.06 : 0.98));
  }
  headGeo.computeVertexNormals();
  const headMesh = new THREE.Mesh(headGeo, charcoalFur);
  headMesh.castShadow = !isSoftwareGl;
  headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  // Plump whisker-muzzle cheek cushions
  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.18, 20, 16)),
      charcoalFur
    );
    cheek.scale.set(1.12, 0.78, 0.92);
    cheek.position.set(side * 0.14, -0.14, 0.46);
    headGroup.add(cheek);
  });

  // Cute matte pink triangle bunny nose
  const nose = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.058, 0.068, 12)),
    pinkNoseMat
  );
  nose.rotation.x = Math.PI;
  nose.scale.set(1.15, 0.9, 0.8);
  nose.position.set(0, -0.095, 0.595);
  headGroup.add(nose);

  // Tall upright sculpted bunny ears with dusty-pink inner hollows
  const createEar = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.22, 0.41, -0.03);
    pivot.rotation.z = -side * 0.12;
    pivot.rotation.x = 0.04;
    headGroup.add(pivot);

    const outerGeo = track(new THREE.CapsuleGeometry(0.145, 0.72, 12, 20));
    const ePos = outerGeo.attributes.position;
    for (let i = 0; i < ePos.count; i++) {
      const y = ePos.getY(i);
      const t = (y + 0.5) / 1.0; // narrow gently near base and tip
      const taper = 0.86 + Math.sin(THREE.MathUtils.clamp(t, 0, 1) * Math.PI) * 0.24;
      ePos.setX(i, ePos.getX(i) * taper * 0.92);
      ePos.setZ(i, ePos.getZ(i) * 0.56);
    }
    outerGeo.computeVertexNormals();
    const outerEar = new THREE.Mesh(outerGeo, charcoalFur);
    outerEar.position.y = 0.44;
    outerEar.castShadow = !isSoftwareGl;
    pivot.add(outerEar);

    // Dusty-pink inner ear groove
    const innerGeo = track(new THREE.CapsuleGeometry(0.088, 0.56, 10, 16));
    innerGeo.scale(0.84, 1.0, 0.36);
    const innerEar = new THREE.Mesh(innerGeo, innerEarMat);
    innerEar.position.set(0, 0.44, 0.068);
    pivot.add(innerEar);

    return pivot;
  };

  const leftEarPivot = createEar(-1);
  const rightEarPivot = createEar(1);

  // Iconic silver-rimmed dark glossy aviator sunglasses
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.03, 0.49);
  headGroup.add(glassesGroup);

  const createLens = (side: -1 | 1) => {
    const lensShape = new THREE.Shape();
    const lw = 0.22;
    const lh = 0.17;
    lensShape.moveTo(-lw + 0.04, lh);
    lensShape.lineTo(lw - 0.04, lh);
    lensShape.quadraticCurveTo(lw, lh, lw, lh - 0.05);
    lensShape.lineTo(lw * 0.9, -lh + 0.07);
    lensShape.quadraticCurveTo(lw * 0.72, -lh, 0.0, -lh);
    lensShape.quadraticCurveTo(-lw * 0.72, -lh, -lw * 0.9, -lh + 0.07);
    lensShape.lineTo(-lw, lh - 0.05);
    lensShape.quadraticCurveTo(-lw, lh, -lw + 0.04, lh);

    const lensGeo = track(
      new THREE.ExtrudeGeometry(lensShape, {
        depth: 0.032,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 3,
      })
    );
    const lens = new THREE.Mesh(lensGeo, glassesLensMat);
    lens.position.set(side * 0.25, 0, 0.01);
    lens.rotation.y = side * -0.18;
    lens.rotation.z = side * -0.04;
    glassesGroup.add(lens);

    // Thin brushed-silver metal rim around lens
    const rimPoints = lensShape.getPoints(32).map((p) => new THREE.Vector3(p.x, p.y, 0.02));
    const rimCurve = new THREE.CatmullRomCurve3(rimPoints, true);
    const rim = new THREE.Mesh(
      track(new THREE.TubeGeometry(rimCurve, 40, 0.015, 8, true)),
      glassesFrameMat
    );
    rim.position.copy(lens.position);
    rim.rotation.copy(lens.rotation);
    glassesGroup.add(rim);

    // Silver temple arm extending cleanly back along the bunny cheek
    const templeCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(side * 0.45, 0.09, -0.01),
      new THREE.Vector3(side * 0.61, 0.08, -0.22),
      new THREE.Vector3(side * 0.56, 0.04, -0.52)
    );
    const temple = new THREE.Mesh(
      track(new THREE.TubeGeometry(templeCurve, 12, 0.013, 8, false)),
      glassesFrameMat
    );
    glassesGroup.add(temple);
  };

  createLens(-1);
  createLens(1);

  // Double aviator nose bridge
  const topBridge = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 10)),
    glassesFrameMat
  );
  topBridge.rotation.z = Math.PI / 2;
  topBridge.position.set(0, 0.125, 0.075);
  glassesGroup.add(topBridge);

  const lowBridge = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 10)),
    glassesFrameMat
  );
  lowBridge.rotation.z = Math.PI / 2;
  lowBridge.position.set(0, 0.06, 0.082);
  glassesGroup.add(lowBridge);

  // --- 4. ARTICULATED ARMS (Wide Black Tee Sleeves + Velvety Charcoal Paws) ---
  const createArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.40, 0.28, 0);
    bodyGroup.add(shoulder);

    // Oversized relaxed black short sleeve
    const sleeve = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.14, 0.21, 0.36, 20)),
      blackTeeMat
    );
    sleeve.position.set(side * 0.04, -0.14, 0);
    sleeve.rotation.z = side * 0.18;
    sleeve.castShadow = !isSoftwareGl;
    shoulder.add(sleeve);

    const elbow = new THREE.Group();
    elbow.position.set(side * 0.05, -0.32, 0);
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.088, 0.21, 10, 14)),
      charcoalFur
    );
    forearm.position.y = -0.14;
    forearm.castShadow = !isSoftwareGl;
    elbow.add(forearm);

    const paw = new THREE.Mesh(track(new THREE.SphereGeometry(0.095, 16, 14)), charcoalFur);
    paw.scale.set(0.95, 1.05, 0.85);
    paw.position.y = -0.29;
    elbow.add(paw);

    // Subtle cute thumb nub
    const thumb = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.028, 0.05, 6, 8)), charcoalFur);
    thumb.position.set(-side * 0.075, -0.27, 0.045);
    thumb.rotation.z = side * 0.55;
    elbow.add(thumb);

    // Sleek glowing cyan wrist console on left forearm
    if (side === -1) {
      const band = new THREE.Mesh(track(new THREE.CylinderGeometry(0.096, 0.096, 0.05, 16)), navyTechMat);
      band.position.y = -0.18;
      elbow.add(band);
      const screen = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.045, 0.028)), cyanGlow);
      screen.position.set(-0.04, -0.18, 0.085);
      elbow.add(screen);
    }

    return { shoulder, elbow };
  };

  const leftArm = createArm(-1);
  const rightArm = createArm(1);

  // --- 5. BAGGY CUFFED BLUSH SHORTS LEGS + CHUNKY PINK SNEAKERS ---
  const createLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.21, -0.49, 0);
    bodyGroup.add(hip);

    // Wide baggy blush-pink shorts leg
    const shortLeg = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.22, 0.26, 0.36, 24)),
      blushShortsMat
    );
    shortLeg.position.y = -0.14;
    shortLeg.castShadow = !isSoftwareGl;
    hip.add(shortLeg);

    // Thick rolled cuff hem at bottom of shorts
    const cuff = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.245, 0.048, 12, 26)),
      blushShortsMat
    );
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.31;
    hip.add(cuff);

    // Short velvety charcoal rabbit calf
    const calf = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.088, 0.082, 0.22, 16)),
      charcoalFur
    );
    calf.position.y = -0.39;
    hip.add(calf);

    // Chunky blush-pink low-top sneaker
    const shoeUpper = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.23, 0.14, 0.38)),
      blushSneakerMat
    );
    shoeUpper.position.set(0, -0.52, 0.065);
    shoeUpper.castShadow = !isSoftwareGl;
    hip.add(shoeUpper);

    const toeCap = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.115, 16, 12)),
      blushSneakerMat
    );
    toeCap.scale.set(1.0, 0.62, 1.05);
    toeCap.position.set(0, -0.52, 0.22);
    hip.add(toeCap);

    // Subtle crisp white shoelace stripes
    for (let i = 0; i < 3; i++) {
      const lace = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.12, 0.015, 0.025)),
        sneakerSoleMat
      );
      lace.position.set(0, -0.445, 0.09 + i * 0.05);
      hip.add(lace);
    }

    // Thick flat cream-white sneaker sole
    const sole = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.255, 0.068, 0.43)),
      sneakerSoleMat
    );
    sole.position.set(0, -0.59, 0.075);
    hip.add(sole);

    return hip;
  };

  const leftLegPivot = createLeg(-1);
  const rightLegPivot = createLeg(1);

  // --- 6. CHAPTER-SPECIFIC 3D HOLOGRAPHIC PROPS ---
  const holoMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x00d2ff,
      transparent: true,
      opacity: 0.26,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const holoWireMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x7be8ff,
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    })
  );

  // Ch 1: Hero floating SELGATEK tablet
  const heroTablet = new THREE.Group();
  const tabTex = track(
    makeCanvasTexture(
      384,
      240,
      (ctx, w, h) => {
        ctx.fillStyle = 'rgba(0, 175, 255, 0.22)';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#6ce8ff';
        ctx.lineWidth = 8;
        ctx.strokeRect(8, 8, w - 16, h - 16);
        ctx.fillStyle = '#e8fbff';
        ctx.font = '700 40px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SELGATEK AI', w / 2, 74);
        ctx.fillStyle = 'rgba(180,245,255,0.8)';
        for (let i = 0; i < 3; i++) {
          ctx.fillRect(58, 114 + i * 28, w - 116 - i * 44, 12);
        }
      },
      maxAnisotropy
    )
  );
  const tabScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.95, 0.60)),
    track(
      new THREE.MeshBasicMaterial({
        map: tabTex,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    )
  );
  heroTablet.add(tabScreen);
  heroTablet.position.set(1.05, 0.12, 0.5);
  heroTablet.rotation.y = -0.38;
  root.add(heroTablet);

  // Ch 2: Bottleneck glitch blocks -> snap into cyan order
  const problemGroup = new THREE.Group();
  problemGroup.position.set(1.0, 0.26, 0.35);
  const problemBlocks: THREE.Mesh[] = [];
  const problemMats: THREE.MeshStandardMaterial[] = [];
  ['SILOS', 'MANUAL', 'NO AI'].forEach((lbl, idx) => {
    const tex = track(
      makeCanvasTexture(
        256,
        128,
        (ctx, w, h) => {
          ctx.fillStyle = 'rgba(20, 26, 42, 0.92)';
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 6;
          ctx.strokeRect(6, 6, w - 12, h - 12);
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 42px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(lbl, w / 2, h / 2);
        },
        maxAnisotropy
      )
    );
    const mat = track(
      new THREE.MeshStandardMaterial({
        map: tex,
        color: 0xff6b57,
        emissive: 0xff3b30,
        emissiveIntensity: 0.65,
        roughness: 0.35,
      })
    );
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.34, 0.1)), mat);
    mesh.position.set(0, 0.55 - idx * 0.48, 0);
    problemGroup.add(mesh);
    problemBlocks.push(mesh);
    problemMats.push(mat);
  });
  root.add(problemGroup);

  // Ch 3: Floating Holographic Browser + Keyboard + < /> code snippets
  const webGroup = new THREE.Group();
  webGroup.position.set(-1.14, 0.26, 0.4);
  webGroup.add(new THREE.Mesh(track(new THREE.PlaneGeometry(1.42, 0.9)), holoMat));
  webGroup.add(new THREE.Mesh(track(new THREE.BoxGeometry(1.42, 0.9, 0.04)), holoWireMat));

  const webKeyboard = new THREE.Group();
  webKeyboard.position.set(0.22, -0.54, 0.35);
  webKeyboard.rotation.x = -1.1;
  webKeyboard.add(new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.36, 0.03)), holoMat));
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 6; c++) {
      const key = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.08, 0.035)), cyanGlow);
      key.position.set(-0.34 + c * 0.136, -0.1 + r * 0.1, 0.025);
      webKeyboard.add(key);
    }
  }
  webGroup.add(webKeyboard);

  const codeTex = track(
    makeCanvasTexture(
      128,
      64,
      (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#7bf0ff';
        ctx.font = '800 44px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('</>', w / 2, h / 2);
      },
      maxAnisotropy
    )
  );
  const webCodeSnippets: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.36, 0.18)),
      track(
        new THREE.MeshBasicMaterial({
          map: codeTex,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      )
    );
    s.position.set(-0.55 + i * 0.38, 0.55 + (i % 2) * 0.25, 0.15);
    webGroup.add(s);
    webCodeSnippets.push(s);
  }
  root.add(webGroup);

  // Ch 4: Levitating Holographic Smartphone + Pulsing Audio Wave Bars
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(1.02, 0.22, 0.42);
  phoneGroup.add(new THREE.Mesh(track(new THREE.BoxGeometry(0.60, 1.08, 0.06)), navyTechMat));
  const phoneScreen = new THREE.Mesh(track(new THREE.PlaneGeometry(0.52, 0.98)), holoMat);
  phoneScreen.position.z = 0.036;
  phoneGroup.add(phoneScreen);
  const phoneWaveBars: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const bar = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.28, 0.03)), cyanGlow);
    bar.position.set(-0.18 + i * 0.09, 0.05, 0.055);
    phoneGroup.add(bar);
    phoneWaveBars.push(bar);
  }
  root.add(phoneGroup);

  // Ch 5: 3D Holographic CRM Pipeline Bar Chart
  const chartGroup = new THREE.Group();
  chartGroup.position.set(-1.1, -0.1, 0.4);
  const chartBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.38, 0.06, 0.36)), navyTechMat);
  chartBase.position.y = -0.35;
  chartGroup.add(chartBase);
  const chartBars: THREE.Mesh[] = [];
  const barSkyMat = track(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3, metalness: 0.2 })
  );
  for (let i = 0; i < 5; i++) {
    const bar = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.18, 1, 0.18)),
      i >= 3 ? cyanGlow : barSkyMat
    );
    bar.position.set(-0.48 + i * 0.24, -0.32, 0);
    chartGroup.add(bar);
    chartBars.push(bar);
  }
  root.add(chartGroup);

  // Ch 6: Orbiting AI Agent Nodes (Chat, CRM, Calendar)
  const agentsGroup = new THREE.Group();
  agentsGroup.position.set(0.02, 0.2, 0.35);
  const agentOrbitRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(1.25, 0.018, 10, 64)),
    cyanGlow
  );
  agentOrbitRing.rotation.x = Math.PI * 0.42;
  agentsGroup.add(agentOrbitRing);

  const agentNodes: THREE.Group[] = [];
  ['CHAT', 'CRM', 'CAL'].forEach((label) => {
    const node = new THREE.Group();
    const tex = track(
      makeCanvasTexture(
        192,
        192,
        (ctx, w, h) => {
          ctx.fillStyle = 'rgba(7, 17, 36, 0.92)';
          ctx.beginPath();
          ctx.arc(w / 2, h / 2, 86, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#00d2ff';
          ctx.lineWidth = 10;
          ctx.stroke();
          ctx.fillStyle = '#e6fbff';
          ctx.font = '700 42px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, w / 2, h / 2);
        },
        maxAnisotropy
      )
    );
    const disc = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.56, 0.56)),
      track(
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )
    );
    node.add(disc);
    agentsGroup.add(node);
    agentNodes.push(node);
  });
  root.add(agentsGroup);

  // Ch 7: Radar Beacon + Concentric Signal Waves
  const radarGroup = new THREE.Group();
  radarGroup.position.set(-1.05, 0.16, 0.35);
  radarGroup.add(new THREE.Mesh(track(new THREE.OctahedronGeometry(0.18, 0)), cyanGlow));
  const radarWaves: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const wMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x00d2ff,
        transparent: true,
        opacity: 0.6,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const wave = new THREE.Mesh(track(new THREE.RingGeometry(0.32, 0.38, 40)), wMat);
    radarGroup.add(wave);
    radarWaves.push(wave);
  }
  root.add(radarGroup);

  // Ch 8: Glowing SELGATEK Launchpad Disc
  const launchpadGroup = new THREE.Group();
  launchpadGroup.position.set(0, -1.08, 0);
  const padOuter = new THREE.Mesh(
    track(new THREE.TorusGeometry(1.05, 0.045, 16, 64)),
    cyanGlow
  );
  padOuter.rotation.x = Math.PI / 2;
  launchpadGroup.add(padOuter);
  const padDisc = new THREE.Mesh(
    track(new THREE.CircleGeometry(1.02, 48)),
    track(
      new THREE.MeshBasicMaterial({
        color: 0x00d2ff,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    )
  );
  padDisc.rotation.x = -Math.PI / 2;
  launchpadGroup.add(padDisc);
  root.add(launchpadGroup);

  const props: AstroProps = {
    heroTablet,
    problemGroup,
    problemBlocks,
    problemMats,
    webGroup,
    webKeyboard,
    webCodeSnippets,
    phoneGroup,
    phoneWaveBars,
    chartGroup,
    chartBars,
    agentsGroup,
    agentNodes,
    radarGroup,
    radarWaves,
    launchpadGroup,
  };

  // Pre-allocated colors (zero GC in render loop)
  const colRed = new THREE.Color(0xff4f45);
  const colCyan = new THREE.Color(0x00d2ff);
  const colRedEm = new THREE.Color(0xd62828);
  const colCyanEm = new THREE.Color(0x0099cc);
  const _colorTmp = new THREE.Color();

  const smoothScaleProp = (g: THREE.Object3D, show: boolean, dt: number) => {
    const target = show ? 1 : 0.001;
    const next = THREE.MathUtils.damp(g.scale.x, target, 7.5, dt);
    g.scale.setScalar(next);
    g.visible = next > 0.02;
  };

  const update: AstroDevRig['update'] = ({
    elapsed,
    delta,
    pose,
    problemOrder,
    chartProgress,
    cursorX,
    cursorY,
    waveBurst,
    isMobile,
  }) => {
    const dt = Math.min(0.05, delta);

    // Cool effortless streetwear float/breath
    bodyGroup.position.y = Math.sin(elapsed * 2.1) * 0.055;
    bodyGroup.rotation.z = Math.sin(elapsed * 1.15) * 0.022;

    // Cursor follow on bunny head & subtle secondary ear bounce
    const headYaw = THREE.MathUtils.clamp(cursorX * 0.36, -0.44, 0.44);
    const headPitch = THREE.MathUtils.clamp(cursorY * 0.18, -0.2, 0.2);
    const headTiltZ = pose === 'scan' ? -0.15 : pose === 'phone' ? 0.08 : pose === 'hero' ? -0.04 : 0;

    headGroup.rotation.y = THREE.MathUtils.damp(headGroup.rotation.y, headYaw, 6, dt);
    headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, headPitch, 6, dt);
    headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, headTiltZ, 5, dt);

    const earEnergy = pose === 'radar' || waveBurst > 0.1 ? 0.14 : 0.055;
    leftEarPivot.rotation.z = 0.12 + Math.sin(elapsed * 2.8) * earEnergy;
    rightEarPivot.rotation.z = -0.12 - Math.sin(elapsed * 2.8 + 0.5) * earEnergy;
    leftEarPivot.rotation.x = 0.04 + Math.cos(elapsed * 1.9) * 0.04;
    rightEarPivot.rotation.x = 0.04 + Math.cos(elapsed * 1.9 + 0.4) * 0.04;

    // Streetwear rabbit poses matching every chapter beat
    let lArmX = 0.05;
    let lArmZ = -0.14;
    let lElbowX = -0.22;
    let rArmX = 0.05;
    let rArmZ = 0.14;
    let rElbowX = -0.22;

    if (pose === 'hero') {
      // Iconic laid-back cool stance (hands tucked near pockets!)
      lArmX = 0.08;
      lArmZ = -0.12;
      lElbowX = -0.35;
      rArmX = 0.08;
      rArmZ = 0.12;
      rElbowX = -0.35;
    } else if (pose === 'scan') {
      // Tap cyan wrist console to resolve bottlenecks
      lArmX = -0.82 - problemOrder * 0.22;
      lArmZ = -0.34;
      lElbowX = -0.85;
      rArmZ = 0.16;
      rArmX = 0.06;
    } else if (pose === 'type') {
      // Active typing rhythm on holographic keyboard
      lArmX = -0.92 + Math.sin(elapsed * 12) * 0.08;
      rArmX = -0.92 + Math.cos(elapsed * 13) * 0.08;
      lElbowX = -0.58;
      rElbowX = -0.58;
      lArmZ = -0.08;
      rArmZ = 0.08;
    } else if (pose === 'phone') {
      // Hold phone & vibe with subtle nod
      rArmX = -0.78;
      rArmZ = 0.48;
      rElbowX = -0.45;
      lArmZ = -0.18;
      lArmX = 0.06;
      lElbowX = -0.32;
    } else if (pose === 'chart') {
      // Iconic pointing pose straight left toward the rising CRM chart!
      lArmZ = -1.35;
      lArmX = -0.15;
      lElbowX = -0.06;
      rArmZ = 0.12;
      rElbowX = -0.35;
    } else if (pose === 'agents') {
      // Floating conductor orchestrating 3 orbiting nodes
      lArmZ = -0.72 + Math.sin(elapsed * 2.2) * 0.14;
      rArmZ = 0.72 + Math.cos(elapsed * 2.2) * 0.14;
      lArmX = -0.32;
      rArmX = -0.32;
    } else if (pose === 'radar') {
      // Celebratory fist pump
      rArmZ = 2.15 + Math.sin(elapsed * 5.2) * 0.18;
      rArmX = -0.18;
      rElbowX = -0.42;
      lArmZ = -0.18;
      lElbowX = -0.3;
    } else if (pose === 'finale') {
      // Friendly wave welcoming users to launch
      rArmZ = 2.05 + Math.sin(elapsed * 6.0) * 0.28;
      rArmX = -0.15;
      rElbowX = -0.22 + Math.sin(elapsed * 6.0) * 0.16;
      lArmZ = -0.14;
      lElbowX = -0.32;
    }

    // Extra click-to-wave burst override whenever user clicks the rabbit
    if (waveBurst > 0.02) {
      rArmZ = THREE.MathUtils.lerp(rArmZ, 2.22 + Math.sin(elapsed * 12) * 0.34, waveBurst);
      rArmX = THREE.MathUtils.lerp(rArmX, -0.16, waveBurst);
    }

    leftArm.shoulder.rotation.x = THREE.MathUtils.damp(leftArm.shoulder.rotation.x, lArmX, 6, dt);
    leftArm.shoulder.rotation.z = THREE.MathUtils.damp(leftArm.shoulder.rotation.z, lArmZ, 6, dt);
    leftArm.elbow.rotation.x = THREE.MathUtils.damp(leftArm.elbow.rotation.x, lElbowX, 6, dt);

    rightArm.shoulder.rotation.x = THREE.MathUtils.damp(rightArm.shoulder.rotation.x, rArmX, 6, dt);
    rightArm.shoulder.rotation.z = THREE.MathUtils.damp(rightArm.shoulder.rotation.z, rArmZ, 6, dt);
    rightArm.elbow.rotation.x = THREE.MathUtils.damp(rightArm.elbow.rotation.x, rElbowX, 6, dt);

    // Subtle relaxed sneaker stance / mid-float sway
    const legAmp = pose === 'agents' ? 0.12 : 0.04;
    leftLegPivot.rotation.x = Math.sin(elapsed * 2.0) * legAmp;
    rightLegPivot.rotation.x = -Math.sin(elapsed * 2.0) * legAmp;

    // Show/hide chapter props cleanly (keep props unobstructed on phones)
    const hideSideProp = isMobile;
    smoothScaleProp(heroTablet, pose === 'hero' && !hideSideProp, dt);
    heroTablet.position.y = 0.12 + Math.sin(elapsed * 2.3) * 0.06;

    smoothScaleProp(problemGroup, pose === 'scan' && !hideSideProp, dt);
    problemBlocks.forEach((blk, idx) => {
      const chaosX = Math.sin(elapsed * 2.1 + idx * 1.9) * 0.24 * (1 - problemOrder);
      const chaosY = (0.55 - idx * 0.48) + Math.cos(elapsed * 1.8 + idx) * 0.12 * (1 - problemOrder);
      const chaosRot = (idx % 2 === 0 ? 0.26 : -0.22) * (1 - problemOrder);
      blk.position.x = THREE.MathUtils.damp(blk.position.x, chaosX, 6, dt);
      blk.position.y = THREE.MathUtils.damp(blk.position.y, chaosY, 6, dt);
      blk.rotation.z = THREE.MathUtils.damp(blk.rotation.z, chaosRot, 6, dt);

      const mat = problemMats[idx];
      _colorTmp.copy(colRed).lerp(colCyan, problemOrder);
      mat.color.copy(_colorTmp);
      _colorTmp.copy(colRedEm).lerp(colCyanEm, problemOrder);
      mat.emissive.copy(_colorTmp);
    });

    smoothScaleProp(webGroup, pose === 'type' && !hideSideProp, dt);
    webCodeSnippets.forEach((s, idx) => {
      s.position.y = 0.45 + ((elapsed * 0.35 + idx * 0.28) % 0.85);
    });

    smoothScaleProp(phoneGroup, pose === 'phone' && !hideSideProp, dt);
    phoneGroup.rotation.y = Math.sin(elapsed * 1.6) * 0.22;
    phoneWaveBars.forEach((bar, idx) => {
      bar.scale.y = 0.35 + Math.abs(Math.sin(elapsed * 5.2 + idx * 0.85)) * 1.25;
    });

    smoothScaleProp(chartGroup, pose === 'chart' && !hideSideProp, dt);
    const barHeights = [0.28, 0.48, 0.68, 0.88, 1.15];
    chartBars.forEach((bar, idx) => {
      const targetH = Math.max(0.08, barHeights[idx] * (0.28 + chartProgress * 0.72));
      bar.scale.y = THREE.MathUtils.damp(bar.scale.y, targetH, 5.5, dt);
      bar.position.y = -0.32 + bar.scale.y * 0.5;
    });

    smoothScaleProp(agentsGroup, pose === 'agents' && !hideSideProp, dt);
    agentNodes.forEach((node, idx) => {
      const angle = elapsed * 0.85 + (idx * Math.PI * 2) / 3;
      node.position.set(
        Math.cos(angle) * 1.25,
        Math.sin(angle * 1.2) * 0.22,
        Math.sin(angle) * 0.92
      );
      node.rotation.y = -Math.sin(elapsed * 0.6) * 0.12;
    });

    smoothScaleProp(radarGroup, pose === 'radar' && !hideSideProp, dt);
    radarWaves.forEach((wave, idx) => {
      const phase = (elapsed * 0.75 + idx * 0.33) % 1;
      const s = 0.5 + phase * 3.1;
      wave.scale.setScalar(s);
      (wave.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.65;
    });

    smoothScaleProp(launchpadGroup, pose === 'finale', dt);
    padOuter.rotation.z = elapsed * 0.45;
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return {
    root,
    bodyGroup,
    headGroup,
    leftArmPivot: leftArm.shoulder,
    leftForearmPivot: leftArm.elbow,
    rightArmPivot: rightArm.shoulder,
    rightForearmPivot: rightArm.elbow,
    leftLegPivot,
    rightLegPivot,
    props,
    update,
    dispose,
  };
}
