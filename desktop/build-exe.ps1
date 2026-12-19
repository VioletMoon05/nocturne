param(
    [switch]$Hybrid,
    [switch]$Embed,
    [switch]$SkipWebBuild,
    [switch]$UseRustLld,
    [switch]$Exact
)

$ErrorActionPreference = "Stop"
$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$DesktopDir = $PSScriptRoot

# Some Build Tools installations have OneCore libraries but no link.exe.
$oldLib = $env:LIB
$oldPath = $env:PATH
$oldLinker = $env:CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_LINKER
Push-Location $RepoRoot
try {
    Write-Host "==> Nocturne Desktop Build (Rust + tao/wry WebView2)" -ForegroundColor Yellow

    if ($Hybrid -and $Embed) { throw "Choose -Hybrid or -Embed." }
    if (-not $SkipWebBuild -and -not $Hybrid) {
        $preflightArgs = @("tools/check-assets.mjs")
        if ($Exact) { $preflightArgs += "--exact" }
        Write-Host "==> Checking 28 private build inputs..."
        & node @preflightArgs
        if ($LASTEXITCODE -ne 0) {
            throw "Preflight failed. Restore the 28 private inputs (see MISSING_ASSETS.md) or pass -SkipWebBuild to compile the online launcher."
        }

        & git lfs pull
        if ($LASTEXITCODE -ne 0) { throw "git lfs pull failed" }

        Write-Host "==> Installing JS dependencies (npm ci)..."
        & npm.cmd ci
        if ($LASTEXITCODE -ne 0) { throw "npm ci failed" }

        Write-Host "==> Running JS tests (npm test)..."
        & npm.cmd test
        if ($LASTEXITCODE -ne 0) { throw "npm test failed" }

        Write-Host "==> Building production bundle (npm run build)..."
        & npm.cmd run build
        if ($LASTEXITCODE -ne 0) { throw "npm run build failed" }
    }

    Push-Location $DesktopDir
    try {
        if ($UseRustLld) {
            $vswhere = "${env:ProgramFiles(x86)}\Microsoft Visual Studio\Installer\vswhere.exe"
            $vs = & $vswhere -all -products * -property installationPath | Select-Object -First 1
            $sdk = "${env:ProgramFiles(x86)}\Windows Kits\10"
            $version = Get-ChildItem "$sdk\Lib" -Directory |
                Where-Object { Test-Path "$($_.FullName)\um\x64\kernel32.lib" } |
                Sort-Object Name -Descending | Select-Object -First 1 -ExpandProperty Name
            $vc = Get-Item "$vs\VC\Tools\MSVC\*\lib\onecore\x64" |
                Sort-Object FullName -Descending | Select-Object -First 1 -ExpandProperty FullName
            if (!$vc -or !$version) { throw "Missing x64 OneCore libraries or Windows SDK" }
            $env:CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_LINKER = "$(rustc --print sysroot)\lib\rustlib\x86_64-pc-windows-msvc\bin\rust-lld.exe"
            $env:LIB = "$vc;$sdk\Lib\$version\um\x64;$sdk\Lib\$version\ucrt\x64"
            $env:PATH = "$sdk\bin\$version\x64;$oldPath"
        }
        $cargoArgs = @("build", "--release", "--locked")
        if ($Hybrid) { $cargoArgs += @("--features", "nocturne-app/hybrid") }
        if ($Embed) {
            if (-not (Test-Path (Join-Path $RepoRoot "dist/index.html"))) {
                throw "dist/index.html not found. Run without -SkipWebBuild first before using -Embed."
            }
            $cargoArgs += @("--features", "nocturne-app/embed-dist")
        }

        Write-Host "==> Building Rust desktop binary (cargo $($cargoArgs -join ' '))..."
        & cargo @cargoArgs
        if ($LASTEXITCODE -ne 0) { throw "cargo build failed" }

        $exe = Join-Path $DesktopDir "target/release/nocturne.exe"
        if (Test-Path $exe) {
            $mb = [math]::Round((Get-Item $exe).Length / 1MB, 2)
            Write-Host "==> Ready: $exe ($mb MB)" -ForegroundColor Green
        }
    } finally {
        Pop-Location
    }
} finally {
    $env:LIB = $oldLib
    $env:PATH = $oldPath
    $env:CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_LINKER = $oldLinker
    Pop-Location
}
