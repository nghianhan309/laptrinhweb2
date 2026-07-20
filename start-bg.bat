@echo off
echo ========================================================
echo   RAINFOREST MICROSERVICES - BACKGROUND STARTUP
echo ========================================================
echo.

if not exist logs mkdir logs

:: Setup JAVA_HOME without trailing spaces
set "JAVA_HOME=%~dp0jdk11\jdk-11.0.23+9"
set "PATH=%JAVA_HOME%\bin;%PATH%"

echo [1/6] Starting Eureka Server... (Logs: logs\eureka.log)
start /B cmd /c "cd eureka-server && mvnw spring-boot:run > ..\logs\eureka.log 2>&1"

echo Waiting 15 seconds for Eureka to initialize...
timeout /t 15 >nul 2>&1

echo [2/6] Starting API Gateway... (Logs: logs\gateway.log)
start /B cmd /c "cd api-gateway && mvnw spring-boot:run > ..\logs\gateway.log 2>&1"

echo [3/6] Starting User Service... (Logs: logs\user.log)
start /B cmd /c "cd user-service && mvnw spring-boot:run > ..\logs\user.log 2>&1"

echo [4/6] Starting Product Catalog... (Logs: logs\catalog.log)
start /B cmd /c "cd product-catalog-service && mvnw spring-boot:run > ..\logs\catalog.log 2>&1"

echo [5/6] Starting Order Service... (Logs: logs\order.log)
start /B cmd /c "cd order-service && mvnw spring-boot:run > ..\logs\order.log 2>&1"

echo [6/6] Starting Product Recommendation... (Logs: logs\recommendation.log)
start /B cmd /c "cd product-recommendation-service && mvnw spring-boot:run > ..\logs\recommendation.log 2>&1"

echo [7/7] Starting VNPay Server (Node.js port 3000)... (Logs: logs\vnpay.log)
start /B cmd /c "cd order-service\src\main\java\com\rainbowforest\orderservice\vnpay && node server.js > ..\..\..\..\..\..\..\..\..\logs\vnpay.log 2>&1"

echo.
echo ========================================================
echo  ALL SERVICES ARE NOW RUNNING IN THE BACKGROUND!
echo  - No more CMD windows.
echo  - You can close this window now, the services will keep running!
echo  - To check logs, open the 'logs' folder.
echo  - TO STOP ALL SERVICES, double-click 'stop-all.bat'.
echo ========================================================
echo.
echo.
