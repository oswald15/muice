# MUICE Finance Final

Version finale prête pour Netlify, avec :
- UI verte et blanche responsive
- branchement réel Supabase côté frontend
- connexion Supabase Auth
- CRUD clients / transactions / crédits / paramètres
- upload KYC dans Supabase Storage (`kyc-documents`)
- envoi d'email Brevo via Supabase Edge Functions
- reçu imprimable en double exemplaire
- compatibilité Netlify puis AppsGeyser
- fallback démo local uniquement si les variables Supabase ne sont pas renseignées

## 1) Variables d'environnement Netlify
Ajoute dans Netlify > Site configuration > Environment variables :

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_new_anon_key
```

## 2) Base de données Supabase
Dans Supabase SQL Editor, exécute le fichier :
`supabase/migrations/20260416_muice_schema.sql`

Il crée :
- `profiles`
- `clients`
- `transactions`
- `credit_requests`
- `app_settings`
- bucket Storage `kyc-documents`
- RLS de base

## 3) Déployer les fonctions email
Dans ton projet Supabase CLI :

```bash
supabase functions deploy send-welcome-email
supabase functions deploy send-transaction-email
```

Puis configure les secrets :

```bash
supabase secrets set BREVO_API_KEY=YOUR_NEW_BREVO_KEY
supabase secrets set BREVO_SENDER_NAME="MUICE FINANCE"
supabase secrets set BREVO_SENDER_EMAIL="ton-email-expediteur@example.com"
```

## 4) Créer les utilisateurs
Crée au moins un utilisateur dans Supabase Auth, puis crée sa ligne dans `profiles` avec un rôle, par exemple :

```sql
insert into public.profiles (id, full_name, role)
values ('USER_UUID_FROM_AUTH', 'Super Admin MUICE', 'super_admin')
on conflict (id) do update set role = excluded.role, full_name = excluded.full_name;
```

Rôles disponibles :
- `super_admin`
- `admin`
- `gestionnaire`
- `caissiere`
- `commercial`

## 5) Déploiement Netlify
- Build command : `npm run build`
- Publish directory : `dist`

Le fichier `netlify.toml` et `_redirects` sont déjà présents pour éviter la 404 sur les routes.

## 6) Lancer en local
```bash
npm install
npm run dev
```

## 7) Build Android / AppsGeyser
### AppsGeyser
Déploie d'abord sur Netlify, puis colle l'URL du site dans AppsGeyser.

### Android Studio / Capacitor
```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

## Notes
- Les emails de bienvenue partent quand un client est créé avec le canal `email`.
- Les emails de transaction partent après dépôt/retrait si le client a une adresse email.
- Si Supabase n'est pas configuré, l'application reste testable en mode démo local.
