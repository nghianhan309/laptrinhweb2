@echo off
echo ========================================================
echo   SHUTTING DOWN ALL MICROSERVICES
echo ========================================================
echo.
echo Sending termination signal to all Spring Boot instances...
wmic process where "name='java.exe' and commandline like '%%spring-boot%%'" call terminate >nul 2>&1
echo.
echo All microservices have been successfully stopped!
echo.
pause
