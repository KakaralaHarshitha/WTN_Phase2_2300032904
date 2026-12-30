# Start all 7 ShopNova Spring Boot microservices in separate windows
# Usage:
#   $env:DB_PASSWORD="your_mysql_password"   (optional, defaults to "root")
#   $env:JWT_SECRET="your-64-char-secret"    (optional; auto-generated per session if unset)
#   .\start-all-services.ps1

$jdk25 = "$env:USERPROFILE\.jdk\jdk-25"
$jdk25Alt = "C:\Program Files\Java\jdk-25"
if (Test-Path "$jdk25\bin\java.exe") {
    $env:JAVA_HOME = $jdk25
} elseif (Test-Path "$jdk25Alt\bin\java.exe") {
    $env:JAVA_HOME = $jdk25Alt
} elseif (-not $env:JAVA_HOME -and (Test-Path "C:\Program Files\Java\jdk-21\bin\java.exe")) {
    $env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
}

if (-not $env:JWT_SECRET) {
    $bytes = New-Object byte[] 48
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    $env:JWT_SECRET = [Convert]::ToBase64String($bytes)
    Write-Host "Generated session JWT_SECRET automatically for all 7 services." -ForegroundColor Yellow
}

$mvn = (Get-Command mvn -ErrorAction SilentlyContinue).Source
if (-not $mvn -and (Test-Path "$env:USERPROFILE\.maven\maven-3.9.12\bin\mvn.cmd")) {
    $mvn = "$env:USERPROFILE\.maven\maven-3.9.12\bin\mvn.cmd"
}

$services = @(
    @{ Name = "auth-service";      Port = 8081 },
    @{ Name = "product-service";   Port = 8082 },
    @{ Name = "cart-service";      Port = 8083 },
    @{ Name = "order-service";     Port = 8084 },
    @{ Name = "payment-service";   Port = 8085 },
    @{ Name = "inventory-service"; Port = 8086 },
    @{ Name = "delivery-service";  Port = 8087 }
)

$base = Split-Path -Parent $MyInvocation.MyCommand.Path

foreach ($svc in $services) {
    $dir = Join-Path $base $svc.Name
    $jar = Join-Path $dir "target\$($svc.Name)-1.0.0.jar"
    Write-Host "Starting $($svc.Name) on port $($svc.Port)..." -ForegroundColor Cyan
    if (Test-Path $jar) {
        $javaBin = if ($env:JAVA_HOME) { "$env:JAVA_HOME\bin\java.exe" } else { "java" }
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$dir'; & '$javaBin' -jar '$jar'"
    } elseif ($mvn) {
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$dir'; & '$mvn' spring-boot:run"
    } else {
        Write-Host "ERROR: Neither built JAR nor Maven found for $($svc.Name)." -ForegroundColor Red
    }
    Start-Sleep -Seconds 2
}

Write-Host "All 7 microservices launched! Wait ~20 seconds for Spring Boot initialization." -ForegroundColor Green
