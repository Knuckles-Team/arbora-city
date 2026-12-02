// 3D scene with WebGPU / WebGL2 dual backend, day/night cycle, weather, water,
// night lighting, photo mode, and a 2D canvas schematic fallback.
//
// Three.js is a *peer* dependency — imported lazily so the engine can load
// without it.  The bundler injects Three.js at build time when a consumer
// installs it.

// ---------------------------------------------------------------------------
// Lazy Three.js import gate  (type-only at module level)
// ---------------------------------------------------------------------------

import * as THREE from 'three'

let _THREE: typeof import('three') | undefined;
const getThree = () => {
  if (!_THREE) {
    // Dynamic import so the module still parses when Three.js is absent.
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
    _THREE = (globalThis as any).THREE ?? null;
    if (!_THREE) {
      // eslint-disable-next-line no-async-promise-executor
      import('three').then(mod => { _THREE = mod; }).catch(() => { /* keep null */ });
    }
  }
  return _THREE;
};

// ---------------------------------------------------------------------------
// Type imports
// ---------------------------------------------------------------------------

import type { WorldState, RendererRef } from '../core/types.js';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type BackendKind = 'webgpu' | 'webgl2';

export interface SceneOptions {
  quality?: 'low' | 'medium' | 'high';
  reducedMotion?: boolean;
}

export interface Scene extends RendererRef {
  /** Switch active backend */
  setBackend(backend: BackendKind): boolean;
  /** Current backend name */
  readonly backend: BackendKind;
  /** Day/night factor  0 = full day  1 = full night */
  readonly nightFactor: number;
  /** Set weather (seeded) */
  setWeather(_wType: WeatherType, _seed: number): void;
  /** Take a photo and download PNG */
  takePhoto(maxLongSide?: number): Promise<void>;
}

export type WeatherType = 'clear' | 'rain' | 'fog';

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Create a 3D scene attached to *container*.
 *
 * Backend selection:
 *   1. Try WebGPU (primary).
 *   2. Fall back to WebGL2.
 *   3. Fall back to 2D canvas schematic when neither works.
 */
