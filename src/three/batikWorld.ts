import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { STATIONS } from '../data/batikCurriculum';
import { StationId } from '../types/game';
import {
  BatikArtworkId,
  createBatikArtworkTexture,
  createContactShadowTexture,
  createGalleryFloorTexture,
  createKawungPlazaTexture,
  createWoodTexture,
} from './proceduralTextures';

export interface GuardianRig {
  root: THREE.Group;
  upperBody: THREE.Group;
  rightArm: THREE.Group;
  headGroup: THREE.Group;
}

export interface StationVisual {
  id: StationId;
  group: THREE.Group;
  ringMesh: THREE.Mesh;
  beaconMesh: THREE.Mesh;
  hitbox: THREE.Mesh;
  guardian: GuardianRig;
  position: THREE.Vector3;
}

export interface AvatarRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  headGroup: THREE.Group;
}

export interface BatikWorldController {
  setTargetPosition: (pos: THREE.Vector3 | null) => void;
  teleportNearStation: (id: StationId) => void;
  markStationCompleted: (id: StationId, completed: boolean) => void;
  setActiveInputVector: (vx: number, vz: number) => void;
  setHoveredStation: (id: StationId | null) => void;
  updateStudioEaselTexture: (dataUrl?: string) => void;
  dispose: () => void;
  raycastTargetClick: (ndcX: number, ndcY: number) => {
    stationId?: StationId;
    artworkId?: BatikArtworkId;
    groundPoint?: THREE.Vector3;
  };
}

// Reusable math objects outside animation loop (Zero GC)
const _moveDir = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _mouse = new THREE.Vector2();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _planeHit = new THREE.Vector3();

