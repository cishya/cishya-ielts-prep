"""
test_criteria_pipeline_production.py — Comprehensive Test Suite for Criteria Checker Pipeline.

Verifies:
1. Robust Local CPU Pre-processing:
   - Silero VAD with ONNX runtime.
   - Millisecond pause durations and buckets (<400ms, 400-1000ms, >1000ms).
   - Mean Length of Run (MLR) calculation in duration and words.
   - Crash-proof handling of empty and silent audio.
2. Synchronized Cloud Orchestration:
   - asyncio.gather() with strict 4.0-second timeout.
   - Groq API whisper-large-v3-turbo integration.
   - Modal Wav2Vec2 CTC phoneme alignment.
   - Graceful fallback to text-only evaluation if Modal fails or times out.
3. Optimized Modal TTS Deployment:
   - Baked model weights in modal.Image layer (zero runtime downloads).
   - Short scaledown window (container_idle_timeout=60).
   - British RP examiner profile with [pause] silence and 0.85x pronunciation drills.
4. Stream Processing & Scoring Math:
   - Groq Llama-3.1-8b-instant prompt with VAD MLR and phoneme metrics.
   - <speech> tag interception streaming sentence chunks to Modal TTS.
   - Strict Python backend math rounding to nearest .0, .25, .5, or .75.
5. End-to-end WebSocket integration on /ws/checker.
"""

from __future__ import annotations

import asyncio
import json
import os
import sys

from scoring_math import (
    calculate_ielts_band_math,
    round_official_ielts,
    round_to_nearest_quarter,
)
from vad_onnx import (
    analyze_audio_vad_onnx,
    compute_speech_runs_and_mlr,
    load_audio_as_16k_mono,
)
from cloud_orchestrator import (
    call_groq_whisper,
    call_modal_phoneme_alignment,
    orchestrate_cloud_ingest,
    stream_groq_criteria_checker,
    synthesize_sentence_modal_tts,
)
from main import app
from starlette.testclient import TestClient

passed = 0
failed = 0


def check(name: str, condition: bool):
    global passed, failed
    if condition:
        print(f"  [PASS] {name}")
        passed += 1
    else:
        print(f"  [FAIL] {name}")
        failed += 1


