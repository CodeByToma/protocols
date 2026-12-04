# Mise en ligne de protocols (une seule fois)

Ces étapes préparent le DNS, le VPS et GitHub. Ensuite, un push sur `main` suffit pour déployer.

## a. DNS (Hostinger)

1. Ajoute un enregistrement **A** nommé `protocols` vers `189.105.36.34`.
2. Ne touche pas aux MX, TXT (SPF, DMARC) ni aux CNAME liés au mail (`*_domainkey`, `autodiscover`, `autoconfig`).

## b. Dossier et secrets sur le VPS

```bash
sudo mkdir -p /opt/protocols
sudo chown toma:toma /opt/protocols
```

Crée `/opt/protocols/.env` à partir de `.env.example` du dépôt, renseigne les valeurs, puis :

```bash
chmod 600 /opt/protocols/.env
```

## c. Autoriser le script de déploiement (sudo)

```bash
sudo visudo -f /etc/sudoers.d/deploy-protocols
```

Contenu exact du fichier :

```
toma ALL=(root) NOPASSWD: /opt/protocols/deploy/scripts/remote-deploy.sh
```

## d. Nginx + HTTPS

1. Copie `deploy/nginx/protocols.codebytoma.fr.conf` vers `/etc/nginx/sites-available/`.
2. Active le site (lien symbolique vers `sites-enabled` si besoin).
3. Teste puis recharge :

```bash
sudo nginx -t
sudo systemctl reload nginx
```

4. Certificat Let's Encrypt + redirection HTTP → HTTPS :

```bash
sudo certbot --nginx -d protocols.codebytoma.fr --redirect
```

## e. Secrets GitHub

Vérifie que les secrets d'organisation `VPS_HOST`, `VPS_USER` et `VPS_SSH_KEY` sont bien accessibles à ce dépôt.

## f. Premier déploiement

Pousse sur `main` et suis l'onglet **Actions** : le workflow build l'image, la pousse sur `ghcr.io`, puis lance `remote-deploy.sh` sur le VPS.
