# DangNote 로컬 개발용 MySQL 8.0 인스턴스 실행 스크립트
# 이 PC는 MariaDB가 3306, 3307 포트를 사용하므로 별도 데이터 폴더로 3308 포트에서 실행한다.
# 창을 닫거나 Ctrl+C를 누르면 MySQL이 종료된다.
$mysqld = 'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe'
$config = 'C:\Users\user\dangnote-mysql\my.ini'

if (-not (Test-Path $config)) {
    Write-Error "설정 파일이 없습니다: $config"
}

& $mysqld --defaults-file=$config --console
