/** A playback admission gate, not an audio player or microphone implementation.
 * Call beginRequest and stop existing audio synchronously BEFORE sending a new
 * turn/language change. Backend acknowledgements must echo request_id.
 */
export class GenerationGate {
  constructor(sessionId) {
    this.sessionId = sessionId;
    this.minimumGeneration = 0;
    this.active = null;
    this.pendingRequest = null;
    this.nextChunk = 0;
    this.finished = false;
  }
  beginRequest(requestId) {
    if (!requestId || typeof requestId !== "string") throw new Error("request_id required");
    if (this.active) this.minimumGeneration = Math.max(this.minimumGeneration, this.active.generation + 1);
    this.active = null;
    this.pendingRequest = requestId;
    this.nextChunk = 0;
    this.finished = false;
  }
  acknowledge(packet) {
    if (packet.session_id !== this.sessionId || packet.request_id !== this.pendingRequest || !this.pendingRequest) return false;
    if (!Number.isSafeInteger(packet.generation_id) || packet.generation_id < this.minimumGeneration || typeof packet.turn_id !== "string" || !packet.turn_id) return false;
    this.active = { generation: packet.generation_id, turn: packet.turn_id };
    this.minimumGeneration = packet.generation_id;
    this.pendingRequest = null;
    this.nextChunk = 0;
    this.finished = false;
    return true;
  }
  acceptsAudio(packet) {
    if (!this.active || this.pendingRequest || this.finished) return false;
    if (packet.session_id !== this.sessionId || packet.turn_id !== this.active.turn || packet.generation_id !== this.active.generation) return false;
    if (!Number.isSafeInteger(packet.chunk_index) || packet.chunk_index !== this.nextChunk) return false;
    this.nextChunk += 1;
    this.finished = packet.is_final === true;
    return true;
  }
}
