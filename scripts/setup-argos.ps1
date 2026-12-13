param(
  [string]$Python = "py",
  [string]$EnvironmentDirectory = ".bridge-de-venv"
)

$ErrorActionPreference = "Stop"
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$environmentPath = if ([System.IO.Path]::IsPathRooted($EnvironmentDirectory)) {
  $EnvironmentDirectory
} else {
  Join-Path $repoRoot $EnvironmentDirectory
}
$pythonPath = Join-Path $environmentPath "Scripts\python.exe"

if (-not (Test-Path -LiteralPath $pythonPath -PathType Leaf)) {
  if ($Python -eq "py") {
    & $Python -3.12 -m venv $environmentPath
  } else {
    & $Python -m venv $environmentPath
  }
  if ($LASTEXITCODE -ne 0) { throw "Could not create the Python environment." }
}

& $pythonPath -m pip install --upgrade pip argostranslate
if ($LASTEXITCODE -ne 0) { throw "Could not install Argos Translate." }

 $argosSetupCode = @'
import argostranslate.package as package

package.update_package_index()
supported = [
    item for item in package.get_available_packages()
    if (item.from_code, item.to_code) in {("de", "en"), ("en", "de")}
]
for item in supported:
    item.install()
print("Installed Argos models:", ", ".join(f"{item.from_code}->{item.to_code}" for item in supported))
'@
& $pythonPath -c $argosSetupCode
if ($LASTEXITCODE -ne 0) { throw "Could not install the German ↔ English Argos models." }

Write-Host "Argos is ready. Launch the native shell with:"
Write-Host "`$env:BRIDGE_DE_ARGOS_PYTHON = '$pythonPath'"
Write-Host ".\apps\desktop\src-tauri\target\release\bridge-de-desktop.exe"
