export const CRITERIA = Object.freeze(['fluencyCoherence','lexicalResource','grammar','pronunciation']);
// No persona, emotion, accent preference, or appearance is accepted here.
// This is an evidence gate, NOT an IELTS scoring algorithm.
export function assessmentGate({audioUsable, sufficientSample, criteria} = {}) {
  if (audioUsable !== true) return {status:'unavailable', reason:'Audio quality has not been verified. Please check the recording.', overall:null};
  if (sufficientSample !== true) return {status:'unavailable', reason:'Not enough usable speech for an estimate.', overall:null};
  const missing = CRITERIA.filter(k => !criteria?.[k]?.supported || !Array.isArray(criteria[k].evidence) || !criteria[k].evidence.length);
  if (missing.length) return {status:'partial', missing, overall:null, reason:'All four criteria need evidence before an overall estimate can be considered.'};
  return {status:'ready-for-calibrated-assessor', overall:null, reason:'Evidence gate passed. A separately validated assessor must determine the estimate.'};
}
export class InterviewState {
  constructor(){this.state='idle';this.part=1;this.deadline=null;}
  transition(next){
    const allowed={idle:['speaking'], speaking:['listening','preparing','idle'], listening:['speaking','complete','idle'], preparing:['speaking','idle'], complete:['idle']};
    if(!allowed[this.state]?.includes(next)) throw new Error(`Invalid transition ${this.state} → ${next}`);
    this.state=next; if(next!=='preparing')this.deadline=null; return next;
  }
  prepare(now){if(this.part!==2)throw new Error('Preparation is for Part 2');this.transition('preparing');this.deadline=now+60000;}
  remaining(now){return this.deadline===null?null:Math.max(0,Math.ceil((this.deadline-now)/1000));}
  reset(part=this.part){this.state='idle';this.deadline=null;this.part=Number(part);}
}
const clamp = x => Math.max(0,Math.min(1,x));
// Pure, bounded weights. Input contains no transcript or candidate score.
export function expressionFrame(persona,state,t,{blink=0,reducedMotion=false}={}){
  const active=['speaking','listening'].includes(state);
  return {
    eyeBlinkLeft:clamp(blink),eyeBlinkRight:clamp(blink),
    mouthSmileLeft:active?persona.smile:persona.smile*.6,
    mouthSmileRight:active?persona.smile:persona.smile*.6,
    headPitch:reducedMotion?0:Math.sin(t*0.8)*persona.nod*(state==='listening'?1:.3),
    headYaw:reducedMotion?0:Math.sin(t*.29)*.012,
    breath:reducedMotion?0:Math.sin(t*1.45)*.0018
  };
}
export function validateCues(cues){
  if(!Array.isArray(cues))throw new Error('Viseme cues must be an array');
  let end=0;
  for(const c of cues){
    if(!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.start<end||c.end<=c.start||typeof c.shape!=='string')throw new Error('Invalid or overlapping viseme cue');
    end=c.end;
  }
  return cues;
}
export function cueAt(cues,time){return cues.find(c=>time>=c.start&&time<c.end)??null;}
