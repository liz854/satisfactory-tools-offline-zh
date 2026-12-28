@echo off
setlocal
cd /d "%~dp0"
chcp 65001 >nul

rem Priority 1: bundled portable Node.js runtime (no Node installation required on user's PC)
set "NODE_EXE=%~dp0runtime\node.exe"

rem Fallback: system Node.js only if bundled runtime folder was deleted
if not exist "%NODE_EXE%" (
	set "NODE_EXE="
	where node.exe >nul 2>nul && set "NODE_EXE=node.exe"
	if not defined NODE_EXE if exist "C:\Program Files\nodejs\node.exe" set "NODE_EXE=C:\Program Files\nodejs\node.exe"
)

if not defined NODE_EXE (
	echo [ERROR] Cannot find runtime\node.exe. Please re-extract the complete ZIP archive.
	pause
	exit /b 1
)

"%NODE_EXE%" "%~dp0server.js" %*
if errorlevel 1 (
	echo.
	echo Server stopped with an error. Close this window to exit.
	pause
)
endlocal
