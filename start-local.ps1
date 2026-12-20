$ErrorActionPreference = 'Stop'

$workspaceRoot = $PSScriptRoot
$backendRoot = Join-Path $workspaceRoot 'blood-bank-backend'
$frontendRoot = Join-Path $workspaceRoot 'blood-bank-frontend'

function ConvertTo-PlainText {
    param([System.Security.SecureString]$Value)

    $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($Value)
    try {
        return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
    }
    finally {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
    }
}

function ConvertTo-EncodedCommand {
    param([string]$Command)

    return [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($Command))
}

function Get-RequiredSecret {
    param([string]$Prompt)

    $secureValue = Read-Host $Prompt -AsSecureString
    if ($secureValue.Length -eq 0) {
        throw "$Prompt cannot be empty."
    }
    return ConvertTo-PlainText $secureValue
}

if (-not (Test-Path (Join-Path $backendRoot 'pom.xml'))) {
    throw "Backend project was not found at $backendRoot."
}
if (-not (Test-Path (Join-Path $frontendRoot 'package.json'))) {
    throw "Frontend project was not found at $frontendRoot."
}

$javaCandidates = @()
if ($env:JAVA_HOME) {
    $javaCandidates += $env:JAVA_HOME
}
$javaRoot = Join-Path $env:ProgramFiles 'Java'
$javaCandidates += @(Get-ChildItem -Path $javaRoot -Directory -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -match '^jdk-?25' } |
    Sort-Object Name -Descending |
    ForEach-Object { $_.FullName })

$javaHome = $null
foreach ($candidate in ($javaCandidates | Select-Object -Unique)) {
    $javaExecutable = Join-Path $candidate 'bin\java.exe'
    if (-not (Test-Path $javaExecutable)) {
        continue
    }

    $javaVersion = (& $javaExecutable -version 2>&1 | Out-String)
    if ($javaVersion -match 'version "(\d+)' -and [int]$Matches[1] -ge 25) {
        $javaHome = $candidate
        break
    }
}
if (-not $javaHome) {
    throw 'Install JDK 25 or later, or set JAVA_HOME to its installation folder.'
}

$maven = Get-Command mvn.cmd -ErrorAction SilentlyContinue
if (-not $maven) {
    $maven = Get-Command mvn -ErrorAction SilentlyContinue
}
$mavenPath = if ($maven) { $maven.Source } else { $null }
if (-not $mavenPath) {
    $localMavenRoot = Join-Path $env:LOCALAPPDATA 'Programs\Apache\Maven'
    $localMavenCandidates = @()
    if (Test-Path $localMavenRoot) {
        $localMavenCandidates += @(Get-ChildItem -Path $localMavenRoot -Directory -ErrorAction SilentlyContinue |
            Sort-Object Name -Descending |
            ForEach-Object { Join-Path $_.FullName 'bin\mvn.cmd' })
    }
    $localMavenCandidates += 'C:\Tools\apache-maven-3.9.11\bin\mvn.cmd'
    foreach ($candidate in $localMavenCandidates) {
        if (Test-Path $candidate) {
            $mavenPath = $candidate
            break
        }
    }
}
if (-not $mavenPath -or -not (Test-Path $mavenPath)) {
    throw 'Maven was not found. Install Maven or add mvn.cmd to PATH.'
}

$npm = Get-Command npm.cmd -ErrorAction SilentlyContinue
if (-not $npm) {
    throw 'npm was not found. Install Node.js 20.19+ or 22.12+ and restart PowerShell.'
}

if (-not (Test-Path (Join-Path $frontendRoot 'node_modules'))) {
    Push-Location $frontendRoot
    try {
        & $npm.Source install
        if ($LASTEXITCODE -ne 0) {
            throw 'npm install failed.'
        }
    }
    finally {
        Pop-Location
    }
}

$backendPortInUse = Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue
if ($backendPortInUse) {
    throw 'Port 8080 is already in use. Stop the existing backend before running this script.'
}

$databaseUser = Read-Host 'PostgreSQL username [postgres]'
if ([string]::IsNullOrWhiteSpace($databaseUser)) {
    $databaseUser = 'postgres'
}
$databasePassword = Get-RequiredSecret 'PostgreSQL password'

$env:JAVA_HOME = $javaHome
$env:Path = "$javaHome\bin;$env:Path"
$env:PORT = '8080'
$env:DATABASE_URL = 'jdbc:postgresql://localhost:5432/blood_bank'
$env:DATABASE_USERNAME = $databaseUser
$env:DATABASE_PASSWORD = $databasePassword

$powershellExe = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
if (-not (Test-Path $powershellExe)) {
    throw 'Windows PowerShell could not be found.'
}
$backendCommand = "Set-Location -LiteralPath '$backendRoot'; & '$mavenPath' spring-boot:run"
$backendArgs = @('-NoExit', '-EncodedCommand', (ConvertTo-EncodedCommand $backendCommand))
Start-Process -FilePath $powershellExe -WorkingDirectory $backendRoot -ArgumentList $backendArgs

Remove-Item Env:\DATABASE_PASSWORD
$databasePassword = $null

$frontendCommand = "Set-Location -LiteralPath '$frontendRoot'; & '$($npm.Source)' run dev -- --host 127.0.0.1"
$frontendArgs = @('-NoExit', '-EncodedCommand', (ConvertTo-EncodedCommand $frontendCommand))
Start-Process -FilePath $powershellExe -WorkingDirectory $frontendRoot -ArgumentList $frontendArgs

Write-Host ''
Write-Host 'Backend and frontend terminals are opening.'
Write-Host 'Frontend: http://localhost:5173'
Write-Host 'Keep both terminal windows open. Close them to stop the applications.'
