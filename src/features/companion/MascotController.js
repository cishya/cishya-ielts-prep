import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

export const BEHAVIOURS = Object.freeze([
  'Excited', 'Sipping_Coffee', 'Quirky_Grumpy', 'Happy_Coffee',
  'Curious', 'Sleepy', 'Playful', 'Shy',
]);

export const ALL_CLIPS = Object.freeze([
  'Idle',
  'Happy_Coffee',
  'Curious',
  'Playful',
  'Walk_InPlace',
  'Sipping_Coffee',
  'Excited',
  'Jump',
  'Shy',
  'Quirky_Grumpy',
  'Sleepy',
]);

// Master cache for parsed GLTF assets by URL to enable instantaneous 0ms subsequent mounts
const gltfMasterCache = new Map();
const gltfPendingPromises = new Map();

/**
 * MascotController
 * Manages loading, animation playback, 0.28s crossfades, natural blinking,
 * and clean lifecycle for the version 4 rigged GLB mascot model.
 */
export class MascotController {
  static async load(url, { scene, onProgress, initial = 'Idle' } = {}) {
    let masterGLTF = gltfMasterCache.get(url);

    if (!masterGLTF) {
      if (!gltfPendingPromises.has(url)) {
        const promise = new GLTFLoader().loadAsync(url, onProgress)
          .then((gltf) => {
            gltfMasterCache.set(url, gltf);
            gltfPendingPromises.delete(url);
            return gltf;
          })
          .catch((err) => {
            gltfPendingPromises.delete(url);
            throw err;
          });
        gltfPendingPromises.set(url, promise);
      }
      masterGLTF = await gltfPendingPromises.get(url);
    }

    // Clone scene using SkeletonUtils so skinned meshes and bone hierarchies are independently animated
    const clonedScene = SkeletonUtils.clone(masterGLTF.scene);
    const mascot = new MascotController({ scene: clonedScene, animations: masterGLTF.animations });
    if (scene) scene.add(mascot.object);
    mascot.play(initial, { fade: 0 });
    return mascot;
  }

  constructor(gltf) {
    this.object = new THREE.Group();
    this.object.name = 'MascotPlacement';
    this.object.add(gltf.scene);
    this.model = gltf.scene;
    this.mixer = new THREE.AnimationMixer(gltf.scene);
    this.actions = new Map(gltf.animations.map(clip => [clip.name, this.mixer.clipAction(clip)]));
    this.current = null;
    this.paused = false;
    this.speed = 1;
    this._previous = null;
    this.autoBlink = true;
    this._blinkAge = null;
    this._blinkSawClosed = false;
    this._untilBlink = 2.8;
    this._blinkTargets = [];
    this._lidTargets = [];
    this._overrides = [];
    this._finished = event => {
      if (event.action === this.actions.get('Jump')) this.play(this._previous || 'Idle');
    };
    this.mixer.addEventListener('finished', this._finished);
    const seen = new Set();
    gltf.scene.traverse(node => {
      if (node.isMesh) {
        node.castShadow = !node.userData.sleepGlyph;
        // Tiny face details and the fused source sculpt are prone to self-shadow
        // artifacts. The character still casts its silhouette onto the ground.
        node.receiveShadow = false;
        // Prevent culling based on bind-pose bounds while limbs move or the model jumps.
        if (node.isSkinnedMesh) node.frustumCulled = false;
      }
      if (node.morphTargetInfluences && !seen.has(node.morphTargetInfluences)) {
        seen.add(node.morphTargetInfluences);
        if (node.morphTargetDictionary?.Blink !== undefined) this._blinkTargets.push(node);
        if (/^(UpperLid|LowerLid|EyeLine)_/.test(node.name)) this._lidTargets.push(node);
      }
    });
  }

  get clips() { return [...this.actions.keys()]; }

