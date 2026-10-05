import * as THREE from 'three';
export const rocketConfig={headBone:'Bip01_Head',headAxes:{pitch:[0,0,1],yaw:[1,0,0]},cameraPosition:[0,1.12,1.4],cameraTarget:[0,1.045,0],morphMap:{}};
const shapes=['AA_VI_00_Sil','AA_VI_01_PP','AA_VI_02_FF','AA_VI_03_TH','AA_VI_04_DD','AA_VI_05_KK','AA_VI_06_CH','AA_VI_07_SS','AA_VI_08_nn','AA_VI_09_RR','AA_VI_10_aa','AA_VI_11_E','AA_VI_12_I','AA_VI_13_O','AA_VI_14_U','AK_09_EyeBlinkLeft','AK_10_EyeBlinkRight','AK_44_MouthSmileLeft','AK_45_MouthSmileRight','AK_03_BrowInnerUp','AK_11_EyeLookDownLeft','AK_12_EyeLookDownRight','AK_13_EyeLookInLeft','AK_14_EyeLookInRight','AK_15_EyeLookOutLeft','AK_16_EyeLookOutRight','AK_17_EyeLookUpLeft','AK_18_EyeLookUpRight'];
const alias={eyeBlinkLeft:'AK_09_EyeBlinkLeft',eyeBlinkRight:'AK_10_EyeBlinkRight',mouthSmileLeft:'AK_44_MouthSmileLeft',mouthSmileRight:'AK_45_MouthSmileRight',browInnerUp:'AK_03_BrowInnerUp',eyeLookDownLeft:'AK_11_EyeLookDownLeft',eyeLookDownRight:'AK_12_EyeLookDownRight',eyeLookInLeft:'AK_13_EyeLookInLeft',eyeLookInRight:'AK_14_EyeLookInRight',eyeLookOutLeft:'AK_15_EyeLookOutLeft',eyeLookOutRight:'AK_16_EyeLookOutRight',eyeLookUpLeft:'AK_17_EyeLookUpLeft',eyeLookUpRight:'AK_18_EyeLookUpRight'};
for(const s of shapes.filter(s=>s.startsWith('AA_')))alias['viseme_'+s.split('_').at(-1).toUpperCase()]=s;
for(const [key,suffix]of Object.entries(alias))rocketConfig.morphMap[key]='blendShape1.'+suffix;
export function createOffice(scene){
 const group=new THREE.Group();group.name='Office';
 const box=(w,h,d,x,y,z,color,roughness=.85)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness}));mesh.position.set(x,y,z);mesh.receiveShadow=true;mesh.castShadow=true;group.add(mesh);return mesh;};
 box(8,4,.1,0,1,-1.2,0xd6d1c8);box(8,.08,8,0,-.06,0,0x867a6b);
 box(1.65,.055,.72,0,.72,.5,0x725342,.58);
 for(const x of [-.68,.68])box(.06,.72,.06,x,.34,.43,0x36393a);
 box(.49,.52,.08,0,.83,-.17,0x303d43);box(.5,.055,.44,0,.45,-.05,0x303d43);
 const notebook=box(.22,.014,.28,.38,.758,.43,0xf0e9dc);notebook.rotation.y=-.1;
 box(.28,.012,.30,-.36,.757,.46,0x273b47);
 box(.6,.75,.04,-.78,1.45,-1.12,0x9c8975);
 box(.54,.69,.045,-.78,1.45,-1.09,0xc5c0b2);
 box(.56,1.7,.28,.9,.84,-.98,0x726958);
 for(const y of [.36,.85,1.35]){box(.58,.035,.3,.9,y,-.96,0x5a5147);for(let i=0;i<5;i++)box(.065,.22,.15,.69+i*.086,y+.12,-.91,[0x344b4b,0x9c8a70,0xc0b099,0x574a49,0x59706d][i]);}
 scene.add(group);return group;
}