export function createScene(
  container: HTMLElement,
  world: WorldState,
  opts: SceneOptions = {},
): Scene {
  const { quality = 'medium', reducedMotion = false } = opts;

  // --- 1. Backend selection ------------------------------------------------

  let backend: BackendKind = 'webgl2'; // default
  if (typeof navigator !== 'undefined') {
    if (navigator.gpu) {
      backend = 'webgpu';
    } else if (hasWebGL2()) {
      backend = 'webgl2';
    }
  }

  // --- 2. Three.js availability check --------------------------------------

  const THREE = getThree();
  if (!THREE) {
    // No renderer library — use 2D canvas schematic fallback
    return create2DScene(container, world, opts);
  }

  // --- 3. Renderer ---------------------------------------------------------

  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  container.appendChild(canvas);

  let renderer: THREE.WebGLRenderer | null = null;

  if (backend === 'webgpu') {
    // WebGPURenderer is in three/examples ; try it; fall back gracefully.
    try {
      // @ts-expect-error — WebGPURenderer lives in three/examples/webgpu
      const mod = THREE.WebGPURenderer as { new (parameters?: Record<string, unknown>): THREE.WebGPURenderer };
      renderer = new mod({ canvas, powerPreference: 'high-performance' });
    } catch {
      backend = 'webgl2';
    }
  }

  if (!renderer || backend === 'webgl2') {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: quality !== 'low',
      alpha: false,
      powerPreference: 'high-performance',
    });
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = quality !== 'low';
  renderer.shadowMap.type = quality === 'high'
    ? THREE.PCFSoftShadowMap
    : THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  // --- 4. Scene, camera, lights -------------------------------------------

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 500);
  camera.position.set(30, 25, 30);
  camera.lookAt(0, 0, 0);

  // Lights — modulated by clock later
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffeedd, 1.0);
  dirLight.position.set(20, 30, 10);
  if (renderer.shadowMap.enabled) {
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    dirLight.shadow.camera.left = -60;
    dirLight.shadow.camera.right = 60;
    dirLight.shadow.camera.top = 40;
    dirLight.shadow.camera.bottom = -40;
    dirLight.shadow.camera.near = 1;
    dirLight.shadow.camera.far = 100;
  }
  scene.add(dirLight);

  const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x3a5f0b, 0.3);
  scene.add(hemiLight);

  // --- 5. Ground plane -----------------------------------------------------

  const groundGeo = new THREE.PlaneGeometry(200, 200);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x5a7247,
    roughness: 0.95,
    metalness: 0.0,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  scene.add(ground);

  // --- 6. Water surface with waves -----------------------------------------

  const waterGeo = new THREE.PlaneGeometry(200, 50, 64, 16);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x236fa3,
    transparent: true,
    opacity: 0.75,
    roughness: 0.2,
    metalness: 0.6,
    side: THREE.DoubleSide,
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0.01, 14); // WATER_Z area
  scene.add(water);

  // --- 7. Road network -----------------------------------------------------

  const ROAD_W = 2.6;
  const X_ROADS = [-50, -40, -30, -20, -10, 0, 10, 20, 30];
  const Z_ROADS = [-30, -20, -10, 0, 10, 20];

  const roadMat = new THREE.MeshStandardMaterial({
    color: 0x444444,
    roughness: 0.85,
    metalness: 0.0,
  });

  for (const x of X_ROADS) {
    const roadGeo = new THREE.PlaneGeometry(200, ROAD_W);
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(x, 0.005, 0);
    road.receiveShadow = true;
    scene.add(road);
  }
  for (const z of Z_ROADS) {
    const roadGeo = new THREE.PlaneGeometry(ROAD_W, 200);
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.005, z);
    road.receiveShadow = true;
    scene.add(road);
  }

  // --- 8. Sky & sun ---------------------------------------------------------

  const skyGeo = new THREE.SphereGeometry(200, 32, 16);
  const skyMat = new THREE.MeshBasicMaterial({
    color: 0x87ceeb,
    side: THREE.BackSide,
  });
  const sky = new THREE.Mesh(skyGeo, skyMat);
  scene.add(sky);

  const sunGeo = new THREE.SphereGeometry(2, 8, 8);
  const sunMat = new THREE.MeshBasicMaterial({ color: 0xfff4c4 });
  const sun = new THREE.Mesh(sunGeo, sunMat);
  scene.add(sun);

  // --- 9. Weather particles ------------------------------------------------

  const RAIN_COUNT = quality === 'low' ? 2000 : quality === 'medium' ? 8000 : 20000;
  const rainGeo = new THREE.BufferGeometry();
  const rainPositions = new Float32Array(RAIN_COUNT * 3);
  const rainVelocities = new Float32Array(RAIN_COUNT);
  for (let i = 0; i < RAIN_COUNT; i++) {
    rainPositions[i * 3] = (Math.random() - 0.5) * 200;
    rainPositions[i * 3 + 1] = Math.random() * 60;
    rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 200;
    rainVelocities[i] = 0.5 + Math.random() * 0.5;
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.PointsMaterial({
    color: 0xaabbcc,
    size: 0.15,
    transparent: true,
    opacity: 0.5,
  });
  const rainPoints = new THREE.Points(rainGeo, rainMat);
  rainPoints.visible = false;
  scene.add(rainPoints);

  // Fog
  scene.fog = new THREE.Fog(0x87ceeb, 40, 120);

  // --- 10. Night lights (street lamps, window emissives) --------------------

  const nightLights: { lamp: THREE.PointLight; target: THREE.Object3D }[] = [];

  function addStreetLamp(x: number, z: number): void {
    // Pole
    const poleGeo = new (THREE as any).CylinderGeometry(0.05, 0.05, 1.5, 4);
    const poleMat = new (THREE as any).MeshStandardMaterial({ color: 0x333333 });
    const pole = new (THREE as any).Mesh(poleGeo, poleMat);
    pole.position.set(x, 0.75, z);
    scene.add(pole);

    // Light
    const lamp = new (THREE as any).PointLight(0xffdd88, 0, 8, 2);
    lamp.position.set(x, 1.5, z);
    scene.add(lamp);

    // Emissive bulb mesh
    const bulbGeo = new (THREE as any).SphereGeometry(0.08, 6, 6);
    const bulbMat = new (THREE as any).MeshBasicMaterial({ color: 0xffdd88 });
    const bulb = new (THREE as any).Mesh(bulbGeo, bulbMat);
    bulb.position.copy(lamp.position);
    scene.add(bulb);

    nightLights.push({ lamp, target: bulb });
  }

  // Place lamps along roads (one per intersection roughly)
  for (const x of X_ROADS) {
    for (const z of Z_ROADS) {
      if (Math.random() > 0.4) continue; // sparse
      addStreetLamp(x + ROAD_W / 2 + 0.3, z);
    }
  }

  // --- 11. Weather state -----------------------------------------------------

  let weather: WeatherType = 'clear';
  let seed = 42;

  // --- 12. Night factor (precomputed) ----------------------------------------

  const nightFactor = computeNightFactor(world.clock, world.timeScale);

  return buildScene(container, {
    renderer,
    scene,
    camera,
    world,
    canvas,
    backend,
    quality,
    reducedMotion,
    nightFactor,
    onResize: (w: number, h: number) => {
      renderer!. setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    onRender: (dt: number) => {
      updateLights(dt, world, ambientLight, dirLight, hemiLight, sky, sun, sunMat, scene);
      updateWater(water, dt, world);
      updateRain(rainPoints, rainPositions, rainVelocities, dt, weather, seed);
      updateNightLights(nightLights, nightFactor, dt);
      renderer!.render(scene, camera);
    },
    weather: { value: 'clear' as WeatherType, seed: 42 },
    rainPoints: rainPoints,
    rainPositions: rainPositions,
    rainVelocities: rainVelocities,
    rainMat: rainMat,
    dirLight: dirLight,
    sun: sun,
    sunMat: sunMat,
    skyColor: scene.background!,
    nightLights: nightLights,
    waterMesh: water,
  });
}

// ---------------------------------------------------------------------------
// Internal scene descriptor — passed through the chain of modules
// ---------------------------------------------------------------------------

interface SceneDescriptor {
  renderer: THREE.WebGLRenderer | null;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  world: WorldState;
  canvas: HTMLCanvasElement;
  backend: BackendKind;
  quality: 'low' | 'medium' | 'high';
  reducedMotion: boolean;
  nightFactor: number;
  onResize(w: number, h: number): void;
  onRender(dt: number): void;
  weather: { value: WeatherType; seed: number };
  rainPoints: THREE.Points;
  rainPositions: Float32Array;
  rainVelocities: Float32Array;
  rainMat: THREE.PointsMaterial;
  dirLight: THREE.DirectionalLight;
  sun: THREE.Mesh;
  sunMat: THREE.MeshBasicMaterial;
  skyColor: THREE.Color;
  nightLights: { lamp: THREE.PointLight; target: THREE.Object3D }[];
  waterMesh: THREE.Mesh;
}

function buildScene(container: HTMLElement, desc: SceneDescriptor): Scene {
  const { renderer, scene, camera, world, canvas, backend, quality, reducedMotion, nightFactor, onResize, onRender, weather, rainPoints, rainPositions, rainVelocities, rainMat, dirLight, sun, sunMat, skyColor, nightLights, waterMesh } = desc;
  // Local bindings (prefixed) for functions that reference them
  const _weather = weather;
  const _rainPoints = rainPoints;
  const _rainMat = rainMat;
  const _skyColor = skyColor;
  // Unused here — passed to functions as params
  void dirLight; void sun; void sunMat;
  void nightLights; void waterMesh;
  void rainPositions; void rainVelocities;

  // --- Resize ----------------------------------------------------------------
  onResize(container.clientWidth, container.clientHeight);

  // --- 2D schematic fallback ------------------------------------------------
  let schematic2D: { render: (dt: number) => void } | null = null;

  function fallbackTo2D(): void {
    scene.clear();
    renderer!.dispose();
    container.innerHTML = '';
    const sc = create2DScene(container, world, { quality, reducedMotion });
    schematic2D = sc as any;
  }

  // If no renderer actually created, switch
  if (!renderer) {
    fallbackTo2D();
  }

  // --- Night factor ----------------------------------------------------------
  let _nightFactor = nightFactor;

  // --- Weather state ---------------------------------------------------------
  function updateWeather(): void {
    if (_weather.value === 'rain') {
      _rainPoints.visible = true;
      _rainMat.opacity = 0.5;
      scene.fog = new THREE.Fog(_skyColor.getHex(), 20, 60);
    } else if (_weather.value === 'fog') {
      _rainPoints.visible = false;
      scene.fog = new THREE.Fog(_skyColor.getHex(), 10, 35);
    } else {
      _rainPoints.visible = false;
      scene.fog = new THREE.Fog(_skyColor.getHex(), 40, 120);
    }
  }
  updateWeather();

  // --- API object ------------------------------------------------------------
  const sceneObj: Scene = {
    get backend() { return backend; },
    get nightFactor() { return _nightFactor; },

    render(dt: number): void {
      if (schematic2D) { schematic2D.render(dt); return; }
      _nightFactor = computeNightFactor(world.clock, world.timeScale);
      onRender(dt);
    },

    focus(x: number, z: number): void {
      const dx = camera.position.x - x;
      const dz = camera.position.z - z;
      camera.position.x = x + dx * 0.3;
      camera.position.z = z + dz * 0.3;
      camera.position.y = Math.max(10, camera.position.y * 0.7);
      camera.lookAt(x, 0, z);
    },

    overview(): void {
      camera.position.set(30, 25, 30);
      camera.lookAt(0, 0, 0);
    },

    setSelected(hit: { kind: string; id: string } | null): void {
      if (!hit) return;
      // Selection handled by buildings module (TODO: implement)
    },

    say(_characterId: string, _text: string): void {
      // Placeholder — speech bubble rendering delegated to UI layer
    },

    onResize(w: number, h: number): void {
      onResize(w, h);
    },

    dispose(): void {
      renderer?.dispose();
      schematic2D = null;
    },

    setBackend(b: BackendKind): boolean {
      if (b === backend) return true;
      // Re-initialise with new backend — simple approach: full rebuild
      // In production you'd swap contexts; this is a clean-slate fallback.
      if (b === 'webgpu' && navigator.gpu) {
        // Already tried; keep current
        return false;
      }
      if (b === 'webgl2' && hasWebGL2()) {
        // Would swap renderer — for now return false (no live swap supported)
        return false;
      }
      return false;
    },

    setWeather(w: WeatherType, s: number): void {
      _weather.value = w;
      _weather.seed = s;
      updateWeather();
    },

    async takePhoto(_maxLongSide = 4096): Promise<void> {
      if (schematic2D) return;
      const currentPR = renderer!.getPixelRatio();
      // Render a clean frame
      onRender(0);
      renderer!.setPixelRatio(1);
      renderer!.render(scene, camera);
      // Export canvas to PNG
      canvas.toBlob(blob => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `arbora-city-photo-${Date.now()}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }, 'image/png');
      renderer!.setPixelRatio(currentPR);
    },
  };

  return sceneObj;
}

// ---------------------------------------------------------------------------
// Lighting / day-night cycle
// ---------------------------------------------------------------------------

/**
 * Night factor from 0 (full day) → 1 (full night).
 * Uses the in-game clock; transitions at sunset/sunrise.
 */
export function computeNightFactor(clock: number, _timeScale: number): number {
  // Sunset: 18h, sunrise: 6h (in-game seconds)
  const sunset = 18 * 3600;
  const sunrise = 6 * 3600;

  if (clock >= sunset && clock <= 24 * 3600) {
    // Sunset → midnight: 0 → 1
    const t = (clock - sunset) / ((24 * 3600) - sunset);
    return smoothstep(t);
  }
  if (clock >= 0 && clock <= sunrise) {
    // Midnight → sunrise: 1 → 0
    const t = clock / sunrise;
    return 1 - smoothstep(t);
  }
  // Daytime
  return 0;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

/**
 * Update lights each frame based on the clock.
 */
function updateLights(
  _dt: number,
  world: WorldState,
  ambientLight: THREE.AmbientLight | undefined,
  dirLight: THREE.DirectionalLight | undefined,
  hemiLight: THREE.HemisphereLight | undefined,
  sky: THREE.Mesh | undefined,
  sun: THREE.Mesh | undefined,
  sunMat: THREE.MeshBasicMaterial | undefined,
  sceneRef: THREE.Scene | undefined,
): void {
  // Access global THREE — called only when renderer exists (checked at call site)
  const THREE = getThree();
  if (!THREE) return;

  const night = computeNightFactor(world.clock, world.timeScale);

  // Ambient dims at night
  const ambientIntensity = 0.4 * (1 - night * 0.7);
  if (ambientLight) ambientLight.intensity = ambientIntensity;

  // Directional sun dims and shifts color
  const sunIntensity = 1.0 * (1 - night * 0.85);
  const sunR = 1.0 - night * 0.4;
  const sunG = 0.93 - night * 0.5;
  const sunB = 0.87 - night * 0.6;
  if (dirLight) {
    dirLight.intensity = sunIntensity;
    dirLight.color.setRGB(sunR, sunG, sunB);
  }

  // Hemisphere light shifts
  if (hemiLight) hemiLight.intensity = 0.3 * (1 - night * 0.6);

  // Sky color
  const skyDay = new THREE.Color(0x87ceeb);
  const skyNight = new THREE.Color(0x0a0a2e);
  const skyColor = skyDay.lerp(skyNight, night);
  if (sceneRef?.background) (sceneRef.background as THREE.Color).copy(skyColor);
  if (sky && sky.material) { (sky.material as THREE.MeshBasicMaterial).color.copy(skyColor); }

  // Fog color follows sky
  if (sceneRef?.fog) sceneRef.fog.color.copy(skyColor);

  // Sun position follows clock arc
  if (sun) {
    const dayProgress = world.clock / 86400;
    const angle = dayProgress * Math.PI * 2 - Math.PI / 2;
    const sunAlt = Math.sin(angle);
    sun.position.set(50 * Math.cos(angle), 50 * sunAlt, 20);
    sun.visible = sunAlt > -0.2;
    if (sunMat) sunMat.color.setRGB(sunR * 255, sunG * 255, sunB * 255);
  }
}

// ---------------------------------------------------------------------------
// Water surface with waves
// ---------------------------------------------------------------------------

const WATER_Z = 24;

function updateWater(water: THREE.Mesh, _dt: number, world: WorldState): void {
  const THREE = getThree();
  if (!THREE) return;

  const positions = water.geometry.getAttribute('position');
  const count = positions.count;
  const t = world.clock / 1000;
  const speed = 0.6;
  const amp = 0.12;

  for (let i = 0; i < count; i++) {
    const x = positions.getX(i);
    const z = positions.getY(i); // plane geometry: y is local Z after rotation

    // Combine two sine waves for natural look
    const wave = Math.sin(x * 0.3 + t * speed) * amp
               + Math.sin(z * 0.5 + t * speed * 0.7) * amp * 0.6;

    // Shoreline foam: reduce wave near WATER_Z edge
    const localZ = z + 14; // offset back to world Z
    if (localZ > WATER_Z - 2 && localZ < WATER_Z + 2) {
      const foamFactor = 1 - Math.abs(localZ - WATER_Z) / 2;
      positions.setZ(i, wave + foamFactor * 0.15);
    } else {
      positions.setZ(i, wave);
    }
  }
  positions.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// Rain particles
// ---------------------------------------------------------------------------

function updateRain(
  rainPoints: THREE.Points,
  positions: Float32Array,
  velocities: Float32Array,
  _dt: number,
  _weather: WeatherType,
  _seed: number,
): void {
  if (_weather !== 'rain' || !rainPoints.visible) return;

  for (let i = 0; i < positions.length / 3; i++) {
    let y = positions[i * 3 + 1];
    y -= velocities[i] * 40 * _dt;

    if (y < 0) {
      y = 40 + Math.random() * 20;
      positions[i * 3] = (Math.random() - 0.5) * 200;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 200;
    }
    positions[i * 3 + 1] = y;
  }
  (rainPoints.geometry as THREE.BufferGeometry).attributes.position.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// Night lights (street lamps)
// ---------------------------------------------------------------------------

function updateNightLights(
  lights: { lamp: THREE.PointLight; target: THREE.Object3D }[],
  nightFactor: number,
  dt: number,
): void {
  const targetIntensity = nightFactor * 1.5;

  for (const { lamp, target } of lights) {
    lamp.intensity += (targetIntensity - lamp.intensity) * Math.min(1, dt * 4);
    // Flicker slightly
    lamp.intensity *= 0.98 + Math.random() * 0.04;
    target.visible = lamp.intensity > 0.05;
  }
}

// ---------------------------------------------------------------------------
// 2D Canvas Schematic Fallback
// ---------------------------------------------------------------------------

/**
 * Create a 2D canvas schematic when WebGL is unavailable.
 * Renders the city graph with buildings as rectangles, characters as circles,
 * and roads as lines.
 */
function create2DScene(
  container: HTMLElement,
  world: WorldState,
  opts: SceneOptions,
): Scene {
  const { reducedMotion: _reducedMotion = false } = opts;
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.style.background = '#f5f5f0';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d')!;
  if (!ctx) {
    // Absolute fallback: just an error div
    const err = document.createElement('div');
    err.style.cssText = 'display:flex;align-items:center;justify-content:center;height:100%;color:#666;font-family:sans-serif';
    err.textContent = '2D renderer unavailable — no Canvas 2D context.';
    container.appendChild(err);
    return makeNoOpScene();
  }

  let scale = 4;
  let offsetX = 60;
  let offsetY = 60;

  function resize(): void {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = container.clientWidth * dpr;
    canvas.height = container.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = Math.min(container.clientWidth / 140, container.clientHeight / 80) * 3;
    offsetX = (container.clientWidth - 140 * scale) / 2;
    offsetY = (container.clientHeight - 80 * scale) / 2;
  }
  resize();

  const ro = new ResizeObserver(resize);
  ro.observe(container);

  function render2D(_dt: number): void {
    const w = container.clientWidth;
    const h = container.clientHeight;
    ctx.clearRect(0, 0, w, h);

    // Background
    ctx.fillStyle = '#f5f5f0';
    ctx.fillRect(0, 0, w, h);

    const cx = (x: number) => offsetX + (x + 70) * scale;
    const cy = (z: number) => offsetY + (z + 35) * scale;

    // Roads
    ctx.strokeStyle = '#bbb';
    ctx.lineWidth = 2;
    for (const x of X_ROADS) {
      ctx.beginPath();
      ctx.moveTo(cx(x), cy(-35));
      ctx.lineTo(cx(x), cy(30));
      ctx.stroke();
    }
    for (const z of Z_ROADS) {
      ctx.beginPath();
      ctx.moveTo(cx(-70), cy(z));
      ctx.lineTo(cx(70), cy(z));
      ctx.stroke();
    }

    // Water
    ctx.fillStyle = 'rgba(35,111,163,0.3)';
    ctx.fillRect(cx(-70), cy(WATER_Z), 140 * scale, cy(WATER_Z + 15) - cy(WATER_Z));

    // Buildings
    for (const b of Object.values(world.buildings)) {
      const bx = cx(b.x - (b.w || 7) / 2);
      const bz = cy(b.z - (b.d || 7) / 2);
      const bw = (b.w || 7) * scale;
      const bh = (b.d || 7) * scale;

      // Building body
      ctx.fillStyle = '#' + (b.color || 0x888888).toString(16).padStart(6, '0');
      ctx.fillRect(bx, bz, bw, bh);

      // Border
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, bz, bw, bh);

      // Name
      ctx.fillStyle = '#222';
      ctx.font = `${Math.max(8, scale * 1.5)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(b.name, bx + bw / 2, bz - 3);

      // Economic health tint
      if (b.category === 'connector') {
        ctx.fillStyle = `rgba(255,255,255,0.15)`;
        ctx.fillRect(bx, bz, bw, bh * 0.25);
      }

      // Flash indicator
      if (b.flash > 0) {
        ctx.fillStyle = `rgba(255,0,0,${b.flash * 0.6})`;
        ctx.fillRect(bx, bz, bw, bh);
      }
    }

    // Characters
    for (const ch of world.characters) {
      const chx = cx(ch.pos.x);
      const chy = cy(ch.pos.z);
      const hue = Math.round(ch.hue * 360);

      ctx.beginPath();
      ctx.arc(chx, chy, 4, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${hue}, 70%, 55%)`;
      ctx.fill();
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 1;
      ctx.stroke();

      // State indicator
      if (ch.state === 'working') {
        ctx.fillStyle = '#ff0';
        ctx.beginPath();
        ctx.arc(chx + 5, chy - 5, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Legend
    ctx.fillStyle = '#666';
    ctx.font = '11px monospace';
    ctx.textAlign = 'left';
    const night = isNight(world.clock);
    ctx.fillText(`Day ${world.day}  ${formatTime(world.clock)}  ${night ? '🌙 Night' : '☀ Day'}  ${opts.quality || 'medium'}`, 8, 16);
  }

  return makeSceneWithRender(
    canvas,
    () => {
      render2D(0);
    },
    () => ro.disconnect(),
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function hasWebGL2(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

function formatTime(clock: number): string {
  const h = Math.floor(clock / 3600);
  const m = Math.floor((clock % 3600) / 60);
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

function isNight(clock: number): boolean {
  const NIGHT_START = 21 * 3600;
  const NIGHT_END = 6 * 3600;
  return clock >= NIGHT_START || clock < NIGHT_END;
}

/**
 * X/Z roads — duplicated from layout.ts for 2D fallback independence.
 */
const X_ROADS = [-50, -40, -30, -20, -10, 0, 10, 20, 30];
const Z_ROADS = [-30, -20, -10, 0, 10, 20];

/** Make a no-op scene when even 2D canvas fails. */
function makeNoOpScene(): Scene {
  return {
    render: () => {},
    focus: () => {},
    overview: () => {},
    setSelected: () => {},
    say: () => {},
    onResize: () => {},
    dispose: () => {},
    setBackend: () => false,
    get backend() { return 'none' as BackendKind; },
    get nightFactor() { return 0; },
    setWeather: () => {},
    takePhoto: async () => {},
  };
}

/** Helper to build a Scene from a render function. */
function makeSceneWithRender(
  canvas: HTMLCanvasElement,
  renderFn: (dt: number) => void,
  cleanup: () => void,
): Scene {
  let nightFactor = 0;
  return {
    get backend() { return 'canvas2d' as BackendKind; },
    get nightFactor() { return nightFactor; },
    render(dt: number) {
      nightFactor = nightFactor; // keep type consistent
      renderFn(dt);
    },
    focus: () => {},
    overview: () => {},
    setSelected: () => {},
    say: () => {},
    onResize(w: number, h: number) {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    },
    dispose: () => { cleanup(); },
    setBackend: () => false,
    setWeather: () => {},
    takePhoto: async () => {
      // Can still export 2D canvas as PNG
      canvas.toBlob(blob => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `arbora-city-schematic-${Date.now()}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }, 'image/png');
    },
  };
}

// --- Re-exports ---------------------------------------------------------------
// computeNightFactor already exported above via `export function`