-- =====================================================================
-- Vizion — QUESTIONNAIRE PRÉALABLE envoyé au dirigeant avant l'entretien
-- À copier-coller en entier dans Supabase > SQL Editor > "Run".
-- Le script peut être relancé sans risque (il ne supprime aucune donnée).
--
-- Fonctionnement :
--  - le consultant crée un lien secret (identifiant aléatoire) valable 30 jours ;
--  - le dirigeant l'ouvre sans compte, répond, coche son accord et envoie ;
--  - les réponses sont rangées dans le diagnostic du consultant (et lui seul les voit) ;
--  - le consultant reçoit une notification 🔔 ; les réponses enrichissent l'analyse IA.
-- =====================================================================

-- 1) Colonnes dans la table des diagnostics ----------------------------
alter table public.diagnostics add column if not exists questionnaire_jeton      uuid unique;
alter table public.diagnostics add column if not exists questionnaire_expires_at timestamptz;
alter table public.diagnostics add column if not exists questionnaire_reponses   jsonb;
alter table public.diagnostics add column if not exists questionnaire_rempli_at  timestamptz;

-- 2) Lecture par le dirigeant (page publique /questionnaire/<lien>) ------
-- Ne renvoie que le nom de l'entreprise et le branding du consultant : rien d'autre du diagnostic.
create or replace function public.get_questionnaire(p_jeton uuid)
returns table (
  entreprise          text,
  consultant_nom      text,
  consultant_cabinet  text,
  logo_url            text,
  couleur_principale  text,
  deja_rempli         boolean
)
language sql
security definer
set search_path = ''
as $$
  select d.entreprise, p.nom_complet, p.nom_cabinet, p.logo_url, p.couleur_principale,
         d.questionnaire_rempli_at is not null
    from public.diagnostics d
    left join public.profils p on p.id = d.user_id
   where d.questionnaire_jeton = p_jeton
     and d.questionnaire_expires_at > now();
$$;

revoke all on function public.get_questionnaire(uuid) from public;
grant execute on function public.get_questionnaire(uuid) to anon, authenticated;

-- 3) Enregistrement des réponses (une seule fois, lien valide, taille limitée) --
create or replace function public.enregistrer_questionnaire(p_jeton uuid, p_reponses jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_reponses is null or jsonb_typeof(p_reponses) <> 'object' or octet_length(p_reponses::text) > 20000 then
    return false;
  end if;
  update public.diagnostics d
     set questionnaire_reponses = p_reponses,
         questionnaire_rempli_at = now()
   where d.questionnaire_jeton = p_jeton
     and d.questionnaire_expires_at > now()
     and d.questionnaire_rempli_at is null;
  return found;
end;
$$;

revoke all on function public.enregistrer_questionnaire(uuid, jsonb) from public;
grant execute on function public.enregistrer_questionnaire(uuid, jsonb) to anon, authenticated;

-- 4) Notification 🔔 au consultant quand le dirigeant a répondu --------------
create or replace function public.notifier_questionnaire_rempli()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.questionnaire_rempli_at is not null and old.questionnaire_rempli_at is null then
    begin
      insert into public.notifications (user_id, type, titre, message, lien)
      values (new.user_id, 'succes',
              left('📝 ' || new.entreprise || ' a rempli le questionnaire', 150),
              'Les réponses du dirigeant sont prêtes : relisez-les avant l’entretien. Elles seront aussi transmises à l’analyse IA.',
              '/diagnostic?id=' || new.id || '#questionnaire');
    exception when undefined_table then
      null; -- notifications pas installées (script 09) : on n'empêche pas l'enregistrement
    end;
  end if;
  return new;
end;
$$;
drop trigger if exists diagnostics_notif_questionnaire on public.diagnostics;
create trigger diagnostics_notif_questionnaire
  after update of questionnaire_rempli_at on public.diagnostics
  for each row execute function public.notifier_questionnaire_rempli();

-- 5) Vérification : doit afficher 4 lignes (les 4 nouvelles colonnes)
select column_name from information_schema.columns
 where table_schema = 'public' and table_name = 'diagnostics' and column_name like 'questionnaire%'
 order by column_name;
