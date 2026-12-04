# protocols

Modèle open source Next.js de [CodeByToma](https://codebytoma.fr), prêt à héberger sur un sous-domaine du VPS.

**En ligne :** [https://protocols.codebytoma.fr](https://protocols.codebytoma.fr)

## À quoi ça sert

Base propre pour démarrer une app Next.js (App Router, TypeScript, Tailwind) avec Docker, Nginx et déploiement automatique via GitHub Actions sur le VPS CodeByToma.

## Lancer en local

### Sans Docker

```bash
cp .env.example .env
npm ci
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000).

### Avec Docker

```bash
cp .env.example .env
docker compose up --build
```

## Scripts utiles

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm start` | Lance le build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Vérification TypeScript |

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Docker (image Alpine, mode `standalone`)
- Nginx + Certbot sur le VPS
- GitHub Actions → `ghcr.io` → déploiement SSH

Guide de mise en ligne une seule fois : voir [DEPLOIEMENT.md](./DEPLOIEMENT.md).

## Licence

MIT © CodeByToma
