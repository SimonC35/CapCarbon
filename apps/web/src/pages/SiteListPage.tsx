import { useNavigate } from 'react-router-dom';
import { useSites } from '../hooks/useSites.ts';
import { Button, Spinner, ErrorMessage, EmptyState, Badge } from '../components/ui/index.tsx';
import { formatCo2 } from '../lib/format.ts';

export function SiteListPage() {
  const navigate = useNavigate();
  const { sites, isLoading, error } = useSites();

  if (isLoading) return <Spinner label="Chargement des sites…" />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="flex flex-col gap-5 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-bold text-3xl">Mes sites</h1>
        <Button variant="capgemini-vibrant" onClick={() => navigate('/sites/new')}>
          + Nouveau
        </Button>
      </div>

      {sites.length === 0 ? (
        <EmptyState
          title="Aucun site"
          description="Créez votre premier site pour estimer son empreinte carbone."
          action={
            <Button variant="capgemini-vibrant" onClick={() => navigate('/sites/new')}>
              Créer un site
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {sites.map((site) => {
            const co2 = site.latestCalculation?.totalCo2Kg;
            return (
              <button
                key={site.id}
                onClick={() => navigate(`/sites/${site.id}`)}
                className="card p-4 text-left w-full hover:shadow-brutal-lg hover:-translate-x-0.5 hover:-translate-y-0.5 active:shadow-brutal-sm active:translate-x-0.5 active:translate-y-0.5 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1 min-w-0">
                    <h2 className="font-display font-bold text-base truncate">{site.name}</h2>
                    <p className="font-body text-xs text-ink/50">
                      {site.areaSqm.toLocaleString()} m² · {site.employeeCount} employés
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {co2 !== undefined ? (
                      <>
                        <span className="font-display font-bold text-base">
                          {formatCo2(co2)}
                        </span>
                        <Badge color="capgemini-vibrant">CO₂e</Badge>
                      </>
                    ) : (
                      <Badge color="ink">Aucune donnée</Badge>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
