import * as THREE from 'three';
THREE.Cache.enabled = true;
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { validateCues, cueAt } from './engine.js';
import { PresenceMotion } from './presence.js';
import { FaceAppearance, appearanceConfig } from './appearance.js';

const ALL_VISEMES = [
  'viseme_AA',
  'viseme_E',
  'viseme_I',
  'viseme_O',
  'viseme_U',
  'viseme_PP',
  'viseme_FF',
  'viseme_TH',
  'viseme_DD',
  'viseme_KK',
  'viseme_CH',
  'viseme_SS',
  'viseme_NN',
  'viseme_RR',
  'viseme_SIL',
];

// Asset contract is documented in ASSET_SPEC.md. No synthetic human geometry.
export class ExaminerAvatar {
  constructor(host, { persona, onStatus = () => {}, reducedMotion = false, enableAnxietySimulator = true, onAnxietyCue = null } = {}) {
    this.host = host;
    this.persona = persona;
    this.presence = new PresenceMotion(persona, Math.random, { enableAnxietySimulator });
    this.onStatus = onStatus;
    this.reducedMotion = reducedMotion;
    this.onAnxietyCue = onAnxietyCue;
    this.lastAnxietyCue = { type: 'receptive', label: 'Attentively listening...', icon: '👂' };
    this.state = 'idle';
    this.meshes = [];
    this.cues = [];
    this.audio = null;
    this.elapsed = 0;
    this.nextBlink = 2;
    this.disposed = false;
    this.generation = 0;
    this.actions = {};
    this.mapping = {};
    this.bones = {};
    this.armBaseQuaternions = {};

    this.scene = new THREE.Scene();
    // Warm dark studio atmosphere matching the architectural oak and acoustic wall
    this.scene.background = new THREE.Color('#191c21');

    this.camera = new THREE.PerspectiveCamera(35, 1, 0.05, 100);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.host.appendChild(this.renderer.domElement);

    // Warm ambient and studio key lights
    this.scene.add(new THREE.HemisphereLight(0xe8f0fa, 0x6e6255, 1.4));
    const key = new THREE.DirectionalLight(0xfff5ea, 3.4);
    key.position.set(-2.8, 3.8, 3.8);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -2;
    key.shadow.camera.right = 2;
    key.shadow.camera.top = 2;
    key.shadow.camera.bottom = -2;
    key.shadow.normalBias = 0.012;
    key.shadow.radius = 2.0;
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0xe4eeff, 1.2);
    fill.position.set(2.8, 2.2, 2.0);
    this.scene.add(fill);

    this.appearance = new FaceAppearance(this.renderer, this.scene);
    this.appearanceMode = appearanceConfig.defaultMode;
    this.appearance.setMode(this.appearanceMode);

    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(host);
    this.resize();

