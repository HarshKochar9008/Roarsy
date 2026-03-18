import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, MapPin, ArrowRight, Eye, EyeOff } from 'lucide-react';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs: Record<string, string[]> = {};
    if (form.name.length < 20) errs.name = ['Name must be at least 20 characters'];
    if (form.name.length > 60) errs.name = ['Name must be at most 60 characters'];
    if (form.address.length > 400) errs.address = ['Address must be at most 400 characters'];
    if (form.password.length < 8 || form.password.length > 16)
      errs.password = ['Password must be 8-16 characters'];
    else {
      if (!/[A-Z]/.test(form.password)) errs.password = ['Must include an uppercase letter'];
      if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(form.password))
        errs.password = [...(errs.password ?? []), 'Must include a special character'];
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = ['Invalid email'];
    return errs;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await signup(form);
      navigate('/stores');
    } catch (err: any) {
      if (err.response?.data?.errors) setErrors(err.response.data.errors);
      else setError(err.response?.data?.error ?? 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4 py-8">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center mb-8">
          <img src="/logo.png" alt="Roarsy" className="h-26 bg-transparent" />
        </div>

        <div className="bg-surface-card border border-border-subtle rounded-2xl p-8">
          <h2 className="text-xl font-bold text-text-primary mb-1 text-center">Create Account</h2>
          <p className="text-text-muted text-sm text-center mb-6">Join Roarsy and start rating stores</p>

          {error && (
            <div className="bg-negative/10 text-negative px-4 py-2.5 rounded-xl mb-5 text-sm border border-negative/20">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field icon={<User size={16} />} label="Name (20-60 chars)" value={form.name} onChange={set('name')} errors={errors.name} />
            <Field icon={<Mail size={16} />} label="Email" type="email" value={form.email} onChange={set('email')} errors={errors.email} />
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Address (max 400 chars)</label>
              <div className="relative">
                <MapPin size={16} className="absolute left-3.5 top-3 text-text-muted" />
                <textarea
                  value={form.address}
                  onChange={set('address')}
                  rows={2}
                  className="w-full bg-surface-input border border-border-subtle rounded-xl pl-10 pr-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition resize-none"
                />
              </div>
              {errors.address?.map((e, i) => <p key={i} className="text-negative text-xs mt-1">{e}</p>)}
            </div>
            <Field icon={<Lock size={16} />} label="Password (8-16 chars, 1 uppercase, 1 special)" type="password" value={form.password} onChange={set('password')} errors={errors.password} />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent text-surface py-3 rounded-xl font-semibold hover:bg-accent-hover transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-surface border-t-transparent rounded-full animate-spin" />
              ) : (
                <>Sign Up <ArrowRight size={16} /></>
              )}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-text-muted">
          Already have an account?{' '}
          <Link to="/login" className="text-accent hover:text-accent-hover font-medium transition">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

function Field({ icon, label, type = 'text', value, onChange, errors }: {
  icon: React.ReactNode; label: string; type?: string; value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; errors?: string[];
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';

  return (
    <div>
      <label className="block text-sm font-medium text-text-secondary mb-1.5">{label}</label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted">{icon}</span>
        <input
          type={isPassword && showPassword ? 'text' : type}
          value={value}
          onChange={onChange}
          className={`w-full bg-surface-input border border-border-subtle rounded-xl pl-10 ${isPassword ? 'pr-10' : 'pr-4'} py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {errors?.map((e, i) => <p key={i} className="text-negative text-xs mt-1">{e}</p>)}
    </div>
  );
}
