import type { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes, SelectHTMLAttributes } from 'react';

// ─── Button ───────────────────────────────────────────────────────────────────

type ButtonVariant = 'primary' | 'secondary' | 'lime' | 'coral' | 'capgemini' | 'capgemini-vibrant';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
  children: ReactNode;
}

const variantClass: Record<ButtonVariant, string> = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  lime: 'btn-lime',
  coral: 'btn-coral',
  capgemini: 'btn-capgemini',
  'capgemini-vibrant': 'btn-capgemini-vibrant',
};

export function Button({
  variant = 'primary',
  isLoading = false,
  children,
  disabled,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled ?? isLoading}
      className={`${variantClass[variant]} ${className} disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-x-0 disabled:translate-y-0`}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          Chargement…
        </span>
      ) : (
        children
      )}
    </button>
  );
}

// ─── Input ────────────────────────────────────────────────────────────────────

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | undefined;
  hint?: string | undefined;
}

export function Input({ label, error, hint, id, ...props }: InputProps) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="label">
        {label}
        {props.required && <span className="text-coral ml-1">*</span>}
      </label>
      {hint && <p className="text-xs text-ink/50 font-body -mt-1">{hint}</p>}
      <input
        id={inputId}
        className={`input ${error ? 'border-coral ring-2 ring-coral' : ''}`}
        {...props}
      />
      {error && <p className="text-xs text-coral font-body font-bold">{error}</p>}
    </div>
  );
}

// ─── Select ───────────────────────────────────────────────────────────────────

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  error?: string | undefined;
}

export function Select({ label, options, error, id, ...props }: SelectProps) {
  const selectId = id ?? label.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={selectId} className="label">
        {label}
        {props.required && <span className="text-coral ml-1">*</span>}
      </label>
      <select
        id={selectId}
        className={`input appearance-none cursor-pointer ${error ? 'border-coral' : ''}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-coral font-body font-bold">{error}</p>}
    </div>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────

interface CardProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'lime' | 'capgemini' | 'capgemini-vibrant';
}

export function Card({ children, className = '', variant = 'default' }: CardProps) {
  const base =
    variant === 'lime' ? 'card-lime' :
    variant === 'capgemini' ? 'card-capgemini' :
    variant === 'capgemini-vibrant' ? 'card-capgemini-vibrant' :
    'card';
  return <div className={`${base} p-5 ${className}`}>{children}</div>;
}

// ─── Badge ────────────────────────────────────────────────────────────────────

type BadgeColor = 'lime' | 'coral' | 'sky' | 'violet' | 'ink' | 'capgemini' | 'capgemini-vibrant' | 'capgemini-light';

interface BadgeProps {
  children: ReactNode;
  color?: BadgeColor;
}

const badgeColorClass: Record<BadgeColor, string> = {
  lime: 'bg-lime text-ink',
  coral: 'bg-coral text-chalk',
  sky: 'bg-sky text-ink',
  violet: 'bg-violet text-chalk',
  ink: 'bg-ink text-chalk',
  capgemini: 'bg-capgemini-blue text-chalk',
  'capgemini-vibrant': 'bg-capgemini-vibrant text-chalk',
  'capgemini-light': 'bg-capgemini-light text-ink',
};

export function Badge({ children, color = 'ink' }: BadgeProps) {
  return (
    <span className={`badge ${badgeColorClass[color]}`}>{children}</span>
  );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────

export function Spinner({ label = 'Chargement…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-ink/50">
      <div className="w-8 h-8 border-3 border-ink border-t-transparent rounded-full animate-spin" />
      <p className="font-display text-sm font-bold">{label}</p>
    </div>
  );
}

// ─── ErrorMessage ─────────────────────────────────────────────────────────────

export function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="card border-coral bg-coral/10 p-4">
      <p className="font-display font-bold text-coral text-sm">⚠ {message}</p>
    </div>
  );
}

// ─── EmptyState ───────────────────────────────────────────────────────────────

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="card p-10 flex flex-col items-center text-center gap-4">
      <div className="w-16 h-16 bg-capgemini-vibrant border-2 border-ink flex items-center justify-center text-3xl shadow-brutal-vibrant">
        🌿
      </div>
      <div>
        <h3 className="font-display font-bold text-lg">{title}</h3>
        <p className="text-sm text-ink/60 font-body mt-1">{description}</p>
      </div>
      {action}
    </div>
  );
}

// ─── MetricCard ───────────────────────────────────────────────────────────────

interface MetricCardProps {
  label: string;
  value: string;
  unit?: string;
  accent?: 'lime' | 'coral' | 'sky' | 'default' | 'capgemini' | 'capgemini-vibrant' | 'capgemini-light';
}

const accentClass: Record<NonNullable<MetricCardProps['accent']>, string> = {
  lime: 'border-l-4 border-l-lime',
  coral: 'border-l-4 border-l-coral',
  sky: 'border-l-4 border-l-sky',
  capgemini: 'border-l-4 border-l-capgemini-blue',
  'capgemini-vibrant': 'border-l-4 border-l-capgemini-vibrant',
  'capgemini-light': 'border-l-4 border-l-capgemini-light',
  default: '',
};

export function MetricCard({ label, value, unit, accent = 'default' }: MetricCardProps) {
  return (
    <div className={`metric-card ${accentClass[accent]}`}>
      <p className="metric-label">{label}</p>
      <p className="metric-value">
        {value}
        {unit && <span className="text-base font-body font-normal text-ink/50 ml-1">{unit}</span>}
      </p>
    </div>
  );
}
