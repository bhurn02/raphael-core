<#
.SYNOPSIS
  Sets up Raphael Core's voice engine (ADR-022): two Python venvs, the Kokoro model and voices,
  then the bridge unit tests as a smoke check.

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

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\setup.ps1
#>
[CmdletBinding()]
param(
  [string]$VoiceDir = '',
  [string]$Python = 'py -3.12',
  [switch]$SkipTests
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

# --- Voice folder ---
if (-not $VoiceDir) {
  $VoiceDir = $env:LEMO_OPUSCAR_HOME
  if (-not $VoiceDir) { $VoiceDir = Join-Path $env:USERPROFILE 'lemo-opuscar' }
}
$VoiceDir = $VoiceDir.TrimEnd('\', '/')
$ModelDir = Join-Path $VoiceDir 'core\tts'
Write-Step "Voice folder: $VoiceDir"
New-Item -ItemType Directory -Force $ModelDir | Out-Null

Write-Step 'Kokoro venv (.venv)'
New-Venv (Join-Path $VoiceDir '.venv') $KokoroPackages $KokoroImport

Write-Step 'Japanese venv (.venv-ja)'
New-Venv (Join-Path $VoiceDir '.venv-ja') $JaPackages $JaImport

# A lemo-opuscar git checkout should not see the Japanese venv as new files.
$exclude = Join-Path $VoiceDir '.git\info\exclude'
if ((Test-Path $exclude) -and -not (Select-String -Path $exclude -SimpleMatch '.venv-ja/' -Quiet)) {
  Add-Content $exclude '.venv-ja/'
  Write-Ok '.venv-ja/ added to .git/info/exclude'
}

Write-Step "Kokoro model ($ModelDir)"
foreach ($spec in $ModelFiles) { Get-ModelFile $ModelDir $spec }

if (-not $SkipTests) {
  Write-Step 'Smoke check: bridge unit tests'
  $kokoroPy = Join-Path $VoiceDir '.venv\Scripts\python.exe'
  Invoke-Checked $kokoroPy @('-m', 'unittest', 'discover', '-s', (Join-Path $PSScriptRoot 'mod\bridge\tests'))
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
Write-Host "   Load the mod: add $(Join-Path $PSScriptRoot 'mod') to CLAUDE_CODE_PLUGIN_DIRS and restart the app."
