'use client';
import { COMMANDES_OUVERTES, JOURS_CORRECTIONS, TARIF_HORAIRE } from '../lib/entreprise'
import { PARTENAIRE } from '../lib/partenaire'

// Règle de cette page : aucune fausse rareté, aucun prix barré jamais pratiqué, aucun « le plus choisi » sans clients.

export default function AccompagnementPage() {
  return (
    <main className="min-h-screen bg-ocean text-text-primary p-4 md:p-8">
      {/* CONTENEUR CENTRAL */}
      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* EN-TÊTE IMPACTANT */}
        <header className="text-center space-y-4 pt-8">
          <h1 className="text-3xl md:text-5xl font-black tracking-tight">
            Trouvez où votre entreprise perd du temps.<br/>
            <span className="bg-gradient-to-r from-electric to-emerald bg-clip-text text-transparent italic">Puis corrigez-le, à votre rythme.</span>
          </h1>
          
          <p className="text-lg text-text-secondary max-w-3xl mx-auto">
            Un entretien, un diagnostic chiffré sous 48 h ouvrées, puis un accompagnement si vous en voulez un. Un seul interlocuteur : le fondateur de Vizion Scan.
          </p>
          {!COMMANDES_OUVERTES && (
            <p className="mx-auto max-w-2xl rounded-lg border border-electric/40 bg-electric/10 px-4 py-3 text-sm text-text-secondary">
              Les commandes ne sont pas encore ouvertes : aucun paiement n’est demandé. Vous pouvez déjà nous écrire pour parler de votre entreprise.
            </p>
          )}
        </header>

        {/* --- NOUVELLE SECTION : DIAGNOSTIC DIRECT POUR PME --- */}
        <section className="mt-16 rounded-2xl border border-coral/50 bg-ocean-light p-8 shadow-card-dark relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-coral/10 blur-full -z-10"></div>
          
          <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
            ⚡ Commencez par l’Audit Flash
          </h3>
          
          <p className="text-text-secondary mb-6 max-w-2xl">
            Recevez votre diagnostic sous 48 h ouvrées après notre entretien. L’analyse est préparée avec l’IA, puis relue personnellement par le fondateur.
          </p>
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Carte Petit Budget */}
            <div className="rounded-xl border border-ocean-lighter bg-ocean/50 p-6 hover:border-electric transition-colors">
              <div className="flex justify-between items-baseline mb-4">
                <h4 className="font-bold text-lg text-white">Pack Essentiel</h4>
                <span className="text-2xl font-black text-electric">149 €</span>
              </div>
              <ul className="space-y-2 text-sm text-gray-400 mb-6">
                <li>✓ Analyse IA approfondie</li>
                <li>✓ Relecture par le fondateur</li>
                <li>✓ Rapport PDF personnalisé</li>
                <li>✓ Livraison sous 48 h ouvrées après notre entretien</li>
              </ul>
            <a 
  href="/contact"
  className="w-full block text-center py-3 rounded-lg bg-transparent border-2 border-electric text-electric font-bold hover:bg-electric/10 transition-all active:scale-[0.98]"
>
  Demander un Audit Flash →
</a>
            </div>

            {/* Carte Premium */}
            <div className="rounded-xl border border-coral/50 bg-gradient-to-br from-ocean-light to-ocean p-6 shadow-glow-coral">
              <div className="flex justify-between items-baseline mb-4">
                <h4 className="font-bold text-lg text-white">Pack Stratégique+</h4>
                <span className="text-2xl font-black text-white">299 €</span>
              </div>
              <ul className="space-y-2 text-sm text-gray-300 mb-6">
                <li>✓ Tout le Pack Essentiel inclus</li>
                <li>✓ Repères de votre secteur (indicatifs)</li>
                <li>✓ Plan d'action priorisé sur 90 jours</li>
                <li>✓ Appel de restitution 30 min avec le fondateur</li>
              </ul>
          <a 
  href="/contact"
  className="w-full block text-center py-3 rounded-lg bg-coral hover:bg-coral-hover text-white font-bold shadow-md transition-all active:scale-[0.98]"
>
  Demander le Pack Stratégique+ →
