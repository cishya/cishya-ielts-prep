#!/usr/bin/env bash
set -euo pipefail

# Cishya AI Local Voice Stack Installer
# Verified revisions as of October 2026

WORKSPACE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MODELS_DIR="${WORKSPACE_DIR}/models"
mkdir -p "${MODELS_DIR}"

echo "[1/5] Detecting hardware acceleration..."
if command -v nvidia-smi &>/dev/null; then
  echo "NVIDIA GPU detected. Using CUDA runtime."
  TORCH_INDEX="https://download.pytorch.org/whl/cu121"
else
  echo "WARNING: No NVIDIA GPU detected. Installing CPU fallback (slower than real-time for TTS)."
  TORCH_INDEX="https://download.pytorch.org/whl/cpu"
fi

python3 -m venv "${WORKSPACE_DIR}/.venv"
source "${WORKSPACE_DIR}/.venv/bin/activate"
pip install --upgrade pip "setuptools<81" wheel

echo "[2/5] Installing FastAPI, faster-whisper, soundfile, numpy, scipy, and pydantic..."
pip install fastapi uvicorn[standard] websockets pydantic soundfile librosa scipy numpy \
  faster-whisper huggingface_hub httpx pytest

echo "[3/5] Cloning FunAudioLLM/CosyVoice at pinned Navoiy-compatible commit..."
if [ ! -d "${MODELS_DIR}/CosyVoice" ]; then
  git clone --recursive https://github.com/FunAudioLLM/CosyVoice.git "${MODELS_DIR}/CosyVoice"
  cd "${MODELS_DIR}/CosyVoice"
  git checkout 074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc
  git submodule update --init --recursive
  pip install -r requirements.txt
  cd "${WORKSPACE_DIR}"
fi

echo "[4/5] Downloading CosyVoice2-0.5B base model and aisha-org/navoiy-tts checkpoint..."
python3 - << 'EOF'
import os
from huggingface_hub import snapshot_download

models_dir = os.environ.get("MODELS_DIR", "./models")
cosy_base = os.path.join(models_dir, "CosyVoice/pretrained_models/CosyVoice2-0.5B")
navoiy_dir = os.path.join(models_dir, "navoiy-tts")

snapshot_download(
    repo_id="FunAudioLLM/CosyVoice2-0.5B",
    local_dir=cosy_base,
)
snapshot_download(
    repo_id="aisha-org/navoiy-tts",
    revision="912e6bb6663f11e5dec5de830ca06ea8dd4c985f",
    local_dir=navoiy_dir,
)
print("Successfully downloaded CosyVoice2-0.5B and aisha-org/navoiy-tts.")
EOF

if [ -f "${MODELS_DIR}/navoiy-tts/requirements.txt" ]; then
  pip install -r "${MODELS_DIR}/navoiy-tts/requirements.txt"
fi

echo "[5/5] Optional: To install Abduqayum/uzbek-tts-natural-speech-chatterbox fallback, run with INSTALL_CHATTERBOX=1"
if [ "${INSTALL_CHATTERBOX:-0}" = "1" ]; then
  git clone https://github.com/gokhaneraslan/chatterbox-finetuning.git "${MODELS_DIR}/chatterbox-finetuning"
  cd "${MODELS_DIR}/chatterbox-finetuning"
  pip install -r requirements.txt
  python3 setup.py
  huggingface-cli download Abduqayum/uzbek-tts-natural-speech-chatterbox --local-dir "${MODELS_DIR}/chatterbox-finetuning/uzbek_chatterbox"
  cp "${MODELS_DIR}/chatterbox-finetuning/uzbek_chatterbox/inference.py" "${MODELS_DIR}/chatterbox-finetuning/"
  cd "${WORKSPACE_DIR}"
fi

echo "Setup complete. Place your authorized 24kHz reference audio at: ${MODELS_DIR}/cishya_ref_24k.wav"
