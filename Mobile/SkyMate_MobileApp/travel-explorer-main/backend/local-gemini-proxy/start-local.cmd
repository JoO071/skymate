@echo off
setlocal
set "PROJECT_DIR=%~dp0"
set "RUNTIME_DIR=%LOCALAPPDATA%\TravelExplorer\dotnet-8.0.34"

dotnet build "%PROJECT_DIR%local-gemini-proxy.csproj"
if errorlevel 1 exit /b %errorlevel%

if exist "%RUNTIME_DIR%\dotnet.exe" goto use_local_runtime
dotnet run --project "%PROJECT_DIR%local-gemini-proxy.csproj" --no-launch-profile --no-build
exit /b %errorlevel%

:use_local_runtime
set "DOTNET_ROOT=%RUNTIME_DIR%"
"%RUNTIME_DIR%\dotnet.exe" "%PROJECT_DIR%bin\Debug\net8.0\local-gemini-proxy.dll"
exit /b %errorlevel%
