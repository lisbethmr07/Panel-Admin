@echo off
REM Script de Deploy para Panel Admin - Lisbeth MR
REM Repositorio: https://github.com/lisbethmr07/PanelAdminNexora.git

setlocal enabledelayedexpansion
color 0A
title Panel Admin - Deploy (Nexora)

echo.
echo ========================================
echo   PANEL ADMIN NEXORA - DEPLOY
echo   Usuario: lisbethmr07
echo ========================================
echo.

REM Verificar si están instalados Node.js y Git
echo [*] Verificando requisitos...
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js no está instalado
    echo Descargalo de: https://nodejs.org/ (LTS recomendado)
    pause
    exit /b 1
)

git --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Git no está instalado
    echo Descargalo de: https://git-scm.com/
    pause
    exit /b 1
)

echo [OK] Requisitos verificados
echo.

REM Ir a la carpeta del proyecto
cd /d "D:\NEXORA PROJECTS\Panel Admin" || (
    echo [ERROR] No se pudo acceder a la carpeta
    pause
    exit /b 1
)

echo.
echo ========================================
echo Paso 1: Instalar dependencias
echo ========================================
echo.
npm install
if errorlevel 1 (
    echo [ERROR] Falló npm install
    pause
    exit /b 1
)
echo [OK] Dependencias instaladas
echo.

echo ========================================
echo Paso 2: Verificar código
echo ========================================
echo.
npm run type-check
npm run lint
npm run build
if errorlevel 1 (
    echo [ERROR] Falló el build
    pause
    exit /b 1
)
echo [OK] Build exitoso
echo.

echo ========================================
echo Paso 3: Configurar Git
echo ========================================
echo.
git config user.name "Lisbeth Martinez"
git config user.email "lisbethmartinez09@hotmail.com"
echo [OK] Configuración de Git lista
echo.

echo ========================================
echo Paso 4: Preparar archivos
echo ========================================
echo.
git add .
echo [OK] Archivos preparados
echo.

echo ========================================
echo Paso 5: Crear commit
echo ========================================
echo.
git commit -m "Initial commit: Panel Admin Nexora

- Codigo limpio y organizado
- Configuracion de Vercel lista
- README y documentacion
- Variables de entorno protegidas

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>" 2>nul

if errorlevel 1 (
    echo [*] Puede que ya exista un commit anterior (ignorando)
) else (
    echo [OK] Commit creado
)
echo.

echo ========================================
echo Paso 6: Conectar con GitHub
echo ========================================
echo.
git branch -M main
git remote remove origin >nul 2>&1
git remote add origin "https://github.com/lisbethmr07/PanelAdminNexora.git"
git push -u origin main

if errorlevel 1 (
    echo [ERROR] Falló el push a GitHub
    echo [*] Verifica:
    echo     - Tienes permisos en el repositorio
    echo     - GitHub CLI está autenticado
    echo     - La URL es correcta
    pause
    exit /b 1
)

echo [OK] Código subido a GitHub
echo.

echo ========================================
echo Paso 7: Desplegar en Vercel
echo ========================================
echo.
echo [*] Vercel se conectará automáticamente a GitHub
echo [*] Ve a: https://vercel.com
echo [*] Importa el repositorio: PanelAdminNexora
echo [*] Agrega variables de entorno:
echo     - VITE_PUBLIC_SUPABASE_URL
echo     - VITE_PUBLIC_SUPABASE_ANON_KEY
echo [*] Haz click en "Deploy"
echo.

pause

echo.
echo ========================================
echo [COMPLETADO] 🎉
echo ========================================
echo.
echo [+] Código limpiado y subido a GitHub
echo [+] URL: https://github.com/lisbethmr07/PanelAdminNexora
echo [+] Próximo: Ir a Vercel y hacer click en "Deploy"
echo.
pause
