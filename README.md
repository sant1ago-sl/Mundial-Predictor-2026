# Mundial Predictor 2026

Aplicación de predicciones para el Mundial FIFA 2026. Stack: React + Vite, Express/TypeScript, PostgreSQL + Prisma, Docker Compose.

## Desarrollo local

### Requisitos
- Docker Desktop

### Iniciar

```bash
cp .env.example .env
# Editar .env con tus keys
docker compose up --build -d
```

La app queda en **http://localhost:8080**

### Sincronizar partidos (104 fixtures WC 2026)

Usar el botón **⟳ Sincronizar** en la app, o via curl con token admin.

---

## Deploy — Railway (backend) + Vercel (frontend)

### 1. Backend en Railway

1. Nuevo proyecto → **GitHub Repo** → selecciona este repo
2. Servicio API: `Settings → Source → Root Directory` = `api`
3. Agrega plugin **PostgreSQL** al proyecto
4. Variables del servicio `api`:

| Variable | Valor |
|---|---|
| `DATABASE_URL` | (Railway lo pone automático con el plugin Postgres) |
| `JWT_SECRET` | string aleatorio largo y seguro |
| `GOOGLE_CLIENT_ID` | tu client ID de Google OAuth |
| `ZAFRONIX_KEY` | tu key de Zafronix API |
| `API_FOOTBALL_KEY` | tu key de API-Football |
| `CORS_ORIGIN` | `https://tu-app.vercel.app` |
| `ADMIN_EMAILS` | tu email |
| `ALLOW_DEV_AUTH` | `false` |

Copia la URL pública del servicio (ej. `https://mundial-api.up.railway.app`).

### 2. Frontend en Vercel

1. **New Project** → importa este repo
2. Configure Project:
   - Root directory: `web`
   - Framework: Vite
   - Build command: `npm run build`
   - Output directory: `dist`
3. Environment Variables:

| Variable | Valor |
|---|---|
| `VITE_API_BASE_URL` | `https://tu-api.up.railway.app` |
| `VITE_GOOGLE_CLIENT_ID` | tu client ID de Google OAuth |

4. Deploy. El `web/vercel.json` configura el routing SPA automáticamente.

### 3. Google OAuth — dominios autorizados

En Google Cloud Console → Credenciales → tu OAuth client:
- **Authorized JavaScript origins**: agrega `https://tu-app.vercel.app`

---

## Estructura

```
├── api/           Express API + Prisma
├── web/           React + Vite SPA  
├── nginx/         Nginx load balancer (local)
└── docker-compose.yml
```
