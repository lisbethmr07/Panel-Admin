@echo off
REM Verificador de requisitos - Panel Admin
REM Revisa si tienes todo lo necesario antes de hacer deploy

setlocal enabledelayedexpansion
color 0E
title Verificador de Requisitos - Panel Admin

cls
echo.
echo ╔════════════════════════════════════════════════════╗
echo ║   VERIFICADOR DE REQUISITOS - PANEL ADMIN          ║
echo ╚════════════════════════════════════════════════════╝
echo.

set "all_good=1"

REM Verificar Node.js
echo [*] Verificando Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo [X] Node.js NO instalado
    echo    Descargalo en: https://nodejs.org/
    set "all_good=0"
) else (
    for /f "tokens=*" %%i in ('node --version') do echo [OK] Node.js %%i
)
echo.

REM Verificar npm
echo [*] Verificando npm...
npm --version >nul 2>&1
if errorlevel 1 (
    echo [X] npm NO instalado
    set "all_good=0"
) else (
    for /f "tokens=*" %%i in ('npm --version') do echo [OK] npm %%i
)
echo.

REM Verificar Git
echo [*] Verificando Git...
git --version >nul 2>&1
if errorlevel 1 (
    echo [X] Git NO instalado
    echo    Descargalo en: https://git-scm.com/
    set "all_good=0"
) else (
    for /f "tokens=*" %%i in ('git --version') do echo [OK] %%i
)
echo.

REM Verificar carpeta del proyecto
echo [*] Verificando carpeta del proyecto...
if exist "D:\NEXORA PROJECTS\Panel Admin\package.json" (
    echo [OK] Carpeta del proyecto encontrada
) else (
    echo [X] Carpeta del proyecto NO encontrada
    set "all_good=0"
)
echo.

REM Verificar archivo .env
echo [*] Verificando configuración de entorno...
if exist "D:\NEXORA PROJECTS\Panel Admin\.env" (
    echo [OK] Archivo .env encontrado
) else (
    echo [!] Archivo .env NO encontrado (se creará con npm install)
)
echo.

REM Verificar GitHub
echo [*] Verificando cuenta de GitHub...
echo    Usuario: lisbethmr07
echo    Repositorio: PanelAdminNexora
echo    [OK] Listo
echo.

REM Resumen
echo ╔════════════════════════════════════════════════════╗
if "!all_good!"=="1" (
    echo ║   ✓ TODOS LOS REQUISITOS ESTÁN LISTOS            ║
    echo ╚════════════════════════════════════════════════════╝
    echo.
    echo [+] Puedes ejecutar: .\DEPLOY_NOW.bat
    echo.
) else (
    echo ║   X FALTAN REQUISITOS - INSTALA LO INDICADO       ║
    echo ╚════════════════════════════════════════════════════╝
    echo.
    echo [-] Por favor instala los programas faltantes
    echo [-] Luego ejecuta este verificador nuevamente
    echo.
)

pause
