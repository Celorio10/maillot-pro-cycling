# Maíllot — Pro Cycling Career

Juego de carrera ciclista profesional construido con Next.js, React, Vinext,
Cloudflare Workers y D1.

## Desarrollo

Requiere Node.js 22.13 o superior.

```bash
npm install
npm run dev
```

## Cloudflare

El proyecto está configurado para el Worker `maillot-pro-cycling` y la base D1
`maillot-pro-cycling-db`.

```bash
npm run db:migrate:remote
npm run deploy
```

En Workers Builds:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Root directory: `/`
- Production branch: `main`

## Autenticación

El registro mediante correo y contraseña utiliza D1 y sesiones HTTP seguras.
Para activar Google, crea unas credenciales OAuth 2.0 de tipo aplicación web y
añade estos secretos al Worker:

```bash
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
```

URI de redirección autorizada:

```text
https://TU-DOMINIO/api/auth/google/callback
```

Para el subdominio inicial:

```text
https://maillot-pro-cycling.celorio10.workers.dev/api/auth/google/callback
```

No guardes secretos en GitHub ni en `wrangler.jsonc`.
