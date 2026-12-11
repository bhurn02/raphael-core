<#
.SYNOPSIS
  Sets up Raphael Core (ADR-022): the Lemo-Opuscar voice folder (a sparse clone of its core),
  the optional Kokoro voice engine (two Python venvs, the model and voices, then the bridge unit
  tests as a smoke check), and CLAUDE_CODE_PLUGIN_DIRS so the mod loads in every session.

.DESCRIPTION
  Safe to run twice: a venv that already imports its packages and a model file that already matches
  its hash are left alone. Downloads happen here only, never while the mod runs (rule 2.1).
  Recorded clips ship in mod/assets/voice and need none of this; without the engine, summarized
  replies show as subtitles.

.PARAMETER VoiceDir
  The voice folder. Default: LEMO_OPUSCAR_HOME, else %USERPROFILE%\lemo-opuscar (what the mod looks for).
  Another folder works too: point the mod at it with /raphael path <folder>.

.PARAMETER Python
  A Python 3.12 launcher command. Default: "py -3.12".

.PARAMETER Kokoro
  Install the Kokoro voice engine without asking. -NoKokoro skips it without asking (clips only).
  With neither, the script asks, unless the engine is already in place.

.PARAMETER Register
  Add this mod folder to the CLAUDE_CODE_PLUGIN_DIRS user variable, so the mod loads in every
  session after the app restarts. The repo's setup.ps1 passes it (a git clone); /raphael setup does
  not (the marketplace install already loads the mod). -NoRegister overrides it.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\setup.ps1   (from the repo root)
  /raphael setup                                           (inside Claude, marketplace install)
