import * as THREE from 'three';
import {
  AccessoryState,
  EditionPalette,
  MascotAction,
  MascotExpression,
} from './mascotTypes';

interface HandRig {
  wrist: THREE.Group;
  fingers: THREE.Group[]; // [thumb, index, middle, ring, pinky]
  tabletMount: THREE.Group;
}

export interface MascotHandles {
  root: THREE.Group;
  pelvis: THREE.Group;
  torsoGroup: THREE.Group;
  headPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  rightShoulder: THREE.Group; // character's right = viewer-left (-X)
  rightForearm: THREE.Group;
  leftShoulder: THREE.Group; // character's left = viewer-right (+X)
  leftForearm: THREE.Group;
  rightHand: HandRig;
  leftHand: HandRig;

  // Human facial controls
  leftPupilGroup: THREE.Group;
  rightPupilGroup: THREE.Group;
  leftUpperLid: THREE.Mesh;
  rightUpperLid: THREE.Mesh;
  leftLowerLid: THREE.Mesh;
  rightLowerLid: THREE.Mesh;
  leftEyeOpenGroup: THREE.Group;
  rightEyeOpenGroup: THREE.Group;
  leftHappyArc: THREE.Mesh;
  rightHappyArc: THREE.Mesh;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  blushMat: THREE.MeshBasicMaterial;
  mouthHappy: THREE.Group;
  mouthLaugh: THREE.Group;
  mouthWink: THREE.Group;
  mouthO: THREE.Mesh;
  mouthFocused: THREE.Mesh;
  mouthCool: THREE.Mesh;
  mouthTalk: THREE.Group;

  // Gear & Holographic Props
  visorGroup: THREE.Group;
  headsetGroup: THREE.Group;
  tabletGroup: THREE.Group;
  keyboardGroup: THREE.Group;
  codeHoloGroup: THREE.Group;
  sparkleMesh: THREE.InstancedMesh;
  stageRingMesh: THREE.Mesh;
  floorMat: THREE.MeshStandardMaterial;
  shadowDisc: THREE.Mesh;

  // Raycast hit zones
  headHitProxy: THREE.Mesh;
  bodyHitProxy: THREE.Mesh;

  // Dynamic materials for edition swaps
  materials: {
    suitWhite: THREE.MeshPhysicalMaterial;
    suitBlue: THREE.MeshPhysicalMaterial;
    suitNavy: THREE.MeshPhysicalMaterial;
    gloveGray: THREE.MeshPhysicalMaterial;
    ledGlow: THREE.MeshStandardMaterial;
    stageRingMat: THREE.MeshPhysicalMaterial;
    sparkleMat: THREE.MeshStandardMaterial;
  };

  texturesToDispose: THREE.Texture[];
  holoEnabled: boolean;
}

// ── Procedural High-DPI Canvas Textures ──────────────────────────────────────
function createNameplateTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1e324a';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#9fdbf0';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = '#f4f8fc';
    ctx.font = '800 76px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SELGATEK', w / 2, h / 2 + 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  return tex;
}

function createMissionPatchTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    // Deep navy circular patch border
    ctx.fillStyle = '#1e324a';
    ctx.beginPath();
    ctx.arc(128, 128, 122, 0, Math.PI * 2);
    ctx.fill();

    // Inner sky-blue field
    ctx.fillStyle = '#87cde2';
    ctx.beginPath();
    ctx.arc(128, 128, 102, 0, Math.PI * 2);
    ctx.fill();

    // Orbit ring
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.ellipse(128, 134, 84, 34, -0.45, 0, Math.PI * 2);
    ctx.stroke();

    // Warm gold shuttle swoosh / star emblem
    ctx.fillStyle = '#f2c16d';
    ctx.beginPath();
    ctx.moveTo(148, 52);
    ctx.quadraticCurveTo(168, 128, 114, 198);
    ctx.quadraticCurveTo(106, 138, 148, 52);
    ctx.fill();

    ctx.fillStyle = '#1e324a';
    ctx.beginPath();
    ctx.arc(154, 108, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  return tex;
}

function createHumanIrisTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    // Soft rich Pixar dark-chocolate base
    const base = ctx.createRadialGradient(cx, cy - 12, 16, cx, cy, 126);
    base.addColorStop(0, '#1e100a');
    base.addColorStop(0.55, '#3b2116');
    base.addColorStop(0.86, '#5b3623');
    base.addColorStop(1, '#2a160d');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);

    // Warm golden-amber lower crescent bounce glow (Disney/Pixar warmth secret!)
    const warmGlow = ctx.createRadialGradient(cx, cy + 54, 10, cx, cy + 48, 86);
    warmGlow.addColorStop(0, 'rgba(202, 134, 82, 0.72)');
    warmGlow.addColorStop(0.55, 'rgba(160, 96, 56, 0.34)');
    warmGlow.addColorStop(1, 'rgba(90, 50, 30, 0)');
    ctx.fillStyle = warmGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, 114, 0, Math.PI * 2);
    ctx.fill();

    // Subtle deep velvet pupil center
    ctx.fillStyle = '#140a07';
    ctx.beginPath();
    ctx.arc(cx, cy - 4, 58, 0, Math.PI * 2);
    ctx.fill();

    // Soft dark outer limbal ring
    ctx.strokeStyle = 'rgba(26, 14, 9, 0.85)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, 118, 0, Math.PI * 2);
    ctx.stroke();

    // Big sparkling rounded sky catchlight + tiny lower sparkle glint
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(cx + 38, cy - 42, 29, 24, -0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.arc(cx - 38, cy + 36, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  return tex;
}

function createBlushTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, w * 0.44);
    grad.addColorStop(0, 'rgba(246, 134, 118, 0.82)');
    grad.addColorStop(0.55, 'rgba(246, 152, 136, 0.34)');
    grad.addColorStop(1, 'rgba(246, 152, 136, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 3 soft delicate angled blush tick lines matching reference art
    ctx.strokeStyle = 'rgba(232, 102, 92, 0.45)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    [-34, 0, 34].forEach((ox) => {
      ctx.beginPath();
      ctx.moveTo(w / 2 + ox - 7, h / 2 + 14);
      ctx.lineTo(w / 2 + ox + 7, h / 2 - 12);
      ctx.stroke();
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHoloTabletTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 384;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, 'rgba(130, 238, 255, 0.32)');
    grad.addColorStop(1, 'rgba(34, 194, 240, 0.16)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#9ef3ff';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Header
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 44px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SELGATEK', w / 2, 76);

    // Glowing code / dashboard lines
    ctx.fillStyle = 'rgba(235, 252, 255, 0.85)';
    [130, 160, 190, 220].forEach((y, i) => {
      ctx.fillRect(48, y, i === 2 ? 180 : 250 - i * 18, 12);
    });

    // Mini analytics bar chart bottom left
    const bars = [48, 82, 60, 114, 138];
    bars.forEach((bh, i) => {
      ctx.fillStyle = i === 4 ? '#ffffff' : 'rgba(202, 248, 255, 0.8)';
      ctx.fillRect(44 + i * 28, 430 - bh, 18, bh);
    });

    // Bottom right glowing widget blocks
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.fillRect(204, 300, 134, 18);
    ctx.fillRect(204, 334, 104, 14);
    ctx.fillRect(204, 368, 124, 14);
    ctx.fillRect(204, 402, 86, 14);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  return tex;
}

function createHoloKeyboardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 192;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = 'rgba(65, 214, 248, 0.25)';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#9ff5ff';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    const rows = [
      { count: 12, y: 24, h: 28 },
      { count: 11, y: 60, h: 28 },
      { count: 10, y: 96, h: 28 },
    ];
    rows.forEach((r) => {
      const gap = 8;
      const keyW = (w - 48 - (r.count - 1) * gap) / r.count;
      for (let i = 0; i < r.count; i++) {
        ctx.strokeStyle = 'rgba(232, 253, 255, 0.85)';
        ctx.fillStyle = 'rgba(130, 236, 255, 0.3)';
        ctx.lineWidth = 3;
        const x = 24 + i * (keyW + gap);
        ctx.fillRect(x, r.y, keyW, r.h);
        ctx.strokeRect(x, r.y, keyW, r.h);
      }
    });
    // Spacebar row
    ctx.fillStyle = 'rgba(232, 253, 255, 0.48)';
    ctx.strokeStyle = 'rgba(232, 253, 255, 0.9)';
    ctx.fillRect(128, 134, 256, 30);
    ctx.strokeRect(128, 134, 256, 30);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  return tex;
}

