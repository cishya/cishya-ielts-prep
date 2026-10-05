import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import config from './data/appearance.json';
export { config as appearanceConfig };

// Material/light upgrades: PBR MeshPhysicalMaterial skin and hair, soft portrait lighting,
// dedicated overhead hair kicker light, desk bounce, and crisp shadow maps.
export class FaceAppearance {
  constructor(renderer, scene) {
    this.renderer = renderer;
    this.scene = scene;
    this.materials = [];
    this.mode = 'baseline';
    this.baselineLights = scene.children.filter(n => n.isLight);
    this.group = new THREE.Group();
    this.group.name = 'SoftPortraitLights';
    RectAreaLightUniformsLib.init();

    // Studio softbox area lights
    const area = (color, intensity, w, h, position) => {
      const l = new THREE.RectAreaLight(color, intensity, w, h);
      l.position.fromArray(position);
      l.lookAt(0, 1.13, 0);
      this.group.add(l);
    };

    // Warm key light (soft flattering wrap on face)
    area(0xfff5e8, config.lighting.keyIntensity || 4.5, 1.35, 1.55, [-0.85, 1.75, 1.1]);
    // Neutral-cool ambient daylight fill (lifts harsh shadows)
    area(0xe4efff, config.lighting.fillIntensity || 1.3, 1.75, 1.75, [1.05, 1.45, 0.85]);
    // Warm rim light (separates hair/shoulders from background with 3D depth)
    area(0xffeed8, config.lighting.rimIntensity || 2.5, 0.75, 1.3, [0.85, 1.65, -0.6]);

    // Dedicated overhead hair kicker / accent light (highlights fine hair fiber contour and sheen)
    const hairKicker = new THREE.DirectionalLight(0xffeedb, 1.85);
    hairKicker.position.set(0.18, 2.35, -0.65);
    hairKicker.target.position.set(0, 1.25, 0);
    this.group.add(hairKicker);
    this.group.add(hairKicker.target);

    // Subtle upward desk bounce light (simulates warm ambient bounce from walnut desk surface)
    const deskBounce = new THREE.DirectionalLight(0xebe2d6, 0.38);
    deskBounce.position.set(0, 0.45, 0.75);
    this.group.add(deskBounce);

    // Balanced ambient hemisphere fill
    const hemi = new THREE.HemisphereLight(0xdde8f2, 0x6e6359, 0.45);
    this.group.add(hemi);

    // Crisp high-resolution key shadow with soft penumbra
    const shadow = new THREE.DirectionalLight(0xfff6ea, 0.58);
    shadow.position.set(-1.9, 3.2, 2.0);
    shadow.castShadow = true;
    shadow.shadow.mapSize.set(2048, 2048);
    shadow.shadow.bias = -0.0001;
    shadow.shadow.normalBias = 0.012;
    shadow.shadow.radius = 2.0;
    Object.assign(shadow.shadow.camera, {
      left: -1.8,
      right: 1.8,
      top: 2.0,
      bottom: -1.6,
      near: 0.5,
      far: 8.0,
    });
    this.group.add(shadow);
    scene.add(this.group);

    // Studio environment map
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    this.environment = pmrem.fromScene(room, 0.04);
    room.dispose();
    pmrem.dispose();
  }

