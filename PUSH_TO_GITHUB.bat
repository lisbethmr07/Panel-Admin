@echo off
REM Script de Push a GitHub - Panel Admin NEXORA
REM Automatiza el push al repositorio

setlocal enabledelayedexpansion
color 0A
cls

echo ╔════════════════════════════════════════════════════════════╗
echo ║   SUBIENDO CÓDIGO A GITHUB                               ║
echo ║   Panel Admin NEXORA                                      ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

echo 📍 INFORMACIÓN:
echo.
echo Usuario GitHub: si
echo Repositorio: PanelAdminNexora
echo URL: https://github.com/si/PanelAdminNexora.git
echo Rama: main
echo.

echo ════════════════════════════════════════════════════════════
echo.

echo ⚠️  IMPORTANTE - ANTES DE CONTINUAR:
echo.
echo 1. Asegúrate de haber creado el repositorio en GitHub:
echo    👉 https://github.com/new
echo.
echo 2. Configuración del repositorio:
echo    • Nombre: PanelAdminNexora
echo    • Privado: Sí (opcional)
echo    • NO marques "Initialize with README"
echo.
echo 3. El repositorio debe estar VACÍO
echo.
echo ════════════════════════════════════════════════════════════
echo.

pause

echo.
echo 1️⃣  Configurando remoto de GitHub...
cd /d "C:\NEXORA PROJECTS\Panel Admin"
git remote remove origin 2>nul
git remote add origin https://github.com/si/PanelAdminNexora.git
echo ✓ Remoto configurado
echo.

echo 2️⃣  Subiendo código a GitHub...
echo    (Puede pedir autenticación)
echo.

git push -u origin main

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ╔════════════════════════════════════════════════════════════╗
    echo ║   ✅ CÓDIGO SUBIDO EXITOSAMENTE A GITHUB               ║
    echo ╚════════════════════════════════════════════════════════════╝
    echo.
    echo 📍 Repositorio: https://github.com/si/PanelAdminNexora
    echo.
    echo 🚀 PRÓXIMO PASO: Desplegar en Vercel
    echo.
    echo    1. Ve a: https://vercel.com
    echo    2. Importa el repositorio
    echo    3. Agrega variables de entorno:
    echo       • VITE_PUBLIC_SUPABASE_URL
    echo       • VITE_PUBLIC_SUPABASE_ANON_KEY
    echo    4. Haz click en "Deploy"
    echo.
    echo ✨ Tu app estará en:
    echo    https://paneladminnexora.vercel.app
    echo.
) else (
    echo.
    echo ╔════════════════════════════════════════════════════════════╗
    echo ║   ❌ ERROR AL SUBIR A GITHUB                            ║
    echo ╚════════════════════════════════════════════════════════════╝
    echo.
    echo Posibles causas:
    echo • El repositorio no existe aún
    echo • Credenciales incorrectas
    echo • Falta de permisos
    echo.
    echo Solución:
    echo 1. Verifica que el repositorio existe en GitHub
    echo 2. Intenta autenticarte: git config --global user.name "Tu Nombre"
    echo 3. Reinicia este script
    echo.
)

pause
