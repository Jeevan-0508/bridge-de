param(
  [switch]$Bundle
)

$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..\")).Path
$userProfilePath = [Environment]::GetFolderPath("UserProfile")
$rustBinPath = Join-Path $userProfilePath ".cargo\bin"
$visualStudioRoots = @(
  "C:\Program Files (x86)\Microsoft Visual Studio",
  "C:\Program Files\Microsoft Visual Studio"
) | Where-Object { Test-Path -LiteralPath $_ }
$msvcBinCandidates = Get-ChildItem $visualStudioRoots -Filter link.exe -Recurse -ErrorAction SilentlyContinue |
  Where-Object { $_.FullName -match "\\VC\\Tools\\MSVC\\[^\\]+\\bin\\Hostx64\\x64\\link\.exe$" } |
  Sort-Object FullName -Descending
$msvcLink = $msvcBinCandidates | Select-Object -First 1

if (-not $msvcLink) {
  throw "MSVC link.exe was not found. Install the Visual C++ Build Tools workload."
}

$msvcBinPath = $msvcLink.Directory.FullName
$vcToolsPath = (Resolve-Path (Join-Path $msvcBinPath "..\..\..\")).Path
$sdkLibCandidates = Get-ChildItem "C:\Program Files (x86)\Windows Kits\10\Lib" -Filter DbgHelp.Lib -Recurse -ErrorAction SilentlyContinue |
  Where-Object { $_.FullName -match "\\um\\x64\\DbgHelp\.Lib$" } |
  Sort-Object FullName -Descending
$sdkDbgHelp = $sdkLibCandidates | Select-Object -First 1

if (-not $sdkDbgHelp) {
  throw "Windows SDK x64 DbgHelp.Lib was not found. Install the Windows 10/11 SDK."
}

$sdkRoot = (Resolve-Path (Join-Path $sdkDbgHelp.Directory.FullName "..\..\")).Path
$sdkVersion = Split-Path $sdkRoot -Leaf
$sdkInstallRoot = (Resolve-Path (Join-Path $sdkRoot "..\..\")).Path

$env:Path = "$rustBinPath;$msvcBinPath;$env:Path"
$env:WindowsSdkDir = "$sdkInstallRoot\"
$env:WindowsSDKVersion = "$sdkVersion\"
$env:VCToolsInstallDir = "$vcToolsPath\"
$env:INCLUDE = "$vcToolsPath\include;$sdkRoot\um;$sdkRoot\shared;$sdkRoot\ucrt"
$env:LIB = "$vcToolsPath\lib\x64;$sdkRoot\um\x64;$sdkRoot\ucrt\x64"
$env:LIBPATH = "$vcToolsPath\lib\x64;$sdkRoot\um\x64;$sdkRoot\ucrt\x64"

Push-Location $repoRoot
try {
  Write-Host "Using MSVC: $msvcBinPath"
  Write-Host "Using Windows SDK: $sdkVersion"
  Write-Host "DbgHelp.Lib: $($sdkDbgHelp.FullName)"
  if ($Bundle) {
    pnpm --filter @bridge/desktop bundle
  } else {
    pnpm --filter @bridge/desktop build
  }
} finally {
  Pop-Location
}
