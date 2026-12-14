#!/bin/bash
# Script de verificación rápida - Panel Admin NEXORA

echo "🔍 VERIFICANDO PROYECTO PARA PRODUCCIÓN..."
echo ""

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Contador de verificaciones
PASS=0
FAIL=0

# Función para verificar
check() {
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓${NC} $1"
        ((PASS++))
    else
        echo -e "${RED}✗${NC} $1"
        ((FAIL++))
    fi
}

# Verificaciones
echo "📦 Verificando Node.js..."
node --version > /dev/null 2>&1
check "Node.js instalado"

echo "📦 Verificando npm..."
npm --version > /dev/null 2>&1
check "npm instalado"

echo "🔍 Verificando TypeScript..."
npm run type-check > /dev/null 2>&1
check "TypeScript sin errores"

echo "🧹 Verificando ESLint..."
npm run lint > /dev/null 2>&1
check "ESLint limpio"

echo "🔨 Verificando build..."
[ -d "out" ] && check "Build directory existe" || echo -e "${YELLOW}ℹ${NC} Build directory no encontrado"

echo "📁 Verificando estructura..."
[ -f "package.json" ] && check "package.json existe" || echo -e "${YELLOW}ℹ${NC} package.json no encontrado"
[ -f "vite.config.ts" ] && check "Vite config existe" || echo -e "${YELLOW}ℹ${NC} vite.config.ts no encontrado"
[ -f ".env" ] && echo -e "${YELLOW}ℹ${NC} .env existe" || echo -e "${YELLOW}⚠${NC} .env no encontrado (crear desde .env.example)"

echo ""
echo "════════════════════════════════════════"
echo -e "Resultado: ${GREEN}$PASS ✓${NC} ${RED}$FAIL ✗${NC}"
echo "════════════════════════════════════════"

if [ $FAIL -eq 0 ]; then
    echo -e "${GREEN}✅ PROYECTO LISTO PARA PRODUCCIÓN${NC}"
    exit 0
else
    echo -e "${RED}❌ Se encontraron problemas${NC}"
    exit 1
fi