  play(name, { fade = 0.28, restart = true } = {}) {
    const next = this.actions.get(name);
    if (!next) throw new Error(`Unknown mascot animation: ${name}. Available: ${this.clips.join(', ')}`);
    if (this.current === name && next.isRunning()) return next;
    const old = this.current && this.actions.get(this.current);
    if (name === 'Jump' && this.current !== 'Jump') this._previous = this.current;
    // Stop older, faded actions so repeated switching does not accumulate active clips.
    for (const action of this.actions.values()) if (action !== old && action !== next) action.stop();
    next.enabled = true;
    next.setEffectiveTimeScale(1).setEffectiveWeight(1);
    if (restart) next.reset();
    next.setLoop(name === 'Jump' ? THREE.LoopOnce : THREE.LoopRepeat, name === 'Jump' ? 1 : Infinity);
    next.clampWhenFinished = name === 'Jump';
    next.play();
    if (old && old !== next && fade > 0) next.crossFadeFrom(old, fade, false);
    else { old?.stop(); next.fadeIn(Math.max(0, fade)); }
    this.current = name;
    return next;
  }

  setBehaviour(name, options) {
    if (!BEHAVIOURS.includes(name)) throw new Error(`Expected one of the eight behaviours; got ${name}`);
    return this.play(name, options);
  }

  walk() { return this.play('Walk_InPlace'); }
  jump() { return this.play('Jump', { fade: 0.12 }); }
  idle() { return this.play('Idle'); }
  sleepy() { return this.setBehaviour('Sleepy'); }
  excited() { return this.setBehaviour('Excited'); }
  curious() { return this.setBehaviour('Curious'); }
  sipping() { return this.setBehaviour('Sipping_Coffee'); }
  grumpy() { return this.setBehaviour('Quirky_Grumpy'); }
  happy() { return this.setBehaviour('Happy_Coffee'); }
  playful() { return this.setBehaviour('Playful'); }
  shy() { return this.setBehaviour('Shy'); }

  blink() { this._blinkAge = 0; this._blinkSawClosed = false; }

  clearBlink() {
    this._restoreBlink();
    this._blinkAge = null;
  }

  _restoreBlink() {
    // Restore the animated values before updating the mixer. Otherwise a constant
    // keyframe can retain an overridden closure because Three.js skips equal writes.
    for (const [target, values] of this._overrides) {
      for (let i = 0; i < values.length; i++) target.morphTargetInfluences[i] = values[i];
    }
    this._overrides.length = 0;
  }

  _applyBlink(q) {
    for (const target of this._blinkTargets) {
      const a = target.morphTargetInfluences, d = target.morphTargetDictionary;
      this._overrides.push([target, a.slice()]);
      a[d.Blink] += (1 - a[d.Blink]) * q;
      if (d.Wink !== undefined) a[d.Wink] *= 1 - q;
    }
    for (const target of this._lidTargets) {
      const a = target.morphTargetInfluences;
      this._overrides.push([target, a.slice()]);
      const base = a.reduce((sum, w, i) => sum + w * (i + 1) / 4, 0);
      const closure = base + (1 - base) * q;
      a.fill(0); const s = Math.min(4, closure * 4), i = Math.floor(s);
      if (i === 4) a[3] = 1;
      else { if (i > 0) a[i - 1] = 1 - (s - i); a[i] = s - i; }
    }
  }

  update(deltaSeconds) {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0 || (this.paused && this._blinkAge === null)) return;
    const delta = Math.min(deltaSeconds, 1) * this.speed;
    this._restoreBlink();
    if (!this.paused) {
      this.mixer.update(delta);
      this._untilBlink -= delta;
      if (this.autoBlink && this._blinkAge === null && this._untilBlink <= 0) this.blink();
    }
    if (this._blinkAge !== null) {
      this._blinkAge += delta; const age = this._blinkAge;
      const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
      let q = age < .09 ? ease(age / .09) : age < .20 ? 1 : 1 - ease((age - .20) / .16);
      // Even a slow frame must show one complete closure before reopening.
      const holdFrame = age >= .09 && !this._blinkSawClosed;
      if (holdFrame) { q = 1; this._blinkSawClosed = true; }
      this._applyBlink(q);
      if (age >= .36 && !holdFrame) { this._restoreBlink(); this._blinkAge = null; this._untilBlink = 2.6 + Math.random() * 1.8; }
    }
  }

  dispose() {
    this.clearBlink();
    this.mixer.removeEventListener('finished', this._finished);
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.model);
    this.object.removeFromParent();
  }
}
