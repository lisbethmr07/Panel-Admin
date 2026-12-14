# Panel Administrativo

Dashboard administrativo moderno con React, TypeScript, Tailwind CSS y Supabase.

## 🚀 Características

- 📊 Dashboard interactivo
- 👥 Gestión de usuarios
- 🌍 Soporte multiidioma (i18n)
- 💳 Integración con Stripe
- 🔐 Autenticación con Supabase
- 📱 Diseño responsive
- 🎨 Interfaz moderna con Tailwind CSS
- 📈 Gráficos con Recharts

## 📋 Requisitos Previos

- Node.js 18+
- npm o yarn
- Cuenta de Supabase
- (Opcional) Cuenta de Stripe para pagos
- (Opcional) Proyecto de Firebase

## 🔧 Instalación

1. Clona el repositorio:
```bash
git clone <tu-repositorio>
cd panel-admin
```

2. Instala las dependencias:
```bash
npm install
```

3. Crea un archivo `.env` basado en `.env.example`:
```bash
cp .env.example .env
```

4. Rellena las variables de entorno con tus credenciales de Supabase:
```
VITE_PUBLIC_SUPABASE_URL=tu_url_supabase
VITE_PUBLIC_SUPABASE_ANON_KEY=tu_clave_anon
```

## 🏃 Desarrollo

Inicia el servidor de desarrollo:
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## 🧪 Verificación de Código

Ejecuta linting y type checking:
```bash
npm run lint
npm run type-check
```

## 📦 Build

Crea una versión optimizada para producción:
```bash
npm run build
```

## 👁️ Preview

Visualiza el build localmente:
```bash
npm run preview
```

## 🌐 Despliegue en Vercel

Este proyecto está configurado para desplegarse en Vercel.

1. Conecta tu repositorio de GitHub a Vercel
2. Las variables de entorno se configuran automáticamente
3. Cada push a `main` generará un deploy automático

### Variables de Entorno en Vercel

Asegúrate de agregar estas variables en la configuración de Vercel:
- `VITE_PUBLIC_SUPABASE_URL`
- `VITE_PUBLIC_SUPABASE_ANON_KEY`

## 📚 Estructura del Proyecto

```
src/
├── components/      # Componentes React reutilizables
├── pages/          # Páginas principales
├── router/         # Configuración de rutas
├── lib/            # Funciones utilitarias
├── i18n/           # Configuración de idiomas
├── mocks/          # Datos mock para desarrollo
└── main.tsx        # Punto de entrada
```

## 🤝 Contribución

Las contribuciones son bienvenidas. Por favor:

1. Fork el repositorio
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

## 📞 Soporte

Si encuentras problemas o tienes preguntas, abre un issue en el repositorio.