async def run_production_tests():
    print("\n--- 1. Robust Local CPU Pre-processing (Silero VAD ONNX & MLR) ---")

    # Speech runs: 2 runs with a 700ms pause between them
    test_runs = [
        {"start": 0.5, "end": 3.5, "duration": 3.0},
        {"start": 4.2, "end": 8.2, "duration": 4.0},
    ]
    res_vad = compute_speech_runs_and_mlr(test_runs, recording_duration_sec=9.0, word_count=21)

    check("VAD status is ok", res_vad["status"] == "ok")
    check("Run count is 2", res_vad["run_count"] == 2)
    check("MLR duration ms is 3500.0", res_vad["mlr_duration_ms"] == 3500.0)
    check("MLR words per run is 10.5", res_vad["mlr_words"] == 10.5)
    check("Pause durations measured in ms", len(res_vad["pause_durations_ms"]) == 3)
    check("Pause durations contains 700.0ms gap", 700.0 in res_vad["pause_durations_ms"])
    check("Mean pause ms calculated", res_vad["mean_pause_ms"] > 0)
    check("Speech ratio calculated", res_vad["speech_ratio"] > 0.7)

    # Empty / Silent audio crash-proof check
    empty_vad = compute_speech_runs_and_mlr([], recording_duration_sec=5.0, word_count=0)
    check("Empty audio does not crash and reports no_speech_detected", empty_vad["status"] == "no_speech_detected")
    check("Empty audio has 0 runs and MLR 0.0", empty_vad["run_count"] == 0 and empty_vad["mlr_duration_ms"] == 0.0)

    # Corrupt audio bytes check
    corrupt_res = analyze_audio_vad_onnx(b"not_a_valid_audio_stream", audio_format="wav")
    check("Corrupt audio returns safe fallback without throwing", corrupt_res["run_count"] == 0)

    print("\n--- 2. Synchronized Cloud Orchestration (No Race Conditions) ---")

    dummy_wav = (
        b"RIFF$\x00\x00\x00WAVEfmt \x10\x00\x00\x00\x01\x00\x01\x00"
        b"\x80>\x00\x00\x00}\x00\x00\x02\x00\x10\x00data\x00\x00\x00\x00"
    )

    # Test orchestrate_cloud_ingest timeout and fallback
    asr_res, phoneme_res = await orchestrate_cloud_ingest(
        audio_bytes=dummy_wav,
        audio_format="wav",
        candidate_text="This is an automated test response.",
        timeout=4.0,
    )
    check("ASR result returned", "transcript" in asr_res)
    check("Modal fallback returns fallback_text_only when unconfigured", phoneme_res.get("status") == "fallback_text_only" or phoneme_res.get("fallback") is True)
    check("Modal fallback provides empty phoneme_errors without crashing", isinstance(phoneme_res.get("phoneme_errors"), list))

    print("\n--- 3. Optimized Modal Deployments (Bake Weights & Scaledown) ---")

    # Inspect modal_tts_app.py file for architectural guarantees
    with open("backend/python/modal_deploy/modal_tts_app.py", "r", encoding="utf-8") as f:
        tts_code = f.read()

    check("Modal TTS container bakes model weights directly into Image layer", "run_commands" in tts_code and "snapshot_download" in tts_code)
    check("Modal TTS sets short 60s scaledown window", "container_idle_timeout=60" in tts_code)
    check("Modal TTS does NOT use experimental memory snapshots", "enable_memory_snapshot=True" not in tts_code)
    check("Modal TTS injects 650ms [pause] silence", "0.65" in tts_code or "650" in tts_code)
    check("Modal TTS lowers speech speed to 0.85 for pronunciation drills", "pronunciation_speed_factor" in tts_code and "0.85" in tts_code)

    with open("backend/python/modal_deploy/modal_phoneme_app.py", "r", encoding="utf-8") as f:
        phoneme_code = f.read()

    check("Modal Phoneme aligner bakes Wav2Vec2 weights into Image layer", "facebook/wav2vec2-base-960h" in phoneme_code and "run_commands" in phoneme_code)
    check("Modal Phoneme aligner sets short 60s scaledown window", "container_idle_timeout=60" in phoneme_code)

    print("\n--- 4. Stream Processing & Strict Scoring Math (.0, .25, .5, .75) ---")

    # Test quarter-band rounding math
    check("Round 6.00 -> 6.0", round_to_nearest_quarter(6.0) == 6.0)
    check("Round 6.13 -> 6.25", round_to_nearest_quarter(6.13) == 6.25)
    check("Round 6.25 -> 6.25", round_to_nearest_quarter(6.25) == 6.25)
    check("Round 6.38 -> 6.50", round_to_nearest_quarter(6.38) == 6.5)
    check("Round 6.63 -> 6.75", round_to_nearest_quarter(6.63) == 6.75)
    check("Round 6.75 -> 6.75", round_to_nearest_quarter(6.75) == 6.75)
    check("Round 6.88 -> 7.00", round_to_nearest_quarter(6.88) == 7.0)

    # Test 4 criteria averaging with strict math
    # fc=6.0, lr=6.5, gra=6.5, pr=6.0 -> average = 6.25 -> quarter = 6.25
    m1 = calculate_ielts_band_math(fc=6.0, lr=6.5, gra=6.5, pr=6.0)
    check("Average 6.25 yields quarter band 6.25", m1["quarter_band"] == 6.25)
    check("Official IELTS rounding for 6.25 rounds up to 6.5", m1["official_band"] == 6.5)
    check("Quarter band formatted is '6.25'", m1["quarter_band_formatted"] == "6.25")

    # fc=7.0, lr=7.0, gra=6.5, pr=6.5 -> average = 6.75 -> quarter = 6.75, official = 7.0
    m2 = calculate_ielts_band_math(fc=7.0, lr=7.0, gra=6.5, pr=6.5)
    check("Average 6.75 yields quarter band 6.75", m2["quarter_band"] == 6.75)
    check("Official IELTS rounding for 6.75 rounds up to 7.0", m2["official_band"] == 7.0)

    # Test streaming and <speech> tag interception
    stream_events = []
    async for ev in stream_groq_criteria_checker(
        transcript="I believe that urban biodiversity is paramount for sustainable cities.",
        vad_metrics=res_vad,
        phoneme_data=phoneme_res,
        section_context="Part 3",
        topic_title="Urban Biodiversity",
    ):
        stream_events.append(ev)

    check("Stream produces events", len(stream_events) > 0)
    sentence_chunks = [e for e in stream_events if e["type"] == "sentence_chunk"]
    check("Sentence chunks intercepted from <speech> tags", len(sentence_chunks) > 0)

    eval_events = [e for e in stream_events if e["type"] == "evaluation"]
    check("Evaluation event produced", len(eval_events) == 1)
    eval_data = eval_events[0]["evaluation"]
    check("Evaluation contains quarter_band", "quarter_band" in eval_data)
    check("Evaluation contains scoring_math with 4 criteria", "scoring_math" in eval_data and eval_data["scoring_math"]["criteria_count"] == 4)

    print("\n--- 5. End-to-End WebSocket Pipeline (/ws/checker) ---")

    client = TestClient(app)
    with client.websocket_connect("/ws/checker") as ws:
        init_frame = json.loads(ws.receive_text())
        check("WebSocket /ws/checker connects and returns initial status", init_frame.get("type") == "status")

        # Send text recording evaluation
        ws.send_text(json.dumps({
            "action": "evaluate_recording",
            "text": "Living in modern cities is demanding, but parks provide tranquility.",
            "section": "Part 2",
            "topic_title": "City Life",
        }))

        received_types = set()
        received_eval = None
        for _ in range(60):
            msg = json.loads(ws.receive_text())
            msg_type = msg.get("type")
            received_types.add(msg_type)
            if msg_type == "evaluation":
                received_eval = msg.get("payload")
            if msg_type == "done":
                break

        check("WS receives vad_preprocessed status", "status" in received_types)
        check("WS streams audio chunks", "audio_chunk" in received_types)
        check("WS receives structured evaluation", "evaluation" in received_types and received_eval is not None)
        check("WS evaluation contains all 4 criteria", "criteria" in received_eval and len(received_eval["criteria"]) == 4)
        check("WS evaluation enforces strict quarter band", "quarter_band" in received_eval)
        check("WS completes with done message", "done" in received_types)

    print(f"\nCriteria Pipeline Production Test Results: {passed} passed, {failed} failed.")
    if failed > 0:
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(run_production_tests())
