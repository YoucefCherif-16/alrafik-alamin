$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $projectRoot
$envPath = Join-Path $projectRoot '.env'
if (-not (Test-Path -LiteralPath $envPath)) {
  throw 'Fichier .env introuvable dans le projet.'
}

$securePassword = Read-Host 'Colle le mot de passe d’application Gmail (16 caractères)' -AsSecureString
$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
try {
  $smtpPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
}

$smtpPassword = $smtpPassword -replace '\s', ''
if ($smtpPassword.Length -ne 16) {
  $smtpPassword = $null
  throw 'Aucune modification faite : un mot de passe d’application Gmail doit contenir 16 caractères après retrait des espaces.'
}

$lines = [IO.File]::ReadAllLines($envPath)
$found = $false
for ($i = 0; $i -lt $lines.Length; $i++) {
  if ($lines[$i] -match '^\s*SMTP_PASS\s*=') {
    $lines[$i] = 'SMTP_PASS="' + $smtpPassword + '"'
    $found = $true
  }
}
if (-not $found) {
  $lines += 'SMTP_PASS="' + $smtpPassword + '"'
}

[IO.File]::WriteAllLines($envPath, $lines, (New-Object System.Text.UTF8Encoding($false)))
$smtpPassword = $null
Write-Host 'SMTP_PASS mis à jour dans .env.' -ForegroundColor Green
Write-Host 'Redémarre le site avec npm run dev.' -ForegroundColor Yellow
