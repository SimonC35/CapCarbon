import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { apiClient, ApiError } from '../lib/api-client';
import { Input, Button } from '../components/ui/index';

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('demo@carbonsite.app');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await apiClient.auth.login({ email, password });
      login(result.token, result.user);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Échec de la connexion. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-chalk flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm flex flex-col gap-6">
        {/* Logo */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-capgemini-vibrant border-3 border-ink shadow-brutal-vibrant mb-4">
            <span className="text-3xl">🌿</span>
          </div>
          <h1 className="font-display font-bold text-3xl">CarbonSite</h1>
          <p className="font-body text-sm text-ink/50 mt-1">
            Estimateur d'empreinte carbone
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="card p-6 flex flex-col gap-4"
        >
          <h2 className="font-display font-bold text-xl">Connexion</h2>

          {error && (
            <div className="bg-coral/10 border-2 border-coral p-3">
              <p className="font-display font-bold text-coral text-sm">⚠ {error}</p>
            </div>
          )}

          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />

          <Input
            label="Mot de passe"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />

          <Button type="submit" variant="capgemini-vibrant" isLoading={isLoading} className="w-full mt-1">
            Se connecter →
          </Button>
        </form>

        {/* Demo hint */}
        <div className="card p-4 bg-capgemini-sky border-capgemini-vibrant">
          <p className="font-display font-bold text-xs uppercase tracking-wide text-ink/60 mb-1">
            Identifiants démo
          </p>
          <p className="font-mono text-xs">demo@carbonsite.app</p>
          <p className="font-mono text-xs">Demo1234!</p>
        </div>
      </div>
    </div>
  );
}
