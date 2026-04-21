@echo off
title Build Production — Finance Dashboard METZE
echo.
echo  Build production en cours...
echo.

npm run build

if errorlevel 1 (
  echo  [ERREUR] Build echoue.
  pause
  exit /b 1
)

echo.
echo  Build termine ! Dossier : dist/
echo  Pour lancer en production : npm start
echo.
pause
