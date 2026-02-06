# TalentBase — Plateforme de gestion de talents

---

## 🚀 Déploiement complet (15 minutes, zéro installation locale)

### PARTIE 1 : Créer la base de données Supabase (5 min)

#### Étape 1.1 : Créer un compte Supabase
1. Allez sur **[supabase.com](https://supabase.com)**
2. Cliquez **Start your project** → **Sign up with GitHub**
3. Cliquez **New project**
4. Remplissez :
   - **Organization** : votre nom
   - **Project name** : `talentbase`
   - **Database password** : choisissez un mot de passe
   - **Region** : `West EU (Paris)`
5. Cliquez **Create new project**
6. ⏳ Attendez 2 minutes

#### Étape 1.2 : Créer la table des profils
1. Dans Supabase, cliquez sur **SQL Editor** (menu gauche)
2. Copiez-collez ce code :

```sql
CREATE TABLE profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  linkedin TEXT,
  sector TEXT,
  expertise TEXT[] DEFAULT '{}',
  xp_level TEXT,
  status TEXT DEFAULT 'Disponible',
  location TEXT,
  job_title TEXT,
  company TEXT,
  salary TEXT,
  notes TEXT,
  cv_link TEXT,
  rating INTEGER DEFAULT 3,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access" ON profiles FOR ALL USING (true) WITH CHECK (true);
```

3. Cliquez **Run** (bouton vert)
4. Vous devez voir ✅ "Success. No rows returned"

#### Étape 1.3 : Récupérer vos clés API
1. Cliquez **Settings** (engrenage, menu gauche) → **API**
2. Notez ces 2 valeurs :
   - **Project URL** : `https://xxxxx.supabase.co`
   - **anon public** : `eyJhbGciOi...` (clé longue)

---

### PARTIE 2 : Uploader sur GitHub (3 min)

#### Étape 2.1 : Créer le repository
1. Allez sur **[github.com](https://github.com)**
2. Cliquez sur le **+** en haut à droite → **New repository**
3. Nom : `talentbase`
4. Cliquez **Create repository**

#### Étape 2.2 : Uploader les fichiers
1. Sur la page du repo vide, cliquez sur **"uploading an existing file"**
2. Dézippez le fichier téléchargé sur votre ordinateur
3. **Entrez dans le dossier** `talentbase-deploy`
4. Sélectionnez **TOUS les fichiers à l'intérieur** (pas le dossier lui-même !)
5. Glissez-déposez dans GitHub
6. Cliquez **Commit changes**

#### Étape 2.3 : Configurer les clés Supabase
1. Dans GitHub, cliquez sur le dossier **src** → puis sur **App.jsx**
2. Cliquez sur l'icône **crayon ✏️** (Edit this file) en haut à droite
3. **Ligne 6**, remplacez `'VOTRE_URL_SUPABASE'` par votre URL :
   ```js
   const SUPABASE_URL = 'https://abcdefgh.supabase.co';
   ```
4. **Ligne 7**, remplacez `'VOTRE_CLE_ANON_PUBLIQUE'` par votre clé :
   ```js
   const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
   ```
5. Cliquez **Commit changes**

---

### PARTIE 3 : Déployer sur Vercel (2 min)

#### Étape 3.1 : Déployer
1. Allez sur **[vercel.com](https://vercel.com)**
2. Connectez-vous avec GitHub
3. **Add New** → **Project**
4. Sélectionnez `talentbase`
5. Cliquez **Deploy**
6. ⏳ Attendez 2 minutes

#### 🎉 C'est en ligne !

---

## 🔗 Votre URL

Vercel vous donne un lien du type :
```
https://talentbase-xxx.vercel.app
```

Partagez ce lien → tout le monde voit les mêmes profils en temps réel !

---

## ✅ Tester que ça marche

1. Ouvrez votre site
2. Cliquez **"+ Nouveau profil"**
3. Remplissez les infos et cliquez **"Ajouter le profil"**
4. Ouvrez le même lien sur un **autre navigateur ou téléphone**
5. **Le profil doit apparaître** 🎉

---

## 📊 Voir vos données dans Supabase

1. Allez sur [supabase.com](https://supabase.com) → votre projet
2. Cliquez **Table Editor** (menu gauche)
3. Cliquez sur la table `profiles`
4. Tous vos profils sont là !

---

## 🔧 Dépannage

### "Erreur de connexion"
- Vérifiez les clés Supabase dans `src/App.jsx` (lignes 6-7)
- Pas d'espaces avant/après les valeurs
- Vérifiez que le SQL a bien été exécuté

### Erreur 404 sur Vercel
- Les fichiers doivent être à la **racine** du repo (pas dans un sous-dossier)
- Solution : supprimez le repo, recréez-le, et uploadez les fichiers **à l'intérieur** du dossier dézippé

### Les profils n'apparaissent pas sur l'autre PC
- Attendez ~10 secondes (sync automatique toutes les 8s)
- Vérifiez dans Supabase → Table Editor si les données sont là

---

## 📁 Structure des fichiers

```
talentbase-deploy/
├── index.html          ← Page HTML
├── package.json        ← Dépendances
├── vite.config.js      ← Config Vite
├── vercel.json         ← Config Vercel (évite les 404)
├── public/
│   └── favicon.svg     ← Icône
├── sql/
│   └── setup.sql       ← Script SQL (référence)
└── src/
    ├── main.jsx        ← Point d'entrée React
    └── App.jsx         ← ⚙️ Configurer Supabase ici (lignes 6-7)
```
