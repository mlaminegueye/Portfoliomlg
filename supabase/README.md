# Guide de Déploiement Supabase (Base de Données, RLS & Storage)

## Ordre d'exécution dans le SQL Editor Supabase
1. `supabase/migrations/001_initial_schema.sql` — Crée les 12 tables métier + `contact_messages`, `admin_users`, `content_versions`.
2. `supabase/migrations/002_functions_and_triggers.sql` — Triggers `updated_at`, `is_admin()`, fonctions de versionning/publication/restauration, prévisualisation sécurisée par token, nettoyage démo.
3. `supabase/migrations/003_rls_and_storage.sql` — Active RLS sur toutes les tables, configure les politiques `anon` / `admin`, crée les buckets Storage `portfolio-media` et `portfolio-documents` et leurs politiques.
4. `supabase/tests/rls_verification.sql` — Suite de vérification RLS (`BEGIN ... ROLLBACK`, attend `RLS VERIFICATION PASSED`).
5. `supabase/seed_demo.sql` (ou `npx tsx scripts/migrate-seed.ts`) — Insère les données de démonstration bilingues FR/EN (`is_demo = true`).

## Sécurité Authentification (Obligatoire)
1. Dans **Authentication → Providers → Email**, désactivez **Allow new users to sign up**.
2. Créez votre utilisateur administrateur manuellement dans **Authentication → Users → Add user**.
3. Enregistrez cet utilisateur dans `public.admin_users` :
   ```sql
   insert into public.admin_users (user_id, email, role)
   values ('<UUID_UTILISATEUR>', '<votre-email>', 'super_admin');
   ```

## Nettoyage des données de démonstration
Une fois vos vrais contenus publiés, supprimez proprement toutes les données de démonstration depuis le SQL Editor ou via l'admin :
```sql
select public.cleanup_demo_data();
```
