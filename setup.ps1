<#
.SYNOPSIS
  Raphael Core setup from a git clone: runs mod/setup.ps1 and loads the mod in every session
  (CLAUDE_CODE_PLUGIN_DIRS). A marketplace install uses /raphael setup instead.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\setup.ps1
  powershell -ExecutionPolicy Bypass -File .\setup.ps1 -NoKokoro
#>
[CmdletBinding()]
param(
  [string]$VoiceDir = '',
  [string]$Python = 'py -3.12',
  [switch]$SkipTests,
  [switch]$NoRegister,
  [switch]$Kokoro,
  [switch]$NoKokoro
)
$params = @{} + $PSBoundParameters
& (Join-Path $PSScriptRoot 'mod\setup.ps1') -Register @params
exit $LASTEXITCODE