function createCodeCardTexture(
  label: 'icon' | 'lines',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 256;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    if (label === 'icon') {
      ctx.fillStyle = 'rgba(120, 235, 255, 0.22)';
      ctx.fillRect(10, 10, w - 20, h - 20);
      ctx.strokeStyle = 'rgba(162, 244, 255, 0.85)';
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#e5fbff';
      ctx.font = '800 84px ui-monospace, SFMono-Regular, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('</>', w / 2, h / 2 + 4);
    } else {
      ctx.fillStyle = 'rgba(92, 224, 252, 0.16)';
      ctx.fillRect(6, 6, w - 12, h - 12);
      ctx.strokeStyle = 'rgba(148, 242, 255, 0.75)';
      ctx.lineWidth = 4;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      const widths = [110, 165, 130, 188, 95, 152];
      widths.forEach((lw, i) => {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(218, 252, 255, 0.9)' : 'rgba(92, 224, 255, 0.85)';
        ctx.fillRect(24 + (i === 2 || i === 3 ? 22 : 0), 22 + i * 21, lw, 10);
      });
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 120);
    grad.addColorStop(0, 'rgba(22, 34, 52, 0.38)');
    grad.addColorStop(0.55, 'rgba(22, 34, 52, 0.16)');
    grad.addColorStop(1, 'rgba(22, 34, 52, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

export function buildSelgatekMascot(
  initialPalette: EditionPalette,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): MascotHandles {
  const root = new THREE.Group();
  root.name = 'selgatek-astronaut-root';

  const nameplateTex = createNameplateTexture(maxAnisotropy);
  const patchTex = createMissionPatchTexture(maxAnisotropy);
  const irisTex = createHumanIrisTexture(maxAnisotropy);
  const blushTex = createBlushTexture();
  const tabletTex = createHoloTabletTexture(maxAnisotropy);
  const keyboardTex = createHoloKeyboardTexture(maxAnisotropy);
  const codeIconTex = createCodeCardTexture('icon', maxAnisotropy);
  const codeLinesTex = createCodeCardTexture('lines', maxAnisotropy);
  const shadowTex = createContactShadowTexture();

  const texturesToDispose: THREE.Texture[] = [
    nameplateTex,
    patchTex,
    irisTex,
    blushTex,
    tabletTex,
    keyboardTex,
    codeIconTex,
    codeLinesTex,
    shadowTex,
  ];

  // ── Signature Toy-Luxury PBR Materials ───────────────────────────────────
  const suitWhite = new THREE.MeshPhysicalMaterial({
    color: initialPalette.suitWhite,
    roughness: 0.34,
    metalness: 0.04,
    clearcoat: 0.38,
    clearcoatRoughness: 0.25,
  });

  const suitBlue = new THREE.MeshPhysicalMaterial({
    color: initialPalette.suitBlue,
    roughness: 0.42,
    metalness: 0.04,
    clearcoat: 0.25,
    clearcoatRoughness: 0.32,
  });

  const suitNavy = new THREE.MeshPhysicalMaterial({
    color: initialPalette.suitNavy,
    roughness: 0.46,
    metalness: 0.14,
    clearcoat: 0.18,
  });

  const gloveGray = new THREE.MeshPhysicalMaterial({
    color: initialPalette.gloveGray,
    roughness: 0.56,
    metalness: 0.04,
    sheen: 0.35,
    sheenColor: new THREE.Color(0xc8d8e6),
  });

  const silverMetal = new THREE.MeshPhysicalMaterial({
    color: 0xd9e3ec,
    roughness: 0.24,
    metalness: 0.88,
  });

  const ledGlow = new THREE.MeshStandardMaterial({
    color: initialPalette.ledGlow,
    emissive: initialPalette.ledGlow,
    emissiveIntensity: 1.55,
    roughness: 0.16,
    metalness: 0.1,
  });

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: 0xfad6be,
    emissive: 0xffd6bd,
    emissiveIntensity: 0.24,
    roughness: 0.64,
    metalness: 0.0,
    sheen: 0.42,
    sheenColor: new THREE.Color(0xffe8d8),
  });

  const hairMat = new THREE.MeshPhysicalMaterial({
    color: 0x674333,
    emissive: 0x26150d,
    emissiveIntensity: 0.14,
    roughness: 0.58,
    metalness: 0.02,
    sheen: 0.5,
    sheenColor: new THREE.Color(0xa6785e),
  });

  const hairHighlightMat = new THREE.MeshPhysicalMaterial({
    color: 0xa69b95,
    emissive: 0x2b2522,
    emissiveIntensity: 0.1,
    roughness: 0.52,
    metalness: 0.03,
  });

  const scleraMat = new THREE.MeshBasicMaterial({
    color: 0xfefcf9,
  });

  const irisMat = new THREE.MeshBasicMaterial({
    map: irisTex,
  });

  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x100906 });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const mouthDarkMat = new THREE.MeshBasicMaterial({
    color: 0x7c2a38,
  });

  const teethMat = new THREE.MeshBasicMaterial({
    color: 0xfcf9f6,
  });

  const tongueMat = new THREE.MeshBasicMaterial({
    color: 0xec8688,
  });

  const browMat = new THREE.MeshStandardMaterial({
    color: 0x563425,
    emissive: 0x1f120b,
    emissiveIntensity: 0.12,
    roughness: 0.62,
  });

  const micFoamMat = new THREE.MeshStandardMaterial({
    color: 0x3b444f,
    roughness: 0.92,
  });

  const visorGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff4ff,
    transparent: true,
    opacity: isSoftwareGl ? 0.08 : 0.11,
    roughness: 0.04,
    metalness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    depthWrite: false,
  });

  const blushMat = new THREE.MeshBasicMaterial({
    map: blushTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });

  const holoMat = (tex: THREE.Texture) =>
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

  // ── Ground Luxury Studio Plinth ──────────────────────────────────────────
  const floorMat = new THREE.MeshStandardMaterial({
    color: initialPalette.floorTint,
    roughness: 0.85,
    metalness: 0.06,
  });
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(1.16, 1.24, 0.08, 64),
    floorMat
  );
  plinth.position.y = -0.04;
  plinth.receiveShadow = true;
  root.add(plinth);

  const stageRingMat = new THREE.MeshPhysicalMaterial({
    color: initialPalette.stageRing,
    emissive: initialPalette.stageRing,
    emissiveIntensity: 0.36,
    roughness: 0.22,
    metalness: 0.55,
  });
  const stageRingMesh = new THREE.Mesh(
    new THREE.TorusGeometry(1.16, 0.015, 16, 72),
    stageRingMat
  );
  stageRingMesh.rotation.x = Math.PI / 2;
  stageRingMesh.position.y = 0.004;
  root.add(stageRingMesh);

  const shadowDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(1.85, 1.85),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.006;
  root.add(shadowDisc);

  // ── Pelvis Pivot ─────────────────────────────────────────────────────────
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.58, 0);
  root.add(pelvis);

  // ── Legs & Chunky Space Boots (Flush at y = 0!) ──────────────────────────
  const buildLeg = (side: -1 | 1) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.205, 0.0, 0);
    pelvis.add(legPivot);

    // Sky-blue padded pant leg
    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.145, 0.2, 12, 20),
      suitBlue
    );
    thigh.position.set(0, -0.17, 0);
    thigh.castShadow = true;
    legPivot.add(thigh);

    // Deep-navy horizontal ribbed knee pad (front!)
    const kneeShape = createRoundedRectShape(0.18, 0.145, 0.045);
    const kneeGeo = new THREE.ExtrudeGeometry(kneeShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.012,
      bevelSegments: 3,
    });
    kneeGeo.center();
    const kneePad = new THREE.Mesh(kneeGeo, suitNavy);
    kneePad.position.set(0, -0.2, 0.135);
    legPivot.add(kneePad);

    // Rib lines across knee pad
    [-0.032, 0.0, 0.032].forEach((ry) => {
      const rib = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.012, 0.016),
        suitBlue
      );
      rib.position.set(0, -0.2 + ry, 0.168);
      legPivot.add(rib);
    });

    // Chunky Astronaut Boot grounded cleanly at y = 0 (pelvis.y = 0.58 -> boot bottom at -0.58)
    const bootGroup = new THREE.Group();
    bootGroup.position.set(side * 0.02, -0.58, 0.045);
    legPivot.add(bootGroup);

    // Navy ribbed ankle cuff
    const ankleCuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.142, 0.148, 0.068, 22),
      suitNavy
    );
    ankleCuff.position.set(0, 0.24, -0.02);
    bootGroup.add(ankleCuff);

    // Porcelain-white boot shaft
    const bootShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.136, 0.148, 0.14, 22),
      suitWhite
    );
    bootShaft.position.set(0, 0.16, -0.02);
    bootShaft.castShadow = true;
    bootGroup.add(bootShaft);

    // Sky-blue heel wrap panel (matches back & side turnaround!)
    const heelPanel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.154, 0.105, 18, 1, false, Math.PI * 0.65, Math.PI * 0.7),
      suitBlue
    );
    heelPanel.position.set(0, 0.13, -0.024);
    bootGroup.add(heelPanel);

    // Rounded porcelain-white boot vamp / foot body
    const footShell = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 22, 16),
      suitWhite
    );
    footShell.scale.set(0.95, 0.64, 1.48);
    footShell.position.set(0, 0.095, 0.055);
    footShell.castShadow = true;
    bootGroup.add(footShell);

    // Sky-blue front boot strap band
    const bootStrap = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.055, 0.08),
      suitBlue
    );
    bootStrap.position.set(0, 0.145, 0.085);
    bootStrap.rotation.x = 0.22;
    bootGroup.add(bootStrap);

    // Thick dark-navy lugged sole flush on y = 0!
    const soleShape = createRoundedRectShape(0.29, 0.44, 0.125);
    const soleGeo = new THREE.ExtrudeGeometry(soleShape, {
      depth: 0.056,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    soleGeo.rotateX(Math.PI / 2);
    const sole = new THREE.Mesh(soleGeo, suitNavy);
    sole.position.set(0, 0.06, 0.055);
    sole.castShadow = true;
    sole.receiveShadow = true;
    bootGroup.add(sole);

    // Navy front toe bumper cap
    const toeCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.118, 16, 12),
      suitNavy
    );
    toeCap.scale.set(1.06, 0.42, 0.65);
    toeCap.position.set(0, 0.06, 0.225);
    bootGroup.add(toeCap);

    return legPivot;
  };

  const rightLegPivot = buildLeg(-1);
  const leftLegPivot = buildLeg(1);

  // ── Padded Space Jacket Torso (Exact Turnaround Details!) ────────────────
  const torsoGroup = new THREE.Group();
  pelvis.add(torsoGroup);

  // Lower ribbed navy waistband
  const waistband = new THREE.Mesh(
    new THREE.CylinderGeometry(0.395, 0.375, 0.1, 32),
    suitNavy
  );
  waistband.scale.set(1.04, 1.0, 0.88);
  waistband.position.set(0, 0.03, 0);
  waistband.castShadow = true;
  torsoGroup.add(waistband);

  // Crisp twin white front waist placket tabs flanking zipper
  [-0.085, 0.085].forEach((wx) => {
    const tab = new THREE.Mesh(
      new THREE.BoxGeometry(0.105, 0.095, 0.038),
      suitWhite
    );
    tab.position.set(wx, 0.03, 0.335);
    torsoGroup.add(tab);
  });

  // Lower plump sky-blue jacket torso
  const lowerJacket = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 32, 24),
    suitBlue
  );
  lowerJacket.scale.set(1.03, 0.8, 0.88);
  lowerJacket.position.set(0, 0.26, 0);
  lowerJacket.castShadow = true;
  lowerJacket.receiveShadow = true;
  torsoGroup.add(lowerJacket);

  // Upper crisp porcelain-white chest & shoulder yoke
  const upperYoke = new THREE.Mesh(
    new THREE.SphereGeometry(0.388, 32, 22),
    suitWhite
  );
  upperYoke.scale.set(1.08, 0.56, 0.86);
  upperYoke.position.set(0, 0.44, 0.0);
  upperYoke.castShadow = true;
  torsoGroup.add(upperYoke);

  // Vertical navy center zipper track + metallic zipper pull!
  const zipperTrack = new THREE.Mesh(
    new THREE.BoxGeometry(0.036, 0.56, 0.025),
    suitNavy
  );
  zipperTrack.position.set(0, 0.26, 0.362);
  torsoGroup.add(zipperTrack);

  const zipPullTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.056, 0.085, 0.036),
    silverMetal
  );
  zipPullTop.position.set(0, 0.445, 0.382);
  torsoGroup.add(zipPullTop);

  // Rectangular SELGATEK embroidered nameplate badge (character right / viewer left)
  const nameplate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.22, 0.068),
    new THREE.MeshStandardMaterial({ map: nameplateTex, roughness: 0.45 })
  );
  nameplate.position.set(-0.165, 0.39, 0.352);
  nameplate.rotation.y = -0.26;
  nameplate.rotation.x = -0.06;
  torsoGroup.add(nameplate);

  // Circular Selgatek Mission Patch Emblem (character left / viewer right)
  const patch = new THREE.Mesh(
    new THREE.CircleGeometry(0.072, 28),
    new THREE.MeshStandardMaterial({ map: patchTex, roughness: 0.45 })
  );
  patch.position.set(0.175, 0.39, 0.345);
  patch.rotation.y = 0.28;
  patch.rotation.x = -0.06;
  torsoGroup.add(patch);

  // Twin angled navy welt pockets with glowing cyan LED slash strips!
  [-1, 1].forEach((side) => {
    const pocket = new THREE.Mesh(
      new THREE.BoxGeometry(0.155, 0.044, 0.026),
      suitNavy
    );
    pocket.position.set(side * 0.21, 0.2, 0.335);
    pocket.rotation.set(-0.08, side * 0.36, side * 0.62);
    torsoGroup.add(pocket);

    const pLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.014, 0.014),
      ledGlow
    );
    pLed.position.set(side * 0.21, 0.2, 0.348);
    pLed.rotation.set(-0.08, side * 0.36, side * 0.62);
    torsoGroup.add(pLed);
  });

  // Twin navy backpack shoulder straps + white buckles on front chest
  [-0.25, 0.25].forEach((sx) => {
    const strap = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.028, 10, 24, Math.PI * 1.15),
      suitNavy
    );
    strap.rotation.y = Math.PI / 2;
    strap.rotation.z = -0.15;
    strap.position.set(sx, 0.39, -0.02);
    strap.scale.set(1.22, 0.9, 1.0);
    torsoGroup.add(strap);

    const buckle = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.055, 0.024),
      suitWhite
    );
    buckle.position.set(sx, 0.45, 0.305);
    buckle.rotation.x = -0.25;
    torsoGroup.add(buckle);
  });

  // Deep-navy thick ribbed neck collar + dual tiny cyan LED front slits
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.068, 14, 34),
    suitNavy
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.56, 0.02);
  collar.castShadow = true;
  torsoGroup.add(collar);

  [-0.1, 0.1].forEach((cx) => {
    const cLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.062, 0.016, 0.022),
      ledGlow
    );
    cLed.position.set(cx, 0.56, 0.362);
    cLed.rotation.y = cx < 0 ? -0.24 : 0.24;
    torsoGroup.add(cLed);
  });

  // ── Detailed Astronaut Backpack (Exact Side & Back Turnaround!) ──────────
  const backpack = new THREE.Group();
  backpack.position.set(0, 0.31, -0.34);
  torsoGroup.add(backpack);

  const packShape = createRoundedRectShape(0.54, 0.62, 0.12);
  const packGeo = new THREE.ExtrudeGeometry(packShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.036,
    bevelSize: 0.032,
    bevelSegments: 4,
  });
  packGeo.center();
  const packShell = new THREE.Mesh(packGeo, suitWhite);
  packShell.castShadow = true;
  backpack.add(packShell);

  // Top sky-blue ridge accent & recessed center back plate
  const packTopBlue = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.075, 0.22),
    suitBlue
  );
  packTopBlue.position.set(0, 0.29, 0.0);
  backpack.add(packTopBlue);

  const packBackFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.42, 0.05),
    suitWhite
  );
  packBackFrame.position.set(0, -0.02, -0.14);
  backpack.add(packBackFrame);

  // Glowing cyan vertical energy bar (back left view!)
  const packBar = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.022, 0.18, 8, 12),
    ledGlow
  );
  packBar.position.set(-0.18, 0.0, -0.16);
  backpack.add(packBar);

  // Twin side cyan indicator dots (visible in side profile!)
  [-0.08, -0.01].forEach((dx) => {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 10, 8),
      ledGlow
    );
    dot.position.set(0.305, -0.18, dx);
    backpack.add(dot);
    const dotL = dot.clone();
    dotL.position.x = -0.305;
    backpack.add(dotL);
  });

  // Twin navy bottom thruster vents + cyan strip
  [-0.14, 0.14].forEach((vx) => {
    const vent = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.14, 0.08),
      suitNavy
    );
    vent.position.set(vx, -0.25, -0.13);
    backpack.add(vent);
  });
  const bottomStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.024, 0.025),
    ledGlow
  );
  bottomStrip.position.set(0, -0.26, -0.165);
  backpack.add(bottomStrip);

  // Small backpack secondary antenna (matches back turnaround sheet!)
  const bpAnt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013, 0.016, 0.24, 10),
    silverMetal
  );
  bpAnt.position.set(-0.19, 0.41, 0.02);
  backpack.add(bpAnt);
  const bpAntTip = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.018, 0.04, 6, 10),
    suitNavy
  );
  bpAntTip.position.set(-0.19, 0.54, 0.02);
  backpack.add(bpAntTip);

  // Subtle gray status pills on back right
  [0.06, -0.04].forEach((py) => {
    const pill = new THREE.Mesh(
      new THREE.BoxGeometry(0.085, 0.042, 0.03),
      gloveGray
    );
    pill.position.set(0.18, py, -0.155);
    backpack.add(pill);
  });

  // Invisible body hit proxy for click-to-spin
  const bodyHitProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.44, 0.72, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  bodyHitProxy.position.set(0, 0.24, 0);
  bodyHitProxy.userData.zone = 'body';
  torsoGroup.add(bodyHitProxy);

  // ── Articulated Arms & Real 5-Finger Glove Hands! ────────────────────────
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.42, 0.45, 0.02);
    torsoGroup.add(shoulder);

    // Porcelain-white shoulder & upper sleeve
    const shoulderCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.158, 22, 16),
      suitWhite
    );
    shoulderCap.castShadow = true;
    shoulder.add(shoulderCap);

    const upperSleeve = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.132, 0.16, 10, 18),
      suitWhite
    );
    upperSleeve.position.set(0, -0.13, 0);
    upperSleeve.castShadow = true;
    shoulder.add(upperSleeve);

    // Tiny navy shoulder patch badge
    const shBadge = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.08, 0.095),
      suitNavy
    );
    shBadge.position.set(side * 0.13, -0.09, 0.0);
    shoulder.add(shBadge);

    const forearm = new THREE.Group();
    forearm.position.set(0, -0.24, 0);
    shoulder.add(forearm);

    // Sky-blue puffy forearm sleeve
    const lowerSleeve = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.128, 0.14, 10, 18),
      suitBlue
    );
    lowerSleeve.position.set(0, -0.1, 0);
    lowerSleeve.castShadow = true;
    forearm.add(lowerSleeve);

    // Deep-navy ribbed wrist cuff
    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.126, 0.118, 0.068, 20),
      suitNavy
    );
    cuff.position.set(0, -0.21, 0);
    forearm.add(cuff);

    // Articulated 5-Finger Soft Cool-Gray Glove Hand!
    const wrist = new THREE.Group();
    wrist.position.set(0, -0.265, 0);
    forearm.add(wrist);

    const palm = new THREE.Mesh(
      new THREE.SphereGeometry(0.105, 18, 14),
      gloveGray
    );
    palm.scale.set(0.95, 0.92, 0.56);
    palm.position.set(0, -0.055, 0);
    palm.castShadow = true;
    wrist.add(palm);

    // 5 individually articulated fingers: [thumb, index, middle, ring, pinky]
    const fingers: THREE.Group[] = [];
    const fingerSpecs = [
      // Thumb faces inward toward chest center!
      { x: -side * 0.092, y: -0.042, z: 0.015, len: 0.075, r: 0.028, rz: -side * 0.85 },
      // Index, Middle, Ring, Pinky
      { x: -side * 0.055, y: -0.125, z: 0.0, len: 0.098, r: 0.024, rz: -side * 0.14 },
      { x: -side * 0.012, y: -0.132, z: 0.0, len: 0.108, r: 0.024, rz: -side * 0.04 },
      { x: side * 0.032, y: -0.128, z: 0.0, len: 0.096, r: 0.023, rz: side * 0.08 },
      { x: side * 0.072, y: -0.112, z: 0.0, len: 0.078, r: 0.021, rz: side * 0.22 },
    ];
    fingerSpecs.forEach((f) => {
      const fPivot = new THREE.Group();
      fPivot.position.set(f.x, f.y, f.z);
      fPivot.rotation.z = f.rz;
      const seg = new THREE.Mesh(
        new THREE.CapsuleGeometry(f.r, f.len * 0.72, 6, 10),
        gloveGray
      );
      seg.position.set(0, -f.len * 0.55, 0);
      fPivot.add(seg);
      wrist.add(fPivot);
      fingers.push(fPivot);
    });

    const tabletMount = new THREE.Group();
    tabletMount.position.set(0, -0.06, 0.07);
    wrist.add(tabletMount);

    return { shoulder, forearm, hand: { wrist, fingers, tabletMount } };
  };

  // Character's RIGHT arm (-X, viewer-left) & LEFT arm (+X, viewer-right)
  const rightArm = buildArm(-1);
  const leftArm = buildArm(1);

  // ── Oversized Chibi Astronaut Helmet + Expressive Human Head ─────────────
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.62, 0.01);
  torsoGroup.add(headPivot);

  const hcY = 0.52;

  // Invisible head hit proxy for cute click-to-boop
  const headHitProxy = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 14, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  headHitProxy.position.set(0, hcY, 0);
  headHitProxy.userData.zone = 'head';
  headPivot.add(headHitProxy);

  // Hollow porcelain-white outer helmet dome (open circular front face aperture!)
  const helmetShellGeo = new THREE.SphereGeometry(
    0.63,
    44,
    32,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.72
  );
  // Rotate so polar cap points backward (-Z) and wide circular opening faces FORWARD (+Z)!
  helmetShellGeo.rotateX(-Math.PI / 2);
  const helmetOuter = new THREE.Mesh(helmetShellGeo, suitWhite);
  helmetOuter.scale.set(1.04, 0.98, 1.0);
  helmetOuter.position.set(0, hcY, -0.02);
  helmetOuter.castShadow = false;
  helmetOuter.receiveShadow = true;
  headPivot.add(helmetOuter);

  // Dark deep-navy inner helmet lining shell (gives rich recessed depth behind human head!)
  const helmetInnerGeo = new THREE.SphereGeometry(
    0.602,
    32,
    24,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.72
  );
  helmetInnerGeo.rotateX(-Math.PI / 2);
  const helmetInner = new THREE.Mesh(
    helmetInnerGeo,
    new THREE.MeshStandardMaterial({
      color: 0x162436,
      roughness: 0.78,
      side: THREE.BackSide,
    })
  );
  helmetInner.scale.set(1.03, 0.97, 0.99);
  helmetInner.position.set(0, hcY, -0.02);
  headPivot.add(helmetInner);

  // Classic Astronaut Top Helmet Stripe: Sky-Blue Center + Twin Deep-Navy Racing Rails!
  const makeHelmetBand = (
    widthAngle: number,
    mat: THREE.Material,
    radiusOffset: number
  ) => {
    const bandGeo = new THREE.SphereGeometry(
      0.63 + radiusOffset,
      20,
      36,
      -widthAngle / 2,
      widthAngle,
      0.08,
      Math.PI * 0.94
    );
    // Align band vertically along the crown & back centerline (top -> rear)
    bandGeo.rotateZ(Math.PI / 2);
    bandGeo.rotateY(Math.PI / 2);
    const mesh = new THREE.Mesh(bandGeo, mat);
    mesh.scale.set(1.04, 0.98, 1.0);
    mesh.position.set(0, hcY, -0.02);
    return mesh;
  };
  // Clean swept crown-to-back helmet stripe stopping cleanly at the visor brow!
  const topStripeBlue = new THREE.Mesh(
    new THREE.TorusGeometry(0.618, 0.14, 14, 36, Math.PI * 0.84),
    suitBlue
  );
  topStripeBlue.rotation.y = Math.PI / 2;
  topStripeBlue.rotation.x = 0.14;
  topStripeBlue.scale.set(0.95, 0.98, 0.92);
  topStripeBlue.position.set(0, hcY - 0.01, -0.02);
  headPivot.add(topStripeBlue);

  [-0.142, 0.142].forEach((rx) => {
    const rail = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.028, 10, 36, Math.PI * 0.86),
      suitNavy
    );
    rail.rotation.y = Math.PI / 2;
    rail.rotation.x = 0.14;
    rail.scale.set(0.94, 0.97, 0.92);
    rail.position.set(rx, hcY - 0.01, -0.02);
    headPivot.add(rail);
  });
  // Keep unused helper reference clear
  void makeHelmetBand;

  // Thick Sculpted Visor Rim Frame (White Outer Bezel + Navy Inner Lip + Cyan Cheek Dots!)
  const rimOuterWhite = new THREE.Mesh(
    new THREE.TorusGeometry(0.495, 0.056, 18, 48),
    suitWhite
  );
  rimOuterWhite.scale.set(1.08, 0.94, 1.0);
  rimOuterWhite.position.set(0, hcY - 0.015, 0.37);
  rimOuterWhite.castShadow = false;
  headPivot.add(rimOuterWhite);

  const rimInnerNavy = new THREE.Mesh(
    new THREE.TorusGeometry(0.47, 0.028, 14, 48),
    suitNavy
  );
  rimInnerNavy.scale.set(1.07, 0.93, 1.0);
  rimInnerNavy.position.set(0, hcY - 0.015, 0.405);
  headPivot.add(rimInnerNavy);

  // Subtle glowing cyan LED slits on bottom-side white helmet cheeks
  [-0.44, 0.44].forEach((cx) => {
    const sidePod = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.028, 0.055, 6, 10),
      suitNavy
    );
    sidePod.rotation.z = cx < 0 ? 0.85 : -0.85;
    sidePod.rotation.y = cx < 0 ? -0.7 : 0.7;
    sidePod.position.set(cx, hcY - 0.28, 0.36);
    headPivot.add(sidePod);

    const sideLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 10, 8),
      ledGlow
    );
    sideLed.position.set(cx + (cx < 0 ? -0.015 : 0.015), hcY - 0.28, 0.382);
    headPivot.add(sideLed);
  });

  // Side Ear Comms Pods (Chunky Rounded Discs + Glowing Cyan LED Rings!)
  [-1, 1].forEach((side) => {
    const earPod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.185, 0.205, 0.12, 28),
      suitWhite
    );
    earPod.rotation.z = Math.PI / 2;
    earPod.position.set(side * 0.62, hcY - 0.04, 0.02);
    earPod.castShadow = false;
    headPivot.add(earPod);

    const earInner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.135, 0.04, 24),
      suitNavy
    );
    earInner.rotation.z = Math.PI / 2;
    earInner.position.set(side * 0.67, hcY - 0.04, 0.02);
    headPivot.add(earInner);

    const earRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.095, 0.018, 10, 28),
      ledGlow
    );
    earRing.rotation.y = Math.PI / 2;
    earRing.position.set(side * 0.692, hcY - 0.04, 0.02);
    headPivot.add(earRing);
  });

  // Toggleable Headset Group (Right-side Antenna + Left-side Curved Boom Mic!)
  const headsetGroup = new THREE.Group();
  headPivot.add(headsetGroup);

  const antPivot = new THREE.Group();
  antPivot.position.set(-0.66, hcY + 0.04, -0.02);
  antPivot.rotation.z = 0.2;
  const antStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.024, 0.44, 12),
    silverMetal
  );
  antStem.position.set(0, 0.22, 0);
  antPivot.add(antStem);
  const antTip = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.024, 0.06, 8, 12),
    suitNavy
  );
  antTip.position.set(0, 0.45, 0);
  antPivot.add(antTip);
  headsetGroup.add(antPivot);

  // Curved Boom Microphone sweeping smoothly from left ear-pod to mouth corner!
  const micCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.65, hcY - 0.06, 0.08),
    new THREE.Vector3(0.61, hcY - 0.22, 0.34),
    new THREE.Vector3(0.36, hcY - 0.29, 0.56),
    new THREE.Vector3(0.18, hcY - 0.26, 0.6),
  ]);
  const micBoom = new THREE.Mesh(
    new THREE.TubeGeometry(micCurve, 22, 0.014, 10, false),
    suitNavy
  );
  headsetGroup.add(micBoom);

  const micTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 14, 12),
    micFoamMat
  );
  micTip.scale.set(1.22, 0.85, 0.85);
  micTip.position.set(0.17, hcY - 0.258, 0.605);
  headsetGroup.add(micTip);

  // Toggleable Crystal-Clear Glossy Bubble Glass Visor Dome
  const visorGroup = new THREE.Group();
  const visorGeo = new THREE.SphereGeometry(
    0.495,
    36,
    24,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.46
  );
  visorGeo.rotateX(Math.PI / 2);
  const visorMesh = new THREE.Mesh(visorGeo, visorGlassMat);
  visorMesh.scale.set(1.06, 0.92, 0.72);
  visorMesh.position.set(0, hcY - 0.015, 0.31);
  visorGroup.add(visorMesh);
  headPivot.add(visorGroup);

  // ── Adorable Pixar-Style Chibi Human Face Inside Helmet! ─────────────────
  const faceGroup = new THREE.Group();
  faceGroup.position.set(0, hcY - 0.03, 0.14);
  headPivot.add(faceGroup);

  // Plump wide warm-peach baby-ratio head filling the helmet rim snugly!
  const humanHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.435, 36, 28),
    skinMat
  );
  humanHead.scale.set(1.08, 0.94, 0.88);
  faceGroup.add(humanHead);

  // Tiny soft rounded peach button nose nestled right below the eye midline
  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.03, 14, 12),
    new THREE.MeshPhysicalMaterial({
      color: 0xf4b698,
      emissive: 0xe69f80,
      emissiveIntensity: 0.22,
      roughness: 0.62,
    })
  );
  nose.scale.set(1.22, 0.84, 0.78);
  nose.position.set(0, -0.048, 0.378);
  faceGroup.add(nose);

  // Warm coral-peach rosy cheek blushes with 3 delicate blush lines!
  [-0.228, 0.228].forEach((bx) => {
    const blush = new THREE.Mesh(new THREE.PlaneGeometry(0.165, 0.088), blushMat);
    blush.position.set(bx, -0.105, 0.332);
    blush.rotation.y = bx < 0 ? -0.48 : 0.48;
    blush.rotation.x = 0.06;
    faceGroup.add(blush);
  });

  // Smooth Warm Chestnut-Brown Hair Cap + Swept Sculpted Tapered Bangs!
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.452, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.scale.set(1.07, 0.96, 0.91);
  hairCap.rotation.x = -0.34;
  hairCap.position.set(0, 0.055, -0.01);
  faceGroup.add(hairCap);

  // Helper to sculpt smooth tapered comma-shaped anime/Pixar hair locks!
  const createHairLock = (
    w: number,
    h: number,
    curveX: number,
    mat: THREE.Material
  ) => {
    const sh = new THREE.Shape();
    sh.moveTo(-w * 0.52, h * 0.5);
    sh.quadraticCurveTo(w * 0.15, h * 0.62, w * 0.52, h * 0.42);
    sh.quadraticCurveTo(w * 0.42 + curveX * 0.5, -h * 0.08, curveX, -h * 0.5);
    sh.quadraticCurveTo(-w * 0.35 + curveX * 0.4, -h * 0.12, -w * 0.52, h * 0.5);
    const geo = new THREE.ExtrudeGeometry(sh, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.016,
      bevelSegments: 4,
    });
    geo.center();
    return new THREE.Mesh(geo, mat);
  };

  // Sculpted bangs sweeping naturally across forehead (exact match to 4 sheets!)
  const bang1 = createHairLock(0.16, 0.24, -0.09, hairMat);
  bang1.position.set(-0.24, 0.23, 0.27);
  bang1.rotation.set(-0.32, -0.45, -0.22);
  faceGroup.add(bang1);

  const bang2 = createHairLock(0.175, 0.265, -0.075, hairMat);
  bang2.position.set(-0.09, 0.255, 0.33);
  bang2.rotation.set(-0.34, -0.18, -0.12);
  faceGroup.add(bang2);

  const bang3 = createHairLock(0.17, 0.255, -0.055, hairMat);
  bang3.position.set(0.06, 0.255, 0.332);
  bang3.rotation.set(-0.34, 0.12, -0.08);
  faceGroup.add(bang3);

  // Signature subtle warm ash-gray highlight lock on viewer-right brow!
  const bangHighlight = createHairLock(0.125, 0.23, 0.075, hairHighlightMat);
  bangHighlight.position.set(0.2, 0.255, 0.295);
  bangHighlight.rotation.set(-0.32, 0.36, 0.14);
  faceGroup.add(bangHighlight);

  const bangRight = createHairLock(0.145, 0.23, 0.06, hairMat);
  bangRight.position.set(0.3, 0.2, 0.24);
  bangRight.rotation.set(-0.24, 0.56, 0.26);
  faceGroup.add(bangRight);

  // Tucked curved sideburn locks hugging neatly inside helmet side pads
  [-1, 1].forEach((s) => {
    const sideLock = createHairLock(0.12, 0.28, -s * 0.03, hairMat);
    sideLock.position.set(s * 0.39, 0.04, 0.14);
    sideLock.rotation.set(0, s * 1.15, s * -0.08);
    faceGroup.add(sideLock);
  });

  // ── Adorable Flush Pixar Eyes (Zero Bug-Eyes, Zero Creepy Sunken Lids!) ──
  const createHumanEye = (side: -1 | 1) => {
    const socket = new THREE.Group();
    socket.position.set(side * 0.165, 0.015, 0.374);
    socket.rotation.y = side * 0.25;
    socket.rotation.x = -0.04;
    faceGroup.add(socket);

    const openGroup = new THREE.Group();
    socket.add(openGroup);

    // Smooth clean off-white sclera oval (flush flat curved oval, NOT a bulging ball!)
    const sclera = new THREE.Mesh(
      new THREE.CircleGeometry(0.104, 32),
      scleraMat
    );
    sclera.scale.set(0.94, 1.08, 1);
    openGroup.add(sclera);

    // HUGE warm golden-chocolate Pixar iris (fills ~80% of eye = zero scary staring!)
    const pupilGroup = new THREE.Group();
    pupilGroup.position.set(0, 0.002, 0.005);
    openGroup.add(pupilGroup);

    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.086, 32), irisMat);
    iris.scale.set(0.95, 1.06, 1);
    pupilGroup.add(iris);

    // Thick soft rounded upper eyelash arch hugging tightly over the eye top!
    const lashCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.095, 0.025, 0.008),
      new THREE.Vector3(-0.068, 0.096, 0.01),
      new THREE.Vector3(0.0, 0.118, 0.012),
      new THREE.Vector3(0.068, 0.096, 0.01),
      new THREE.Vector3(0.098, 0.018, 0.008),
    ]);
    const upperLash = new THREE.Mesh(
      new THREE.TubeGeometry(lashCurve, 22, 0.016, 10, false),
      browMat
    );
    openGroup.add(upperLash);

    // Subtle soft curved thin outer border around eye (no ghostly white seam)
    const lowerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.082, -0.042, 0.004),
      new THREE.Vector3(0, -0.104, 0.004),
      new THREE.Vector3(0.082, -0.042, 0.004),
    ]);
    const lowerHint = new THREE.Mesh(
      new THREE.TubeGeometry(lowerCurve, 14, 0.006, 6, false),
      browMat
    );
    openGroup.add(lowerHint);

    // Flush Smooth Rounded Skin-Toned Blinking Upper Eyelid Shutter!
    const lidShape = new THREE.Shape();
    lidShape.moveTo(-0.104, 0);
    lidShape.quadraticCurveTo(0, 0.025, 0.104, 0);
    lidShape.lineTo(0.104, -0.19);
    lidShape.quadraticCurveTo(0, -0.26, -0.104, -0.19);
    lidShape.closePath();
    const upperLidPivot = new THREE.Mesh(
      new THREE.ShapeGeometry(lidShape, 20),
      new THREE.MeshBasicMaterial({ color: 0xfbd7c0 })
    );
    upperLidPivot.position.set(0, 0.116, 0.015);
    upperLidPivot.scale.y = 0.001;
    openGroup.add(upperLidPivot);

    // Invisible compatibility lowerLid dummy (no protruding zombie bag!)
    const lowerLid = new THREE.Mesh(
      new THREE.PlaneGeometry(0.01, 0.01),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    openGroup.add(lowerLid);

    // Joyful squinting crescent arc for Laugh & Wink
    const arcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.084, -0.018, 0.014),
      new THREE.Vector3(0, 0.056, 0.022),
      new THREE.Vector3(0.084, -0.018, 0.014),
    ]);
    const happyArc = new THREE.Mesh(
      new THREE.TubeGeometry(arcCurve, 18, 0.02, 10, false),
      browMat
    );
    happyArc.visible = false;
    socket.add(happyArc);

    // Keep unused material refs harmless
    void pupilMat;
    void catchlightMat;

    return { openGroup, pupilGroup, upperLid: upperLidPivot, lowerLid, happyArc };
  };

  const rightEye = createHumanEye(-1); // viewer-left
  const leftEye = createHumanEye(1); // viewer-right

  // Thick Soft Rounded Warm-Brown Eyebrows (exact cute Pixar tilt!)
  const makeCuteBrow = (side: -1 | 1) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.056, -0.014, 0),
      new THREE.Vector3(0, 0.018, 0.008),
      new THREE.Vector3(0.056, -0.008, 0),
    ]);
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 14, 0.02, 10, false),
      browMat
    );
    mesh.position.set(side * 0.168, 0.175, 0.345);
    mesh.rotation.y = side * 0.24;
    mesh.rotation.z = side * -0.14;
    return mesh;
  };
  const rightBrow = makeCuteBrow(-1);
  faceGroup.add(rightBrow);
  const leftBrow = makeCuteBrow(1);
  faceGroup.add(leftBrow);

  // ── Adorable Smooth Bean-D Human Smile (Matches Reference Art!) ──────────
  const buildHumanSmile = (widthScale: number, heightScale: number) => {
    const grp = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(-0.095 * widthScale, 0.022);
    shape.quadraticCurveTo(0, 0.01, 0.095 * widthScale, 0.022);
    shape.bezierCurveTo(
      0.102 * widthScale,
      -0.012,
      0.072 * widthScale,
      -0.112 * heightScale,
      0,
      -0.112 * heightScale
    );
    shape.bezierCurveTo(
      -0.072 * widthScale,
      -0.112 * heightScale,
      -0.102 * widthScale,
      -0.012,
      -0.095 * widthScale,
      0.022
    );
    grp.add(new THREE.Mesh(new THREE.ShapeGeometry(shape, 24), mouthDarkMat));

    // Smooth curved rounded ivory upper tooth arc (no harsh rectangular block!)
    const tShape = new THREE.Shape();
    tShape.moveTo(-0.072 * widthScale, 0.016);
    tShape.quadraticCurveTo(0, 0.008, 0.072 * widthScale, 0.016);
    tShape.quadraticCurveTo(
      0.068 * widthScale,
      -0.016 * heightScale,
      0,
      -0.022 * heightScale
    );
    tShape.quadraticCurveTo(
      -0.068 * widthScale,
      -0.016 * heightScale,
      -0.072 * widthScale,
      0.016
    );
    const teeth = new THREE.Mesh(new THREE.ShapeGeometry(tShape, 18), teethMat);
    teeth.position.z = 0.003;
    grp.add(teeth);

    // Plump soft coral-pink rounded tongue curving sweetly upward!
    const tgShape = new THREE.Shape();
    tgShape.moveTo(-0.062 * widthScale, -0.064 * heightScale);
    tgShape.quadraticCurveTo(
      0,
      -0.014 * heightScale,
      0.062 * widthScale,
      -0.064 * heightScale
    );
    tgShape.quadraticCurveTo(
      0,
      -0.108 * heightScale,
      -0.062 * widthScale,
      -0.064 * heightScale
    );
    const tongue = new THREE.Mesh(new THREE.ShapeGeometry(tgShape, 18), tongueMat);
    tongue.position.z = 0.004;
    grp.add(tongue);

    return grp;
  };

  const mouthY = -0.118;
  const mouthZ = 0.388;

  const mouthHappy = buildHumanSmile(1.0, 1.0);
  mouthHappy.position.set(0, mouthY, mouthZ);
  faceGroup.add(mouthHappy);

  const mouthLaugh = buildHumanSmile(1.22, 1.24);
  mouthLaugh.position.set(0, mouthY - 0.006, mouthZ);
  mouthLaugh.visible = false;
  faceGroup.add(mouthLaugh);

  const mouthWink = new THREE.Group();
  mouthWink.position.set(0, mouthY, mouthZ);
  const winkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.075, 0.008, -0.014),
    new THREE.Vector3(0.0, -0.022, 0.012),
    new THREE.Vector3(0.092, 0.03, -0.018),
  ]);
  mouthWink.add(
    new THREE.Mesh(new THREE.TubeGeometry(winkCurve, 18, 0.014, 10, false), browMat)
  );
  mouthWink.visible = false;
  faceGroup.add(mouthWink);

  const mouthO = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 18, 14),
    mouthDarkMat
  );
  mouthO.scale.set(0.92, 1.12, 0.3);
  mouthO.position.set(0, mouthY - 0.022, mouthZ + 0.004);
  mouthO.visible = false;
  faceGroup.add(mouthO);

  const focusedCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.068, -0.002, -0.01),
    new THREE.Vector3(0, -0.012, 0.01),
    new THREE.Vector3(0.068, 0.004, -0.01),
  ]);
  const mouthFocused = new THREE.Mesh(
    new THREE.TubeGeometry(focusedCurve, 16, 0.013, 10, false),
    browMat
  );
  mouthFocused.position.set(0, mouthY, mouthZ);
  mouthFocused.visible = false;
  faceGroup.add(mouthFocused);

  const coolCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.068, -0.004, -0.01),
    new THREE.Vector3(0.02, -0.008, 0.01),
    new THREE.Vector3(0.088, 0.03, -0.016),
  ]);
  const mouthCool = new THREE.Mesh(
    new THREE.TubeGeometry(coolCurve, 16, 0.013, 10, false),
    browMat
  );
  mouthCool.position.set(0, mouthY, mouthZ);
  mouthCool.visible = false;
  faceGroup.add(mouthCool);

  const mouthTalk = buildHumanSmile(0.84, 0.86);
  mouthTalk.position.set(0, mouthY - 0.008, mouthZ);
  mouthTalk.visible = false;
  faceGroup.add(mouthTalk);

  // ── Signature Glowing Cyan Holographic Props! ────────────────────────────
  // 1. Translucent Glowing SELGATEK Tablet + Stylus (reparented between hands per action!)
  const tabletGroup = new THREE.Group();
  const tabletPane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.56),
    holoMat(tabletTex)
  );
  tabletGroup.add(tabletPane);
  const tabletFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.43, 0.57, 0.012),
    new THREE.MeshBasicMaterial({
      color: initialPalette.ledGlow,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    })
  );
  tabletGroup.add(tabletFrame);
  // Floating glowing cyan stylus hovering at top-right corner (Image 1 detail!)
  const stylus = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.013, 0.16, 6, 10),
    ledGlow
  );
  stylus.position.set(0.08, 0.34, 0.02);
  stylus.rotation.z = -0.3;
  tabletGroup.add(stylus);
  root.add(tabletGroup);

  // 2. Floating Holographic Keyboard (for 'type' action — Image 2!)
  const keyboardGroup = new THREE.Group();
  keyboardGroup.visible = false;
  const kbSlab = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.022, 0.34),
    new THREE.MeshBasicMaterial({
      color: initialPalette.ledGlow,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    })
  );
  keyboardGroup.add(kbSlab);
  const kbTop = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.32),
    holoMat(keyboardTex)
  );
  kbTop.rotation.x = -Math.PI / 2;
  kbTop.position.y = 0.013;
  keyboardGroup.add(kbTop);
  root.add(keyboardGroup);

  // 3. Floating Holographic </> Code Snippet Cards above keyboard (Image 2!)
  const codeHoloGroup = new THREE.Group();
  codeHoloGroup.visible = false;
  const cardIcon = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.18),
    holoMat(codeIconTex)
  );
  cardIcon.position.set(0.46, 0.22, -0.02);
  cardIcon.rotation.y = -0.22;
  codeHoloGroup.add(cardIcon);

  const cardLines = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.24),
    holoMat(codeLinesTex)
  );
  cardLines.position.set(0.18, 0.12, -0.08);
  cardLines.rotation.y = -0.14;
  codeHoloGroup.add(cardLines);

  const cardSmall = new THREE.Mesh(
    new THREE.PlaneGeometry(0.22, 0.14),
    holoMat(codeIconTex)
  );
  cardSmall.position.set(-0.34, 0.14, -0.04);
  cardSmall.rotation.y = 0.24;
  codeHoloGroup.add(cardSmall);
  root.add(codeHoloGroup);

  // 4. Floating Cyan Sparkle Diamonds (dance / jump / boop)
  const sparkleCount = 24;
  const sparkleMat = new THREE.MeshStandardMaterial({
    color: initialPalette.ledGlow,
    emissive: initialPalette.ledGlow,
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.4,
  });
  const sparkleMesh = new THREE.InstancedMesh(
    new THREE.OctahedronGeometry(0.045, 0),
    sparkleMat,
    sparkleCount
  );
  sparkleMesh.frustumCulled = false;
  sparkleMesh.visible = false;
  root.add(sparkleMesh);

  return {
    root,
    pelvis,
    torsoGroup,
    headPivot,
    leftLegPivot,
    rightLegPivot,
    rightShoulder: rightArm.shoulder,
    rightForearm: rightArm.forearm,
    leftShoulder: leftArm.shoulder,
    leftForearm: leftArm.forearm,
    rightHand: rightArm.hand,
    leftHand: leftArm.hand,
    leftPupilGroup: leftEye.pupilGroup,
    rightPupilGroup: rightEye.pupilGroup,
    leftUpperLid: leftEye.upperLid,
    rightUpperLid: rightEye.upperLid,
    leftLowerLid: leftEye.lowerLid,
    rightLowerLid: rightEye.lowerLid,
    leftEyeOpenGroup: leftEye.openGroup,
    rightEyeOpenGroup: rightEye.openGroup,
    leftHappyArc: leftEye.happyArc,
    rightHappyArc: rightEye.happyArc,
    leftBrow,
    rightBrow,
    blushMat,
    mouthHappy,
    mouthLaugh,
    mouthWink,
    mouthO,
    mouthFocused,
    mouthCool,
    mouthTalk,
    visorGroup,
    headsetGroup,
    tabletGroup,
    keyboardGroup,
    codeHoloGroup,
    sparkleMesh,
    stageRingMesh,
    floorMat,
    shadowDisc,
    headHitProxy,
    bodyHitProxy,
    materials: {
      suitWhite,
      suitBlue,
      suitNavy,
      gloveGray,
      ledGlow,
      stageRingMat,
      sparkleMat,
    },
    texturesToDispose,
    holoEnabled: true,
  };
}

