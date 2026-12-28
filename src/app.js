import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

// ============================================================================
// 1. Themes Configuration (Matching Reference Video + Curated Extensions)
// ============================================================================
const THEMES = {
  gold: {
    name: '暖金圣诞',
    accentPrimary: '#f5d27a',
    accentSecondary: '#ffaa44',
    accentGlow: 'rgba(245, 210, 122, 0.55)',
    foliage: [0xffd97d, 0xf3a73b, 0xfff4d2, 0x2f6b47],
    baubles: [0xffd46b, 0xff9e3d, 0xfff1c9, 0xd94848],
    crystals: [0xffe7a8, 0xffb85c, 0xffffff],
    ribbon: 0xffe49e,
    starCore: 0xfff7dc,
    starGlow: 0xffc857,
    snowColor: 0xfff6e5,
    bloomStrength: 0.78,
  },
  frost: {
    name: '冰晶粉青',
    accentPrimary: '#a6f9f0',
    accentSecondary: '#ff9ed2',
    accentGlow: 'rgba(130, 245, 232, 0.58)',
    foliage: [0x7ef6e5, 0xffa6d6, 0xf2fbff, 0x56c7d9],
    baubles: [0x6ef2e0, 0xff8ec9, 0xffffff, 0x9be7ff],
    crystals: [0x9cfcf0, 0xffb3dc, 0xffffff],
    ribbon: 0xb8fff6,
    starCore: 0xeaffff,
    starGlow: 0x4df5e2,
    snowColor: 0xeafaff,
    bloomStrength: 0.85,
  },
  aurora: {
    name: '极光幻紫',
    accentPrimary: '#cfa8ff',
    accentSecondary: '#66d9ff',
    accentGlow: 'rgba(184, 140, 255, 0.56)',
    foliage: [0xb88cff, 0x61d4ff, 0xff9de2, 0x4c48a8],
    baubles: [0xcfa6ff, 0x5cd6ff, 0xff85c8, 0xfff0ff],
    crystals: [0xdcc2ff, 0x8be6ff, 0xffffff],
    ribbon: 0x9fe4ff,
    starCore: 0xf7ecff,
    starGlow: 0xb07cff,
    snowColor: 0xeee8ff,
    bloomStrength: 0.82,
  },
  noel: {
    name: '经典红绿',
    accentPrimary: '#ffcf6e',
    accentSecondary: '#ff5268',
    accentGlow: 'rgba(255, 198, 102, 0.52)',
    foliage: [0x26a664, 0x1a7a47, 0xffd166, 0xe84152],
    baubles: [0xff3b54, 0xffcf56, 0x2ee086, 0xffffff],
    crystals: [0xffe08a, 0xff6b7a, 0xffffff],
    ribbon: 0xffd770,
    starCore: 0xfff5d4,
    starGlow: 0xffb833,
    snowColor: 0xffffff,
    bloomStrength: 0.72,
  },
};

const THEME_KEYS = Object.keys(THEMES);

// ============================================================================
// 2. Global Application State
// ============================================================================
const state = {
  mode: 'tree', // 'tree' | 'galaxy' | 'focus'
  modeFactor: 0, // 0 = tree, 1 = galaxy
  targetModeFactor: 0,
  themeKey: 'gold',
  focusedIndex: -1,
  autoRotate: true,
  snowEnabled: true,
  musicEnabled: false,
  cameraEnabled: false,
  cleanMode: false,

  // Scene rotation & inertia
  rotY: 0,
  rotX: 0.06,
  velY: 0.0022,
  velX: 0,
  targetCamZ: 34,
  isDragging: false,
  dragMoved: false,
  lastPointerX: 0,
  lastPointerY: 0,

  // Hand tracking
  handActive: false,
  smoothHandX: null,
  smoothHandY: null,
  prevSmoothHandX: null,
  handTargetVelY: 0,
  handTargetRotX: 0.05,
  lastGesture: 'none',
  gestureCandidate: 'none',
  gestureFrames: 0,
  lastThemeSwitchAt: 0,
  audioPulse: 0,
};

// ============================================================================
// 3. DOM References
// ============================================================================
const dom = {
  container: document.getElementById('canvas-container'),
  title: document.getElementById('hero-title'),
  hintText: document.getElementById('hint-text'),
  toast: document.getElementById('toast'),
  captionBar: document.getElementById('photo-caption-bar'),
  focusedCaption: document.getElementById('focused-caption'),
  cameraPanel: document.getElementById('camera-panel'),
  webcamVideo: document.getElementById('webcam-video'),
  handOverlay: document.getElementById('hand-overlay'),
  gestureBadge: document.getElementById('gesture-badge'),
  guideModal: document.getElementById('guide-modal'),

  importModal: document.getElementById('import-modal'),
  dropOverlay: document.getElementById('drop-overlay'),
  photoThumbGrid: document.getElementById('photo-thumb-grid'),
  photoCountBadge: document.getElementById('photo-count-badge'),
  managerCountText: document.getElementById('manager-count-text'),
  btnOpenManager: document.getElementById('btn-open-manager'),
  btnCloseManager: document.getElementById('btn-close-manager'),
  btnStartViewing: document.getElementById('btn-start-viewing'),
  btnPickFiles: document.getElementById('btn-pick-files'),
  btnPickFolder: document.getElementById('btn-pick-folder'),
  btnClearPhotos: document.getElementById('btn-clear-photos'),

  btnTree: document.getElementById('btn-mode-tree'),
  btnGalaxy: document.getElementById('btn-mode-galaxy'),
  btnFocus: document.getElementById('btn-mode-focus'),
  btnCamera: document.getElementById('btn-camera'),
  btnMusic: document.getElementById('btn-music'),
  btnWish: document.getElementById('btn-wish'),
  btnSnow: document.getElementById('btn-snow'),
  btnUpload: document.getElementById('btn-upload'),
  btnFolder: document.getElementById('btn-folder'),
  uploadInput: document.getElementById('photo-upload-input'),
  folderInput: document.getElementById('folder-upload-input'),
  btnGuide: document.getElementById('btn-guide'),
  btnClean: document.getElementById('btn-clean'),
  btnFullscreen: document.getElementById('btn-fullscreen'),
  btnPrevPhoto: document.getElementById('btn-prev-photo'),
  btnNextPhoto: document.getElementById('btn-next-photo'),
  btnClosePhoto: document.getElementById('btn-close-photo'),
  themeSwatches: document.querySelectorAll('.theme-swatch'),
};

let toastTimer = null;
function showToast(msg) {
  dom.toast.textContent = msg;
  dom.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => dom.toast.classList.remove('show'), 2200);
}

// ============================================================================
// 4. Three.js Renderer, Scene, Camera & UnrealBloom Post-Processing
// ============================================================================
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x020308, 0.0085);

const camera = new THREE.PerspectiveCamera(
  46,
  window.innerWidth / window.innerHeight,
  0.1,
  260
);
camera.position.set(0, 0.8, state.targetCamZ);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
  alpha: false,
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
dom.container.appendChild(renderer.domElement);

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  THEMES.gold.bloomStrength,
  0.52,
  0.62
);
composer.addPass(bloomPass);

// Subtle Lights for 3D metallic ornaments
const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
scene.add(ambientLight);

const keyLight = new THREE.PointLight(0xffd98a, 3.2, 65);
keyLight.position.set(8, 14, 18);
scene.add(keyLight);

const rimLight = new THREE.PointLight(0x88d8ff, 2.2, 65);
rimLight.position.set(-14, -4, -12);
scene.add(rimLight);

// Root group that rotates with hand/mouse/auto-rotation
const worldGroup = new THREE.Group();
scene.add(worldGroup);

