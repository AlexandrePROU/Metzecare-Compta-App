@echo off
title Installation — Finance Dashboard METZE
color 0A
echo.
echo  ============================================
echo   Finance Dashboard METZE — Installation
echo  ============================================
echo.

:: Check Node.js
node --version >nul 2>&1
if errorlevel 1 (
  echo  [ERREUR] Node.js non trouve !
  echo.
  echo  Telechargez Node.js sur : https://nodejs.org
  echo  Installez la version LTS (Long Term Support^)
  echo  puis relancez ce script.
  echo.
  pause
  start https://nodejs.org
  exit /b 1
)

echo  [OK] Node.js detecte :
node --version
echo.

:: Create .env if missing
if not exist .env (
  copy .env.example .env >nul
  echo  [INFO] Fichier .env cree depuis .env.example
  echo.
  echo  *** ACTION REQUISE ***
  echo  Editez le fichier .env et remplacez :
  echo    MAKE_API_TOKEN=your_make_api_token_here
  echo  par votre vrai token Make.com
  echo.
  notepad .env
)

:: Install dependencies
echo  Installation des dependances npm...
npm install
if errorlevel 1 (
  echo.
  echo  [ERREUR] npm install a echoue.
  pause
  exit /b 1
)

echo.
echo  ============================================
echo   Installation terminee !
echo   Lancez maintenant : 2_DEMARRER.bat
echo  ============================================
echo.
pause
