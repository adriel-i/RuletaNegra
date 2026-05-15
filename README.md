# 🎰 Ruleta Virtual de Premios

Una aplicación web moderna y gamificada de ruleta de premios con sistema anti-abuso y panel administrativo completo.

## 📋 Características Principales

### 🎮 Funcionalidades del Usuario
- **Ruleta animada y responsive** con efectos realistas de giro
- **Un intento por usuario** con validación multi-capa
- **Diseño moderno** optimizado para desktop y móviles
- **Sistema de premios configurable** con probabilidades ajustables
- **Experiencia gamificada** con animaciones fluidas y feedback visual

### 🔐 Sistema Anti-Abuso
- Validación por **dirección IP**
- **Cookies** persistentes
- **localStorage** en el navegador
- **Fingerprint básico** del dispositivo (User-Agent + headers)
- Bloqueo amigable con mensajes informativos

### ⚙️ Panel Administrativo
- **Gestión de premios** (crear, editar, eliminar)
- **Configuración de probabilidades** en tiempo real
- **Estadísticas detalladas** de participación
- **Exportación de datos** (CSV)
- **Reinicio de participantes**
- **Interfaz moderna y responsive**

### 🛡️ Seguridad y Rendimiento
- **Rate limiting** anti-spam
- **Helmet** para seguridad de headers
- **Validaciones** frontend y backend
- **Base de datos SQLite** ligera y eficiente
- **Código optimizado** para móviles

## 🚀 Tecnologías Utilizadas

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **SQLite3** - Base de datos ligera
- **express-rate-limit** - Rate limiting
- **Helmet** - Seguridad
- **Cookie-parser** - Gestión de cookies

### Frontend
- **HTML5** - Estructura semántica
- **CSS3** - Diseño responsive con Grid/Flexbox
- **JavaScript Vanilla** - Lógica del cliente
- **Canvas API** - Animación de la ruleta
- **CSS Animations** - Efectos visuales

### Desarrollo
- **Nodemon** - Desarrollo automático
- **Environment Variables** - Configuración segura
- **Modular Architecture** - Código organizado

## 📦 Instalación

### Requisitos Previos
- Node.js 14.0.0 o superior
- npm o yarn
- Git (opcional)

### Pasos de Instalación

