// Content-independent, event-based movement. No scores or candidate emotions enter this class.
const smooth=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export class PresenceMotion {
 constructor(persona,random=Math.random){this.persona=persona;this.random=random;this.t=0;this.blinkAt=2;this.gazeAt=1;this.nodAt=5;this.gaze=[0,0];this.target=[0,0];this.nodStart=-100;}
 between(a,b){return a+(b-a)*this.random();}
 step(dt,state,reduced=false){
  this.t+=Math.min(Math.max(dt,0),.05);const t=this.t;
  if(t>this.blinkAt+.22)this.blinkAt=t+this.between(...this.persona.blink);
  const phase=t-this.blinkAt;
  let blink=0;
  if(phase>=0&&phase<.07)blink=phase/.07;
  else if(phase>=.07&&phase<.22)blink=1-(phase-.07)/.15;
  if(t>this.gazeAt){this.gazeAt=t+this.between(2.5,5.5);const center=this.random()<.72;this.target=center?[0,0]:[this.between(-.055,.055),this.between(-.025,.025)];}
  if(t>this.nodAt){this.nodAt=t+this.between(8,15);if(state==='listening')this.nodStart=t;}
  this.gaze[0]=smooth(this.gaze[0],reduced?0:this.target[0],9,dt);this.gaze[1]=smooth(this.gaze[1],reduced?0:this.target[1],9,dt);
  const age=t-this.nodStart;const nod=age>=0&&age<1.1?Math.sin(age/1.1*Math.PI*2)*Math.sin(age/1.1*Math.PI)*this.persona.nod:0;
  const welcome=state==='idle'?.55:1;
  return {eyeBlinkLeft:blink,eyeBlinkRight:blink,mouthSmileLeft:this.persona.smile*welcome,mouthSmileRight:this.persona.smile*welcome,
   headPitch:reduced?0:nod+this.gaze[1]*.15,headYaw:reduced?0:this.gaze[0]*.15,
   gazeX:this.gaze[0],gazeY:this.gaze[1]};
 }
}
