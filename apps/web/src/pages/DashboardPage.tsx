import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useDashboard } from '../hooks/useDashboard';
import { Spinner, ErrorMessage, Button, EmptyState } from '../components/ui/index';
import { EmissionsDonutChart } from '../components/charts/EmissionsDonutChart';
import { SitesBarChart } from '../components/charts/SitesBarChart';
import { formatCo2, formatDate } from '../lib/format';

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { summary, isLoading, error } = useDashboard();

  if (isLoading) return <Spinner label="Chargement du tableau de bord…" />;
  if (error) return <ErrorMessage message={error} />;
  if (!summary) return null;

  const { kpi, topSites, recentSites } = summary;
  const hasSites = kpi.totalSites > 0;

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-3xl">Tableau de bord</h1>
          <p className="font-body text-sm text-ink/50 mt-0.5">
            Bonjour, {user?.name ?? 'vous'}
          </p>
        </div>
        <Button variant="capgemini-vibrant" onClick={() => navigate('/sites/new')}>
          + Nouveau
        </Button>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card-capgemini p-4 col-span-2">
          <p className="font-body text-xs uppercase tracking-widest text-ink/60">
            CO₂ total (tous les sites)
          </p>
          <p className="font-display font-bold text-4xl leading-none mt-1">
            {hasSites ? formatCo2(kpi.totalCo2Kg) : '—'}
          </p>
          <p className="font-body text-xs text-ink/50 mt-1">kg CO₂e</p>
        </div>

        <KpiCard
          label="Construction"
          value={hasSites ? formatCo2(kpi.constructionCo2Kg) : '—'}
          unit="kg CO₂e"
          accent="border-l-capgemini-blue"
        />
        <KpiCard
          label="Exploitation"
          value={hasSites ? formatCo2(kpi.operationCo2Kg) : '—'}
          unit="kg CO₂e"
          accent="border-l-capgemini-light"
        />
        <KpiCard
          label="Sites"
          value={kpi.totalSites.toString()}
          unit="total"
          accent="border-l-capgemini-vibrant"
        />
        <KpiCard
          label="Moy. CO₂ / m²"
          value={kpi.avgCo2PerSqm !== null ? formatCo2(kpi.avgCo2PerSqm) : '—'}
          unit="kg/m²"
          accent="border-l-capgemini-blue"
        />
      </div>

      {/* Charts */}
      {hasSites ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="card p-4">
            <p className="font-display font-bold text-sm mb-3">Construction vs Exploitation</p>
            <EmissionsDonutChart
              constructionCo2Kg={kpi.constructionCo2Kg}
              operationCo2Kg={kpi.operationCo2Kg}
            />
          </div>
          <div className="card p-4">
            <p className="font-display font-bold text-sm mb-3">Sites les plus émetteurs</p>
            <SitesBarChart sites={topSites} />
          </div>
        </div>
      ) : (
        <EmptyState
          title="Aucun site"
          description="Créez votre premier site pour afficher les graphiques et KPIs."
          action={
            <Button variant="capgemini-vibrant" onClick={() => navigate('/sites/new')}>
              Créer un site
            </Button>
          }
        />
      )}

      {/* Recent sites */}
      {recentSites.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base">Sites récents</h2>
            <button
              onClick={() => navigate('/sites')}
              className="text-xs font-display font-bold text-ink/50 hover:text-ink transition-colors"
            >
              Voir tout →
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {recentSites.map((site) => (
              <button
                key={site.id}
                onClick={() => navigate(`/sites/${site.id}`)}
                className="card p-3.5 text-left w-full hover:shadow-brutal-lg hover:-translate-x-0.5 hover:-translate-y-0.5 active:shadow-brutal-sm active:translate-x-0.5 active:translate-y-0.5 transition-all"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display font-bold text-sm truncate">{site.name}</p>
                    <p className="font-body text-xs text-ink/50">
                      {site.areaSqm.toLocaleString()} m² · {formatDate(site.createdAt)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    {site.latestTotalCo2Kg !== null ? (
                      <p className="font-display font-bold text-sm">
                        {formatCo2(site.latestTotalCo2Kg)}
                        <span className="text-xs font-body font-normal text-ink/40 ml-1">kg</span>
                      </p>
                    ) : (
                      <p className="font-body text-xs text-ink/40">Aucune donnée</p>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({
  label,
  value,
  unit,
  accent,
}: {
  label: string;
  value: string;
  unit: string;
  accent: string;
}) {
  return (
    <div className={`metric-card border-l-4 ${accent}`}>
      <p className="metric-label">{label}</p>
      <p className="metric-value">
        {value}
        <span className="text-xs font-body font-normal text-ink/40 ml-1">{unit}</span>
      </p>
    </div>
  );
}
