# DISTRIB.CARS

Application web de vente de pièces automobiles neuves et d'occasion.

## 🚀 Fonctionnalités

- **Catalogue de pièces** : Recherche intelligente avec autocomplétion.
- **Demande de devis** : Formulaire complet avec validation des plaques d'immatriculation (SIV/FNI).
- **Notifications** : Envoi automatique d'emails récapitulatifs (Client + Admin).
- **Administration** : Base de données MySQL pour stocker les demandes et le catalogue.

## 🛠️ Stack Technique

- **Backend** : Node.js, Express.js
- **Base de données** : MySQL (via `mysql2`)
- **Frontend** : HTML5, Tailwind CSS (via CDN pour dev, compilé pour prod), Vanilla JS
- **Services** : Nodemailer (SMTP), API Adresse (Gouv.fr)

## 📦 Installation

1.  **Cloner le projet**
    ```bash
    git clone https://github.com/votre-repo/distrib.cars.git
    cd distrib.cars
    ```

2.  **Installer les dépendances**
    ```bash
    npm install
    ```

3.  **Configuration**
    Créez un fichier `.env` à la racine (voir `.env.example` ou documentation interne) avec les clés suivantes :
    - `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
    - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`

4.  **Démarrer le serveur**
    ```bash
    npm start
    ```
    Le serveur sera accessible sur `http://localhost:3000`.

## 🔒 Sécurité

- **Helmet** : Protection des en-têtes HTTP.
- **Rate Limit** : Protection contre le brute-force.
- **XSS Clean** : Nettoyage des entrées utilisateur.
- **Zod** : Validation stricte des schémas de données.

## 📝 Auteurs

- **Distrib.cars Team**
