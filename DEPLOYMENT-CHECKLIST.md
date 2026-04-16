# Checklist de mise en production MUICE

## Netlify
- [ ] Ajouter `VITE_SUPABASE_URL`
- [ ] Ajouter `VITE_SUPABASE_ANON_KEY`
- [ ] Build command = `npm run build`
- [ ] Publish directory = `dist`

## Supabase
- [ ] Exécuter `supabase/migrations/20260416_muice_schema.sql`
- [ ] Déployer `send-welcome-email`
- [ ] Déployer `send-transaction-email`
- [ ] Ajouter secrets Brevo
- [ ] Créer au moins un utilisateur Auth
- [ ] Insérer son rôle dans `public.profiles`

## Test fonctionnel
- [ ] Connexion réussie
- [ ] Création client
- [ ] Upload photo/CNI
- [ ] Email de bienvenue
- [ ] Validation KYC
- [ ] Dépôt / retrait
- [ ] Email de transaction
- [ ] Impression reçu double exemplaire
- [ ] Demande de crédit
- [ ] Mise à jour paramètres crédit
