# 📋 GUÍA PASO A PASO: Limpiar, Subir a GitHub y Deployar en Vercel

## ✅ Paso 1: Preparar tu máquina local

### Instalar requisitos:
1. **Node.js** (incluye npm): https://nodejs.org/
   - Descarga la versión LTS (18+)
   - Instala normalmente

2. **Git**: https://git-scm.com/
   - Instala desde el sitio oficial

3. Abre PowerShell o CMD y verifica:
```powershell
node --version
npm --version
git --version
```

---

## ✅ Paso 2: Preparar el proyecto localmente

### En tu carpeta `D:\NEXORA PROJECTS\Panel Admin`:

```powershell
# 1. Instalar dependencias
npm install

# 2. Verificar que todo está bien
npm run type-check
npm run lint

# 3. Hacer un build de prueba
npm run build
```

---

## ✅ Paso 3: Crear Repositorio en GitHub

1. Ve a https://github.com/new
2. **Nombre del repositorio**: `panel-admin` (o el que prefieras)
3. **Descripción**: "Panel Administrativo con React, TypeScript, Tailwind CSS y Supabase"
4. **Privado/Público**: Elige según tus necesidades
5. **NO** marques "Initialize with README" (ya tenemos uno)
6. Click en "Create repository"

---

## ✅ Paso 4: Subir código a GitHub

Desde PowerShell en tu carpeta del proyecto:

```powershell
cd "D:\NEXORA PROJECTS\Panel Admin"

# Inicializar Git (solo la primera vez)
git init
git config user.name "Tu Nombre"
git config user.email "tu_email@example.com"

# Agregar todos los archivos
git add .

# Crear primer commit
git commit -m "Initial commit: Panel Admin setup

- Limpiar estructura de código
- Agregar configuración de Vercel
- Agregar README y .env.example
- Configurar variables de entorno

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"

# Renombrar rama a 'main' (si es necesario)
git branch -M main

# Conectar con GitHub (reemplaza TU_USUARIO y TU_REPO)
git remote add origin https://github.com/TU_USUARIO/panel-admin.git

# Subir a GitHub
git push -u origin main
```

---

## ✅ Paso 5: Desplegar en Vercel

### Opción A: Desde la web (MÁS FÁCIL)

1. Ve a https://vercel.com
2. Click en "Sign up" (o "Log in" si ya tienes cuenta)
3. Conecta tu cuenta de GitHub
4. Click en "Import Project"
5. Selecciona el repositorio `panel-admin`
6. Click en "Import"
7. **Variables de Entorno** (MUY IMPORTANTE):
   - `VITE_PUBLIC_SUPABASE_URL`: Tu URL de Supabase
   - `VITE_PUBLIC_SUPABASE_ANON_KEY`: Tu clave anon de Supabase
8. Click en "Deploy"

### Opción B: Desde la terminal

```powershell
# Instalar Vercel CLI
npm install -g vercel

# Ir a tu proyecto
cd "D:\NEXORA PROJECTS\Panel Admin"

# Autenticarse en Vercel
vercel login

# Desplegar
vercel --prod
```

---

## 🔐 Variables de Entorno en Vercel

**IMPORTANTE**: Las variables públicas de Supabase que ya están en tu `.env` se agregarán automáticamente.

En Vercel:
- Proyecto → Settings → Environment Variables
- Agrega:
  - `VITE_PUBLIC_SUPABASE_URL`
  - `VITE_PUBLIC_SUPABASE_ANON_KEY`

---

## ✅ Paso 6: Verificar que todo funciona

1. **En tu máquina local:**
```powershell
npm run dev
# Abre http://localhost:5173 en el navegador
```

2. **En Vercel:**
   - Verá tu URL de Vercel (ej: `panel-admin.vercel.app`)
   - Verifica que carga correctamente

3. **Base de datos:**
   - Intenta hacer login (si tienen autenticación)
   - Verifica que conecta correctamente con Supabase

---

## 📝 Resumen de Archivos Creados

✅ `.gitignore` - Archivos a ignorar en Git
✅ `.env.example` - Plantilla de variables (sin valores sensibles)
✅ `README.md` - Documentación del proyecto
✅ `vercel.json` - Configuración de Vercel

---

## 🚀 Próximos Pasos (Opcional)

- Configurar CI/CD con GitHub Actions
- Agregar pre-commit hooks
- Configurar deploy automático en cada push
- Agregar tests

¿Necesitas ayuda con algún paso? 🤝
