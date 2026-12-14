<#
.SYNOPSIS
    Pengelola PostgreSQL portable lokal untuk kebutuhan development dan testing DigiLH.

.DESCRIPTION
    Menjalankan binary PostgreSQL di dalam digilh-infra/postgres/ secara on-demand
    tanpa perlu service Windows global. Kredensial default (admin/admin) hanya
    untuk development dan testing lokal sesuai digilh-api/.env.example.

.EXAMPLE
    .\digilh-infra\postgres-ctl.ps1 init
    .\digilh-infra\postgres-ctl.ps1 start
    .\digilh-infra\postgres-ctl.ps1 status
    .\digilh-infra\postgres-ctl.ps1 psql -Database digilh
    .\digilh-infra\postgres-ctl.ps1 stop
#>
[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [ValidateSet('init', 'start', 'stop', 'restart', 'status', 'psql')]
    [string]$Action = 'status',

    [int]$Port = 5432,

    [string]$User = 'admin',

    [string]$Password = 'admin',

    [string]$Database = 'postgres'
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$InfraDir = $PSScriptRoot
$PostgresRoot = Join-Path $InfraDir 'postgres'
$DataDir = Join-Path $PostgresRoot 'data'
$LogsDir = Join-Path $PostgresRoot 'logs'
$LogFile = Join-Path $LogsDir 'postgres.log'

function Resolve-PostgresBinDir {
    $candidates = @(
        (Join-Path $PostgresRoot 'bin'),
        (Join-Path $PostgresRoot 'pgsql\bin')
    )
    foreach ($candidate in $candidates) {
        if (Test-Path (Join-Path $candidate 'pg_ctl.exe')) {
            return $candidate
        }
    }
    throw "Binary PostgreSQL tidak ditemukan di '$PostgresRoot\bin' atau '$PostgresRoot\pgsql\bin'. Ekstrak binary PostgreSQL terlebih dahulu."
}

function Test-PortInUse {
    param([int]$TargetPort)
    $connections = Get-NetTCPConnection -LocalPort $TargetPort -State Listen -ErrorAction SilentlyContinue
    return ($null -ne $connections -and @($connections).Count -gt 0)
}

function Initialize-Cluster {
    param([string]$BinDir)

    $pgVersionFile = Join-Path $DataDir 'PG_VERSION'
    if (Test-Path $pgVersionFile) {
        Write-Host "Cluster PostgreSQL sudah terinisialisasi di: $DataDir" -ForegroundColor Yellow
        return
    }

    if (-not (Test-Path $DataDir)) {
        New-Item -ItemType Directory -Path $DataDir -Force | Out-Null
    }
    if (-not (Test-Path $LogsDir)) {
        New-Item -ItemType Directory -Path $LogsDir -Force | Out-Null
    }

    $initdbExe = Join-Path $BinDir 'initdb.exe'
    $pwFile = [System.IO.Path]::GetTempFileName()
    try {
        [System.IO.File]::WriteAllText($pwFile, $Password, [System.Text.UTF8Encoding]::new($false))
        Write-Host "Menginisialisasi cluster PostgreSQL di $DataDir (user: $User)..." -ForegroundColor Cyan
        & $initdbExe -D $DataDir -U $User --auth=scram-sha-256 --encoding=UTF8 --locale=C --pwfile="$pwFile"
        if ($LASTEXITCODE -ne 0) {
            throw "initdb.exe gagal dengan exit code $LASTEXITCODE"
        }
    }
    finally {
        if (Test-Path $pwFile) {
            Remove-Item $pwFile -Force -ErrorAction SilentlyContinue
        }
    }

    $pgConf = Join-Path $DataDir 'postgresql.conf'
    $confContent = Get-Content -Path $pgConf -Raw
    $confContent = $confContent -replace "(?m)^#?listen_addresses\s*=.*$", "listen_addresses = '127.0.0.1'"
    $confContent = $confContent -replace "(?m)^#?port\s*=.*$", "port = $Port"
    [System.IO.File]::WriteAllText($pgConf, $confContent, [System.Text.UTF8Encoding]::new($false))

    $pgHba = Join-Path $DataDir 'pg_hba.conf'
    $hbaContent = @"
# Konfigurasi akses lokal development & testing DigiLH
# TYPE  DATABASE        USER            ADDRESS                 METHOD
host    all             all             127.0.0.1/32            scram-sha-256
host    all             all             ::1/128                 scram-sha-256
"@
    [System.IO.File]::WriteAllText($pgHba, $hbaContent, [System.Text.UTF8Encoding]::new($false))

    Write-Host "Inisialisasi selesai. Jalankan '.\digilh-infra\postgres-ctl.ps1 start' untuk menyalakan server." -ForegroundColor Green
}

$BinDir = Resolve-PostgresBinDir
$PgCtlExe = Join-Path $BinDir 'pg_ctl.exe'
$PsqlExe = Join-Path $BinDir 'psql.exe'

switch ($Action) {
    'init' {
        Initialize-Cluster -BinDir $BinDir
    }
    'start' {
        $pgVersionFile = Join-Path $DataDir 'PG_VERSION'
        if (-not (Test-Path $pgVersionFile)) {
            Initialize-Cluster -BinDir $BinDir
        }
        if (-not (Test-Path $LogsDir)) {
            New-Item -ItemType Directory -Path $LogsDir -Force | Out-Null
        }

        & $PgCtlExe status -D $DataDir | Out-Null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "PostgreSQL portable sudah berjalan." -ForegroundColor Yellow
            exit 0
        }

        if (Test-PortInUse -TargetPort $Port) {
            throw "Port $Port sudah digunakan proses lain. Hentikan instance lain atau jalankan dengan -Port <port_lain>."
        }

        Write-Host "Menjalankan PostgreSQL portable pada 127.0.0.1:$Port..." -ForegroundColor Cyan
        & $PgCtlExe start -D $DataDir -l $LogFile -w -o "-p $Port"
        if ($LASTEXITCODE -ne 0) {
            throw "Gagal menjalankan PostgreSQL. Periksa log di $LogFile"
        }
        Write-Host "PostgreSQL portable aktif di 127.0.0.1:$Port." -ForegroundColor Green
    }
    'stop' {
        if (-not (Test-Path (Join-Path $DataDir 'PG_VERSION'))) {
            Write-Host "Cluster belum terinisialisasi." -ForegroundColor Yellow
            exit 0
        }
        & $PgCtlExe status -D $DataDir | Out-Null
        if ($LASTEXITCODE -ne 0) {
            Write-Host "PostgreSQL portable tidak sedang berjalan." -ForegroundColor Yellow
            exit 0
        }
        Write-Host "Menghentikan PostgreSQL portable..." -ForegroundColor Cyan
        & $PgCtlExe stop -D $DataDir -m fast -w
        Write-Host "PostgreSQL portable berhenti." -ForegroundColor Green
    }
    'restart' {
        if (-not (Test-Path $LogsDir)) {
            New-Item -ItemType Directory -Path $LogsDir -Force | Out-Null
        }
        Write-Host "Me-restart PostgreSQL portable..." -ForegroundColor Cyan
        & $PgCtlExe restart -D $DataDir -l $LogFile -m fast -w -o "-p $Port"
    }
    'status' {
        if (-not (Test-Path (Join-Path $DataDir 'PG_VERSION'))) {
            Write-Host "Cluster belum terinisialisasi. Jalankan '.\digilh-infra\postgres-ctl.ps1 init'." -ForegroundColor Yellow
            exit 0
        }
        & $PgCtlExe status -D $DataDir
    }
    'psql' {
        $env:PGPASSWORD = $Password
        try {
            & $PsqlExe -h 127.0.0.1 -p $Port -U $User -d $Database
        }
        finally {
            Remove-Item Env:\PGPASSWORD -ErrorAction SilentlyContinue
        }
    }
}
