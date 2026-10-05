import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { validateCues,cueAt } from './engine.js';
import {PresenceMotion} from './presence.js';
import {FaceAppearance,appearanceConfig} from './appearance.js';
// Asset contract is documented in ASSET_SPEC.md. No synthetic human geometry.
export class ExaminerAvatar {
  constructor(host,{persona,onStatus=()=>{},reducedMotion=false}={}){
    this.host=host;this.persona=persona;this.presence=new PresenceMotion(persona);this.onStatus=onStatus;this.reducedMotion=reducedMotion;
    this.state='idle';this.meshes=[];this.cues=[];this.audio=null;this.elapsed=0;this.nextBlink=2;
    this.disposed=false;this.generation=0;this.actions={};this.mapping={};
    this.scene=new THREE.Scene();this.scene.background=new THREE.Color('#c5bfb5');
    this.camera=new THREE.PerspectiveCamera(35,1,.05,100);
    this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
    this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;
    this.host.appendChild(this.renderer.domElement);
    this.scene.add(new THREE.HemisphereLight(0xe5f0ff,0x756754,1.5));
    const key=new THREE.DirectionalLight(0xffedd7,3.2);key.position.set(-3,4,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-2;key.shadow.camera.right=2;key.shadow.camera.top=2;key.shadow.camera.bottom=-2;key.shadow.normalBias=.015;this.scene.add(key);
    const fill=new THREE.DirectionalLight(0xe3eaff,1.2);fill.position.set(3,2,2);this.scene.add(fill);
    this.appearance=new FaceAppearance(this.renderer,this.scene);this.appearanceMode=appearanceConfig.defaultMode;this.appearance.setMode(this.appearanceMode);
    this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(host);this.resize();
    this.clock=new THREE.Clock();this.renderer.setAnimationLoop(()=>this.tick());
  }
  resize(){const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false);}
  async load(url,{morphMap={},headBone='Head',clips={idle:'Idle',speaking:'Speaking',listening:'Listening'},cameraPosition,cameraTarget,headAxes}={}){
    const generation=++this.generation;this.onStatus('Loading 3D character…');
    let gltf;
    if(url==='rocketbox:prototype'){const {createOffice}=await import('./rocketbox.js');gltf=await new GLTFLoader().loadAsync('/assets/evelyn-prototype.glb');if(!this.disposed&&!this.office)this.office=createOffice(this.scene);}
    else gltf=await new GLTFLoader().loadAsync(url);
    if(this.disposed||generation!==this.generation){this.release(gltf.scene);return;}
    this.clearModel();this.model=gltf.scene;this.scene.add(this.model);this.mapping=morphMap;
    this.model.traverse(n=>{if(n.isMesh){n.frustumCulled=false;if(n.morphTargetDictionary)this.meshes.push(n);}});
    this.headAxes=headAxes??{pitch:[1,0,0],yaw:[0,1,0]};this.head=this.model.getObjectByName(headBone);this.headBase=this.head?.quaternion.clone();
    this.baseY=this.model.position.y;
    this.mixer=new THREE.AnimationMixer(this.model);
    for(const [state,name]of Object.entries(clips)){const clip=THREE.AnimationClip.findByName(gltf.animations,name);if(clip)this.actions[state]=this.mixer.clipAction(clip);}
    const box=new THREE.Box3().setFromObject(this.model);const size=box.getSize(new THREE.Vector3());const center=box.getCenter(new THREE.Vector3());
    const radius=Math.max(size.x,size.y,size.z,.1);
    this.camera.position.fromArray(cameraPosition??[center.x,center.y+size.y*.12,center.z+radius*1.8]);
    this.camera.lookAt(new THREE.Vector3().fromArray(cameraTarget??[center.x,center.y+size.y*.1,center.z]));
    this.appearance.register(this.model);this.setAppearance(this.appearanceMode);
    this.setState(this.state);
    const names=new Set(this.meshes.flatMap(m=>Object.keys(m.morphTargetDictionary)));
    const required=['eyeBlinkLeft','eyeBlinkRight','mouthSmileLeft','mouthSmileRight'];
    this.missingMorphs=required.filter(k=>!names.has(this.mapping[k]??k));
    this.onStatus(this.missingMorphs.length?`3D loaded · missing facial controls: ${this.missingMorphs.join(', ')}`:'3D character loaded · browser voice has no lip sync');
  }
  setAppearance(mode){this.appearanceMode=mode;this.appearance.setMode(mode);}
  setView(closeup){const v=closeup?appearanceConfig.closeup:appearanceConfig.interview;this.camera.position.fromArray(v.position);this.camera.lookAt(new THREE.Vector3(...v.target));this.camera.fov=v.fov;this.camera.updateProjectionMatrix();}
  setState(state){this.state=state;const next=this.actions[state]??this.actions.idle;if(next&&next!==this.current){next.reset().fadeIn(.25).play();this.current?.fadeOut(.25);this.current=next;}}
  setPersona(persona){this.persona=persona;this.presence=new PresenceMotion(persona);}
  // Pass exact playback audio, not wall-clock time. Viseme data must correspond to this audio.
  setSpeech(audio,cues){const validated=validateCues(cues);this.clearSpeech();this.cues=validated;this.audio=audio;}
  clearSpeech(){for(const shape of new Set(this.cues.map(c=>c.shape)))this.applyMorph(shape,0,1);this.audio=null;this.cues=[];}
  applyMorph(key,value,dt){const name=this.mapping[key]??key;for(const mesh of this.meshes){const i=mesh.morphTargetDictionary[name];if(i!==undefined)mesh.morphTargetInfluences[i]=THREE.MathUtils.damp(mesh.morphTargetInfluences[i],value,25,dt);}}
  tick(){
    if(this.disposed)return;
    const dt=Math.min(this.clock.getDelta(),.05);
    if(document.hidden)return;
    const f=this.presence.step(dt,this.state,this.reducedMotion);
    this.mixer?.update(dt);
    if(this.appearanceMode==='enhanced'){const rest=appearanceConfig.restingEyelids;f.eyeBlinkLeft=rest+(1-rest)*f.eyeBlinkLeft;f.eyeBlinkRight=rest+(1-rest)*f.eyeBlinkRight;}
    for(const k of ['eyeBlinkLeft','eyeBlinkRight','mouthSmileLeft','mouthSmileRight'])this.applyMorph(k,f[k],dt);
    const gx=f.gazeX,gy=f.gazeY;
    for(const [key,value]of Object.entries({eyeLookOutLeft:Math.max(0,gx),eyeLookInRight:Math.max(0,gx),eyeLookInLeft:Math.max(0,-gx),eyeLookOutRight:Math.max(0,-gx),eyeLookUpLeft:Math.max(0,gy),eyeLookUpRight:Math.max(0,gy),eyeLookDownLeft:Math.max(0,-gy),eyeLookDownRight:Math.max(0,-gy)}))this.applyMorph(key,value,dt);
    if(this.head){this.head.quaternion.copy(this.headBase);this.head.rotateOnAxis(new THREE.Vector3(...this.headAxes.pitch),f.headPitch);this.head.rotateOnAxis(new THREE.Vector3(...this.headAxes.yaw),f.headYaw);}
    // Keep the seated root and hand contacts stable; breathing belongs on the upper spine.
    if(this.model)this.model.position.y=this.baseY;
    const cue=this.audio&&!this.audio.paused&&!this.audio.ended?cueAt(this.cues,this.audio.currentTime):null;
    const shapes=new Set(this.cues.map(c=>c.shape));
    for(const shape of shapes)this.applyMorph(shape,cue?.shape===shape?0.85:0,dt);
    this.renderer.render(this.scene,this.camera);
  }
  release(model){const textures=new Set();const materials=new Set();const geometries=new Set();model.traverse(n=>{if(n.geometry)geometries.add(n.geometry);for(const m of n.material?(Array.isArray(n.material)?n.material:[n.material]):[]){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());}
  clearModel(){if(this.model){this.mixer?.stopAllAction();this.mixer?.uncacheRoot(this.model);this.scene.remove(this.model);this.release(this.model);}this.model=null;this.meshes=[];this.head=null;this.actions={};this.current=null;this.mixer=null;}
  dispose(){this.disposed=true;this.generation++;this.clearSpeech();this.renderer.setAnimationLoop(null);this.observer.disconnect();this.appearance.dispose();this.clearModel();if(this.office){this.release(this.office);this.scene.remove(this.office);}this.renderer.dispose();this.renderer.domElement.remove();}
}