// ============================================================================
// 5. Procedural Glow Sprite Texture Helper
// ============================================================================
function createRadialGlowTexture(size = 256, innerColor = 'rgba(255,255,255,1)', midColor = 'rgba(255,220,140,0.45)') {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
  grad.addColorStop(0.0, innerColor);
  grad.addColorStop(0.22, midColor);
  grad.addColorStop(0.55, 'rgba(255,255,255,0.08)');
  grad.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const glowTexture = createRadialGlowTexture(256);

// ============================================================================
// 6. Core Tree Particle Cloud (5,600 Custom GLSL Shimmering Particles)
// ============================================================================
const FOLIAGE_COUNT = 5600;
const foliageGeo = new THREE.BufferGeometry();
const foliageTreePos = new Float32Array(FOLIAGE_COUNT * 3);
const foliageGalaxyPos = new Float32Array(FOLIAGE_COUNT * 3);
const foliageCurrentColor = new Float32Array(FOLIAGE_COUNT * 3);
const foliageTargetColor = new Float32Array(FOLIAGE_COUNT * 3);
const foliageColorRole = new Uint8Array(FOLIAGE_COUNT);
const foliageSize = new Float32Array(FOLIAGE_COUNT);
const foliagePhase = new Float32Array(FOLIAGE_COUNT);

const TREE_HEIGHT = 20.6;
const TREE_BASE_Y = -10.3;
const TREE_BASE_RADIUS = 7.4;

function generateTreePoint(t, radialBias = 1.0) {
  // Multi-tiered Christmas pine silhouette with lush natural branches
  const y = TREE_BASE_Y + t * TREE_HEIGHT;
  const tierWave = 0.84 + 0.2 * Math.sin(t * Math.PI * 10.5);
  const maxR = TREE_BASE_RADIUS * Math.pow(1 - t, 0.86) * tierWave;
  const r = maxR * Math.pow(Math.random(), radialBias);
  const angle = Math.random() * Math.PI * 2;
  return [Math.cos(angle) * r, y, Math.sin(angle) * r];
}

function generateGalaxyPoint(minR = 6.5, maxR = 25.0) {
  // Swirled 3D nebula cloud with gentle spiral arms
  const u = Math.random();
  const v = Math.random();
  const theta = u * Math.PI * 2;
  const phi = Math.acos(2 * v - 1);
  const radius = minR + Math.pow(Math.random(), 0.72) * (maxR - minR);
  const armTwist = radius * 0.16;
  const x = radius * Math.sin(phi) * Math.cos(theta + armTwist);
  const y = radius * Math.cos(phi) * 0.78;
  const z = radius * Math.sin(phi) * Math.sin(theta + armTwist);
  return [x, y, z];
}

const tmpColor = new THREE.Color();
const initialPalette = THEMES.gold.foliage;

for (let i = 0; i < FOLIAGE_COUNT; i++) {
  const i3 = i * 3;
  // Bias slightly toward lower/middle fuller branches
  const t = 1 - Math.pow(Math.random(), 0.76);
  const [tx, ty, tz] = generateTreePoint(t, i % 3 === 0 ? 0.25 : 0.65);
  foliageTreePos[i3] = tx;
  foliageTreePos[i3 + 1] = ty;
  foliageTreePos[i3 + 2] = tz;

  const [gx, gy, gz] = generateGalaxyPoint(4.0, 24.5);
  foliageGalaxyPos[i3] = gx;
  foliageGalaxyPos[i3 + 1] = gy;
  foliageGalaxyPos[i3 + 2] = gz;

  const role = Math.random() < 0.42 ? 0 : Math.random() < 0.74 ? 1 : Math.random() < 0.92 ? 2 : 3;
  foliageColorRole[i] = role;
  tmpColor.setHex(initialPalette[role]);
  foliageCurrentColor[i3] = tmpColor.r;
  foliageCurrentColor[i3 + 1] = tmpColor.g;
  foliageCurrentColor[i3 + 2] = tmpColor.b;
  foliageTargetColor[i3] = tmpColor.r;
  foliageTargetColor[i3 + 1] = tmpColor.g;
  foliageTargetColor[i3 + 2] = tmpColor.b;

  foliageSize[i] = 0.75 + Math.pow(Math.random(), 2.2) * 2.6;
  foliagePhase[i] = Math.random() * Math.PI * 2;
}

foliageGeo.setAttribute('position', new THREE.BufferAttribute(foliageTreePos, 3));
foliageGeo.setAttribute('aGalaxyPos', new THREE.BufferAttribute(foliageGalaxyPos, 3));
foliageGeo.setAttribute('color', new THREE.BufferAttribute(foliageCurrentColor, 3));
foliageGeo.setAttribute('aSize', new THREE.BufferAttribute(foliageSize, 1));
foliageGeo.setAttribute('aPhase', new THREE.BufferAttribute(foliagePhase, 1));

const foliageMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uMorph: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uPulse: { value: 0 },
  },
  vertexShader: `
    attribute vec3 aGalaxyPos;
    attribute float aSize;
    attribute float aPhase;
    varying vec3 vColor;
    varying float vTwinkle;
    uniform float uTime;
    uniform float uMorph;
    uniform float uPixelRatio;
    uniform float uPulse;

    void main() {
      vColor = color;
      // Smooth cubic ease with subtle swirl during morph
      float m = smoothstep(0.0, 1.0, uMorph);
      vec3 pos = mix(position, aGalaxyPos, m);

      // Gentle orbital swirl while transitioning
      float swirlAngle = sin(m * 3.14159) * 1.15;
      float cs = cos(swirlAngle);
      float sn = sin(swirlAngle);
      pos.xz = mat2(cs, -sn, sn, cs) * pos.xz;

      // Subtle living breath
      float breath = sin(uTime * 1.6 + aPhase) * (0.06 + 0.16 * m);
      pos.y += breath;

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mvPosition;

      float twinkle = 0.65 + 0.35 * sin(uTime * 3.2 + aPhase * 2.7);
      vTwinkle = twinkle + uPulse * 0.25;

      float sizeAtten = (195.0 / max(-mvPosition.z, 1.0));
      gl_PointSize = clamp(aSize * sizeAtten * uPixelRatio * (0.85 + 0.32 * twinkle + uPulse * 0.18), 1.5, 42.0);
    }
  `,
  fragmentShader: `
    varying vec3 vColor;
    varying float vTwinkle;

    void main() {
      float d = length(gl_PointCoord - vec2(0.5));
      if (d > 0.5) discard;
      float core = smoothstep(0.5, 0.04, d);
      float hot = smoothstep(0.24, 0.0, d);
      vec3 col = vColor * (0.75 + 0.65 * vTwinkle) + vec3(0.45) * hot;
      float alpha = pow(core, 1.85) * (0.55 + 0.45 * vTwinkle);
      gl_FragColor = vec4(col, alpha);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  vertexColors: true,
});

const foliagePoints = new THREE.Points(foliageGeo, foliageMat);
worldGroup.add(foliagePoints);

// ============================================================================
// 7. Spiral Fairy-Light Ribbon Garland (1,200 Glowing Light Dots)
// ============================================================================
const RIBBON_COUNT = 1200;
const ribbonGeo = new THREE.BufferGeometry();
const ribbonTreePos = new Float32Array(RIBBON_COUNT * 3);
const ribbonGalaxyPos = new Float32Array(RIBBON_COUNT * 3);
const ribbonPhase = new Float32Array(RIBBON_COUNT);

for (let i = 0; i < RIBBON_COUNT; i++) {
  const i3 = i * 3;
  const t = i / RIBBON_COUNT;
  const strand = i % 2 === 0 ? 0 : Math.PI;
  const angle = t * Math.PI * 13.0 + strand;
  const r = (TREE_BASE_RADIUS * 1.03) * Math.pow(1 - t, 0.88) + 0.15;
  const y = TREE_BASE_Y + t * (TREE_HEIGHT - 0.3);

  ribbonTreePos[i3] = Math.cos(angle) * r;
  ribbonTreePos[i3 + 1] = y;
  ribbonTreePos[i3 + 2] = Math.sin(angle) * r;

  // Flowing cosmic ring in galaxy mode
  const gAngle = t * Math.PI * 6.0 + strand;
  const gR = 9.0 + Math.sin(t * Math.PI * 3.0) * 6.5 + (Math.random() - 0.5) * 3.2;
  ribbonGalaxyPos[i3] = Math.cos(gAngle) * gR;
  ribbonGalaxyPos[i3 + 1] = (t - 0.5) * 14.0 + (Math.random() - 0.5) * 2.5;
  ribbonGalaxyPos[i3 + 2] = Math.sin(gAngle) * gR;

  ribbonPhase[i] = t * 18.0;
}

ribbonGeo.setAttribute('position', new THREE.BufferAttribute(ribbonTreePos, 3));
ribbonGeo.setAttribute('aGalaxyPos', new THREE.BufferAttribute(ribbonGalaxyPos, 3));
ribbonGeo.setAttribute('aPhase', new THREE.BufferAttribute(ribbonPhase, 1));

const ribbonMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uMorph: { value: 0 },
    uColor: { value: new THREE.Color(THEMES.gold.ribbon) },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  },
  vertexShader: `
    attribute vec3 aGalaxyPos;
    attribute float aPhase;
    varying float vSpark;
    uniform float uTime;
    uniform float uMorph;
    uniform float uPixelRatio;

    void main() {
      float m = smoothstep(0.0, 1.0, uMorph);
      vec3 pos = mix(position, aGalaxyPos, m);
      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mvPosition;
      vSpark = 0.55 + 0.45 * sin(uTime * 4.0 - aPhase);
      gl_PointSize = clamp((230.0 / max(-mvPosition.z, 1.0)) * uPixelRatio * (0.7 + 0.5 * vSpark), 2.0, 26.0);
    }
  `,
  fragmentShader: `
    varying float vSpark;
    uniform vec3 uColor;
    void main() {
      float d = length(gl_PointCoord - vec2(0.5));
      if (d > 0.5) discard;
      float alpha = pow(smoothstep(0.5, 0.0, d), 2.0) * (0.45 + 0.55 * vSpark);
      gl_FragColor = vec4(uColor * (0.9 + 0.6 * vSpark), alpha);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});

