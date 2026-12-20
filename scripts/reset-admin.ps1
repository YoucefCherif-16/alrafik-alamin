$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $projectRoot
if (-not (Test-Path -LiteralPath 'package.json') -or -not (Test-Path -LiteralPath '.env')) {
  throw 'Lancez ce script depuis le projet alrafik-alamin.'
}

$securePassword = Read-Host 'Nouveau mot de passe admin (12 caractères minimum)' -AsSecureString
$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
try {
  $adminPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
}

if ($adminPassword.Length -lt 12) {
  $adminPassword = $null
  throw 'Mot de passe trop court : choisissez au moins 12 caractères.'
}

$env:ADMIN_RESET_PASSWORD = $adminPassword
try {
  & npx tsx scripts/reset-admin.ts
  if ($LASTEXITCODE -ne 0) { throw 'La mise à jour du compte admin a échoué.' }
} finally {
  Remove-Item Env:ADMIN_RESET_PASSWORD -ErrorAction SilentlyContinue
  $adminPassword = $null
}

$envPath = Join-Path $projectRoot '.env'
$content = [IO.File]::ReadAllText($envPath)
$secretBytes = New-Object byte[] 48
$rng = [Security.Cryptography.RandomNumberGenerator]::Create()
try { $rng.GetBytes($secretBytes) } finally { $rng.Dispose() }
$jwtSecret = [Convert]::ToBase64String($secretBytes)
$jwtLine = 'JWT_SECRET="' + $jwtSecret + '"'
if ($content -match '(?m)^JWT_SECRET=') {
  $content = [regex]::Replace($content, '(?m)^JWT_SECRET=.*$', [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $jwtLine }, 1)
} else {
  $content = $content.TrimEnd() + "`n" + $jwtLine + "`n"
}
[IO.File]::WriteAllText($envPath, $content, (New-Object System.Text.UTF8Encoding($false)))
$secretBytes = $null
$jwtSecret = $null

Write-Host 'Compte admin et secret de session mis à jour. Redémarrez ensuite le site.' -ForegroundColor Green
