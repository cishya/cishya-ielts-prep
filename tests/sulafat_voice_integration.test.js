import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeUzbek, pcmToWav, parseAudio, SulafatVoiceService } from '../backend/services/sulafatVoiceService.js';
import { detectExplicitLanguageSwitch } from '../backend/routes/practicePartner.js';

test('Uzbek text normalization preserves oʻ, gʻ, tutuq signs and all vowels', () => {
  const input = "O'zingiz O‘qish o’qish g`isht to'g'ri ma'no e’tibor bilim birinchi";
  const normalized = normalizeUzbek(input);

  assert.equal(normalized, "Oʻzingiz Oʻqish oʻqish gʻisht toʻgʻri maʼno eʼtibor bilim birinchi");
  // Every vowel i must be strictly preserved
  assert.equal(normalized.match(/i/gi)?.length, input.match(/i/gi)?.length);
  // Idempotent
  assert.equal(normalizeUzbek(normalized), normalized);
});

test('SulafatVoiceService builds separate payload with Sulafat for both English and Uzbek', () => {
  const service = new SulafatVoiceService();

  // 1. Uzbek examiner payload
  const uzPayload = service.buildPayload("O'zingizni tanishtiring.", 'uz', 'examiner');
  assert.equal(uzPayload.transcript, "Oʻzingizni tanishtiring.");
  assert.equal(uzPayload.language, 'uz');
  assert.equal(uzPayload.mode, 'examiner');
  assert.equal(uzPayload.interactionsPayload.generation_config.speech_config[0].voice, 'Sulafat');
  assert.ok(uzPayload.interactionsPayload.input[0].content[0].annotations[0].style.includes('examiner'));

  // 2. English conversation payload
  const enPayload = service.buildPayload("What do you enjoy most about your hometown?", 'en', 'conversation');
  assert.equal(enPayload.transcript, "What do you enjoy most about your hometown?");
  assert.equal(enPayload.language, 'en');
  assert.equal(enPayload.mode, 'conversation');
  assert.equal(enPayload.interactionsPayload.generation_config.speech_config[0].voice, 'Sulafat');
  assert.ok(enPayload.interactionsPayload.input[0].content[0].annotations[0].style.includes('adult female'));

  // Voice identity is always Sulafat
  assert.equal(service.voice, 'Sulafat');
});

test('SulafatVoiceService validates text length and markup characters', () => {
  const service = new SulafatVoiceService();

  assert.throws(() => service.buildPayload('', 'en'), /between 1 and 1800/);
  assert.throws(() => service.buildPayload('a'.repeat(1801), 'en'), /between 1 and 1800/);
  assert.throws(() => service.buildPayload('<speak>Hello</speak>', 'en'), /without control characters or HTML/);
});

test('pcmToWav creates valid 24kHz mono RIFF WAVE header', () => {
  const pcm = Buffer.alloc(4800, 0); // 100ms at 24kHz 16-bit
  const wav = pcmToWav(pcm, 24000, 1, 16);

  assert.equal(wav.subarray(0, 4).toString(), 'RIFF');
  assert.equal(wav.subarray(8, 12).toString(), 'WAVE');
  assert.equal(wav.subarray(12, 16).toString(), 'fmt ');
  assert.equal(wav.readUInt16LE(20), 1); // PCM
  assert.equal(wav.readUInt16LE(22), 1); // 1 channel
  assert.equal(wav.readUInt32LE(24), 24000); // 24kHz
  assert.equal(wav.subarray(36, 40).toString(), 'data');
  assert.equal(wav.readUInt32LE(40), 4800);
});

test('parseAudio decodes model output and pcm correctly', () => {
  const pcm = Buffer.alloc(240, 0);
  const sampleWav = pcmToWav(pcm, 24000, 1, 16);
  const base64Wav = sampleWav.toString('base64');

  const interactionsResp = {
    steps: [{
      type: 'model_output',
      content: [{ type: 'audio', data: base64Wav }]
    }]
  };

  const parsed = parseAudio(interactionsResp);
  assert.equal(parsed.subarray(0, 4).toString(), 'RIFF');
  assert.equal(parsed.length, sampleWav.length);
});

test('detectExplicitLanguageSwitch detects explicit language switch requests only', () => {
  // Uzbek triggers
  assert.equal(detectExplicitLanguageSwitch("Speak Uzbek"), 'uz');
  assert.equal(detectExplicitLanguageSwitch("Oʻzbekcha gapiring"), 'uz');
  assert.equal(detectExplicitLanguageSwitch("O'zbekcha gaplashaylik"), 'uz');
  assert.equal(detectExplicitLanguageSwitch("O'zbek tiliga o'ting"), 'uz');
  assert.equal(detectExplicitLanguageSwitch("Let's talk in uzbek"), 'uz');

  // English triggers
  assert.equal(detectExplicitLanguageSwitch("Switch to English"), 'en');
  assert.equal(detectExplicitLanguageSwitch("Inglizcha davom eting"), 'en');
  assert.equal(detectExplicitLanguageSwitch("Speak English"), 'en');
  assert.equal(detectExplicitLanguageSwitch("Let's talk in english"), 'en');

  // Isolated phrases and normal conversation must NOT trigger switch
  assert.equal(detectExplicitLanguageSwitch("My friend Alisher lives in Samarkand"), null);
  assert.equal(detectExplicitLanguageSwitch("I think reading books is very beneficial"), null);
  assert.equal(detectExplicitLanguageSwitch("Kitob o'qish inson dunyoqarashini boyitadi"), null);
});

test('Requirement 9 benchmark test passages payload generation', () => {
  const service = new SulafatVoiceService();

  const passage1 = "Good morning. Could you tell me your full name, please?";
  const p1 = service.buildPayload(passage1, 'en', 'examiner');
  assert.equal(p1.transcript, passage1);
  assert.equal(p1.interactionsPayload.generation_config.speech_config[0].voice, 'Sulafat');

  const passage2 = "Assalomu alaykum! Oʻzingizni qanday his qilyapsiz? Oʻqish va ishlaringiz qanday ketyapti?";
  const p2 = service.buildPayload(passage2, 'uz', 'conversation');
  assert.ok(p2.transcript.includes('Oʻzingizni'));
  assert.ok(p2.transcript.includes('Oʻqish'));
  assert.equal(p2.interactionsPayload.generation_config.speech_config[0].voice, 'Sulafat');

  const passage3 = "Bilim, fikr, qiziqish, birinchi, toʻgʻri, koʻngil, maʼno, eʼtibor.";
  const p3 = service.buildPayload(passage3, 'uz', 'supportive');
  assert.ok(p3.transcript.includes('maʼno'));
  assert.ok(p3.transcript.includes('eʼtibor'));
  assert.ok(p3.transcript.includes('toʻgʻri'));
  assert.equal(p3.interactionsPayload.generation_config.speech_config[0].voice, 'Sulafat');

  const passage4 = "Endi savolni ingliz tilida beraman. What do you enjoy most about your hometown?";
  const p4 = service.buildPayload(passage4, 'uz', 'supportive');
  assert.ok(p4.transcript.includes('What do you enjoy most'));
  assert.equal(p4.interactionsPayload.generation_config.speech_config[0].voice, 'Sulafat');
});
