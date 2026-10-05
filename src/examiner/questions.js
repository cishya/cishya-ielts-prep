// The question bank is content, not animation logic. Antigravity should edit data/questions.json.
const nonempty=(x,max=4000)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
export function validateBank(bank){
 if(!bank||bank.version!==1||!nonempty(bank.title,200)||!Array.isArray(bank.questions))throw new Error('Expected version: 1, title, and a questions array.');
 if(bank.questions.length<3||bank.questions.length>1000)throw new Error('Use 3–1000 questions, with at least one enabled question in each part.');
 const ids=new Set();
 for(const q of bank.questions){
  if(!q||!nonempty(q.id,100)||!/^[a-z0-9][a-z0-9_-]*$/.test(q.id)||ids.has(q.id))throw new Error('Every question needs a unique lowercase id using letters, digits, hyphens or underscores.');ids.add(q.id);
  if(![1,2,3].includes(q.part)||!nonempty(q.text)||!nonempty(q.topic,100)||typeof q.enabled!=='boolean')throw new Error(`${q.id}: provide part (1–3), text, topic, and enabled (true/false).`);
  if(q.recording?.intro!==undefined&&!nonempty(q.recording.intro,500))throw new Error(`${q.id}: recording intro must be nonempty when provided.`);
  if(q.part===2&&(!q.cueCard||!Array.isArray(q.cueCard.points)||q.cueCard.points.length<1||q.cueCard.points.length>6||!q.cueCard.points.every(x=>nonempty(x,500))||!nonempty(q.cueCard.explain,1000)))throw new Error(`${q.id}: Part 2 needs cueCard.points (1–6) and cueCard.explain.`);
  if(q.recording&&(!nonempty(q.recording.manifestUrl,500)||!/^\/(?!\/)/.test(q.recording.manifestUrl)||!nonempty(q.recording.examinerId,100)))throw new Error(`${q.id}: recording needs a same-origin absolute manifestUrl and examinerId.`);
 }
 for(const q of bank.questions)if(q.relatedTo!==undefined){const parent=bank.questions.find(p=>p.id===q.relatedTo);if(q.part!==3||!parent||parent.part!==2)throw new Error(`${q.id}: relatedTo must reference a Part 2 question from a Part 3 question.`);}
 for(const part of [1,2,3])if(!bank.questions.some(q=>q.part===part&&q.enabled))throw new Error(`Part ${part} needs at least one enabled question.`);
 return bank;
}
export const questionsFor=(bank,part,topic='all')=>bank.questions.filter(q=>q.enabled&&q.part===Number(part)&&(topic==='all'||q.topic===topic));
export function spokenQuestion(q){return (q.part===2?`${q.text} You should say: ${q.cueCard.points.join('; ')}. ${q.cueCard.explain}`:q.text);}
export function recordingMatches(q,manifest,examinerId){return Boolean(q.recording&&q.recording.examinerId===examinerId&&manifest?.questionId===q.id&&manifest?.displayText===q.text&&manifest?.text===(q.recording.intro?q.recording.intro+' ':'')+spokenQuestion(q));}
