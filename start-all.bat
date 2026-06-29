@echo off
echo Starting all microservices with Java 11...
echo.

:: Setup JAVA_HOME without trailing spaces
set "JAVA_HOME=%~dp0jdk11\jdk-11.0.23+9"
set "PATH=%JAVA_HOME%\bin;%PATH%"

echo Using JAVA_HOME: %JAVA_HOME%
echo.

echo [1/6] Starting Eureka Server (Service Registry)...
start "Eureka Server (8761)" cmd /k "cd eureka-server && mvnw spring-boot:run"

echo Waiting 15 seconds for Eureka to initialize...
timeout /t 15 /nobreak >nul

echo [2/6] Starting API Gateway...
start "API Gateway (8900)" cmd /k "cd api-gateway && mvnw spring-boot:run"

echo [3/6] Starting User Service...
start "User Service (8811)" cmd /k "cd user-service && mvnw spring-boot:run"

echo [4/6] Starting Product Catalog Service...
start "Product Catalog Service (8810)" cmd /k "cd product-catalog-service && mvnw spring-boot:run"

echo [5/6] Starting Order Service...
start "Order Service (8813)" cmd /k "cd order-service && mvnw spring-boot:run"

echo [6/6] Starting Product Recommendation Service...
start "Product Recommendation Service (8812)" cmd /k "cd product-recommendation-service && mvnw spring-boot:run"

echo.
echo All services have been launched in separate windows!
echo It may take 1-2 minutes for all services to fully start and register with Eureka.
echo You can check the Eureka Dashboard at: http://localhost:8761
echo.
pause
