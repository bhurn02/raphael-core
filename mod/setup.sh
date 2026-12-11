#!/bin/sh
# Raphael Core setup for macOS and Linux (ADR-022), the same steps as setup.ps1:
# the Lemo-Opuscar voice folder (a sparse clone of its core), then the optional Kokoro voice
# engine (two Python 3.12 venvs, the model and voices, the bridge unit tests as a smoke check).
#
#   sh mod/setup.sh               asks before Kokoro
#   sh mod/setup.sh --kokoro      installs it without asking (/raphael setup runs this)
#   sh mod/setup.sh --no-kokoro   clips only
#   options: --voice-dir <folder>, --python <command>, --skip-tests
#
# Safe to run twice. Downloads happen here only, never while the mod runs (rule 2.1).
# Keep the pins in step with setup.ps1.
set -eu

HERE=$(cd "$(dirname "$0")" && pwd)
VOICE_DIR=''
PYTHON=''
KOKORO=ask
SKIP_TESTS=0
while [ $# -gt 0 ]; do
  case "$1" in
    --voice-dir) VOICE_DIR=$2; shift 2 ;;
    --python) PYTHON=$2; shift 2 ;;
    --kokoro) KOKORO=yes; shift ;;
    --no-kokoro) KOKORO=no; shift ;;
    --skip-tests) SKIP_TESTS=1; shift ;;
    *) echo "unknown option: $1" >&2; exit 2 ;;
  esac
done

KOKORO_PACKAGES='kokoro-onnx==0.6.1 onnxruntime==1.32.0 numpy==2.5.5 soundfile==0.14.0'
KOKORO_IMPORT='import kokoro_onnx, onnxruntime, numpy, soundfile'
JA_PACKAGES='misaki==0.9.4 pyopenjtalk-plus==0.4.1.post10 fugashi==1.5.2 unidic-lite==1.0.8 jaconv==0.5.0 mojimoji==0.0.13 SudachiPy==0.7.0 sudachidict-core==20261015'
JA_IMPORT='import misaki, pyopenjtalk'
RELEASE='https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0'
LEMO_REPO='https://github.com/lemomo-ai/lemo-opuscar.git'

step() { printf '\n== %s\n' "$1"; }
ok() { printf '   ok: %s\n' "$1"; }
die() { printf '%s\n' "$1" >&2; exit 1; }

# A question with no terminal to answer it (/raphael setup) becomes a clear error.
yes_no() {
  [ -t 0 ] || die "$2"
  printf '   %s [Y/n] ' "$1"
  read -r answer || answer=n
  case "$answer" in ''|y|Y|yes|YES) return 0 ;; *) return 1 ;; esac
}

# The venv's Python: bin/ on macOS and Linux, Scripts/ under Git Bash on Windows.
venv_python() {
  if [ -x "$1/bin/python" ]; then echo "$1/bin/python"; else echo "$1/Scripts/python.exe"; fi
}

imports_ok() { [ -x "$1" ] && "$1" -c "$2" >/dev/null 2>&1; }

sha256() {
  if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | cut -d' ' -f1
  else shasum -a 256 "$1" | cut -d' ' -f1; fi
}

file_size() { wc -c <"$1" | tr -d ' '; }

model_ok() { [ -f "$1" ] && [ "$(file_size "$1")" = "$2" ] && [ "$(sha256 "$1")" = "$3" ]; }

find_python() {
  if [ -n "$PYTHON" ]; then echo "$PYTHON"; return; fi
  for c in python3.12 python3 python; do
    if command -v "$c" >/dev/null 2>&1 && "$c" -c 'import sys; sys.exit(sys.version_info[:2] != (3, 12))' 2>/dev/null; then
      echo "$c"; return
    fi
  done
}

new_venv() { # dir, packages, import check
  py=$(venv_python "$1")
  if imports_ok "$py" "$3"; then ok "$1 already set up"; return; fi
  if [ ! -x "$py" ]; then "$PY312" -m venv "$1"; py=$(venv_python "$1"); fi
  "$py" -m pip --version >/dev/null 2>&1 || "$py" -m ensurepip --upgrade
  # shellcheck disable=SC2086
  "$py" -m pip install --disable-pip-version-check $2
  imports_ok "$py" "$3" || die "$1 installed but '$3' fails"
  ok "$1 ready"
}

get_model() { # name, size, sha256
  path="$MODEL_DIR/$1"
  if model_ok "$path" "$2" "$3"; then ok "$1 present, hash matches"; return; fi
  echo "   downloading $1 ($(($2 / 1048576)) MB)"
  curl -L --fail --retry 3 -o "$path.part" "$RELEASE/$1"
  if ! model_ok "$path.part" "$2" "$3"; then
    rm -f "$path.part"
    die "$1: size or SHA-256 does not match the known release file"
  fi
  mv -f "$path.part" "$path"
  ok "$1 downloaded, hash matches"
}

