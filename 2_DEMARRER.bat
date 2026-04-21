@echo off
title Finance Dashboard — METZE
color 0A
echo.
echo  ============================================
echo   Finance Dashboard METZE — Demarrage
echo  ============================================
echo.

:: Check .env
if not exist .env (
  echo  [ERREUR] Fichier .env manquant.
  echo  Lancez d'abord : 1_INSTALLER.bat
  pause
  exit /b 1
)

:: Check node_modules
if not exist node_modules (
  echo  [ERREUR] Dependencies non installees.
  echo  Lancez d'abord : 1_INSTALLER.bat
  pause
  exit /b 1
)

echo  Demarrage du serveur backend (port 3001)...
echo  Demarrage du frontend Vite (port 3000)...
echo.
echo  Application disponible sur : http://localhost:3000
echo.
echo  Appuyez sur Ctrl+C pour arreter.
echo.

npm run dev
