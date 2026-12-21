@echo off
chcp 65001 >nul
title AFTERQ - lokal server
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js saknas pa den har datorn.
  echo  Installera "LTS" fran https://nodejs.org och dubbelklicka sedan pa start.bat igen.
  echo.
  start "" https://nodejs.org
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo  Installerar paket for forsta gangen, det tar en minut...
  call npm install
  if errorlevel 1 (
    echo  Installationen misslyckades. Kontrollera internetanslutningen och forsok igen.
    pause
    exit /b 1
  )
)

echo.
echo  Startar AFTERQ pa http://127.0.0.1:5173  (stang det har fonstret for att stoppa)
echo.
call npm run dev
pause