# --- Voice folder: Lemo-Opuscar ---
[ -n "$VOICE_DIR" ] || VOICE_DIR=${LEMO_OPUSCAR_HOME:-$HOME/lemo-opuscar}
VOICE_DIR=${VOICE_DIR%/}
MODEL_DIR="$VOICE_DIR/core/tts"
step "Voice folder: $VOICE_DIR"
if [ -d "$VOICE_DIR" ] && [ -n "$(ls -A "$VOICE_DIR" 2>/dev/null)" ]; then
  ok 'already there, left as it is'
elif command -v git >/dev/null 2>&1; then
  # Raphael uses only core/ (the Kokoro core and asr_check.py); the films stay on GitHub.
  git clone --depth 1 --filter=blob:none --sparse "$LEMO_REPO" "$VOICE_DIR"
  git -C "$VOICE_DIR" sparse-checkout set core
  ok 'Lemo-Opuscar cloned (core only; the whole library: git -C <folder> sparse-checkout disable)'
else
  echo '   git not found: making an empty voice folder instead of cloning Lemo-Opuscar'
fi
mkdir -p "$MODEL_DIR"

# A Lemo-Opuscar git checkout should not see the voice engine as new files.
EXCLUDE="$VOICE_DIR/.git/info/exclude"
if [ -f "$EXCLUDE" ]; then
  for entry in '.venv/' '.venv-ja/' 'core/tts/*.onnx' 'core/tts/*.bin'; do
    grep -qxF "$entry" "$EXCLUDE" || echo "$entry" >>"$EXCLUDE"
  done
fi

# --- Kokoro voice engine (optional) ---
engine_ok() {
  imports_ok "$(venv_python "$VOICE_DIR/.venv")" "$KOKORO_IMPORT" &&
    imports_ok "$(venv_python "$VOICE_DIR/.venv-ja")" "$JA_IMPORT" &&
    model_ok "$MODEL_DIR/kokoro-v1.0.onnx" 325532387 7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5 &&
    model_ok "$MODEL_DIR/voices-v1.0.bin" 28214398 bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d
}

step 'Kokoro voice engine (optional)'
if [ "$KOKORO" = no ]; then
  ok 'skipped (--no-kokoro): recorded clips play, other replies show as subtitles'
elif [ "$KOKORO" = ask ] && ! engine_ok; then
  echo '   Speaks every reply aloud, not only the recorded lines. Runs on this machine, no cloud.'
  echo '   Downloads about 350 MB (model) plus Python packages. Without it, replies show as subtitles.'
  if yes_no 'Install Kokoro now?' 'Run with --kokoro or --no-kokoro.'; then KOKORO=yes
  else KOKORO=no; ok 'skipped: run setup.sh --kokoro later to add it'; fi
else
  KOKORO=yes
fi

if [ "$KOKORO" = yes ]; then
  PY312=$(find_python)
  if [ -z "$PY312" ] && ! engine_ok; then
    die 'Kokoro needs Python 3.12 (python3.12). Install it (macOS: brew install python@3.12; Linux: your package manager), then try again.'
  fi

  step 'Kokoro venv (.venv)'
  new_venv "$VOICE_DIR/.venv" "$KOKORO_PACKAGES" "$KOKORO_IMPORT"

  step 'Japanese venv (.venv-ja)'
  new_venv "$VOICE_DIR/.venv-ja" "$JA_PACKAGES" "$JA_IMPORT"

  step "Kokoro model ($MODEL_DIR)"
  get_model kokoro-v1.0.onnx 325532387 7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5
  get_model voices-v1.0.bin 28214398 bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d

  if [ "$SKIP_TESTS" = 0 ]; then
    step 'Smoke check: bridge unit tests'
    "$(venv_python "$VOICE_DIR/.venv")" -m unittest discover -s "$HERE/bridge/tests"
  fi
fi

step 'Done'
if [ -n "${LEMO_OPUSCAR_HOME:-}" ] && [ "$VOICE_DIR" = "${LEMO_OPUSCAR_HOME%/}" ]; then
  echo '   The mod finds this folder through LEMO_OPUSCAR_HOME.'
elif [ "$VOICE_DIR" = "$HOME/lemo-opuscar" ]; then
  echo '   The mod finds this folder on its own.'
else
  echo "   Point the mod at it: /raphael path $VOICE_DIR"
fi
