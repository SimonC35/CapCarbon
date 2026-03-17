import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/index.tsx';

export function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-8 animate-slide-up">
      {/* Hero */}
      <section className="card-capgemini p-6 sm:p-8 flex flex-col gap-5">
        <div className="flex items-start justify-between">
          <span className="badge bg-capgemini-blue text-chalk">Bêta</span>
          <span className="text-4xl">🌿</span>
        </div>
        <div>
          <h1 className="font-display font-bold text-4xl sm:text-5xl leading-tight">
            Connaissez le
            <br />
            <span className="bg-capgemini-blue text-chalk px-1">coût carbone de votre site.</span>
          </h1>
          <p className="font-body text-ink/70 mt-3 text-base sm:text-lg leading-relaxed">
            Renseignez les matériaux, la consommation énergétique et les effectifs d'un site physique.
            Obtenez une estimation instantanée de l'empreinte CO₂ — décomposée entre construction
            et exploitation.
          </p>
        </div>
        <Button
          variant="capgemini"
          className="w-full sm:w-auto text-base py-4"
          onClick={() => navigate('/sites/new')}
        >
          Calculer un site →
        </Button>
      </section>

      {/* How it works */}
      <section className="flex flex-col gap-3">
        <h2 className="font-display font-bold text-xl">Comment ça marche</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { step: '01', title: 'Décrivez votre site', body: 'Renseignez la surface, les matériaux, la consommation énergétique, le parking et les effectifs.' },
            { step: '02', title: 'On calcule', body: 'Les facteurs d\'émission sont appliqués à chaque donnée. La décomposition est transparente.' },
            { step: '03', title: 'Suivi dans le temps', body: 'Chaque calcul est enregistré. Comparez l\'évolution de votre site.' },
          ].map(({ step, title, body }) => (
            <div key={step} className="card p-4 flex flex-col gap-2">
              <span className="font-mono font-bold text-sm text-chalk bg-capgemini-blue px-2 py-0.5 w-fit">{step}</span>
              <h3 className="font-display font-bold text-base">{title}</h3>
              <p className="font-body text-sm text-ink/60 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What we measure */}
      <section className="card p-5 flex flex-col gap-4">
        <h2 className="font-display font-bold text-lg">Ce que l'on mesure</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: '🧱', label: 'Matériaux de construction', desc: 'Béton, acier, bois, verre & plus' },
            { icon: '⚡', label: 'Consommation d\'énergie', desc: 'Usage annuel kWh/MWh' },
            { icon: '🚗', label: 'Parking', desc: 'Impact surface & éclairage' },
            { icon: '👥', label: 'Empreinte employés', desc: 'Ratio CO₂ par employé' },
          ].map(({ icon, label, desc }) => (
            <div key={label} className="flex flex-col gap-1">
              <span className="text-xl">{icon}</span>
              <p className="font-display font-bold text-sm">{label}</p>
              <p className="font-body text-xs text-ink/50">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA footer */}
      <div className="flex gap-3">
        <Button variant="capgemini-vibrant" className="flex-1" onClick={() => navigate('/sites/new')}>
          + Nouveau site
        </Button>
        <Button variant="secondary" className="flex-1" onClick={() => navigate('/sites')}>
          Voir tous les sites
        </Button>
      </div>
    </div>
  );
}
