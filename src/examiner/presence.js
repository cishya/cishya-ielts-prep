// Content-independent, event-based movement. No scores or candidate emotions enter this class.
const smooth = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

export class PresenceMotion {
  constructor(persona, random = Math.random) {
    this.persona = persona;
    this.random = random;
    this.t = 0;
    this.blinkAt = 2;
    this.gazeAt = 1;
    this.nodAt = 5;
    this.gaze = [0, 0];
    this.target = [0, 0];
    this.nodStart = -100;
  }

  between(a, b) {
    return a + (b - a) * this.random();
  }

  step(dt, state, reduced = false) {
    this.t += Math.min(Math.max(dt, 0), 0.05);
    const t = this.t;

    if (t > this.blinkAt + 0.22) {
      this.blinkAt = t + this.between(...this.persona.blink);
    }
    const phase = t - this.blinkAt;
    let blink = 0;
    if (phase >= 0 && phase < 0.065) {
      // Natural fast closing stroke (~65ms)
      blink = phase / 0.065;
    } else if (phase >= 0.065 && phase < 0.22) {
      // Organic cosine ease recovery (~155ms)
      blink = Math.cos(((phase - 0.065) / 0.155) * (Math.PI / 2));
    }
    blink = Math.max(0, Math.min(1, blink));

    if (t > this.gazeAt) {
      this.gazeAt = t + this.between(2.4, 5.2);
      // Realistic eye contact: examiner maintains attentive focus, with occasional micro-saccades
      const center = this.random() < 0.74;
      this.target = center ? [0, 0] : [this.between(-0.048, 0.048), this.between(-0.022, 0.022)];
    }

    if (t > this.nodAt) {
      this.nodAt = t + this.between(8, 15);
      if (state === 'listening') this.nodStart = t;
    }

    this.gaze[0] = smooth(this.gaze[0], reduced ? 0 : this.target[0], 11, dt);
    this.gaze[1] = smooth(this.gaze[1], reduced ? 0 : this.target[1], 11, dt);

    const age = t - this.nodStart;
    const nod = age >= 0 && age < 1.1
      ? Math.sin(age / 1.1 * Math.PI * 2) * Math.sin(age / 1.1 * Math.PI) * this.persona.nod
      : 0;

    const welcome = state === 'idle' ? 0.55 : 1;
    return {
      eyeBlinkLeft: blink,
      eyeBlinkRight: blink,
      mouthSmileLeft: this.persona.smile * welcome,
      mouthSmileRight: this.persona.smile * welcome,
      headPitch: reduced ? 0 : nod + this.gaze[1] * 0.15,
      headYaw: reduced ? 0 : this.gaze[0] * 0.15,
      gazeX: this.gaze[0],
      gazeY: this.gaze[1],
    };
  }
}
