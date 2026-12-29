$ErrorActionPreference = 'Stop'
Push-Location (Join-Path $PSScriptRoot '../apps/backend')
try {
    if ($env:SPRING_PROFILES_INCLUDE -or $env:SPRING_DATASOURCE_URL -or $env:SPRING_APPLICATION_JSON) {
        throw 'Use a clean PowerShell session without Spring connection overrides.'
    }
    & mvn.cmd -q -DskipTests package
    if ($LASTEXITCODE -ne 0) { throw 'Backend build failed.' }
    $jar = Get-Item 'target/moneyflow-*.jar'
    if (@($jar).Count -ne 1) { throw 'Expected exactly one backend jar.' }
    $password = Read-Host 'Supabase database password (not your admin login)' -AsSecureString
    if (!$password.Length) { throw 'A database password is required.' }
    try {
        $env:MONEYFLOW_POOLER_PASSWORD = [System.Net.NetworkCredential]::new('', $password).Password
        & java -jar $jar.FullName --spring.profiles.active=hosted-admin --spring.flyway.enabled=false --app.payments.webhooks.delivery-enabled=false
        if ($LASTEXITCODE -ne 0) { throw 'Admin API exited with an error.' }
    } finally {
        Remove-Item Env:MONEYFLOW_POOLER_PASSWORD -ErrorAction SilentlyContinue
        $password.Dispose()
    }
} finally {
    Pop-Location
}
