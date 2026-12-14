// Content-independent, event-based movement with optional authentic exam room psychological anxiety simulation.
const smooth = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

export class PresenceMotion {
  constructor(persona, random = Math.random, options = {}) {
    this.persona = persona;
    this.random = random;
    this.t = 0;
    this.blinkAt = 2;
    this.gazeAt = 1;
    this.nodAt = 5;
    this.gaze = [0, 0];
    this.target = [0, 0];
    this.nodStart = -100;

    // Active Examiner Anxiety Simulator:
    // Models authentic examiner psychological stress behaviors:
    // - Marking notes / rubric scoring glances down at desk notepad (3-4s)
    // - Checking desk timer / clock (1.5s)
    // - Analytical evaluative gaze with micro-eyebrow raise (2-3s)
    // - Receptive affirmative nodding
    this.anxietySimulatorEnabled = !!options.enableAnxietySimulator;
    this.anxietyCycleAt = 5.0;
    this.anxietyAction = 'none'; // 'notes' | 'timer' | 'scrutiny' | 'nod' | 'none'
    this.anxietyActionStart = -100;
    this.anxietyActionDuration = 0;
    this.currentAnxietyCue = { type: 'receptive', label: 'Attentively listening...', icon: '👂' };
  }

  setAnxietySimulator(enabled) {
    this.anxietySimulatorEnabled = !!enabled;
    if (!enabled) {
      this.anxietyAction = 'none';
      this.currentAnxietyCue = { type: 'receptive', label: 'Attentively listening...', icon: '👂' };
    }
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

    let pitchOffset = 0;
    let yawOffset = 0;
    let browInnerUp = 0;

    // --- Active Examiner Anxiety Simulation Cycle ---
    if (this.anxietySimulatorEnabled && state === 'listening' && !reduced) {
      // Check if current anxiety action has completed
      const actionAge = t - this.anxietyActionStart;
      if (this.anxietyAction !== 'none' && actionAge > this.anxietyActionDuration) {
        this.anxietyAction = 'none';
        this.anxietyCycleAt = t + this.between(6.0, 12.0); // Next action in 6-12s
        this.currentAnxietyCue = { type: 'receptive', label: 'Attentively listening...', icon: '👂' };
      }

      // Trigger next psychological stress action
      if (this.anxietyAction === 'none' && t > this.anxietyCycleAt) {
        const roll = this.random();
        if (roll < 0.42) {
          // Action 1: Examiner looks down to mark notes / rubric (The classic candidate stressor!)
          this.anxietyAction = 'notes';
          this.anxietyActionStart = t;
          this.anxietyActionDuration = this.between(2.8, 4.2);
          this.currentAnxietyCue = {
            type: 'marking_notes',
            label: 'Examiner noting rubric observations…',
            icon: '✍️',
            duration: this.anxietyActionDuration,
          };
        } else if (roll < 0.72) {
          // Action 2: Examiner checks desk timer
          this.anxietyAction = 'timer';
          this.anxietyActionStart = t;
          this.anxietyActionDuration = this.between(1.4, 2.2);
          this.currentAnxietyCue = {
            type: 'checking_timer',
            label: 'Examiner monitoring section time…',
            icon: '⏱️',
            duration: this.anxietyActionDuration,
          };
        } else {
          // Action 3: Analytical scrutiny (Direct penetrating gaze)
          this.anxietyAction = 'scrutiny';
          this.anxietyActionStart = t;
          this.anxietyActionDuration = this.between(2.5, 3.8);
          this.currentAnxietyCue = {
            type: 'evaluating',
            label: 'Evaluating lexical range & coherence…',
            icon: '🧐',
            duration: this.anxietyActionDuration,
          };
        }
      }

      // Apply poses based on current active action
      if (this.anxietyAction === 'notes') {
        const pAge = t - this.anxietyActionStart;
        const blend = Math.sin((pAge / this.anxietyActionDuration) * Math.PI);
        // Cast eyes down to blotter notepad
        this.target = [0.03 * blend, -0.42 * blend];
        pitchOffset = 0.065 * blend;
        yawOffset = 0.02 * blend;
      } else if (this.anxietyAction === 'timer') {
        const pAge = t - this.anxietyActionStart;
        const blend = Math.sin((pAge / this.anxietyActionDuration) * Math.PI);
        // Look down-left towards timer on desk
        this.target = [-0.24 * blend, -0.32 * blend];
        pitchOffset = 0.03 * blend;
        yawOffset = -0.05 * blend;
      } else if (this.anxietyAction === 'scrutiny') {
        const pAge = t - this.anxietyActionStart;
        const blend = Math.sin((pAge / this.anxietyActionDuration) * Math.PI);
        this.target = [0, 0];
        browInnerUp = 0.22 * blend;
      }
    } else if (this.anxietyAction !== 'none') {
      this.anxietyAction = 'none';
      this.currentAnxietyCue = { type: 'receptive', label: state === 'speaking' ? 'Examiner Speaking' : 'Attentively listening...', icon: '👂' };
    }

    if (this.anxietyAction === 'none') {
      if (t > this.gazeAt) {
        this.gazeAt = t + this.between(2.4, 5.2);
        const center = this.random() < 0.74;
        this.target = center ? [0, 0] : [this.between(-0.048, 0.048), this.between(-0.022, 0.022)];
      }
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
      headPitch: reduced ? 0 : nod + this.gaze[1] * 0.15 + pitchOffset,
      headYaw: reduced ? 0 : this.gaze[0] * 0.15 + yawOffset,
      gazeX: this.gaze[0],
      gazeY: this.gaze[1],
      browInnerUp: browInnerUp,
      anxietyCue: this.currentAnxietyCue,
      isTakingNotes: this.anxietyAction === 'notes',
    };
  }
}