    this.clock = new THREE.Clock();
    this.renderer.setAnimationLoop(() => this.tick());
  }

  resize() {
    const w = this.host.clientWidth,
      h = this.host.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, true);
  }

  async load(
    url,
    {
      morphMap = {},
      headBone = 'Head',
      clips = { idle: 'Idle', speaking: 'Speaking', listening: 'Listening' },
      cameraPosition,
      cameraTarget,
      headAxes,
    } = {}
  ) {
    const generation = ++this.generation;
    this.onStatus('Loading 3D character…');
    let gltf;
    if (url === 'rocketbox:prototype') {
      const { createOffice } = await import('./rocketbox.js');
      const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
      const modelPath = (base.endsWith('/') ? base : base + '/') + 'assets/evelyn-prototype.glb';
      gltf = await new GLTFLoader().loadAsync(modelPath);
      if (!this.disposed && !this.office) this.office = createOffice(this.scene);
    } else {
      gltf = await new GLTFLoader().loadAsync(url);
    }
    if (this.disposed || generation !== this.generation) {
      this.release(gltf.scene);
      return;
    }
    this.clearModel();
    this.model = gltf.scene;
    this.scene.add(this.model);
    this.mapping = morphMap;

    this.bones = {};
    this.armBaseQuaternions = {};
    this.model.traverse(n => {
      if (n.isMesh) {
        n.frustumCulled = false;
        n.castShadow = true;
        n.receiveShadow = true;
        if (n.morphTargetDictionary) this.meshes.push(n);
      }
      if (n.isBone) {
        this.bones[n.name] = n;
        this.armBaseQuaternions[n.name] = n.quaternion.clone();
      }
    });

    this.headAxes = headAxes ?? { pitch: [1, 0, 0], yaw: [0, 1, 0] };
    this.head = this.model.getObjectByName(headBone);
    this.headBase = this.head?.quaternion.clone();
    this.baseY = this.model.position.y;
    this.mixer = new THREE.AnimationMixer(this.model);

    // Apply natural relaxed seated posture on desk blotter
    this.applyRelaxedDeskHandsPose();

    for (const [state, name] of Object.entries(clips)) {
      const clip = THREE.AnimationClip.findByName(gltf.animations, name);
      if (clip) this.actions[state] = this.mixer.clipAction(clip);
    }

    const box = new THREE.Box3().setFromObject(this.model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const radius = Math.max(size.x, size.y, size.z, 0.1);
    this.camera.position.fromArray(cameraPosition ?? [center.x, center.y + size.y * 0.12, center.z + radius * 1.8]);
    this.camera.lookAt(new THREE.Vector3().fromArray(cameraTarget ?? [center.x, center.y + size.y * 0.1, center.z]));

    this.appearance.register(this.model);
    this.setAppearance(this.appearanceMode);
    this.setState(this.state);

    const names = new Set(this.meshes.flatMap(m => Object.keys(m.morphTargetDictionary)));
    const required = ['eyeBlinkLeft', 'eyeBlinkRight', 'mouthSmileLeft', 'mouthSmileRight'];
    this.missingMorphs = required.filter(k => !names.has(this.mapping[k] ?? k));
    this.onStatus(
      this.missingMorphs.length
        ? `3D loaded · missing facial controls: ${this.missingMorphs.join(', ')}`
        : '3D character loaded · Ready for practice'
    );
  }

  setAppearance(mode) {
    this.appearanceMode = mode;
    this.appearance.setMode(mode);
  }

  setView(closeup) {
    const v = closeup ? appearanceConfig.closeup : appearanceConfig.interview;
    this.camera.position.fromArray(v.position);
    this.camera.lookAt(new THREE.Vector3(...v.target));
    this.camera.fov = v.fov;
    this.camera.updateProjectionMatrix();
  }

  /**
   * Poses the examiner's arms and hands in a natural, calm, professional seated posture.
   * Both hands rest flat and relaxed on the dark leather desk blotter in front of her,
   * spaced naturally (~12–14 cm between hands), with gentle finger curves and thumbs tucked.
   */
  applyRelaxedDeskHandsPose() {
    if (!this.bones) return;
    const b = this.bones;
    const base = this.armBaseQuaternions;

    const reset = name => {
      if (b[name] && base[name]) {
        b[name].quaternion.copy(base[name]);
      }
    };

    // 1. Left arm: bring comfortably inward towards blotter, hand flat
    if (b['Bip01_L_UpperArm']) {
      reset('Bip01_L_UpperArm');
      b['Bip01_L_UpperArm'].rotateY(0.12);
      b['Bip01_L_UpperArm'].rotateZ(-0.06);
    }
    if (b['Bip01_L_Forearm']) {
      reset('Bip01_L_Forearm');
      b['Bip01_L_Forearm'].rotateY(0.04);
      b['Bip01_L_Forearm'].rotateZ(0.02);
    }
    if (b['Bip01_L_Hand']) {
      reset('Bip01_L_Hand');
      b['Bip01_L_Hand'].rotateZ(-0.08);
      b['Bip01_L_Hand'].rotateX(-0.12);
      b['Bip01_L_Hand'].rotateY(-0.05);
    }

    // 2. Right arm: symmetrical inward positioning on blotter, hand flat
    if (b['Bip01_R_UpperArm']) {
      reset('Bip01_R_UpperArm');
      b['Bip01_R_UpperArm'].rotateY(-0.12);
      b['Bip01_R_UpperArm'].rotateZ(-0.06);
    }
    if (b['Bip01_R_Forearm']) {
      reset('Bip01_R_Forearm');
      b['Bip01_R_Forearm'].rotateY(-0.04);
      b['Bip01_R_Forearm'].rotateZ(0.02);
    }
    if (b['Bip01_R_Hand']) {
      reset('Bip01_R_Hand');
      b['Bip01_R_Hand'].rotateZ(-0.08);
      b['Bip01_R_Hand'].rotateX(0.12);
      b['Bip01_R_Hand'].rotateY(0.05);
    }

    // 3. Thumbs: tuck inward naturally alongside the index fingers (no flare!)
    if (b['Bip01_L_Finger0']) {
      reset('Bip01_L_Finger0');
      b['Bip01_L_Finger0'].rotateZ(0.28);
      b['Bip01_L_Finger0'].rotateY(-0.18);
    }
    if (b['Bip01_R_Finger0']) {
      reset('Bip01_R_Finger0');
      b['Bip01_R_Finger0'].rotateZ(0.28);
      b['Bip01_R_Finger0'].rotateY(0.18);
    }

    // 4. Align fingers 2, 3, 4 smoothly (counteract default splay)
    if (b['Bip01_L_Finger2']) {
      reset('Bip01_L_Finger2');
      b['Bip01_L_Finger2'].rotateX(0.16);
      b['Bip01_L_Finger2'].rotateY(0.08);
    }
    if (b['Bip01_L_Finger3']) {
      reset('Bip01_L_Finger3');
      b['Bip01_L_Finger3'].rotateX(0.22);
      b['Bip01_L_Finger3'].rotateY(0.12);
    }
    if (b['Bip01_L_Finger4']) {
      reset('Bip01_L_Finger4');
      b['Bip01_L_Finger4'].rotateX(0.42);
      b['Bip01_L_Finger4'].rotateY(0.20);
    }

    if (b['Bip01_R_Finger2']) {
      reset('Bip01_R_Finger2');
      b['Bip01_R_Finger2'].rotateX(-0.16);
      b['Bip01_R_Finger2'].rotateY(-0.08);
    }
    if (b['Bip01_R_Finger3']) {
      reset('Bip01_R_Finger3');
      b['Bip01_R_Finger3'].rotateX(-0.22);
      b['Bip01_R_Finger3'].rotateY(-0.12);
    }
    if (b['Bip01_R_Finger4']) {
      reset('Bip01_R_Finger4');
      b['Bip01_R_Finger4'].rotateX(-0.42);
      b['Bip01_R_Finger4'].rotateY(-0.20);
    }

    // 5. Relax knuckles across both hands so fingers lie smoothly against the blotter
    for (let f = 1; f <= 4; f++) {
      for (const side of ['L', 'R']) {
        const b1 = b[`Bip01_${side}_Finger${f}1`];
        const b2 = b[`Bip01_${side}_Finger${f}2`];
        if (b1) {
          reset(`Bip01_${side}_Finger${f}1`);
          b1.rotateZ(-0.08);
        }
        if (b2) {
          reset(`Bip01_${side}_Finger${f}2`);
          b2.rotateZ(-0.04);
        }
      }
    }
  }

  applyClaspedHandsPose() {
    this.applyRelaxedDeskHandsPose();
  }

  setState(state) {
    this.state = state;
    const next = this.actions[state] ?? this.actions.idle;
    if (next && next !== this.current) {
      next.reset().fadeIn(0.25).play();
      this.current?.fadeOut(0.25);
      this.current = next;
    }
  }

  setPersona(persona) {
    this.persona = persona;
    const wasAnxiety = this.presence?.anxietySimulatorEnabled;
    this.presence = new PresenceMotion(persona, Math.random, { enableAnxietySimulator: wasAnxiety });
  }

  setAnxietySimulator(enabled) {
    this.presence?.setAnxietySimulator(enabled);
  }

  getAnxietyCue() {
    return this.lastAnxietyCue || { type: 'receptive', label: 'Attentively listening...', icon: '👂' };
  }

  // Pass exact playback audio, not wall-clock time. Viseme data must correspond to this audio.
  setSpeech(audio, cues) {
    const validated = validateCues(cues);
    this.clearSpeech();
    this.cues = validated;
    this.audio = audio;
  }

  clearSpeech() {
    for (const shape of new Set(this.cues.map(c => c.shape))) this.applyMorph(shape, 0, 1);
    for (const v of ALL_VISEMES) this.applyMorph(v, 0, 1);
    this.applyMorph('browInnerUp', 0, 1);
    this.audio = null;
    this.cues = [];
  }

  applyMorph(key, value, dt) {
    let name =
      this.mapping[key] ||
      this.mapping[key.toUpperCase()] ||
      this.mapping[key.toLowerCase()] ||
      key;

    for (const mesh of this.meshes) {
      let i = mesh.morphTargetDictionary[name];
      if (i === undefined && !name.startsWith('blendShape1.')) {
        i = mesh.morphTargetDictionary['blendShape1.' + name];
      }
      if (i !== undefined) {
        mesh.morphTargetInfluences[i] = THREE.MathUtils.damp(mesh.morphTargetInfluences[i], value, 28, dt);
      }
    }
  }

  tick() {
    if (this.disposed) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;
    if (document.hidden) return;

    const f = this.presence.step(dt, this.state, this.reducedMotion);
    this.mixer?.update(dt);

    if (f.anxietyCue) {
      this.lastAnxietyCue = f.anxietyCue;
      if (this.onAnxietyCue) {
        this.onAnxietyCue(f.anxietyCue);
      }
    }

    if (this.appearanceMode === 'enhanced') {
      const rest = appearanceConfig.restingEyelids;
      f.eyeBlinkLeft = rest + (1 - rest) * f.eyeBlinkLeft;
      f.eyeBlinkRight = rest + (1 - rest) * f.eyeBlinkRight;
    }

    // Eyes and gentle facial baseline
    for (const k of ['eyeBlinkLeft', 'eyeBlinkRight', 'mouthSmileLeft', 'mouthSmileRight']) {
      this.applyMorph(k, f[k], dt);
    }
    if (f.browInnerUp !== undefined) {
      this.applyMorph('browInnerUp', f.browInnerUp, dt);
    }

    // Attentive eye tracking with micro-saccades
    const gx = f.gazeX,
      gy = f.gazeY;
    for (const [key, value] of Object.entries({
      eyeLookOutLeft: Math.max(0, gx),
      eyeLookInRight: Math.max(0, gx),
      eyeLookInLeft: Math.max(0, -gx),
      eyeLookOutRight: Math.max(0, -gx),
      eyeLookUpLeft: Math.max(0, gy),
      eyeLookUpRight: Math.max(0, gy),
      eyeLookDownLeft: Math.max(0, -gy),
      eyeLookDownRight: Math.max(0, -gy),
    })) {
      this.applyMorph(key, value, dt);
    }

    // Head rotation with natural speech cadence
    if (this.head) {
      this.head.quaternion.copy(this.headBase);
      let pitch = f.headPitch;
      let yaw = f.headYaw;
      if (!this.reducedMotion && this.state === 'speaking') {
        pitch += Math.sin(this.elapsed * 3.85) * 0.0035;
      }
      this.head.rotateOnAxis(new THREE.Vector3(...this.headAxes.pitch), pitch);
      this.head.rotateOnAxis(new THREE.Vector3(...this.headAxes.yaw), yaw);
    }

    // Stable seated posture
    if (this.model) this.model.position.y = this.baseY;

    // Speech and Lip Sync System
    const cue = this.audio && !this.audio.paused && !this.audio.ended ? cueAt(this.cues, this.audio.currentTime) : null;
    const shapes = new Set(this.cues.map(c => c.shape));

    if (this.cues.length > 0) {
      // Audio-synchronous viseme cues
      for (const shape of shapes) {
        this.applyMorph(shape, cue?.shape === shape ? 0.85 : 0, dt);
      }
      this.applyMorph('browInnerUp', cue ? 0.15 : 0.04, dt);
    } else if (this.state === 'speaking') {
      // Realistic procedural multi-viseme speech synthesis
      const t = this.elapsed;
      // Speech breath phrase cadence (~2.5s clause cycle with 0.18s pause)
      const phraseCycle = t % 2.5;
      const phraseActive = phraseCycle < 2.3
        ? Math.min(1, phraseCycle / 0.12)
        : Math.max(0, 1 - (phraseCycle - 2.3) / 0.18);

      // Syllable carrier frequency (~3.85 Hz for unhurried, measured academic delivery)
      const sylPhase = t * 3.85 * Math.PI * 2;
      const stress = (Math.sin(t * 1.7) * 0.35 + 0.65) * phraseActive;

      // Consonant & plosive closures (p, b, m, d, t, n, f, v, s, z)
      const plosivePP = Math.pow(Math.max(0, Math.sin(sylPhase + Math.PI * 0.95)), 4.5) * stress * 0.55;
      const alveolarDD = Math.pow(Math.max(0, Math.sin(sylPhase * 0.75 + 1.2)), 2.6) * stress * 0.36;
      const dentalTH = Math.pow(Math.max(0, Math.sin(sylPhase * 0.6 + 2.1)), 3.0) * stress * 0.26;
      const labioFF = Math.pow(Math.max(0, Math.sin(sylPhase * 0.65 + 3.4)), 3.0) * stress * 0.30;
      const sibilantSS = Math.pow(Math.max(0, Math.sin(sylPhase * 0.85 + 0.7)), 2.8) * stress * 0.26;
      const postAlvCH = Math.pow(Math.max(0, Math.sin(sylPhase * 0.5 + 4.2)), 3.0) * stress * 0.24;

      // Vowel expansion (attenuated during plosive lip touch)
      const vowelGate = Math.max(0, 1 - plosivePP * 1.5);
      const openAA = Math.pow(Math.sin(sylPhase * 0.5 + 0.3) * 0.5 + 0.5, 1.4) * stress * vowelGate * 0.52;
      const spreadE = Math.pow(Math.sin(sylPhase * 0.48 + 1.9) * 0.5 + 0.5, 1.6) * stress * vowelGate * 0.42;
      const closeI = Math.pow(Math.sin(sylPhase * 0.42 + 3.8) * 0.5 + 0.5, 1.8) * stress * vowelGate * 0.28;
      const roundO = Math.pow(Math.sin(sylPhase * 0.35 + 1.1) * 0.5 + 0.5, 1.8) * stress * vowelGate * 0.36;
      const roundU = Math.pow(Math.sin(sylPhase * 0.28 + 2.7) * 0.5 + 0.5, 2.0) * stress * vowelGate * 0.24;

      this.applyMorph('viseme_PP', plosivePP, dt);
      this.applyMorph('viseme_DD', alveolarDD, dt);
      this.applyMorph('viseme_TH', dentalTH, dt);
      this.applyMorph('viseme_FF', labioFF, dt);
      this.applyMorph('viseme_SS', sibilantSS, dt);
      this.applyMorph('viseme_CH', postAlvCH, dt);
      this.applyMorph('viseme_AA', openAA, dt);
      this.applyMorph('viseme_E', spreadE, dt);
      this.applyMorph('viseme_I', closeI, dt);
      this.applyMorph('viseme_O', roundO, dt);
      this.applyMorph('viseme_U', roundU, dt);

      // Intelligent inner eyebrow elevation during inquiry delivery
      const browInflect = ((Math.sin(t * 1.5) * 0.5 + 0.5) * (Math.sin(t * 0.65 + 0.4) * 0.5 + 0.5) * 0.24 + 0.04) * phraseActive;
      this.applyMorph('browInnerUp', browInflect, dt);
    } else {
      // In listening / preparing / idle: relax mouth
      for (const v of ALL_VISEMES) {
        this.applyMorph(v, 0, dt);
      }
      // Attentive listening brow elevation
      const listenBrow = this.state === 'listening' ? 0.08 : 0.0;
      this.applyMorph('browInnerUp', listenBrow, dt);
    }

    this.renderer.render(this.scene, this.camera);
  }

  release(model) {
    const textures = new Set();
    const materials = new Set();
    const geometries = new Set();
    model.traverse(n => {
      if (n.geometry) geometries.add(n.geometry);
      for (const m of n.material ? (Array.isArray(n.material) ? n.material : [n.material]) : []) {
        materials.add(m);
        for (const v of Object.values(m)) if (v?.isTexture) textures.add(v);
      }
    });
    textures.forEach(t => t.dispose());
    materials.forEach(m => m.dispose());
    geometries.forEach(g => g.dispose());
  }

  clearModel() {
    if (this.model) {
      this.mixer?.stopAllAction();
      this.mixer?.uncacheRoot(this.model);
      this.scene.remove(this.model);
      this.release(this.model);
    }
    this.model = null;
    this.meshes = [];
    this.head = null;
    this.bones = {};
    this.armBaseQuaternions = {};
    this.actions = {};
    this.current = null;
    this.mixer = null;
  }

  dispose() {
    this.disposed = true;
    this.generation++;
    this.clearSpeech();
    this.renderer.setAnimationLoop(null);
    this.observer.disconnect();
    this.appearance.dispose();
    this.clearModel();
    if (this.office) {
      this.release(this.office);
      this.scene.remove(this.office);
    }
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