1. **Clonar o descargar el proyecto**
   ```bash
   git clone <repository-url>
   cd RuletaNegra
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   ```bash
   cp .env .env
   ```
   
   Editar el archivo `.env` con tu configuración:
   ```env
   PORT=3000
   NODE_ENV=development
   DB_PATH=./src/database/ruleta.db
   SESSION_SECRET=tu_secreto_aqui_cambiar_en_produccion
   ADMIN_PASSWORD=admin123
   ```

4. **Inicializar la base de datos**
   ```bash
   npm run init-db
   ```

5. **Iniciar el servidor**
   ```bash
   # Desarrollo
   npm run dev
   
   # Producción
   npm start
   ```

6. **Acceder a la aplicación**
   - Ruleta: http://localhost:3000
   - Panel Admin: http://localhost:3000/admin

## 📁 Estructura del Proyecto

```
RuletaNegra/
├── 📁 public/                 # Frontend principal
│   ├── 📁 css/
│   │   └── style.css         # Estilos principales
│   ├── 📁 js/
│   │   ├── app.js            # Lógica principal
│   │   └── roulette.js       # Animación de ruleta
│   ├── 📁 images/            # Imágenes y assets
│   └── index.html            # Página principal
├── 📁 admin/                  # Panel administrativo
│   ├── 📁 css/
│   │   └── admin.css         # Estilos admin
│   ├── 📁 js/
│   │   └── admin.js          # Lógica admin
│   └── index.html            # Panel admin
├── 📁 src/                    # Código backend
│   ├── 📁 database/
│   │   └── init.js           # Inicialización DB
│   ├── 📁 middleware/        # Middleware personalizado
│   ├── 📁 routes/
│   │   ├── api.js            # Rutas API principales
│   │   └── admin.js          # Rutas admin
│   └── 📁 utils/             # Utilidades varias
├── 📄 server.js               # Servidor principal
├── 📄 package.json            # Dependencias y scripts
├── 📄 .env                    # Variables de entorno
└── 📄 README.md               # Este archivo
```

## ⚙️ Configuración

### Variables de Entorno

| Variable | Descripción | Valor por Defecto |
|----------|-------------|-------------------|
| `PORT` | Puerto del servidor | `3000` |
| `NODE_ENV` | Entorno (development/production) | `development` |
| `DB_PATH` | Ruta de la base de datos SQLite | `./src/database/ruleta.db` |
| `SESSION_SECRET` | Secreto para sesiones | `tu_secreto_aqui` |
| `ADMIN_PASSWORD` | Contraseña del panel admin | `admin123` |
| `COOKIE_NAME` | Nombre de la cookie | `ruleta_session` |
| `COOKIE_MAX_AGE` | Duración de la cookie (ms) | `86400000` |

### Configuración de Premios

Los premios se configuran desde el panel administrativo:

1. Accede a http://localhost:3000/admin
2. Ingresa con la contraseña configurada
3. Ve a la sección "Premios"
4. Agrega, edita o elimina premios
5. Ajusta las probabilidades (deben sumar 1.0 o 100%)

## 🎮 Uso de la Aplicación

### Para Usuarios

1. **Acceder** a la URL de la ruleta
2. **Ver** los premios disponibles y sus probabilidades
3. **Hacer clic** en "GIRAR RULETA" para participar
4. **Esperar** la animación y ver el resultado
5. **Compartir** el resultado si se desea

**Importante:** Cada usuario solo puede participar una vez por dispositivo/conexión.

### Para Administradores

1. **Acceder** al panel administrativo
2. **Configurar** los premios y probabilidades
3. **Monitorear** las estadísticas de participación
4. **Exportar** datos cuando sea necesario
5. **Reiniciar** participantes para nuevos eventos

## 🚀 Deploy en Producción

### Opción 1: VPS/Hosting Node.js

1. **Preparar el servidor**
   ```bash
   # Actualizar sistema
   sudo apt update && sudo apt upgrade -y
   
   # Instalar Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   
   # Instalar PM2 (process manager)
   sudo npm install -g pm2
   ```

2. **Configurar el proyecto**
   ```bash
   # Clonar repositorio
   git clone <repository-url>
   cd RuletaNegra
   
   # Instalar dependencias
   npm install --production
   
   # Configurar variables de entorno
   cp .env .env
   # Editar .env con valores de producción
   ```

3. **Iniciar con PM2**
   ```bash
   # Inicializar base de datos
   npm run init-db
   
   # Iniciar aplicación
   pm2 start server.js --name "ruleta-virtual"
   
   # Configurar para inicio automático
   pm2 startup
   pm2 save
   ```

4. **Configurar Nginx (opcional)**
   ```nginx
   server {
       listen 80;
       server_name tudominio.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

### Opción 2: Plataformas Cloud (Heroku, Vercel, etc.)

1. **Heroku**
   ```bash
   # Instalar Heroku CLI
   npm install -g heroku
   
   # Login
   heroku login
   
   # Crear app
   heroku create tu-app-name
   
   # Configurar variables
   heroku config:set NODE_ENV=production
   heroku config:set ADMIN_PASSWORD=tu_contraseña_segura
   
   # Hacer deploy
   git push heroku main
   ```

2. **Vercel**
   - Conectar repositorio GitHub
   - Configurar variables de entorno en el dashboard
   - Deploy automático en cada push

### Opción 3: Glitch (Gratis - Recomendado para SQLite)

Glitch es ideal para este proyecto porque:
- ✅ **Completamente gratuito**
- ✅ **SQLite funciona perfectamente** (archivos persisten)
- ✅ **Fácil de usar** - no requiere configuración compleja
- ✅ **Ideal para proyectos pequeños y prototipos**

#### Pasos para desplegar en Glitch:

**Método A: Importar desde GitHub**
1. Ve a [glitch.com](https://glitch.com)
2. Crea una cuenta o inicia sesión
3. Haz clic en "New Project" → "Import from GitHub"
4. Ingresa la URL de tu repositorio
5. Glitch clonará el proyecto automáticamente
6. Configura las variables de entorno en el archivo `.env`:
   ```env
   PORT=3000
   NODE_ENV=production
   DB_PATH=./src/database/ruleta.db
   SESSION_SECRET=tu_secreto_unico_aqui
   ADMIN_PASSWORD=tu_contraseña_segura
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   COOKIE_NAME=ruleta_session
   COOKIE_MAX_AGE=86400000
   ```
7. El proyecto se iniciará automáticamente
8. Accede a tu app en la URL que Glitch te proporciona

**Método B: Subir archivos directamente**
1. Ve a [glitch.com](https://glitch.com)
2. Crea una cuenta o inicia sesión
3. Haz clic en "New Project" → "glitch-hello-node"
4. Elimina los archivos de ejemplo
5. Sube todos los archivos de tu proyecto:
   - Arrastra y suelta los archivos o
   - Usa el botón "Upload" para subir cada archivo
6. Asegúrate de subir:
   - `server.js`
   - `package.json`
   - `public/` (carpeta completa)
   - `admin/` (carpeta completa)
   - `src/` (carpeta completa)
7. Crea el archivo `.env` con las variables de entorno
8. Glitch detectará automáticamente `package.json` e instalará dependencias
9. La app se iniciará automáticamente

#### Configuración específica para Glitch:

El proyecto ya está configurado para Glitch:
- ✅ `server.js` usa `process.env.PORT || 3000` (línea 19)
- ✅ `package.json` tiene `"start": "node server.js"`
- ✅ SQLite funciona en Glitch (archivos persisten en `/app`)

#### Limitaciones de Glitch:
- La app se "duerme" después de 5 minutos de inactividad
- Se despierta automáticamente cuando alguien accede
- Tiempo de cold start: ~5-10 segundos
- Almacenamiento: 200MB (suficiente para este proyecto)
- Ancho de banda: 4000 requests/hora

#### Monitoreo en Glitch:
- Ve a la pestaña "Logs" para ver la salida del servidor
- Usa "Tools" → "Console" para ejecutar comandos
- La base de datos SQLite se guarda en `/app/src/database/ruleta.db`

#### Actualizar el proyecto en Glitch:
- Si usaste GitHub: haz push y Glitch se actualizará automáticamente
- Si subiste archivos: reemplaza los archivos modificados manualmente

## 🔧 Mantenimiento

### Tareas Regulares

1. **Backup de la base de datos**
   ```bash
   # Copiar archivo de base de datos
   cp src/database/ruleta.db backups/ruleta_$(date +%Y%m%d).db
   ```

2. **Limpiar logs**
   ```bash
   # Limpiar logs de PM2
   pm2 flush
   
   # Ver logs
   pm2 logs ruleta-virtual
   ```

3. **Actualizar dependencias**
   ```bash
   # Verificar actualizaciones
   npm outdated
   
   # Actualizar
   npm update
   ```

### Monitoreo

- **Uso de PM2** para monitorear procesos
- **Logs automáticos** para detectar errores
- **Estadísticas** desde el panel admin

## 🐛 Solución de Problemas

### Problemas Comunes

1. **Error: "No se puede conectar a la base de datos"**
   - Verificar que el archivo `.env` esté configurado
   - Ejecutar `npm run init-db` para inicializar la BD

2. **Error: "Puerto en uso"**
   - Cambiar el puerto en `.env`
   - Matar procesos en ese puerto: `lsof -ti:3000 | xargs kill`

3. **La ruleta no gira**
   - Verificar la consola del navegador para errores JavaScript
   - Comprobar que el servidor esté corriendo

4. **No puedo acceder al panel admin**
   - Verificar la contraseña en `.env`
   - Limpiar cookies del navegador

### Debug Mode

Para debugging detallado:
```bash
# Iniciar con debug
DEBUG=* npm run dev

# Ver logs específicos
DEBUG=express:* npm run dev
```

## 🤝 Contribuciones

1. Fork del proyecto
2. Crear rama feature (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para detalles.

## 📞 Soporte

- **Issues**: Reportar problemas en el repositorio
- **Email**: [tu-email@ejemplo.com]
- **Documentación**: Revisar este README y comentarios en el código

## 🎯 Mejoras Futuras

- [ ] Sistema de autenticación más robusto
- [ ] Integración con redes sociales
- [ ] Sistema de notificaciones
- [ ] Analytics avanzados
- [ ] Multi-idioma
- [ ] Temas personalizables
- [ ] API para integraciones externas

---

**¡Gracias por usar Ruleta Virtual de Premios!** 🎰🎁
