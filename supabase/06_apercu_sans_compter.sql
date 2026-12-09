-- 06 · Aperçu du rapport SANS compter de « vue client »
-- Quand le consultant ouvre l'aperçu (/rapport/<lien>?apercu=1) ou quand le client
-- envoie une demande de rappel, on lit le rapport sans augmenter le compteur de vues.
-- La version à 1 paramètre (script 04) reste inchangée : elle compte la vue du client.
-- À exécuter une fois dans Supabase → SQL Editor → New query → coller → Run.

create or replace function public.get_rapport_partage(p_lien uuid, p_compter boolean)
returns table (
  entreprise          text,
  secteur             text,
  created_at          timestamptz,
  diagnostic_json     jsonb,
  expires_at          timestamptz,
  consultant_nom      text,
  consultant_cabinet  text,
  logo_url            text,
  couleur_principale  text,
  lien_calendly       text
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_compter then
    update public.diagnostics d
       set vu_par_client  = true,
           nb_vues        = d.nb_vues + 1,
           last_viewed_at = now()
     where d.lien_partage = p_lien
       and d.statut = 'envoyé'
       and d.expires_at > now();
  end if;

  return query
    select d.entreprise, d.secteur, d.created_at, d.diagnostic_json, d.expires_at,
           p.nom_complet, p.nom_cabinet, p.logo_url, p.couleur_principale, p.lien_calendly
      from public.diagnostics d
      left join public.profils p on p.id = d.user_id
     where d.lien_partage = p_lien
       and d.statut = 'envoyé'
       and d.expires_at > now();
end;
$$;

revoke all on function public.get_rapport_partage(uuid, boolean) from public;
grant execute on function public.get_rapport_partage(uuid, boolean) to anon, authenticated;

-- Vérification : doit afficher 2 lignes (la version 1 paramètre et la version 2 paramètres)
select p.oid::regprocedure as fonction
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname = 'get_rapport_partage';