export function applyEditionPalette(
  handles: MascotHandles,
  palette: EditionPalette
) {
  handles.materials.suitWhite.color.setHex(palette.suitWhite);
  handles.materials.suitBlue.color.setHex(palette.suitBlue);
  handles.materials.suitNavy.color.setHex(palette.suitNavy);
  handles.materials.gloveGray.color.setHex(palette.gloveGray);
  handles.materials.ledGlow.color.setHex(palette.ledGlow);
  handles.materials.ledGlow.emissive.setHex(palette.ledGlow);
  handles.materials.stageRingMat.color.setHex(palette.stageRing);
  handles.materials.stageRingMat.emissive.setHex(palette.stageRing);
  handles.materials.sparkleMat.color.setHex(palette.ledGlow);
  handles.materials.sparkleMat.emissive.setHex(palette.ledGlow);
  handles.floorMat.color.setHex(palette.floorTint);
}

export function applyAccessories(
  handles: MascotHandles,
  accessories: AccessoryState
) {
  handles.visorGroup.visible = accessories.visor;
  handles.headsetGroup.visible = accessories.headset;
  handles.holoEnabled = accessories.holo;
}

// Helper to smoothly animate all 5 articulated glove fingers per hand!
function setHandPose(
  hand: HandRig,
  curls: [number, number, number, number, number], // [thumb, index, middle, ring, pinky]
  dt: number
) {
  for (let i = 0; i < 5; i++) {
    hand.fingers[i].rotation.x = THREE.MathUtils.damp(
      hand.fingers[i].rotation.x,
      curls[i],
      16,
      dt
    );
  }
}

