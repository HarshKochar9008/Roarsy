import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import {
  Mail,
  Bell,
  BellOff,
  Moon,
  Sun,
  Monitor,
  Lock,
  Save,
  RotateCcw,
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface SettingsState {
  emailNotifications: boolean;
  pushNotifications: boolean;
  theme: 'dark' | 'light' | 'system';
}

const DEFAULT_SETTINGS: SettingsState = {
  emailNotifications: true,
  pushNotifications: true,
  theme: 'dark',
};

const STORAGE_KEY = 'roarsy_settings';

function loadSettings(): SettingsState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
  } catch { /* ignore */ }
  return DEFAULT_SETTINGS;
}

function Toggle({ enabled, onChange, label, description, icon }: {
  enabled: boolean; onChange: (v: boolean) => void;
  label: string; description: string; icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between py-3 gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center text-text-muted shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-text-primary">{label}</p>
          <p className="text-[11px] text-text-muted mt-0.5">{description}</p>
        </div>
      </div>
      <button
        onClick={() => onChange(!enabled)}
        className={`relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0 ${
          enabled ? 'bg-accent' : 'bg-border-subtle'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${
            enabled ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-surface-card border border-border-subtle rounded-2xl">
      <div className="px-4 sm:px-6 py-4 border-b border-border-subtle">
        <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
      </div>
      <div className="px-4 sm:px-6 py-2 divide-y divide-border-subtle">
        {children}
      </div>
    </div>
  );
}

export default function Settings() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<SettingsState>(loadSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const update = <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS));
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Profile Card */}
        <div className="bg-surface-card border border-border-subtle rounded-2xl p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-accent/15 flex items-center justify-center text-accent text-xl font-bold shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-text-primary truncate">{user?.name}</h2>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
                <span className="flex items-center gap-1.5 text-xs text-text-secondary min-w-0">
                  <Mail size={12} className="text-text-muted shrink-0" />
                  <span className="truncate">{user?.email}</span>
                </span>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold shrink-0 ${
                  user?.role === 'ADMIN' ? 'bg-blue-500/15 text-blue-400'
                  : user?.role === 'STORE_OWNER' ? 'bg-amber-500/15 text-amber-400'
                  : 'bg-emerald-500/15 text-emerald-400'
                }`}>
                  {user?.role?.replace('_', ' ')}
                </span>
              </div>
            </div>
            <Link
              to="/change-password"
              className="text-xs text-text-muted hover:text-accent transition flex items-center gap-1.5 bg-surface hover:bg-surface-hover px-3 py-2 rounded-xl border border-border-subtle shrink-0 self-start sm:self-center"
            >
              <Lock size={12} /> Change Password
            </Link>
          </div>
        </div>

        {/* Notifications */}
        <SectionCard title="Notifications">
          <Toggle
            icon={<Mail size={14} />}
            label="Email Notifications"
            description="Receive email updates about platform activity"
            enabled={settings.emailNotifications}
            onChange={(v) => update('emailNotifications', v)}
          />
          <Toggle
            icon={settings.pushNotifications ? <Bell size={14} /> : <BellOff size={14} />}
            label="Push Notifications"
            description="Show in-app notification alerts"
            enabled={settings.pushNotifications}
            onChange={(v) => update('pushNotifications', v)}
          />
        </SectionCard>

        {/* Appearance */}
        <SectionCard title="Appearance">
          <div className="py-3">
            <p className="text-sm font-medium text-text-primary mb-1">Theme</p>
            <p className="text-[11px] text-text-muted mb-3">Choose your preferred color scheme</p>
            <div className="flex flex-wrap gap-2">
              {([
                { value: 'dark', icon: <Moon size={14} />, label: 'Dark' },
                { value: 'light', icon: <Sun size={14} />, label: 'Light' },
                { value: 'system', icon: <Monitor size={14} />, label: 'System' },
              ] as const).map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => update('theme', opt.value)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition border ${
                    settings.theme === opt.value
                      ? 'bg-accent text-surface border-accent'
                      : 'bg-surface border-border-subtle text-text-secondary hover:text-text-primary hover:border-text-muted'
                  }`}
                >
                  {opt.icon} {opt.label}
                </button>
              ))}
            </div>
          </div>
        </SectionCard>

        {/* Actions */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-4">
          <button
            onClick={handleReset}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium text-text-muted hover:text-text-secondary transition border border-border-subtle hover:bg-surface-hover"
          >
            <RotateCcw size={14} /> Reset to Defaults
          </button>
          <button
            onClick={handleSave}
            className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition ${
              saved
                ? 'bg-positive/15 text-positive border border-positive/20'
                : 'bg-accent text-surface hover:bg-accent-hover'
            }`}
          >
            <Save size={14} /> {saved ? 'Saved' : 'Save Settings'}
          </button>
        </div>
      </div>
    </Layout>
  );
}