const ribbonPoints = new THREE.Points(ribbonGeo, ribbonMat);
worldGroup.add(ribbonPoints);

// ============================================================================
// 8. 3D Instanced Ornaments (520 Glowing Baubles + 360 Shimmering Crystals)
// ============================================================================
const BAUBLE_COUNT = 520;
const CRYSTAL_COUNT = 360;

const baubleGeo = new THREE.SphereGeometry(0.19, 14, 14);
const baubleMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 0.22,
  metalness: 0.72,
  emissive: 0x332211,
  emissiveIntensity: 0.55,
});
const baubleMesh = new THREE.InstancedMesh(baubleGeo, baubleMat, BAUBLE_COUNT);
worldGroup.add(baubleMesh);

const crystalGeo = new THREE.OctahedronGeometry(0.22, 0);
const crystalMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 0.15,
  metalness: 0.85,
  emissive: 0x222233,
  emissiveIntensity: 0.68,
});
const crystalMesh = new THREE.InstancedMesh(crystalGeo, crystalMat, CRYSTAL_COUNT);
worldGroup.add(crystalMesh);

const baubleData = [];
const crystalData = [];
const dummyObj = new THREE.Object3D();

function initOrnaments(count, targetArray, mesh, paletteHex, minScale, maxScale) {
  for (let i = 0; i < count; i++) {
    const t = 0.04 + Math.random() * 0.91;
    const [tx, ty, tz] = generateTreePoint(t, 0.16); // near outer shell
    const [gx, gy, gz] = generateGalaxyPoint(5.5, 22.5);
    const role = i % paletteHex.length;
    const scale = minScale + Math.random() * (maxScale - minScale);
    const spin = (Math.random() - 0.5) * 1.6;
    const phase = Math.random() * Math.PI * 2;
    const curCol = new THREE.Color(paletteHex[role]);
    const tgtCol = curCol.clone();

    targetArray.push({
      treePos: new THREE.Vector3(tx, ty, tz),
      galaxyPos: new THREE.Vector3(gx, gy, gz),
      scale,
      spin,
      phase,
      role,
      curCol,
      tgtCol,
    });

    dummyObj.position.set(tx, ty, tz);
    dummyObj.scale.setScalar(scale);
    dummyObj.updateMatrix();
    mesh.setMatrixAt(i, dummyObj.matrix);
    mesh.setColorAt(i, curCol);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}

initOrnaments(BAUBLE_COUNT, baubleData, baubleMesh, THEMES.gold.baubles, 0.65, 1.55);
initOrnaments(CRYSTAL_COUNT, crystalData, crystalMesh, THEMES.gold.crystals, 0.55, 1.45);

// ============================================================================
// 9. Radiant Tree-Top 3D Star + Halo (Becomes Galaxy Core When Exploded!)
// ============================================================================
function createStarGeometry(outerR = 1.05, innerR = 0.44, depth = 0.34) {
  const shape = new THREE.Shape();
  const points = 5;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.1,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

const starGroup = new THREE.Group();
const starMeshMat = new THREE.MeshBasicMaterial({ color: THEMES.gold.starCore });
const starMesh = new THREE.Mesh(createStarGeometry(), starMeshMat);
starGroup.add(starMesh);

const starHaloMat = new THREE.SpriteMaterial({
  map: glowTexture,
  color: THEMES.gold.starGlow,
  transparent: true,
  opacity: 0.92,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const starHalo = new THREE.Sprite(starHaloMat);
starHalo.scale.set(6.8, 6.8, 1);
starGroup.add(starHalo);

const starOuterHaloMat = new THREE.SpriteMaterial({
  map: glowTexture,
  color: THEMES.gold.starGlow,
  transparent: true,
  opacity: 0.36,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const starOuterHalo = new THREE.Sprite(starOuterHaloMat);
starOuterHalo.scale.set(13.5, 13.5, 1);
starGroup.add(starOuterHalo);

const starTreePos = new THREE.Vector3(0, TREE_BASE_Y + TREE_HEIGHT + 0.72, 0);
const starGalaxyPos = new THREE.Vector3(0, 0.35, 0);
starGroup.position.copy(starTreePos);
worldGroup.add(starGroup);

// ============================================================================
// 10. Background Drifting 3D Snowfall & Starfield (1,600 Particles)
// ============================================================================
const SNOW_COUNT = 1600;
const snowGeo = new THREE.BufferGeometry();
const snowPositions = new Float32Array(SNOW_COUNT * 3);
const snowSpeeds = new Float32Array(SNOW_COUNT);
const snowDrifts = new Float32Array(SNOW_COUNT);

for (let i = 0; i < SNOW_COUNT; i++) {
  const i3 = i * 3;
  snowPositions[i3] = (Math.random() - 0.5) * 95;
  snowPositions[i3 + 1] = (Math.random() - 0.5) * 65;
  snowPositions[i3 + 2] = (Math.random() - 0.5) * 75 - 8;
  snowSpeeds[i] = 0.014 + Math.random() * 0.036;
  snowDrifts[i] = Math.random() * Math.PI * 2;
}
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));

const snowMat = new THREE.PointsMaterial({
  size: 0.42,
  map: glowTexture,
  color: THEMES.gold.snowColor,
  transparent: true,
  opacity: 0.72,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const snowPoints = new THREE.Points(snowGeo, snowMat);
scene.add(snowPoints);

// ============================================================================
// 11. Wishing Shooting Star (Extended Feature)
// ============================================================================
const shootingStars = [];

function spawnShootingStar() {
  const startX = -26 + Math.random() * 14;
  const startY = 12 + Math.random() * 10;
  const startZ = -18 + Math.random() * 12;

  const trailLen = 28;
  const positions = new Float32Array(trailLen * 3);
  for (let i = 0; i < trailLen; i++) {
    positions[i * 3] = startX;
    positions[i * 3 + 1] = startY;
    positions[i * 3 + 2] = startZ;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const theme = THEMES[state.themeKey];
  const mat = new THREE.LineBasicMaterial({
    color: theme.starGlow,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
  });
  const line = new THREE.Line(geo, mat);

  const head = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xffffff,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  head.scale.set(2.4, 2.4, 1);
  head.position.set(startX, startY, startZ);

  scene.add(line);
  scene.add(head);

  shootingStars.push({
    line,
    head,
    pos: new THREE.Vector3(startX, startY, startZ),
    vel: new THREE.Vector3(0.68 + Math.random() * 0.28, -0.26 - Math.random() * 0.14, 0.12),
    history: Array.from({ length: trailLen }, () => new THREE.Vector3(startX, startY, startZ)),
    life: 1.0,
  });
}

// ============================================================================
// 12. Polaroid Photo Cards (24 Photos from E:\恋爱\旅游 + Upload Support)
// ============================================================================
const photoGroup = new THREE.Group();
worldGroup.add(photoGroup);

let photoCards = []; // { mesh, treePos, treeQuat, galaxyPos, galaxyQuat, caption, bobPhase, focusFactor }

function createPolaroidBackTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#dad6cc';
  ctx.fillRect(0, 0, 256, 320);
  ctx.strokeStyle = '#b9ad94';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 228, 292);
  ctx.fillStyle = '#8b7a5a';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦ Merry Christmas ✦', 128, 165);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const polaroidBackTex = createPolaroidBackTexture();
const polaroidBackMat = new THREE.MeshBasicMaterial({ map: polaroidBackTex });
const polaroidSideMat = new THREE.MeshBasicMaterial({ color: 0xc9c4b8 });

function buildPolaroidTexture(img, caption) {
  const W = 512;
  const H = 620;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Ivory-white Polaroid paper (calibrated below bloom threshold so photos stay crisp)
  ctx.fillStyle = '#c8c5be';
  ctx.fillRect(0, 0, W, H);

  // Subtle paper border highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, W - 4, H - 4);

  // Inner photo viewport with cover center-crop
  const padX = 28;
  const padTop = 30;
  const frameW = W - padX * 2;
  const frameH = 474;

  ctx.save();
  ctx.beginPath();
  ctx.rect(padX, padTop, frameW, frameH);
  ctx.clip();

  const imgW = img.naturalWidth || img.width || 1;
  const imgH = img.naturalHeight || img.height || 1;
  const imgRatio = imgW / imgH;
  const frameRatio = frameW / frameH;

  let drawW, drawH, drawX, drawY;
  if (imgRatio > frameRatio) {
    drawH = frameH;
    drawW = frameH * imgRatio;
    drawX = padX - (drawW - frameW) / 2;
    drawY = padTop;
  } else {
    drawW = frameW;
    drawH = frameW / imgRatio;
    drawX = padX;
    drawY = padTop - (drawH - frameH) / 2;
  }

  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();

  // Subtle inner frame edge
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(padX, padTop, frameW, frameH);

  // Bottom handwritten-style caption
  ctx.fillStyle = '#403b34';
  ctx.font = '500 28px "PingFang SC", "Microsoft YaHei", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = caption ? `✦ ${caption} ✦` : '✦ Merry Christmas ✦';
  ctx.fillText(label, W / 2, padTop + frameH + (H - padTop - frameH) / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.needsUpdate = true;
  return tex;
}

function clearPhotoCards() {
  for (const card of photoCards) {
    photoGroup.remove(card.mesh);
    card.mesh.geometry.dispose();
    if (Array.isArray(card.mesh.material)) {
      card.mesh.material.forEach((m) => {
        if (m !== polaroidBackMat && m !== polaroidSideMat) {
          if (m.map) m.map.dispose();
          m.dispose();
        }
      });
    }
  }
  photoCards = [];
  state.focusedIndex = -1;
  dom.captionBar.classList.remove('visible');
}

function addPolaroidCardFromImage(img, caption, idx, total) {
  const frontTex = buildPolaroidTexture(img, caption);
  const frontMat = new THREE.MeshBasicMaterial({
    map: frontTex,
    color: 0xd8d8d8,
    toneMapped: true,
  });

  // BoxGeometry: +Z (index 4) is front face, -Z (index 5) is back face
  const geo = new THREE.BoxGeometry(2.65, 3.2, 0.055);
  const materials = [
    polaroidSideMat,
    polaroidSideMat,
    polaroidSideMat,
    polaroidSideMat,
    frontMat,
    polaroidBackMat,
  ];
  const mesh = new THREE.Mesh(geo, materials);
  mesh.userData.cardIndex = idx;

  // Tree layout: golden-angle spiral along the tree surface
  const t = 0.1 + (idx / Math.max(total - 1, 1)) * 0.76;
  const angle = idx * 2.3999632; // golden angle
  const r = TREE_BASE_RADIUS * Math.pow(1 - t, 0.86) * 0.98 + 0.55;
  const ty = TREE_BASE_Y + t * TREE_HEIGHT;
  const treePos = new THREE.Vector3(Math.cos(angle) * r, ty, Math.sin(angle) * r);

  const lookDummy = new THREE.Object3D();
  lookDummy.position.copy(treePos);
  lookDummy.lookAt(treePos.x * 2, ty + 1.2, treePos.z * 2);
  lookDummy.rotateZ((Math.random() - 0.5) * 0.22);
  const treeQuat = lookDummy.quaternion.clone();

  // Galaxy layout: Fibonacci sphere orbiting around the glowing star core
  const phi = Math.acos(1 - (2 * (idx + 0.5)) / Math.max(total, 1));
  const theta = Math.PI * (1 + Math.sqrt(5)) * idx;
  const gRadius = 9.5 + (idx % 3) * 2.8;
  const galaxyPos = new THREE.Vector3(
    gRadius * Math.sin(phi) * Math.cos(theta),
    gRadius * Math.cos(phi) * 0.76,
    gRadius * Math.sin(phi) * Math.sin(theta)
  );

  lookDummy.position.copy(galaxyPos);
  lookDummy.lookAt(galaxyPos.x * 2, galaxyPos.y * 1.2, galaxyPos.z * 2);
  lookDummy.rotateZ((Math.random() - 0.5) * 0.34);
  const galaxyQuat = lookDummy.quaternion.clone();

  mesh.position.copy(treePos);
  mesh.quaternion.copy(treeQuat);
  mesh.scale.setScalar(0.36);

  photoGroup.add(mesh);
  photoCards.push({
    mesh,
    treePos,
    treeQuat,
    galaxyPos,
    galaxyQuat,
    caption: caption || '旅游回忆',
    bobPhase: Math.random() * Math.PI * 2,
    focusFactor: 0,
  });
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

const importedPhotos = []; // { id, url, img, caption }
let nextImportId = 1;
let isInitialStartupImport = true;

function rebuildPolaroidCards() {
  clearPhotoCards();
  const total = importedPhotos.length;
  importedPhotos.forEach((entry, idx) => {
    addPolaroidCardFromImage(entry.img, entry.caption, idx, total);
  });
  updatePhotoManagerUI();
}

function updatePhotoManagerUI() {
  const count = importedPhotos.length;
  dom.photoCountBadge.textContent = String(count);
  dom.managerCountText.textContent = `已导入 ${count} 张照片（建议 10～36 张效果最佳）`;

  dom.photoThumbGrid.innerHTML = '';
  if (count === 0) {
    const empty = document.createElement('div');
    empty.className = 'photo-thumb-empty';
    empty.textContent = '点击此处或上方按钮打开文件选择器，也可直接拖入图片 ✨';
    empty.addEventListener('click', () => dom.uploadInput.click());
    dom.photoThumbGrid.appendChild(empty);
    return;
  }

  importedPhotos.forEach((entry) => {
    const item = document.createElement('div');
    item.className = 'thumb-item';

    const imgEl = document.createElement('img');
    imgEl.src = entry.url;
    imgEl.alt = entry.caption;

    const delBtn = document.createElement('button');
    delBtn.className = 'thumb-del-btn';
    delBtn.title = '移除此照片';
    delBtn.textContent = '✕';
    delBtn.addEventListener('click', () => {
      const idx = importedPhotos.findIndex((p) => p.id === entry.id);
      if (idx !== -1) {
        URL.revokeObjectURL(importedPhotos[idx].url);
        importedPhotos.splice(idx, 1);
        rebuildPolaroidCards();
        showToast('已移除照片');
      }
    });

    const input = document.createElement('input');
    input.className = 'thumb-caption-input';
    input.value = entry.caption;
    input.placeholder = '输入拍立得文字';
    input.addEventListener('change', () => {
      entry.caption = input.value.trim() || 'Merry Christmas';
      rebuildPolaroidCards();
    });

    item.appendChild(imgEl);
    item.appendChild(delBtn);
    item.appendChild(input);
    dom.photoThumbGrid.appendChild(item);
  });
}

async function importImageFiles(fileList) {
  const files = Array.from(fileList || []).filter((f) =>
    f.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name)
  );
  if (files.length === 0) {
    showToast('未检测到可用的图片文件');
    return;
  }

  // Cap single batch to 48 to keep WebGL silky smooth
  const limited = files.slice(0, 48);
  let added = 0;

  for (const file of limited) {
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImage(url);
      // Prefer parent folder name if imported via folder picker, else clean filename
      let caption = file.name.replace(/\.[^.]+$/, '');
      if (file.webkitRelativePath) {
        const parts = file.webkitRelativePath.split('/');
        if (parts.length >= 2) caption = parts[parts.length - 2];
      }
      importedPhotos.push({ id: nextImportId++, url, img, caption });
      added++;
    } catch (_) {
      URL.revokeObjectURL(url);
    }
  }

  if (added > 0) {
    rebuildPolaroidCards();
    showToast(`已成功导入 ${added} 张照片（当前共 ${importedPhotos.length} 张）！`);
    // Auto-close the startup modal on first import so the user immediately sees their photos on the 3D tree
    if (isInitialStartupImport) {
      isInitialStartupImport = false;
      setTimeout(() => dom.importModal.classList.remove('visible'), 450);
    }
  }
}

// ============================================================================
// 13. Theme Switching & Smooth Color Morphing
// ============================================================================
function applyTheme(key, notify = false) {
  const theme = THEMES[key];
  if (!theme) return;
  state.themeKey = key;

  document.documentElement.style.setProperty('--accent-primary', theme.accentPrimary);
  document.documentElement.style.setProperty('--accent-secondary', theme.accentSecondary);
  document.documentElement.style.setProperty('--accent-glow', theme.accentGlow);

  dom.themeSwatches.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.theme === key);
  });

  // Update foliage target colors
  for (let i = 0; i < FOLIAGE_COUNT; i++) {
    const i3 = i * 3;
    tmpColor.setHex(theme.foliage[foliageColorRole[i] % theme.foliage.length]);
    foliageTargetColor[i3] = tmpColor.r;
    foliageTargetColor[i3 + 1] = tmpColor.g;
    foliageTargetColor[i3 + 2] = tmpColor.b;
  }

  // Update ornament target colors
  for (const item of baubleData) {
    item.tgtCol.setHex(theme.baubles[item.role % theme.baubles.length]);
  }
  for (const item of crystalData) {
    item.tgtCol.setHex(theme.crystals[item.role % theme.crystals.length]);
  }

  if (notify) {
    showToast(`已切换主题：${theme.name}`);
  }
}

function cycleTheme() {
  const nextIdx = (THEME_KEYS.indexOf(state.themeKey) + 1) % THEME_KEYS.length;
  applyTheme(THEME_KEYS[nextIdx], true);
}

// ============================================================================
// 14. Mode Transitions (Tree / Galaxy / Focus Photo)
// ============================================================================
function setMode(newMode, photoIdx = -1) {
  state.mode = newMode;

  if (newMode === 'tree') {
    state.targetModeFactor = 0;
    state.focusedIndex = -1;
    dom.captionBar.classList.remove('visible');
    dom.hintText.textContent = '🎄 圣诞树聚拢态 · 张开手掌绽放星云 · 拖拽旋转视角';
  } else if (newMode === 'galaxy') {
    state.targetModeFactor = 1;
    state.focusedIndex = -1;
    dom.captionBar.classList.remove('visible');
    dom.hintText.textContent = '🌌 3D 星云散开态 · 挥手旋转 · 捏合或点击照片放大欣赏';
  } else if (newMode === 'focus') {
    state.targetModeFactor = 1;
    if (photoCards.length === 0) return;
    if (photoIdx >= 0 && photoIdx < photoCards.length) {
      state.focusedIndex = photoIdx;
    } else {
      state.focusedIndex = findNearestFrontPhotoIndex();
    }
    const card = photoCards[state.focusedIndex];
    dom.focusedCaption.textContent = `${card.caption} (${state.focusedIndex + 1} / ${photoCards.length})`;
    dom.captionBar.classList.add('visible');
    dom.hintText.textContent = `🖼️ 正在欣赏回忆：${card.caption} · 松开捏合或点击空白处放回`;
  }

  dom.btnTree.classList.toggle('active', newMode === 'tree');
  dom.btnGalaxy.classList.toggle('active', newMode === 'galaxy');
  dom.btnFocus.classList.toggle('active', newMode === 'focus');
}

function findNearestFrontPhotoIndex() {
  if (photoCards.length === 0) return -1;
  let bestIdx = 0;
  let bestScore = -Infinity;
  const worldPos = new THREE.Vector3();
  const camDir = new THREE.Vector3();
  camera.getWorldDirection(camDir);

  for (let i = 0; i < photoCards.length; i++) {
    photoCards[i].mesh.getWorldPosition(worldPos);
    const toCard = worldPos.clone().sub(camera.position);
    const dist = toCard.length();
    const alignment = toCard.normalize().dot(camDir);
    // Prefer cards closest to the center of the view and nearer to the camera
    const score = alignment * 2.5 - dist * 0.04;
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }
  return bestIdx;
}

// ============================================================================
// 15. Built-in Polyphonic Christmas Music Box (Web Audio API)
// ============================================================================
class ChristmasMusicBox {
  constructor() {
    this.ctx = null;
    this.timer = null;
    this.isPlaying = false;
    this.step = 0;
    // "We Wish You a Merry Christmas" + gentle arpeggio chords [MIDI note, beats]
    this.melody = [
      [62, 1], [67, 1], [67, 0.5], [69, 0.5], [67, 0.5], [66, 0.5],
      [64, 1], [64, 1], [64, 1],
      [69, 1], [69, 0.5], [71, 0.5], [69, 0.5], [67, 0.5],
      [66, 1], [62, 1], [62, 1],
      [71, 1], [71, 0.5], [72, 0.5], [71, 0.5], [69, 0.5],
      [67, 1], [64, 1], [62, 0.5], [62, 0.5],
      [64, 1], [69, 1], [66, 1],
      [67, 2.5], [0, 0.5],
      // "Silent Night" sweet phrase
      [67, 1.5], [69, 0.5], [67, 1], [64, 2.5], [0, 0.5],
      [67, 1.5], [69, 0.5], [67, 1], [64, 2.5], [0, 0.5],
      [74, 2], [74, 1], [71, 2.5], [0, 0.5],
      [72, 2], [72, 1], [67, 2.5], [0, 0.5],
    ];
  }

  midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  playBell(freq, duration = 1.6, gainLevel = 0.08) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.value = 0.22;

    osc1.connect(gain);
    osc2.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  scheduleNext() {
    if (!this.isPlaying) return;
    const [note, beats] = this.melody[this.step % this.melody.length];
    this.step++;

    if (note > 0) {
      const freq = this.midiToFreq(note);
      this.playBell(freq, 1.9, 0.085);
      // Warm octave-down accompaniment on accented notes
      if (beats >= 1) {
        this.playBell(this.midiToFreq(note - 12), 2.2, 0.035);
      }
      state.audioPulse = 1.0;
    }

    const ms = beats * 430;
    this.timer = setTimeout(() => this.scheduleNext(), ms);
  }

  toggle() {
    if (this.isPlaying) {
      this.isPlaying = false;
      clearTimeout(this.timer);
      return false;
    }
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.isPlaying = true;
    this.scheduleNext();
    return true;
  }
}

const musicBox = new ChristmasMusicBox();

// ============================================================================
// 16. MediaPipe Hands Webcam Gesture Engine (Fist / Open / Pinch / Peace)
// ============================================================================
let mpHands = null;
let webcamStream = null;
let handLoopId = null;
let mpScriptLoaded = false;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.crossOrigin = 'anonymous';
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function classifyHandGesture(lm) {
  const wrist = lm[0];
  const palmSize = Math.max(dist2D(wrist, lm[9]), 0.001);

  const isExtended = (tipIdx, pipIdx) =>
    dist2D(wrist, lm[tipIdx]) > dist2D(wrist, lm[pipIdx]) * 1.08;

  const indexUp = isExtended(8, 6);
  const middleUp = isExtended(12, 10);
  const ringUp = isExtended(16, 14);
  const pinkyUp = isExtended(20, 18);
  const extendedCount = [indexUp, middleUp, ringUp, pinkyUp].filter(Boolean).length;

  // Pinch: thumb tip (4) close to index tip (8)
  const pinchDist = dist2D(lm[4], lm[8]) / palmSize;
  const indexAwayFromPalm = dist2D(lm[0], lm[8]) / palmSize > 0.82;
  if (pinchDist < 0.42 && (middleUp || ringUp || pinkyUp || indexAwayFromPalm)) {
    return 'pinch';
  }

  // Fist: all four fingers curled
  if (extendedCount === 0) {
    return 'fist';
  }

  // Peace / Victory sign: index + middle up, ring + pinky down
  if (indexUp && middleUp && !ringUp && !pinkyUp) {
    return 'peace';
  }

  // Open Palm: 3+ fingers extended
  if (extendedCount >= 3) {
    return 'open';
  }

  return 'none';
}

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

function drawHandLandmarks(landmarks) {
  const ctx = dom.handOverlay.getContext('2d');
  const w = dom.handOverlay.width;
  const h = dom.handOverlay.height;
  ctx.clearRect(0, 0, w, h);
  if (!landmarks) return;

  const accent = THEMES[state.themeKey].accentPrimary;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const [a, b] of HAND_CONNECTIONS) {
    ctx.moveTo(landmarks[a].x * w, landmarks[a].y * h);
    ctx.lineTo(landmarks[b].x * w, landmarks[b].y * h);
  }
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  for (const pt of landmarks) {
    ctx.beginPath();
    ctx.arc(pt.x * w, pt.y * h, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function handleHandResults(results) {
  const lm = results.multiHandLandmarks && results.multiHandLandmarks[0];
  drawHandLandmarks(lm);

  if (!lm) {
    state.handActive = false;
    state.smoothHandX = null;
    state.smoothHandY = null;
    state.prevSmoothHandX = null;
    state.handTargetVelY = 0;
    state.handTargetRotX = 0.05;
    dom.gestureBadge.textContent = '未检测到手';
    return;
  }

  state.handActive = true;
  const gesture = classifyHandGesture(lm);

  // Debounce gesture across 3 consecutive frames
  if (gesture === state.gestureCandidate) {
    state.gestureFrames++;
  } else {
    state.gestureCandidate = gesture;
    state.gestureFrames = 1;
  }

  // Low-pass EMA filter on palm center to eliminate landmark micro-jitter
  const rawX = lm[9].x;
  const rawY = lm[9].y;
  if (state.smoothHandX === null) {
    state.smoothHandX = rawX;
    state.smoothHandY = rawY;
    state.prevSmoothHandX = rawX;
  } else {
    state.prevSmoothHandX = state.smoothHandX;
    state.smoothHandX = THREE.MathUtils.lerp(state.smoothHandX, rawX, 0.28);
    state.smoothHandY = THREE.MathUtils.lerp(state.smoothHandY, rawY, 0.2);
  }

  // Follow exact hand movement direction (only during Open Palm) with deadzone & speed cap
  if (gesture === 'open' && state.mode !== 'focus') {
    // Video is mirrored: moving hand right decreases rawX -> moveX > 0 -> front of galaxy rotates right
    const moveX = -(state.smoothHandX - state.prevSmoothHandX);
    const moveDeadzone = 0.004;
    if (Math.abs(moveX) > moveDeadzone) {
      const effective = Math.sign(moveX) * (Math.abs(moveX) - moveDeadzone);
      state.handTargetVelY = THREE.MathUtils.clamp(effective * 1.45, -0.0315, 0.0315);
    } else {
      // Smoothly decay target velocity when hand holds still (zero jitter)
      state.handTargetVelY *= 0.85;
    }

    // Gentle, heavily damped vertical parallax tilt (never wild up/down seesaw)
    const offsetY = state.smoothHandY - 0.5;
    const deadzoneY = 0.12;
    const clampedY =
      Math.abs(offsetY) <= deadzoneY
        ? 0
        : Math.sign(offsetY) * Math.min((Math.abs(offsetY) - deadzoneY) / 0.35, 1.0);
    state.handTargetRotX = THREE.MathUtils.clamp(0.05 + clampedY * 0.18, -0.18, 0.24);
  } else {
    // Freeze hand steering on Fist / Pinch / Peace so tree never jitters
    state.handTargetVelY = 0;
    state.handTargetRotX = 0.05;
  }

  if (state.gestureFrames < 3) return;

  const badgeMap = {
    fist: '✊ 握拳 · 圣诞树',
    open: '🖐️ 张手 · 星云旋转',
    pinch: '🤏 捏合 · 放大照片',
    peace: '✌️ 比耶 · 切换配色',
    none: '✋ 识别中…',
  };
  dom.gestureBadge.textContent = badgeMap[gesture] || '识别中…';

  if (gesture === 'fist' && state.mode !== 'tree') {
    setMode('tree');
  } else if (gesture === 'open' && state.mode !== 'galaxy') {
    setMode('galaxy');
  } else if (gesture === 'pinch' && state.mode !== 'focus') {
    setMode('focus');
  } else if (gesture === 'peace') {
    const now = performance.now();
    if (now - state.lastThemeSwitchAt > 1600) {
      state.lastThemeSwitchAt = now;
      cycleTheme();
    }
  }
  state.lastGesture = gesture;
}

async function toggleCamera() {
  if (state.cameraEnabled) {
    state.cameraEnabled = false;
    dom.btnCamera.classList.remove('active');
    dom.cameraPanel.classList.remove('visible');
    if (handLoopId) cancelAnimationFrame(handLoopId);
    if (webcamStream) {
      webcamStream.getTracks().forEach((t) => t.stop());
      webcamStream = null;
    }
    showToast('已关闭摄像头手势识别');
    return;
  }

  try {
    dom.cameraPanel.classList.add('visible');
    dom.gestureBadge.textContent = '加载本地模型…';

    if (!mpScriptLoaded) {
      await loadScript('./vendor/hands/hands.js');
      mpScriptLoaded = true;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('当前浏览器不支持摄像头 API，请使用 Chrome / Edge 访问 http://127.0.0.1:8088');
    }

    dom.gestureBadge.textContent = '请求摄像头权限…';
    webcamStream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
      audio: false,
    });
    dom.webcamVideo.srcObject = webcamStream;
    await dom.webcamVideo.play();

    // Ensure video dimensions are ready before sending frames to MediaPipe
    if (dom.webcamVideo.videoWidth === 0) {
      await new Promise((resolve) => {
        dom.webcamVideo.onloadedmetadata = resolve;
      });
    }

    dom.gestureBadge.textContent = '初始化 AI 模型…';
    if (!mpHands) {
      mpHands = new window.Hands({
        locateFile: (file) => `./vendor/hands/${file}`,
      });
      mpHands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.55,
        minTrackingConfidence: 0.5,
      });
      mpHands.onResults(handleHandResults);
      await mpHands.initialize();
    }

    state.cameraEnabled = true;
    dom.btnCamera.classList.add('active');
    dom.gestureBadge.textContent = '就绪 · 请将手放入画面';
    showToast('本地手势模型已就绪：握拳聚拢 / 张手散开 / 捏合看照片');

    let processing = false;
    let consecutiveErrors = 0;
    const tick = async () => {
      if (!state.cameraEnabled) return;
      if (!processing && dom.webcamVideo.readyState >= 2 && dom.webcamVideo.videoWidth > 0) {
        processing = true;
        try {
          await mpHands.send({ image: dom.webcamVideo });
          consecutiveErrors = 0;
        } catch (e) {
          consecutiveErrors++;
          console.error('MediaPipe send error:', e);
          if (consecutiveErrors === 5) {
            dom.gestureBadge.textContent = '识别异常，请刷新重试';
          }
        }
        processing = false;
      }
      handLoopId = requestAnimationFrame(tick);
    };
    tick();
  } catch (err) {
    console.error('Camera / MediaPipe error:', err);
    dom.cameraPanel.classList.remove('visible');
    showToast(`手势开启失败：${err.message || '请检查摄像头权限'}`);
  }
}

// ============================================================================
// 17. Mouse, Touch, Raycasting & Keyboard Controls
// ============================================================================
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();

dom.container.addEventListener('pointerdown', (e) => {
  state.isDragging = true;
  state.dragMoved = false;
  state.lastPointerX = e.clientX;
  state.lastPointerY = e.clientY;
});

window.addEventListener('pointermove', (e) => {
  if (!state.isDragging) return;
  const dx = e.clientX - state.lastPointerX;
  const dy = e.clientY - state.lastPointerY;
  if (Math.hypot(dx, dy) > 3) state.dragMoved = true;

  state.velY = dx * 0.0055;
  state.velX = dy * 0.0032;
  state.rotY += state.velY;
  state.rotX = THREE.MathUtils.clamp(state.rotX + state.velX, -0.65, 0.65);

  state.lastPointerX = e.clientX;
  state.lastPointerY = e.clientY;
});

window.addEventListener('pointerup', (e) => {
  if (!state.isDragging) return;
  state.isDragging = false;

  if (!state.dragMoved) {
    // Raycast click against Polaroid cards
    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObjects(photoGroup.children, false);

    if (hits.length > 0) {
      const idx = hits[0].object.userData.cardIndex;
      if (state.mode === 'focus' && state.focusedIndex === idx) {
        setMode('galaxy');
      } else {
        setMode('focus', idx);
      }
    } else if (state.mode === 'focus') {
      setMode('galaxy');
    }
  }
});

dom.container.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    state.targetCamZ = THREE.MathUtils.clamp(state.targetCamZ + e.deltaY * 0.025, 19, 52);
  },
  { passive: false }
);

