# Img-Gene

Type a prompt, get an image. Img-Gene is a full-stack AI image studio: a dark React UI where you sign in, describe what you want, and download a 1024 × 1024 generation in seconds.

Generation runs FLUX.1 \[schnell\] on Cloudflare Workers AI through a small Worker that the Express backend proxies — so the Worker's bearer token never ships to the browser. Accounts live in MongoDB, and every meter is an Upstash sliding window.

## Quick start

```bash
git clone https://github.com/ItxHayd/ai-img-gen.git
cd ai-img-gen
npm install
```

One `package.json` at the root serves both halves. Fill in `.env` (see [Environment variables](#environment-variables)), then:

```bash
npm run dev2    # backend on http://localhost:5001/api (nodemon)
npm run dev     # frontend via Vite, API base defaults to http://localhost:5001/api
```

Production build:

```bash
npm run build   # tsc -b + vite build → dist/
npm start       # node ./backend/server.js
```

Before anything else, sanity-check the Mongo connection (and optionally seed a dummy account):

```bash
node backend/scripts/db-check.mjs
```

## Environment variables

A single `.env` at the repo root feeds both Vite and the backend.

| Key | Read by | Purpose |
| --- | --- | --- |
| `MONGO_URI` | backend | MongoDB connection string |
| `PORT` | backend | API port, defaults to `5001` |
| `JWT_SECRET` | backend | Signs session tokens — keep it long and random |
| `UPSTASH_REDIS_REST_URL` | backend | Upstash store for rate limiting |
| `UPSTASH_REDIS_REST_TOKEN` | backend | Upstash token |
| `VITE_CLINET_ID` | both | Google OAuth client id (legacy spelling, what ships in `.env`) |
| `GOOGLE_CLIENT_ID` | backend | Optional override for the Google client id |
| `VITE_CLIENT_ID` | frontend | Optional override for the Google client id |
| `VITE_API_URL` | frontend | Optional; defaults to `http://localhost:5001/api` |
| `WORKER_URL` | backend | Cloudflare Worker endpoint |
| `CLOUDFLARE_AI_TOKEN` | backend | Worker bearer token; stays server-side |

The Google client id is read with fallbacks so the legacy key keeps working: the browser checks `VITE_CLIENT_ID` → `VITE_CLINET_ID` (`src/lib/config.ts`), the server checks `GOOGLE_CLIENT_ID` → `VITE_CLINET_ID` (`backend/controllers/googleAuth.js`).

## How it works

**Generation**

CLOUDFLARE_AI_TOKEN=your_cloudflare_token

WORKER_URL = your_cloudflare-worker_url
```

- The backend proxies the call and passes image bytes straight through; JSON errors (including upstream 429s) come back with the same status.
- The frontend accepts any `image/*` response (`src/lib/api.ts`).

**Auth** — email/password or Google. Google's ID token is exchanged at `POST /api/google`, where the server verifies it against Google's `tokeninfo` endpoint, upserts the user, and issues the app's own JWT. The JWT is kept in `localStorage` and sent as `Bearer` on every call.

## API

All routes under `/api` on the backend port.

| Method & path | Auth | Request | Response |
| --- | --- | --- | --- |
| `POST /signup` | per-IP limit | `{ "Username", "Email", "Password" }` | `201` + `{ token, user }` |
| `POST /login` | per-IP limit | `{ "Email", "Password" }` | `200` + `{ token, user }` |
| `POST /google` | — | `{ "credential" }` (Google ID token) | `200` + `{ token, user }` |
| `POST /generate` | JWT + per-user limit | `{ "prompt" }` | image bytes, or `429` JSON with `Retry-After` |

Note the PascalCase body fields on signup/login — the controllers destructure `Username`, `Email`, `Password` exactly.

## Rate limits

Powered by Upstash sliding windows (`backend/config/redis.js`):

| Surface | Limit | Window | Keyed by |
| --- | --- | --- | --- |
| `POST /api/generate` | 5 | minute | user id |
| `POST /api/generate` | 30 | day | user id |
| `POST /api/signup` + `/login` | 5 | 90 s | IP |

Generation limits mirror the free plan published on the pricing page (`FREE_LIMITS` in `src/lib/config.ts`); `429` responses carry a `Retry-After` header the UI counts down. Pro/Premium tiers are advertised as planned headroom — billing is not wired up yet.

## Project structure

```
AI_IMG_GEN/
├── backend/                  # Express (ES modules, no separate package.json)
│   ├── server.js             # routes + middleware wiring
│   ├── controllers/          # LogIn, signUp, googleAuth, generateController
│   ├── Routes/               # route files per endpoint
│   ├── middleware/           # auth (JWT), rateLimiter (per-user + per-IP)
│   ├── config/redis.js       # Upstash limiter instances
│   ├── DataBase/db.js        # Mongoose connection
│   ├── Model/User.js         # user schema
│   └── scripts/db-check.mjs  # Mongo connectivity check + dummy-account seeder
│
├── src/                      # React 19 frontend
│   ├── pages/                # Landing, Generator, History, Pricing, Login, SignUp, NotFound
│   ├── layouts/              # AppLayout (sidebar + rail), AuthLayout (centered card)
│   ├── components/           # ImageStage, PromptForm, HistoryList, Nav, primitives…
│   ├── context/              # Auth, Generation, RateLimit providers
│   ├── lib/                  # api.ts (axios client), config.ts, lenis.ts
│   ├── styles/               # Tailwind v4 token layers (theme/base/components)
│   └── utils/                # ProtectedRoute, cn
│
├── public/                   # favicon + sample images
├── PRODUCT.md                # product truth: limits, flows, what we say out loud
├── DESIGN.md                 # visual system: tokens, banned patterns, component contracts
└── .env                      # single env file for frontend + backend
```
npm run dev2
```

### Run frontend
```
npm run dev
```

---

## 🌐 Deployment

- Frontend → Vercel / Netlify  
- Backend → Railway / Render / Cloudflare Workers  
- Database → MongoDB Atlas  
- Rate Limit → Upstash Redis  
- AI → Cloudflare Workers AI  

---

## 🧠 Key Learnings

- MERN full-stack architecture  
- OAuth authentication flow  
- JWT-based security  
- Cloudflare Workers AI integration  
- Redis-based rate limiting  
- Production-ready backend design  

---

## 📸 Screenshots
<img width="1351" height="1012" alt="img_gen" src="https://github.com/user-attachments/assets/204d3c5a-2225-4480-b941-1cecdb8a2374" />


---

## 📜 License

## Deploying

- **Frontend** → Vercel / Netlify (`npm run build`, `dist/` output)
- **Backend** → Railway / Render (Node, `npm start`)
- **Database** → MongoDB Atlas
- **Rate limits** → Upstash Redis
- **Image model** → Cloudflare Workers AI behind your own Worker (the proxy keeps `CLOUDFLARE_AI_TOKEN` off the client)

## License

Built with ❤️ by **Hayd**
