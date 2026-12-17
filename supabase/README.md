# Guide de Connexion Supabase & Déploiement Progressif Vercel

Ce guide vous permet de connecter votre projet Supabase en toute sécurité sur la branche `feat/supabase-backend-cms`, sans affecter le domaine de production actuel (`work.mouhamedlaminegueye.online`).

---

## Étape 1 — Créer le projet Supabase
1. Créez un nouveau projet sur [Supabase](https://supabase.com) (région recommandée : `eu-west-3` Paris ou `eu-west-1` Irlande).
2. Récupérez dans **Project Settings → API** :
   - **Project URL** (`https://<votre-ref>.supabase.co`)
   - **anon / public key** (utilisable côté navigateur)
   - **service_role key** (strictement confidentielle, uniquement pour script CLI local si besoin)

---

## Étape 2 — Exécuter les migrations SQL (dans l’ordre exact)
Ouvrez **SQL Editor** dans votre dashboard Supabase et exécutez successivement :

1. `supabase/migrations/001_initial_schema.sql` — 12 tables métier bilingues FR/EN + `contact_messages`, `admin_users`, `content_versions`.
2. `supabase/migrations/002_functions_and_triggers.sql` — Triggers `updated_at`, `is_admin()`, publication/versionning, prévisualisation sécurisée par token, nettoyage démo.
3. `supabase/migrations/003_rls_and_storage.sql` — Activation RLS sur toutes les tables, politiques `anon` vs `is_admin()`, création des buckets `portfolio-media` (15 Mo) et `portfolio-documents` (30 Mo PDF).
4. `supabase/migrations/004_table_grants.sql` — Attribution explicite des privilèges PostgreSQL (`GRANT` / `REVOKE`) en moindre privilège pour `anon` et `authenticated`.

### Vérification obligatoire des politiques RLS
Exécutez `supabase/tests/rls_verification.sql` dans le SQL Editor :
- Le script s’exécute dans une transaction annulée (`ROLLBACK`) sans laisser de trace.
- Vérifiez que le résultat retourné est : **`RLS VERIFICATION PASSED`**.

---

## Étape 3 — Sécuriser l’authentification & créer votre compte Admin
1. Allez dans **Authentication → Providers → Email**.
2. **Désactivez** « Allow new users to sign up » (inscriptions publiques fermées).
3. Allez dans **Authentication → Users → Add user → Create new user** avec votre adresse e-mail et un mot de passe fort.
4. Copiez l’**UUID** de cet utilisateur et exécutez dans le SQL Editor :
   ```sql
   insert into public.admin_users (user_id, email, role)
   values ('<UUID_UTILISATEUR>', '<votre-email>', 'super_admin');
   ```

---

## Étape 4 — Injecter les données de démonstration
Exécutez `supabase/seed_demo.sql` dans le SQL Editor (ou lancez en local `npx tsx scripts/migrate-seed.ts` avec `SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY`).
- Toutes les entrées de démonstration sont marquées `is_demo = true` et badgées **DÉMO** dans `/admin`.
- Lorsque vos vrais projets seront publiés, vous pourrez supprimer toutes les données de démonstration en un clic depuis `/admin/settings` → **Sécurité & Démo**.

---

## Étape 5 — Tester en local
Créez un fichier `.env.local` à la racine du projet (ignoré par `.gitignore`) :
```env
VITE_SUPABASE_URL="https://<votre-ref>.supabase.co"
VITE_SUPABASE_ANON_KEY="<votre-cle-anon-publique>"
```
Puis lancez :
```bash
npm run dev
```
Testez :
- `/` (bascule FR | EN, projets, séries, films, formulaire de contact)
- `/projects/njangaan-kanam-yu-yees` & `/editions/masters-applications`
- `/admin` (connexion via Supabase Auth, création d’un brouillon, prévisualisation, publication, upload dans Médiathèque)

---

## Étape 6 — Déploiement Preview sur Vercel (sans toucher à la production)
1. Poussez la branche `feat/supabase-backend-cms` sur GitHub (`git push -u origin feat/supabase-backend-cms`).
2. Dans **Vercel → Project Settings → Environment Variables**, ajoutez uniquement pour **Preview** (puis Production après validation finale) :
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - *(N’ajoutez **jamais** `SUPABASE_SERVICE_ROLE_KEY` dans Vercel.)*
3. Vérifiez l’URL de prévisualisation générée par Vercel (`vercel.app`), testez `/admin`, `/projects/:slug`, `/editions/:slug` et les aperçus sociaux OpenGraph (`api/og-meta.ts`) avant de fusionner vers `main`.
