# Audit 360° - Distrib.cars

**Date :** 27 Novembre 2025
**Auditeur :** Architecte Web Senior & Stratège Digital

---

## 📊 DIAGNOSTIC GLOBAL
**Note Globale : 7.5/10**

> "Une base technique et esthétique très solide, clairement pensée par un développeur soucieux du détail (SEO, sémantique). Cependant, l'utilisation de Tailwind via CDN en production est un **frein majeur** à la performance qui empêche le site d'atteindre l'excellence."

---

## ✅ CE QUI EST BIEN (Keep it)
*   **Structure Sémantique HTML5** : Utilisation exemplaire des balises `<header>`, `<nav>`, `<section>`, `<article>`, `<footer>`. C'est excellent pour l'accessibilité et la compréhension par les robots Google.
*   **Design System Cohérent** : L'identité visuelle (Dark Mode + Orange `brand-primary`) est bien définie et maintenue. Les micro-interactions (`hover-lift`, `fade-up`) ajoutent du dynamisme sans alourdir l'expérience.
*   **Sécurité Serveur** : Le fichier `server.js` inclut les bonnes pratiques de base (`helmet`, `rateLimit`).
*   **SEO Technique** : Présence des balises Open Graph, du JSON-LD `LocalBusiness` et des attributs `alt` sur les images.

---

## ❌ LES PROBLÈMES CRITIQUES (Fix Immediately)

### 1. Tailwind via CDN (Le "Performance Killer")
*   **Problème :** Vous chargez `<script src="https://cdn.tailwindcss.com"></script>` et compilez le CSS à la volée dans le navigateur du client.
*   **Impact :**
    *   **Lenteur :** Téléchargement de scripts lourds (~100kb+) et temps de calcul CPU côté client.
    *   **FOUC :** Risque de "Flash of Unstyled Content" (le site s'affiche moche avant de se styliser).
    *   **Sécurité :** Empêche une politique CSP stricte (oblige à utiliser `'unsafe-inline'`).
*   **Solution :** Compiler Tailwind en CSS statique via le script `build:css` déjà présent dans votre `package.json`.

### 2. Politique de Sécurité (CSP) Trop Permissive
*   **Problème :** Dans `server.js`, la directive `scriptSrc: ["'unsafe-inline'", ...]` est active.
*   **Impact :** Cela rend votre site vulnérable aux attaques XSS (Cross-Site Scripting).
*   **Solution :** Une fois le CSS compilé, supprimer `'unsafe-inline'` et le CDN Tailwind de la CSP.

### 3. Accessibilité du Formulaire (Plaque)
*   **Problème :** L'input de la plaque a `outline-none` sans style de focus visuel fort (seulement une transition de couleur subtile).
*   **Impact :** Un utilisateur naviguant au clavier ne sait pas où il se trouve.
*   **Solution :** Ajouter un `focus:ring` visible.

---

## 🎨 UI/UX & ACCESSIBILITÉ

### Critique Visuelle
*   **Positif :** Le contraste texte/fond est bon (vérifié par vos commentaires dans le code).
*   **Amélioration :** Le menu mobile est fonctionnel mais le bouton de fermeture est un peu petit.
*   **Formulaires :** L'input de la plaque manque d'un label visuel explicite (bien que l'attribut `aria-label` soit présent).

### Points d'amélioration
*   Ajouter un feedback visuel immédiat lors de la validation de la plaque (ex: coche verte ou bordure verte) avant même l'ouverture de la modale.
*   Rendre les zones de clic des liens mobiles plus larges (min 44x44px).

---

## 🚀 OPTIMISATION SEO (Le plan de bataille)

**Mots-clés identifiés :** "Pièces auto Pontonx", "Turbo occasion Landes", "Moteur échange standard".

### Actions Techniques
1.  **Rich Snippets "Product" :**
    *   Vous avez le schéma `Product`, mais il manque souvent `offers` (Prix) et `availability` (En stock). Google risque d'ignorer le snippet sans ces infos.
    *   *Action :* Ajouter une propriété `offers` statique (ex: "Sur Devis") ou une fourchette de prix.
2.  **Maillage Local :**
    *   Le site mentionne "Pontonx", mais pour ranker sur "Landes" ou "Dax", il faut les citer.
    *   *Action :* Ajouter une ligne dans le footer : "Intervention rapide sur Dax, Mont-de-Marsan, Tartas et alentours."
3.  **Performance Core Web Vitals :**
    *   Le remplacement du CDN Tailwind par du CSS statique va considérablement améliorer le LCP (Largest Contentful Paint).

---

## 💻 CORRECTIONS DE CODE SUGGÉRÉES

### 1. Migration Tailwind (HTML -> CSS compilé)

**Dans `index.html` (Supprimer) :**
```html
<script src="https://cdn.tailwindcss.com"></script>
<script>
    tailwind.config = { ... }
</script>
```

**Dans `index.html` (Ajouter) :**
```html
<link rel="stylesheet" href="css/styles.css">
```

**Configuration à déplacer :**
Il faudra migrer la configuration `theme` (couleurs `brand`, fonts) vers un fichier `tailwind.config.js` ou directement dans le CSS si utilisation de Tailwind v4.

### 2. Fix Input Focus (Accessibilité)

```html
<!-- Remplacer -->
<input type="text" class="... outline-none ..." ...>

<!-- Par -->
<input type="text" class="... outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent ..." ...>
```

---

## 💡 LE CONSEIL DE L'EXPERT

**La Stratégie "Google Business Profile" (GMB)**

Votre site est une vitrine, mais dans la pièce auto locale, **Google Maps est votre apporteur d'affaires n°1**.
Intégrez un appel à l'action "Laisser un avis" très visible après une interaction réussie (ex: dans la modale de confirmation de devis ou dans le footer).
*Pourquoi ?* Les avis contenant les mots "Turbo", "Moteur", "Prix" boostent votre visibilité locale bien plus vite que n'importe quelle modification de balise H1.
