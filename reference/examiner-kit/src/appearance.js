import * as THREE from 'three';
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import config from './data/appearance.json';
export {config as appearanceConfig};
// Material/light changes only; original skin texture and face identity stay intact.
export class FaceAppearance {
 constructor(renderer,scene){
  this.renderer=renderer;this.scene=scene;this.materials=[];this.mode='baseline';this.baselineLights=scene.children.filter(n=>n.isLight);
  this.group=new THREE.Group();this.group.name='SoftPortraitLights';RectAreaLightUniformsLib.init();
  const area=(color,intensity,w,h,position)=>{const l=new THREE.RectAreaLight(color,intensity,w,h);l.position.fromArray(position);l.lookAt(0,1.13,0);this.group.add(l);};
  area(0xfff2e4,config.lighting.keyIntensity,1.3,1.5,[-.85,1.8,1.05]);
  area(0xe8efff,config.lighting.fillIntensity,1.6,1.6,[1,1.4,.8]);
  area(0xffedd7,config.lighting.rimIntensity,.65,1.2,[.8,1.6,-.55]);
  const hemi=new THREE.HemisphereLight(0xdce6ef,0x716259,.4);this.group.add(hemi);
  const shadow=new THREE.DirectionalLight(0xfff5e8,.45);shadow.position.set(-2,3,2);shadow.castShadow=true;shadow.shadow.mapSize.set(1024,1024);Object.assign(shadow.shadow.camera,{left:-2,right:2,top:2,bottom:-2});shadow.shadow.normalBias=.008;this.group.add(shadow);scene.add(this.group);
  const pmrem=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();this.environment=pmrem.fromScene(room,.08);room.dispose();pmrem.dispose();
 }
 register(model){this.materials=[];model.traverse(n=>{if(!n.isMesh)return;for(const m of Array.isArray(n.material)?n.material:[n.material]){if(this.materials.some(x=>x.m===m))continue;this.materials.push({m,original:{roughness:m.roughness,clearcoat:m.clearcoat,ior:m.ior,specularIntensity:m.specularIntensity,normalScale:m.normalScale?.clone(),envMapIntensity:m.envMapIntensity}});if(m.map)m.map.anisotropy=Math.min(8,this.renderer.capabilities.getMaxAnisotropy());}});}
 setMode(mode){
  this.mode=mode==='baseline'?'baseline':'enhanced';const enhanced=this.mode==='enhanced';this.group.visible=enhanced;this.baselineLights.forEach(l=>l.visible=!enhanced);
  this.scene.environment=enhanced?this.environment.texture:null;this.scene.environmentIntensity=config.lighting.environmentIntensity;this.renderer.toneMappingExposure=enhanced?config.lighting.exposure:1;
  for(const {m,original:o} of this.materials){m.roughness=o.roughness;m.clearcoat=o.clearcoat;m.ior=o.ior;m.specularIntensity=o.specularIntensity;m.envMapIntensity=o.envMapIntensity;if(m.normalScale&&o.normalScale)m.normalScale.copy(o.normalScale);
   if(enhanced&&m.name==='f002_head'){Object.assign(m,{roughness:config.skin.roughness,clearcoat:config.skin.clearcoat,ior:config.skin.ior,specularIntensity:config.skin.specularIntensity,envMapIntensity:1});m.normalScale.set(config.skin.normalStrength,config.skin.normalStrength*config.skin.normalY);}
   m.needsUpdate=true;
  }
 }
 dispose(){this.materials=[];if(this.scene.environment===this.environment.texture)this.scene.environment=null;this.environment.dispose();this.scene.remove(this.group);this.group.traverse(n=>{if(n.shadow)n.shadow.dispose();});}
}
