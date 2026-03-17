import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/index.tsx';

export function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-8 animate-slide-up">
      {/* Hero */}
      <section className="card-capgemini p-6 sm:p-8 flex flex-col gap-5">
        <div className="flex items-start justify-between">
          <span className="badge bg-capgemini-blue text-chalk">Beta</span>
          <span className="text-4xl">🌿</span>
        </div>
        <div>
          <h1 className="font-display font-bold text-4xl sm:text-5xl leading-tight">
            Know your site's
            <br />
            <span className="bg-capgemini-blue text-chalk px-1">carbon cost.</span>
          </h1>
          <p className="font-body text-ink/70 mt-3 text-base sm:text-lg leading-relaxed">
            Enter a physical site's materials, energy use, and headcount.
            Get an instant CO₂ footprint estimate — broken down by construction
            and operations.
          </p>
        </div>
        <Button
          variant="capgemini"
          className="w-full sm:w-auto text-base py-4"
          onClick={() => navigate('/sites/new')}
        >
          Calculate a site →
        </Button>
      </section>

      {/* How it works */}
      <section className="flex flex-col gap-3">
        <h2 className="font-display font-bold text-xl">How it works</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { step: '01', title: 'Describe your site', body: 'Enter area, materials, energy usage, parking, and headcount.' },
            { step: '02', title: 'We calculate', body: 'Emission factors are applied to each input. The breakdown is transparent.' },
            { step: '03', title: 'Track over time', body: 'Every calculation is saved. Compare as your site evolves.' },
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
        <h2 className="font-display font-bold text-lg">What we measure</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: '🧱', label: 'Construction materials', desc: 'Concrete, steel, wood, glass & more' },
            { icon: '⚡', label: 'Energy consumption', desc: 'Annual kWh/MWh usage' },
            { icon: '🚗', label: 'Parking', desc: 'Surface area & lighting impact' },
            { icon: '👥', label: 'Employee footprint', desc: 'CO₂ per employee ratio' },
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
          + New site
        </Button>
        <Button variant="secondary" className="flex-1" onClick={() => navigate('/sites')}>
          View all sites
        </Button>
      </div>
    </div>
  );
}
