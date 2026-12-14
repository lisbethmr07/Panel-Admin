# 🚀 Deployment a Vercel - Guía Paso a Paso

## Estado del Proyecto

✅ **Repositorio GitHub:** https://github.com/lisbethmr07/Panel-Admin  
✅ **Rama:** main (actualizada)  
✅ **Commits:** Listos para producción  
✅ **Variables de Supabase:** Configuradas  

---

## 📋 Pasos para Deployar en Vercel

### **PASO 1: Iniciar sesión en Vercel**

1. Ve a https://vercel.com/dashboard
2. Inicia sesión con tu cuenta de GitHub
3. Deberías estar en el Dashboard principal

---

### **PASO 2: Crear nuevo proyecto**

1. Haz click en **"Add New..."** (arriba a la izquierda)
2. Selecciona **"Project"** del menú desplegable
3. Verás la lista de tus repositorios de GitHub

---

### **PASO 3: Seleccionar repositorio**

1. Busca **"Panel-Admin"** en la lista
2. Si no aparece, verifica que esté conectado en GitHub
3. Haz click en el repositorio **Panel-Admin**
4. Click en **"Import"**

---

### **PASO 4: Configuración del Proyecto**

En la página de configuración verás:

```
Project Name: Panel-Admin
```
✅ Dejar como está (auto-detectado)

```
Framework Preset: Vite
```
✅ Vite está auto-detectado (correcto)

```
Root Directory: ./
```
✅ Dejar como está (default)

---

### **PASO 5: IMPORTANTE - Agregar Variables de Entorno**

**Haz click en "Environment Variables"** (sección importante)

Agrega estas dos variables:

| Variable | Valor |
|----------|-------|
| `VITE_PUBLIC_SUPABASE_URL` | `https://jzkfbhsctzlkomgeutrv.supabase.co` |
| `VITE_PUBLIC_SUPABASE_ANON_KEY` | `sb_publishable_8mwusNiuexdRgDg3QqkeAQ_nPdch2SK` |

**Pasos:**
1. Click en el campo de "Name"
2. Escribe: `VITE_PUBLIC_SUPABASE_URL`
3. Click en "Value"
4. Pega: `https://jzkfbhsctzlkomgeutrv.supabase.co`
5. Click en "Add Another" para la segunda variable
6. Repite con `VITE_PUBLIC_SUPABASE_ANON_KEY`

---

### **PASO 6: Deploy**

1. Revisa que todo esté correcto:
   - ✅ Repositorio: Panel-Admin
   - ✅ Framework: Vite
   - ✅ Variables de Supabase agregadas
2. Haz click en **"Deploy"** (botón grande abajo)
3. Vercel empezará a compilar (toma 2-3 minutos)

---

### **PASO 7: Esperar y Verificar**

Vercel mostrará el progreso:

1. **Building** → Compilando tu proyecto
2. **Ready** → Listo (éxito)
3. **Error** → Si hay problemas (consulta los logs)

Una vez que esté **Ready**, verás:

```
🎉 Panel Admin
www.panel-admin.vercel.app
```

---

## 🌐 URLs Importantes

| Recurso | URL |
|---------|-----|
| Dashboard Vercel | https://vercel.com/dashboard |
| Tu Repositorio | https://github.com/lisbethmr07/Panel-Admin |
| Proyecto en Vercel | https://panel-admin.vercel.app |
| Supabase | https://supabase.com |

---

## 🆘 Si Falla el Deploy

### Error: "Build failed"

1. Ve a **Deployments** en el dashboard
2. Haz click en el deployment fallido
3. Haz click en **"Logs"**
4. Busca el mensaje de error (rojo)
5. Cópiame el error exacto

### Problemas Comunes

| Problema | Solución |
|----------|----------|
| Variables no detectadas | Verifica que estén bajo "Environment Variables" |
| Build timeout | Aumenta el timeout en "Project Settings" |
| Node version error | Vercel usa Node 18 por default (correcto para nuestro proyecto) |

---

## ✅ Checklist Final

Antes de hacer deploy, verifica:

- [ ] GitHub conectado a Vercel
- [ ] Repositorio "Panel-Admin" visible
- [ ] Framework detectado como "Vite"
- [ ] Variables de Supabase agregadas (2 variables)
- [ ] No hay errores en la configuración

---

## 🎯 Resultado Esperado

**Después del deploy exitoso:**

✅ Tu Panel Admin estará en: https://panel-admin.vercel.app  
✅ Se actualizará automáticamente con cada push a main  
✅ Acceso desde cualquier navegador  
✅ SSL/HTTPS incluido  

---

**¡Listo! Vamos a deployar! 🚀**