window.addEventListener('keydown', (e) => {
  if (document.activeElement === dom.title || document.activeElement?.tagName === 'INPUT') return;
  if (e.key === '1') setMode('tree');
  else if (e.key === '2') setMode('galaxy');
  else if (e.key === '3') setMode('focus');
  else if (e.key === 't' || e.key === 'T') cycleTheme();
  else if (e.key === 'm' || e.key === 'M') toggleMusic();
  else if (e.key === 'h' || e.key === 'H') toggleCleanMode();
  else if (e.key === 'Escape' && state.mode === 'focus') setMode('galaxy');
  else if (e.key === 'ArrowRight' && state.mode === 'focus') stepFocusedPhoto(1);
  else if (e.key === 'ArrowLeft' && state.mode === 'focus') stepFocusedPhoto(-1);
  else if (e.key === ' ') {
    e.preventDefault();
    state.autoRotate = !state.autoRotate;
    showToast(state.autoRotate ? '已开启自动旋转' : '已暂停自动旋转');
  }
});

function stepFocusedPhoto(delta) {
  if (photoCards.length === 0) return;
  const next = (state.focusedIndex + delta + photoCards.length) % photoCards.length;
  setMode('focus', next);
}

function toggleMusic() {
  state.musicEnabled = musicBox.toggle();
  dom.btnMusic.classList.toggle('active', state.musicEnabled);
  showToast(state.musicEnabled ? '🎵 圣诞音乐盒已开启' : '🔇 音乐已暂停');
}

