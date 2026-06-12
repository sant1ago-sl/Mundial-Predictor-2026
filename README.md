# Mundial Predictor 2026

Aplicacion web de predicciones para el Mundial FIFA 2026 (USA / Canada / Mexico).
Los usuarios pronostican el marcador de cada partido, suman puntos segun un
sistema de reglas, compiten en salas privadas con sus amigos y consultan
analisis con IA por partido. Proyecto educativo, sin dinero real involucrado.

> Trabajo de laboratorio — Tecsup. Stack: **React + Vite**, **Express + TypeScript**,
> **PostgreSQL + Prisma**, **Docker Compose** con balanceo de carga via **Nginx**.

---

## Funcionalidades

- **Calendario completo**: 104 partidos oficiales del Mundial 2026, ordenados
  por numero de partido, con fase, grupo, sede y fecha/hora.
- **Carrusel de proximos partidos** estilo "casa de apuestas" en la cabecera.
- **Predicciones**: cada usuario carga el marcador estimado de cada partido
  antes de que comience.
- **Sistema de puntos** (ver tabla abajo), con bono por racha y bono por
  pronostico anticipado.
- **Salas privadas**: crea una sala, comparte el codigo de invitacion y
  compite con tu grupo en un ranking propio.
- **Inicio de sesion flexible**: crea una cuenta con correo y contraseña
  (con codigo de verificacion enviado al correo) o entra con Google. Si
  usas el mismo correo en ambos metodos, la cuenta se vincula automaticamente.
- **Futbolistas por pais**: cancha de formacion con la plantilla real de cada
  seleccion (fuente: Zafronix Sports API + TheSportsDB), con foto, edad, club
  y datos del jugador al hacer click.
- **Analisis con IA**: insights generados por partido para apoyar tu
  pronostico.
- **Tema claro/oscuro**, animaciones de entrada y diseño tipo sportsbook.

### Sistema de puntos

| Regla | Puntos |
|---|---|
| Marcador exacto | **5 pts** |
| Acertar el ganador (sin marcador exacto) | **3 pts** |
| Acertar la diferencia de goles (con ganador correcto) | **+2 pts** |
| Racha: cada 3 aciertos de ganador consecutivos | **+2 pts** |
| Pronostico cargado con mas de 24 h de anticipacion | **+1 pt** |

---

## Autenticacion

Dos formas de entrar, que se vinculan automaticamente si usan el mismo correo:

1. **Google OAuth** (`POST /auth/google`): login con un click, sin contraseña.
2. **Correo + contraseña con codigo de verificacion**:
   - `POST /auth/register/request` — recibe `{ name, email, password }`, crea
     un registro temporal (`EmailVerification`) con un codigo de 6 digitos y
     lo envia por correo (vence en 15 minutos, maximo 5 intentos).
   - `POST /auth/register/verify` — recibe `{ email, code }`. Si el codigo es
     correcto, crea (o actualiza) el usuario y devuelve el token de sesion.
   - `POST /auth/login` — recibe `{ email, password }` para iniciar sesion
     con una cuenta ya verificada.

**Vinculacion de cuentas**: ambos flujos usan `email` como clave unica del
usuario. Si te registras con correo/contraseña y luego entras con Google
usando el mismo correo (o viceversa), es la misma cuenta — se actualiza el
registro existente en lugar de crear uno nuevo.

**Envio de codigos por correo**: si no configuras `SMTP_HOST`/`SMTP_USER`/
`SMTP_PASS`, el codigo se imprime en los logs del API (`[email] Codigo de
verificacion para ...`). Con `ALLOW_DEV_AUTH=true` (valor por defecto en
Docker Compose local), la respuesta de `register/request` tambien incluye
`devCode` para pruebas rapidas sin revisar el correo.

---

## Arquitectura

```
┌─────────────┐      ┌────────────────────────────┐
│   Browser   │─────▶│  Nginx (load balancer :8080)│
└─────────────┘      └───────────┬──────────────┬─┘
                                  │              │
                         ┌────────▼───┐   ┌──────▼─────┐
                         │  web (SPA) │   │ /api/* →   │
                         │  Vite/React│   │ api1 / api2│
                         └────────────┘   │ (least_conn)│
                                           └──────┬──────┘
                                                  │
                                          ┌───────▼────────┐
                                          │ PostgreSQL (db)│
                                          │   + Prisma     │
                                          └────────────────┘
```

