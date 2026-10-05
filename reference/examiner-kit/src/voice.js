// Browser speech is a preview fallback. It provides no dependable viseme timing.
export class PreviewVoice {
  constructor(){this.generation=0;this.pending=null;}
  voices(){return globalThis.speechSynthesis?.getVoices().filter(v=>v.lang.startsWith('en'))??[];}
  cancel(){this.generation++;globalThis.speechSynthesis?.cancel();this.pending?.(false);this.pending=null;}
  speak(text,{voiceURI,rate=1}={}){
    this.cancel(); const generation=this.generation;
    if(!globalThis.speechSynthesis)return Promise.reject(new Error('Browser speech is unavailable. Use the visible question.'));
    return new Promise((resolve,reject)=>{
      const utterance=new SpeechSynthesisUtterance(text);this.pending=resolve;
      utterance.lang='en-GB';utterance.rate=rate;
      utterance.voice=this.voices().find(v=>v.voiceURI===voiceURI)??null;
      utterance.onend=()=>{if(generation===this.generation){this.pending=null;resolve(true);}};
      utterance.onerror=e=>{if(generation===this.generation){this.pending=null;reject(new Error(`Speech playback failed (${e.error}). Use the visible question.`));}};
      speechSynthesis.speak(utterance);
    });
  }
}
