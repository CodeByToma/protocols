<div align="center">

<br />

# Protocols

### Voir comment Internet fonctionne

Un explorateur interactif des protocoles réseau.  
Paquets en vol, handshakes pas à pas, schémas animés — pour comprendre vraiment ce qui se passe entre un client et un serveur.

<br />

[![Live](https://img.shields.io/badge/live-protocols.codebytoma.fr-0f766e?style=flat-square&logo=vercel&logoColor=white)](https://protocols.codebytoma.fr)
[![Stars](https://img.shields.io/github/stars/CodeByToma/protocols?style=flat-square&color=fbbf24)](https://github.com/CodeByToma/protocols/stargazers)
[![License](https://img.shields.io/badge/license-MIT-22c55e?style=flat-square)](./LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org/)

<br />

[**Essayer en ligne →**](https://protocols.codebytoma.fr)
&nbsp;·&nbsp;
[⭐ Star](https://github.com/CodeByToma/protocols/stargazers)
&nbsp;·&nbsp;
[CodeByToma](https://codebytoma.fr)

<br />

</div>

<p align="center">
  <img
    src="./docs/preview.png"
    alt="Protocols — catalogue, schéma réseau isométrique et panneau scénario (étapes, paquets, fiche)"
    width="100%"
  />
</p>

## Pourquoi

Les protocoles, c’est souvent du texte abstrait : RFC, diagrammes figés, slides.  
**Protocols** rend le réseau tangible — tu *vois* le chemin d’une requête, machine par machine, paquet par paquet.

| | |
| --- | --- |
| **Schéma réseau** | Client → routeur → Internet → DNS / serveur, avec flèches et paquets en mouvement |
| **Panneau scénario** | Toutes les étapes à droite, mises en avant pendant la lecture |
| **Pas à pas** | Chaque étape d’un scénario (handshake, résolution, échange…) expliquée |
| **Vue séquence** | Diagramme de messages pour suivre qui parle à qui |
| **Fiche protocole** | Couche OSI, port, transport, format, référence RFC |
| **12 scénarios** | Du DNS classique à MQTT, SSE et gRPC |

<br />

## Scénarios inclus

| Protocole | Rôle | Couche |
| --- | --- | --- |
| **HTTP** | Requête / réponse web | Application |
| **HTTPS** | HTTP + TLS | Sécurité |
| **HTTP/2** | Multiplexage binaire | Application |
| **DNS** | Nom → adresse IP | Cœur |
| **TCP** | Transport fiable, handshake | Transport |
| **UDP** | Datagrammes sans connexion | Transport |
| **TLS** | Chiffrement de la session | Sécurité |
| **QUIC** | HTTP/3 sur UDP | Transport |
| **WebSocket** | Canal bidirectionnel | Application |
| **SSE** | Events serveur → client | Application |
| **MQTT** | Pub / sub IoT | Application |
| **gRPC** | RPC sur HTTP/2 | Application |

<br />

## Quick start

```bash
git clone https://github.com/CodeByToma/protocols.git
cd protocols
npm ci
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000).

<details>
<summary><strong>Docker</strong></summary>

```bash
cp .env.example .env
docker compose up --build
```

</details>

<details>
<summary><strong>Scripts utiles</strong></summary>

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run start` | Serveur après build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript (`tsc --noEmit`) |

</details>

<br />

## Comment ça marche

1. Choisis un protocole dans le **catalogue** (colonne de gauche).
2. Lance la lecture (**Lancer**) ou avance **Pas à pas**.
3. Suis les paquets sur le schéma au centre ; à droite, le panneau **Scénario** suit l’étape active, avec les onglets **Étapes**, **Paquets** et **Fiche**.

Raccourci clavier : `Espace` pour play / pause.

<br />

## Stack

- **App** — Next.js 16, React 19, TypeScript, Tailwind CSS 4
- **Visualisation** — schéma isométrique SVG (zoom / pan), vue séquence
- **Ops** — Docker, Compose, scripts de déploiement dans [`deploy/`](./deploy/)
- **CI** — GitHub Actions

<br />

## Structure

```text
protocols/
├── app/                  # App Router Next.js
│   └── components/
│       └── explorer/     # Shell, schéma, playback, panneaux
├── lib/
│   └── protocols/        # Catalogue, types, routage des hops
├── deploy/               # Scripts & config de déploiement
├── docs/                 # Visuels README
└── docker-compose*.yml
```

<br />

## Contribuer

Les PRs sont les bienvenues — bugfix, nouveau scénario, amélioration UX, docs.

1. Fork le repo
2. Crée une branche (`feat/…`, `fix/…`)
3. `npm ci && npm run lint && npm run typecheck`
4. Ouvre une pull request

Idées utiles : nouveaux protocoles, meilleure accessibilité, captures / GIF de démo, i18n.

<br />

## Licence

MIT © [CodeByToma](https://codebytoma.fr)

---

<div align="center">

Si **Protocols** t’aide à comprendre (ou à enseigner) le réseau —  
une ⭐ fait vraiment la diff.

<br />

[protocols.codebytoma.fr](https://protocols.codebytoma.fr) · [GitHub](https://github.com/CodeByToma/protocols) · [codebytoma.fr](https://codebytoma.fr)

</div>
