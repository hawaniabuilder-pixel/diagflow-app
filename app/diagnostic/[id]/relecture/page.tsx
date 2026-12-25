

"use client";

import { useState, useEffect, useCallback, useDeferredValue, useMemo, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import { besoinTelephoneDetecte, PARTENAIRE } from '../../../lib/partenaire';
import { recalculer } from '../../../lib/calcul-financier';
import RapportDiagnostic from '../../../components/RapportDiagnostic';
import ControleAvantEnvoi from '../../../components/ControleAvantEnvoi';
import { controlerRapport, preparerEntretien, preuveDansEntretien } from '../../../lib/controle-rapport';
import type { BenchmarkSecteur, DiagnosticIA, Niveau, Positionnement, Recommandation } from '../../../lib/diagnostic-schema';
const QUADRANTS: { valeur: Recommandation['quadrant']; libelle: string }[] = [
  { valeur: 'quick_win', libelle: '⚡ Action rapide (effort faible, impact élevé)' },
  { valeur: 'projet_strategique', libelle: '🎯 Projet stratégique (effort élevé, impact élevé)' },
  { valeur: 'optimisation_simple', libelle: '🔧 Optimisation simple (effort faible, impact modéré)' },
  { valeur: 'a_eviter', libelle: '⛔ À éviter (effort élevé, impact faible)' },
];

const NIVEAUX: { valeur: Niveau; libelle: string }[] = [
  { valeur: 'faible', libelle: 'Faible' },
  { valeur: 'moyenne', libelle: 'Moyenne' },
  { valeur: 'élevée', libelle: 'Élevée' },
];

const POSITIONS: { valeur: Positionnement; libelle: string }[] = [
  { valeur: 'en_avance', libelle: 'En avance' },
  { valeur: 'dans_la_moyenne', libelle: 'Dans la moyenne' },
  { valeur: 'en_retard', libelle: 'En retard' },
];

// Les listes du rapport dont chaque élément se modifie ou se retire
type Liste = 'points_friction' | 'recommandations' | 'plan_4_jours' | 'opportunites' | 'alertes_rgpd' | 'suivi_3_mois';

type Diagnostic = {
  id: string;
  user_id: string;
  entreprise: string;
  secteur: string;
  effectif: number | null;
  statut: string;
  updated_at: string;
  diagnostic_json: DiagnosticIA | null;
  transcription: string | null;
  questionnaire_reponses?: Record<string, unknown> | null;
};

// Valeur de départ (remplacée dès le chargement)
const DIAGNOSTIC_PAR_DEFAUT: DiagnosticIA = {
  synthese: { situation: "", probleme_principal: "", actions_prioritaires: [], accroche: "" },
  points_friction: [], recommandations: [], plan_4_jours: [], opportunites: [], alertes_rgpd: [],
  matrice: { quick_wins: [], projets_strategiques: [], optimisations_simples: [], a_eviter: [] },
  impact_financier: { total_heures_economisees_semaine: 0, taux_horaire: 40, impact_mensuel: 0, impact_annuel: 0, cout_outils_mensuel: 0, cout_outils_annuel: 0, cout_mise_en_place: 0, roi_annuel: 0, roi_pourcentage: null, retour_investissement_mois: null },
};

function Champ({ label, valeur, onChange, lignes = 1 }: { label: string; valeur: string; onChange: (v: string) => void; lignes?: number }) {
  const classe = 'mt-1 w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500';
  return (
    <label className="block text-xs text-gray-400">{label}
      {lignes > 1
        ? <textarea rows={lignes} value={valeur ?? ''} onChange={(e) => onChange(e.target.value)} className={classe} />
        : <input value={valeur ?? ''} onChange={(e) => onChange(e.target.value)} className={classe} />}
    </label>
  );
}

// Une liste de phrases : une par ligne
function ChampListe({ label, valeur, onChange }: { label: string; valeur: string[]; onChange: (v: string[]) => void }) {
  return <Champ label={label} valeur={(valeur ?? []).join('\n')} lignes={Math.max(3, (valeur ?? []).length + 1)} onChange={(v) => onChange(v ? v.split('\n') : [])} />;
}

function Choix<T extends string>({ label, valeur, options, onChange }: { label: string; valeur: T; options: { valeur: T; libelle: string }[]; onChange: (v: T) => void }) {
  return (
    <label className="block text-xs text-gray-400">{label}
      <select value={valeur} onChange={(e) => onChange(e.target.value as T)}
        className="mt-1 w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500">
        {options.map((o) => <option key={o.valeur} value={o.valeur}>{o.libelle}</option>)}
      </select>
    </label>
  );
}

function Bloc({ titre, ouvert = false, children }: { titre: string; ouvert?: boolean; children: React.ReactNode }) {
  return (
    <details open={ouvert}>
      <summary className="cursor-pointer font-semibold text-gray-200">{titre}</summary>
      <div className="mt-3 space-y-4">{children}</div>
    </details>
  );
}

function Fiche({ nom, onRetirer, attention = '', children }: { nom: string; onRetirer: () => void; attention?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2 rounded-lg border border-gray-700 p-3">
      {children}
      <button type="button" aria-label={`Retirer « ${nom} » du rapport`}
        onClick={() => { if (window.confirm(`Retirer « ${nom} » du rapport ? Ce texte sera perdu.${attention}`)) onRetirer(); }}
        className="rounded-lg border border-red-800 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-950/50">
        Retirer du rapport
      </button>
    </div>
  );
}

// La phrase de l'entretien sur laquelle s'appuie un point de friction (visible seulement ici, jamais par le client)
function Preuve({ preuve }: { preuve: { phrase: string; exacte: boolean } | null }) {
  if (!preuve) return null;
  return (
    <p className={`break-words text-xs ${preuve.exacte ? 'text-green-300' : 'text-amber-300'}`}>
      {preuve.exacte ? '✓ Dit mot pour mot dans l’entretien' : 'Phrase la plus proche dans l’entretien'} : « {preuve.phrase} »
    </p>
  );
}

function Nombre({ label, valeur, onChange }: { label: string; valeur: number; onChange: (v: number) => void }) {
  return (
    <label className="block text-xs text-gray-400">{label}
      <input type="number" min={0} value={Number.isFinite(valeur) ? valeur : 0}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
        className="mt-1 w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500" />
    </label>
  );
}

export default function RelecturePage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [d, setD] = useState<DiagnosticIA>(DIAGNOSTIC_PAR_DEFAUT);
  const [diagnostic, setDiagnostic] = useState<Diagnostic | null>(null);
  const [modifie, setModifie] = useState(false);
  const [etat, setEtat] = useState<'aucun' | 'sauvegarde' | 'erreur'>('aucun');
  const [chargement, setChargement] = useState(true);
  const [incompatible, setIncompatible] = useState(false);
  const modifieRef = useRef(false);
  const version = useRef(0); // augmente à chaque modification

  // Charger le diagnostic
  useEffect(() => {
    async function init() {
      if (!id) return;
      const { data, error } = await supabase
        .from('diagnostics')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error || !data) {
        alert('Diagnostic introuvable.');
        router.push('/dashboard');
        return;
      }

      setDiagnostic(data);
      const json = data.diagnostic_json;
      // Seul un diagnostic produit par l'IA se relit ici (pas l'analyse rapide du moteur local)
      if (!json || typeof json !== 'object' || !json.synthese || typeof json.synthese !== 'object' || !json.impact_financier) {
        setIncompatible(true);
        setChargement(false);
        return;
      }
      setD({
        ...json,
        synthese: { situation: '', probleme_principal: '', accroche: '', ...json.synthese, actions_prioritaires: json.synthese.actions_prioritaires ?? [] },
        points_friction: json.points_friction ?? [],
        recommandations: json.recommandations ?? [],
        plan_4_jours: json.plan_4_jours ?? [],
        opportunites: json.opportunites ?? [],
        alertes_rgpd: json.alertes_rgpd ?? [],
        matrice: json.matrice ?? { quick_wins: [], projets_strategiques: [], optimisations_simples: [], a_eviter: [] },
      });
      setChargement(false);
    }
    init();
  }, [id, router]);

  // Sauvegarde auto
  useEffect(() => {
    if (chargement) return;
    const timer = setTimeout(async () => {
      if (!modifie) return;
      const envoyee = version.current;
      const { error } = await supabase
        .from('diagnostics')
        .update({ diagnostic_json: d })
        .eq('id', id);
      if (error) return setEtat('erreur');
      // Une modification faite pendant l'enregistrement reste « à enregistrer »
      if (envoyee !== version.current) return;
      setEtat('sauvegarde');
      setModifie(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, [d, id, modifie, chargement]);

  useEffect(() => {
    modifieRef.current = modifie;
  }, [modifie]);

  useEffect(() => {
    function avantFermeture(e: BeforeUnloadEvent) {
      if (modifieRef.current) e.preventDefault();
    }
    window.addEventListener('beforeunload', avantFermeture);
    return () => window.removeEventListener('beforeunload', avantFermeture);
  }, []);

  // Contrôle avant envoi : l'entretien est préparé une seule fois, le rapport est recontrôlé à chaque modification
  const entretien = useMemo(
    () => preparerEntretien(diagnostic?.transcription, diagnostic?.questionnaire_reponses, diagnostic?.effectif),
    [diagnostic],
  );
  const dDiffere = useDeferredValue(d); // la saisie reste fluide, même avec un très long entretien
  const alertes = useMemo(() => (chargement || incompatible ? [] : controlerRapport(dDiffere, entretien)), [dDiffere, entretien, chargement, incompatible]);

  const changer = useCallback((transformation: (actuel: DiagnosticIA) => DiagnosticIA) => {
    setD((actuel) => (actuel ? recalculer(transformation(actuel)) : actuel));
    version.current += 1;
    setModifie(true);
    setEtat('aucun');
  }, []);

  const maj = (cle: Liste, i: number, patch: object) =>
    changer((a) => ({ ...a, [cle]: ((a[cle] ?? []) as object[]).map((x, j) => (j === i ? { ...x, ...patch } : x)) }) as DiagnosticIA);
  const retirer = (cle: Liste, i: number) =>
    changer((a) => ({ ...a, [cle]: ((a[cle] ?? []) as object[]).filter((_, j) => j !== i) }) as DiagnosticIA);
  // Un outil qui sert plusieurs fois n'a son prix que sur une seule fiche : la retirer ferait disparaître le coût
  const prixPartage = (r: Recommandation) =>
    r.cout_mensuel_eur > 0 && d.recommandations.some((x) => x !== r && x.nom_outil.trim() === r.nom_outil.trim() && !(x.cout_mensuel_eur > 0))
      ? ` Attention : le prix de ${r.nom_outil} est noté seulement ici. Recopiez-le sur l’autre fiche ${r.nom_outil} si vous la gardez.`
      : '';
  const majBenchmark = (patch: Partial<BenchmarkSecteur>) =>
    changer((a) => (a.benchmark_secteur ? { ...a, benchmark_secteur: { ...a.benchmark_secteur, ...patch } } : a));
  const majIndicateur = (i: number, patch: Partial<BenchmarkSecteur['indicateurs'][number]>) =>
    changer((a) => (a.benchmark_secteur
      ? { ...a, benchmark_secteur: { ...a.benchmark_secteur, indicateurs: a.benchmark_secteur.indicateurs.map((x, j) => (j === i ? { ...x, ...patch } : x)) } }
      : a));

  if (chargement) {
    return (
      <div className="min-h-screen bg-gray-950 text-gray-100 flex items-center justify-center">
        <p>Chargement du diagnostic...</p>
      </div>
    );
  }

  if (incompatible) {
    return (
      <div className="min-h-screen bg-gray-950 text-gray-100 flex items-center justify-center p-6">
        <div className="max-w-lg rounded-xl border border-gray-700 bg-gray-900 p-6 text-center">
          <h1 className="text-xl font-bold">Pas encore d’analyse IA pour {diagnostic?.entreprise || 'ce diagnostic'}</h1>
          <p className="mt-3 text-sm text-gray-400">La relecture sert à corriger le rapport rédigé par l’IA. Ouvrez le diagnostic et cliquez sur « Générer l’analyse IA ».</p>
          <div className="mt-5 flex justify-center gap-3">
            <a href={`/diagnostic?id=${id}`} className="rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white hover:bg-orange-600">Ouvrir le diagnostic</a>
            <a href="/dashboard" className="rounded-lg bg-gray-700 px-4 py-2 font-semibold hover:bg-gray-600">← Tableau de bord</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* En-tête */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Relecture du diagnostic</h1>
            <p className="text-gray-400 mt-1">
              {diagnostic?.entreprise} · Modifiez les textes avant envoi
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-sm ${
              etat === 'sauvegarde' ? 'text-green-400' :
              etat === 'erreur' ? 'text-red-400' : 'text-amber-400'
            }`}>
              {etat === 'sauvegarde' && '✅ Sauvegardé'}
              {etat === 'erreur' && '❌ Erreur de sauvegarde'}
              {etat === 'aucun' && modifie && '📝 Modifications en cours'}
            </span>
            <a href={`/diagnostic?id=${id}#envoi`}
              className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700">
              Envoyer au client →
            </a>
            <button onClick={() => router.push('/dashboard')}
              className="rounded-lg bg-gray-700 px-4 py-2 font-semibold hover:bg-gray-600">
              ← Retour
            </button>
          </div>
        </div>

        {/* Solution partenaire : le consultant décide de l'afficher ou non */}
        {besoinTelephoneDetecte(d) && (
          <label className="mb-6 flex items-start gap-3 rounded-xl border border-teal-700/70 bg-gray-800 p-4 text-sm">
            <input type="checkbox" className="mt-1"
              checked={d.partenaire_masque !== true}
              onChange={(e) => changer((actuel) => ({ ...actuel, partenaire_masque: !e.target.checked }))} />
            <span>
              <strong>Afficher l’encadré « Solution partenaire » ({PARTENAIRE.nom})</strong>
              <span className="block text-gray-400">L’entretien parle d’appels ou d’accueil téléphonique. L’encadré est séparé de l’analyse et signale qu’il vient du fondateur de Vizion. Décochez pour le retirer du rapport.</span>
            </span>
          </label>
        )}

        <ControleAvantEnvoi alertes={alertes} faites={d.verifications ?? []} entretienDisponible={entretien.disponible}
          onChange={(verifications) => changer((a) => ({ ...a, verifications }))} />

        {/* Éditeur : chaque champ modifié est enregistré automatiquement, les montants sont recalculés */}
        <section className="mb-8 space-y-6 rounded-xl border border-blue-900 bg-gray-900 p-5 print:hidden">
          <h2 className="text-lg font-bold">✏️ Modifier le contenu</h2>

          <div className="grid gap-3">
            <Champ label="Situation" valeur={d.synthese.situation} lignes={3}
              onChange={(v) => changer((a) => ({ ...a, synthese: { ...a.synthese, situation: v } }))} />
            <Champ label="Problème principal" valeur={d.synthese.probleme_principal} lignes={2}
              onChange={(v) => changer((a) => ({ ...a, synthese: { ...a.synthese, probleme_principal: v } }))} />
            <Champ label="Accroche (phrase d’introduction pour le client)" valeur={d.synthese.accroche} lignes={2}
              onChange={(v) => changer((a) => ({ ...a, synthese: { ...a.synthese, accroche: v } }))} />
            {d.synthese.actions_prioritaires.map((action, i) => (
              <Champ key={i} label={`Action prioritaire ${i + 1}`} valeur={action}
                onChange={(v) => changer((a) => ({ ...a, synthese: { ...a.synthese, actions_prioritaires: a.synthese.actions_prioritaires.map((x, j) => (j === i ? v : x)) } }))} />
            ))}
          </div>

          <Bloc titre={`Points de friction (${d.points_friction.length})`} ouvert>
            {d.points_friction.map((p, i) => (
              <Fiche key={p.id ?? i} nom={p.titre} onRetirer={() => retirer('points_friction', i)}>
                <Champ label="Titre" valeur={p.titre} onChange={(v) => maj('points_friction', i, { titre: v })} />
                <Champ label="Description" valeur={p.description} lignes={4} onChange={(v) => maj('points_friction', i, { description: v })} />
                <Preuve preuve={preuveDansEntretien(p.description, entretien)} />
                <div className="grid gap-2 md:grid-cols-2">
                  <Nombre label="Heures perdues / semaine" valeur={p.impact_heures_semaine} onChange={(v) => maj('points_friction', i, { impact_heures_semaine: v })} />
                  <Choix label="Urgence" valeur={p.urgence} options={NIVEAUX} onChange={(v) => maj('points_friction', i, { urgence: v })} />
                </div>
              </Fiche>
            ))}
          </Bloc>

          <Bloc titre={`Solutions recommandées (${d.recommandations.length})`} ouvert>
            {d.recommandations.map((r, i) => (
              <Fiche key={r.id ?? i} nom={r.nom_outil} attention={prixPartage(r)} onRetirer={() => retirer('recommandations', i)}>
                <div className="grid gap-2 md:grid-cols-2">
                  <Champ label="Outil" valeur={r.nom_outil} onChange={(v) => maj('recommandations', i, { nom_outil: v })} />
                  <Choix label="Case de la matrice" valeur={r.quadrant} options={QUADRANTS} onChange={(v) => maj('recommandations', i, { quadrant: v })} />
                </div>
                {r.lien_a_verifier && (
                  <p className="rounded-lg border border-amber-600 bg-amber-950/40 p-2 text-xs text-amber-200">
                    ⚠️ Le site proposé par l’IA pour cet outil ne répondait pas : le lien a été retiré du rapport.
                    Vérifiez que l’outil existe bien sous ce nom, puis indiquez son adresse ci-dessous (ou remplacez l’outil).
                  </p>
                )}
                <Champ label="Site de l’outil (https://…)" valeur={r.lien_site}
                  onChange={(v) => maj('recommandations', i, { lien_site: v.trim(), lien_a_verifier: v.trim() ? false : r.lien_a_verifier })} />
                <Champ label="Description de la solution" valeur={r.fonction} lignes={3} onChange={(v) => maj('recommandations', i, { fonction: v })} />
                <Champ label="Bénéfice concret" valeur={r.benefice_concret} lignes={3} onChange={(v) => maj('recommandations', i, { benefice_concret: v })} />
                <div className="grid gap-2 md:grid-cols-2">
                  <Nombre label="Coût mensuel (€)" valeur={r.cout_mensuel_eur} onChange={(v) => maj('recommandations', i, { cout_mensuel_eur: v })} />
                  <Nombre label="Mise en place (€)" valeur={r.cout_mise_en_place_eur} onChange={(v) => maj('recommandations', i, { cout_mise_en_place_eur: v })} />
                  <Nombre label="Heures gagnées / semaine" valeur={r.heures_economisees_semaine} onChange={(v) => maj('recommandations', i, { heures_economisees_semaine: v })} />
                  <Choix label="Complexité" valeur={r.complexite} options={NIVEAUX} onChange={(v) => maj('recommandations', i, { complexite: v })} />
                </div>
                <Champ label="Remarque RGPD (vide = pas affichée)" valeur={r.alerte_rgpd ?? ''} lignes={2}
                  onChange={(v) => maj('recommandations', i, { alerte_rgpd: v || null })} />
              </Fiche>
            ))}
          </Bloc>

          {d.plan_4_jours.length > 0 && (
            <Bloc titre={`Plan d’action sur 4 jours (${d.plan_4_jours.length})`}>
              {d.plan_4_jours.map((etape, i) => (
                <Fiche key={i} nom={`Jour ${etape.jour}`} onRetirer={() => retirer('plan_4_jours', i)}>
                  <Champ label={`Jour ${etape.jour} : action`} valeur={etape.action} lignes={3} onChange={(v) => maj('plan_4_jours', i, { action: v })} />
                  <Champ label="Résultat attendu (🎯)" valeur={etape.critere_succes} lignes={2} onChange={(v) => maj('plan_4_jours', i, { critere_succes: v })} />
                  <div className="grid gap-2 md:grid-cols-3">
                    <Champ label="Outil utilisé" valeur={etape.outil_requis} onChange={(v) => maj('plan_4_jours', i, { outil_requis: v })} />
                    <Nombre label="Durée (minutes)" valeur={etape.temps_estime_minutes} onChange={(v) => maj('plan_4_jours', i, { temps_estime_minutes: v })} />
                    <Champ label="Qui s’en occupe" valeur={etape.responsable} onChange={(v) => maj('plan_4_jours', i, { responsable: v })} />
                  </div>
                </Fiche>
              ))}
            </Bloc>
          )}

          {d.opportunites.length > 0 && (
            <Bloc titre={`Pour aller plus loin (${d.opportunites.length})`}>
              {d.opportunites.map((o, i) => (
                <Fiche key={i} nom={o.titre} onRetirer={() => retirer('opportunites', i)}>
                  <Champ label="Titre" valeur={o.titre} onChange={(v) => maj('opportunites', i, { titre: v })} />
                  <Champ label="Description" valeur={o.description} lignes={4} onChange={(v) => maj('opportunites', i, { description: v })} />
                  <Champ label="Délai" valeur={o.delai_mise_en_oeuvre} onChange={(v) => maj('opportunites', i, { delai_mise_en_oeuvre: v })} />
                  <ChampListe label="Prérequis (un par ligne)" valeur={o.prerequis} onChange={(v) => maj('opportunites', i, { prerequis: v })} />
                </Fiche>
              ))}
            </Bloc>
          )}

          {d.alertes_rgpd.length > 0 && (
            <Bloc titre={`Points de vigilance RGPD (${d.alertes_rgpd.length})`}>
              {d.alertes_rgpd.map((r, i) => (
                <Fiche key={i} nom={r.nom_outil} onRetirer={() => retirer('alertes_rgpd', i)}>
                  <Champ label="Outil" valeur={r.nom_outil} onChange={(v) => maj('alertes_rgpd', i, { nom_outil: v })} />
                  <Champ label="Vigilance" valeur={r.vigilance_requise} lignes={3} onChange={(v) => maj('alertes_rgpd', i, { vigilance_requise: v })} />
                  <ChampListe label="Mesures conseillées (une par ligne)" valeur={r.mesures_recommandees} onChange={(v) => maj('alertes_rgpd', i, { mesures_recommandees: v })} />
                </Fiche>
              ))}
            </Bloc>
          )}

          {d.template === 'premium' && d.benchmark_secteur && (
            <Bloc titre="Premium : comparaison avec le secteur">
              <Champ label="Résumé" valeur={d.benchmark_secteur.resume} lignes={3} onChange={(v) => majBenchmark({ resume: v })} />
              {d.benchmark_secteur.indicateurs.map((x, i) => (
                <Fiche key={i} nom={x.indicateur} onRetirer={() => majBenchmark({ indicateurs: d.benchmark_secteur!.indicateurs.filter((_, j) => j !== i) })}>
                  <Champ label="Indicateur" valeur={x.indicateur} onChange={(v) => majIndicateur(i, { indicateur: v })} />
                  <div className="grid gap-2 md:grid-cols-2">
                    <Champ label="L’entreprise" valeur={x.entreprise} onChange={(v) => majIndicateur(i, { entreprise: v })} />
                    <Champ label="Repère du secteur" valeur={x.reference_secteur} onChange={(v) => majIndicateur(i, { reference_secteur: v })} />
                  </div>
                  <Choix label="Position" valeur={x.positionnement} options={POSITIONS} onChange={(v) => majIndicateur(i, { positionnement: v })} />
                  <Champ label="Commentaire" valeur={x.commentaire} lignes={2} onChange={(v) => majIndicateur(i, { commentaire: v })} />
                </Fiche>
              ))}
              <ChampListe label="Bonnes pratiques du secteur (une par ligne)" valeur={d.benchmark_secteur.bonnes_pratiques} onChange={(v) => majBenchmark({ bonnes_pratiques: v })} />
            </Bloc>
          )}

          {d.template === 'premium' && (d.suivi_3_mois?.length ?? 0) > 0 && (
            <Bloc titre="Premium : suivi sur 3 mois">
              {d.suivi_3_mois!.map((m, i) => (
                <Fiche key={i} nom={`Mois ${m.mois}`} onRetirer={() => retirer('suivi_3_mois', i)}>
                  <Champ label={`Mois ${m.mois} : objectif`} valeur={m.objectif} lignes={2} onChange={(v) => maj('suivi_3_mois', i, { objectif: v })} />
                  <ChampListe label="Actions (une par ligne)" valeur={m.actions} onChange={(v) => maj('suivi_3_mois', i, { actions: v })} />
                  {m.indicateurs.map((x, k) => (
                    <div key={k} className="grid gap-2 md:grid-cols-2">
                      <Champ label="Indicateur (vide = pas affiché)" valeur={x.nom} onChange={(v) => maj('suivi_3_mois', i, { indicateurs: m.indicateurs.map((y, j) => (j === k ? { ...y, nom: v } : y)) })} />
                      <Champ label="Cible" valeur={x.cible} onChange={(v) => maj('suivi_3_mois', i, { indicateurs: m.indicateurs.map((y, j) => (j === k ? { ...y, cible: v } : y)) })} />
                    </div>
                  ))}
                  <Champ label="Point de suivi" valeur={m.point_de_suivi} lignes={2} onChange={(v) => maj('suivi_3_mois', i, { point_de_suivi: v })} />
                </Fiche>
              ))}
            </Bloc>
          )}
        </section>

        {/* Aperçu : exactement ce que verra le client */}
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">Aperçu client</h2>
        <RapportDiagnostic d={d} mode="consultant" />
      </div>
    </div>
  );
}