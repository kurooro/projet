# 🚀 Guide de Déploiement - Distrib.cars

Ce projet est une application **Node.js** avec une base de données **MySQL**.

## 1. Pré-requis Serveur
- **Node.js** (v18 ou supérieur)
- **MySQL** (v8.0 recommandé)
- **Nginx** (ou Apache) pour le reverse proxy
- **PM2** (pour gérer le processus Node.js)

## 2. Installation

1.  **Copier les fichiers** sur le serveur (tout sauf `node_modules`, `logs`, `_BACKUP_2025`).
2.  **Installer les dépendances** :
    ```bash
    npm install
    ```
3.  **Configurer l'environnement** :
    - Renommer `.env.example` en `.env` (si présent) ou créer un fichier `.env`.
    - Remplir les informations (DB_HOST, DB_USER, DB_PASS, SMTP_BREVO, etc.).

## 3. Base de Données
L'application crée automatiquement les tables nécessaires au démarrage si elles n'existent pas.
Assurez-vous simplement que la base de données (ex: `distrib_cars`) existe.

## 4. Démarrage (Production)

Utilisez **PM2** pour garder l'application en vie :

```bash
# Démarrer l'application
pm2 start server.js --name "distrib-cars"

# Sauvegarder pour le redémarrage automatique
pm2 save
pm2 startup
```

## 5. Maintenance
- **Logs** : Les logs sont dans le dossier `logs/`.
- **Mise à jour** :
    1.  `git pull` (ou copier les nouveaux fichiers)
    2.  `npm install`
    3.  `pm2 restart distrib-cars`

---
*Généré le 26/11/2025*
