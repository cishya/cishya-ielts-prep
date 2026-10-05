import './style.css';
import {personas} from './personas.js';
import defaultBank from './data/questions.json';
import {validateBank,questionsFor,spokenQuestion,recordingMatches} from './questions.js';
import {InterviewState} from './engine.js';
import {PreviewVoice} from './voice.js';
const app=document.querySelector('#app');
app.innerHTML=`
<header><a class="brand" href="#">◈ <span>EXAMINER STUDIO</span></a><span class="top-note">Presence makes practice feel real.</span><span class="pill">INTERACTIVE PREVIEW</span></header>
<main><section class="intro"><div><div class="eyebrow">YOUR NEXT CONVERSATION</div><h1>Different personalities.<br><em>The same fair standard.</em></h1></div><p>Meet your examiner. Find your rhythm.<br>Practise staying confident with every style.</p></section>
<div class="workspace"><aside><div class="section-label">CHOOSE YOUR EXAMINER <span>04</span></div><div id="personas"></div><div class="fairness"><span>◇</span><div><strong>Personality is not a scoring rule.</strong><p>Every examiner follows the same four assessment criteria.</p></div></div></aside>
<section class="stage-column"><div class="stage" id="stage"><div id="portrait" role="img"></div><div id="avatar" hidden></div><div class="scene-top"><span class="pill" id="visual-badge">STILL PORTRAIT · ART DIRECTION</span><span class="pill">PART <span id="part-label">1</span></span></div><div class="scene-bottom"><span class="presence-dot"></span><span id="scene-name"></span><span class="state" id="state">Ready</span></div></div>
<div class="conversation"><div class="question-label">EXAMINER QUESTION <span id="timer"></span></div><p id="question"></p><div id="cue-card" hidden></div><div class="controls"><button class="primary" id="speak">▶ Hear question</button><button id="next">Next question →</button><button id="reset" class="quiet">Reset</button></div><p class="small" id="status" role="status" aria-live="polite">Preview only. Your microphone is not recording.</p></div></section></div>
<section class="settings"><div><label for="topic">Topic</label><select id="topic"></select></div><div><label for="part">Practice section</label><select id="part"><option value="1">Part 1 · Familiar topics</option><option value="2">Part 2 · Long turn</option><option value="3">Part 3 · Discussion</option></select></div><div><label for="voice">Preview voice (device dependent)</label><select id="voice"></select></div><div><label for="motion">Motion preference</label><select id="motion"><option value="system">Follow device setting</option><option value="reduce">Reduced motion</option><option value="full">Subtle natural motion</option></select></div></section>
<details class="question-editor"><summary>Edit the question bank</summary><p>For permanent changes, edit <code>src/data/questions.json</code> in Antigravity. Changes below apply to this preview until reload. Export them to keep a copy.</p><label for="bank-json">Question bank JSON</label><textarea id="bank-json" spellcheck="false" rows="14"></textarea><div class="controls"><button id="apply-bank">Apply changes</button><button id="restore-bank">Restore file version</button><button id="export-bank">Export JSON</button></div><p id="bank-status" role="status"></p></details><div class="prototype-panel"><strong>New: a real 3D character prototype</strong><p>Test Evelyn’s blinking and listening behavior on an included human rig. This is a different face from the portrait, with lower visual fidelity. Includes one recorded introduction with audio-derived mouth timing.</p><button id="load-prototype">Load Evelyn 3D prototype</button><button id="mannerisms" disabled>Preview listening</button><button id="recorded-speech" disabled>Play recorded question</button><div class="face-options"><label for="face-view">Camera</label><select id="face-view"><option value="interview">Interview view</option><option value="closeup">Face close-up</option></select><label for="face-render">Face rendering</label><select id="face-render"><option value="enhanced">Softer skin and studio lighting</option><option value="baseline">Previous rendering (comparison)</option></select></div><span id="prototype-status" role="status"></span></div><details class="integration"><summary>Connect a real 3D character</summary><p>The portraits above are still images. To preview actual facial animation, load a self-contained GLB with the documented face rig. Files stay in this browser. This model applies only to the currently selected examiner.</p><label class="upload">Choose rigged .glb <input id="model" type="file" accept=".glb"></label><button id="use-portrait">Return to portrait</button><p class="small" id="model-status">No model loaded. See ASSET_SPEC.md for rig names, seated pose and camera requirements.</p></details>
<footer>Independent IELTS practice concept · No score is calculated in this preview · No audio is recorded or uploaded</footer></main>`;
const $=id=>document.getElementById(id);
let selected=personas[0],index=0,session=0,avatar=null,mannerTimer=null,recordedAudio=null;
const state=new InterviewState(),voice=new PreviewVoice();
let bank=validateBank(structuredClone(defaultBank));
const partNames={idle:'Ready',speaking:'Asking a question',listening:'Your turn · demo',preparing:'Preparation',complete:'Complete'};
function reduced(){return $('motion').value==='reduce'||($('motion').value==='system'&&matchMedia('(prefers-reduced-motion: reduce)').matches);}
function renderCards(){
 $('personas').replaceChildren(...personas.map((p,i)=>{
  const b=document.createElement('button');b.className='persona'+(p.id===selected.id?' selected':'');b.style.setProperty('--accent',p.color);b.setAttribute('aria-pressed',p.id===selected.id);b.innerHTML=`<span class="number">0${i+1}</span><span><strong>${p.name}</strong><small>${p.role}</small></span><span class="selection">${p.id===selected.id?'●':'○'}</span>`;
  b.onclick=()=>select(p);return b;
 }));
}
function update(){
 if(state.state!=='preparing')$('timer').textContent='';
 $('state').textContent=partNames[state.state];$('stage').dataset.state=state.state;avatar?.setState(state.state);
 $('speak').textContent=state.state==='speaking'?'■ Stop voice':state.state==='preparing'?'Begin long turn':'▶ Hear question';
 $('next').disabled=state.state==='speaking'||state.state==='preparing';
 $('part-label').textContent=state.part;
}
function reset(){clearTimeout(mannerTimer);if(recordedAudio){recordedAudio.pause();recordedAudio=null;}avatar?.clearSpeech();session++;voice.cancel();state.reset(Number($('part').value));$('timer').textContent='';$('status').textContent='Preview only. Your microphone is not recording.';update();}
function dropAvatar(){clearTimeout(mannerTimer);$('mannerisms').disabled=true;$('recorded-speech').disabled=true;avatar?.dispose();avatar=null;$('avatar').hidden=true;$('portrait').hidden=false;$('visual-badge').textContent='STILL PORTRAIT · ART DIRECTION';$('model').value='';}
function select(p){reset();dropAvatar();selected=p;renderCards();$('portrait').style.backgroundPosition=p.portrait;$('portrait').setAttribute('aria-label',`${p.name}, seated at a desk. Static concept portrait.`);$('scene-name').textContent=p.name;$('model-status').textContent='No model loaded for this examiner.';$('status').textContent=p.description+' Preview only; no recording.';}
function currentQuestion(){const list=questionsFor(bank,state.part,$('topic').value||'all');return list[index%list.length];}
function fillTopics(){const old=$('topic').value;const topics=[...new Set(questionsFor(bank,state.part).map(q=>q.topic))];$('topic').replaceChildren(new Option('All topics','all'),...topics.map(t=>new Option(t,t)));$('topic').value=topics.includes(old)?old:'all';}
function setQuestion(){const q=currentQuestion();$('question').textContent=q.text;const card=$('cue-card');card.replaceChildren();card.hidden=q.part!==2;if(q.part===2){const label=document.createElement('p');label.textContent='You should say:';const list=document.createElement('ul');for(const point of q.cueCard.points){const li=document.createElement('li');li.textContent=point;list.append(li);}const explain=document.createElement('p');explain.textContent=q.cueCard.explain;card.append(label,list,explain);}$('recorded-speech').disabled=!(avatar&&q.recording?.examinerId===selected.id);}
function applyBank(next){validateBank(next);reset();bank=structuredClone(next);index=0;fillTopics();setQuestion();$('bank-json').value=JSON.stringify(bank,null,2);}
$('apply-bank').onclick=()=>{try{applyBank(JSON.parse($('bank-json').value));$('bank-status').textContent='Applied for this preview. Export JSON or edit the source file to keep your changes.';}catch(e){$('bank-status').textContent=e.message;}};
$('restore-bank').onclick=()=>{applyBank(defaultBank);$('bank-status').textContent='Restored the current source file version.';};
$('export-bank').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(bank,null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='questions.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('topic').onchange=()=>{reset();index=0;setQuestion();};
async function speak(){
 if(state.state==='speaking'){reset();return;}
 if(state.state==='preparing'){state.transition('speaking');await say('Please begin speaking now.',false);return;}
 if(state.state==='listening')state.transition('speaking');else state.transition('speaking');
 await say(spokenQuestion(currentQuestion()),state.part===2);
}
async function say(text,prepare){
 const token=++session;update();$('status').textContent='Device voice preview. The portrait stays still; no lip sync is available with this voice.';
 try{const completed=await voice.speak(text,{rate:selected.rate,voiceURI:$('voice').value});if(!completed||token!==session)return;
  if(prepare)state.prepare(performance.now());else state.transition('listening');
  $('status').textContent=prepare?'One minute to prepare. This demo does not record your voice.':'Your turn to practise aloud. No recording or assessment is running.';update();
 }catch(error){if(token!==session)return;state.reset(state.part);$('status').textContent=error.message;update();}
}
$('speak').onclick=speak;
$('next').onclick=()=>{reset();index++;setQuestion();};
$('reset').onclick=()=>{reset();index=0;setQuestion();};
$('part').onchange=()=>{reset();index=0;fillTopics();setQuestion();};
$('motion').onchange=()=>{if(avatar)avatar.reducedMotion=reduced();};
function refreshVoices(){const old=$('voice').value;$('voice').replaceChildren(new Option('Device default English voice',''),...voice.voices().map(v=>new Option(`${v.name} (${v.lang})`,v.voiceURI)));if([...$('voice').options].some(o=>o.value===old))$('voice').value=old;}
globalThis.speechSynthesis?.addEventListener('voiceschanged',refreshVoices);refreshVoices();
$('model').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 if(!file.name.toLowerCase().endsWith('.glb')){$('model-status').textContent='Choose a self-contained GLB file.';return;}
 if(file.size>80*1024*1024){$('model-status').textContent='This preview accepts models up to 80 MB. Optimise the asset first.';return;}
 reset();dropAvatar();const loadSession=session;let current=null;const url=URL.createObjectURL(file);
 try{const {ExaminerAvatar}=await import('./avatar.js');if(session!==loadSession)return;$('avatar').hidden=false;current=new ExaminerAvatar($('avatar'),{persona:selected,reducedMotion:reduced(),onStatus:t=>$('model-status').textContent=t});avatar=current;
  await current.load(url);if(avatar!==current||current.disposed)return;
  $('portrait').hidden=true;$('visual-badge').textContent='3D CHARACTER · DEVICE VOICE';
 }catch(error){if(avatar===current){dropAvatar();$('model-status').textContent='Could not load this model: '+error.message;}}
 finally{URL.revokeObjectURL(url);}
};