</a>
                   
            </div>
          </div>
          
          <p className="mt-4 text-xs text-center text-muted italic">
            Chaque audit est relu personnellement par le fondateur avant de vous être envoyé.
          </p>
          <p className="mt-6 text-center text-sm text-text-secondary">
            Pas sûr d’être prêt pour la facture électronique ?{' '}
            <a href="/test-facture-electronique" className="font-semibold text-electric underline hover:text-white">Faites d’abord le test gratuit</a>
          </p>
        </section>
        {/* GRILLE DES OFFRES PREMIUM */}
        <h2 className="text-center text-2xl font-bold text-white">Et après l’audit : l’accompagnement</h2>
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* CARTE 1 : COACHING MENSUEL */}
          <article className="relative rounded-2xl border border-emerald/30 bg-ocean-light p-8 shadow-card-dark hover:border-emerald transition-all duration-300 group overflow-hidden">
            <h2 className="text-2xl font-bold mb-2 text-white">Coaching mensuel</h2>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-4xl font-black text-electric">79 €</span>
              <span className="text-sm text-text-muted">HT / mois</span>
            </div>
            
            <ul className="space-y-3 text-sm text-text-secondary mb-8">
              <li className="flex items-center gap-2"><span className="text-emerald">✓</span> Tout le plan Solo inclus</li>
              <li className="flex items-center gap-2"><span className="text-emerald">✓</span> 1 session visio d'1 h/mois</li>
              <li className="flex items-center gap-2"><span className="text-emerald">✓</span> Questions par e-mail entre les sessions</li>
              <li className="flex items-center gap-2"><span className="text-emerald">✓</span> Revue KPI trimestrielle</li>
            </ul>

            <a href="/contact"
               className="block w-full text-center rounded-xl bg-coral hover:bg-coral-hover text-white font-bold py-4 shadow-glow-coral transition-all active:scale-[0.98]">
              Parler du Coaching →
            </a>
            <p className="mt-3 text-xs text-center text-text-muted">Abonnement mensuel de 79 € HT</p>
          </article>

          {/* CARTE 2 : KICKOFF 90 JOURS (PONCTUEL) */}
          <article className="rounded-2xl border border-ocean-lighter bg-ocean-light/50 p-8 shadow-card-dark hover:border-electric/50 transition-all duration-300">
            <h2 className="text-2xl font-bold mb-2 text-white">Kickoff 90 jours</h2>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-4xl font-black text-white">490 €</span>
              <span className="text-sm text-text-muted">unique</span>
            </div>
            
            <ul className="space-y-3 text-sm text-text-secondary mb-8">
              <li className="flex items-center gap-2"><span className="text-electric">→</span> Plan 90 jours personnalisé</li>
              <li className="flex items-center gap-2"><span className="text-electric">→</span> 2 sessions visio d'1 h</li>
              <li className="flex items-center gap-2"><span className="text-electric">→</span> Checklists mise en place outils</li>
              <li className="flex items-center gap-2"><span className="text-electric">→</span> Support email 60 jours</li>
            </ul>

            <a href="/contact"
               className="block w-full text-center rounded-xl border-2 border-electric/50 bg-transparent hover:bg-electric/10 text-electric font-bold py-4 transition-all active:scale-[0.98]">
              Parler du Kickoff
            </a>
             <p className="mt-3 text-xs text-center text-text-muted">Offert si vous passez à la Transformation totale sous 30 jours</p>
          </article>

          {/* CARTE 3 : TRANSFORMATION TOTALE (PREMIUM) */}
          <article className="rounded-2xl border border-ocean-lighter bg-ocean-light/50 p-8 shadow-card-dark hover:border-coral/50 transition-all duration-300">
            <h2 className="text-2xl font-bold mb-2 text-white">Transformation totale</h2>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-4xl font-black text-white">590 €</span>
              <span className="text-sm text-text-muted">unique</span>
            </div>
            
            <ul className="space-y-3 text-sm text-text-secondary mb-8">
              <li className="flex items-center gap-2"><span className="text-coral">★</span> Tout le Kickoff inclus</li>
              <li className="flex items-center gap-2"><span className="text-coral">★</span> 4 sessions visio + WhatsApp 90 j</li>
              <li className="flex items-center gap-2"><span className="text-coral">★</span> Mise en place AVEC vous (écran partagé)</li>
              <li className="flex items-center gap-2"><span className="text-coral">★</span> Suivi KPI J30/J60/J90 + Rapport final</li>
            </ul>

            <a href="/contact"
               className="block w-full text-center rounded-xl bg-coral hover:bg-coral-hover text-white font-bold py-4 shadow-glow-coral transition-all active:scale-[0.98]">
              Parler de la Transformation →
            </a>
             <p className="mt-3 text-xs text-center text-text-muted">Comprend aussi : 1 session d’urgence et 30 jours de WhatsApp en plus</p>
          </article>

        </section>
        {/* CE QUI EST COMPRIS, CE QUI EST EN PLUS */}
        <section className="mt-16 rounded-2xl border border-ocean-lighter bg-ocean-light/50 p-8">
          <h3 className="text-xl font-bold text-white mb-2">Modifications : pas de mauvaise surprise</h3>
          <p className="text-text-secondary mb-6 max-w-2xl">La même règle pour tous nos audits et accompagnements.</p>
          <div className="grid md:grid-cols-3 gap-6 text-sm text-text-secondary">
            <div>
              <h4 className="font-bold text-base text-emerald mb-2">Compris</h4>
              <p>Une série de corrections, demandée en une fois dans les {JOURS_CORRECTIONS} jours après la livraison. Pour le Coaching, les ajustements se font pendant la session du mois. Nos erreurs sont toujours corrigées gratuitement.</p>
            </div>
            <div>
              <h4 className="font-bold text-base text-electric mb-2">En plus</h4>
              <p>Les autres modifications et les ajouts sont facturés {TARIF_HORAIRE} € HT de l’heure, comptés par demi-heure commencée.</p>
            </div>
            <div>
              <h4 className="font-bold text-base text-white mb-2">Votre accord d’abord</h4>
              <p>Vous recevez une estimation écrite du temps et du prix. Sans votre accord écrit, rien n’est commencé et rien n’est facturé.</p>
            </div>
          </div>
          <p className="mt-6 text-xs text-text-muted">Détails dans nos <a href="/cgv#accompagnements" className="underline hover:text-white">conditions générales</a>.</p>
        </section>

        {/* AUTRE OUTIL DU MÊME FONDATEUR : pour ceux dont le problème est le téléphone */}
        <section className="mt-16 rounded-2xl border border-ocean-lighter bg-ocean-light/50 p-8 grid gap-6 md:grid-cols-[1.6fr_1fr] md:items-center">
          <div>
            <h3 className="text-xl font-bold text-white mb-2">Votre problème, c’est surtout le téléphone ?</h3>
            <p className="text-text-secondary">
              Si vous ratez des appels, vous n’avez pas besoin d’attendre un audit. {PARTENAIRE.nom} répond à votre place, note la demande et vous prévient des urgences.
            </p>
            <p className="mt-3 text-xs text-text-muted">{PARTENAIRE.nom} et Vizion Scan ont le même fondateur.</p>
          </div>
          <div className="flex flex-col gap-3">
            <a href={PARTENAIRE.siteAudit} className="block text-center rounded-lg border-2 border-electric px-6 py-3 font-bold text-electric transition-colors hover:bg-electric/10">
              Voir les outils
            </a>
            <a href={PARTENAIRE.demo} target="_blank" rel="noopener noreferrer" className="block text-center rounded-lg border border-ocean-lighter px-6 py-3 font-semibold text-white transition-colors hover:border-electric">
              Parler à l’assistante de démonstration
            </a>
          </div>
        </section>

        {/* QUESTION AVANT DE COMMENCER & APPEL À L'ACTION FINAL */}
        <footer className="mt-16 rounded-2xl border border-emerald/20 bg-emerald/5 p-8 text-center backdrop-blur-md">
          <h3 className="text-xl font-bold text-emerald mb-2">Une question avant de commencer ?</h3>
          <p className="text-text-secondary max-w-2xl mx-auto mb-6">
            Décrivez-nous votre entreprise et ce que vous voulez améliorer. Nous vous dirons franchement si cet accompagnement vous convient, avant toute commande.
          </p>
          
          <div className="inline-flex flex-col sm:flex-row gap-4 justify-center">
             <a href="/dashboard/settings" className="px-6 py-3 rounded-lg bg-ocean-light border border-ocean-lighter text-white font-semibold hover:border-electric transition-colors">
               Gérer mon abonnement logiciel
             </a>
             <a href="/contact" className="px-6 py-3 rounded-lg bg-transparent border border-electric text-electric font-semibold hover:bg-electric/10 transition-colors">
               Poser une question préalable
             </a>
          </div>
        </footer>

      </div>
    </main>
  );
}