- **`api/`**: API REST en Express + TypeScript + Prisma. Autenticacion con
  Google OAuth (y login de desarrollo opcional). Logica de puntaje en
  [`api/src/scoring.ts`](api/src/scoring.ts).
- **`web/`**: SPA en React + Vite, consume la API via `VITE_API_BASE_URL`.
- **`nginx/`**: balanceador de carga que reparte `/api/*` entre `api1` y
  `api2` con la estrategia `least_conn`, y sirve el SPA en `/`.
- **`docker-compose.yml`**: levanta `db`, `api1`, `api2`, `web` y
  `load-balancer`, todo detras del puerto **8080**.
- **`tests/stress/k6.js`**: script de pruebas de carga con
  [k6](https://k6.io/) — simula login, creacion de sala y envio de
  pronosticos contra el balanceador.

---

## Desarrollo local

### Requisitos
- Docker Desktop

### Iniciar

```bash
cp .env.example .env
# Editar .env con tus keys (Google OAuth, Zafronix, etc.)
docker compose up --build -d
```

La app queda en **http://localhost:8080**

El balanceador reparte el trafico de `/api/*` entre dos instancias de la API
(`api1`, `api2`) usando `least_conn`, simulando un entorno con escalado
horizontal.

### Sincronizar partidos (104 fixtures WC 2026)

Usar el boton **⟳ Sincronizar** en la app, o via curl con token admin
(`POST /api/matches/sync`).

### Pruebas de carga (stress test)

Con la app corriendo en `http://localhost:8080`:

```bash
# instalar k6: https://k6.io/docs/get-started/installation/
k6 run tests/stress/k6.js
```

El script sube progresivamente hasta 60 usuarios virtuales simulando el flujo
completo (login → crear sala → ver overview → enviar pronostico), validando
que `p(95)` de las respuestas sea menor a 700 ms y que la tasa de errores sea
menor al 5%.

---

## Deploy — Railway (backend) + Vercel (frontend)

### 1. Backend en Railway

1. Nuevo proyecto → **GitHub Repo** → selecciona este repo
2. Servicio API: `Settings → Source → Root Directory` = `api`
3. Agrega plugin **PostgreSQL** al proyecto
4. Variables del servicio `api`:

| Variable | Valor |
|---|---|
| `DATABASE_URL` | (Railway lo pone automatico con el plugin Postgres) |
| `JWT_SECRET` | string aleatorio largo y seguro |
| `GOOGLE_CLIENT_ID` | tu client ID de Google OAuth |
| `ZAFRONIX_KEY` | tu key de Zafronix API |
| `API_FOOTBALL_KEY` | tu key de API-Football |
| `CORS_ORIGIN` | `https://tu-app.vercel.app` |
| `ADMIN_EMAILS` | tu email |
| `ALLOW_DEV_AUTH` | `false` |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | (opcional) credenciales SMTP para enviar los codigos de verificacion por correo |
| `EMAIL_FROM` | (opcional) remitente, ej. `Mundial Predictor <no-reply@tudominio.com>` |

> Si omites las variables `SMTP_*`, los codigos de verificacion quedan en los
> logs del servicio en vez de enviarse por correo — no recomendado en
> produccion.

Copia la URL publica del servicio (ej. `https://mundial-api.up.railway.app`).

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

4. Deploy. El `web/vercel.json` configura el routing SPA automaticamente.

### 3. Google OAuth — dominios autorizados

En Google Cloud Console → Credenciales → tu OAuth client:
- **Authorized JavaScript origins**: agrega `https://tu-app.vercel.app`

---

## Estructura

```
├── api/           Express API + Prisma
│   └── src/scoring.ts   Reglas de puntaje (exacto, ganador, diferencia, racha, anticipo)
├── web/           React + Vite SPA
├── nginx/         Nginx load balancer (local)
├── tests/stress/  Script de stress test (k6)
└── docker-compose.yml
```