  register(model) {
    this.materials = [];
    model.traverse(n => {
      if (!n.isMesh) return;
      const mats = Array.isArray(n.material) ? n.material : [n.material];
      mats.forEach((m, idx) => {
        // Upgrade skin material to MeshPhysicalMaterial for realistic clearcoat and micro-scattering
        if (m.name === 'f002_head' && m.type !== 'MeshPhysicalMaterial') {
          const physical = new THREE.MeshPhysicalMaterial();
          THREE.MeshStandardMaterial.prototype.copy.call(physical, m);
          physical.name = m.name;
          if (Array.isArray(n.material)) n.material[idx] = physical;
          else n.material = physical;
          m = physical;
        }

        // Upgrade hair material (f002_opacity) to MeshPhysicalMaterial with anisotropic sheen, clearcoat and crisp alpha
        if (m.name === 'f002_opacity' && m.type !== 'MeshPhysicalMaterial') {
          const physical = new THREE.MeshPhysicalMaterial();
          THREE.MeshStandardMaterial.prototype.copy.call(physical, m);
          physical.name = m.name;
          physical.transparent = true;
          physical.alphaTest = config.hair?.alphaTest || 0.38;
          physical.depthWrite = true;
          physical.depthTest = true;
          if (Array.isArray(n.material)) n.material[idx] = physical;
          else n.material = physical;
          m = physical;
        }

        if (this.materials.some(x => x.m === m)) return;
        this.materials.push({
          m,
          original: {
            roughness: m.roughness,
            clearcoat: m.clearcoat ?? 0,
            ior: m.ior ?? 1.5,
            specularIntensity: m.specularIntensity ?? 1,
            normalScale: m.normalScale?.clone(),
            envMapIntensity: m.envMapIntensity,
          },
        });
        if (m.map) {
          m.map.anisotropy = Math.min(16, this.renderer.capabilities.getMaxAnisotropy());
        }
      });
    });
  }

  setMode(mode) {
    this.mode = mode === 'baseline' ? 'baseline' : 'enhanced';
    const enhanced = this.mode === 'enhanced';
    this.group.visible = enhanced;
    this.baselineLights.forEach(l => (l.visible = !enhanced));

    this.scene.environment = enhanced ? this.environment.texture : null;
    this.scene.environmentIntensity = config.lighting.environmentIntensity;
    this.renderer.toneMappingExposure = enhanced ? config.lighting.exposure : 1;

    for (const { m, original: o } of this.materials) {
      m.roughness = o.roughness;
      m.clearcoat = o.clearcoat;
      m.ior = o.ior;
      m.specularIntensity = o.specularIntensity;
      m.envMapIntensity = o.envMapIntensity;
      if (m.normalScale && o.normalScale) m.normalScale.copy(o.normalScale);

      if (enhanced) {
        if (m.name === 'f002_head') {
          Object.assign(m, {
            roughness: config.skin.roughness,
            clearcoat: config.skin.clearcoat,
            clearcoatRoughness: config.skin.clearcoatRoughness || 0.35,
            ior: config.skin.ior,
            specularIntensity: config.skin.specularIntensity,
            envMapIntensity: 0.9,
          });
          if (m.normalScale) {
            m.normalScale.set(config.skin.normalStrength, config.skin.normalStrength * config.skin.normalY);
          }
        } else if (m.name === 'f002_opacity') {
          // Realistic natural hair rendering with strand sheen & lipid cuticle clearcoat
          const h = config.hair || {};
          Object.assign(m, {
            roughness: h.roughness ?? 0.36,
            sheen: h.sheen ?? 0.88,
            sheenColor: new THREE.Color(0xd6beaa),
            sheenRoughness: h.sheenRoughness ?? 0.32,
            clearcoat: h.clearcoat ?? 0.30,
            clearcoatRoughness: h.clearcoatRoughness ?? 0.22,
            specularIntensity: h.specularIntensity ?? 0.95,
            ior: h.ior ?? 1.55,
            alphaTest: h.alphaTest ?? 0.38,
            depthWrite: true,
            depthTest: true,
            envMapIntensity: 0.85,
          });
        } else if (m.name === 'f002_body') {
          m.roughness = 0.78;
          m.envMapIntensity = 0.5;
        }
      }
      m.needsUpdate = true;
    }
  }

  dispose() {
    this.materials = [];
    if (this.scene.environment === this.environment.texture) this.scene.environment = null;
    this.environment.dispose();
    this.scene.remove(this.group);
    this.group.traverse(n => {
      if (n.shadow) n.shadow.dispose();
    });
  }
}
