import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import {
  User,
  Mail,
  Shield,
  Bell,
  BellOff,
  Globe,
  Moon,
  Sun,
  Monitor,
  Lock,
  Eye,
  EyeOff,
  Clock,
  Languages,
  Save,
  RotateCcw,
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface SettingsState {
  emailNotifications: boolean;
  pushNotifications: boolean;
  ratingAlerts: boolean;
  newUserAlerts: boolean;
  weeklyDigest: boolean;
  theme: 'dark' | 'light' | 'system';
  language: string;
  timezone: string;
  compactMode: boolean;
  showOnlineStatus: boolean;
  twoFactorEnabled: boolean;
  sessionTimeout: string;
}

const DEFAULT_SETTINGS: SettingsState = {
  emailNotifications: true,
  pushNotifications: true,
  ratingAlerts: true,
  newUserAlerts: false,
  weeklyDigest: true,
  theme: 'dark',
  language: 'en',
  timezone: 'UTC',
  compactMode: false,
  showOnlineStatus: true,
  twoFactorEnabled: false,
  sessionTimeout: '30',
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
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center text-text-muted shrink-0">
          {icon}
        </div>
        <div>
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
      <div className="px-6 py-4 border-b border-border-subtle">
        <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
      </div>
      <div className="px-6 py-2 divide-y divide-border-subtle">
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
        <div className="bg-surface-card border border-border-subtle rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-accent/15 flex items-center justify-center text-accent text-xl font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-text-primary">{user?.name}</h2>
              <div className="flex items-center gap-4 mt-1">
                <span className="flex items-center gap-1.5 text-xs text-text-secondary">
                  <Mail size={12} className="text-text-muted" /> {user?.email}
                </span>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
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
              className="text-xs text-text-muted hover:text-accent transition flex items-center gap-1.5 bg-surface hover:bg-surface-hover px-3 py-2 rounded-xl border border-border-subtle"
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
            icon={<Bell size={14} />}
            label="Push Notifications"
            description="Show in-app notification alerts"
            enabled={settings.pushNotifications}
            onChange={(v) => update('pushNotifications', v)}
          />
          <Toggle
            icon={<Star size={14} />}
            label="Rating Alerts"
            description="Get notified when stores receive new ratings"
            enabled={settings.ratingAlerts}
            onChange={(v) => update('ratingAlerts', v)}
          />
          <Toggle
            icon={<User size={14} />}
            label="New User Alerts"
            description="Get notified when new users sign up"
            enabled={settings.newUserAlerts}
            onChange={(v) => update('newUserAlerts', v)}
          />
          <Toggle
            icon={settings.weeklyDigest ? <Bell size={14} /> : <BellOff size={14} />}
            label="Weekly Digest"
            description="Receive a weekly summary of platform activity"
            enabled={settings.weeklyDigest}
            onChange={(v) => update('weeklyDigest', v)}
          />
        </SectionCard>

        {/* Appearance */}
        <SectionCard title="Appearance">
          <div className="py-3">
            <p className="text-sm font-medium text-text-primary mb-1">Theme</p>
            <p className="text-[11px] text-text-muted mb-3">Choose your preferred color scheme</p>
            <div className="flex gap-2">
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
          <Toggle
            icon={<Eye size={14} />}
            label="Compact Mode"
            description="Use denser spacing for tables and lists"
            enabled={settings.compactMode}
            onChange={(v) => update('compactMode', v)}
          />
        </SectionCard>

        {/* Localization */}
        <SectionCard title="Localization">
          <div className="py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center text-text-muted">
                <Languages size={14} />
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">Language</p>
                <p className="text-[11px] text-text-muted mt-0.5">Display language for the interface</p>
              </div>
            </div>
            <select
              value={settings.language}
              onChange={(e) => update('language', e.target.value)}
              className="bg-surface border border-border-subtle rounded-xl px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-accent/50 transition appearance-none cursor-pointer min-w-[120px]"
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="hi">Hindi</option>
              <option value="ja">Japanese</option>
            </select>
          </div>
          <div className="py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center text-text-muted">
                <Globe size={14} />
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">Timezone</p>
                <p className="text-[11px] text-text-muted mt-0.5">Used for timestamps and reports</p>
              </div>
            </div>
            <select
              value={settings.timezone}
              onChange={(e) => update('timezone', e.target.value)}
              className="bg-surface border border-border-subtle rounded-xl px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-accent/50 transition appearance-none cursor-pointer min-w-[120px]"
            >
              <option value="UTC">UTC</option>
              <option value="America/New_York">Eastern (US)</option>
              <option value="America/Chicago">Central (US)</option>
              <option value="America/Los_Angeles">Pacific (US)</option>
              <option value="Europe/London">London</option>
              <option value="Asia/Kolkata">India (IST)</option>
              <option value="Asia/Tokyo">Tokyo</option>
            </select>
          </div>
        </SectionCard>

        {/* Security */}
        <SectionCard title="Security">
          <Toggle
            icon={<Shield size={14} />}
            label="Two-Factor Authentication"
            description="Add an extra layer of security to your account"
            enabled={settings.twoFactorEnabled}
            onChange={(v) => update('twoFactorEnabled', v)}
          />
          <Toggle
            icon={settings.showOnlineStatus ? <Eye size={14} /> : <EyeOff size={14} />}
            label="Show Online Status"
            description="Let other users see when you're active"
            enabled={settings.showOnlineStatus}
            onChange={(v) => update('showOnlineStatus', v)}
          />
          <div className="py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center text-text-muted">
                <Clock size={14} />
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">Session Timeout</p>
                <p className="text-[11px] text-text-muted mt-0.5">Auto-logout after inactivity</p>
              </div>
            </div>
            <select
              value={settings.sessionTimeout}
              onChange={(e) => update('sessionTimeout', e.target.value)}
              className="bg-surface border border-border-subtle rounded-xl px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-accent/50 transition appearance-none cursor-pointer min-w-[120px]"
            >
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">1 hour</option>
              <option value="120">2 hours</option>
              <option value="never">Never</option>
            </select>
          </div>
        </SectionCard>

        {/* Actions */}
        <div className="flex items-center justify-between pb-4">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium text-text-muted hover:text-text-secondary transition border border-border-subtle hover:bg-surface-hover"
          >
            <RotateCcw size={14} /> Reset to Defaults
          </button>
          <button
            onClick={handleSave}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition ${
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

function Star(props: { size: number }) {
  return (
    <svg width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