function toggleCleanMode() {
  state.cleanMode = !state.cleanMode;
  document.body.classList.toggle('clean-mode', state.cleanMode);
  dom.btnClean.classList.toggle('active', state.cleanMode);
  dom.btnClean.textContent = state.cleanMode ? '👁️ 显示控制' : '👁️ 纯净';
}

// ============================================================================
// 18. UI Button Bindings
// ============================================================================
dom.btnTree.addEventListener('click', () => setMode('tree'));
dom.btnGalaxy.addEventListener('click', () => setMode('galaxy'));
dom.btnFocus.addEventListener('click', () => {
  if (photoCards.length === 0) {
    dom.importModal.classList.add('visible');
    showToast('请先导入至少 1 张照片哦！');
    return;
  }
  const randomIdx = Math.floor(Math.random() * photoCards.length);
  setMode('focus', randomIdx);
});

dom.themeSwatches.forEach((btn) => {
  btn.addEventListener('click', () => applyTheme(btn.dataset.theme, true));
});

dom.btnCamera.addEventListener('click', toggleCamera);
dom.btnMusic.addEventListener('click', toggleMusic);
dom.btnWish.addEventListener('click', () => {
  spawnShootingStar();
  spawnShootingStar();
  showToast('🌠 许愿流星划过圣诞夜空！');
});

