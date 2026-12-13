# 로컬 개발용 백엔드 실행 스크립트
# .env.local 의 DB 접속 정보를 환경변수로 읽어들인 뒤 스프링 부트를 실행한다.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

$envFile = Join-Path $PSScriptRoot '.env.local'
if (-not (Test-Path $envFile)) {
    Write-Error '.env.local 파일이 없습니다. DB_USERNAME, DB_PASSWORD 등을 먼저 설정해 주세요.'
}

Get-Content $envFile -Encoding UTF8 | ForEach-Object {
    $line = $_.Trim()
    if ($line -and -not $line.StartsWith('#') -and $line.Contains('=')) {
        $key, $value = $line.Split('=', 2)
        [Environment]::SetEnvironmentVariable($key.Trim(), $value.Trim(), 'Process')
    }
}

# 시스템에 Maven이 없으면 IntelliJ 내장 Maven을 사용한다
$mvn = (Get-Command mvn -ErrorAction SilentlyContinue).Source
if (-not $mvn) {
    $mvn = Get-ChildItem 'C:\Program Files\JetBrains\*\plugins\maven\lib\maven3\bin\mvn.cmd' -ErrorAction SilentlyContinue |
        Select-Object -First 1 -ExpandProperty FullName
}
if (-not $mvn) {
    Write-Error 'Maven을 찾을 수 없습니다. Maven을 설치하거나 IntelliJ에서 실행해 주세요.'
}

# 프로젝트 경로에 한글(예: 바탕 화면)이 있으면 spring-boot:run이 메인 클래스를 찾지 못하는 경우가 있어
# 실행 가능한 jar를 만든 뒤 java -jar로 실행한다
& $mvn -q -B package -DskipTests
if ($LASTEXITCODE -ne 0) {
    Write-Error 'Maven 빌드에 실패했습니다.'
}

$jar = Get-ChildItem (Join-Path $PSScriptRoot 'target') -Filter '*.jar' |
    Where-Object { $_.Name -notlike '*.original' } |
    Select-Object -First 1
& java -jar $jar.FullName