const _dummy = new THREE.Object3D();

export interface AnimationContext {
  action: MascotAction;
  expression: MascotExpression;
  elapsed: number;
  dt: number;
  actionTime: number;
  pointerX: number;
  pointerY: number;
  eyeOpen: number;
  boopTimer: number;
  spinTimer: number;
}

export function updateMascotAnimation(
  m: MascotHandles,
  ctx: AnimationContext
) {
  const {
    action,
    expression,
    elapsed,
    dt,
    actionTime,
    pointerX,
    pointerY,
    eyeOpen,
    boopTimer,
    spinTimer,
  } = ctx;

  // ── 1. Real Human Facial Expressions, Eyelid Blinking & Brows ────────────
  const isLaugh = expression === 'laugh';
  const isWink = expression === 'wink';
  const isSurprised = expression === 'surprised' || boopTimer > 0.15;
  const isFocused = expression === 'focused';
  const isCool = expression === 'cool';
  const isTalk = expression === 'talk';
  const isSleepy = expression === 'sleepy';

  m.mouthHappy.visible = expression === 'happy' && boopTimer <= 0.15;
  m.mouthLaugh.visible = isLaugh && boopTimer <= 0.15;
  m.mouthWink.visible = isWink && boopTimer <= 0.15;
  m.mouthO.visible = isSurprised || isSleepy;
  m.mouthFocused.visible = isFocused && boopTimer <= 0.15;
  m.mouthCool.visible = isCool && boopTimer <= 0.15;
  m.mouthTalk.visible = isTalk && boopTimer <= 0.15;

  // Subtle animated talking mouth modulation!
  if (isTalk && m.mouthTalk.visible) {
    const speak = 0.55 + Math.abs(Math.sin(elapsed * 13.5)) * 0.72;
    m.mouthTalk.scale.set(0.95 + Math.sin(elapsed * 6) * 0.08, speak, 1);
  }

  // Eye open / joyful squint crescent states
  m.leftEyeOpenGroup.visible = !(isLaugh || isWink);
  m.leftHappyArc.visible = isLaugh || isWink;
  m.rightEyeOpenGroup.visible = !isLaugh;
  m.rightHappyArc.visible = isLaugh;

  // Flush smooth upper eyelid shutter: scales Y cleanly from 0.001 (wide open) -> 1.0 (closed blink)!
  const baseLidOpen = isSleepy ? 0.42 : isCool ? 0.72 : isSurprised ? 1.0 : 1.0;
  const effectiveOpen = THREE.MathUtils.clamp(baseLidOpen * eyeOpen, 0.0, 1.0);
  const lidCloseAmt = Math.max(0.001, 1.0 - effectiveOpen);
  m.leftUpperLid.scale.y = lidCloseAmt;
  m.rightUpperLid.scale.y = lidCloseAmt;

  // Soft warm cheek blush intensity
  const targetBlush =
    isLaugh || isWink ? 0.88 : isTalk ? 0.76 : action === 'dance' ? 0.82 : 0.72;
  m.blushMat.opacity = THREE.MathUtils.damp(m.blushMat.opacity, targetBlush, 8, dt);

  // Expressive animated human eyebrows! (Geometry is already horizontal!)
  let rBrowY = 0.175;
  let lBrowY = 0.175;
  let rBrowZ = 0.14;
  let lBrowZ = -0.14;
  if (isSurprised) {
    rBrowY = 0.212;
    lBrowY = 0.212;
    rBrowZ = 0.22;
    lBrowZ = -0.22;
  } else if (isFocused) {
    rBrowY = 0.155;
    lBrowY = 0.155;
    rBrowZ = -0.16;
    lBrowZ = 0.16;
  } else if (isCool) {
    rBrowY = 0.165;
    lBrowY = 0.194;
    rBrowZ = 0.04;
    lBrowZ = -0.22;
  } else if (isSleepy) {
    rBrowY = 0.162;
    lBrowY = 0.162;
    rBrowZ = 0.2;
    lBrowZ = -0.2;
  } else if (isTalk) {
    const lift = Math.sin(elapsed * 5.2) * 0.012;
    rBrowY = 0.184 + lift;
    lBrowY = 0.184 + lift;
  } else if (isLaugh || isWink) {
    rBrowY = 0.195;
    lBrowY = 0.195;
  }
  m.rightBrow.position.y = THREE.MathUtils.damp(m.rightBrow.position.y, rBrowY, 12, dt);
  m.leftBrow.position.y = THREE.MathUtils.damp(m.leftBrow.position.y, lBrowY, 12, dt);
  m.rightBrow.rotation.z = THREE.MathUtils.damp(m.rightBrow.rotation.z, rBrowZ, 12, dt);
  m.leftBrow.rotation.z = THREE.MathUtils.damp(m.leftBrow.rotation.z, lBrowZ, 12, dt);

  // Smooth human eye gaze tracking locked cleanly inside sclera bounds
  let gazeX = THREE.MathUtils.clamp(pointerX * 0.015, -0.016, 0.016);
  let gazeY = THREE.MathUtils.clamp(pointerY * 0.012, -0.012, 0.014);
  if (action === 'type') {
    const lookUp = Math.sin(elapsed * 1.4) > 0.6;
    gazeY = lookUp ? 0.005 : -0.012;
    gazeX = lookUp ? 0.008 : Math.sin(elapsed * 5.5) * 0.008;
  } else if (action === 'point') {
    gazeX = 0.011 + pointerX * 0.005;
    gazeY = 0.003;
  }
  m.leftPupilGroup.position.x = THREE.MathUtils.damp(m.leftPupilGroup.position.x, gazeX, 14, dt);
  m.leftPupilGroup.position.y = THREE.MathUtils.damp(m.leftPupilGroup.position.y, gazeY, 14, dt);
  m.rightPupilGroup.position.x = THREE.MathUtils.damp(m.rightPupilGroup.position.x, gazeX, 14, dt);
  m.rightPupilGroup.position.y = THREE.MathUtils.damp(m.rightPupilGroup.position.y, gazeY, 14, dt);

  // ── 2. Full-Body Kinematics & 5-Finger Hand Choreography ─────────────────
  const basePelY = 0.58;
  let pelY = basePelY + Math.sin(elapsed * 2.2) * 0.014;
  let pelX = 0;
  let pelRotY = pointerX * 0.14;
  let pelRotZ = 0;
  let torsoRotX = 0;
  let headRotX = -pointerY * 0.12;
  let headRotY = pointerX * 0.25;
  let headRotZ = Math.sin(elapsed * 1.2) * 0.022;

  // Arm joints (right = -X viewer-left; left = +X viewer-right)
  let rShX = 0.04;
  let rShZ = -0.18; // outward away from waist
  let rElX = -0.18;
  let lShX = 0.04;
  let lShZ = 0.18;
  let lElX = -0.18;

  let rWristX = 0;
  let rWristZ = 0;
  let lWristX = 0;
  let lWristZ = 0;

  let rLegX = 0;
  let lLegX = 0;
  let stretchY = 1;

  // Default relaxed curved fingers
  let rFingers: [number, number, number, number, number] = [-0.25, -0.35, -0.38, -0.4, -0.42];
  let lFingers: [number, number, number, number, number] = [-0.25, -0.35, -0.38, -0.4, -0.42];

  // Holographic prop visibility per action
  const showTablet = m.holoEnabled && (action === 'wave' || action === 'point');
  const showKeyboard = m.holoEnabled && action === 'type';
  const showCode = m.holoEnabled && action === 'type';
  const showSparkles =
    action === 'dance' || action === 'jump' || boopTimer > 0;

  m.tabletGroup.visible = showTablet;
  m.keyboardGroup.visible = showKeyboard;
  m.codeHoloGroup.visible = showCode;
  m.sparkleMesh.visible = showSparkles;

  if (action === 'wave') {
    // EXACT IMAGE 1: Right hand waves open with 5 fingers, Left hand holds SELGATEK tablet!
    const w = Math.sin(elapsed * 9.0);
    pelRotZ = -0.025 + Math.sin(elapsed * 2.1) * 0.02;
    headRotZ = -0.06;
    headRotY = pointerX * 0.2;

    // Right arm raised waving joyfully (viewer-left)
    rShX = -2.18;
    rShZ = -0.36 - w * 0.24;
    rElX = -0.32 + w * 0.18;
    rWristX = -0.18;
    rWristZ = w * 0.22;
    rFingers = [0.05, 0.05, 0.04, 0.04, 0.05]; // open 5-finger friendly wave!

    // Left arm cradles glowing SELGATEK tablet (viewer-right)
    lShX = -0.78;
    lShZ = 0.24;
    lElX = -0.68;
    lWristX = -0.15;
    lFingers = [-0.65, -0.72, -0.74, -0.74, -0.72]; // grip tablet edge

    m.tabletGroup.position.set(0.66, 0.96 + Math.sin(elapsed * 2.2) * 0.016, 0.42);
    m.tabletGroup.rotation.set(-0.18, -0.32, -0.1);
  } else if (action === 'type') {
    // EXACT IMAGE 2: Both 5-finger hands typing rhythmically on glowing cyan keyboard + </> code!
    pelY = basePelY + Math.sin(elapsed * 2.5) * 0.01;
    const lookUp = Math.sin(elapsed * 1.4) > 0.6;
    headRotX = lookUp ? -0.04 : 0.16 + Math.sin(elapsed * 5.0) * 0.02;
    headRotY = lookUp ? 0.08 : Math.sin(elapsed * 2.2) * 0.06;
    headRotZ = 0;

    m.keyboardGroup.position.set(0, 0.72 + Math.sin(elapsed * 2.5) * 0.008, 0.6);
    m.keyboardGroup.rotation.set(0.14, 0, 0);

    m.codeHoloGroup.position.set(0.08, 0.92 + Math.sin(elapsed * 3.1) * 0.025, 0.56);
    m.codeHoloGroup.rotation.y = Math.sin(elapsed * 1.2) * 0.08;

    const tL = Math.sin(elapsed * 16.0);
    const tR = Math.sin(elapsed * 16.0 + Math.PI * 0.8);

    // Arms poised cleanly forward over the holographic keyboard
    rShX = -1.04 + tR * 0.04;
    rShZ = 0.14;
    rElX = -0.52;
    rWristX = -1.1; // palm faces down toward keys!

    lShX = -1.04 + tL * 0.04;
    lShZ = -0.14;
    lElX = -0.52;
    lWristX = -1.1;

    // Alternating rhythmic finger typing waves across all 10 articulated fingers!
    rFingers = [
      -0.25,
      -0.28 + Math.sin(elapsed * 18) * 0.22,
      -0.32 + Math.sin(elapsed * 18 + 1.1) * 0.24,
      -0.34 + Math.sin(elapsed * 18 + 2.2) * 0.22,
      -0.3 + Math.sin(elapsed * 18 + 3.1) * 0.18,
    ];
    lFingers = [
      -0.25,
      -0.28 + Math.sin(elapsed * 18 + 1.6) * 0.22,
      -0.32 + Math.sin(elapsed * 18 + 2.7) * 0.24,
      -0.34 + Math.sin(elapsed * 18 + 3.8) * 0.22,
      -0.3 + Math.sin(elapsed * 18 + 4.7) * 0.18,
    ];
  } else if (action === 'point') {
    // EXACT IMAGE 3: Right hand presents tablet, Left arm extends outward pointing index finger!
    headRotY = 0.18 + pointerX * 0.12;
    headRotZ = 0.05;
    pelRotY = 0.08 + pointerX * 0.08;

    // Right hand holds SELGATEK tablet in front of chest (viewer-left)
    rShX = -0.82;
    rShZ = 0.26;
    rElX = -0.85;
    rWristX = -0.1;
    rFingers = [-0.65, -0.72, -0.74, -0.74, -0.72];

    m.tabletGroup.position.set(-0.02, 0.94 + Math.sin(elapsed * 2.2) * 0.015, 0.56);
    m.tabletGroup.rotation.set(-0.12, 0.18, 0.0);

    // Left arm extended proudly outward pointing index finger! (viewer-right)
    lShX = -0.22;
    lShZ = 1.28 + Math.sin(elapsed * 2.6) * 0.04;
    lElX = -0.15;
    lWristZ = 0.1;
    lFingers = [-0.4, 0.06, -1.25, -1.32, -1.32]; // crisp index point, others curled!
  } else if (action === 'dance') {
    const beat = elapsed * 6.8;
    const bounce = Math.abs(Math.sin(beat));
    const sway = Math.sin(beat * 0.5);
    pelY = basePelY - 0.02 + bounce * 0.14;
    pelX = sway * 0.14;
    pelRotY = sway * 0.34;
    pelRotZ = sway * 0.09;
    torsoRotX = Math.sin(beat) * 0.07;
    headRotY = -sway * 0.22;
    headRotZ = -sway * 0.14;
    stretchY = 0.96 + bounce * 0.08;

    rShX = -1.6 + Math.sin(beat) * 0.78;
    rShZ = -0.45 - bounce * 0.18;
    rElX = -0.65 + Math.cos(beat) * 0.3;
    lShX = -1.6 - Math.sin(beat) * 0.78;
    lShZ = 0.45 + bounce * 0.18;
    lElX = -0.65 - Math.cos(beat) * 0.3;

    rLegX = -0.14 - Math.max(0, sway) * 0.24;
    lLegX = -0.14 - Math.max(0, -sway) * 0.24;
    rFingers = [0.05, 0.04, 0.02, 0.02, 0.04];
    lFingers = [0.05, 0.04, 0.02, 0.02, 0.04];
  } else if (action === 'jump') {
    const cycle = (actionTime % 1.35) / 1.35;
    if (cycle < 0.22) {
      const c = cycle / 0.22;
      pelY = basePelY - Math.sin(c * Math.PI) * 0.11;
      stretchY = 1 - Math.sin(c * Math.PI) * 0.11;
      rShX = 0.3 * c;
      lShX = 0.3 * c;
    } else if (cycle < 0.78) {
      const air = (cycle - 0.22) / 0.56;
      const h = Math.sin(air * Math.PI);
      pelY = basePelY + h * 0.72;
      stretchY = 1 + h * 0.09;
      rShX = -2.45;
      rShZ = -0.42;
      lShX = -2.45;
      lShZ = 0.42;
      rLegX = -0.22 * h;
      lLegX = 0.16 * h;
      rFingers = [0.05, 0.05, 0.05, 0.05, 0.05];
      lFingers = [0.05, 0.05, 0.05, 0.05, 0.05];
    } else {
      const land = (cycle - 0.78) / 0.22;
      const dip = Math.sin(land * Math.PI);
      pelY = basePelY - dip * 0.08;
      stretchY = 1 - dip * 0.07;
    }
  } else if (action === 'bow') {
    const b = Math.min(1, Math.sin(Math.min(actionTime, 1.8) * (Math.PI / 1.8)));
    torsoRotX = 0.38 * b;
    headRotX = 0.16 * b;
    rShX = -0.92 * b;
    rShZ = 0.36 * b;
    rElX = -0.95 * b;
    lShX = 0.1 * b;
    lShZ = 0.28 * b;
    pelY = basePelY - 0.02 * b;
  }

  // Boop & belly-spin playful reactions
  if (boopTimer > 0) {
    const bp = Math.sin(boopTimer * Math.PI * 3);
    pelY += Math.max(0, bp) * 0.11;
    headRotZ += Math.sin(boopTimer * 18) * 0.14;
  }
  if (spinTimer > 0) {
    pelRotY += (1 - spinTimer) * Math.PI * 2;
  }

  const k = 12;
  m.pelvis.position.x = THREE.MathUtils.damp(m.pelvis.position.x, pelX, k, dt);
  m.pelvis.position.y = THREE.MathUtils.damp(m.pelvis.position.y, pelY, k, dt);
  m.pelvis.rotation.y = THREE.MathUtils.damp(m.pelvis.rotation.y, pelRotY, k, dt);
  m.pelvis.rotation.z = THREE.MathUtils.damp(m.pelvis.rotation.z, pelRotZ, k, dt);

  const squashXZ = 1 / Math.sqrt(Math.max(0.75, stretchY));
  m.torsoGroup.scale.set(
    THREE.MathUtils.damp(m.torsoGroup.scale.x, squashXZ, k, dt),
    THREE.MathUtils.damp(m.torsoGroup.scale.y, stretchY, k, dt),
    THREE.MathUtils.damp(m.torsoGroup.scale.z, squashXZ, k, dt)
  );
  m.torsoGroup.rotation.x = THREE.MathUtils.damp(m.torsoGroup.rotation.x, torsoRotX, k, dt);

  m.headPivot.rotation.x = THREE.MathUtils.damp(m.headPivot.rotation.x, headRotX, k, dt);
  m.headPivot.rotation.y = THREE.MathUtils.damp(m.headPivot.rotation.y, headRotY, k, dt);
  m.headPivot.rotation.z = THREE.MathUtils.damp(m.headPivot.rotation.z, headRotZ, k, dt);

  m.rightShoulder.rotation.x = THREE.MathUtils.damp(m.rightShoulder.rotation.x, rShX, k, dt);
  m.rightShoulder.rotation.z = THREE.MathUtils.damp(m.rightShoulder.rotation.z, rShZ, k, dt);
  m.rightForearm.rotation.x = THREE.MathUtils.damp(m.rightForearm.rotation.x, rElX, k, dt);
  m.rightHand.wrist.rotation.x = THREE.MathUtils.damp(m.rightHand.wrist.rotation.x, rWristX, k, dt);
  m.rightHand.wrist.rotation.z = THREE.MathUtils.damp(m.rightHand.wrist.rotation.z, rWristZ, k, dt);

  m.leftShoulder.rotation.x = THREE.MathUtils.damp(m.leftShoulder.rotation.x, lShX, k, dt);
  m.leftShoulder.rotation.z = THREE.MathUtils.damp(m.leftShoulder.rotation.z, lShZ, k, dt);
  m.leftForearm.rotation.x = THREE.MathUtils.damp(m.leftForearm.rotation.x, lElX, k, dt);
  m.leftHand.wrist.rotation.x = THREE.MathUtils.damp(m.leftHand.wrist.rotation.x, lWristX, k, dt);
  m.leftHand.wrist.rotation.z = THREE.MathUtils.damp(m.leftHand.wrist.rotation.z, lWristZ, k, dt);

  setHandPose(m.rightHand, rFingers, dt);
  setHandPose(m.leftHand, lFingers, dt);

  m.rightLegPivot.rotation.x = THREE.MathUtils.damp(m.rightLegPivot.rotation.x, rLegX, k, dt);
  m.leftLegPivot.rotation.x = THREE.MathUtils.damp(m.leftLegPivot.rotation.x, lLegX, k, dt);

  const heightAboveGround = Math.max(0, m.pelvis.position.y - basePelY);
  const shScale = THREE.MathUtils.clamp(1 - heightAboveGround * 0.42, 0.55, 1.08);
  m.shadowDisc.scale.set(shScale, shScale, 1);

  const ringPulse =
    action === 'dance' ? 0.65 + Math.abs(Math.sin(elapsed * 6.8)) * 0.7 : 0.36;
  m.materials.stageRingMat.emissiveIntensity = THREE.MathUtils.damp(
    m.materials.stageRingMat.emissiveIntensity,
    ringPulse,
    10,
    dt
  );

  if (showSparkles) {
    const count = m.sparkleMesh.count;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + elapsed * (action === 'dance' ? 1.8 : 0.9);
      const rad = 1.02 + Math.sin(elapsed * 2 + i * 1.3) * 0.25;
      const py = ((elapsed * 0.72 + i * 0.29) % 2.45) + 0.15;
      const sc = Math.sin((py / 2.6) * Math.PI) * (action === 'dance' ? 1.15 : 0.8);
      _dummy.position.set(Math.cos(ang) * rad, py, Math.sin(ang) * rad);
      _dummy.rotation.set(elapsed * 2 + i, elapsed * 1.5, i);
      _dummy.scale.setScalar(Math.max(0.01, sc));
      _dummy.updateMatrix();
      m.sparkleMesh.setMatrixAt(i, _dummy.matrix);
    }
    m.sparkleMesh.instanceMatrix.needsUpdate = true;
  }
}
