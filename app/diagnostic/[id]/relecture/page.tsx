

"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import { besoinTelephoneDetecte, PARTENAIRE } from '../../../lib/partenaire';
import { recalculer } from '../../../lib/calcul-financier';
import RapportDiagnostic from '../../../components/RapportDiagnostic';
import type { DiagnosticIA, Recommandation } from '../../../lib/diagnostic-schema';
const QUADRANTS: { valeur: Recommandation['quadrant']; libelle: string }[] = [
  { valeur: 'quick_win', libelle: '⚡ Quick win (effort faible, impact élevé)' },
  { valeur: 'projet_strategique', libelle: '🎯 Projet stratégique (effort élevé, impact élevé)' },
  { valeur: 'optimisation_simple', libelle: '🔧 Optimisation simple (effort faible, impact modéré)' },
  { valeur: 'a_eviter', libelle: '⛔ À éviter (effort élevé, impact faible)' },
];

type Diagnostic = {
  id: string;
  user_id: string;
  entreprise: string;
  secteur: string;
  effectif: number | null;
  statut: string;
  updated_at: string;
  diagnostic_json: DiagnosticIA | null;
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
      const { error } = await supabase
        .from('diagnostics')
        .update({ diagnostic_json: d })
        .eq('id', id);
      if (error) setEtat('erreur');
      else setEtat('sauvegarde');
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

  const changer = useCallback((transformation: (actuel: DiagnosticIA) => DiagnosticIA) => {
    setD((actuel) => (actuel ? recalculer(transformation(actuel)) : actuel));
    setModifie(true);
    setEtat('aucun');
  }, []);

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

          <details open>
            <summary className="cursor-pointer font-semibold text-gray-200">Points de friction ({d.points_friction.length})</summary>
            <div className="mt-3 space-y-4">
              {d.points_friction.map((p, i) => (
                <div key={p.id ?? i} className="rounded-lg border border-gray-700 p-3 space-y-2">
                  <Champ label="Titre" valeur={p.titre}
                    onChange={(v) => changer((a) => ({ ...a, points_friction: a.points_friction.map((x, j) => (j === i ? { ...x, titre: v } : x)) }))} />
                  <Champ label="Description" valeur={p.description} lignes={2}
                    onChange={(v) => changer((a) => ({ ...a, points_friction: a.points_friction.map((x, j) => (j === i ? { ...x, description: v } : x)) }))} />
                  <Nombre label="Heures perdues / semaine" valeur={p.impact_heures_semaine}
                    onChange={(v) => changer((a) => ({ ...a, points_friction: a.points_friction.map((x, j) => (j === i ? { ...x, impact_heures_semaine: v } : x)) }))} />
                </div>
              ))}
            </div>
          </details>

          <details open>
            <summary className="cursor-pointer font-semibold text-gray-200">Solutions recommandées ({d.recommandations.length})</summary>
            <div className="mt-3 space-y-4">
              {d.recommandations.map((r, i) => {
                const maj = (patch: Partial<Recommandation>) =>
                  changer((a) => ({ ...a, recommandations: a.recommandations.map((x, j) => (j === i ? { ...x, ...patch } : x)) }));
                return (
                  <div key={r.id ?? i} className="rounded-lg border border-gray-700 p-3 space-y-2">
                    <div className="grid gap-2 md:grid-cols-2">
                      <Champ label="Outil" valeur={r.nom_outil} onChange={(v) => maj({ nom_outil: v })} />
                      <label className="block text-xs text-gray-400">Case de la matrice
                        <select value={r.quadrant} onChange={(e) => maj({ quadrant: e.target.value as Recommandation['quadrant'] })}
                          className="mt-1 w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white">
                          {QUADRANTS.map((q) => <option key={q.valeur} value={q.valeur}>{q.libelle}</option>)}
                        </select>
                      </label>
                    </div>
                    {r.lien_a_verifier && (
                      <p className="rounded-lg border border-amber-600 bg-amber-950/40 p-2 text-xs text-amber-200">
                        ⚠️ Le site proposé par l’IA pour cet outil ne répondait pas : le lien a été retiré du rapport.
                        Vérifiez que l’outil existe bien sous ce nom, puis indiquez son adresse ci-dessous (ou remplacez l’outil).
                      </p>
                    )}
                    <Champ label="Site de l’outil (https://…)" valeur={r.lien_site}
                      onChange={(v) => maj({ lien_site: v.trim(), lien_a_verifier: v.trim() ? false : r.lien_a_verifier })} />
                    <Champ label="Bénéfice concret" valeur={r.benefice_concret} lignes={2} onChange={(v) => maj({ benefice_concret: v })} />
                    <div className="grid gap-2 md:grid-cols-3">
                      <Nombre label="Coût mensuel (€)" valeur={r.cout_mensuel_eur} onChange={(v) => maj({ cout_mensuel_eur: v })} />
                      <Nombre label="Mise en place (€)" valeur={r.cout_mise_en_place_eur} onChange={(v) => maj({ cout_mise_en_place_eur: v })} />
                      <Nombre label="Heures gagnées / semaine" valeur={r.heures_economisees_semaine} onChange={(v) => maj({ heures_economisees_semaine: v })} />
                    </div>
                  </div>
                );
              })}
            </div>
          </details>

          {d.plan_4_jours.length > 0 && (
            <details>
              <summary className="cursor-pointer font-semibold text-gray-200">Plan d’action sur 4 jours</summary>
              <div className="mt-3 space-y-2">
                {d.plan_4_jours.map((etape, i) => (
                  <Champ key={i} label={`Jour ${etape.jour}`} valeur={etape.action} lignes={2}
                    onChange={(v) => changer((a) => ({ ...a, plan_4_jours: a.plan_4_jours.map((x, j) => (j === i ? { ...x, action: v } : x)) }))} />
                ))}
              </div>
            </details>
          )}
        </section>

        {/* Aperçu : exactement ce que verra le client */}
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">Aperçu client</h2>
        <RapportDiagnostic d={d} mode="consultant" />
      </div>
    </div>
  );
}