#>
[CmdletBinding()]
param(
  [string]$VoiceDir = '',
  [string]$Python = 'py -3.12',
  [switch]$SkipTests,
  [switch]$Register,
  [switch]$NoRegister,
  [switch]$Kokoro,
  [switch]$NoKokoro
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

# Pins: keep in step with README.md (Setup) and mod/bridge.
$KokoroPackages = @('kokoro-onnx==0.6.1', 'onnxruntime==1.32.0', 'numpy==2.5.5', 'soundfile==0.14.0')
$KokoroImport = 'import kokoro_onnx, onnxruntime, numpy, soundfile'
$JaPackages = @('misaki==0.9.4', 'pyopenjtalk-plus==0.4.1.post10', 'fugashi==1.5.2', 'unidic-lite==1.0.8',
  'jaconv==0.5.0', 'mojimoji==0.0.13', 'SudachiPy==0.7.0', 'sudachidict-core==20261015')
$JaImport = 'import misaki, pyopenjtalk'

# Kokoro v1.0 files from the official kokoro-onnx release (Apache 2.0, hexgrad/Kokoro-82M).
$Release = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0'
$ModelFiles = @(
  @{ Name = 'kokoro-v1.0.onnx'; Size = 325532387; Sha256 = '7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5' },
  @{ Name = 'voices-v1.0.bin'; Size = 28214398; Sha256 = 'bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d' }
)

# /raphael setup runs this with -NonInteractive: a question there becomes a clear error instead.
$Interactive = -not ([Environment]::GetCommandLineArgs() -match '^-NonI').Count
function Read-YesNo([string]$Question, [string]$Otherwise) {
  if (-not $Interactive) { throw $Otherwise }
  $answer = Read-Host "   $Question [Y/n]"
  return ($answer -eq '' -or $answer -match '^(y|yes)$')
}

function Write-Step([string]$Text) { Write-Host "`n== $Text" -ForegroundColor Yellow }
function Write-Ok([string]$Text) { Write-Host "   ok: $Text" -ForegroundColor Green }

function Invoke-Checked([string]$Exe, [string[]]$Arguments) {
  & $Exe @Arguments
  if ($LASTEXITCODE -ne 0) { throw "$Exe $($Arguments -join ' ') exited $LASTEXITCODE" }
}

function Test-Imports([string]$Py, [string]$Code) {
  if (-not (Test-Path $Py)) { return $false }
  # pyopenjtalk prints an ONNX Runtime warning on import; only the exit code matters here.
  $null = & $Py -c $Code 2>&1
  return ($LASTEXITCODE -eq 0)
}

function New-Venv([string]$Dir, [string[]]$Packages, [string]$ImportCheck) {
  $py = Join-Path $Dir 'Scripts\python.exe'
  if (Test-Imports $py $ImportCheck) { Write-Ok "$Dir already set up"; return }
  if (-not (Test-Path $py)) {
    $launcher = $Python.Split(' ', [StringSplitOptions]::RemoveEmptyEntries)
    $launcherArgs = @()
    if ($launcher.Count -gt 1) { $launcherArgs = $launcher[1..($launcher.Count - 1)] }
    Invoke-Checked $launcher[0] ($launcherArgs + @('-m', 'venv', $Dir))
  }
  # A venv made by uv has no pip; ensurepip adds it.
  $null = & $py -m pip --version 2>&1
  if ($LASTEXITCODE -ne 0) { Invoke-Checked $py @('-m', 'ensurepip', '--upgrade') }
  Invoke-Checked $py (@('-m', 'pip', 'install', '--disable-pip-version-check') + $Packages)
  if (-not (Test-Imports $py $ImportCheck)) { throw "$Dir installed but '$ImportCheck' fails" }
  Write-Ok "$Dir ready"
}

function Test-ModelFile([string]$Path, [hashtable]$Spec) {
  if (-not (Test-Path $Path)) { return $false }
  if ((Get-Item $Path).Length -ne $Spec.Size) { return $false }
  return ((Get-FileHash $Path -Algorithm SHA256).Hash.ToLower() -eq $Spec.Sha256)
}

function Get-ModelFile([string]$Dir, [hashtable]$Spec) {
  $path = Join-Path $Dir $Spec.Name
  if (Test-ModelFile $path $Spec) { Write-Ok "$($Spec.Name) present, hash matches"; return }
  $part = "$path.part"
  $mb = [math]::Round($Spec.Size / 1MB)
  Write-Host "   downloading $($Spec.Name) ($mb MB)"
  Invoke-Checked 'curl.exe' @('-L', '--fail', '--retry', '3', '-o', $part, "$Release/$($Spec.Name)")
  if (-not (Test-ModelFile $part $Spec)) {
    Remove-Item $part -Force
    throw "$($Spec.Name): size or SHA-256 does not match the known release file"
  }
  Move-Item $part $path -Force
  Write-Ok "$($Spec.Name) downloaded, hash matches"
}

# --- Voice folder: Lemo-Opuscar ---
$LemoRepo = 'https://github.com/lemomo-ai/lemo-opuscar.git'
if (-not $VoiceDir) {
  $VoiceDir = $env:LEMO_OPUSCAR_HOME
  if (-not $VoiceDir) { $VoiceDir = Join-Path $env:USERPROFILE 'lemo-opuscar' }
}
$VoiceDir = $VoiceDir.TrimEnd('\', '/')
$ModelDir = Join-Path $VoiceDir 'core\tts'
Write-Step "Voice folder: $VoiceDir"
if (Test-Path (Join-Path $VoiceDir '*')) {
  Write-Ok 'already there, left as it is'
} elseif (Get-Command git -ErrorAction SilentlyContinue) {
  # Raphael uses only core/ (the Kokoro core and asr_check.py); the films stay on GitHub.
  Invoke-Checked 'git' @('clone', '--depth', '1', '--filter=blob:none', '--sparse', $LemoRepo, $VoiceDir)
  Invoke-Checked 'git' @('-C', $VoiceDir, 'sparse-checkout', 'set', 'core')
  Write-Ok 'Lemo-Opuscar cloned (core only; the whole library: git -C <folder> sparse-checkout disable)'
} else {
  Write-Host '   git not found: making an empty voice folder instead of cloning Lemo-Opuscar' -ForegroundColor DarkYellow
}
New-Item -ItemType Directory -Force $ModelDir | Out-Null

# A Lemo-Opuscar git checkout should not see the voice engine as new files.
$exclude = Join-Path $VoiceDir '.git\info\exclude'
if (Test-Path $exclude) {
  foreach ($entry in '.venv/', '.venv-ja/', 'core/tts/*.onnx', 'core/tts/*.bin') {
    if (-not (Select-String -Path $exclude -SimpleMatch $entry -Quiet)) { Add-Content $exclude $entry }
  }
}

# --- Kokoro voice engine (optional) ---
$KokoroPy = Join-Path $VoiceDir '.venv\Scripts\python.exe'
$JaPy = Join-Path $VoiceDir '.venv-ja\Scripts\python.exe'
function Test-Engine {
  (Test-Imports $KokoroPy $KokoroImport) -and (Test-Imports $JaPy $JaImport) -and
  -not ($ModelFiles | Where-Object { -not (Test-ModelFile (Join-Path $ModelDir $_.Name) $_) })
}

Write-Step 'Kokoro voice engine (optional)'
$installEngine = $false
if ($NoKokoro) {
  Write-Ok 'skipped (-NoKokoro): recorded clips play, other replies show as subtitles'
} elseif ($Kokoro -or (Test-Engine)) {
  $installEngine = $true
} else {
  Write-Host '   Speaks every reply aloud, not only the recorded lines. Runs on this machine, no cloud.'
  Write-Host '   Downloads about 350 MB (model) plus Python packages. Without it, replies show as subtitles.'
  $installEngine = Read-YesNo 'Install Kokoro now?' 'Run with -Kokoro or -NoKokoro.'
  if (-not $installEngine) { Write-Ok 'skipped: run setup.ps1 -Kokoro later to add it' }
}

if ($installEngine) {
  # Python 3.12 is only needed for the engine.
  $launcher = $Python.Split(' ', [StringSplitOptions]::RemoveEmptyEntries)
  $launcherArgs = @(); if ($launcher.Count -gt 1) { $launcherArgs = $launcher[1..($launcher.Count - 1)] }
  $null = & $launcher[0] @launcherArgs -c 'import sys' 2>&1
  if ($LASTEXITCODE -ne 0 -and -not (Test-Engine)) {
    Write-Host "   $Python not found."
    if (Get-Command winget -ErrorAction SilentlyContinue) {
      if (Read-YesNo 'Install Python 3.12 with winget?' 'Kokoro needs Python 3.12: run winget install Python.Python.3.12, then try again.') {
        Invoke-Checked 'winget' @('install', '--id', 'Python.Python.3.12', '-e', '--source', 'winget',
          '--accept-package-agreements', '--accept-source-agreements')
      } else { throw 'Kokoro needs Python 3.12. Install it, or run setup.ps1 -NoKokoro.' }
    } else { throw 'Kokoro needs Python 3.12 (py -3.12). Install it, or run setup.ps1 -NoKokoro.' }
  }

  Write-Step 'Kokoro venv (.venv)'
  New-Venv (Join-Path $VoiceDir '.venv') $KokoroPackages $KokoroImport

  Write-Step 'Japanese venv (.venv-ja)'
  New-Venv (Join-Path $VoiceDir '.venv-ja') $JaPackages $JaImport

  Write-Step "Kokoro model ($ModelDir)"
  foreach ($spec in $ModelFiles) { Get-ModelFile $ModelDir $spec }

  if (-not $SkipTests) {
    Write-Step 'Smoke check: bridge unit tests'
    Invoke-Checked $KokoroPy @('-m', 'unittest', 'discover', '-s', (Join-Path $PSScriptRoot 'bridge\tests'))
  }
}

$ModDir = $PSScriptRoot.TrimEnd('\', '/')
if ($Register -and -not $NoRegister) {
  Write-Step 'Load the mod in every session (CLAUDE_CODE_PLUGIN_DIRS)'
  $current = [Environment]::GetEnvironmentVariable('CLAUDE_CODE_PLUGIN_DIRS', 'User')
  $dirs = @(if ($current) { $current -split ';' | Where-Object { $_ } })
  if ($dirs | Where-Object { $_.TrimEnd('\', '/') -ieq $ModDir }) {
    Write-Ok 'already listed'
  } else {
    [Environment]::SetEnvironmentVariable('CLAUDE_CODE_PLUGIN_DIRS', (($dirs + $ModDir) -join ';'), 'User')
    Write-Ok "added $ModDir"
  }
}

Write-Step 'Done'
$default = Join-Path $env:USERPROFILE 'lemo-opuscar'
if ($env:LEMO_OPUSCAR_HOME -and ($VoiceDir -eq $env:LEMO_OPUSCAR_HOME.TrimEnd('\', '/'))) {
  Write-Host '   The mod finds this folder through LEMO_OPUSCAR_HOME.'
} elseif ($VoiceDir -eq $default) {
  Write-Host '   The mod finds this folder on its own.'
} else {
  Write-Host "   Point the mod at it: /raphael path $VoiceDir"
}
if ($Register -and -not $NoRegister) {
  Write-Host '   Restart the Claude desktop app. Raphael boots in the next session.'
}