$('load-prototype').onclick=async()=>{
 select(personas[0]);$('load-prototype').disabled=true;$('prototype-status').textContent=' Loading model and textures…';
 const token=session;
 try{
  const [{ExaminerAvatar},{rocketConfig}]=await Promise.all([import('./avatar.js'),import('./rocketbox.js')]);if(token!==session)return;
  $('avatar').hidden=false;const current=new ExaminerAvatar($('avatar'),{persona:selected,reducedMotion:reduced(),onStatus:t=>$('model-status').textContent=t});avatar=current;
  await current.load('rocketbox:prototype',rocketConfig);current.setAppearance($('face-render').value);current.setView($('face-view').value==='closeup');if(avatar!==current||current.disposed)return;
  $('portrait').hidden=true;$('visual-badge').textContent='REAL 3D · PROTOTYPE ASSET';$('mannerisms').disabled=false;setQuestion();
  $('prototype-status').textContent=' Loaded: real facial rig. Play the synchronized introduction or preview listening.';
  $('status').textContent='Real rigged 3D model. Try Preview listening. This prototype does not record or score speech.';
 }catch(e){if(token===session){dropAvatar();$('prototype-status').textContent=' Model failed: '+e.message;}}
 finally{$('load-prototype').disabled=false;}
};
$('recorded-speech').onclick=async()=>{
 if(!avatar)return;const q=currentQuestion();if(!q.recording)return;reset();const token=session,current=avatar;
 try{const response=await fetch(q.recording.manifestUrl);if(!response.ok)throw new Error('Introduction data unavailable');const data=await response.json();if(token!==session||avatar!==current)return;if(!recordingMatches(q,data,selected.id))throw new Error('This recording does not match the edited question or examiner. Regenerate the audio and timing, or use Hear question.');
  const audio=new Audio(data.audioUrl);recordedAudio=audio;current.setSpeech(audio,data.visemeCues);state.transition('speaking');update();
  audio.onended=()=>{if(token!==session)return;current.clearSpeech();recordedAudio=null;state.transition('listening');update();$('status').textContent='Introduction complete. Listening preview; no recording or assessment.';};
  audio.onerror=()=>{if(token!==session)return;reset();$('status').textContent='Could not play the recorded introduction. Please retry.';};
  await audio.play();if(token===session)$('status').textContent='Recorded voice with approximate audio-aligned mouth shapes. Other questions still use device speech without lip sync.';
 }catch(e){if(token===session){reset();$('status').textContent=e.message;}}
};
$('face-view').onchange=()=>avatar?.setView($('face-view').value==='closeup');
$('face-render').onchange=()=>avatar?.setAppearance($('face-render').value);
$('mannerisms').onclick=()=>{
 if(!avatar)return;reset();avatar.setState('listening');$('state').textContent='Listening preview';$('status').textContent='20-second silent mannerism preview. No recording or answer evaluation.';
 clearTimeout(mannerTimer);const current=avatar;mannerTimer=setTimeout(()=>{if(avatar===current)update();},20000);
};

$('use-portrait').onclick=()=>{reset();dropAvatar();$('model-status').textContent='Showing the still concept portrait.';};
const interval=setInterval(()=>{
 if(state.state!=='preparing')return;
 const left=state.remaining(performance.now());$('timer').textContent=`${left}s preparation`;
 if(left===0){state.transition('speaking');$('timer').textContent='';say('Please begin speaking now.',false);}
},200);
window.addEventListener('pagehide',()=>{clearInterval(interval);clearTimeout(mannerTimer);recordedAudio?.pause();voice.cancel();avatar?.dispose();});
fillTopics();select(selected);setQuestion();$('bank-json').value=JSON.stringify(bank,null,2);

if(import.meta.env.DEV)window.examinerDebug={get avatar(){return avatar;},get state(){return state;},get bank(){return bank;}};