export function detectSoftwareWebGL(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

export function initBatikWorld(
  container: HTMLElement,
  callbacks: {
    onNearbyStationChange: (stationId: StationId | null) => void;
    onAvatarMoveStep?: () => void;
  }
): BatikWorldController {
  const isSoftwareGl = detectSoftwareWebGL();
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const scene = new THREE.Scene();
  const galleryBgColor = new THREE.Color(0x2a221c);
  scene.background = galleryBgColor;
  scene.fog = new THREE.FogExp2(0x2a221c, 0.0085);

  // Isometric-inspired angled 3rd-person camera inside the exhibition hall
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 140);
  camera.position.set(0, 14.8, 16.2);
  camera.lookAt(0, 1.0, 0);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // Mandatory Studio Environment Reflection (RoomEnvironment)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  // Warm Museum Gallery Lighting Rig (3-point + soft museum skylight)
  const hemiLight = new THREE.HemisphereLight(0xfff5e4, 0x5c4736, 1.05);
  hemiLight.position.set(0, 24, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffe6bd, 1.75);
  keyLight.position.set(12, 24, 14);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 65;
  const d = 22;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xd9e6f2, 0.6);
  fillLight.position.set(-14, 14, -12);
  scene.add(fillLight);

  // Resource tracking for clean disposal
  const disposableTextures: THREE.Texture[] = [];
  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];

  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposableTextures.push(t);
    return t;
  };
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposableMaterials.push(m);
    return m;
  };

  // Textures & Materials
  const floorTex = trackTex(createGalleryFloorTexture(maxAniso));
  const kawungCarpetTex = trackTex(createKawungPlazaTexture(maxAniso));
  const woodTex = trackTex(createWoodTexture(maxAniso));
  const shadowTex = trackTex(createContactShadowTexture());

  const artworkIds: BatikArtworkId[] = [
    'kawung',
    'parang',
    'ceplok_tumpal',
    'megamendung',
    'organis_sulur',
    'flora_buketan',
    'flora_melati',
    'fauna_cendrawasih',
    'fauna_kupu',
    'figuratif_wayang',
  ];

  const artworkTextures = {} as Record<BatikArtworkId, THREE.CanvasTexture>;
  const artworkMaterials = {} as Record<BatikArtworkId, THREE.MeshStandardMaterial>;
  artworkIds.forEach((aid) => {
    const tex = trackTex(createBatikArtworkTexture(aid, maxAniso));
    artworkTextures[aid] = tex;
    artworkMaterials[aid] = trackMat(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.58,
        metalness: 0.04,
      })
    );
  });

  const galleryFloorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.62,
      metalness: 0.06,
    })
  );
  const carpetRunnerMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: kawungCarpetTex,
      roughness: 0.85,
      metalness: 0.02,
    })
  );
  const wallCreamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4ecdc,
      roughness: 0.88,
      metalness: 0.0,
    })
  );
  const partitionMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xeae0cc,
      roughness: 0.84,
      metalness: 0.02,
    })
  );
  const woodMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.65,
      metalness: 0.05,
    })
  );
  const darkWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b2314,
      roughness: 0.62,
      metalness: 0.06,
    })
  );
  const stoneTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xcabaa0,
      roughness: 0.78,
      metalness: 0.05,
    })
  );
  const darkStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5d534a,
      roughness: 0.85,
      metalness: 0.06,
    })
  );
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd4a038,
      roughness: 0.25,
      metalness: 0.85,
    })
  );
  const lampGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffe8b0,
      emissive: 0xffc663,
      emissiveIntensity: 0.9,
      roughness: 0.2,
    })
  );
  const plantLeafMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3e6f45,
      roughness: 0.78,
      metalness: 0.02,
    })
  );
  const studioEaselMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: artworkTextures.ceplok_tumpal,
      roughness: 0.65,
      metalness: 0.02,
    })
  );
  let customEaselTexture: THREE.Texture | null = null;

  const clickableHitboxes: THREE.Mesh[] = [];

  // =========================================================================
  // 1. INDOOR GALLERY HALL ARCHITECTURE (Floor, Walls, Wainscoting, Beams)
  // =========================================================================
  const HALL_HALF = 18.5;
  const WALL_H = 5.6;

  // Main Museum Floor
  const galleryFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(HALL_HALF * 2 + 1.2, 0.4, HALL_HALF * 2 + 1.2)),
    galleryFloorMat
  );
  galleryFloor.position.set(0, -0.2, 0);
  galleryFloor.receiveShadow = true;
  scene.add(galleryFloor);

  // Central Kawung Exhibition Rotunda Carpet & Cross Runners (offset Y >= 0.02)
  const centralRotunda = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(4.8, 4.9, 0.06, 32)),
    carpetRunnerMat
  );
  centralRotunda.position.set(0, 0.03, 0);
  centralRotunda.receiveShadow = true;
  scene.add(centralRotunda);

  const rotundaBrassRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(4.85, 0.07, 8, 40)),
    brassMat
  );
  rotundaBrassRing.rotation.x = Math.PI / 2;
  rotundaBrassRing.position.y = 0.06;
  scene.add(rotundaBrassRing);

  const runnerNS = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.04, 21)), carpetRunnerMat);
  runnerNS.position.set(0, 0.025, 0);
  runnerNS.receiveShadow = true;
  scene.add(runnerNS);

  const runnerEW = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(23, 0.04, 2.4)), carpetRunnerMat);
  runnerEW.position.set(0, 0.025, 0);
  runnerEW.receiveShadow = true;
  scene.add(runnerEW);

  // Diagonal carpet runner toward Pos 5 (Studio Desain at [11.5, -11.5])
  const runnerNE = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 0.04, 15.2)), carpetRunnerMat);
  runnerNE.position.set(5.9, 0.024, -5.9);
  runnerNE.rotation.y = -Math.PI / 4;
  runnerNE.receiveShadow = true;
  scene.add(runnerNE);

  // Central Exhibition Showcase Pedestal (Batik Kawung Medallion Emblem)
  const centerPlinth = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.15, 1.35, 0.55, 8)), darkWoodMat);
  centerPlinth.position.set(0, 0.28, 0);
  centerPlinth.castShadow = true;
  centerPlinth.receiveShadow = true;
  scene.add(centerPlinth);

  const centerTopArt = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 16)),
    artworkMaterials.kawung
  );
  centerTopArt.position.set(0, 0.58, 0);
  scene.add(centerTopArt);

  // Build Gallery Walls (North, West, East full height; South low museum balustrade so isometric camera never clips)
  function buildGalleryWall(
    x: number,
    z: number,
    length: number,
    rotY: number,
    height: number
  ) {
    const wallGroup = new THREE.Group();
    wallGroup.position.set(x, 0, z);
    wallGroup.rotation.y = rotY;

    const mainWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(length, height, 0.6)),
      wallCreamMat
    );
    mainWall.position.y = height / 2;
    mainWall.receiveShadow = true;
    mainWall.castShadow = true;
    wallGroup.add(mainWall);

    // Teak Wood Wainscoting (Lower dado panel)
    const dadoH = Math.min(0.95, height * 0.7);
    const dado = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(length + 0.06, dadoH, 0.68)),
      darkWoodMat
    );
    dado.position.y = dadoH / 2;
    dado.receiveShadow = true;
    wallGroup.add(dado);

    // Top cornice trim
    const cornice = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(length + 0.14, 0.22, 0.78)),
      darkWoodMat
    );
    cornice.position.y = height;
    wallGroup.add(cornice);

    // Pilasters every 6 units along full-height walls
    if (height > 3) {
      for (let px = -length / 2 + 3; px <= length / 2 - 3; px += 6) {
        const pilaster = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.55, height, 0.82)),
          stoneTrimMat
        );
        pilaster.position.set(px, height / 2, 0);
        pilaster.castShadow = true;
        pilaster.receiveShadow = true;
        wallGroup.add(pilaster);
      }

      // Ceiling Track-Light Rail & Overhead Perimeter Beam
      const trackRail = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(length - 1, 0.12, 0.14)),
        darkStoneMat
      );
      trackRail.position.set(0, height - 0.35, 0.65);
      wallGroup.add(trackRail);
    }

    scene.add(wallGroup);
  }

  // North, West, East full exhibition walls
  buildGalleryWall(0, -HALL_HALF, HALL_HALF * 2 + 0.6, 0, WALL_H);
  buildGalleryWall(-HALL_HALF, 0, HALL_HALF * 2 + 0.6, Math.PI / 2, WALL_H);
  buildGalleryWall(HALL_HALF, 0, HALL_HALF * 2 + 0.6, -Math.PI / 2, WALL_H);
  // South cutaway gallery balustrade (keeps camera line-of-sight 100% open)
  buildGalleryWall(0, HALL_HALF, HALL_HALF * 2 + 0.6, Math.PI, 1.15);

  // Overhead Timber Skylight Beams spanning high along the gallery perimeter
  [-12, 0, 12].forEach((bx) => {
    const beam = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.38, 0.34, HALL_HALF * 2)),
      darkWoodMat
    );
    beam.position.set(bx, WALL_H + 0.15, 0);
    scene.add(beam);
  });

  // =========================================================================
  // 2. FRAMED BATIK & PATTERN ARTWORKS HELPER (With Picture Light & Plaque)
  // =========================================================================
  function createFramedArtwork(
    artworkId: BatikArtworkId,
    artW = 2.4,
    artH = 1.9
  ): THREE.Group {
    const frameGroup = new THREE.Group();

    // Outer teak frame
    const outerFrame = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(artW + 0.34, artH + 0.34, 0.12)),
      darkWoodMat
    );
    outerFrame.castShadow = true;
    frameGroup.add(outerFrame);

    // Cream museum mat board
    const matBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(artW + 0.16, artH + 0.16, 0.13)),
      wallCreamMat
    );
    frameGroup.add(matBoard);

    // Batik Artwork Canvas
    const canvasPlane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(artW, artH)),
      artworkMaterials[artworkId]
    );
    canvasPlane.position.z = 0.075;
    frameGroup.add(canvasPlane);

    // Brass Museum Plaque underneath artwork
    const plaque = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.9, 0.16, 0.04)),
      brassMat
    );
    plaque.position.set(0, -artH / 2 - 0.32, 0.02);
    frameGroup.add(plaque);

    // Overhead Brass Picture Light Bar
    const lightArm = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 8)),
      brassMat
    );
    lightArm.rotation.x = Math.PI / 2;
    lightArm.position.set(0, artH / 2 + 0.28, 0.18);
    frameGroup.add(lightArm);

    const lightBar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.055, 0.055, artW * 0.55, 10)),
      brassMat
    );
    lightBar.rotation.z = Math.PI / 2;
    lightBar.position.set(0, artH / 2 + 0.28, 0.36);
    frameGroup.add(lightBar);

    const glowStrip = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(artW * 0.45, 0.04, 0.04)),
      lampGlowMat
    );
    glowStrip.position.set(0, artH / 2 + 0.24, 0.36);
    frameGroup.add(glowStrip);

    // Clickable hitbox for inspecting artwork details
    const artHitbox = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(artW + 0.4, artH + 0.5, 0.4)),
      trackMat(new THREE.MeshBasicMaterial({ visible: false }))
    );
    artHitbox.position.z = 0.15;
    artHitbox.layers.set(1);
    artHitbox.userData.artworkId = artworkId;
    frameGroup.add(artHitbox);
    clickableHitboxes.push(artHitbox);

    return frameGroup;
  }

  // Hang Artworks on the North, East, and West Gallery Walls
  const wallArtPlacements: {
    id: BatikArtworkId;
    pos: [number, number, number];
    rotY: number;
    w?: number;
    h?: number;
  }[] = [
    // North Wall (Pola Geometris on Left Wing, Pola Non-Geometris on Right Wing)
    { id: 'kawung', pos: [-13.5, 2.85, -HALL_HALF + 0.36], rotY: 0, w: 2.8, h: 2.2 },
    { id: 'ceplok_tumpal', pos: [-8.5, 2.85, -HALL_HALF + 0.36], rotY: 0, w: 2.8, h: 2.2 },
    { id: 'megamendung', pos: [8.5, 2.85, -HALL_HALF + 0.36], rotY: 0, w: 2.8, h: 2.2 },
    { id: 'organis_sulur', pos: [13.5, 2.85, -HALL_HALF + 0.36], rotY: 0, w: 2.8, h: 2.2 },

    // East Wall (Ragam Hias Flora & Fauna)
    { id: 'flora_buketan', pos: [HALL_HALF - 0.36, 2.85, -13.5], rotY: -Math.PI / 2, w: 2.8, h: 2.2 },
    { id: 'flora_melati', pos: [HALL_HALF - 0.36, 2.85, -8.5], rotY: -Math.PI / 2, w: 2.8, h: 2.2 },
    { id: 'fauna_cendrawasih', pos: [HALL_HALF - 0.36, 2.85, 8.5], rotY: -Math.PI / 2, w: 2.8, h: 2.2 },
    { id: 'fauna_kupu', pos: [HALL_HALF - 0.36, 2.85, 13.5], rotY: -Math.PI / 2, w: 2.8, h: 2.2 },

    // West Wall (Geometris, Non-Geometris & Figuratif)
    { id: 'parang', pos: [-HALL_HALF + 0.36, 2.85, -13.5], rotY: Math.PI / 2, w: 2.8, h: 2.2 },
    { id: 'figuratif_wayang', pos: [-HALL_HALF + 0.36, 2.85, -8.5], rotY: Math.PI / 2, w: 2.8, h: 2.2 },
    { id: 'kawung', pos: [-HALL_HALF + 0.36, 2.85, 8.5], rotY: Math.PI / 2, w: 2.8, h: 2.2 },
    { id: 'megamendung', pos: [-HALL_HALF + 0.36, 2.85, 13.5], rotY: Math.PI / 2, w: 2.8, h: 2.2 },
  ];

  wallArtPlacements.forEach((item) => {
    const art = createFramedArtwork(item.id, item.w ?? 2.6, item.h ?? 2.0);
    art.position.set(...item.pos);
    art.rotation.y = item.rotY;
    scene.add(art);
  });

  // =========================================================================
  // 3. FREESTANDING GALLERY PARTITIONS, DISPLAY ISLANDS & INDOOR PLANTERS
  // =========================================================================
  function createIndoorPlanter(x: number, z: number) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.3, 0.62, 12)), darkWoodMat);
    pot.position.y = 0.31;
    pot.castShadow = true;
    pot.receiveShadow = true;
    g.add(pot);

    const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 0.8, 6)), woodMat);
    stem.position.y = 0.85;
    g.add(stem);

    for (let i = 0; i < 4; i++) {
      const leafBall = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.36, 0)), plantLeafMat);
      const ang = (i * Math.PI) / 2;
      leafBall.position.set(Math.cos(ang) * 0.22, 1.32 + (i % 2) * 0.14, Math.sin(ang) * 0.22);
      leafBall.castShadow = true;
      g.add(leafBall);
    }
    scene.add(g);
  }

  function createGalleryPartitionIsland(
    x: number,
    z: number,
    rotY: number,
    frontArt: BatikArtworkId,
    backArt: BatikArtworkId
  ) {
    const island = new THREE.Group();
    island.position.set(x, 0, z);
    island.rotation.y = rotY;

    // Partition plinth base
    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.6, 0.22, 0.72)), darkWoodMat);
    base.position.y = 0.11;
    base.castShadow = true;
    base.receiveShadow = true;
    island.add(base);

    // Partition panel wall
    const panel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.3, 2.75, 0.3)), partitionMat);
    panel.position.y = 1.58;
    panel.castShadow = true;
    panel.receiveShadow = true;
    island.add(panel);

    // Top wood cap
    const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.46, 0.12, 0.42)), darkWoodMat);
    cap.position.y = 2.98;
    island.add(cap);

    // Front & Back Framed Artworks
    const artF = createFramedArtwork(frontArt, 2.1, 1.6);
    artF.position.set(0, 1.62, 0.2);
    island.add(artF);

    const artB = createFramedArtwork(backArt, 2.1, 1.6);
    artB.position.set(0, 1.62, -0.2);
    artB.rotation.y = Math.PI;
    island.add(artB);

    // Museum gallery bench beside the partition
    const benchSeat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.0, 0.14, 0.65)), woodMat);
    benchSeat.position.set(0, 0.46, 1.45);
    benchSeat.castShadow = true;
    island.add(benchSeat);

    [-0.75, 0.75].forEach((lx) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.42, 0.55)), darkStoneMat);
      leg.position.set(lx, 0.21, 1.45);
      island.add(leg);
    });

    scene.add(island);
  }

  // 4 Quadrant Gallery Partition Islands displaying all pattern & motif categories
  createGalleryPartitionIsland(-6.6, -6.6, Math.PI / 4, 'kawung', 'ceplok_tumpal'); // Geometris
  createGalleryPartitionIsland(6.6, 6.6, (-Math.PI * 3) / 4, 'flora_buketan', 'fauna_cendrawasih'); // Flora & Fauna
  createGalleryPartitionIsland(-6.6, 6.6, (Math.PI * 3) / 4, 'parang', 'figuratif_wayang'); // Geometris & Figuratif (Non-Geometris)
  createGalleryPartitionIsland(3.2, -9.2, -0.15, 'megamendung', 'organis_sulur'); // Non-Geometris / Organis (clear of Pos 5 diagonal path)

  // Corner & Pillar Planters
  createIndoorPlanter(-16.2, -16.2);
  createIndoorPlanter(16.2, -16.2);
  createIndoorPlanter(-16.2, 16.2);
  createIndoorPlanter(16.2, 16.2);

  // =========================================================================
  // 4. FOUR INDOOR MISSION BOOTHS (Same Exact Pos Coordinates & Materi!)
  // =========================================================================
  const stationVisuals: Record<StationId, StationVisual> = {} as Record<StationId, StationVisual>;

  function createInteractiveFloorRing(colorHex: number): THREE.Mesh {
    const ring = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(1.45, 1.78, 32)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: colorHex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.82,
        })
      )
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.08;
    return ring;
  }

  function createFloatingBeacon(colorHex: number): THREE.Mesh {
    return new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.4, 0)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: colorHex,
          emissive: colorHex,
          emissiveIntensity: 0.5,
          roughness: 0.25,
          metalness: 0.65,
        })
      )
    );
  }

  function buildStation(id: StationId) {
    const cfg = STATIONS[id];
    const group = new THREE.Group();
    const [wx, wy, wz] = cfg.worldPosition;
    group.position.set(wx, wy, wz);

    // Elevated Museum Exhibition Booth Platform
    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.8, 0.24, 4.6)), darkWoodMat);
    plinth.position.y = 0.12;
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    group.add(plinth);

    const innerFloor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.2, 0.06, 4.0)), carpetRunnerMat);
    innerFloor.position.y = 0.27;
    innerFloor.receiveShadow = true;
    group.add(innerFloor);

    if (id === 'gerbang') {
      // Pos 1: Gerbang Pengenalan ("Gapura Pameran Kawung")
      [-1.75, 1.75].forEach((px) => {
        const pillarBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.45, 0.62)), darkStoneMat);
        pillarBase.position.set(px, 0.52, -0.4);
        pillarBase.castShadow = true;
        group.add(pillarBase);

        const pillar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.17, 0.21, 2.75, 8)), woodMat);
        pillar.position.set(px, 2.1, -0.4);
        pillar.castShadow = true;
        group.add(pillar);
      });

      const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 0.34, 0.56)), darkWoodMat);
      beam.position.set(0, 3.45, -0.4);
      beam.castShadow = true;
      group.add(beam);

      const topOrnament = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.55, 0.7, 4)), brassMat);
      topOrnament.position.set(0, 3.95, -0.4);
      topOrnament.rotation.y = Math.PI / 4;
      group.add(topOrnament);

      const banner = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(1.9, 1.4)),
        artworkMaterials.kawung
      );
      banner.position.set(0, 2.58, -0.1);
      group.add(banner);
    } else if (id === 'taman') {
      // Pos 2: Taman Motif ("Anjungan Empat Motif Nusantara")
      group.rotation.y = -Math.PI / 2;

      // Exhibition backdrop arch wall
      const backdrop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.8, 3.0, 0.24)), partitionMat);
      backdrop.position.set(0, 1.75, -1.65);
      backdrop.castShadow = true;
      backdrop.receiveShadow = true;
      group.add(backdrop);

      const backdropTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.0, 0.16, 0.34)), darkWoodMat);
      backdropTrim.position.set(0, 3.28, -1.65);
      group.add(backdropTrim);

      // 4 Illuminated Display Pedestals (Flora, Fauna, Geometris, Figuratif)
      const motifArts: BatikArtworkId[] = [
        'flora_melati',
        'fauna_kupu',
        'ceplok_tumpal',
        'figuratif_wayang',
      ];
      for (let i = 0; i < 4; i++) {
        const ex = -1.5 + i * 1.0;
        const ped = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.85, 0.56)), darkStoneMat);
        ped.position.set(ex, 0.72, -0.5);
        ped.castShadow = true;
        group.add(ped);

        const plaque = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.68, 0.78, 0.08)),
          artworkMaterials[motifArts[i]]
        );
        plaque.position.set(ex, 1.56, -0.5);
        plaque.rotation.x = -0.14;
        group.add(plaque);
      }
    } else if (id === 'sanggar') {
      // Pos 3: Sanggar Pola ("Atelier & Gawangan Batik")
      group.rotation.y = Math.PI / 2;

      const backdrop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.8, 3.0, 0.24)), partitionMat);
      backdrop.position.set(0, 1.75, -1.65);
      backdrop.castShadow = true;
      group.add(backdrop);

      const wallArt = createFramedArtwork('parang', 1.8, 1.35);
      wallArt.position.set(1.15, 1.85, -1.46);
      group.add(wallArt);

      const wallArt2 = createFramedArtwork('organis_sulur', 1.8, 1.35);
      wallArt2.position.set(-1.15, 1.85, -1.46);
      group.add(wallArt2);

      // Wooden Gawangan Rack draping Batik fabric
      [-1.0, 1.0].forEach((rx) => {
        const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.075, 1.45, 6)), woodMat);
        leg.position.set(rx, 0.98, -0.35);
        group.add(leg);
      });
      const bar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8)), woodMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, 1.68, -0.35);
      group.add(bar);

      const cloth = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.75, 1.1, 0.06)),
        artworkMaterials.flora_buketan
      );
      cloth.position.set(0, 1.12, -0.35);
      cloth.castShadow = true;
      group.add(cloth);

      // Atelier worktable + brass canting bowl
      const table = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 0.52, 0.72)), woodMat);
      table.position.set(-1.1, 0.56, 0.7);
      table.castShadow = true;
      group.add(table);

      const bowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.14, 0.24, 12)), brassMat);
      bowl.position.set(-1.1, 0.94, 0.7);
      group.add(bowl);
    } else if (id === 'galeri') {
      // Pos 4: Galeri Evaluasi ("Balai Apresiasi Utama")
      group.rotation.y = Math.PI;

      const stageStep = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.8, 0.22, 3.6)), darkStoneMat);
      stageStep.position.y = 0.35;
      stageStep.receiveShadow = true;
      group.add(stageStep);

      const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.9, 3.1, 0.26)), partitionMat);
      backWall.position.set(0, 1.9, -1.55);
      backWall.castShadow = true;
      group.add(backWall);

      const topArch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.1, 0.22, 0.4)), darkWoodMat);
      topArch.position.set(0, 3.5, -1.55);
      group.add(topArch);

      // 3 Exhibition Masterpieces (Geometris, Non-Geometris, Fauna)
      const masterArts: BatikArtworkId[] = ['kawung', 'megamendung', 'fauna_cendrawasih'];
      [-1.45, 0, 1.45].forEach((ax, idx) => {
        const frame = createFramedArtwork(masterArts[idx], 1.1, 1.25);
        frame.position.set(ax, 1.9, -1.36);
        group.add(frame);
      });

      // Central Golden Trophy Pedestal
      const trophyPed = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.38, 0.95, 12)), darkWoodMat);
      trophyPed.position.set(0, 0.9, -0.35);
      group.add(trophyPed);

      const trophyOrb2 = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.28, 0)), brassMat);
      trophyOrb2.position.set(0, 1.56, -0.35);
      group.add(trophyOrb2);
    } else {
      // Pos 5: Studio Desain ("Anjungan Kreasi & Simpan Karya")
      group.rotation.y = -Math.PI / 4;

      const backdrop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.9, 3.0, 0.24)), partitionMat);
      backdrop.position.set(0, 1.75, -1.65);
      backdrop.castShadow = true;
      group.add(backdrop);

      const topBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.1, 0.18, 0.36)), darkWoodMat);
      topBar.position.set(0, 3.3, -1.65);
      group.add(topBar);

      // Inspiration boards on back wall
      const insp1 = createFramedArtwork('ceplok_tumpal', 1.4, 1.15);
      insp1.position.set(-1.35, 1.9, -1.46);
      group.add(insp1);

      const insp2 = createFramedArtwork('flora_buketan', 1.4, 1.15);
      insp2.position.set(1.35, 1.9, -1.46);
      group.add(insp2);

      // Artist Easel Stand displaying Live Student Saved Design (or default Ceplok preview)
      const easelLegL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.05, 1.9, 6)), woodMat);
      easelLegL.position.set(-0.35, 1.15, -0.35);
      easelLegL.rotation.z = -0.14;
      easelLegL.rotation.x = 0.12;
      group.add(easelLegL);

      const easelLegR = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.05, 1.9, 6)), woodMat);
      easelLegR.position.set(0.35, 1.15, -0.35);
      easelLegR.rotation.z = 0.14;
      easelLegR.rotation.x = 0.12;
      group.add(easelLegR);

      const easelBoard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.32, 1.32, 0.08)), darkWoodMat);
      easelBoard.position.set(0, 1.5, -0.22);
      easelBoard.rotation.x = -0.12;
      easelBoard.castShadow = true;
      group.add(easelBoard);

      const studioCanvasPlane = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(1.16, 1.16)),
        studioEaselMat
      );
      studioCanvasPlane.position.set(0, 1.5, -0.165);
      studioCanvasPlane.rotation.x = -0.12;
      group.add(studioCanvasPlane);

      // Drafting table with colorful dye jars
      const craftTable = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.35, 0.55, 0.72)), woodMat);
      craftTable.position.set(-1.35, 0.55, 0.45);
      craftTable.castShadow = true;
      group.add(craftTable);

      const dyeColors = [0x7a4928, 0x1e3a5f, 0xc58f2b, 0xb84a32];
      dyeColors.forEach((col, i) => {
        const jar = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 10)),
          trackMat(new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 }))
        );
        jar.position.set(-1.72 + i * 0.24, 0.92, 0.45);
        group.add(jar);
      });
    }

    // Guardian Human NPC Figure stationed at the Pos entrance
    function buildStationGuardian(stationId: StationId): GuardianRig {
      const gRoot = new THREE.Group();
      // Stand flush on the booth floor (y = 0.30) facing visitors (+Z)
      const gx = stationId === 'gerbang' ? 1.55 : 1.75;
      const gz = stationId === 'gerbang' ? 1.85 : 1.65;
      gRoot.position.set(gx, 0.3, gz);
      gRoot.rotation.y = -0.22;

      // Grounded contact shadow
      const gShadow = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(1.15, 1.15)),
        trackMat(
          new THREE.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            depthWrite: false,
            opacity: 0.55,
          })
        )
      );
      gShadow.rotation.x = -Math.PI / 2;
      gShadow.position.y = 0.02;
      gRoot.add(gShadow);

      const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd49b6e, roughness: 0.65 }));
      const hairMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x221a15, roughness: 0.88 }));
      const shoeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2c1d12, roughness: 0.72 }));

      // Unique attire per guardian
      const isFemale = stationId === 'taman' || stationId === 'galeri';
      const shirtMaterial =
        stationId === 'gerbang'
          ? artworkMaterials.kawung
          : stationId === 'taman'
          ? artworkMaterials.flora_buketan
          : stationId === 'sanggar'
          ? artworkMaterials.parang
          : artworkMaterials.ceplok_tumpal;

      const lowerMat = trackMat(
        new THREE.MeshStandardMaterial({
          color:
            stationId === 'gerbang'
              ? 0x2b2119
              : stationId === 'taman'
              ? 0x5c361d
              : stationId === 'sanggar'
              ? 0x1e3a5f
              : 0x3b2314,
          roughness: 0.78,
        })
      );

      // Shoes & Lower Body (Kain Jarik wrap skirt for female guides, trousers for male guides)
      if (isFemale) {
        const kain = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 0.72, 10)), lowerMat);
        kain.position.y = 0.36;
        kain.castShadow = true;
        gRoot.add(kain);
      } else {
        [-0.13, 0.13].forEach((lx) => {
          const shoe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.1, 0.26)), shoeMat);
          shoe.position.set(lx, 0.05, 0.03);
          gRoot.add(shoe);

          const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.64, 0.22)), lowerMat);
          leg.position.set(lx, 0.4, 0);
          leg.castShadow = true;
          gRoot.add(leg);
        });
      }

      // Upper Body Group (breathing pivot)
      const upperBody = new THREE.Group();
      upperBody.position.y = 0.72;
      gRoot.add(upperBody);

      // Batik Torso
      const torso = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.7, 0.32)), shirtMaterial);
      torso.position.y = 0.35;
      torso.castShadow = true;
      upperBody.add(torso);

      // Selendang / Sash accent across shoulder
      const sash = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.14, 0.72, 0.35)),
        brassMat
      );
      sash.position.set(-0.14, 0.35, 0);
      sash.rotation.z = -0.25;
      upperBody.add(sash);

      // Left Arm (resting neatly)
      const leftArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.54, 0.16)), skinMat);
      leftArm.position.set(-0.37, 0.4, 0);
      leftArm.castShadow = true;
      upperBody.add(leftArm);

      // Right Arm Group (pivoted at shoulder for friendly wave & holding Pos prop)
      const rightArm = new THREE.Group();
      rightArm.position.set(0.37, 0.62, 0);
      upperBody.add(rightArm);

      const rightArmMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.54, 0.16)), skinMat);
      rightArmMesh.position.set(0, -0.22, 0);
      rightArmMesh.castShadow = true;
      rightArm.add(rightArmMesh);

      // Station-specific Prop in Right Hand
      if (stationId === 'gerbang') {
        // Welcome scroll / tongkat pemandu
        const scroll = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 0.46, 8)), brassMat);
        scroll.rotation.x = Math.PI / 3;
        scroll.position.set(0, -0.46, 0.18);
        rightArm.add(scroll);
      } else if (stationId === 'taman') {
        // Miniature motif board
        const board = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.34, 0.42, 0.04)), artworkMaterials.flora_melati);
        board.position.set(0, -0.44, 0.14);
        rightArm.add(board);
      } else if (stationId === 'sanggar') {
        // Golden Canting tool
        const handle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.35, 6)), woodMat);
        handle.rotation.x = Math.PI / 2.4;
        handle.position.set(0, -0.44, 0.18);
        rightArm.add(handle);
        const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.04, 0.08, 8)), brassMat);
        pot.position.set(0, -0.4, 0.35);
        rightArm.add(pot);
      } else if (stationId === 'studio') {
        // Wooden Painter's Palette for Studio Desain Mentor
        const palette = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 12)), woodMat);
        palette.rotation.x = Math.PI / 2.2;
        palette.position.set(0, -0.44, 0.16);
        rightArm.add(palette);
      } else {
        // Evaluation Clipboard / Plaque
        const clip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.4, 0.04)), darkWoodMat);
        clip.position.set(0, -0.44, 0.14);
        rightArm.add(clip);
      }

      // Head Group (Head + Hair/Traditional Headpiece + Eyes)
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 0.94, 0);
      upperBody.add(headGroup);

      const head = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.44, 0.44, 0.42)), skinMat);
      head.castShadow = true;
      headGroup.add(head);

      const eyeMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x1d1612 }));
      [-0.1, 0.1].forEach((ex) => {
        const eye = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.055, 0.065, 0.04)), eyeMat);
        eye.position.set(ex, 0.01, 0.21);
        headGroup.add(eye);
      });

      if (isFemale) {
        // Neat hair & traditional Sanggul bun with golden Tusuk Konde
        const hair = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.47, 0.2, 0.45)), hairMat);
        hair.position.set(0, 0.17, -0.02);
        headGroup.add(hair);

        const sanggul = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 10, 10)), hairMat);
        sanggul.position.set(0, 0.08, -0.26);
        headGroup.add(sanggul);

        const tusuk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 6)), brassMat);
        tusuk.rotation.z = Math.PI / 2;
        tusuk.position.set(0, 0.14, -0.26);
        headGroup.add(tusuk);
      } else if (stationId === 'gerbang') {
        // Traditional Javanese Blangkon cap
        const blangkon = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.24, 0.26, 0.18, 10)),
          artworkMaterials.kawung
        );
        blangkon.position.set(0, 0.2, -0.01);
        headGroup.add(blangkon);
        const mondolan = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.1, 8, 8)), artworkMaterials.kawung);
        mondolan.position.set(0, 0.16, -0.24);
        headGroup.add(mondolan);
      } else {
        // Hair + Batik Iket Headband (Sanggar artisan)
        const hair = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.47, 0.16, 0.45)), hairMat);
        hair.position.set(0, 0.19, -0.02);
        headGroup.add(hair);
        const iket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.48, 0.1, 0.46)), artworkMaterials.parang);
        iket.position.set(0, 0.12, 0);
        headGroup.add(iket);
      }

      // Clickable proxy hitbox on guardian so clicking the NPC opens/approaches the Pos
      const npcHitbox = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.95, 2.1, 0.95)),
        trackMat(new THREE.MeshBasicMaterial({ visible: false }))
      );
      npcHitbox.position.y = 1.05;
      npcHitbox.layers.set(1);
      npcHitbox.userData.stationId = stationId;
      gRoot.add(npcHitbox);
      clickableHitboxes.push(npcHitbox);

      group.add(gRoot);
      return { root: gRoot, upperBody, rightArm, headGroup };
    }

    const guardian = buildStationGuardian(id);

    // Interactive ring & beacon positioned toward plaza front (local +Z)
    const accentNum = new THREE.Color(cfg.accentHex).getHex();
    const ringMesh = createInteractiveFloorRing(accentNum);
    ringMesh.position.set(0, 0.08, 3.15);
    group.add(ringMesh);

    const beaconMesh = createFloatingBeacon(accentNum);
    beaconMesh.position.set(0, 2.25, 3.15);
    group.add(beaconMesh);

    // Simplified proxy hitbox for fast, accurate clicking/tapping
    const hitbox = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.2, 4.6, 7.2)),
      trackMat(new THREE.MeshBasicMaterial({ visible: false }))
    );
    hitbox.position.set(0, 2.2, 0.6);
    hitbox.layers.set(1);
    hitbox.userData.stationId = id;
    group.add(hitbox);
    clickableHitboxes.push(hitbox);

    scene.add(group);

    stationVisuals[id] = {
      id,
      group,
      ringMesh,
      beaconMesh,
      hitbox,
      guardian,
      position: new THREE.Vector3(wx, 0, wz),
    };
  }

  (['gerbang', 'taman', 'sanggar', 'galeri', 'studio'] as StationId[]).forEach(buildStation);

  // =========================================================================
  // 5. COMPOSITE 9-PART PROCEDURAL AVATAR SISWA
  // =========================================================================
  function buildAvatar(): AvatarRig {
    const root = new THREE.Group();
    root.position.set(0, 0, 2.4);

    const shadowPlane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.35, 1.35)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.58,
        })
      )
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.06;
    root.add(shadowPlane);

    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    const pantsMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.78 }));
    const batikShirtMat = artworkMaterials.parang;
    const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9a074, roughness: 0.65 }));
    const hairMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x241c17, roughness: 0.88 }));
    const satchelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x8b4d24, roughness: 0.7 }));

    const legGeo = trackGeo(new THREE.BoxGeometry(0.22, 0.62, 0.24));
    legGeo.translate(0, -0.31, 0);
    const leftLeg = new THREE.Mesh(legGeo, pantsMat);
    leftLeg.position.set(-0.14, 0.64, 0);
    leftLeg.castShadow = true;
    bodyGroup.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, pantsMat);
    rightLeg.position.set(0.14, 0.64, 0);
    rightLeg.castShadow = true;
    bodyGroup.add(rightLeg);

    const torso = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.74, 0.36)), batikShirtMat);
    torso.position.set(0, 1.0, 0);
    torso.castShadow = true;
    bodyGroup.add(torso);

    const satchel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.48, 0.18)), satchelMat);
    satchel.position.set(0, 1.02, -0.26);
    satchel.castShadow = true;
    bodyGroup.add(satchel);

    const armGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.58, 0.18));
    armGeo.translate(0, -0.26, 0);
    const leftArm = new THREE.Mesh(armGeo, skinMat);
    leftArm.position.set(-0.42, 1.32, 0);
    leftArm.castShadow = true;
    bodyGroup.add(leftArm);

    const rightArm = new THREE.Mesh(armGeo, skinMat);
    rightArm.position.set(0.42, 1.32, 0);
    rightArm.castShadow = true;
    bodyGroup.add(rightArm);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.62, 0);
    bodyGroup.add(headGroup);

    const head = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 0.48, 0.46)), skinMat);
    head.castShadow = true;
    headGroup.add(head);

    const hairCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.18, 0.5)), hairMat);
    hairCap.position.set(0, 0.22, -0.02);
    headGroup.add(hairCap);

    const iket = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.53, 0.11, 0.49)),
      artworkMaterials.kawung
    );
    iket.position.set(0, 0.13, 0);
    headGroup.add(iket);

    const eyeMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x1d1612 }));
    [-0.11, 0.11].forEach((ex) => {
      const eye = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.07, 0.04)), eyeMat);
      eye.position.set(ex, 0.0, 0.23);
      headGroup.add(eye);
    });

    scene.add(root);
    return { root, bodyGroup, leftLeg, rightLeg, leftArm, rightArm, headGroup };
  }

  const avatar = buildAvatar();

  // Click-to-Move Ground Target Ring
  const clickMarker = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(0.32, 0.48, 24)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xc58f2b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      })
    )
  );
  clickMarker.rotation.x = -Math.PI / 2;
  clickMarker.position.y = 0.075;
  clickMarker.visible = false;
  scene.add(clickMarker);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Movement & Game Loop State
  const keys: Record<string, boolean> = {};
  let joyX = 0;
  let joyZ = 0;
  let walkTarget: THREE.Vector3 | null = null;
  let currentNearby: StationId | null = null;
  let walkPhase = 0;
  let stepAccumulator = 0;
  let hoveredStation: StationId | null = null;

  const onKeyDown = (e: KeyboardEvent) => {
    if (
      document.activeElement &&
      (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')
    ) {
      return;
    }
    keys[e.code] = true;
    if (
      ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(
        e.code
      )
    ) {
      walkTarget = null;
      clickMarker.visible = false;
    }
  };

  const onKeyUp = (e: KeyboardEvent) => {
    keys[e.code] = false;
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  const handleResize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  };
  window.addEventListener('resize', handleResize);

  const clock = new THREE.Clock();
  let frameId = 0;
  let disposed = false;

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function updateWorld(delta: number, elapsed: number) {
    const dt = Math.min(delta, 0.08);

    let inputX = 0;
    let inputZ = 0;
    if (keys['KeyW'] || keys['ArrowUp']) inputZ -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) inputZ += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) inputX -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) inputX += 1;

    if (Math.abs(joyX) > 0.08 || Math.abs(joyZ) > 0.08) {
      inputX += joyX;
      inputZ += joyZ;
      walkTarget = null;
      clickMarker.visible = false;
    }

    let isMoving = false;
    const speed = 6.2;

    if (Math.abs(inputX) > 0.05 || Math.abs(inputZ) > 0.05) {
      _moveDir.set(inputX, 0, inputZ).normalize();
      isMoving = true;
    } else if (walkTarget) {
      _moveDir.subVectors(walkTarget, avatar.root.position);
      _moveDir.y = 0;
      const dist = _moveDir.length();
      if (dist > 0.25) {
        _moveDir.normalize();
        isMoving = true;
      } else {
        walkTarget = null;
        clickMarker.visible = false;
      }
    }

    if (isMoving) {
      avatar.root.position.x += _moveDir.x * speed * dt;
      avatar.root.position.z += _moveDir.z * speed * dt;

      // Clamp safely inside the gallery walls
      avatar.root.position.x = THREE.MathUtils.clamp(avatar.root.position.x, -16.8, 16.8);
      avatar.root.position.z = THREE.MathUtils.clamp(avatar.root.position.z, -16.8, 16.8);

      const targetAngle = Math.atan2(_moveDir.x, _moveDir.z);
      let angleDiff = targetAngle - avatar.root.rotation.y;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      avatar.root.rotation.y += angleDiff * (1 - Math.exp(-12 * dt));

      walkPhase += dt * 11;
      const swing = Math.sin(walkPhase) * 0.55;
      avatar.leftLeg.rotation.x = swing;
      avatar.rightLeg.rotation.x = -swing;
      avatar.leftArm.rotation.x = -swing * 0.7;
      avatar.rightArm.rotation.x = swing * 0.7;
      avatar.bodyGroup.position.y = Math.abs(Math.sin(walkPhase)) * 0.07;

      stepAccumulator += dt;
      if (stepAccumulator > 0.42) {
        stepAccumulator = 0;
        callbacks.onAvatarMoveStep?.();
      }
    } else {
      avatar.leftLeg.rotation.x = THREE.MathUtils.damp(avatar.leftLeg.rotation.x, 0, 12, dt);
      avatar.rightLeg.rotation.x = THREE.MathUtils.damp(avatar.rightLeg.rotation.x, 0, 12, dt);
      avatar.leftArm.rotation.x = THREE.MathUtils.damp(avatar.leftArm.rotation.x, 0, 12, dt);
      avatar.rightArm.rotation.x = THREE.MathUtils.damp(avatar.rightArm.rotation.x, 0, 12, dt);
      avatar.bodyGroup.position.y = THREE.MathUtils.damp(avatar.bodyGroup.position.y, 0, 12, dt);
    }

    // Smooth 3rd-person isometric camera follow inside gallery
    _desiredCamPos.set(avatar.root.position.x, 14.6, avatar.root.position.z + 15.2);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredCamPos.x, 5.5, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredCamPos.y, 5.5, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredCamPos.z, 5.5, dt);

    _camLookTarget.set(avatar.root.position.x, 1.0, avatar.root.position.z - 0.9);
    camera.lookAt(_camLookTarget);

    let closestStation: StationId | null = null;
    let closestDist = 4.6;

    (['gerbang', 'taman', 'sanggar', 'galeri', 'studio'] as StationId[]).forEach((sid, idx) => {
      const sv = stationVisuals[sid];
      sv.beaconMesh.rotation.y = elapsed * 1.4 + idx;
      sv.beaconMesh.position.y = 2.25 + Math.sin(elapsed * 2.4 + idx) * 0.2;

      const isHov = hoveredStation === sid;
      const targetScale = isHov ? 1.18 : 1.0;
      sv.ringMesh.scale.x = THREE.MathUtils.damp(sv.ringMesh.scale.x, targetScale, 10, dt);
      sv.ringMesh.scale.y = THREE.MathUtils.damp(sv.ringMesh.scale.y, targetScale, 10, dt);

      const dist = avatar.root.position.distanceTo(sv.position);
      const isPlayerClose = dist < closestDist;
      if (isPlayerClose) {
        closestDist = dist;
        closestStation = sid;
      }

      // Guardian NPC idle breathing & welcoming wave when student approaches
      sv.guardian.upperBody.position.y = 0.72 + Math.sin(elapsed * 2.2 + idx) * 0.02;
      sv.guardian.headGroup.rotation.y = Math.sin(elapsed * 1.1 + idx * 1.5) * 0.12;
      const targetWaveAngle = isPlayerClose ? -Math.PI * 0.65 + Math.sin(elapsed * 6.0) * 0.25 : -0.15;
      sv.guardian.rightArm.rotation.z = THREE.MathUtils.damp(
        sv.guardian.rightArm.rotation.z,
        targetWaveAngle,
        7,
        dt
      );
    });

    if (closestStation !== currentNearby) {
      currentNearby = closestStation;
      callbacks.onNearbyStationChange(closestStation);
    }

    if (clickMarker.visible) {
      const s = 0.85 + Math.sin(elapsed * 6) * 0.15;
      clickMarker.scale.set(s, s, 1);
    }
  }

  function tick() {
    if (disposed) return;
    const delta = clock.getDelta();
    const elapsed = clock.getElapsedTime();
    updateWorld(delta, elapsed);
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  tick();

  return {
    setTargetPosition(pos: THREE.Vector3 | null) {
      walkTarget = pos ? pos.clone() : null;
      if (walkTarget) {
        clickMarker.position.set(walkTarget.x, 0.075, walkTarget.z);
        clickMarker.visible = true;
      } else {
        clickMarker.visible = false;
      }
    },
    teleportNearStation(id: StationId) {
      const sv = stationVisuals[id];
      if (!sv) return;
      const approachOffset = new THREE.Vector3(0, 0, 0);
      if (id === 'gerbang') approachOffset.set(0, 0, 3.2);
      else if (id === 'taman') approachOffset.set(-3.2, 0, 0);
      else if (id === 'sanggar') approachOffset.set(3.2, 0, 0);
      else if (id === 'galeri') approachOffset.set(0, 0, -3.2);
      else if (id === 'studio') approachOffset.set(-2.3, 0, 2.3);

      const dest = sv.position.clone().add(approachOffset);
      walkTarget = dest;
      clickMarker.position.set(dest.x, 0.075, dest.z);
      clickMarker.visible = true;
    },
    markStationCompleted(id: StationId, completed: boolean) {
      const sv = stationVisuals[id];
      if (!sv) return;
      const mat = sv.beaconMesh.material as THREE.MeshStandardMaterial;
      const ringMat = sv.ringMesh.material as THREE.MeshBasicMaterial;
      if (completed) {
        mat.color.setHex(0x2d8a5b);
        mat.emissive.setHex(0x2d8a5b);
        ringMat.color.setHex(0x2d8a5b);
      } else {
        const accent = new THREE.Color(STATIONS[id].accentHex).getHex();
        mat.color.setHex(accent);
        mat.emissive.setHex(accent);
        ringMat.color.setHex(accent);
      }
    },
    setActiveInputVector(vx: number, vz: number) {
      joyX = vx;
      joyZ = vz;
    },
    setHoveredStation(id: StationId | null) {
      hoveredStation = id;
    },
    updateStudioEaselTexture(dataUrl?: string) {
      if (!dataUrl) {
        studioEaselMat.map = artworkTextures.ceplok_tumpal;
        studioEaselMat.needsUpdate = true;
        return;
      }
      const img = new Image();
      img.onload = () => {
        if (disposed) return;
        const tex = new THREE.Texture(img);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAniso;
        tex.needsUpdate = true;
        if (customEaselTexture) {
          customEaselTexture.dispose();
        }
        customEaselTexture = tex;
        studioEaselMat.map = tex;
        studioEaselMat.needsUpdate = true;
      };
      img.src = dataUrl;
    },
    raycastTargetClick(ndcX: number, ndcY: number) {
      _mouse.set(ndcX, ndcY);
      _raycaster.setFromCamera(_mouse, camera);
      _raycaster.layers.set(1);
      const hits = _raycaster.intersectObjects(clickableHitboxes, false);
      if (hits.length > 0) {
        const ud = hits[0].object.userData;
        if (ud.stationId) return { stationId: ud.stationId as StationId };
        if (ud.artworkId) return { artworkId: ud.artworkId as BatikArtworkId };
      }
      if (_raycaster.ray.intersectPlane(_groundPlane, _planeHit)) {
        _planeHit.x = THREE.MathUtils.clamp(_planeHit.x, -16.5, 16.5);
        _planeHit.z = THREE.MathUtils.clamp(_planeHit.z, -16.5, 16.5);
        return { groundPoint: _planeHit.clone() };
      }
      return {};
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', handleResize);
      if (customEaselTexture) customEaselTexture.dispose();
      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
      disposableTextures.forEach((t) => t.dispose());
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
