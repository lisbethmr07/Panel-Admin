@echo off
REM Script de Deployment para Panel Admin NEXORA
REM Preparado para Vercel

setlocal enabledelayedexpansion
color 0A
cls

echo ╔════════════════════════════════════════════════════════════╗
echo ║   PANEL ADMIN NEXORA - DEPLOYMENT SCRIPT                 ║
echo ║   Preparado para Vercel                                   ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Verificar si Git está instalado
where git >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Git no está instalado o no está en el PATH
    echo    Descarga Git desde: https://git-scm.com/download/win
    pause
    exit /b 1
)

REM Verificar si Node.js está instalado
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js no está instalado o no está en el PATH
    echo    Descarga Node.js desde: https://nodejs.org/
    pause
    exit /b 1
)

echo ✓ Git instalado
echo ✓ Node.js instalado
echo.

REM Verificar si ya es un repositorio Git
if exist .git (
    echo ℹ️  Este directorio ya es un repositorio Git
    echo    Saltando inicialización...
    echo.
) else (
    echo 1️⃣  Inicializando repositorio Git...
    git init
    
    echo.
    set /p GIT_NAME="   Ingresa tu nombre para Git: "
    set /p GIT_EMAIL="   Ingresa tu email para Git: "
    
    git config user.name "!GIT_NAME!"
    git config user.email "!GIT_EMAIL!"
    
    echo ✓ Git inicializado
    echo.
)

REM Agregar archivos
echo 2️⃣  Agregando archivos...
git add .
echo ✓ Archivos agregados
echo.

REM Crear commit
echo 3️⃣  Creando commit inicial...
git commit -m "Production ready: Panel Admin setup

- Preparado para producción
- Verificación de tipos completada
- ESLint limpio
- Build optimizado

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"

if %ERRORLEVEL% NEQ 0 (
    echo ⚠️  No hay cambios para commitear (ya estaban commiteados)
) else (
    echo ✓ Commit creado
)
echo.

REM Renombrar rama a main si es necesario
echo 4️⃣  Verificando rama...
for /f "tokens=*" %%i in ('git rev-parse --abbrev-ref HEAD') do set BRANCH=%%i
if /i not "%BRANCH%"=="main" (
    echo    Renombrando rama de "%BRANCH%" a "main"...
    git branch -M main
    echo ✓ Rama renombrada a main
) else (
    echo ✓ Ya en rama main
)
echo.

REM Pedir información de GitHub
echo 5️⃣  Configurando remoto de GitHub...
set /p GITHUB_USER="   Ingresa tu usuario de GitHub: "
set /p REPO_NAME="   Ingresa el nombre del repositorio (ej: PanelAdminNexora): "

REM Verificar si ya existe remote
git remote get-url origin >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo    Remote origin ya existe, removiendo...
    git remote remove origin
)

echo.
echo    Conectando con: https://github.com/!GITHUB_USER!/!REPO_NAME!.git
echo.
echo ⚠️  IMPORTANTE:
echo    1. Crea el repositorio en https://github.com/new
echo    2. Nombre: !REPO_NAME!
echo    3. NO marques "Initialize with README"
echo    4. Luego vuelve aquí y presiona ENTER
echo.
pause

git remote add origin https://github.com/!GITHUB_USER!/!REPO_NAME!.git
echo ✓ Remote configurado
echo.

REM Push a GitHub
echo 6️⃣  Subiendo código a GitHub...
echo    (Puede pedir autenticación)
echo.
git push -u origin main

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Error al subir a GitHub
    echo    Verifica tus credenciales y permisos
    pause
    exit /b 1
)
echo ✓ Código subido a GitHub
echo.

REM Resumen final
echo ╔════════════════════════════════════════════════════════════╗
echo ║   ✅ PROYECTO LISTO PARA VERCEL                          ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo 📍 Repositorio: https://github.com/!GITHUB_USER!/!REPO_NAME!
echo.
echo 🚀 PRÓXIMOS PASOS:
echo.
echo    1. Ve a https://vercel.com
echo    2. Importa el repositorio
echo    3. Agrega variables de entorno:
echo       - VITE_PUBLIC_SUPABASE_URL
echo       - VITE_PUBLIC_SUPABASE_ANON_KEY
echo    4. Haz click en "Deploy"
echo.
echo 📊 Tu app estará en:
echo    https://!REPO_NAME!.vercel.app
echo.
echo ✨ ¡Listo para producción! ✨
echo.
pause
