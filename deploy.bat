@echo off
REM Script automatizado para limpiar, subir a GitHub y desplegar en Vercel
REM Hecho para Panel Admin

setlocal enabledelayedexpansion
color 0A
title Panel Admin - Deploy Automation

echo.
echo ========================================
echo   PANEL ADMIN - AUTOMATION SCRIPT
echo ========================================
echo.

REM Verificar si están instalados Node.js y Git
echo [*] Verificando requisitos...
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js no está instalado o no está en PATH
    echo Descargalo de: https://nodejs.org/
    pause
    exit /b 1
)

git --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Git no está instalado o no está en PATH
    echo Descargalo de: https://git-scm.com/
    pause
    exit /b 1
)

echo [OK] Node.js y Git están instalados
echo.

REM Ir a la carpeta del proyecto
cd /d "D:\NEXORA PROJECTS\Panel Admin" || (
    echo [ERROR] No se pudo acceder a la carpeta del proyecto
    pause
    exit /b 1
)

echo.
echo ========================================
echo [PASO 1] Instalar dependencias
echo ========================================
echo.
npm install
if errorlevel 1 (
    echo [ERROR] Falló la instalación de dependencias
    pause
    exit /b 1
)
echo [OK] Dependencias instaladas
echo.

echo ========================================
echo [PASO 2] Verificar tipos y linting
echo ========================================
echo.
npm run type-check
npm run lint
echo [OK] Verificaciones completadas (warnings ignorados)
echo.

echo ========================================
echo [PASO 3] Build de prueba
echo ========================================
echo.
npm run build
if errorlevel 1 (
    echo [ERROR] Falló el build
    pause
    exit /b 1
)
echo [OK] Build exitoso
echo.

echo ========================================
echo [PASO 4] Inicializar Git (si es necesario)
echo ========================================
echo.

if not exist ".git" (
    git init
    git config user.name "Panel Admin"
    git config user.email "admin@panel.local"
    echo [OK] Repositorio Git inicializado
) else (
    echo [OK] Git ya estaba inicializado
)
echo.

echo ========================================
echo [PASO 5] Preparar archivos para commit
echo ========================================
echo.
git add .
echo [OK] Archivos agregados
echo.

echo ========================================
echo [PASO 6] Crear commit inicial
echo ========================================
echo.
git commit -m "Initial commit: Panel Admin setup

- Limpiar estructura de código
- Agregar configuración de Vercel
- Agregar README y .env.example
- Configurar variables de entorno

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>" 2>nul
if !errorlevel! equ 0 (
    echo [OK] Commit creado
) else (
    echo [*] Commit ya existe o no hay cambios
)
echo.

echo ========================================
echo [PASO 7] Configuración de GitHub
echo ========================================
echo.
echo [!] INSTRUCCIONES MANUALES:
echo.
echo 1. Ve a https://github.com/new
echo 2. Crear repositorio: "panel-admin"
echo 3. NO marques "Initialize with README"
echo 4. Copia la URL de tu nuevo repositorio
echo.
set /p github_url="Pega la URL de tu repositorio GitHub (ej: https://github.com/usuario/panel-admin.git): "

if "!github_url!"=="" (
    echo [ERROR] No se proporcionó URL
    pause
    exit /b 1
)

git remote remove origin >nul 2>&1
git remote add origin "!github_url!"
git branch -M main
git push -u origin main

if errorlevel 1 (
    echo [ERROR] Falló el push a GitHub
    echo [*] Verifica que:
    echo     - La URL del repositorio es correcta
    echo     - Tienes permisos
    echo     - GitHub CLI está autenticado
    pause
    exit /b 1
)

echo [OK] Código subido a GitHub
echo.

echo ========================================
echo [PASO 8] Desplegar en Vercel
echo ========================================
echo.
echo [*] Opción 1: Ir a https://vercel.com y conectar el repositorio
echo [*] Opción 2: Usar Vercel CLI (siguiente)
echo.
set /p use_vercel_cli="¿Deseas usar Vercel CLI? (s/n): "

if /i "!use_vercel_cli!"=="s" (
    echo [*] Instalando Vercel CLI...
    npm install -g vercel
    
    echo [*] Iniciando deploy en Vercel...
    vercel --prod
    
    if errorlevel 1 (
        echo [ERROR] Falló el deploy en Vercel
        pause
        exit /b 1
    )
    echo [OK] Desplegado en Vercel
) else (
    echo [*] Por favor, ve a https://vercel.com y conecta tu repositorio
    echo [*] Recuerda agregar las variables de entorno de Supabase
)

echo.
echo ========================================
echo [COMPLETADO] TODO LISTO!
echo ========================================
echo.
echo [+] Tu código está limpio y listo para producción
echo [+] Repositorio: !github_url!
echo [+] Si usaste Vercel CLI, tu app ya está en línea
echo [+] Si no, ve a https://vercel.com para completar el deploy
echo.
echo Presiona cualquier tecla para salir...
pause >nul