dom.btnSnow.addEventListener('click', () => {
  state.snowEnabled = !state.snowEnabled;
  snowPoints.visible = state.snowEnabled;
  dom.btnSnow.classList.toggle('active', state.snowEnabled);
});

// Manual Photo Importer & Manager bindings
const openImportModal = () => dom.importModal.classList.add('visible');
const closeImportModal = () => dom.importModal.classList.remove('visible');

dom.btnOpenManager.addEventListener('click', openImportModal);
dom.btnCloseManager.addEventListener('click', closeImportModal);
dom.btnStartViewing.addEventListener('click', closeImportModal);

dom.btnPickFiles.addEventListener('click', () => dom.uploadInput.click());
dom.btnUpload.addEventListener('click', () => dom.uploadInput.click());
dom.btnPickFolder.addEventListener('click', () => dom.folderInput.click());
dom.btnFolder.addEventListener('click', () => dom.folderInput.click());

dom.uploadInput.addEventListener('change', async (e) => {
  await importImageFiles(e.target.files);
  dom.uploadInput.value = '';
});

dom.folderInput.addEventListener('change', async (e) => {
  await importImageFiles(e.target.files);
  dom.folderInput.value = '';
});

dom.btnClearPhotos.addEventListener('click', () => {
  if (importedPhotos.length === 0) return;
  importedPhotos.forEach((p) => URL.revokeObjectURL(p.url));
  importedPhotos.length = 0;
  rebuildPolaroidCards();
  showToast('已清空所有已导入的照片');
});

