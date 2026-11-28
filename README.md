# Laboratorio 15 Mini Marketplace

Proyecto de la guía y la TAREA final de Desarrollo de Aplicaciones Web Avanzado.

## Contenido

- `backend-marketplace`: API Node.js, Express, Sequelize y MySQL con productos, categorías, usuarios, roles y autorización ADMIN.
- `frontend-marketplace`: Next.js con catálogo, detalle, filtro por categorías, registro, inicio de sesión y administración.
- `backend-marketplace/scripts/seed.js`: incorpora los cinco productos del `init-1.sql` de la guía, con categorías para probar el filtro.

## Desarrollo local

Docker Desktop debe estar iniciado. Para crear MySQL local se puede usar la imagen oficial `mysql:8.4` con un volumen persistente y el puerto `127.0.0.1:3307`. Las credenciales locales están en `backend-marketplace/.env.local` y se excluyen de Git.

```bash
cd backend-marketplace
ENV_FILE=.env.local npm run db:check
ENV_FILE=.env.local npm run migrate
ENV_FILE=.env.local npm run seed
ENV_FILE=.env.local npm start
```

En otra terminal:

```bash
cd frontend-marketplace
npm install
npm run dev
```

Abre `http://localhost:3000`. El usuario ADMIN local se creó con las credenciales del archivo privado `.env.local`; el registro web crea usuarios CUSTOMER. El backend escucha en `localhost:3001`.

## Variables para despliegue

El backend puede desplegarse en Render con `backend-marketplace/Dockerfile`. Su contenedor ejecuta la migración y carga de los cinco productos antes de iniciar. Configura:

- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`: conexión MySQL de TiDB Cloud Starter. También se admite `DATABASE_URL` como alternativa.
- `DB_SSL=true`: requerido para TiDB Cloud Starter.
- `JWT_SECRET`: cadena aleatoria de al menos 32 caracteres.
- `FRONTEND_URL`: URL exacta de Vercel, por ejemplo `https://proyecto.vercel.app`.
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`: creación inicial del usuario ADMIN; la contraseña debe tener al menos 10 caracteres.

En Vercel, establece la raíz del proyecto en `frontend-marketplace` y configura `API_URL` con la URL pública de Render, sin `/api` al final.

El archivo `backend-marketplace/.env` conserva la configuración original de Railway. Su proxy público actualmente devuelve `TCP: TIMEOUT` desde este equipo; no se han aplicado migraciones allí. La base local MySQL sí se conectó y pasó las pruebas.

## Comprobaciones

```bash
cd backend-marketplace && npm test
cd ../frontend-marketplace && npm run lint && npm run build
```

Se probó la API contra MySQL local: registro, inicio de sesión, lectura de productos, categorías, filtro, autorización por rol y CRUD. También se comprobó en el navegador el registro, el catálogo, el filtro, el detalle y la restricción de `/admin` para CUSTOMER.