// Full-window Drag & Drop image import
let dragCounter = 0;
window.addEventListener('dragenter', (e) => {
  e.preventDefault();
  dragCounter++;
  dom.dropOverlay.classList.add('visible');
});
window.addEventListener('dragover', (e) => {
  e.preventDefault();
});
window.addEventListener('dragleave', () => {
  dragCounter = Math.max(0, dragCounter - 1);
  if (dragCounter === 0) dom.dropOverlay.classList.remove('visible');
});
window.addEventListener('drop', async (e) => {
  e.preventDefault();
  dragCounter = 0;
  dom.dropOverlay.classList.remove('visible');
  if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
    await importImageFiles(e.dataTransfer.files);
  }
});

dom.btnPrevPhoto.addEventListener('click', () => stepFocusedPhoto(-1));
dom.btnNextPhoto.addEventListener('click', () => stepFocusedPhoto(1));
dom.btnClosePhoto.addEventListener('click', () => setMode('galaxy'));

dom.btnGuide.addEventListener('click', () => {
  dom.guideModal.classList.toggle('visible');
  dom.btnGuide.classList.toggle('active');
});

dom.btnClean.addEventListener('click', toggleCleanMode);

dom.btnFullscreen.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  foliageMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
  ribbonMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
});

// ============================================================================
// 19. Main Animation Loop
// ============================================================================
const clock = new THREE.Clock();
const tmpVec = new THREE.Vector3();
const tmpVec2 = new THREE.Vector3();
const tmpQuat = new THREE.Quaternion();
const invWorldQuat = new THREE.Quaternion();
const camForward = new THREE.Vector3();
const targetThemeColor = new THREE.Color();

function updateInstancedOrnaments(dataArr, mesh, elapsed, morph) {
  const m = THREE.MathUtils.smoothstep(morph, 0, 1);
  const swirl = Math.sin(m * Math.PI) * 1.05;
  const cs = Math.cos(swirl);
  const sn = Math.sin(swirl);
  let colorDirty = false;

  for (let i = 0; i < dataArr.length; i++) {
    const item = dataArr[i];
    tmpVec.lerpVectors(item.treePos, item.galaxyPos, m);
    const rx = tmpVec.x * cs - tmpVec.z * sn;
    const rz = tmpVec.x * sn + tmpVec.z * cs;
    tmpVec.x = rx;
    tmpVec.z = rz;
    tmpVec.y += Math.sin(elapsed * 1.4 + item.phase) * (0.05 + 0.25 * m);

    dummyObj.position.copy(tmpVec);
    dummyObj.rotation.set(
      elapsed * item.spin * 0.5 + item.phase,
      elapsed * item.spin,
      item.phase * 0.5
    );
    const pulse = 1 + 0.14 * Math.sin(elapsed * 2.8 + item.phase) + state.audioPulse * 0.12;
    dummyObj.scale.setScalar(item.scale * pulse);
    dummyObj.updateMatrix();
    mesh.setMatrixAt(i, dummyObj.matrix);

    if (
      Math.abs(item.curCol.r - item.tgtCol.r) > 0.002 ||
      Math.abs(item.curCol.g - item.tgtCol.g) > 0.002 ||
      Math.abs(item.curCol.b - item.tgtCol.b) > 0.002
    ) {
      item.curCol.lerp(item.tgtCol, 0.06);
      mesh.setColorAt(i, item.curCol);
      colorDirty = true;
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (colorDirty && mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();
  const theme = THEMES[state.themeKey];

  // Smooth morph factor (Tree <-> Galaxy)
  state.modeFactor = THREE.MathUtils.lerp(state.modeFactor, state.targetModeFactor, 0.065);
  state.audioPulse = THREE.MathUtils.lerp(state.audioPulse, 0, 0.08);

  // Camera zoom
  camera.position.z = THREE.MathUtils.lerp(camera.position.z, state.targetCamZ, 0.08);

  // Scene rotation & inertia
  if (!state.isDragging) {
    if (state.mode === 'focus') {
      state.velY *= 0.85;
      state.velX *= 0.85;
    } else if (state.handActive && state.lastGesture === 'open') {
      // Smooth directional follow with gentle inertia & zero jitter
      state.velY = THREE.MathUtils.lerp(state.velY, state.handTargetVelY, 0.14);
      state.rotY += state.velY;
      state.handTargetVelY *= 0.94;
      state.rotX = THREE.MathUtils.lerp(state.rotX, state.handTargetRotX, 0.045);
    } else {
      const baseSpeed = state.autoRotate ? (state.mode === 'tree' ? 0.0042 : 0.0018) : 0;
      state.velY = THREE.MathUtils.lerp(state.velY, baseSpeed, 0.045);
      state.velX *= 0.9;
      state.rotY += state.velY;
      state.rotX = THREE.MathUtils.lerp(state.rotX + state.velX, 0.05, 0.03);
    }
  }
  worldGroup.rotation.y = state.rotY;
  worldGroup.rotation.x = state.rotX;
  worldGroup.updateMatrixWorld();

  // Foliage shader uniforms & smooth theme color lerp
  foliageMat.uniforms.uTime.value = elapsed;
  foliageMat.uniforms.uMorph.value = state.modeFactor;
  foliageMat.uniforms.uPulse.value = state.audioPulse;

  const colAttr = foliageGeo.attributes.color;
  let foliageDirty = false;
  for (let i = 0; i < foliageCurrentColor.length; i++) {
    const diff = foliageTargetColor[i] - foliageCurrentColor[i];
    if (Math.abs(diff) > 0.002) {
      foliageCurrentColor[i] += diff * 0.06;
      foliageDirty = true;
    }
  }
  if (foliageDirty) colAttr.needsUpdate = true;

  // Ribbon garland
  ribbonMat.uniforms.uTime.value = elapsed;
  ribbonMat.uniforms.uMorph.value = state.modeFactor;
  targetThemeColor.setHex(theme.ribbon);
  ribbonMat.uniforms.uColor.value.lerp(targetThemeColor, 0.06);

  // 3D Instanced ornaments
  updateInstancedOrnaments(baubleData, baubleMesh, elapsed, state.modeFactor);
  updateInstancedOrnaments(crystalData, crystalMesh, elapsed, state.modeFactor);

  // Tree-top star -> Galaxy glowing core
  starGroup.position.lerpVectors(starTreePos, starGalaxyPos, THREE.MathUtils.smoothstep(state.modeFactor, 0, 1));
  starMesh.rotation.y = elapsed * 0.9;
  starMesh.rotation.z = Math.sin(elapsed * 1.4) * 0.12;
  const starPulse = 1 + 0.12 * Math.sin(elapsed * 3.1) + state.audioPulse * 0.2;
  starHalo.scale.setScalar((6.5 + state.modeFactor * 2.4) * starPulse);
  starOuterHalo.scale.setScalar((13.0 + state.modeFactor * 4.5) * starPulse);

  const isFocusMode = state.mode === 'focus';
  const targetHaloOpacity = isFocusMode ? 0.14 : 0.92;
  const targetOuterHaloOpacity = isFocusMode ? 0.06 : 0.36;
  starHaloMat.opacity = THREE.MathUtils.lerp(starHaloMat.opacity, targetHaloOpacity, 0.08);
  starOuterHaloMat.opacity = THREE.MathUtils.lerp(starOuterHaloMat.opacity, targetOuterHaloOpacity, 0.08);

  targetThemeColor.setHex(theme.starCore);
  starMeshMat.color.lerp(targetThemeColor, 0.06);
  targetThemeColor.setHex(theme.starGlow);
  starHaloMat.color.lerp(targetThemeColor, 0.06);
  starOuterHaloMat.color.lerp(targetThemeColor, 0.06);
  keyLight.color.lerp(targetThemeColor, 0.06);
  const targetBloom = isFocusMode ? theme.bloomStrength * 0.48 : theme.bloomStrength;
  bloomPass.strength = THREE.MathUtils.lerp(bloomPass.strength, targetBloom, 0.06);

  // Polaroid photo cards (Tree <-> Galaxy <-> Focus Front)
  camera.getWorldDirection(camForward);
  invWorldQuat.copy(worldGroup.quaternion).invert();

  const mSmooth = THREE.MathUtils.smoothstep(state.modeFactor, 0, 1);
  for (let i = 0; i < photoCards.length; i++) {
    const card = photoCards[i];
    const isFocused = state.mode === 'focus' && state.focusedIndex === i;
    card.focusFactor = THREE.MathUtils.lerp(card.focusFactor, isFocused ? 1 : 0, 0.11);

    // Base position between Tree and Galaxy
    tmpVec.lerpVectors(card.treePos, card.galaxyPos, mSmooth);
    tmpVec.y += Math.sin(elapsed * 1.15 + card.bobPhase) * (0.06 + 0.38 * mSmooth);

    // Base rotation between Tree and Galaxy
    tmpQuat.slerpQuaternions(card.treeQuat, card.galaxyQuat, mSmooth);
    const baseScale = THREE.MathUtils.lerp(0.36, 0.78, mSmooth);

    if (card.focusFactor > 0.004) {
      // Target position directly in front of camera, converted into worldGroup local space
      const focusDist = Math.min(11.2, camera.position.z * 0.36);
      tmpVec2.copy(camera.position).addScaledVector(camForward, focusDist);
      tmpVec2.y -= 0.35; // sit gracefully below "Merry Christmas" title
      worldGroup.worldToLocal(tmpVec2);

      tmpVec.lerp(tmpVec2, card.focusFactor);

      // Target orientation facing the camera head-on
      const focusQuat = invWorldQuat.clone().multiply(camera.quaternion);
      tmpQuat.slerp(focusQuat, card.focusFactor);
    }

    card.mesh.position.copy(tmpVec);
    card.mesh.quaternion.copy(tmpQuat);
    const finalScale = THREE.MathUtils.lerp(baseScale, 1.56, card.focusFactor);
    card.mesh.scale.setScalar(finalScale);
  }

  // Drifting snowfall
  if (state.snowEnabled) {
    targetThemeColor.setHex(theme.snowColor);
    snowMat.color.lerp(targetThemeColor, 0.05);
    const sPos = snowGeo.attributes.position.array;
    for (let i = 0; i < SNOW_COUNT; i++) {
      const i3 = i * 3;
      sPos[i3 + 1] -= snowSpeeds[i];
      sPos[i3] += Math.sin(elapsed * 0.7 + snowDrifts[i]) * 0.012;
      if (sPos[i3 + 1] < -32) {
        sPos[i3 + 1] = 32;
        sPos[i3] = (Math.random() - 0.5) * 95;
      }
    }
    snowGeo.attributes.position.needsUpdate = true;
  }

  // Wishing shooting stars
  for (let i = shootingStars.length - 1; i >= 0; i--) {
    const s = shootingStars[i];
    s.pos.add(s.vel);
    s.history.pop();
    s.history.unshift(s.pos.clone());
    const arr = s.line.geometry.attributes.position.array;
    for (let j = 0; j < s.history.length; j++) {
      arr[j * 3] = s.history[j].x;
      arr[j * 3 + 1] = s.history[j].y;
      arr[j * 3 + 2] = s.history[j].z;
    }
    s.line.geometry.attributes.position.needsUpdate = true;
    s.head.position.copy(s.pos);
    s.life -= dt * 0.55;
    s.line.material.opacity = Math.max(0, s.life);
    s.head.material.opacity = Math.max(0, s.life);

    if (s.life <= 0) {
      scene.remove(s.line);
      scene.remove(s.head);
      s.line.geometry.dispose();
      s.line.material.dispose();
      s.head.material.dispose();
      shootingStars.splice(i, 1);
    }
  }

  composer.render();
}

// ============================================================================
// 20. Boot
// ============================================================================
applyTheme('gold', false);
updatePhotoManagerUI();
animate();
